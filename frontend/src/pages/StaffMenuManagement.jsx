import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { getMenu, addMenuItem, toggleMenuAvailability } from "../api";

import toast from "react-hot-toast";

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
    const data = await getMenu("staff"); // Pass 'staff' to see ALL items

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
      toast.success("Item added successfully!");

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
      toast.error(result.message);
    }
  };

  const handleToggle = async (itemId, currentStatus) => {
    const result = await toggleMenuAvailability(itemId, !currentStatus);

    if (result.message) {
      toast.success(result.message);

      loadMenu();
    } else {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="staff-page">
      <nav className="navbar staff-navbar">
        <div className="nav-brand">👨‍ Staff Menu Management</div>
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
        <h1 className="page-title" style={{ color: "#333" }}>
          Menu Management 🍕
        </h1>

        {/* Add New Item Form */}
        <div className="cart-summary" style={{ marginBottom: "30px" }}>
          <h3>Add New Menu Item</h3>
          <form
            onSubmit={handleAddItem}
            className="login-form"
            style={{ marginTop: "15px" }}
          >
            <div className="form-group">
              <label>Item ID (Unique)</label>
              <input
                type="text"
                value={newItem.itemId}
                onChange={(e) =>
                  setNewItem({ ...newItem, itemId: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) =>
                  setNewItem({ ...newItem, name: e.target.value })
                }
                required
              />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Price</label>
                <input
                  type="number"
                  value={newItem.price}
                  onChange={(e) =>
                    setNewItem({ ...newItem, price: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Stock</label>
                <input
                  type="number"
                  value={newItem.stock}
                  onChange={(e) =>
                    setNewItem({ ...newItem, stock: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn-primary">
              Add Item
            </button>
          </form>
        </div>

        {/* Existing Items List */}
        <div className="orders-grid">
          {items.map((item) => (
            <div key={item.itemId} className="staff-order-card">
              <div className="staff-order-header">
                <div className="order-token">{item.name}</div>
                <div
                  className={`status-badge ${item.available ? "status-ready" : "status-pending"}`}
                >
                  {item.available ? "Available" : "Unavailable"}
                </div>
              </div>
              <div className="staff-order-body">
                <p>
                  <strong>ID:</strong> {item.itemId}
                </p>
                <p>
                  <strong>Price:</strong> ₹{item.price} |{" "}
                  <strong>Stock:</strong> {item.stock}
                </p>
                <p>
                  <strong>Category:</strong> {item.category}
                </p>
              </div>
              <div className="staff-order-actions">
                <button
                  onClick={() => handleToggle(item.itemId, item.available)}
                  className={`btn-action ${item.available ? "btn-complete" : "btn-preparing"}`}
                >
                  {item.available ? "Mark Unavailable" : "Mark Available"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
