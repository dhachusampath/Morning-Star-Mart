import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowLeft, FiLoader } from "react-icons/fi";
import { FaGoogle } from "react-icons/fa";
import axios from "axios";
import { useUser } from "../../Context/UserContext";
import { GoogleLogin } from "@react-oauth/google";
import "./AuthModal.css";

const AuthPage = () => {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const { login, API_BASE_URL, user: currentUser } = useUser();

  const navigate = useNavigate();
  const location = useLocation();

const from = location.state?.from || "/";


  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [navigate, from, currentUser]);

  // Handle input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (mode === "signup" && !formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Minimum 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Google login
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setLoading(true);
      const token = credentialResponse.credential;

      const res = await axios.post(`${API_BASE_URL}/api/auth/google`, {
        token,
      });

      if (res.data.success) {
        const updatedUser = {
          ...res.data.user,
          profileImage:
            res.data.user.profileImage || "/uploads/default-user.png",
        };

        login(updatedUser, res.data.token);
        console.log("Google login success");
        navigate(from, { replace: true });
      }
    } catch (err) {
      console.log("Google login failed", err.response?.data?.msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    console.log("Google login cancelled or failed");
  };

  // SIGNUP
  const handleSignup = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/signup`, formData);

      if (res.data.success) {
        console.log("Signup success");
        setMode("login");
        setFormData({ fullName: "", email: "", password: "" });
      } else {
        console.log("Signup failed");
      }
    } catch (err) {
      console.log("Signup error", err.response?.data?.msg);
    } finally {
      setLoading(false);
    }
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        email: formData.email,
        password: formData.password,
      });

      if (res.data.success) {
        const updatedUser = {
          ...res.data.user,
          profileImage:
            res.data.user.profileImage || "/uploads/default-user.png",
        };

        login(updatedUser, res.data.token);
        console.log("Login success");

        navigate(from, { replace: true });
      }
    } catch (err) {
      console.log("Login error", err.response?.data?.msg);
    } finally {
      setLoading(false);
    }
  };

  // FORGOT PASSWORD
  const handleForgot = async (e) => {
    e.preventDefault();

    if (!formData.email) {
      setErrors({ email: "Email required" });
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/forgot-password`, {
        email: formData.email,
      });

      if (res.data.success) {
        console.log("OTP sent");
        setOtpSent(true);
      }
    } catch (err) {
      console.log("OTP send failed", err.response?.data?.msg);
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!otp) return;

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/verify-otp`, {
        email: formData.email,
        otp,
      });

      if (res.data.success) {
        console.log("OTP verified");
        setMode("reset-password");
      }
    } catch (err) {
      console.log("OTP verify failed", err.response?.data?.msg);
    } finally {
      setLoading(false);
    }
  };

const handleGuestLogin = async () => {
  try {
    setLoading(true);

    const res = await axios.post(
      `${API_BASE_URL}/api/auth/guest-login`
    );

    if (res.data.success) {
      login(
        {
          ...res.data.user,
          isGuest: true,
        },
        res.data.token
      );

      navigate(from, { replace: true });
    }
  } catch (err) {
    console.log("Guest login failed");
  } finally {
    setLoading(false);
  }
};



  // RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!newPassword || newPassword.length < 6) {
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/reset-password`, {
        email: formData.email,
        otp,
        newPassword,
      });

      if (res.data.success) {
        console.log("Password reset success");

        setMode("login");
        setOtpSent(false);
        setOtp("");
        setNewPassword("");
        setFormData({ email: "", password: "" });
      }
    } catch (err) {
      console.log("Password reset failed", err.response?.data?.msg);
    } finally {
      setLoading(false);
    }
  };

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setErrors({});
  };

  return (
    <div className="auth-page">
      <div className="auth-page-container">
        {/* HEADER */}
        <div className="auth-page-header">
          <button className="auth-page-back-btn" onClick={() => navigate("/")}>
            <FiArrowLeft size={16} />
            Back to Home
          </button>

          <h1 className="auth-page-title">
            {mode === "login" && "Login"}
            {mode === "signup" && "Sign Up"}
            {mode === "forgot" && "Reset Password"}
          </h1>
        </div>

        {/* CONTENT */}
        <div className="auth-page-content">
          {/* LOGIN */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="auth-form">
              <div className="auth-input-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  className={`auth-input ${
                    errors.email ? "auth-input-error" : ""
                  }`}
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>


              <div className="auth-input-group">
                <label>Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className="auth-input"
                    placeholder="Enter password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <button
                className="auth-primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FiLoader className="btn-spinner" />
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>

              <div className="auth-google-btn-wrapper">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                />
              </div>


              
                 <button
      type="button"
      className="auth-guest-btn"
      onClick={handleGuestLogin}
      disabled={loading}
    >
      {loading ? "Please wait..." : "Continue as Guest"}
    </button>

              <button
                type="button"
                className="auth-forgot-btn"
                onClick={() => handleModeSwitch("forgot")}
              >
                Forgot Password?
              </button>

              <p className="auth-switch">
                Don't have an account?
                <span onClick={() => handleModeSwitch("signup")}> Sign Up</span>
              </p>
            </form>
          )}

          {/* SIGNUP */}
          {mode === "signup" && (
            <form onSubmit={handleSignup} className="auth-form">
              <div className="auth-input-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  className="auth-input"
                  placeholder="Enter your name"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-input-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  className="auth-input"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-input-group">
                <label>Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className="auth-input"
                    placeholder="Enter password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <button
                className="auth-primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FiLoader className="btn-spinner" />
                    Creating...
                  </>
                ) : (
                  "Sign Up"
                )}
              </button>

              <div className="auth-google-btn-wrapper">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                />
              </div>

              <p className="auth-switch">
                Already have an account?
                <span onClick={() => handleModeSwitch("login")}> Login</span>
              </p>
            </form>
          )}

          {/* FORGOT PASSWORD */}
          {mode === "forgot" && !otpSent && (
            <form onSubmit={handleForgot} className="auth-form">
              <div className="auth-input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="auth-input"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <button
                className="auth-primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FiLoader className="btn-spinner" />
                    Sending OTP...
                  </>
                ) : (
                  "Send OTP"
                )}
              </button>

              <p className="auth-switch">
                Back to
                <span onClick={() => handleModeSwitch("login")}> Login</span>
              </p>
            </form>
          )}

          {/* VERIFY OTP */}
          {mode === "forgot" && otpSent && (
            <form onSubmit={handleVerifyOtp} className="auth-form">
              <div className="auth-input-group">
                <label>OTP</label>
                <input
                  type="text"
                  className="auth-input"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                />
              </div>

              <button
                className="auth-primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FiLoader className="btn-spinner" />
                    Verifying...
                  </>
                ) : (
                  "Verify OTP"
                )}
              </button>

              <button
                type="button"
                className="auth-secondary-btn"
                onClick={handleForgot}
              >
                Resend OTP
              </button>
            </form>
          )}

          {/* RESET PASSWORD */}
          {mode === "reset-password" && (
            <form onSubmit={handleResetPassword} className="auth-form">
              <div className="auth-input-group">
                <label>New Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="auth-input"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>



              <button
                className="auth-primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FiLoader className="btn-spinner" />
                    Resetting...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>

      

            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
