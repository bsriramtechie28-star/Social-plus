"""
Web crawler service.

Uses httpx (async HTTP) + BeautifulSoup (HTML parsing) to crawl pages and
store them in the Meilisearch `web_pages` index.  BM25 ranking is handled
automatically by Meilisearch.
"""

import asyncio
import hashlib
import re
from datetime import datetime, timezone
from typing import Optional
from urllib.parse import urljoin, urlparse
from urllib.robotparser import RobotFileParser

import httpx
from bs4 import BeautifulSoup

from ..logging_config import logger
from . import search as search_service

CRAWLER_USER_AGENT = "SocialPlus-Crawler/1.0 (educational research)"

HEADERS = {
    "User-Agent": CRAWLER_USER_AGENT,
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "en-US,en;q=0.9",
}

# Hard cap on text stored per page (keeps Meilisearch lean)
MAX_CONTENT_CHARS = 3000
CRAWL_TIMEOUT = 12          # seconds per request
MAX_CONCURRENCY = 5         # parallel requests


def _page_id(url: str) -> str:
    """Deterministic ID from URL so re-crawling updates the same document."""
    return hashlib.sha1(url.lower().strip().encode()).hexdigest()


def _extract_text(soup: BeautifulSoup) -> str:
    """Remove boilerplate tags and return clean body text."""
    for tag in soup(["script", "style", "nav", "footer", "header",
                     "aside", "noscript", "iframe", "svg"]):
        tag.decompose()
    text = " ".join(soup.get_text(" ", strip=True).split())
    return text[:MAX_CONTENT_CHARS]


def _extract_meta(soup: BeautifulSoup, name_or_property: str) -> str:
    tag = (soup.find("meta", property=name_or_property)
           or soup.find("meta", attrs={"name": name_or_property}))
    return (tag.get("content") or "").strip() if tag else ""


def _infer_category(url: str, content: str) -> str:
    """Simple keyword-based category so results can be filtered."""
    text = f"{url} {content}".lower()
    if re.search(r"food|recipe|restaurant|burger|pizza|cook|nutrition", text):
        return "Food & Dining"
    if re.search(r"tech|software|code|programming|github|api|developer", text):
        return "Technology"
    if re.search(r"news|politics|world|breaking|report|journalist", text):
        return "News"
    if re.search(r"health|medical|medicine|hospital|disease|wellness", text):
        return "Health"
    if re.search(r"sport|football|cricket|basketball|soccer|athlete", text):
        return "Sports"
    if re.search(r"book|novel|author|fiction|literature|library", text):
        return "Books & Literature"
    if re.search(r"science|research|study|journal|biology|physics|chemistry", text):
        return "Science"
    if re.search(r"travel|hotel|tourism|destination|flight|trip", text):
        return "Travel"
    if re.search(r"business|finance|stock|market|economy|startup", text):
        return "Business"
    return "General"


async def _check_robots(client: httpx.AsyncClient, base_url: str) -> bool:
    """Return True if the crawler is allowed to fetch the given origin."""
    try:
        robots_url = f"{urlparse(base_url).scheme}://{urlparse(base_url).netloc}/robots.txt"
        resp = await client.get(robots_url, timeout=5)
        rp = RobotFileParser()
        rp.parse(resp.text.splitlines())
        return rp.can_fetch(CRAWLER_USER_AGENT, base_url)
    except Exception:
        return True  # assume allowed if robots.txt unreachable


async def crawl_url(url: str) -> Optional[dict]:
    """
    Crawl a single URL and return a document ready for Meilisearch.
    Returns None if the page cannot be fetched or parsed.
    """
    try:
        async with httpx.AsyncClient(
            headers=HEADERS,
            follow_redirects=True,
            timeout=CRAWL_TIMEOUT,
        ) as client:
            allowed = await _check_robots(client, url)
            if not allowed:
                logger.info(f"Crawler blocked by robots.txt: {url}")
                return None

            resp = await client.get(url)
            if resp.status_code != 200:
                return None

            content_type = resp.headers.get("content-type", "")
            if "text/html" not in content_type:
                return None

            soup = BeautifulSoup(resp.text, "lxml")

            title = (
                _extract_meta(soup, "og:title")
                or (soup.find("title").get_text().strip() if soup.find("title") else "")
            )[:300]

            description = (
                _extract_meta(soup, "og:description")
                or _extract_meta(soup, "description")
            )[:500]

            author = _extract_meta(soup, "author") or _extract_meta(soup, "article:author")
            content = _extract_text(soup)
            parsed = urlparse(str(resp.url))
            domain = parsed.netloc.replace("www.", "")
            category = _infer_category(str(resp.url), content)

            if not title and not description:
                return None

            return {
                "id": _page_id(str(resp.url)),
                "url": str(resp.url),
                "title": title,
                "description": description or content[:200],
                "content": content,
                "domain": domain,
                "author": author,
                "category": category,
                "crawled_at": datetime.now(timezone.utc).isoformat(),
            }
    except Exception as e:
        logger.warning(f"Crawl failed for {url}: {e}")
        return None


async def crawl_many(urls: list[str]) -> dict:
    """
    Crawl multiple URLs concurrently (up to MAX_CONCURRENCY at a time),
    index every successful result into Meilisearch, and return a summary.
    """
    semaphore = asyncio.Semaphore(MAX_CONCURRENCY)

    async def _bounded(url: str) -> Optional[dict]:
        async with semaphore:
            return await crawl_url(url)

    results = await asyncio.gather(*[_bounded(u) for u in urls])
    docs = [r for r in results if r is not None]

    search_service.index_web_pages_bulk(docs)

    return {
        "submitted": len(urls),
        "indexed": len(docs),
        "failed": len(urls) - len(docs),
        "pages": [{"url": d["url"], "title": d["title"], "domain": d["domain"]} for d in docs],
    }


# ---------------------------------------------------------------------------
# Seed list — pre-crawl these on startup if the web_pages index is empty
# ---------------------------------------------------------------------------
DEFAULT_SEED_URLS: list[str] = [
    # Balanced public web seed set so generic queries are not dominated by one source.
    # Encyclopedic reference
    "https://en.wikipedia.org/wiki/Artificial_intelligence",
    "https://en.wikipedia.org/wiki/Python_(programming_language)",
    # News and explainers
    "https://www.bbc.com/news",
    "https://www.reuters.com/world/",
    "https://apnews.com/",
    "https://www.nationalgeographic.com/",
    # Books and learning
    "https://openlibrary.org/subjects/fiction",
    "https://www.gutenberg.org/",
    "https://www.khanacademy.org/",
    # Technology and developer content
    "https://developer.mozilla.org/en-US/",
    "https://fastapi.tiangolo.com/",
    "https://docs.python.org/3/",
]


async def seed_default_pages() -> None:
    """Called on startup — index DEFAULT_SEED_URLS if the index is empty."""
    stats = search_service.get_web_index_stats()
    if stats.get("total_pages", 0) > 0:
        logger.info(f"Web index already has {stats['total_pages']} pages — skipping seed.")
        return
    logger.info("Seeding web index with default pages …")
    result = await crawl_many(DEFAULT_SEED_URLS)
    logger.info(f"Seed complete: {result['indexed']}/{result['submitted']} pages indexed.")
