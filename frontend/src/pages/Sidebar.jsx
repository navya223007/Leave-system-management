import React from "react";
import { NavLink } from "react-router-dom";

function Sidebar({ menuItems, isOpen }) {
  return (
    <>
      <div className="sidebarContainer">
        {menuItems.map((item, index) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) =>
                `sidebarItem ${isActive ? "activeSidebar" : ""}`
              }
            >
              <Icon className="sidebarIcon" />

              {isOpen && <span className="sidebarText">{item.label}</span>}
            </NavLink>
          );
        })}
      </div>

      <style>{`

      .sidebarContainer{
        padding:15px 10px;
      }

      .sidebarItem{
        height:52px;
        display:flex;
        align-items:center;
        gap:15px;
        padding:0 15px;
        margin-bottom:10px;
        color:white;
        text-decoration:none;
        border-radius:14px;
        transition:0.3s;
      }

      .sidebarItem:hover{
        background:#0d6efd;
        transform:translateX(3px);
      }

      .activeSidebar{
        background:#0d6efd;
      }

      .sidebarIcon{
        font-size:18px;
        min-width:20px;
      }

      .sidebarText{
        white-space:nowrap;
        font-weight:600;
      }

      `}</style>
    </>
  );
}

export default Sidebar;
