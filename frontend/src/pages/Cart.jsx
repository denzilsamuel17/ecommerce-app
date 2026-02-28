import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./cart.css";

const API = "http://127.0.0.1:8000";

function Cart() {
  const [cart, setCart] = useState({ items: [], total_amount: 0 });
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // ===============================
  // Fetch Cart
  // ===============================
  const fetchCart = async () => {
    try {
      const res = await fetch(`${API}/cart/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch cart");

      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error("Cart fetch error:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // ===============================
  // Update Quantity
  // ===============================
  const updateQuantity = async (cartId, newQuantity) => {
    if (newQuantity <= 0) return;

    try {
      await fetch(
        `${API}/cart/update/${cartId}?quantity=${newQuantity}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchCart();
    } catch (err) {
      console.error("Quantity update failed", err);
    }
  };

  // ===============================
  // Remove Item
  // ===============================
  const removeItem = async (cartId) => {
    try {
      await fetch(`${API}/cart/remove/${cartId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchCart();
    } catch (err) {
      console.error("Remove failed", err);
    }
  };

  // ===============================
  // Place Order
  // ===============================
  const placeOrder = async () => {
    try {
      const res = await fetch(`${API}/orders/place/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Order failed");
      }

      alert("Order placed successfully!");
      fetchCart();
      navigate("/my-orders");
    } catch (err) {
      alert("Unable to place order");
      console.error(err);
    }
  };

  return (
    <div className="cart-page">
      
      {/* Header */}
      <div className="cart-header">
        <h1>🛒 Your Cart</h1>

      </div>

      {cart.items.length === 0 ? (
        <p className="empty-text">Your cart is empty.</p>
      ) : (
        <div className="cart-container">

          {/* LEFT - ITEMS */}
          <div className="cart-items">
            {cart.items.map((item) => (
              <div key={item.cart_id} className="cart-card">

                {/* Product Image */}
                <img
                  src={
                    item.image_url
                      ? item.image_url
                      : "https://via.placeholder.com/120"
                  }
                  alt={item.name}
                  className="cart-image"
                />

                {/* Details */}
                <div className="cart-details">
                  <h3>{item.name}</h3>
                  <p className="price">₹{item.price}</p>

                  {/* Quantity Controls */}
                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        updateQuantity(item.cart_id, item.quantity - 1)
                      }
                    >
                      −
                    </button>

                    <span className="quantity-number">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        updateQuantity(item.cart_id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Remove */}
                <button
                  className="remove-btn"
                  onClick={() => removeItem(item.cart_id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* RIGHT - SUMMARY */}
          <div className="order-summary">
            <h2>Order Summary</h2>
            <p className="total-amount">Total: ₹{cart.total_amount}</p>

            <button
              className="place-order-btn"
              onClick={placeOrder}
            >
              Place Order
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

export default Cart;