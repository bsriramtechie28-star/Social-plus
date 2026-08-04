"""
Crawl admin endpoints.

POST /crawl/          — submit one or more URLs to crawl immediately
GET  /crawl/stats     — index size + page count
DELETE /crawl/{id}    — remove a page from the index
"""

import asyncio
from typing import List

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from pydantic import BaseModel, HttpUrl

from .. import models, oauth2
from ..services import crawler as crawler_service
from ..services import search as search_service

router = APIRouter(prefix="/crawl", tags=["Crawl"])


class CrawlRequest(BaseModel):
    urls: List[str]


class CrawlResponse(BaseModel):
    submitted: int
    indexed: int
    failed: int
    pages: list


@router.post("/", response_model=CrawlResponse)
async def submit_crawl(
    payload: CrawlRequest,
    current_user: models.User = Depends(oauth2.get_current_user),
):
    """Crawl the supplied URLs and add them to the search index."""
    if not payload.urls:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No URLs provided.")
    if len(payload.urls) > 50:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Max 50 URLs per request.")

    result = await crawler_service.crawl_many(payload.urls)
    return result


@router.get("/stats")
def crawl_stats(current_user: models.User = Depends(oauth2.get_current_user)):
    """Return the current size of the web_pages index."""
    return search_service.get_web_index_stats()


@router.delete("/{page_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_page(
    page_id: str,
    current_user: models.User = Depends(oauth2.get_current_user),
):
    """Remove a page from the web index by its ID."""
    search_service.delete_web_page(page_id)
