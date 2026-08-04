import meilisearch
from ..config import settings
from ..logging_config import logger

client = meilisearch.Client(settings.meili_url, settings.meili_master_key)


def get_client() -> meilisearch.Client:
    return client


def setup_indexes():
    """Create indexes and configure searchable/filterable attributes."""
    try:
        # Products index (autocomplete)
        client.create_index("products", {"primaryKey": "id"})
        client.index("products").update_searchable_attributes(["title", "brand", "category", "description"])
        client.index("products").update_filterable_attributes(["category", "brand"])
        client.index("products").update_sortable_attributes(["price_cents"])
        client.index("products").update_ranking_rules(
            ["words", "typo", "proximity", "attribute", "sort", "exactness"]
        )
        client.index("products").update_typo_tolerance({"enabled": True, "minWordSizeForTypos": {"oneTypo": 4, "twoTypos": 8}})

        # Books index
        client.create_index("books", {"primaryKey": "id"})
        client.index("books").update_searchable_attributes(
            ["title", "author", "description", "sector"]
        )
        client.index("books").update_filterable_attributes(["sector", "delivery_type"])
        client.index("books").update_sortable_attributes(["price_cents", "title"])
        client.index("books").update_ranking_rules([
            "words", "typo", "proximity", "attribute", "sort", "exactness"
        ])

        # Posts index
        client.create_index("posts", {"primaryKey": "id"})
        client.index("posts").update_searchable_attributes(
            ["title", "content", "owner_username"]
        )
        client.index("posts").update_filterable_attributes(["owner_id"])

        # Users index
        client.create_index("users", {"primaryKey": "id"})
        client.index("users").update_searchable_attributes(
            ["display_name", "email", "headline"]
        )

        # Web pages index (crawled content)
        client.create_index("web_pages", {"primaryKey": "id"})
        client.index("web_pages").update_searchable_attributes(
            ["title", "description", "content", "domain", "author"]
        )
        client.index("web_pages").update_filterable_attributes(["domain", "category"])
        client.index("web_pages").update_sortable_attributes(["crawled_at"])
        client.index("web_pages").update_ranking_rules([
            "words", "typo", "proximity", "attribute", "sort", "exactness"
        ])

        logger.info("Meilisearch indexes configured")
    except Exception as e:
        logger.warning(f"Meilisearch index setup: {e}")


def index_all_products_meili(db) -> None:
    from .. import models
    try:
        stats = client.index("products").get_stats()
        if stats.number_of_documents > 0:
            logger.info(f"Meilisearch products index already has {stats.number_of_documents} docs, skipping bulk index")
            return
    except Exception:
        pass
    try:
        products = db.query(models.Product).all()
        batch_size = 5000
        total = 0
        for i in range(0, len(products), batch_size):
            batch = products[i:i + batch_size]
            docs = [{
                "id": p.id,
                "title": p.title,
                "brand": p.brand,
                "category": p.category,
                "description": (p.description or "")[:200],
                "price_cents": p.price_cents,
                "image_url": p.image_url or "",
                "slug": p.slug,
            } for p in batch]
            client.index("products").add_documents(docs)
            total += len(docs)
        logger.info(f"Meilisearch: indexed {total} products")
    except Exception as e:
        logger.warning(f"Meilisearch product bulk index failed: {e}")


def autocomplete_products(query: str, limit: int = 7, category: str = None) -> list:
    try:
        params: dict = {
            "limit": limit,
            "attributesToRetrieve": ["id", "title", "brand", "category", "image_url"],
        }
        if category:
            params["filter"] = f"category = '{category}'"
        result = client.index("products").search(query, params)
        return result.get("hits", [])
    except Exception as e:
        logger.warning(f"Meilisearch product autocomplete failed: {e}")
        return []


def index_book(book) -> None:
    try:
        client.index("books").add_documents([{
            "id": book.id,
            "title": book.title,
            "author": book.author,
            "description": book.description or "",
            "isbn": book.isbn,
            "price_cents": book.price_cents,
            "rating": book.rating or "",
            "sector": book.sector,
            "cover_url": book.cover_url or "",
            "delivery_type": book.delivery_type,
        }])
    except Exception as e:
        logger.warning(f"Failed to index book {book.id}: {e}")


def index_all_books(db) -> None:
    from .. import models
    try:
        books = db.query(models.Book).all()
        docs = [{
            "id": b.id,
            "title": b.title,
            "author": b.author,
            "description": b.description or "",
            "isbn": b.isbn,
            "price_cents": b.price_cents,
            "rating": b.rating or "",
            "sector": b.sector,
            "cover_url": b.cover_url or "",
            "delivery_type": b.delivery_type,
        } for b in books]
        if docs:
            client.index("books").add_documents(docs)
        logger.info(f"Indexed {len(docs)} books into Meilisearch")
    except Exception as e:
        logger.warning(f"Failed to bulk index books: {e}")


