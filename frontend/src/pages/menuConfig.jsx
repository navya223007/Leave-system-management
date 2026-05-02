import {
  FaTachometerAlt,
  FaUserPlus,
  FaUsers,
  FaClock,
  FaFileAlt,
  FaUser,
  FaTasks, // NEW
  FaEye, // NEW
} from "react-icons/fa";
import { FaClipboardList } from "react-icons/fa";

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
    label: "leaves Reports",
    path: "/admin/admin-reports",
    icon: FaFileAlt,
  },
  { label: "Employee Status", path: "/admin/employee-status", icon: FaEye },
];

export const employeeMenu = [
  {
    label: "My Dashboard",
    path: "/employee",
    icon: FaTachometerAlt,
  },
  // {
  //   label: "My Profile",
  //   path: "/employee/profile",
  //   icon: FaUser,
  // },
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
  // ✅ NEW
  { label: "Daily Status", path: "/employee/daily-status", icon: FaTasks },
  {
    label: "Daily Status Report",
    path: "/employee/daily-status-report",
    icon: FaClipboardList,
  },
];
