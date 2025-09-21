// AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { setAuthToken } from "../hooks/apiHooks"; // adjust import path

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(null);

  // Load token from localStorage on app start
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedAdmin = localStorage.getItem("admin");

    if (storedToken && storedAdmin) {
      setToken(storedToken);
      setAdmin(JSON.parse(storedAdmin));
      setAuthToken(storedToken); // ✅ restore auth header
    }
  }, []);

  // Save to localStorage when token/admin changes
  useEffect(() => {
    if (token && admin) {
      localStorage.setItem("token", token);
      localStorage.setItem("admin", JSON.stringify(admin));
      setAuthToken(token); // ✅ set header
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("admin");
      setAuthToken(null); // ❌ clear header
    }
  }, [token, admin]);

  const login = (data) => {
    setToken(data.token);
    setAdmin({
      _id: data._id,
      name: data.name,
      email: data.email,
      destination: data.destination,
    });
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
    localStorage.clear();
    setAuthToken(null); // clear axios header
  };

  return (
    <AuthContext.Provider value={{ admin, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
