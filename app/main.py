import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import text
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from .routers import post, user, auth, vote, password_reset, comment, upload, category, notification, feedback, book, book_review, platform_suggestion, cart, order, search, crawl, product, product_cart, product_order
from .config import settings
from .database import get_db, engine, Base, SessionLocal
from .logging_config import logger
from . import models  # noqa: ensure all models are registered
from .services import search as search_service
from .services import crawler as crawler_service
from .services import hybrid_search as hybrid_search_service
from .services.product_catalog import ensure_default_products

app = FastAPI(title="Social Plus API", version="1.0.0")

# Auto-create all database tables on startup
Base.metadata.create_all(bind=engine)

# Rate limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
origins = [origin.strip() for origin in settings.cors_origins.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(post.router)
app.include_router(user.router)
app.include_router(auth.router)
app.include_router(vote.router)
app.include_router(password_reset.router)
app.include_router(comment.router)
app.include_router(upload.router)
app.include_router(category.router)
app.include_router(notification.router)
app.include_router(feedback.router)
app.include_router(book_review.router)
app.include_router(book.router)
app.include_router(platform_suggestion.router)
app.include_router(cart.router)
app.include_router(product.router)
app.include_router(product_cart.router)
app.include_router(product_order.router)
app.include_router(order.router)
app.include_router(search.router)
app.include_router(crawl.router)

# Static files for uploads
# Mount after routers so POST /uploads hits the upload router, while GET /uploads/... serves files.
os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

logger.info(f"Application started in {settings.environment} mode")


@app.on_event("startup")
def startup_event():
    try:
        search_service.setup_indexes()
        db = SessionLocal()
        try:
            ensure_default_products(db)
            search_service.index_all_books(db)
            search_service.index_all_posts(db)
        finally:
            db.close()
        logger.info("Meilisearch startup indexing complete")
        import threading
        def _bg_meili_products():
            db2 = SessionLocal()
            try:
                search_service.index_all_products_meili(db2)
            finally:
                db2.close()
        threading.Thread(target=_bg_meili_products, daemon=True).start()
    except Exception as e:
        logger.warning(f"Meilisearch startup indexing skipped: {e}")

    try:
        hybrid_search_service.setup_collection()
        import threading
        def _bg_index():
            db = SessionLocal()
            try:
                hybrid_search_service.index_all_products(db)
            finally:
                db.close()
        threading.Thread(target=_bg_index, daemon=True).start()
        logger.info("Qdrant product indexing started in background")
    except Exception as e:
        logger.warning(f"Qdrant product indexing skipped: {e}")

    # Seed the web crawler index (runs in background, skipped if already populated)
    try:
        import asyncio
        asyncio.create_task(crawler_service.seed_default_pages())
    except Exception as e:
        logger.warning(f"Web crawler seed skipped: {e}")


@app.get("/")
def root():
    return {"message": "Social Plus API with FastAPI"}


@app.get("/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception:
        raise HTTPException(status_code=503, detail="Database unavailable")
