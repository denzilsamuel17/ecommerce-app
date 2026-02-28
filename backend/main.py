from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine
from models import Base

# Routers
from routes.auth_routes import router as auth_router
from routes.product_routes import router as product_router
from routes.cart_routes import router as cart_router
from routes.order_routes import router as order_router

app = FastAPI(
    title="Ecommerce Backend",
    version="1.0.0",
    description="Mini E-commerce Backend with Admin Order Management"
)

# =========================
# CORS Configuration
# =========================
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# Database Initialization
# =========================
@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully")

# =========================
# Register Routers
# PREFIX ONLY HERE
# =========================
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(product_router, prefix="/products", tags=["Products"])
app.include_router(cart_router, prefix="/cart", tags=["Cart"])
app.include_router(order_router, prefix="/orders", tags=["Orders"])

# =========================
# Root Endpoint
# =========================
@app.get("/")
def home():
    return {
        "message": "Ecommerce Backend Running Successfully ",
        "docs": "/docs"
    }