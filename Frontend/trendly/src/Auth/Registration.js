import React, { useState } from "react";
import "./Auth.css";
import { Link, useNavigate } from "react-router-dom";
import api from "../Api/axios";
import { toast } from "react-toastify";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    mobileno: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post("/auth/register", formData);
      toast.success("User registered successfully");

      setFormData({
        username: "",
        email: "",
        password: "",
        mobileno: ""
      });

      setTimeout(() => {
        nav("/login");
      }, 500);
    } catch (error) {
      console.error("REGISTER ERROR:", error);
      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Registration failed. Please try again.";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-brand-badge">
          <i className="fa-solid fa-user-plus"></i>
        </div>

        <h2 className="auth-title">Create Account</h2>
        <p className="auth-subtitle">Join us today to start shopping</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="regUsername">Username</label>
            <input
              id="regUsername"
              type="text"
              name="username"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
              required
              className="login"
            />
          </div>

          <div className="form-group">
            <label htmlFor="regEmail">Email Address</label>
            <input
              id="regEmail"
              type="email"
              name="email"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
              className="login"
            />
          </div>

          <div className="form-group">
            <label htmlFor="regPassword">Password</label>
            <div className="password-box">
              <input
                id="regPassword"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
                className="login"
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

          <div className="form-group">
            <label htmlFor="regMobile">Mobile Number</label>
            <input
              id="regMobile"
              type="tel"
              inputMode="numeric"
              name="mobileno"
              placeholder="Enter 10-digit mobile number"
              value={formData.mobileno}
              onChange={handleChange}
              autoComplete="tel"
              maxLength={10}
              required
              className="login"
            />
          </div>

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Sign Up</span>
            )}
          </button>

          <p className="switch-text">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
