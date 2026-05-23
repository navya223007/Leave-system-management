import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import { employeeMenu } from "./menuConfig";
import { useAuth } from "../context/AuthContext";

function EmployeeLayout() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [isOpen, setIsOpen] = useState(true);

  const [darkMode, setDarkMode] = useState(false);

  // ================= TOGGLE =================

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // ================= LOGOUT =================

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div
      className={
        darkMode
          ? "bg-dark text-white min-vh-100"
          : "bg-light text-dark min-vh-100"
      }
    >
      {/* ================= NAVBAR ================= */}

      <Navbar
        toggleSidebar={toggleSidebar}
        darkMode={darkMode}
        toggleTheme={() => setDarkMode(!darkMode)}
        onLogout={handleLogout}
        user={user}
      />

      {/* ================= MAIN LAYOUT ================= */}

      <div className="container-fluid" style={{ paddingTop: "60px" }}>
        <div className="row flex-nowrap">
          {/* ================= SIDEBAR ================= */}

          <div
            className={`
              sidebarArea
              bg-dark
              p-0
              ${isOpen ? "sidebarOpen" : "sidebarClose"}
            `}
          >
            <Sidebar menuItems={employeeMenu} isOpen={isOpen} />
          </div>

          {/* ================= MOBILE OVERLAY ================= */}

          {isOpen && (
            <div
              className="mobileOverlay d-lg-none"
              onClick={() => setIsOpen(false)}
            ></div>
          )}

          {/* ================= CONTENT ================= */}

          <div
            className={`
              contentArea
              col
              ${isOpen ? "contentShift" : "contentFull"}
            `}
          >
            <div className="container-fluid px-0">
              <Outlet />
            </div>
          </div>
        </div>
      </div>

      {/* ================= CSS ================= */}

      <style>{`

      /* ================= SIDEBAR ================= */

      .sidebarArea{
        position:fixed;
        top:60px;
        left:0;
        height:calc(100vh - 60px);
        overflow-y:auto;
        overflow-x:hidden;
        transition:all 0.3s ease;
        z-index:1050;
      }

      .sidebarOpen{
        width:240px;
      }

      .sidebarClose{
        width:70px;
      }

      /* ================= CONTENT ================= */

      .contentArea{
        min-height:calc(100vh - 60px);
        padding:20px;
        transition:all 0.3s ease;
        overflow-x:hidden;
        width:100%;
      }

      .contentShift{
        margin-left:240px;
      }

      .contentFull{
        margin-left:70px;
      }

      /* ================= OVERLAY ================= */

      .mobileOverlay{
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.5);
        z-index:1040;
      }

      /* ================= TABLET ================= */

      @media(max-width:991px){

        .sidebarArea{
          width:240px !important;
          left:${isOpen ? "0" : "-240px"};
        }

        .contentShift,
        .contentFull{
          margin-left:0 !important;
        }

        .contentArea{
          padding:15px;
        }

      }

      /* ================= MOBILE ================= */

      @media(max-width:768px){

        .contentArea{
          padding:12px;
        }

      }

      /* ================= SMALL MOBILE ================= */

      @media(max-width:576px){

        .contentArea{
          padding:10px;
        }

      }

      `}</style>
    </div>
  );
}

export default EmployeeLayout;
