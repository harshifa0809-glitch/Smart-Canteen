import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMenu } from "../api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "./Menu.css";
import "./ToastStyles.css"; // Ensure this path matches your project structure

export default function Menu() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    loadMenu();

    // Load initial cart from localStorage when page loads
    const savedCart = localStorage.getItem("cart");
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  const loadMenu = async () => {
    try {
      const data = await getMenu("student");
      setItems(data.items || []);
    } catch (error) {
      toast.error(
        <div className="toast-error">
          <span className="toast-icon">✕</span>
          <span className="toast-message">Failed to load menu</span>
        </div>,
        { duration: 5000, position: 'top-right', className: 'toast-container' }
      );
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    // 1. Get current cart from localStorage
    const currentCart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = currentCart.find((i) => i.itemId === item.itemId);

    // 2. Check stock limits
    if (existing) {
      if (existing.quantity >= item.stock) {
        toast.error(
          <div className="toast-error">
            <span className="toast-icon">✕</span>
            <span className="toast-message">Maximum stock reached for {item.name}!</span>
          </div>,
          { duration: 3000, position: 'top-right', className: 'toast-container' }
        );
        return;
      }
      existing.quantity += 1;
    } else {
      currentCart.push({ ...item, quantity: 1 });
    }

    // 3. Save to localStorage
    localStorage.setItem("cart", JSON.stringify(currentCart));

    // 4. Update React state (This makes the cart number update instantly)
    setCart(currentCart);

    // 5. Show toast
    toast.success(
      <div className="toast-success">
        <span className="toast-icon">✓</span>
        <span className="toast-message">Added {item.name} to cart! 🛒</span>
      </div>,
      { duration: 3000, position: 'top-right', className: 'toast-container' }
    );
  };

  // Calculate cart count from the React state (instantly updates!)
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading today's menu...</p>
      </div>
    );
  }

  return (
    <div className="menu-page">
      <div className="menu-background-pattern"></div>
      
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">🍽️</span>
          <span>Smart Canteen</span>
        </div>
        <div className="nav-links">
          <span className="user-greeting">Hi, {user?.name || "Student"} 👋</span>
          <button onClick={() => navigate("/my-orders")} className="nav-btn">
            My Orders
          </button>
          <button
            onClick={() => navigate("/cart")}
            className="nav-btn cart-btn"
          >
            🛒 Cart <span className="cart-badge">{cartCount}</span>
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

      <div className="menu-container">
        <div className="page-header">
          <h1 className="page-title">Today's Menu 📋</h1>
          <p className="page-subtitle">Fresh, delicious, and ready for pickup!</p>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">😔</div>
            <h3>No items available right now</h3>
            <p>Please check back later for fresh menu updates.</p>
          </div>
        ) : (
          <div className="menu-grid">
            {items.map((item) => (
              <div key={item.itemId} className="menu-card">
                <div className="card-image">
                  <div className="image-placeholder">
                    {item.category === "Beverages" ? "🥤" : 
                     item.category === "Desserts" ? "🍰" : 
                     item.category === "Salads" ? "🥗" : "🍔"}
                  </div>
                  {item.stock < 10 && item.stock > 0 && (
                    <span className="low-stock-badge">Low Stock</span>
                  )}
                </div>
                <div className="card-content">
                  <h3 className="item-name">{item.name}</h3>
                  <div className="item-meta">
                    <span className="item-price">₹{item.price}</span>
                    <span className={`item-stock ${item.stock === 0 ? 'out-of-stock' : ''}`}>
                      {item.stock === 0 ? 'Sold Out' : `✅ ${item.stock} available`}
                    </span>
                  </div>
                  <button
                    onClick={() => addToCart(item)}
                    className="btn-add-to-cart"
                    disabled={item.stock === 0}
                  >
                    {item.stock === 0 ? "Out of Stock" : "Add to Cart 🛒"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}