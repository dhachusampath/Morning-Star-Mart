import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowLeft, FiX, FiCheck, FiAlertCircle, FiInfo, FiLoader } from "react-icons/fi";
import { FaGoogle } from "react-icons/fa";
import axios from "axios";
import { useUser } from "../../Context/UserContext";
import { GoogleLogin } from "@react-oauth/google";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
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

  // Use login function from context instead of setUser
  const { login, API_BASE_URL , user: currentUser } = useUser();
  
  const navigate = useNavigate();
  const location = useLocation();


  // Check if there's a redirect path from location state
  const from = location.state?.from?.pathname || "/";

  // If user is already logged in, redirect them
  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [navigate, from, currentUser]);

  // Custom toast configuration with React Icons
  const showSuccess = (message) => toast.success(message, { 
    autoClose: 5000,
    icon: <FiCheck className="toast-icon" />
  });
  
  const showError = (message) => toast.error(message, { 
    autoClose: 6000,
    icon: <FiX className="toast-icon" />
  });
  
  const showInfo = (message) => toast.info(message, { 
    autoClose: 4000,
    icon: <FiInfo className="toast-icon" />
  });
  
  const showWarning = (message) => toast.warning(message, { 
    autoClose: 5000,
    icon: <FiAlertCircle className="toast-icon" />
  });
  
  const showLoading = (message) => toast.loading(message, { 
    autoClose: false,
    icon: <FiLoader className="toast-icon spin" />
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (mode === "signup" && !formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (mode === "signup" && !formData.password) {
      newErrors.password = "Password is required";
    } else if (mode === "signup" && formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (mode === "login" && !formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
const handleGoogleSuccess = async (credentialResponse) => {
  let loadingToast;
  try {
    setLoading(true);
    loadingToast = toast.loading("🔐 Authenticating with Google...", { 
      autoClose: false,
      icon: <FiLoader className="toast-icon spin" />
    });

    const token = credentialResponse.credential;

    const res = await axios.post(`${API_BASE_URL}/api/auth/google`, { token });

    if (res.data.success) {
      // Force default profile image if backend didn't send one
const updatedUser = {
  ...res.data.user,
  profileImage: res.data.user.profileImage || "/uploads/default-user.png"
};

login(updatedUser, res.data.token);


      toast.update(loadingToast, { 
        render: "🎉 Google login successful! Welcome back!", 
        type: "success", 
        isLoading: false,
        autoClose: 3000,
        icon: <FiCheck className="toast-icon" />
      });

      setTimeout(() => navigate(from, { replace: true }), 1200);
    } 
  } catch (err) {
    console.error("Google login error:", err);

    // ⛔ EXTRACT BACKEND ERROR MESSAGE
    const errorMessage =
      err.response?.data?.msg ||
      "❌ Google login failed. Please try again.";

    toast.update(loadingToast, { 
      render: errorMessage, 
      type: "error", 
      isLoading: false,
      autoClose: 6000,
      icon: <FiX className="toast-icon" />
    });
  } finally {
    setLoading(false);
  }
};


  const handleGoogleError = () => {
    console.log("Google login was cancelled or failed");
    showWarning("⚠️ Google login was cancelled. Please try again.");
  };

  // SIGNUP
  const handleSignup = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showError("❌ Please fix the form errors before submitting");
      return;
    }

    setLoading(true);
    let loadingToast = toast.loading("⏳ Creating your account...", { 
      autoClose: false,
      icon: <FiLoader className="toast-icon spin" />
    });
    
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/signup`, formData);

      if (res.data.success) {
        toast.update(loadingToast, { 
          render: "🎉 Account created successfully! Please login with your credentials.", 
          type: "success", 
          isLoading: false,
          autoClose: 6000,
          icon: <FiCheck className="toast-icon" />
        });
        setTimeout(() => {
          setMode("login");
          setFormData({ fullName: "", email: "", password: "" });
          setErrors({});
        }, 2000);
      } else {
        toast.update(loadingToast, { 
          render: res.data.msg || "❌ Signup failed", 
          type: "error", 
          isLoading: false,
          autoClose: 5000,
          icon: <FiX className="toast-icon" />
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.msg || "❌ Signup failed. Please try again.";
      toast.update(loadingToast, { 
        render: errorMsg, 
        type: "error", 
        isLoading: false,
        autoClose: 5000,
        icon: <FiX className="toast-icon" />
      });
    } finally {
      setLoading(false);
    }
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showError("❌ Please fix the form errors before submitting");
      return;
    }

    setLoading(true);
    let loadingToast = toast.loading("🔐 Signing you in...", { 
      autoClose: false,
      icon: <FiLoader className="toast-icon spin" />
    });
    
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        email: formData.email,
        password: formData.password,
      });

      if (res.data.success) {
        // Use the login function from context
        // Force default profile image if backend didn't send one
const updatedUser = {
  ...res.data.user,
  profileImage: res.data.user.profileImage || "/uploads/default-user.png"
};

login(updatedUser, res.data.token);


        // Reset form
        setFormData({ fullName: "", email: "", password: "" });
        setErrors({});

        console.log("Login successful!");
        const userName = res.data.user.name || res.data.user.fullName || 'User';
        
        toast.update(loadingToast, { 
          render: `👋 Welcome back, ${userName}!`, 
          type: "success", 
          isLoading: false,
          autoClose: 5000,
          icon: <FiCheck className="toast-icon" />
        });
        
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 1500);
      } else {
        toast.update(loadingToast, { 
          render: res.data.msg || "❌ Login failed", 
          type: "error", 
          isLoading: false,
          autoClose: 5000,
          icon: <FiX className="toast-icon" />
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.msg || "❌ Login failed. Please check your credentials.";
      toast.update(loadingToast, { 
        render: errorMsg, 
        type: "error", 
        isLoading: false,
        autoClose: 5000,
        icon: <FiX className="toast-icon" />
      });
    } finally {
      setLoading(false);
    }
  };

  // FORGOT PASSWORD
  const handleForgot = async (e) => {
    e.preventDefault();
    if (!formData.email) {
      setErrors({ email: "Email is required to reset password" });
      showError("❌ Please enter your email address to reset password");
      return;
    }

    setLoading(true);
    let loadingToast = toast.loading("📧 Sending OTP to your email...", { 
      autoClose: false,
      icon: <FiLoader className="toast-icon spin" />
    });
    
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/forgot-password`, {
        email: formData.email,
      });
      
      if (res.data.success) {
        toast.update(loadingToast, { 
          render: `✅ OTP sent successfully to ${formData.email}`, 
          type: "success", 
          isLoading: false,
          autoClose: 6000,
          icon: <FiCheck className="toast-icon" />
        });
        setOtpSent(true);
        setErrors({});
      } else {
        toast.update(loadingToast, { 
          render: res.data.msg || "❌ Failed to send OTP", 
          type: "error", 
          isLoading: false,
          autoClose: 5000,
          icon: <FiX className="toast-icon" />
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.msg || "❌ Failed to send OTP. Please try again.";
      toast.update(loadingToast, { 
        render: errorMsg, 
        type: "error", 
        isLoading: false,
        autoClose: 5000,
        icon: <FiX className="toast-icon" />
      });
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) {
      showWarning("⚠️ Please enter the OTP sent to your email");
      return;
    }

    setLoading(true);
    let loadingToast = toast.loading("🔍 Verifying OTP...", { 
      autoClose: false,
      icon: <FiLoader className="toast-icon spin" />
    });
    
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/verify-otp`, {
        email: formData.email,
        otp,
      });

      if (res.data.success) {
        toast.update(loadingToast, { 
          render: "✅ OTP verified successfully! Set your new password.", 
          type: "success", 
          isLoading: false,
          autoClose: 5000,
          icon: <FiCheck className="toast-icon" />
        });
        setMode("reset-password");
        setErrors({});
      } else {
        toast.update(loadingToast, { 
          render: res.data.msg || "❌ Invalid OTP", 
          type: "error", 
          isLoading: false,
          autoClose: 5000,
          icon: <FiX className="toast-icon" />
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.msg || "❌ OTP verification failed. Please try again.";
      toast.update(loadingToast, { 
        render: errorMsg, 
        type: "error", 
        isLoading: false,
        autoClose: 5000,
        icon: <FiX className="toast-icon" />
      });
    } finally {
      setLoading(false);
    }
  };

  // RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword) {
      showWarning("⚠️ Please enter a new password");
      return;
    }
    if (newPassword.length < 6) {
      showWarning("⚠️ Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    let loadingToast = toast.loading("🔄 Resetting your password...", { 
      autoClose: false,
      icon: <FiLoader className="toast-icon spin" />
    });
    
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/reset-password`, {
        email: formData.email,
        otp,
        newPassword,
      });

      if (res.data.success) {
        toast.update(loadingToast, { 
          render: " Password reset successfully! Please login with your new password.", 
          type: "success", 
          isLoading: false,
          autoClose: 6000,
          icon: <FiCheck className="toast-icon" />
        });
        
        setTimeout(() => {
          setMode("login");
          setOtpSent(false);
          setOtp("");
          setNewPassword("");
          setFormData({ email: "", password: "" });
          setErrors({});
        }, 2000);
      } else {
        toast.update(loadingToast, { 
          render: res.data.msg || "❌ Password reset failed", 
          type: "error", 
          isLoading: false,
          autoClose: 5000,
          icon: <FiX className="toast-icon" />
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.msg || "❌ Password reset failed. Please try again.";
      toast.update(loadingToast, { 
        render: errorMsg, 
        type: "error", 
        isLoading: false,
        autoClose: 5000,
        icon: <FiX className="toast-icon" />
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle back to home
  const handleBackToHome = () => {
    showInfo("🏠 Returning to home page...");
    setTimeout(() => {
      navigate("/");
    }, 1000);
  };

  // Handle mode switch with toast
  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setErrors({});
    
    // Show appropriate toast message when switching modes
    switch(newMode) {
      case "login":
        showInfo("🔐 Switching to login mode");
        break;
      case "signup":
        showInfo("📝 Switching to signup mode");
        break;
      case "forgot":
        showInfo("🔑 Switching to password reset mode");
        break;
      default:
        break;
    }
  };

  return (
    <div className="auth-page">
      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        closeButton={({ closeToast }) => (
          <button 
            onClick={closeToast} 
            className="toast-close-btn"
            aria-label="Close notification"
          >
            <FiX size={16} />
          </button>
        )}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        style={{
          fontSize: '14px',
          fontWeight: 500,
        }}
      />
      
      <div className="auth-page-container">
        {/* Header with back button */}
        <div className="auth-page-header">
          <button className="auth-page-back-btn" onClick={handleBackToHome}>
            <FiArrowLeft size={16} />
            Back to Home
          </button>
          <h1 className="auth-page-title">
            {mode === "login" && "Login"}
            {mode === "signup" && "Sign Up"}
            {mode === "forgot" && "Reset Password"}
          </h1>
        </div>

        <div className="auth-page-content">
          {/* LOGIN */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="auth-form">
              <h2 className="auth-title">Welcome Back</h2>
              <p className="auth-subtitle">Sign in to continue shopping</p>

              <div className="auth-input-group">
                <label className="auth-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className={`auth-input ${
                    errors.email ? "auth-input-error" : ""
                  }`}
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                {errors.email && (
                  <span className="auth-error">{errors.email}</span>
                )}
              </div>

              <div className="auth-input-group">
                <label className="auth-label">Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className={`auth-input ${
                      errors.password ? "auth-input-error" : ""
                    }`}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="auth-error">{errors.password}</span>
                )}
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

              <div className="auth-divider">
                <span>or continue with</span>
              </div>

              <div className="auth-google-btn-wrapper">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  shape="rectangular"
                  size="large"
                  width="300"
                  text="continue_with"
                />
              </div>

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
              <h2 className="auth-title">Create Account</h2>
              <p className="auth-subtitle">Join us to continue shopping</p>

              <div className="auth-input-group">
                <label className="auth-label">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  className={`auth-input ${
                    errors.fullName ? "auth-input-error" : ""
                  }`}
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
                {errors.fullName && (
                  <span className="auth-error">{errors.fullName}</span>
                )}
              </div>

              <div className="auth-input-group">
                <label className="auth-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className={`auth-input ${
                    errors.email ? "auth-input-error" : ""
                  }`}
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                {errors.email && (
                  <span className="auth-error">{errors.email}</span>
                )}
              </div>

              <div className="auth-input-group">
                <label className="auth-label">Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className={`auth-input ${
                      errors.password ? "auth-input-error" : ""
                    }`}
                    placeholder="Enter password (min. 6 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="auth-error">{errors.password}</span>
                )}
              </div>

              <button
                className="auth-primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FiLoader className="btn-spinner" />
                    Creating Account...
                  </>
                ) : (
                  "Sign Up"
                )}
              </button>

              <div className="auth-divider">
                <span>or continue with</span>
              </div>

              <div className="auth-google-btn-wrapper">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  shape="rectangular"
                  size="large"
                  width="300"
                  text="continue_with"
                />
              </div>

              <p className="auth-switch">
                Already have an account?
                <span onClick={() => handleModeSwitch("login")}> Login</span>
              </p>
            </form>
          )}

          {/* FORGOT PASSWORD - STEP 1 */}
          {mode === "forgot" && !otpSent && (
            <form onSubmit={handleForgot} className="auth-form">
              <h2 className="auth-title">Forgot Password</h2>
              <p className="auth-subtitle">
                We'll send an OTP to your email to reset your password
              </p>

              <div className="auth-input-group">
                <label className="auth-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className={`auth-input ${
                    errors.email ? "auth-input-error" : ""
                  }`}
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                {errors.email && (
                  <span className="auth-error">{errors.email}</span>
                )}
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

          {/* VERIFY OTP - STEP 2 */}
          {mode === "forgot" && otpSent && (
            <form onSubmit={handleVerifyOtp} className="auth-form">
              <h2 className="auth-title">Verify OTP</h2>
              <p className="auth-subtitle">
                Enter the 6-digit OTP sent to your email
              </p>

              <div className="auth-input-group">
                <label className="auth-label">OTP Code</label>
                <input
                  type="text"
                  className="auth-input"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                  maxLength={6}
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
                disabled={loading}
              >
                Resend OTP
              </button>
            </form>
          )}

          {/* RESET PASSWORD - STEP 3 */}
          {mode === "reset-password" && (
            <form onSubmit={handleResetPassword} className="auth-form">
              <h2 className="auth-title">Set New Password</h2>
              <p className="auth-subtitle">Enter your new password</p>

              <div className="auth-input-group">
                <label className="auth-label">New Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="auth-input"
                    placeholder="Enter new password (min. 6 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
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