import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { adminMenu } from "./menuConfig";

function AdminLayout() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* NAVBAR */}
      <Navbar
        isOpen={isOpen}
        toggleSidebar={toggleSidebar}
        title="Admin Panel"
        onLogout={handleLogout}
        user={null}
      />

      {/* BODY */}
      <div className="flex flex-1 pt-14">
        {/* SIDEBAR */}
        <Sidebar
          menuItems={adminMenu}
          isOpen={isOpen}
          closeSidebar={() => setIsOpen(false)}
        />

        {/* CONTENT */}
        <div
          className="flex-1 p-6 bg-gray-50"
          style={{
            overflowX: "hidden",
            maxWidth: "100%",
          }}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
