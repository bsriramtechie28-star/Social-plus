"""
Hybrid product search: Qdrant (semantic) + PostgreSQL (filtering).
Uses Ollama nomic-embed-text for local embeddings — no external API keys needed.
"""
import os
from typing import List, Optional

import httpx
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    FieldCondition,
    Filter,
    MatchValue,
    PointStruct,
    Range,
    VectorParams,
)

from ..logging_config import logger

COLLECTION_NAME = "products"
VECTOR_SIZE = 768  # nomic-embed-text output dimension

QDRANT_HOST = os.getenv("QDRANT_HOST", "localhost")
QDRANT_PORT = int(os.getenv("QDRANT_PORT", "6333"))
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")

_client: Optional[QdrantClient] = None


def get_client() -> QdrantClient:
    global _client
    if _client is None:
        _client = QdrantClient(host=QDRANT_HOST, port=QDRANT_PORT, timeout=10)
    return _client


def get_embedding(text: str) -> List[float]:
    resp = httpx.post(
        f"{OLLAMA_URL}/api/embeddings",
        json={"model": "nomic-embed-text", "prompt": text},
        timeout=30.0,
    )
    resp.raise_for_status()
    return resp.json()["embedding"]


def setup_collection() -> None:
    client = get_client()
    existing = {c.name for c in client.get_collections().collections}
    if COLLECTION_NAME not in existing:
        client.create_collection(
            COLLECTION_NAME,
            vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE),
        )
        logger.info("Qdrant: created 'products' collection")
    else:
        logger.info("Qdrant: 'products' collection already exists")


def index_product(
    product_id: int,
    title: str,
    brand: str,
    category: str,
    description: str,
    price_cents: int,
    featured: bool,
) -> None:
    text = f"{title} {brand} {category} {description}"
    vector = get_embedding(text)
    get_client().upsert(
        collection_name=COLLECTION_NAME,
        points=[
            PointStruct(
                id=product_id,
                vector=vector,
                payload={
                    "title": title,
                    "brand": brand,
                    "category": category,
                    "price_cents": price_cents,
                    "featured": bool(featured),
                },
            )
        ],
    )


def index_all_products(db) -> None:
    from .. import models

    products = db.query(models.Product).all()
    count = 0
    for p in products:
        try:
            index_product(
                product_id=p.id,
                title=p.title,
                brand=p.brand,
                category=p.category,
                description=p.description or "",
                price_cents=p.price_cents,
                featured=bool(p.featured),
            )
            count += 1
        except Exception as e:
            logger.warning(f"Qdrant: failed to index product {p.id} ({p.title}): {e}")
    logger.info(f"Qdrant: indexed {count}/{len(products)} products")


def semantic_search(
    query: str,
    limit: int = 40,
    category: Optional[str] = None,
    brand: Optional[str] = None,
    min_price_cents: Optional[int] = None,
    max_price_cents: Optional[int] = None,
) -> List[int]:
    """Returns product IDs ordered by semantic relevance score."""
    vector = get_embedding(query)

    conditions = []
    if category:
        conditions.append(FieldCondition(key="category", match=MatchValue(value=category)))
    if brand:
        conditions.append(FieldCondition(key="brand", match=MatchValue(value=brand)))
    if min_price_cents is not None or max_price_cents is not None:
        conditions.append(
            FieldCondition(
                key="price_cents",
                range=Range(
                    gte=min_price_cents if min_price_cents is not None else None,
                    lte=max_price_cents if max_price_cents is not None else None,
                ),
            )
        )

    qdrant_filter = Filter(must=conditions) if conditions else None

    response = get_client().query_points(
        collection_name=COLLECTION_NAME,
        query=vector,
        query_filter=qdrant_filter,
        limit=limit,
    )
    return [int(p.id) for p in response.points]
