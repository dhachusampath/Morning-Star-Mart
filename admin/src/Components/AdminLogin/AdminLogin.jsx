import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiLock,
  FiEye,
  FiEyeOff,
  FiLogIn,
  FiAlertTriangle,
} from "react-icons/fi";
import "./AdminLogin.css";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  // Local dummy admin credentials
  const ADMIN_USER = "admin@morningstarmart.com";
  const ADMIN_PASS = "Admin@2025";

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (form.username === ADMIN_USER && form.password === ADMIN_PASS) {
      localStorage.setItem("adminLoggedIn", "true");

      navigate("/"); // Dashboard
    } else {
      setError("Invalid username or password");
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        <h2 className="admin-login-title">
          <FiLogIn /> Admin Login
        </h2>

        <form onSubmit={handleLogin} className="admin-login-form">

          <div className="admin-login-field">
            <label>Username</label>
            <div className="admin-login-input-box">
              <FiUser className="admin-login-icon" />
              <input
                type="text"
                placeholder="Enter username"
                value={form.username}
                onChange={(e) =>
                  setForm({ ...form, username: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="admin-login-field">
            <label>Password</label>
            <div className="admin-login-input-box">
              <FiLock className="admin-login-icon" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                required
              />
              <span
                className="admin-login-eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </span>
            </div>
          </div>

          {error && (
            <p className="admin-login-error">
              <FiAlertTriangle /> {error}
            </p>
          )}

          <button type="submit" className="admin-login-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
