import { useState, useEffect } from "react";

import { useNavigate } from "react-router-dom";

import { placeOrder } from "../api";

import { useAuth } from "../context/AuthContext";

import toast from "react-hot-toast";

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
    0,
  );

  const removeFromCart = (itemId) => {
    const newCart = cart.filter((item) => item.itemId !== itemId);

    setCart(newCart);

    localStorage.setItem("cart", JSON.stringify(newCart));

    toast.success("Item removed");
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
    if (cart.length === 0) return toast.error("Your cart is empty!");

    setPlacingOrder(true);

    try {
      const orderData = {
        studentName: user.name,

        PRN: user.userId, // Sending the PRN to DynamoDB

        items: cart.map((item) => ({
          itemId: item.itemId,

          name: item.name,

          price: item.price,

          quantity: item.quantity,
        })),
      };

      const result = await placeOrder(orderData);

      if (result.pickupToken) {
        toast.success(`Order placed! Token: ${result.pickupToken} 🎉`);

        localStorage.removeItem("cart");

        navigate("/my-orders");
      } else {
        toast.error(result.error || result.message || "Failed to place order");
      }
    } catch (error) {
      toast.error("Checkout failed. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="cart-page">
      <nav className="navbar">
        <div className="nav-brand">️ Smart Canteen</div>
        <button onClick={() => navigate("/menu")} className="nav-btn">
          ← Back to Menu
        </button>
      </nav>

      <div className="cart-container">
        <h1 className="page-title">Your Cart </h1>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <p className="empty-icon"></p>
            <h2>Your cart is empty</h2>
            <button onClick={() => navigate("/menu")} className="btn-primary">
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cart.map((item) => (
                <div key={item.itemId} className="cart-item">
                  <div className="item-info">
                    <h3>{item.name}</h3>
                    <p className="item-price">₹{item.price}</p>
                  </div>
                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(item.itemId, -1)}>
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.itemId, 1)}>
                      +
                    </button>
                  </div>
                  <div className="item-total">{item.price * item.quantity}</div>
                  <button
                    onClick={() => removeFromCart(item.itemId)}
                    className="btn-remove"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>₹{totalAmount}</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>₹{totalAmount}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="btn-checkout"
                disabled={placingOrder}
              >
                {placingOrder ? "Placing Order..." : "Place Order 🎉"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
