import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMenu, addMenuItem, toggleMenuAvailability } from "../api";
import toast from "react-hot-toast";
import "./StaffMenuManagement.css";
import "./ToastStyles.css";

export default function StaffMenuManagement() {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({
    itemId: "",
    name: "",
    price: "",
    stock: "",
    category: "Snacks",
    prepTime: 10,
  });

  const navigate = useNavigate();

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    const data = await getMenu("staff");
    setItems(data.items || []);
  };

  const handleAddItem = async (e) => {
    e.preventDefault();

    const payload = {
      ...newItem,
      price: parseFloat(newItem.price),
      stock: parseInt(newItem.stock),
      prepTime: parseInt(newItem.prepTime),
      available: true,
    };

    const result = await addMenuItem(payload);

    if (result.item) {
      toast.success(
        <div className="toast-success">
          <span className="toast-icon">✓</span>
          <span className="toast-message">Item added successfully! 🎉</span>
        </div>,
        {
          duration: 4000,
          position: 'top-right',
          className: 'toast-container',
        }
      );
      loadMenu();
      setNewItem({
        itemId: "",
        name: "",
        price: "",
        stock: "",
        category: "Snacks",
        prepTime: 10,
      });
    } else {
      toast.error(
        <div className="toast-error">
          <span className="toast-icon"></span>
          <span className="toast-message">{result.message}</span>
        </div>,
        {
          duration: 5000,
          position: 'top-right',
          className: 'toast-container',
        }
      );
    }
  };

  const handleToggle = async (itemId, currentStatus) => {
    const result = await toggleMenuAvailability(itemId, !currentStatus);

    if (result.message) {
      toast.success(
        <div className="toast-success">
          <span className="toast-icon">✓</span>
          <span className="toast-message">{result.message}</span>
        </div>,
        {
          duration: 4000,
          position: 'top-right',
          className: 'toast-container',
        }
      );
      loadMenu();
    } else {
      toast.error(
        <div className="toast-error">
          <span className="toast-icon">✕</span>
          <span className="toast-message">Failed to update status</span>
        </div>,
        {
          duration: 5000,
          position: 'top-right',
          className: 'toast-container',
        }
      );
    }
  };

  return (
    <div className="staff-page">
      <div className="staff-background-pattern"></div>
      
      <nav className="navbar staff-navbar">
        <div className="nav-brand">
          <span className="brand-icon">‍🍳</span>
          <span>Staff Menu Management</span>
        </div>
        <div className="nav-links">
          <button onClick={() => navigate("/staff")} className="nav-btn">
            Manage Orders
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
        <div className="page-header">
          <h1 className="page-title">Menu Management </h1>
          <p className="page-subtitle">Add, edit, and manage your canteen menu items</p>
        </div>

        {/* Add New Item Form */}
        <div className="form-card">
          <h3 className="card-title">Add New Menu Item</h3>
          <form onSubmit={handleAddItem} className="staff-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Item ID (Unique)</label>
                <input
                  type="text"
                  value={newItem.itemId}
                  onChange={(e) =>
                    setNewItem({ ...newItem, itemId: e.target.value })
                  }
                  placeholder="e.g., ITEM001"
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  value={newItem.name}
                  onChange={(e) =>
                    setNewItem({ ...newItem, name: e.target.value })
                  }
                  placeholder="e.g., Veg Burger"
                  required
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input
                  type="number"
                  value={newItem.price}
                  onChange={(e) =>
                    setNewItem({ ...newItem, price: e.target.value })
                  }
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Stock</label>
                <input
                  type="number"
                  value={newItem.stock}
                  onChange={(e) =>
                    setNewItem({ ...newItem, stock: e.target.value })
                  }
                  placeholder="0"
                  min="0"
                  required
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  value={newItem.category}
                  onChange={(e) =>
                    setNewItem({ ...newItem, category: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="Snacks">Snacks</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Main Course">Main Course</option>
                  <option value="Desserts">Desserts</option>
                  <option value="Salads">Salads</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Prep Time (min)</label>
                <input
                  type="number"
                  value={newItem.prepTime}
                  onChange={(e) =>
                    setNewItem({ ...newItem, prepTime: e.target.value })
                  }
                  placeholder="10"
                  min="1"
                  required
                  className="form-input"
                />
              </div>
            </div>

            <button type="submit" className="btn-add-item">
              <span className="btn-icon"></span>
              Add Item
            </button>
          </form>
        </div>

        {/* Existing Items List */}
        <div className="section-header">
          <h3 className="section-title">Current Menu Items</h3>
          <span className="item-count">{items.length} items</span>
        </div>

        <div className="menu-grid">
          {items.map((item) => (
            <div key={item.itemId} className={`menu-card ${!item.available ? 'unavailable' : ''}`}>
              <div className="menu-card-header">
                <div className="menu-icon">🍽️</div>
                <div className={`availability-badge ${item.available ? 'available' : 'unavailable'}`}>
                  {item.available ? '✓ Available' : '✗ Unavailable'}
                </div>
              </div>
              
              <div className="menu-card-body">
                <h4 className="menu-item-name">{item.name}</h4>
                <p className="menu-item-id">ID: {item.itemId}</p>
                
                <div className="menu-details">
                  <div className="detail-item">
                    <span className="detail-label">Price</span>
                    <span className="detail-value price">₹{item.price}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Stock</span>
                    <span className={`detail-value ${item.stock < 10 ? 'low-stock' : ''}`}>
                      {item.stock} units
                    </span>
                  </div>
                </div>

                <div className="menu-meta">
                  <span className="meta-tag">{item.category}</span>
                  <span className="meta-tag">⏱️ {item.prepTime} min</span>
                </div>
              </div>

              <div className="menu-card-actions">
                <button
                  onClick={() => handleToggle(item.itemId, item.available)}
                  className={`btn-toggle ${item.available ? 'btn-unavailable' : 'btn-available'}`}
                >
                  {item.available ? 'Mark Unavailable' : 'Mark Available'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {items.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No menu items yet</h3>
            <p>Start by adding your first menu item above!</p>
          </div>
        )}
      </div>
    </div>
  );
}