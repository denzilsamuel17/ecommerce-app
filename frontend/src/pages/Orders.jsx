import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000";

function Orders() {
  const [orders, setOrders] = useState([]);
  const token = localStorage.getItem("token");

  const fetchOrders = async () => {
    const res = await fetch(`${API}/admin/orders`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setOrders(data);
  };

  const updateStatus = async (orderId, newStatus) => {
    await fetch(`${API}/admin/orders/${orderId}?status=${newStatus}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchOrders();
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div style={{ padding: "40px" }}>
      <h1>All Orders</h1>

      {orders.length === 0 && <p>No orders found</p>}

      {orders.map((order) => (
        <div
          key={order.id}
          style={{
            border: "1px solid #ddd",
            padding: "20px",
            marginBottom: "20px",
            borderRadius: "8px",
          }}
        >
          <h3>Order #{order.id}</h3>
          <p>User: {order.user_id}</p>
          <p>Total: ₹{order.total_amount}</p>
          <p>Status: {order.status}</p>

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
      ))}
    </div>
  );
}

export default Orders;