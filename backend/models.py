from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    ForeignKey,
    DateTime,
    Boolean,
    UniqueConstraint,
    Index
)
from sqlalchemy.orm import relationship
from datetime import datetime

from database import Base


# =====================================================
# USER TABLE
# =====================================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)

    is_admin = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    orders = relationship(
        "Order",
        back_populates="user",
        lazy="selectin"
    )

    cart_items = relationship(
        "Cart",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin"
    )


# =====================================================
# PRODUCT TABLE
# =====================================================
class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(String, nullable=True)

    price = Column(Float, nullable=False)
    stock = Column(Integer, default=0, nullable=False)

    image_url = Column(String, nullable=True)
    category = Column(String(100), nullable=True, index=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    cart_items = relationship(
        "Cart",
        back_populates="product",
        cascade="all, delete-orphan",
        lazy="selectin"
    )

    # ❌ DO NOT CASCADE DELETE ORDER HISTORY
    order_items = relationship(
        "OrderItem",
        back_populates="product",
        lazy="selectin"
    )


# =====================================================
# CART TABLE
# =====================================================
class Cart(Base):
    __tablename__ = "cart"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    product_id = Column(
        Integer,
        ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    quantity = Column(Integer, default=1, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    __table_args__ = (
        UniqueConstraint("user_id", "product_id", name="unique_user_product"),
        Index("idx_cart_user_product", "user_id", "product_id"),
    )

    # Relationships
    user = relationship("User", back_populates="cart_items", lazy="joined")
    product = relationship("Product", back_populates="cart_items", lazy="joined")


# =====================================================
# ORDER TABLE
# =====================================================
class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    total_amount = Column(Float, nullable=False, default=0.0)

    status = Column(
        String(50),
        default="Pending",
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
        index=True
    )

    # Relationships
    user = relationship("User", back_populates="orders", lazy="joined")

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan",
        lazy="selectin"
    )


# =====================================================
# ORDER ITEMS TABLE
# =====================================================
class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(
        Integer,
        ForeignKey("orders.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # 🚨 IMPORTANT: DO NOT CASCADE DELETE PRODUCT HISTORY
    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        nullable=False,
        index=True
    )

    quantity = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)  # Price at time of purchase

    # Relationships
    order = relationship("Order", back_populates="items", lazy="joined")
    product = relationship("Product", back_populates="order_items", lazy="joined")