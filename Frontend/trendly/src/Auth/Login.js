import { useState } from "react";
import "./Auth.css";
import { Link, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../Api/axios";
import { toast } from "react-toastify";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const [formData, setFormData] = useState({
    loginId: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const loginValue = formData.loginId.trim().toLowerCase();
    if (!loginValue || !formData.password) {
      toast.error("Login and password are required");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        login: loginValue,
        password: formData.password,
      });

      const payload = res.data?.data;
      const token = payload?.token;
      const user = payload?.user;

      if (!token) {
        throw new Error("Token missing in login response");
      }

      // Save token & user info
      localStorage.setItem("token", token);
      if (user) {
        localStorage.setItem("username", user.userName || "");
        localStorage.setItem("email", user.email || "");
      }

      // Decode token for role routing
      const decoded = jwtDecode(token);

      toast.success(res.data?.message || "Login successful");

      setTimeout(() => {
        if (decoded.role === "admin") {
          nav("/AdminPanel/Dashboard");
        } else {
          nav("/Home");
        }
      }, 100);
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Invalid credentials";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-brand-badge">
          <i className="fa-solid fa-lock"></i>
        </div>

        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Log in to access your account</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="loginId">Email / Username</label>
            <input
              id="loginId"
              type="text"
              name="loginId"
              placeholder="Enter your email or username"
              value={formData.loginId}
              onChange={handleChange}
              autoComplete="username"
              required
              className="login"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-box">
              <input
                id="password"
                className="login"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
              <span
                className="eye"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Hide password" : "Show password"}
                role="button"
                tabIndex={0}
              >
                <i
                  className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"
                    }`}
                ></i>
              </span>
            </div>
          </div>

          <div className="forgot-wrap">
            <Link
              to="#"
              className="forgot"
              onClick={(e) => {
                e.preventDefault();
                toast.info("Password reset feature coming soon!");
              }}
            >
              Forgot password?
            </Link>
          </div>

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Logging in...</span>
              </>
            ) : (
              <span>Log In</span>
            )}
          </button>

          <p className="switch-text">
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
