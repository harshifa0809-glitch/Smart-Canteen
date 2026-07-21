import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { getMenu } from "../api";

import { useAuth } from "../context/AuthContext";

import toast from "react-hot-toast";

export default function Menu() {
  const [items, setItems] = useState([]);

  const [cart, setCart] = useState([]); // <--- FIX: Use state for the cart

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
      toast.error("Failed to load menu");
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
        toast.error("Maximum stock reached!");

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

    // 5. Show toast (MOVED OUTSIDE of setCart so it only fires ONCE!)

    toast.success(`Added ${item.name} to cart! 🛒`);
  };

  // Calculate cart count from the React state (instantly updates!)

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (loading)
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading menu...</p>
      </div>
    );

  return (
    <div className="menu-page">
      <nav className="navbar">
        <div className="nav-brand">🍽️ Smart Canteen</div>
        <div className="nav-links">
          <span style={{ color: "#333", fontWeight: "bold" }}>
            Hi, {user?.name}
          </span>
          <button onClick={() => navigate("/my-orders")} className="nav-btn">
            My Orders
          </button>
          <button
            onClick={() => navigate("/cart")}
            className="nav-btn cart-btn"
          >
            🛒 Cart ({cartCount})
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
        <h1 className="page-title">Today's Menu 📋</h1>
        <div className="menu-grid">
          {items.length === 0 ? (
            <p style={{ color: "white", textAlign: "center", width: "100%" }}>
              No items available right now. 😔
            </p>
          ) : (
            items.map((item) => (
              <div key={item.itemId} className="menu-card">
                <div className="card-image">
                  <div className="image-placeholder">🍔</div>
                </div>
                <div className="card-content">
                  <h3>{item.name}</h3>
                  <p className="price">₹{item.price}</p>
                  <p className="stock">✅ {item.stock} available</p>
                  <button
                    onClick={() => addToCart(item)}
                    className="btn-add-to-cart"
                  >
                    Add to Cart 🛒
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
