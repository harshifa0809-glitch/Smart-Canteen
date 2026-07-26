import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../api";
import toast from "react-hot-toast";
import "./Register.css";
import "./ToastStyles.css"; // Import the custom toast styles

export default function Register() {
  const [formData, setFormData] = useState({
    userId: "",
    name: "",
    email: "",
    role: "student",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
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
      // 🎨 Custom Styled Success Toast
      toast.success(
        <div className="toast-success">
         
          <span className="toast-message">Account created! Please login. 🎉</span>
        </div>,
        {
          duration: 4000,
          position: 'top-right',
          className: 'toast-container',
        }
      );
      navigate("/");
    } else {
      // 🎨 Custom Styled Error Toast
      toast.error(
        <div className="toast-error">
          
          <span className="toast-message">{result.message || "Registration failed"}</span>
        </div>,
        {
          duration: 5000,
          position: 'top-right',
          className: 'toast-container',
        }
      );
    }

    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-background-pattern"></div>
      <div className="login-container">
        <div className="login-header">
          <h1 className="logo">LOGO</h1>
          <h2 className="login-title">Create Your Account</h2>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">I am a:</label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className="form-select"
            >
              <option value="student">Student</option>
              <option value="staff">Staff</option>
            </select>
          </div>

          {formData.role === "student" && (
            <div className="form-group">
              <label className="form-label">PRN Number</label>
              <input
                type="text"
                value={formData.userId}
                onChange={(e) =>
                  setFormData({ ...formData, userId: e.target.value })
                }
                placeholder="Enter your PRN"
                required
                className="form-input"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="John Doe"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              placeholder="your@email.com"
              required
              className="form-input"
            />
          </div>

          <div className="form-group password-group">
            <label className="form-label">Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="••••••••"
                required
                className="form-input"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <p className="signup-link">
            Already have an account? <Link to="/">Sign in</Link>
          </p>

          <div className="demo-credentials">
            <p><strong>Registration Info:</strong></p>
            <p>Students: Use your PRN as User ID</p>
            <p>Staff: Your email will be your User ID</p>
          </div>
        </form>
      </div>
    </div>
  );
}