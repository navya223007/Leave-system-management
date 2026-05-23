import React, { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { adminMenu } from "./menuConfig";

function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [isOpen, setIsOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // detect mobile
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className={darkMode ? "bg-dark text-white" : "bg-light text-dark"}>
      {/* ================= NAVBAR ================= */}
      <Navbar
        toggleSidebar={toggleSidebar}
        user={user}
        darkMode={darkMode}
        toggleTheme={() => setDarkMode(!darkMode)}
        onLogout={handleLogout}
      />

      {/* ================= LAYOUT ================= */}
      <div className="layoutWrapper">
        {/* SIDEBAR */}
        <div
          className={`sidebar ${isOpen ? "open" : "closed"} ${
            isMobile ? "mobile" : ""
          }`}
        >
          <Sidebar menuItems={adminMenu} isOpen={isOpen} />
        </div>

        {/* OVERLAY (MOBILE ONLY) */}
        {isMobile && isOpen && (
          <div className="overlay" onClick={() => setIsOpen(false)} />
        )}

        {/* CONTENT */}
        <div className={`content ${isOpen ? "shiftOpen" : "shiftClosed"}`}>
          <Outlet />
        </div>
      </div>

      {/* ================= CSS ================= */}
      <style>{`
        /* MAIN WRAPPER */
        .layoutWrapper{
          display:flex;
          padding-top:60px;
        }

        /* SIDEBAR BASE */
        .sidebar{
          position:fixed;
          top:60px;
          left:0;
          height:calc(100vh - 60px);
          background:#212529;
          overflow-y:auto;
          overflow-x:hidden;
          transition:0.3s;
          z-index:1050;
        }

        .sidebar.open{
          width:240px;
        }

        .sidebar.closed{
          width:70px;
        }

        /* CONTENT AREA (IMPORTANT FIX) */
        .content{
          flex:1;
          min-height:calc(100vh - 60px);
          padding:20px;
          transition:0.3s;
          width:100%;
          overflow-x:hidden;
        }

        /* SHIFTING FIX */
        .shiftOpen{
          margin-left:240px;
        }

        .shiftClosed{
          margin-left:70px;
        }

        /* OVERLAY */
        .overlay{
          position:fixed;
          inset:0;
          background:rgba(0,0,0,0.5);
          z-index:1040;
        }

        /* ================= MOBILE FIX ================= */
        @media (max-width: 991px){

          .sidebar{
            width:240px !important;
            transform:translateX(${isOpen ? "0" : "-100%"});
          }

          .shiftOpen,
          .shiftClosed{
            margin-left:0 !important;
          }

          .content{
            padding:12px;
          }
        }
      `}</style>
    </div>
  );
}

export default AdminLayout;
