import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "../../../Assets/style/APGetAllUser.css";
import api from "../../../Api/axios";

const APGetAllUser = () => {
  const [users, setUsers] = useState([]);

  const [actionMsg, setActionMsg] = useState("");
  const [actionType, setActionType] = useState("");

  // Search State
  const [searchTerm, setSearchTerm] = useState("");

  // Backend Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const nav = useNavigate();
  const location = useLocation();

  // Fetch Users from Backend
  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get("/users/", {
        params: {
          page: currentPage,
          limit: usersPerPage,
          search: searchTerm.trim(),
        },
      });

      // console.log("USER API RESPONSE:", res.data);

      const responseData = res.data?.data || res.data;

      const userData = responseData?.users || [];
      const pagination = responseData?.pagination || {};

      setUsers(userData);

      setTotalPages(Math.max(1, Number(pagination.totalPages) || 1));

      setTotalUsers(Number(pagination.totalUsers) || 0);
    } catch (error) {
      console.error("FETCH USERS ERROR:", error);

      setUsers([]);
      setTotalPages(1);
      setTotalUsers(0);
    }
  }, [currentPage, usersPerPage, searchTerm]);

  // Fetch whenever page, limit, or search changes
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Show Message from Other Pages
  useEffect(() => {
    if (location.state?.msg && location.state?.type) {
      setActionMsg(location.state.msg);
      setActionType(location.state.type);

      const timer = setTimeout(() => {
        setActionMsg("");
      }, 4000);

      nav(location.pathname, { replace: true });

      return () => clearTimeout(timer);
    }
  }, [location, nav]);

  // Change Page
  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // Previous Page
  const prevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  // Next Page
  const nextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  // Change Limit
  const handleLimitChange = (e) => {
    setUsersPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  // Search Users
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Delete User
  const handleDelete = async (uid) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await api.delete(`/users/delete/${uid}`);

      setActionType("delete");
      setActionMsg("User Deleted successfully!");

      setTimeout(() => {
        setActionMsg("");
      }, 4000);

      // If last user on current page is deleted,
      // move to previous page
      if (users.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        fetchUsers();
      }
    } catch (err) {
      console.error("DELETE USER ERROR:", err);

      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to delete user";

      alert("Delete Error: " + errorMsg);
    }
  };

  // Default User Image
  const placeholderImg =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Crect width='44' height='44' rx='22' fill='%23f3f4f8'/%3E%3Ctext x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' font-size='20' fill='%23c7c9d9'%3E%F0%9F%91%A4%3C/text%3E%3C/svg%3E";

  return (
    <>
      {/* TOAST */}
      {actionMsg && (
        <div className={`ap-toast ${actionType}`}>
          <i
            className={`fa-solid ${
              actionType === "delete" ? "fa-trash-can" : "fa-circle-check"
            }`}
          ></i>

          {actionMsg}
        </div>
      )}

      <div className="ap-user-page">
        {/* PAGE HEADER */}
        <div className="ap-page-header">
          {/* TITLE AND LIMIT DROPDOWN */}
          <div className="ap-user-heading">
            <h2 className="ap-page-title">Users list</h2>

            <div className="ap-limit-select">
              <label htmlFor="userLimit">Show Entries:</label>

              <select
                id="userLimit"
                value={usersPerPage}
                onChange={handleLimitChange}
                className="ap-pg-btn ap-limit-btn"
              >
                <option value={10}>10 Entries</option>
                <option value={25}>25 Entries</option>
                <option value={50}>50 Entries</option>
                <option value={100}>100 Entries</option>
              </select>
            </div>
          </div>

          {/* SEARCH BAR */}
          <div className="ap-srch">
            <i className="fa-solid fa-magnifying-glass search-icon"></i>

            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={searchTerm}
              onChange={handleSearch}
            />

            <button
              className="serch-btn"
              onClick={() => {
                setSearchTerm("");
                setCurrentPage(1);
              }}
            >
              <i className="fa-solid fa-x"></i>
            </button>
          </div>

          {/* ADD USER BUTTON */}
          <div className="ap-header-actions">
            <Link
              className="ap-add-btn"
              to={"/AdminPanel/AddUser"}
              style={{ textDecoration: "none" }}
            >
              <i className="fa-solid fa-plus"></i>
              Add User
            </Link>
          </div>
        </div>

        {/* USER TABLE */}
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>
                  User Details
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>
                  Email
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>
                  Mobile No
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>
                  Address
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>
                  City
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>
                  Pincode
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>
                  Role
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>
                  Status
                  <i className="fa-solid fa-chevron-down th-sort"></i>
                </th>

                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="9">
                    <div className="ap-empty">
                      <div className="ap-empty-icon">
                        <i className="fa-solid fa-users"></i>
                      </div>

                      <div className="ap-empty-text">No users found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id}>
                    {/* USER DETAILS */}
                    <td>
                      <div className="ap-user-cell">
                        <img
                          src={
                            user.profileImage
                              ? user.profileImage.startsWith("http")
                                ? user.profileImage
                                : `http://localhost:5005/uploads/users/${user.profileImage}`
                              : placeholderImg
                          }
                          alt={user.userName}
                          className="ap-user-img"
                          onError={(e) => {
                            e.target.src = placeholderImg;
                          }}
                        />

                        <div className="ap-user-info">
                          <span className="ap-user-name">{user.userName}</span>
                        </div>
                      </div>
                    </td>

                    {/* EMAIL */}
                    <td>{user.email}</td>

                    {/* MOBILE NO */}
                    <td>{user.mobileNo}</td>

                    {/* ADDRESS */}
                    <td>
                      {user.address || <span className="ap-null">—</span>}
                    </td>

                    {/* CITY */}
                    <td>{user.city || <span className="ap-null">—</span>}</td>

                    {/* PINCODE */}
                    <td>
                      {user.pincode || <span className="ap-null">—</span>}
                    </td>

                    {/* ROLE */}
                    <td>
                      <span style={{ textTransform: "capitalize" }}>
                        {user.role}
                      </span>
                    </td>

                    {/* STATUS */}
                    <td>
                      <span
                        className={`ap-pill ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? "Active" : "Banned"}
                      </span>
                    </td>

                    {/* ACTION */}
                    <td>
                      <div className="ap-action-wrap">
                        <Link to={`/AdminPanel/EditUser/${user._id}`}>
                          <span className="ap-action-link">
                            <i className="fa-solid fa-pen-to-square"></i>
                          </span>
                        </Link>

                        <span
                          className="ap-action-link delete"
                          onClick={() => handleDelete(user._id)}
                        >
                          <i className="fa-solid fa-trash-can"></i>
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* BACKEND PAGINATION - SAME DESIGN */}
        {totalPages > 1 && (
          <div className="ap-pagination">
            <button
              className="ap-pg-btn"
              onClick={prevPage}
              disabled={currentPage === 1}
            >
              <i className="fa-solid fa-arrow-left"></i>
              Previous
            </button>

            <div className="ap-pg-pages">
              {[...Array(totalPages)].map((_, index) => {
                const pageNum = index + 1;

                return (
                  <span
                    key={pageNum}
                    className={`ap-pg-num ${
                      currentPage === pageNum ? "active" : ""
                    }`}
                    onClick={() => paginate(pageNum)}
                  >
                    {pageNum}
                  </span>
                );
              })}
            </div>

            <button
              className="ap-pg-btn"
              onClick={nextPage}
              disabled={currentPage === totalPages}
            >
              Next
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        )}

        {/* USER COUNT */}
        {/* <div className="ap-user-count">
          Showing {users.length} users on this page out of {totalUsers} users
        </div> */}
      </div>
    </>
  );
};

export default APGetAllUser;
