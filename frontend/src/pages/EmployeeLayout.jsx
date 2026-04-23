import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

function EmployeeLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [open, setOpen] = useState(false);
  const isOnline = true;

  const handleLogout = () => {
    sessionStorage.clear(); // ✅ add here
    navigate("/");
  };

  return (
    <div style={container}>
      {/* ================= TOP BAR ================= */}
      <div style={topBar}>
        {/* LEFT SIDE (PROFILE ONLY) */}
        <div style={profileSection}>
          {/* AVATAR */}
          <div style={avatarWrapper} onClick={() => setOpen(!open)}>
            <img
              src={
                user?.profileImage ||
                "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              }
              alt="profile"
              style={avatar}
            />

            <span
              style={{
                ...statusDot,
                backgroundColor: isOnline ? "limegreen" : "gray",
              }}
            />
          </div>

          <div style={{ marginLeft: "10px" }}>
            <h4 style={{ margin: 0 }}>Welcome {user?.name}</h4>
            <small>{user?.emp_id}</small>
          </div>

          {/* DROPDOWN */}
          {open && (
            <div style={dropdown}>
              <p style={{ margin: 0 }}>
                <b>{user?.name}</b>
              </p>
              <p style={{ fontSize: "12px" }}>{user?.email}</p>

              <hr />

              <button
                style={dropBtn}
                onClick={() => navigate("/employee/profile")}
              >
                Profile Settings
              </button>

              <button
                style={{ ...dropBtn, backgroundColor: "red", color: "white" }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* RIGHT SIDE (ONLY LOGOUT) */}
        <div style={{ marginLeft: "auto" }}>
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: "red",
              color: "white",
              border: "none",
              padding: "8px 15px",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* ================= BODY ================= */}
      <div style={bodyContainer}>
        {/* SIDEBAR (RESTORED) */}
        <div style={sidebar}>
          <h3>Employee Panel</h3>

          <ul style={{ listStyle: "none", padding: 0 }}>
            <li onClick={() => navigate("/employee")} style={item}>
              My Dashboard
            </li>

            <li onClick={() => navigate("/employee/profile")} style={item}>
              My Profile
            </li>

            <li onClick={() => navigate("/employee/leave")} style={item}>
              Apply Leave
            </li>

            <li
              onClick={() => navigate("/employee/employee-reports")}
              style={item}
            >
              My Reports
            </li>
          </ul>
        </div>

        {/* PAGE CONTENT */}
        <div style={content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const container = {
  height: "100vh",
  display: "flex",
  flexDirection: "column",
};

const topBar = {
  height: "60px",
  background: "linear-gradient(90deg,#16a34a,#059669)",
  color: "white",
  display: "flex",
  alignItems: "center",
  padding: "0 20px",
};

const profileSection = {
  display: "flex",
  alignItems: "center",
  position: "relative",
};

const avatarWrapper = {
  position: "relative",
  cursor: "pointer",
  animation: "pulse 2s infinite",
};

const avatar = {
  width: "45px",
  height: "45px",
  borderRadius: "50%",
  border: "2px solid white",
  objectFit: "cover",
};

const statusDot = {
  position: "absolute",
  bottom: "3px",
  right: "3px",
  width: "10px",
  height: "10px",
  borderRadius: "50%",
  border: "2px solid white",
};

const dropdown = {
  position: "absolute",
  top: "60px",
  left: "0",
  background: "white",
  color: "black",
  width: "220px",
  padding: "10px",
  borderRadius: "10px",
  boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
  zIndex: 1000,
};

const dropBtn = {
  width: "100%",
  padding: "8px",
  marginTop: "5px",
  border: "none",
  background: "#f1f5f9",
  cursor: "pointer",
  borderRadius: "5px",
};

const bodyContainer = {
  display: "flex",
  flex: 1,
};

const sidebar = {
  width: "220px",
  backgroundColor: "#0f172a",
  color: "white",
  padding: "20px",
};

const item = {
  padding: "10px",
  marginBottom: "5px",
  backgroundColor: "#1e293b",
  borderRadius: "5px",
  cursor: "pointer",
};

const content = {
  flex: 1,
  padding: "20px",
  background: "#f8fafc",
};

/* ================= ANIMATION ================= */
const style = document.createElement("style");
style.innerHTML = `
@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(34,197,94,0.6); }
  70% { box-shadow: 0 0 0 10px rgba(34,197,94,0); }
  100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
}
`;
document.head.appendChild(style);

export default EmployeeLayout;
