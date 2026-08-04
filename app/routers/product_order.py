from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
import stripe

from .. import models, oauth2, schemas
from ..config import settings
from ..database import get_db


stripe.api_key = settings.stripe_secret_key

FLAT_PRODUCT_SHIPPING_FEE_CENTS = 1299

router = APIRouter(
    prefix="/product-orders",
    tags=["Product Orders"],
)


def _sync_product_order_status(db: Session, order: models.ProductOrder, stripe_status: str) -> None:
    if stripe_status == "succeeded":
        order.status = "paid"
        db.query(models.ProductCartItem).filter(models.ProductCartItem.user_id == order.user_id).delete()
    elif stripe_status in ("canceled", "requires_payment_method"):
        order.status = "failed"


@router.post("/checkout", response_model=schemas.CheckoutResponse)
def checkout(
    body: Optional[schemas.CheckoutRequest] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    cart_items = (
        db.query(models.ProductCartItem)
        .filter(models.ProductCartItem.user_id == current_user.id)
        .all()
    )

    if not cart_items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Gear cart is empty")

    if not body or not body.shipping_address:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Shipping address required for hardware checkout",
        )

    total_cents = 0
    order_items = []
    for cart_item in cart_items:
        product = db.query(models.Product).filter(models.Product.id == cart_item.product_id).first()
        if not product:
            continue
        line_total = product.price_cents * cart_item.quantity
        total_cents += line_total
        order_items.append(
            models.ProductOrderItem(
                product_id=product.id,
                quantity=cart_item.quantity,
                price_cents=product.price_cents,
            )
        )

    if total_cents == 0 or not order_items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unable to build hardware order")

    shipping_fee = FLAT_PRODUCT_SHIPPING_FEE_CENTS
    charge_total = total_cents + shipping_fee
    addr = body.shipping_address

    existing_order = (
        db.query(models.ProductOrder)
        .filter(models.ProductOrder.user_id == current_user.id, models.ProductOrder.status == "pending")
        .order_by(models.ProductOrder.created_at.desc())
        .first()
    )

    if existing_order and existing_order.stripe_payment_intent_id:
        try:
            intent = stripe.PaymentIntent.retrieve(existing_order.stripe_payment_intent_id)
            if intent.status in ("requires_payment_method", "requires_confirmation", "requires_action"):
                stripe.PaymentIntent.modify(existing_order.stripe_payment_intent_id, amount=charge_total)
                existing_order.total_cents = total_cents
                existing_order.shipping_fee_cents = shipping_fee
                existing_order.shipping_status = "processing"

                db.query(models.ProductOrderItem).filter(
                    models.ProductOrderItem.order_id == existing_order.id
                ).delete()
                for order_item in order_items:
                    order_item.order_id = existing_order.id
                    db.add(order_item)

                if existing_order.shipping_address:
                    existing_order.shipping_address.full_name = addr.full_name
                    existing_order.shipping_address.line1 = addr.line1
                    existing_order.shipping_address.line2 = addr.line2
                    existing_order.shipping_address.city = addr.city
                    existing_order.shipping_address.state = addr.state
                    existing_order.shipping_address.postal_code = addr.postal_code
                    existing_order.shipping_address.country = addr.country
                else:
                    db.add(
                        models.ProductShippingAddress(
                            order_id=existing_order.id,
                            full_name=addr.full_name,
                            line1=addr.line1,
                            line2=addr.line2,
                            city=addr.city,
                            state=addr.state,
                            postal_code=addr.postal_code,
                            country=addr.country,
                        )
                    )

                db.commit()
                return {"client_secret": intent.client_secret, "order_id": existing_order.id}
        except stripe.error.StripeError:
            pass

    try:
        intent = stripe.PaymentIntent.create(
            amount=charge_total,
            currency="usd",
            automatic_payment_methods={"enabled": True},
            metadata={"user_id": str(current_user.id), "order_type": "hardware"},
        )
    except stripe.error.StripeError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc))

    order = models.ProductOrder(
        user_id=current_user.id,
        stripe_payment_intent_id=intent.id,
        total_cents=total_cents,
        shipping_fee_cents=shipping_fee,
        status="pending",
        shipping_status="processing",
    )
    db.add(order)
    db.flush()

    for order_item in order_items:
        order_item.order_id = order.id
        db.add(order_item)

    db.add(
        models.ProductShippingAddress(
            order_id=order.id,
            full_name=addr.full_name,
            line1=addr.line1,
            line2=addr.line2,
            city=addr.city,
            state=addr.state,
            postal_code=addr.postal_code,
            country=addr.country,
        )
    )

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
        order = db.query(models.ProductOrder).filter(models.ProductOrder.stripe_payment_intent_id == pi_id).first()
        if order:
            _sync_product_order_status(db, order, "succeeded")
            db.commit()
    elif event["type"] == "payment_intent.payment_failed":
        pi_id = event["data"]["object"]["id"]
        order = db.query(models.ProductOrder).filter(models.ProductOrder.stripe_payment_intent_id == pi_id).first()
        if order:
            _sync_product_order_status(db, order, "requires_payment_method")
            db.commit()

    return {"status": "ok"}


@router.post("/{order_id}/confirm", response_model=schemas.ProductOrderOut)
def confirm_product_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    order = (
        db.query(models.ProductOrder)
        .filter(models.ProductOrder.id == order_id, models.ProductOrder.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hardware order not found")

    if order.status == "pending" and order.stripe_payment_intent_id:
        try:
            intent = stripe.PaymentIntent.retrieve(order.stripe_payment_intent_id)
            _sync_product_order_status(db, order, intent.status)
            db.commit()
            db.refresh(order)
        except stripe.error.StripeError:
            pass

    return order


@router.get("/", response_model=List[schemas.ProductOrderOut])
def get_product_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    return (
        db.query(models.ProductOrder)
        .filter(models.ProductOrder.user_id == current_user.id, models.ProductOrder.status.notin_(["failed"]))
        .order_by(models.ProductOrder.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=schemas.ProductOrderOut)
def get_product_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    order = (
        db.query(models.ProductOrder)
        .filter(models.ProductOrder.id == order_id, models.ProductOrder.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hardware order not found")
    return order
