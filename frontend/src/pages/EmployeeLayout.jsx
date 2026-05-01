import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { employeeMenu } from "./menuConfig";

function EmployeeLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className={darkMode ? "bg-dark text-white" : "bg-light text-dark"}>
      {/* NAVBAR */}
      <Navbar
        isOpen={isOpen}
        toggleSidebar={toggleSidebar}
        title="Employee Panel"
        onLogout={handleLogout}
        user={user}
        darkMode={darkMode}
        toggleTheme={() => setDarkMode(!darkMode)}
      />

      {/* BODY WRAPPER */}
      <div className="d-flex" style={{ paddingTop: "56px" }}>
        {/* SIDEBAR */}
        <div
          style={{
            position: "fixed",
            top: "56px",
            left: 0,
            height: "calc(100vh - 56px)",
            width: isOpen ? "240px" : "70px",
            background: "#212529",
            transition: "0.3s",
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          <Sidebar menuItems={employeeMenu} isOpen={isOpen} />
        </div>

        {/* CONTENT */}
        <div
          style={{
            marginLeft: isOpen ? "240px" : "70px",
            width: "100%",
            minHeight: "calc(100vh - 56px)",
            background: darkMode ? "#121212" : "#f4f6f9",
            transition: "0.3s",
            padding: "20px",
          }}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default EmployeeLayout;
