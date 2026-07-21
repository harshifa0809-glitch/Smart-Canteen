import toast from "react-hot-toast";
import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getMyOrders, cancelOrder } from "../api";
export default function MyOrders() {
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const { user } = useAuth();

  useEffect(() => {
    if (user && user.userId) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      const data = await getMyOrders(user.userId); // user.userId holds the PRN

      setOrders(data.orders || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  const handleCancel = async (orderId) => {
    const reason = window.prompt("Why do you want to cancel this order?");

    if (reason) {
      const res = await cancelOrder(orderId, reason, "student");

      if (res.message) {
        toast.success("Order cancelled successfully!");

        loadOrders(); // Refresh the list
      } else {
        toast.error(res.message || "Failed to cancel order");
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: "#f39c12",
      Preparing: "#3498db",
      Ready: "#2ecc71",
      Completed: "#27ae60",
      Cancelled: "#e74c3c",
    };

    return colors[status] || "#95a5a6";
  };

  if (loading)
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading orders...</p>
      </div>
    );

  return (
    <div className="orders-page">
      <nav className="navbar">
        <div className="nav-brand">🍽️ Smart Canteen</div>
        <div className="nav-links">
          <button onClick={() => navigate("/menu")} className="nav-btn">
            Menu
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("smartCanteenUser");
              navigate("/");
            }}
            className="nav-btn logout-btn"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="orders-container">
        <h1 className="page-title">My Orders 📦</h1>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <p className="empty-icon">📭</p>
            <h2>No orders yet</h2>
            <button onClick={() => navigate("/menu")} className="btn-primary">
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.orderId} className="order-card">
                <div className="order-header">
                  <div className="order-id">
                    Order #{order.orderId.slice(-6)}
                  </div>
                  <div
                    className="order-status"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {order.status}
                  </div>
                </div>
                <div className="order-details">
                  <p>
                    <strong>Token:</strong> {order.pickupToken}
                  </p>
                  <p>
                    <strong>Items:</strong>
                  </p>
                  <ul className="order-items">
                    {order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.name} x {item.quantity} - ₹
                        {item.price * item.quantity}
                      </li>
                    ))}
                  </ul>
                  <p>
                    <strong>Total:</strong> ₹{order.totalAmount}
                  </p>
                  {order.status === "Pending" && (
                    <button
                      onClick={() => handleCancel(order.orderId)}
                      style={{
                        background: "#e74c3c",
                        color: "white",
                        border: "none",
                        padding: "8px 15px",
                        borderRadius: "5px",
                        cursor: "pointer",
                        marginTop: "10px",
                      }}
                    >
                      Cancel Order ❌
                    </button>
                  )}

                  {/* Show reason if it was cancelled */}

                  {order.status === "Cancelled" && order.cancellationReason && (
                    <p style={{ color: "#e74c3c", marginTop: "10px" }}>
                      <strong>Reason:</strong> {order.cancellationReason}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