def index_post(post, owner_username: str = "") -> None:
    try:
        client.index("posts").add_documents([{
            "id": post.id,
            "title": post.title or "",
            "content": (post.content or "")[:500],
            "owner_id": post.owner_id,
            "owner_username": owner_username,
        }])
    except Exception as e:
        logger.warning(f"Failed to index post {post.id}: {e}")


def index_all_posts(db) -> None:
    from .. import models
    try:
        posts = db.query(models.Post, models.User).join(
            models.User, models.Post.owner_id == models.User.id
        ).all()
        docs = [{
            "id": p.Post.id,
            "title": p.Post.title or "",
            "content": (p.Post.content or "")[:500],
            "owner_id": p.Post.owner_id,
            "owner_username": p.User.display_name or p.User.email,
        } for p in posts]
        if docs:
            client.index("posts").add_documents(docs)
        logger.info(f"Indexed {len(docs)} posts into Meilisearch")
    except Exception as e:
        logger.warning(f"Failed to bulk index posts: {e}")


def index_user(user) -> None:
    try:
        client.index("users").add_documents([{
            "id": user.id,
            "display_name": user.display_name or "",
            "email": user.email,
            "headline": user.headline or "",
        }])
    except Exception as e:
        logger.warning(f"Failed to index user {user.id}: {e}")


def delete_book(book_id: int) -> None:
    try:
        client.index("books").delete_document(book_id)
    except Exception:
        pass


def delete_post(post_id: int) -> None:
    try:
        client.index("posts").delete_document(post_id)
    except Exception:
        pass


def search_books(query: str, sector: str = None, limit: int = 20):
    try:
        params = {"limit": limit}
        if sector:
            params["filter"] = f"sector = '{sector}'"
        result = client.index("books").search(query, params)
        return result["hits"]
    except Exception as e:
        logger.warning(f"Meilisearch book search failed: {e}")
        return None


def search_posts(query: str, limit: int = 20):
    try:
        result = client.index("posts").search(query, {"limit": limit})
        return result["hits"]
    except Exception as e:
        logger.warning(f"Meilisearch post search failed: {e}")
        return None


def search_users(query: str, limit: int = 10):
    try:
        result = client.index("users").search(query, {"limit": limit})
        return result["hits"]
    except Exception as e:
        logger.warning(f"Meilisearch user search failed: {e}")
        return None


def index_web_page(doc: dict) -> None:
    """Index a single crawled web page into Meilisearch."""
    try:
        client.index("web_pages").add_documents([doc])
    except Exception as e:
        logger.warning(f"Failed to index web page {doc.get('url')}: {e}")


def index_web_pages_bulk(docs: list) -> None:
    """Bulk index crawled web pages."""
    try:
        if docs:
            client.index("web_pages").add_documents(docs)
            logger.info(f"Indexed {len(docs)} web pages into Meilisearch")
    except Exception as e:
        logger.warning(f"Failed to bulk index web pages: {e}")


def delete_web_page(page_id: str) -> None:
    try:
        client.index("web_pages").delete_document(page_id)
    except Exception:
        pass


def search_web_pages(query: str, limit: int = 10, domain: str = None):
    try:
        params = {"limit": limit, "attributesToHighlight": ["title", "description"]}
        if domain:
            params["filter"] = f"domain = '{domain}'"
        result = client.index("web_pages").search(query, params)
        return result["hits"]
    except Exception as e:
        logger.warning(f"Meilisearch web page search failed: {e}")
        return []


def get_web_index_stats() -> dict:
    try:
        stats = client.index("web_pages").get_stats()
        return {"total_pages": stats.number_of_documents}
    except Exception:
        return {"total_pages": 0}


def multi_search(query: str, limit: int = 10):
    """Search across books, posts and users at once."""
    try:
        result = client.multi_search([
            {"indexUid": "books", "q": query, "limit": limit},
            {"indexUid": "posts", "q": query, "limit": limit},
            {"indexUid": "users", "q": query, "limit": limit},
        ])
        results = result.get("results", [])
        return {
            "books": results[0]["hits"] if len(results) > 0 else [],
            "posts": results[1]["hits"] if len(results) > 1 else [],
            "users": results[2]["hits"] if len(results) > 2 else [],
        }
    except Exception as e:
        logger.warning(f"Meilisearch multi-search failed: {e}")
        return {"books": [], "posts": [], "users": []}
