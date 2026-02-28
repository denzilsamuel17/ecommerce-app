import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://127.0.0.1:8000";

function OrderHistory() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ================= AUTH + FETCH ================= */
  useEffect(() => {
    if (!token || token === "undefined" || token === "null") {
      localStorage.clear();
      navigate("/");
      return;
    }

    fetchOrders();
  }, []);

  const handleUnauthorized = () => {
    localStorage.clear();
    navigate("/");
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API}/orders/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) return handleUnauthorized();
      if (!res.ok) throw new Error("Failed to load orders");

      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Unable to load orders");
    } finally {
      setLoading(false);
    }
  };

  const goHome = () => navigate("/products");

  /* ================= UI ================= */

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h2>🛍️ My Orders</h2>
        <button onClick={goHome} style={styles.homeBtn}>
          Continue Shopping
        </button>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div key={order.id} style={styles.orderCard}>
            {/* ORDER SUMMARY */}
            <div style={styles.orderHeader}>
              <div>
                <p><strong>Order ID:</strong> #{order.id}</p>
                <p>
                  <strong>Placed On:</strong>{" "}
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>

              <div style={{ textAlign: "right" }}>
                <p><strong>Total:</strong> ₹{order.total_amount}</p>
                <span style={getStatusStyle(order.status)}>
                  {order.status}
                </span>
              </div>
            </div>

            {/* ORDER ITEMS */}
            <div style={styles.itemsContainer}>
              {order.items?.map((item) => (
                <div key={item.id} style={styles.itemRow}>
                  {/* Product Image */}
                  <img
                    src={
                      item.product?.image_url ||
                      "https://via.placeholder.com/100"
                    }
                    alt={item.product?.name}
                    style={styles.image}
                  />

                  {/* Product Info */}
                  <div style={styles.productInfo}>
                    <h4 style={{ margin: 0 }}>
                      {item.product?.name}
                    </h4>
                    <p style={styles.itemDetails}>
                      ₹{item.price} × {item.quantity}
                    </p>
                    <p style={styles.subtotal}>
                      Subtotal: ₹{item.price * item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

/* ================= STATUS COLOR ================= */

const getStatusStyle = (status) => {
  let color = "#ff9800";

  if (status === "Confirmed") color = "#2196F3";
  if (status === "Shipped") color = "#673ab7";
  if (status === "Delivered") color = "#4caf50";
  if (status === "Cancelled") color = "#f44336";

  return {
    padding: "6px 12px",
    borderRadius: "20px",
    backgroundColor: color,
    color: "#fff",
    fontSize: "13px",
    fontWeight: "bold",
  };
};

/* ================= STYLES ================= */

const styles = {
  page: {
    padding: "40px",
    maxWidth: "1000px",
    margin: "auto",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
  },

  homeBtn: {
    backgroundColor: "#111",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },

  orderCard: {
    border: "1px solid #e0e0e0",
    borderRadius: "10px",
    marginBottom: "30px",
    overflow: "hidden",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  },

  orderHeader: {
    backgroundColor: "#f5f5f5",
    padding: "15px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  itemsContainer: {
    padding: "20px",
  },

  itemRow: {
    display: "flex",
    alignItems: "center",
    marginBottom: "20px",
    borderBottom: "1px solid #eee",
    paddingBottom: "15px",
  },

  image: {
    width: "100px",
    height: "100px",
    objectFit: "cover",
    borderRadius: "8px",
    marginRight: "20px",
  },

  productInfo: {
    flex: 1,
  },

  itemDetails: {
    margin: "5px 0",
    color: "#666",
  },

  subtotal: {
    fontWeight: "bold",
    marginTop: "5px",
  },
};

export default OrderHistory;