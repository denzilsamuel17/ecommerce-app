from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from typing import List

from database import get_db
import models
import schemas
from auth import admin_required

router = APIRouter(tags=["Products"])


# =====================================================
# CREATE PRODUCT (ADMIN ONLY)
# =====================================================
@router.post(
    "/",
    response_model=schemas.ProductResponse,
    status_code=status.HTTP_201_CREATED
)
def create_product(
    product: schemas.ProductCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_required)
):
    try:
        if product.price < 0:
            raise HTTPException(status_code=400, detail="Price cannot be negative")

        if product.stock < 0:
            raise HTTPException(status_code=400, detail="Stock cannot be negative")

        new_product = models.Product(**product.model_dump())

        db.add(new_product)
        db.commit()
        db.refresh(new_product)

        return new_product

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while creating product"
        )


# =====================================================
# GET ALL PRODUCTS (PUBLIC)
# =====================================================
@router.get(
    "/",
    response_model=List[schemas.ProductResponse]
)
def get_products(db: Session = Depends(get_db)):
    return (
        db.query(models.Product)
        .order_by(models.Product.id.desc())
        .all()
    )


# =====================================================
# GET SINGLE PRODUCT (PUBLIC)
# =====================================================
@router.get(
    "/{product_id}",
    response_model=schemas.ProductResponse
)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = (
        db.query(models.Product)
        .filter(models.Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return product


# =====================================================
# UPDATE PRODUCT (ADMIN ONLY)
# =====================================================
@router.put(
    "/{product_id}",
    response_model=schemas.ProductResponse
)
def update_product(
    product_id: int,
    updated_data: schemas.ProductUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_required)
):
    product = (
        db.query(models.Product)
        .filter(models.Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    update_fields = updated_data.model_dump(exclude_unset=True)

    if "price" in update_fields and update_fields["price"] < 0:
        raise HTTPException(status_code=400, detail="Price cannot be negative")

    if "stock" in update_fields and update_fields["stock"] < 0:
        raise HTTPException(status_code=400, detail="Stock cannot be negative")

    for key, value in update_fields.items():
        setattr(product, key, value)

    try:
        db.commit()
        db.refresh(product)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while updating product"
        )

    return product


# =====================================================
# DELETE PRODUCT (ADMIN ONLY)
# =====================================================
@router.delete(
    "/{product_id}",
    status_code=status.HTTP_200_OK
)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_required)
):
    product = (
        db.query(models.Product)
        .filter(models.Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    try:
        db.delete(product)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Cannot delete product. It may be used in orders."
        )

    return {"message": "Product deleted successfully"}