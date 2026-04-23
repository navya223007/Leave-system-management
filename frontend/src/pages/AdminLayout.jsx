import React from "react";
import { Outlet, useNavigate } from "react-router-dom";

function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.clear(); // ✅ add here
    navigate("/");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* TOP NAVBAR */}
      <div style={topBar}>
        <h3>Welcome to Admin Dashboard</h3>

        <button onClick={handleLogout} style={logoutBtn}>
          Logout
        </button>
      </div>

      {/* BODY */}
      <div style={{ display: "flex", flex: 1 }}>
        {/* SIDEBAR */}
        <div style={sidebar}>
          <h3>Admin Panel</h3>

          <ul style={{ listStyle: "none", padding: 0 }}>
            <li onClick={() => navigate("dashboard")} style={item}>
              Dashboard
            </li>

            <li onClick={() => navigate("create-employees")} style={item}>
              Create Employee
            </li>

            <li onClick={() => navigate("employees")} style={item}>
              Employees
            </li>

            <li onClick={() => navigate("leaves")} style={item}>
              Pending Leaves
            </li>

            <li onClick={() => navigate("/admin/admin-reports")} style={item}>
              Reports
            </li>
          </ul>
        </div>

        {/* CONTENT */}
        <div style={{ flex: 1, padding: "20px" }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

/* styles */
const topBar = {
  height: "60px",
  backgroundColor: "#1976d2",
  color: "white",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "0 20px",
};

const sidebar = {
  width: "220px",
  backgroundColor: "#1e293b",
  color: "white",
  padding: "20px",
};

const item = {
  padding: "10px",
  marginBottom: "5px",
  backgroundColor: "#334155",
  borderRadius: "5px",
  cursor: "pointer",
};

const logoutBtn = {
  backgroundColor: "red",
  color: "white",
  border: "none",
  padding: "8px 15px",
  borderRadius: "5px",
};

export default AdminLayout;
