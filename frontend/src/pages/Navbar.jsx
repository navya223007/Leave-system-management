import React from "react";
import {
  FaBars,
  FaMoon,
  FaSun,
  FaSignOutAlt,
  FaUserCircle,
} from "react-icons/fa";

function Navbar({ toggleSidebar, darkMode, toggleTheme, onLogout, user }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-3 fixed-top shadow">
      {/* ================= LEFT SIDE ================= */}
      <div className="d-flex align-items-center gap-3">
        {/* Sidebar Toggle */}
        <button className="btn btn-light btn-sm" onClick={toggleSidebar}>
          <FaBars />
        </button>

        {/* Welcome Text */}
        <div className="text-white">
          <div className="fw-bold">
            Welcome {user?.role === "admin" ? "Admin Panel" : "Employee Panel"}
          </div>

          <div className="small text-light">Leave Management System</div>
        </div>

        {/* USER INFO */}
        <div className="d-flex align-items-center gap-2 ms-3">
          <FaUserCircle size={28} className="text-white" />

          <div className="text-white small">
            <div className="fw-semibold">{user?.name}</div>
            <div>Emp ID: {user?.emp_id || "N/A"}</div>
          </div>
        </div>
      </div>

      {/* ================= RIGHT SIDE ================= */}
      <div className="ms-auto d-flex align-items-center gap-3">
        {/* DARK MODE */}
        <button className="btn btn-light btn-sm" onClick={toggleTheme}>
          {darkMode ? <FaSun /> : <FaMoon />}
        </button>

        {/* LOGOUT */}
        <button
          className="btn btn-danger btn-sm d-flex align-items-center gap-1"
          onClick={onLogout}
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
