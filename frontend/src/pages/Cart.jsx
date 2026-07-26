import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { placeOrder } from "../api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "./Cart.css";
import "./ToastStyles.css";

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [placingOrder, setPlacingOrder] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("cart") || "[]"));
  }, []);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const removeFromCart = (itemId) => {
    const newCart = cart.filter((item) => item.itemId !== itemId);
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
    toast.success(
      <div className="toast-success">
        <span className="toast-icon">✓</span>
        <span className="toast-message">Item removed from cart</span>
      </div>,
      { duration: 3000, position: 'top-right', className: 'toast-container' }
    );
  };

  const updateQuantity = (itemId, delta) => {
    const newCart = cart.map((item) => {
      if (item.itemId === itemId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    });
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      return toast.error(
        <div className="toast-error">
          <span className="toast-icon">✕</span>
          <span className="toast-message">Your cart is empty!</span>
        </div>,
        { duration: 3000, position: 'top-right', className: 'toast-container' }
      );
    }

    setPlacingOrder(true);

    try {
      const orderData = {
        studentName: user.name,
        PRN: user.userId,
        items: cart.map((item) => ({
          itemId: item.itemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      };

      const result = await placeOrder(orderData);

      if (result.pickupToken) {
        toast.success(
          <div className="toast-success">
            <span className="toast-icon">✓</span>
            <span className="toast-message">Order placed! Token: {result.pickupToken} 🎉</span>
          </div>,
          { duration: 4000, position: 'top-right', className: 'toast-container' }
        );
        localStorage.removeItem("cart");
        navigate("/my-orders");
      } else {
        toast.error(
          <div className="toast-error">
            <span className="toast-icon">✕</span>
            <span className="toast-message">{result.error || result.message || "Failed to place order"}</span>
          </div>,
          { duration: 5000, position: 'top-right', className: 'toast-container' }
        );
      }
    } catch (error) {
      toast.error(
        <div className="toast-error">
          <span className="toast-icon">✕</span>
          <span className="toast-message">Checkout failed. Please try again.</span>
        </div>,
        { duration: 5000, position: 'top-right', className: 'toast-container' }
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="cart-page">
      <div className="cart-background-pattern"></div>
      
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">🍽️</span>
          <span>Smart Canteen</span>
        </div>
        <button onClick={() => navigate("/menu")} className="nav-btn back-btn">
          ← Back to Menu
        </button>
      </nav>

      <div className="cart-container">
        <div className="page-header">
          <h1 className="page-title">Your Cart</h1>
          <p className="page-subtitle">Review your items before checkout</p>
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added anything yet.</p>
            <button onClick={() => navigate("/menu")} className="btn-browse">
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.itemId} className="cart-item-card">
                  <div className="item-details">
                    <h3 className="item-name">{item.name}</h3>
                    <p className="item-unit-price">₹{item.price} each</p>
                  </div>
                  
                  <div className="item-actions">
                    <div className="quantity-controls">
                      <button 
                        onClick={() => updateQuantity(item.itemId, -1)}
                        className="qty-btn"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.itemId, 1)}
                        className="qty-btn"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    
                    <div className="item-line-total">₹{item.price * item.quantity}</div>
                    
                    <button
                      onClick={() => removeFromCart(item.itemId)}
                      className="btn-remove"
                      aria-label="Remove item"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary-card">
              <h3 className="summary-title">Order Summary</h3>
              
              <div className="summary-details">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{totalAmount}</span>
                </div>
                <div className="summary-row">
                  <span>Taxes & Fees</span>
                  <span>₹0</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-row total-row">
                  <span>Total</span>
                  <span className="total-amount">₹{totalAmount}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="btn-checkout"
                disabled={placingOrder}
              >
                {placingOrder ? (
                  <span className="checkout-loading">
                    <span className="mini-spinner"></span>
                    Placing Order...
                  </span>
                ) : (
                  "Place Order"
                )}
              </button>
              
              <p className="checkout-note">
                By placing this order, you agree to pick it up at the canteen counter.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}