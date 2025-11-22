// Context/UserContext.js
import React, { createContext, useContext, useState, useEffect } from "react";

const UserContext = createContext(undefined);

// Custom hook
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserProvider");
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // Load user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (stored && storedToken) {
      setUser(JSON.parse(stored));
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  // Login function
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", authToken);
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  // Update user in both state + storage
  const updateUser = (data) => {
    setUser(data);
    localStorage.setItem("user", JSON.stringify(data));
  };

  return (
    <UserContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        updateUser,
        loading,
        API_BASE_URL,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
