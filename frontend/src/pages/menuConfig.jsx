import {
  FaTachometerAlt,
  FaUserPlus,
  FaUsers,
  FaClock,
  FaFileAlt,
  FaUser,
  FaTasks,
  // FaEye,
  FaIdCard,
} from "react-icons/fa";

import { FaClipboardList } from "react-icons/fa";

import { FaKey } from "react-icons/fa";

// ================= ADMIN MENU =================

export const adminMenu = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: FaTachometerAlt,
  },

  {
    label: "Create Employee",
    path: "/admin/create-employees",
    icon: FaUserPlus,
  },

  {
    label: "Employees",
    path: "/admin/employees",
    icon: FaUsers,
  },

  {
    label: "Pending Leaves",
    path: "/admin/leaves",
    icon: FaClock,
  },

  {
    label: "Leaves Reports",
    path: "/admin/admin-reports",
    icon: FaFileAlt,
  },

  {
    label: "Daily Status Reports ",
    path: "/admin/employee-status",
    icon: FaClipboardList,
  },

  // ✅ NEW
  {
    label: "Employee Details",
    path: "/admin/employee-details",
    icon: FaIdCard,
  },
  {
    label: "Change Password",
    path: "/admin/change-password",
    icon: FaKey,
  },
];

// ================= EMPLOYEE MENU =================

export const employeeMenu = [
  {
    label: "My Dashboard",
    path: "/employee",
    icon: FaTachometerAlt,
  },

  {
    label: "Apply Leave",
    path: "/employee/leave",
    icon: FaClock,
  },

  {
    label: "My Reports",
    path: "/employee/employee-reports",
    icon: FaFileAlt,
  },

  {
    label: "Daily Status",
    path: "/employee/daily-status",
    icon: FaTasks,
  },

  {
    label: "Daily Status Report",
    path: "/employee/daily-status-report",
    icon: FaClipboardList,
  },

  // ✅ NEW
  {
    label: "My Details",
    path: "/employee/my-details",
    icon: FaUser,
  },
  {
    label: "Change Password",
    path: "/employee/change-password",
    icon: FaKey,
  },
];
