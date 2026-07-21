import { useState } from "react";

import { useNavigate, Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import toast from "react-hot-toast";

export default function Login() {
  const [loginId, setLoginId] = useState(""); // Can be PRN or Email

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const user = await login(loginId, password);

      toast.success(`Welcome back, ${user.name}! 🎉`);

      // Route based on role

      if (user.role === "staff" || user.role === "admin") {
        navigate("/staff-menu");
      } else {
        navigate("/menu");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>🍽️ Smart Canteen</h1>
          <p>Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>PRN (Students) or Email (Staff/Admin)</label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Enter PRN or Email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="signup-link">
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>

          <div className="demo-credentials">
            <p>
              <strong>Demo Credentials:</strong>
            </p>
            <p>Student: Use PRN (e.g., 123456789)</p>
            <p>Staff: Use Email (e.g., staff@canteen.com)</p>
          </div>
        </form>
      </div>
    </div>
  );
}
