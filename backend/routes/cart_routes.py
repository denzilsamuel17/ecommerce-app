from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models import Cart, Product
from auth import get_current_user

router = APIRouter()

# =====================================================
# HELPER: FORMAT CART RESPONSE (NO SUBTOTAL)
# =====================================================
def build_cart_response(cart_items):
    items = []
    total_amount = 0

    for item in cart_items:
        if not item.product:
            continue

        total_amount += item.quantity * item.product.price

        items.append({
            "cart_id": item.id,
            "product_id": item.product.id,
            "name": item.product.name,
            "price": item.product.price,
            "quantity": item.quantity,
            "stock": item.product.stock,
            "image_url": item.product.image_url  # ✅ FIX IMAGE ISSUE
        })

    return {
        "items": items,
        "total_amount": total_amount
    }


# =====================================================
# 1️⃣ GET USER CART
# =====================================================
@router.get("/", status_code=status.HTTP_200_OK)
def get_cart(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    cart_items = (
        db.query(Cart)
        .options(joinedload(Cart.product))
        .filter(Cart.user_id == current_user.id)
        .all()
    )

    return build_cart_response(cart_items)


# =====================================================
# 2️⃣ ADD TO CART
# =====================================================
@router.post("/add/{product_id}", status_code=status.HTTP_201_CREATED)
def add_to_cart(
    product_id: int,
    quantity: int = 1,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Quantity must be greater than 0"
        )

    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    cart_item = db.query(Cart).filter(
        Cart.user_id == current_user.id,
        Cart.product_id == product_id
    ).first()

    new_quantity = quantity
    if cart_item:
        new_quantity = cart_item.quantity + quantity

    if new_quantity > product.stock:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {product.stock} items available"
        )

    if cart_item:
        cart_item.quantity = new_quantity
    else:
        cart_item = Cart(
            user_id=current_user.id,
            product_id=product_id,
            quantity=quantity
        )
        db.add(cart_item)

    db.commit()

    return get_cart(db, current_user)


# =====================================================
# 3️⃣ UPDATE CART ITEM QUANTITY
# =====================================================
@router.put("/update/{cart_id}", status_code=status.HTTP_200_OK)
def update_cart_item(
    cart_id: int,
    quantity: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Quantity must be greater than 0"
        )

    cart_item = db.query(Cart).options(joinedload(Cart.product)).filter(
        Cart.id == cart_id,
        Cart.user_id == current_user.id
    ).first()

    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )

    if quantity > cart_item.product.stock:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {cart_item.product.stock} items available"
        )

    cart_item.quantity = quantity
    db.commit()

    return get_cart(db, current_user)


# =====================================================
# 4️⃣ REMOVE ITEM FROM CART
# =====================================================
@router.delete("/remove/{cart_id}", status_code=status.HTTP_200_OK)
def remove_from_cart(
    cart_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    cart_item = db.query(Cart).filter(
        Cart.id == cart_id,
        Cart.user_id == current_user.id
    ).first()

    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )

    db.delete(cart_item)
    db.commit()

    return get_cart(db, current_user)