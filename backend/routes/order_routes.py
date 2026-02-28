from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import func
from typing import List
from datetime import datetime

from database import get_db
import models
import schemas
from auth import get_current_user, admin_required

router = APIRouter(tags=["Orders"])

# =========================================================
# STATUS CONSTANTS
# =========================================================
ALLOWED_STATUSES = {"Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"}
FINAL_STATUSES = {"Delivered", "Cancelled"}
REVENUE_STATUSES = {"Confirmed", "Shipped", "Delivered"}  # ✅ NEW

# =========================================================
# 1️⃣ PLACE ORDER
# =========================================================
@router.post("/place", status_code=status.HTTP_201_CREATED)
def place_order(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    try:
        cart_items = (
            db.query(models.Cart)
            .options(joinedload(models.Cart.product))
            .filter(models.Cart.user_id == current_user.id)
            .all()
        )

        if not cart_items:
            raise HTTPException(status_code=400, detail="Your cart is empty")

        new_order = models.Order(
            user_id=current_user.id,
            status="Pending",
            created_at=datetime.utcnow(),
            total_amount=0
        )

        db.add(new_order)
        db.flush()

        total_amount = 0

        for item in cart_items:
            product = item.product

            if not product:
                raise HTTPException(status_code=400, detail="Product no longer exists")

            if product.stock < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough stock for {product.name}"
                )

            product.stock -= item.quantity

            item_total = product.price * item.quantity
            total_amount += item_total

            order_item = models.OrderItem(
                order_id=new_order.id,
                product_id=product.id,
                quantity=item.quantity,
                price=product.price
            )

            db.add(order_item)

        new_order.total_amount = total_amount

        # Clear cart
        db.query(models.Cart).filter(
            models.Cart.user_id == current_user.id
        ).delete()

        db.commit()
        db.refresh(new_order)

        return {
            "message": "Order placed successfully",
            "order_id": new_order.id,
            "total_amount": new_order.total_amount,
            "status": new_order.status
        }

    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while placing order"
        )

# =========================================================
# 2️⃣ USER: ORDER HISTORY
# =========================================================
@router.get("/my-orders", response_model=List[schemas.OrderResponse])
def get_user_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return (
        db.query(models.Order)
        .options(
            joinedload(models.Order.items)
            .joinedload(models.OrderItem.product)
        )
        .filter(models.Order.user_id == current_user.id)
        .order_by(models.Order.created_at.desc())
        .all()
    )

# =========================================================
# 3️⃣ USER: SINGLE ORDER SUMMARY
# =========================================================
@router.get("/summary/{order_id}", response_model=schemas.OrderResponse)
def get_order_summary(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    order = (
        db.query(models.Order)
        .options(
            joinedload(models.Order.items)
            .joinedload(models.OrderItem.product)
        )
        .filter(
            models.Order.id == order_id,
            models.Order.user_id == current_user.id
        )
        .first()
    )

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    return order

# =========================================================
# 4️⃣ ADMIN: VIEW ALL ORDERS
# =========================================================
@router.get("/admin/all", response_model=List[schemas.OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_required)
):
    return (
        db.query(models.Order)
        .options(
            joinedload(models.Order.user),
            joinedload(models.Order.items)
            .joinedload(models.OrderItem.product)
        )
        .order_by(models.Order.created_at.desc())
        .all()
    )

# =========================================================
# 5️⃣ ADMIN: UPDATE ORDER STATUS
# =========================================================
@router.put("/admin/status/{order_id}")
def update_order_status(
    order_id: int,
    new_status: str = Query(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_required)
):
    order = db.query(models.Order).filter(
        models.Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if new_status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of {list(ALLOWED_STATUSES)}"
        )

    if order.status in FINAL_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Cannot modify completed or cancelled orders"
        )

    order.status = new_status

    try:
        db.commit()
        db.refresh(order)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update order status"
        )

    return {
        "message": "Order status updated successfully",
        "order_id": order.id,
        "new_status": order.status
    }

# =========================================================
# 6️⃣ ADMIN: DASHBOARD STATS (FIXED)
# =========================================================
@router.get("/admin/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_required)
):
    total_products = db.query(func.count(models.Product.id)).scalar() or 0
    total_orders = db.query(func.count(models.Order.id)).scalar() or 0
    total_users = db.query(func.count(models.User.id)).scalar() or 0

    # ✅ Revenue only from valid statuses
    total_revenue = (
        db.query(func.coalesce(func.sum(models.Order.total_amount), 0))
        .filter(models.Order.status.in_(REVENUE_STATUSES))
        .scalar()
        or 0
    )

    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "total_users": total_users,
        "total_revenue": total_revenue
    }