import React, { useState, useEffect, useCallback } from "react";
import "../../../Assets/style/Dashboard.css";
import { Link } from "react-router-dom";
import api from "../../../Api/axios";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const fetchAllProducts = async () => {
        const collected = [];
        let page = 1;
        let hasNextPage = true;
        let totalCount = null;

        while (hasNextPage) {
          const res = await api.get("/products", {
            params: { page, limit: 100 },
          });
          const payload = res.data?.data ?? res.data;
          const pageItems = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.products)
              ? payload.products
              : [];

          collected.push(...pageItems);

          if (payload?.pagination?.totalProducts !== undefined) {
            totalCount = Number(payload.pagination.totalProducts);
          }

          if (payload?.pagination?.hasNextPage) {
            page += 1;
          } else {
            hasNextPage = false;
          }
        }

        return {
          products: collected,
          totalProducts: totalCount !== null ? totalCount : collected.length,
        };
      };

      const [usersRes, productsRes, ordersRes] = await Promise.allSettled([
        api.get("/users", { params: { page: 1, limit: 10 } }),
        fetchAllProducts(),
        api.get("/order"),
      ]);

      let totalUsersCount = 0;
      let productsList = [];
      let totalProductsCount = 0;
      let ordersList = [];

      // Extract Users
      if (usersRes.status === "fulfilled" && usersRes.value?.data) {
        const payload = usersRes.value.data?.data ?? usersRes.value.data;
        const usersList = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.users)
            ? payload.users
            : [];
        totalUsersCount =
          payload?.pagination?.totalUsers !== undefined
            ? Number(payload.pagination.totalUsers)
            : usersList.length;
      } else if (usersRes.status === "rejected") {
        console.warn("Failed to fetch users:", usersRes.reason);
      }

      // Extract Products
      if (productsRes.status === "fulfilled" && productsRes.value) {
        productsList = productsRes.value.products || [];
        totalProductsCount = productsRes.value.totalProducts ?? productsList.length;
      } else if (productsRes.status === "rejected") {
        console.warn("Failed to fetch products:", productsRes.reason);
      }

      // Extract Orders
      if (ordersRes.status === "fulfilled" && ordersRes.value?.data) {
        const data = ordersRes.value.data;
        ordersList = Array.isArray(data.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];
      } else if (ordersRes.status === "rejected") {
        console.warn("Failed to fetch orders:", ordersRes.reason);
      }

      // If all three calls failed, show error
      if (
        usersRes.status === "rejected" &&
        productsRes.status === "rejected" &&
        ordersRes.status === "rejected"
      ) {
        throw new Error(
          "Unable to connect to the server. Please ensure the backend is running at http://localhost:5005."
        );
      }

      // Sort orders descending by creation date
      const sortedOrders = [...ordersList].sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB - dateA;
      });

      // Calculate Total Revenue (excluding cancelled orders)
      const revenue = sortedOrders.reduce((acc, order) => {
        const s = (order.status || "").toLowerCase();
        if (s !== "cancelled") {
          return acc + (Number(order.finalPrice) || 0);
        }
        return acc;
      }, 0);

      // Order Status breakdown
      let pending = 0;
      let processing = 0;
      let shipped = 0;
      let delivered = 0;
      let cancelled = 0;

      sortedOrders.forEach((order) => {
        const s = (order.status || "").toLowerCase();
        if (s === "pending") pending++;
        else if (s === "processing") processing++;
        else if (s === "shipped") shipped++;
        else if (s === "delivered") delivered++;
        else if (s === "cancelled") cancelled++;
      });

      // Product Stock breakdown
      let lowStock = 0;
      let outOfStock = 0;
      productsList.forEach((prod) => {
        const stockNum = Number(prod.stock);
        if (stockNum === 0) {
          outOfStock++;
        } else if (stockNum > 0 && stockNum <= 5) {
          lowStock++;
        }
      });

      setStats({
        totalUsers: totalUsersCount,
        totalProducts: totalProductsCount,
        totalOrders: sortedOrders.length,
        totalRevenue: revenue,
        pendingOrders: pending,
        processingOrders: processing,
        shippedOrders: shipped,
        deliveredOrders: delivered,
        cancelledOrders: cancelled,
        lowStockCount: lowStock,
        outOfStockCount: outOfStock,
      });

      // Show top 6 latest orders
      setRecentOrders(sortedOrders.slice(0, 6));
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const getStatusClass = (status = "") => {
    switch (status.toLowerCase()) {
      case "pending":
        return "status-pending";
      case "processing":
        return "status-processing";
      case "shipped":
        return "status-shipped";
      case "delivered":
        return "status-delivered";
      case "cancelled":
        return "status-cancelled";
      default:
        return "status-pending";
    }
  };

  const getUserAvatar = (order) => {
    if (order.profileImage) {
      if (order.profileImage.startsWith("http")) {
        return order.profileImage;
      }
      return `http://localhost:5005/uploads/users/${order.profileImage}`;
    }
    return (
      "https://placehold.co/40x40?text=" +
      encodeURIComponent((order.username || "U").charAt(0).toUpperCase())
    );
  };

  if (loading) {
    return (
      <div className="dash-loading">
        <i className="fa-solid fa-spinner fa-spin"></i>
        <p>Loading Dashboard Data...</p>
      </div>
    );
  }

  return (
    <div className="dash-container">
      {/* HEADER */}
      <div className="dash-header">
        <div>
          <h2 className="dash-title">Dashboard Overview</h2>
          <p className="dash-subtitle">
            Welcome back! Here is what's happening today in your store.
          </p>
        </div>
        <div className="dash-header-actions">
          <button
            className="dash-refresh-btn"
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            title="Refresh Data"
          >
            <i
              className={`fa-solid fa-rotate-right ${refreshing ? "fa-spin" : ""
                }`}
            ></i>
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
          <div className="dash-date">
            <i className="fa-regular fa-calendar"></i>
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>
      </div>

      {/* ERROR ALERT */}
      {error && (
        <div className="dash-error-banner">
          <div>
            <i
              className="fa-solid fa-circle-exclamation"
              style={{ marginRight: "8px" }}
            ></i>
            {error}
          </div>
          <button
            className="dash-retry-btn"
            onClick={() => fetchDashboardData(true)}
          >
            Retry
          </button>
        </div>
      )}

      {/* INVENTORY ALERT BANNER */}
      {(stats.lowStockCount > 0 || stats.outOfStockCount > 0) && (
        <div className="dash-alert-banner">
          <div className="dash-alert-banner-content">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <span>
              <strong>Inventory Notice:</strong>{" "}
              {stats.outOfStockCount > 0 && (
                <span>
                  <strong>{stats.outOfStockCount}</strong> product(s) are
                  currently out of stock.{" "}
                </span>
              )}
              {stats.lowStockCount > 0 && (
                <span>
                  <strong>{stats.lowStockCount}</strong> product(s) are low in
                  stock (≤ 5 remaining).
                </span>
              )}
            </span>
          </div>
          <Link to="/AdminPanel/Products" className="dash-alert-link">
            Manage Stock <i className="fa-solid fa-arrow-right"></i>
          </Link>
        </div>
      )}

      {/* PRIMARY STATS CARDS */}
      <div className="dash-stats-grid">
        <div className="dash-card">
          <div className="dash-card-info">
            <p>Total Revenue</p>
            <h3>₹{stats.totalRevenue.toLocaleString("en-IN")}</h3>
          </div>
          <div className="dash-card-icon bg-green">
            <i className="fa-solid fa-indian-rupee-sign"></i>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-info">
            <p>Total Products</p>
            <h3>{stats.totalProducts}</h3>
          </div>
          <div className="dash-card-icon bg-blue">
            <i className="fa-solid fa-box-open"></i>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-info">
            <p>Total Orders</p>
            <h3>{stats.totalOrders}</h3>
          </div>
          <div className="dash-card-icon bg-purple">
            <i className="fa-solid fa-cart-shopping"></i>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-info">
            <p>Total Users</p>
            <h3>{stats.totalUsers}</h3>
          </div>
          <div className="dash-card-icon bg-orange">
            <i className="fa-solid fa-users"></i>
          </div>
        </div>
      </div>

      {/* RECENT ORDERS TABLE */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h3>Recent Orders</h3>
          <Link to="/AdminPanel/Order" className="dash-view-all">
            View All Orders <i className="fa-solid fa-arrow-right"></i>
          </Link>
        </div>
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Payment</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="dash-empty">
                    No recent orders found.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => {
                  const orderIdShort = order._id
                    ? order._id.slice(-8).toUpperCase()
                    : "N/A";
                  const statusFormatted = order.status
                    ? order.status.charAt(0).toUpperCase() +
                    order.status.slice(1).toLowerCase()
                    : "Pending";
                  const paymentFormatted = order.paymentMethod
                    ? order.paymentMethod.toLowerCase() === "cod"
                      ? "COD"
                      : order.paymentMethod.toUpperCase()
                    : "COD";

                  return (
                    <tr key={order._id}>
                      <td title={order._id}>
                        <strong>#{orderIdShort}</strong>
                      </td>
                      <td>
                        <div className="dash-user-cell">
                          <img
                            src={getUserAvatar(order)}
                            alt="avatar"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src =
                                "https://placehold.co/40x40?text=U";
                            }}
                          />
                          <div>
                            <span>{order.username || "Customer"}</span>
                            {order.email && (
                              <small
                                style={{
                                  display: "block",
                                  fontSize: "11px",
                                  color: "#64748b",
                                }}
                              >
                                {order.email}
                              </small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )
                          : "N/A"}
                      </td>
                      <td>
                        <span>
                          {order.totalItems ||
                            (order.items ? order.items.length : 1)}{" "}
                          item(s)
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: 600,
                            color: "#475569",
                          }}
                        >
                          {paymentFormatted}
                        </span>
                      </td>
                      <td>
                        <strong>
                          ₹{(Number(order.finalPrice) || 0).toLocaleString(
                            "en-IN"
                          )}
                        </strong>
                      </td>
                      <td>
                        <span
                          className={`dash-badge ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {statusFormatted}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QUICK LINKS */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h3>Quick Links</h3>
        </div>
        <div className="dash-links-grid">
          <Link to="/AdminPanel/AddProduct" className="dash-link-card">
            <div className="dash-link-icon">
              <i className="fa-solid fa-plus"></i>
            </div>
            <span>Add New Product</span>
          </Link>
          <Link to="/AdminPanel/Products" className="dash-link-card">
            <div className="dash-link-icon">
              <i className="fa-solid fa-boxes-stacked"></i>
            </div>
            <span>Manage Products</span>
          </Link>
          <Link to="/AdminPanel/Order" className="dash-link-card">
            <div className="dash-link-icon">
              <i className="fa-solid fa-chart-line"></i>
            </div>
            <span>View All Orders</span>
          </Link>
          <Link to="/AdminPanel/Users" className="dash-link-card">
            <div className="dash-link-icon">
              <i className="fa-solid fa-users"></i>
            </div>
            <span>Manage Users</span>
          </Link>
          <Link to="/AdminPanel/AddUser" className="dash-link-card">
            <div className="dash-link-icon">
              <i className="fa-solid fa-user-plus"></i>
            </div>
            <span>Add New User</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
