import { createContext, useContext, useState, useEffect } from "react";

import { loginUser } from "../api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("smartCanteenUser");

    if (storedUser) setUser(JSON.parse(storedUser));

    setLoading(false);
  }, []);

  const login = async (loginId, password) => {
    // First try with loginId as userId (for students with PRN)

    let result = await loginUser({ userId: loginId, password });

    // If that fails, try with loginId as email (for staff)

    if (!result.user) {
      result = await loginUser({ userId: loginId, password });
    }

    if (result.user) {
      localStorage.setItem("smartCanteenUser", JSON.stringify(result.user));

      setUser(result.user);

      return result.user;
    }

    throw new Error(result.message || "Login failed");
  };

  const logout = () => {
    localStorage.removeItem("smartCanteenUser");

    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
