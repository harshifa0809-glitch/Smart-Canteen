import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import { AuthProvider, useAuth } from "./context/AuthContext";

// 1. Import all your pages

import Login from "./pages/Login";

import Register from "./pages/Register";

import Menu from "./pages/Menu";

import Cart from "./pages/Cart";

import MyOrders from "./pages/MyOrders";

import StaffDashboard from "./pages/StaffDashboard";

import StaffMenuManagement from "./pages/StaffMenuManagement"; // <-- NEW IMPORT

import "./index.css";

// Protected Route Component (Keeps students out of staff pages)

const ProtectedRoute = ({ children, requireStaff }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;

  if (!user) return <Navigate to="/" replace />;

  if (requireStaff && user.role !== "staff" && user.role !== "admin") {
    return <Navigate to="/menu" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,

            style: { background: "#363636", color: "#fff" },

            success: {
              duration: 3000,
              iconTheme: { primary: "#2ecc71", secondary: "#fff" },
            },

            error: {
              duration: 4000,
              iconTheme: { primary: "#e74c3c", secondary: "#fff" },
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student Routes */}
          <Route
            path="/menu"
            element={
              <ProtectedRoute>
                <Menu />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          {/* Staff Routes */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute requireStaff>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          {/* 👇 THIS IS YOUR NEW ROUTE  */}
          <Route
            path="/staff-menu"
            element={
              <ProtectedRoute requireStaff>
                <StaffMenuManagement />
              </ProtectedRoute>
            }
          />

          {/* 👆 END OF NEW ROUTE 👆 */}
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;