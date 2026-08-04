from fastapi import Request, status, HTTPException, Depends, APIRouter
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import stripe
import os

from .. import models, schemas, oauth2
from ..database import get_db
from ..config import settings

stripe.api_key = settings.stripe_secret_key

FLAT_SHIPPING_FEE_CENTS = 599  # $5.99 flat rate for physical books

router = APIRouter(
    prefix="/orders",
    tags=['Orders']
)


@router.post("/checkout", response_model=schemas.CheckoutResponse)
def checkout(
    body: Optional[schemas.CheckoutRequest] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    # Get cart items
    cart_items = (
        db.query(models.CartItem)
        .filter(models.CartItem.user_id == current_user.id)
        .all()
    )

    if not cart_items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

    # Calculate total and check if order has physical items
    total_cents = 0
    has_physical = False
    order_items = []
    for ci in cart_items:
        book = db.query(models.Book).filter(models.Book.id == ci.book_id).first()
        if not book:
            continue
        line_total = book.price_cents * ci.quantity
        total_cents += line_total
        if book.delivery_type in ("physical", "both"):
            has_physical = True
        order_items.append(models.OrderItem(
            book_id=book.id,
            quantity=ci.quantity,
            price_cents=book.price_cents,
        ))

    if total_cents == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Order total is zero")

    # Require shipping address for physical items
    if has_physical and (not body or not body.shipping_address):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Shipping address required for physical books",
        )

    # Add flat shipping fee for physical items
    shipping_fee = FLAT_SHIPPING_FEE_CENTS if has_physical else 0
    charge_total = total_cents + shipping_fee

    # Check for an existing pending order for this user — reuse it instead of creating duplicates
    existing_order = (
        db.query(models.Order)
        .filter(models.Order.user_id == current_user.id, models.Order.status == "pending")
        .order_by(models.Order.created_at.desc())
        .first()
    )

    if existing_order and existing_order.stripe_payment_intent_id:
        try:
            intent = stripe.PaymentIntent.retrieve(existing_order.stripe_payment_intent_id)
            if intent.status in ("requires_payment_method", "requires_confirmation", "requires_action"):
                # Reuse this PaymentIntent — update amount in case cart changed
                stripe.PaymentIntent.modify(existing_order.stripe_payment_intent_id, amount=charge_total)
                # Update order total
                existing_order.total_cents = total_cents
                existing_order.shipping_fee_cents = shipping_fee
                # Replace order items
                db.query(models.OrderItem).filter(models.OrderItem.order_id == existing_order.id).delete()
                for oi in order_items:
                    oi.order_id = existing_order.id
                    db.add(oi)
                db.commit()
                return {"client_secret": intent.client_secret, "order_id": existing_order.id}
        except stripe.error.StripeError:
            pass  # Fall through to create a new order

    # Create Stripe PaymentIntent
    try:
        intent = stripe.PaymentIntent.create(
            amount=charge_total,
            currency="usd",
            automatic_payment_methods={"enabled": True},
            metadata={"user_id": str(current_user.id)},
        )
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))

    # Create order
    order = models.Order(
        user_id=current_user.id,
        stripe_payment_intent_id=intent.id,
        total_cents=total_cents,
        shipping_fee_cents=shipping_fee,
        status="pending",
        shipping_status="processing" if has_physical else None,
    )
    db.add(order)
    db.flush()

    for oi in order_items:
        oi.order_id = order.id
        db.add(oi)

    # Save shipping address if physical items
    if has_physical and body and body.shipping_address:
        addr = body.shipping_address
        shipping = models.ShippingAddress(
            order_id=order.id,
            full_name=addr.full_name,
            line1=addr.line1,
            line2=addr.line2,
            city=addr.city,
            state=addr.state,
            postal_code=addr.postal_code,
            country=addr.country,
        )
        db.add(shipping)

    db.commit()

    return {"client_secret": intent.client_secret, "order_id": order.id}


@router.post("/webhook", include_in_schema=False)
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, settings.stripe_webhook_secret)
    except (ValueError, stripe.error.SignatureVerificationError):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid webhook")

    if event["type"] == "payment_intent.succeeded":
        pi_id = event["data"]["object"]["id"]
        order = db.query(models.Order).filter(models.Order.stripe_payment_intent_id == pi_id).first()
        if order:
            order.status = "paid"
            # Clear the user's cart after successful payment
            db.query(models.CartItem).filter(models.CartItem.user_id == order.user_id).delete()
            db.commit()

    elif event["type"] == "payment_intent.payment_failed":
        pi_id = event["data"]["object"]["id"]
        order = db.query(models.Order).filter(models.Order.stripe_payment_intent_id == pi_id).first()
        if order:
            order.status = "failed"
            db.commit()

    return {"status": "ok"}


@router.post("/{order_id}/confirm", response_model=schemas.OrderOut)
def confirm_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    """Check payment status directly with Stripe and update order (fallback for webhooks)."""
    order = (
        db.query(models.Order)
        .filter(models.Order.id == order_id, models.Order.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    if order.status == "pending" and order.stripe_payment_intent_id:
        try:
            intent = stripe.PaymentIntent.retrieve(order.stripe_payment_intent_id)
            if intent.status == "succeeded":
                order.status = "paid"
                db.query(models.CartItem).filter(models.CartItem.user_id == order.user_id).delete()
                db.commit()
                db.refresh(order)
            elif intent.status in ("canceled", "requires_payment_method"):
                order.status = "failed"
                db.commit()
                db.refresh(order)
        except stripe.error.StripeError:
            pass

    return order


@router.get("/", response_model=List[schemas.OrderOut])
def get_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    orders = (
        db.query(models.Order)
        .filter(models.Order.user_id == current_user.id, models.Order.status.notin_(["failed"]))
        .order_by(models.Order.created_at.desc())
        .all()
    )
    return orders


@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    order = (
        db.query(models.Order)
        .filter(models.Order.id == order_id, models.Order.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


@router.get("/{order_id}/download/{book_id}")
def download_book(
    order_id: int,
    book_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    # Verify user owns this order and it's paid
    order = (
        db.query(models.Order)
        .filter(models.Order.id == order_id, models.Order.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    if order.status != "paid":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Order not paid yet")

    # Verify book is in this order
    order_item = next((item for item in order.items if item.book_id == book_id), None)
    if not order_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not in this order")

    # Verify book is digital and has a file
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book or book.delivery_type not in ("digital", "both"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Book is not available for digital download")
    if not book.file_url:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Download file not available")

    # Serve the file
    file_path = os.path.join(settings.upload_dir, os.path.basename(book.file_url))
    if not os.path.exists(file_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found on server")

    return FileResponse(
        file_path,
        filename=f"{book.title}.pdf",
        media_type="application/pdf",
    )


@router.patch("/{order_id}/shipping", response_model=schemas.OrderOut)
def update_shipping(
    order_id: int,
    body: schemas.ShippingUpdateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    order = (
        db.query(models.Order)
        .filter(models.Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    if body.shipping_status is not None:
        if body.shipping_status not in ("processing", "shipped", "delivered"):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid shipping status")
        order.shipping_status = body.shipping_status
    if body.tracking_number is not None:
        order.tracking_number = body.tracking_number
    if body.shipping_carrier is not None:
        order.shipping_carrier = body.shipping_carrier

    db.commit()
    db.refresh(order)
    return order
