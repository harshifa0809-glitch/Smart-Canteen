import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyOrders, cancelOrder } from "../api";
import "./MyOrders.css";
import "./ToastStyles.css"; // Ensure this path matches your project structure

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
      toast.error(
        <div className="toast-error">
          <span className="toast-icon">✕</span>
          <span className="toast-message">Failed to load orders</span>
        </div>,
        { duration: 5000, position: 'top-right', className: 'toast-container' }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId) => {
    const reason = window.prompt("Why do you want to cancel this order?");
    if (reason) {
      const res = await cancelOrder(orderId, reason, "student");
      if (res.message) {
        toast.success(
          <div className="toast-success">
            <span className="toast-icon">✓</span>
            <span className="toast-message">Order cancelled successfully!</span>
          </div>,
          { duration: 4000, position: 'top-right', className: 'toast-container' }
        );
        loadOrders(); // Refresh the list
      } else {
        toast.error(
          <div className="toast-error">
            <span className="toast-icon">✕</span>
            <span className="toast-message">{res.message || "Failed to cancel order"}</span>
          </div>,
          { duration: 5000, position: 'top-right', className: 'toast-container' }
        );
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-background-pattern"></div>
      
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">🍽️</span>
          <span>Smart Canteen</span>
        </div>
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
        <div className="page-header">
          <h1 className="page-title">My Orders 📦</h1>
          <p className="page-subtitle">Track the status of your canteen orders</p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No orders yet</h3>
            <p>Hungry? Browse the menu and place your first order!</p>
            <br></br>
            <button onClick={() => navigate("/menu")} className="btn-browse">
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div 
                key={order.orderId} 
                className={`order-card status-${order.status.toLowerCase()}`}
              >
                <div className="order-header">
                  <div className="order-token-info">
                    <span className="token-label">Pickup Token</span>
                    <span className="token-value">{order.pickupToken}</span>
                  </div>
                  <div className={`status-badge status-${order.status.toLowerCase()}`}>
                    {order.status}
                  </div>
                </div>
                
                <div className="order-body">
                  <div className="order-info-row">
                    <span className="info-label">Order ID:</span>
                    <span className="info-value">#{order.orderId.slice(-6).toUpperCase()}</span>
                  </div>
                  
                  <div className="order-items-section">
                    <span className="info-label">Items:</span>
                    <ul className="order-items-list">
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          <span className="item-qty">{item.quantity}x</span>
                          <span className="item-name">{item.name}</span>
                          <span className="item-price">₹{item.price * item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="order-total-row">
                    <span className="total-label">Total Amount</span>
                    <span className="total-value">₹{order.totalAmount}</span>
                  </div>
                </div>

                <div className="order-actions">
                  {order.status === "Pending" && (
                    <button
                      onClick={() => handleCancel(order.orderId)}
                      className="btn-action btn-cancel"
                    >
                      ❌ Cancel Order
                    </button>
                  )}

                  {order.status === "Cancelled" && order.cancellationReason && (
                    <div className="cancelled-info">
                      <strong>Reason:</strong> {order.cancellationReason}
                    </div>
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