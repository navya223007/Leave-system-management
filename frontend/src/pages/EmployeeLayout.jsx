import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { employeeMenu } from "./menuConfig";

function EmployeeLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isOnline = true;

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="h-screen">
      {/* NAVBAR */}
      <Navbar
        isOpen={isOpen}
        toggleSidebar={toggleSidebar}
        title="Employee Panel"
        onLogout={handleLogout}
        user={user}
      />

      {/* BODY */}
      <div className="flex pt-14">
        {/* SIDEBAR */}
        <Sidebar
          menuItems={employeeMenu}
          isOpen={isOpen}
          closeSidebar={() => setIsOpen(false)}
        />

        {/* PAGE CONTENT */}
        <div className="flex-1 p-6 bg-gray-50">
          {/* PROFILE SECTION */}

          {/* ROUTE CONTENT */}
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default EmployeeLayout;
