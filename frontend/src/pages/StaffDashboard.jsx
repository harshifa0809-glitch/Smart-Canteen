import { getAllOrders, updateOrderStatus, cancelOrder } from "../api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "./StaffDashboard.css";
import "./ToastStyles.css"; // Ensure this path matches your project structure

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
        toast.success(
          <div className="toast-success">
            <span className="toast-icon">✓</span>
            <span className="toast-message">Order cancelled! Reason: {reason}</span>
          </div>,
          { duration: 4000, position: 'top-right', className: 'toast-container' }
        );
        loadOrders();
      } else {
        toast.error(
          <div className="toast-error">
            <span className="toast-icon">✕</span>
            <span className="toast-message">{res.message || "Failed to cancel"}</span>
          </div>,
          { duration: 5000, position: 'top-right', className: 'toast-container' }
        );
      }
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    const result = await updateOrderStatus(orderId, newStatus);
    if (result.message) {
      toast.success(
        <div className="toast-success">
          <span className="toast-icon">✓</span>
          <span className="toast-message">Order updated to {newStatus}! 🎉</span>
        </div>,
        { duration: 4000, position: 'top-right', className: 'toast-container' }
      );
      loadOrders();
    } else {
      toast.error(
        <div className="toast-error">
          <span className="toast-icon">✕</span>
          <span className="toast-message">Failed to update status</span>
        </div>,
        { duration: 5000, position: 'top-right', className: 'toast-container' }
      );
    }
  };

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <div className="staff-page">
      <div className="staff-background-pattern"></div>
      
      <nav className="navbar staff-navbar">
        <div className="nav-brand">
          <span className="brand-icon">👨‍🍳</span>
          <span>Staff Dashboard</span>
        </div>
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
          <div className="header-text">
            <h1 className="page-title">Order Management 📦</h1>
            <p className="page-subtitle">Track and update student orders in real-time</p>
          </div>
          <div className="filter-buttons">
            {["all", "Pending", "Preparing", "Ready", "Completed", "Cancelled"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`filter-btn ${filter === status ? "active" : ""}`}
                >
                  {status === "all" ? "All Orders" : status}
                </button>
              )
            )}
          </div>
        </div>

        <div className="orders-grid">
          {filteredOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No orders found</h3>
              <p>There are no orders matching the current filter.</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order.orderId} className={`staff-order-card status-${order.status.toLowerCase()}`}>
                <div className="staff-order-header">
                  <div className="order-token">
                    <span className="token-label">Token</span>
                    <span className="token-value">{order.pickupToken}</span>
                  </div>
                  <div className={`status-badge status-${order.status.toLowerCase()}`}>
                    {order.status}
                  </div>
                </div>
                
                <div className="staff-order-body">
                  <div className="order-info-row">
                    <span className="info-label">Student:</span>
                    <span className="info-value">
                      {order.studentName} <span className="prn-tag">(PRN: {order.PRN || "N/A"})</span>
                    </span>
                  </div>
                  
                  <div className="order-items-section">
                    <span className="info-label">Items:</span>
                    <ul className="order-items-list">
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          <span className="item-qty">{item.quantity}x</span>
                          <span className="item-name">{item.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="order-total-row">
                    <span className="total-label">Total Amount</span>
                    <span className="total-value">₹{order.totalAmount}</span>
                  </div>
                </div>

                <div className="staff-order-actions">
                  {order.status === "Pending" && (
                    <button
                      onClick={() => handleStatusUpdate(order.orderId, "Preparing")}
                      className="btn-action btn-preparing"
                    >
                      👨‍🍳 Start Preparing
                    </button>
                  )}

                  {order.status === "Preparing" && (
                    <button
                      onClick={() => handleStatusUpdate(order.orderId, "Ready")}
                      className="btn-action btn-ready"
                    >
                      ✅ Mark Ready
                    </button>
                  )}

                  {order.status === "Ready" && (
                    <button
                      onClick={() => handleStatusUpdate(order.orderId, "Completed")}
                      className="btn-action btn-complete"
                    >
                      🎉 Complete Order
                    </button>
                  )}

                  {order.status === "Completed" && (
                    <div className="completed-badge">✓ Order Completed</div>
                  )}

                  {order.status === "Cancelled" && order.cancellationReason && (
                    <div className="cancelled-info">
                      <strong>Cancelled by {order.cancelledBy}:</strong> {order.cancellationReason}
                    </div>
                  )}

                  {order.status !== "Completed" && order.status !== "Cancelled" && (
                    <button
                      onClick={() => handleCancelOrder(order.orderId)}
                      className="btn-action btn-cancel"
                    >
                      ❌ Cancel Order
                    </button>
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