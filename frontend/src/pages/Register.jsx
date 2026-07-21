import { useState } from "react";

import { useNavigate, Link } from "react-router-dom";

import { registerUser } from "../api";

import toast from "react-hot-toast";

export default function Register() {
  const [formData, setFormData] = useState({
    userId: "",

    name: "",

    email: "",

    role: "student",

    password: "",
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    // For students, userId = PRN

    // For staff, userId = email

    const userData = {
      ...formData,

      userId: formData.role === "student" ? formData.userId : formData.email,
    };

    const result = await registerUser(userData);

    if (result.userId) {
      toast.success("Account created! Please login. 🎉");

      navigate("/");
    } else {
      toast.error(result.message || "Registration failed");
    }

    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>🍽️ Smart Canteen</h1>
          <p>Create your account</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>I am a:</label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              style={{
                padding: "12px",
                borderRadius: "8px",
                border: "2px solid #e0e0e0",
              }}
            >
              <option value="student">Student</option>
              <option value="staff">Staff</option>
            </select>
          </div>

          {formData.role === "student" && (
            <div className="form-group">
              <label>PRN Number</label>
              <input
                type="text"
                value={formData.userId}
                onChange={(e) =>
                  setFormData({ ...formData, userId: e.target.value })
                }
                placeholder="Enter your PRN"
                required
              />
            </div>
          )}
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="John Doe"
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              placeholder="your@email.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
          <p className="signup-link">
            Already have an account? <Link to="/">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
