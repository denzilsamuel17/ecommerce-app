import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://127.0.0.1:8000";

function Admin() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    image_url: "",
    category: "",
  });

  /* ================= AUTH CHECK ================= */

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "admin") {
      localStorage.clear();
      navigate("/");
      return;
    }

    fetchAll();
  }, [navigate]);

  const getAuthHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  /* ================= SAFE FETCH ================= */

  const safeFetch = async (url, options = {}) => {
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          ...getAuthHeader(),
          ...(options.headers || {}),
        },
      });

      if (res.status === 401) {
        localStorage.clear();
        navigate("/");
        return null;
      }

      if (!res.ok) return null;

      return await res.json();
    } catch {
      return null;
    }
  };

  const fetchAll = () => {
    fetchProducts();
    fetchOrders();
    fetchStats();
  };

  /* ================= FETCH ================= */

  const fetchProducts = async () => {
    const data = await safeFetch(`${API}/products/`);
    if (Array.isArray(data)) setProducts(data);
  };

  const fetchOrders = async () => {
    const data = await safeFetch(`${API}/orders/admin/all`);
    if (Array.isArray(data)) setOrders(data);
  };

  const fetchStats = async () => {
    const data = await safeFetch(`${API}/orders/admin/stats`);
    if (data && typeof data === "object") setStats(data);
  };

  /* ================= PRODUCT CRUD ================= */

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      price: "",
      stock: "",
      image_url: "",
      category: "",
    });
    setIsEditing(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    const url = isEditing
      ? `${API}/products/${editingId}`
      : `${API}/products/`;

    const method = isEditing ? "PUT" : "POST";

    await safeFetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    resetForm();
    fetchProducts();
  };

  const handleEdit = (product) => {
    setForm(product);
    setIsEditing(true);
    setEditingId(product.id);
  };

  const deleteProduct = async (id) => {
    await safeFetch(`${API}/products/${id}`, {
      method: "DELETE",
    });
    fetchProducts();
  };

  /* ================= ORDER STATUS ================= */

  const updateStatus = async (orderId, newStatus) => {
    await safeFetch(
      `${API}/orders/admin/status/${orderId}?new_status=${newStatus}`,
      { method: "PUT" }
    );
    fetchOrders();
  };

  /* ================= UI ================= */

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Admin Dashboard</h1>

      {/* ================= STATS ================= */}
      {stats && (
        <div style={styles.statsGrid}>
          <StatCard title="Total Products" value={stats.total_products} />
          <StatCard title="Total Orders" value={stats.total_orders} />
          <StatCard title="Total Users" value={stats.total_users} />
          <StatCard title="Revenue" value={`₹${stats.total_revenue}`} />
        </div>
      )}

      {/* ================= PRODUCTS ================= */}
      <div style={styles.section}>
        <h2>{isEditing ? "Update Product" : "Add Product"}</h2>

        <form onSubmit={handleSubmit} style={styles.form}>
          {Object.keys(form).map((key) => (
            <input
              key={key}
              name={key}
              value={form[key]}
              onChange={handleChange}
              placeholder={key.replace("_", " ").toUpperCase()}
              required
              style={styles.input}
            />
          ))}

          <button style={styles.primaryBtn}>
            {isEditing ? "Update Product" : "Add Product"}
          </button>
        </form>

        <div style={styles.table}>
          {Array.isArray(products) &&
            products.map((p) => (
              <div key={p.id} style={styles.row}>
                <span>{p.name}</span>
                <span>₹{p.price}</span>
                <div>
                  <button
                    style={styles.editBtn}
                    onClick={() => handleEdit(p)}
                  >
                    Edit
                  </button>
                  <button
                    style={styles.deleteBtn}
                    onClick={() => deleteProduct(p.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* ================= ORDERS ================= */}
      <div style={styles.section}>
        <h2>All Orders</h2>

        {Array.isArray(orders) &&
          orders.map((order) => (
            <div key={order.id} style={styles.orderCard}>
              {/* Order Header */}
              <div style={styles.orderHeader}>
                <strong>Order #{order.id}</strong>
                <span>₹{order.total_amount}</span>
                <span>{order.status}</span>
              </div>

              {/* Order Items */}
              {Array.isArray(order.items) &&
                order.items.map((item) => (
                  <div key={item.id} style={styles.itemRow}>
                    <img
                      src={item.product?.image_url}
                      alt={item.product?.name}
                      style={styles.itemImage}
                    />
                    <div>
                      <div style={{ fontWeight: 500 }}>
                        {item.product?.name}
                      </div>
                      <div>
                        Qty: {item.quantity} | ₹{item.price}
                      </div>
                    </div>
                  </div>
                ))}

              {/* Status Buttons */}
              <div style={styles.statusButtons}>
                <button onClick={() => updateStatus(order.id, "Confirmed")}>
                  Confirm
                </button>
                <button onClick={() => updateStatus(order.id, "Shipped")}>
                  Ship
                </button>
                <button onClick={() => updateStatus(order.id, "Delivered")}>
                  Deliver
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ================= STAT CARD ================= */

function StatCard({ title, value }) {
  return (
    <div style={styles.statCard}>
      <h4>{title}</h4>
      <p>{value}</p>
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  container: {
    maxWidth: "1200px",
    margin: "40px auto",
    fontFamily: "Segoe UI",
  },
  title: { marginBottom: "30px" },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
    marginBottom: "40px",
  },

  statCard: {
    padding: "20px",
    background: "#f8fafc",
    borderRadius: "10px",
    textAlign: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  },

  section: { marginBottom: "50px" },

  form: {
    display: "grid",
    gap: "10px",
    marginBottom: "20px",
  },

  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ddd",
  },

  primaryBtn: {
    padding: "10px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },

  table: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  row: {
    display: "flex",
    justifyContent: "space-between",
    padding: "15px",
    border: "1px solid #eee",
    borderRadius: "8px",
  },

  orderCard: {
    border: "1px solid #ddd",
    borderRadius: "10px",
    padding: "15px",
    marginBottom: "20px",
  },

  orderHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "15px",
  },

  itemRow: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "10px",
    background: "#f9fafb",
    padding: "10px",
    borderRadius: "6px",
  },

  itemImage: {
    width: "60px",
    height: "60px",
    objectFit: "cover",
    borderRadius: "6px",
  },

  statusButtons: {
    marginTop: "10px",
    display: "flex",
    gap: "10px",
  },

  editBtn: {
    marginRight: "10px",
    background: "#16a34a",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },

  deleteBtn: {
    background: "#dc2626",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default Admin;