import { getAllOrders, updateOrderStatus, cancelOrder } from "../api";
import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

export default function StaffDashboard() {
  const [orders, setOrders] = useState([]);

  const [filter, setFilter] = useState("all");

  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();

    const interval = setInterval(loadOrders, 5000); // Auto-refresh every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    const data = await getAllOrders();

    setOrders(data.orders || []);
  };
  const handleCancelOrder = async (orderId) => {
    const reason = window.prompt("Enter reason for cancelling this order:");

    if (reason) {
      const res = await cancelOrder(orderId, reason, "staff");

      if (res.message) {
        toast.success(`Order cancelled! Reason: ${reason}`);

        loadOrders();
      } else {
        toast.error(res.message || "Failed to cancel");
      }
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    const result = await updateOrderStatus(orderId, newStatus);

    if (result.message) {
      toast.success(`Order updated to ${newStatus}! ✓`);

      loadOrders(); // Refresh the list
    } else {
      toast.error("Failed to update status");
    }
  };

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <div className="staff-page">
      <nav className="navbar staff-navbar">
        <div className="nav-brand">👨‍ Staff Dashboard</div>
        <div className="nav-links">
          <button onClick={() => navigate("/staff-menu")} className="nav-btn">
            Manage Menu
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

      <div className="staff-container">
        <div className="staff-header">
          <h1>Order Management</h1>
          <div className="filter-buttons">
            {["all", "Pending", "Preparing", "Ready", "Completed"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`filter-btn ${filter === status ? "active" : ""}`}
                >
                  {status === "all" ? "All Orders" : status}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="orders-grid">
          {filteredOrders.length === 0 ? (
            <div className="no-orders">
              <p>📭 No orders found</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order.orderId} className="staff-order-card">
                <div className="staff-order-header">
                  <div className="order-token">{order.pickupToken}</div>
                  <div
                    className={`status-badge status-${order.status.toLowerCase()}`}
                  >
                    {order.status}
                  </div>
                </div>
                <div className="staff-order-body">
                  <p>
                    <strong>Student:</strong> {order.studentName} (PRN:{" "}
                    {order.PRN || "N/A"})
                  </p>
                  <p>
                    <strong>Items:</strong>
                  </p>
                  <ul>
                    {order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.quantity}x {item.name}
                      </li>
                    ))}
                  </ul>
                  <p className="order-total">Total: ₹{order.totalAmount}</p>
                </div>
                <div className="staff-order-actions">
                  {order.status === "Pending" && (
                    <button
                      onClick={() =>
                        handleStatusUpdate(order.orderId, "Preparing")
                      }
                      className="btn-action btn-preparing"
                    >
                      Start Preparing 👨‍🍳
                    </button>
                  )}

                  {order.status === "Preparing" && (
                    <button
                      onClick={() => handleStatusUpdate(order.orderId, "Ready")}
                      className="btn-action btn-ready"
                    >
                      Mark Ready ✅
                    </button>
                  )}

                  {order.status === "Ready" && (
                    <button
                      onClick={() =>
                        handleStatusUpdate(order.orderId, "Completed")
                      }
                      className="btn-action btn-complete"
                    >
                      Complete Order 🎉
                    </button>
                  )}

                  {order.status === "Completed" && (
                    <div className="completed-badge">✓ Completed</div>
                  )}
                  {order.status !== "Completed" &&
                    order.status !== "Cancelled" && (
                      <button
                        onClick={() => handleCancelOrder(order.orderId)}
                        className="btn-action"
                        style={{ background: "#e74c3c", color: "white" }}
                      >
                        Cancel Order ❌
                      </button>
                    )}

                  {order.status === "Cancelled" && order.cancellationReason && (
                    <div
                      style={{
                        background: "#e74c3c",
                        color: "white",
                        padding: "10px",
                        borderRadius: "8px",
                        fontSize: "0.9rem",
                      }}
                    >
                      <strong>Cancelled by {order.cancelledBy}:</strong>{" "}
                      {order.cancellationReason}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
