from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List


# =====================================================
# USER SCHEMAS
# =====================================================

class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


# =====================================================
# PRODUCT SCHEMAS
# =====================================================

class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    description: Optional[str] = Field(None, max_length=2000)
    price: float = Field(..., gt=0)
    stock: int = Field(..., ge=0)
    image_url: Optional[str] = Field(None, max_length=500)
    category: Optional[str] = Field(None, max_length=100)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=255)
    description: Optional[str] = Field(None, max_length=2000)
    price: Optional[float] = Field(None, gt=0)
    stock: Optional[int] = Field(None, ge=0)
    image_url: Optional[str] = Field(None, max_length=500)
    category: Optional[str] = Field(None, max_length=100)


class ProductResponse(ProductBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# =====================================================
# CART SCHEMAS
# =====================================================

class CartItemDetail(BaseModel):
    product_id: int
    name: str
    price: float
    quantity: int
    image_url: Optional[str]
    subtotal: float


class CartFullResponse(BaseModel):
    items: List[CartItemDetail]
    total_amount: float


# =====================================================
# ORDER SCHEMAS (UPDATED PROFESSIONAL VERSION)
# =====================================================

# 🔹 Product inside order item
class OrderProductResponse(BaseModel):
    id: int
    name: str
    price: float
    image_url: Optional[str]

    class Config:
        from_attributes = True


# 🔹 Order Item with product details
class OrderItemResponse(BaseModel):
    id: int
    quantity: int
    price: float
    product: OrderProductResponse

    class Config:
        from_attributes = True


# 🔹 USER ORDER RESPONSE (Full Order with Items)
class UserOrderResponse(BaseModel):
    id: int
    total_amount: float
    status: str
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True


# 🔹 ORDER SUMMARY (Single Order)
class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: str
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True


# 🔹 ADMIN ORDER RESPONSE (Includes user + items)
class AdminOrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: str
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True