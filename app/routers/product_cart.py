from typing import List

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from .. import models, oauth2, schemas
from ..database import get_db


router = APIRouter(
    prefix="/product-cart",
    tags=["Product Cart"],
)


@router.get("/", response_model=List[schemas.ProductCartItemOut])
def get_product_cart(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    items = (
        db.query(models.ProductCartItem)
        .filter(models.ProductCartItem.user_id == current_user.id)
        .all()
    )
    return items


@router.get("/count")
def get_product_cart_count(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    count = (
        db.query(models.ProductCartItem)
        .filter(models.ProductCartItem.user_id == current_user.id)
        .count()
    )
    return {"count": count}


@router.post("/", response_model=schemas.ProductCartItemOut, status_code=status.HTTP_201_CREATED)
def add_to_product_cart(
    item: schemas.ProductCartItemCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    existing = (
        db.query(models.ProductCartItem)
        .filter(
            models.ProductCartItem.user_id == current_user.id,
            models.ProductCartItem.product_id == item.product_id,
        )
        .first()
    )

    if existing:
        existing.quantity += item.quantity
        db.commit()
        db.refresh(existing)
        return existing

    cart_item = models.ProductCartItem(
        user_id=current_user.id,
        product_id=item.product_id,
        quantity=item.quantity,
    )
    db.add(cart_item)
    db.commit()
    db.refresh(cart_item)
    return cart_item


@router.put("/{item_id}", response_model=schemas.ProductCartItemOut)
def update_product_cart_item(
    item_id: int,
    update: schemas.ProductCartItemUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    cart_item = (
        db.query(models.ProductCartItem)
        .filter(
            models.ProductCartItem.id == item_id,
            models.ProductCartItem.user_id == current_user.id,
        )
        .first()
    )
    if not cart_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product cart item not found")

    if update.quantity < 1:
        db.delete(cart_item)
        db.commit()
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    cart_item.quantity = update.quantity
    db.commit()
    db.refresh(cart_item)
    return cart_item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_product_cart(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    cart_item = (
        db.query(models.ProductCartItem)
        .filter(
            models.ProductCartItem.id == item_id,
            models.ProductCartItem.user_id == current_user.id,
        )
        .first()
    )
    if not cart_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product cart item not found")

    db.delete(cart_item)
    db.commit()


@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
def clear_product_cart(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    db.query(models.ProductCartItem).filter(models.ProductCartItem.user_id == current_user.id).delete()
    db.commit()
