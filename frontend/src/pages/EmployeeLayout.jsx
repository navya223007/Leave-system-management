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
          <div className="flex justify-end mb-4 relative">
            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              {/* Avatar */}
              <div className="relative">
                <img
                  src={
                    user?.profileImage ||
                    "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                  }
                  alt="profile"
                  className="w-11 h-11 rounded-full border-2 border-white"
                />

                {/* Status dot */}
                <span
                  className="absolute bottom-1 right-1 w-3 h-3 rounded-full border-2 border-white"
                  style={{
                    backgroundColor: isOnline ? "limegreen" : "gray",
                  }}
                />
              </div>

              <div>
                <h4 className="m-0">Welcome {user?.name}</h4>

                <small>{user?.emp_id}</small>
              </div>
            </div>

            {/* DROPDOWN */}
            {profileOpen && (
              <div
                className="
                  absolute
                  top-14
                  right-0
                  bg-white
                  w-56
                  p-3
                  rounded-lg
                  shadow-lg
                  z-50
                "
              >
                <p className="font-bold">{user?.name}</p>

                <p className="text-sm">{user?.email}</p>

                <hr />

                <button
                  className="
                    w-full
                    p-2
                    mt-2
                    bg-gray-100
                    rounded
                    hover:bg-gray-200
                  "
                  onClick={() => navigate("/employee/profile")}
                >
                  Profile Settings
                </button>

                <button
                  className="
                    w-full
                    p-2
                    mt-2
                    bg-red-500
                    text-white
                    rounded
                    hover:bg-red-600
                  "
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* ROUTE CONTENT */}
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default EmployeeLayout;
