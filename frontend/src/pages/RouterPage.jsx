import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./Login";

import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import Employees from "./Employees";

import CreateEmployee from "./CreateEmployee";
import ViewEmployee from "./ViewEmployee";
import PendingLeaves from "./PendingLeaves";

import EmployeeLayout from "./EmployeeLayout";
import EmployeeDashboard from "./EmployeeDashboard";
// import EmployeeProfile from "./EmployeeProfile";
import ApplyLeave from "./ApplyLeave";
import AdminPageReport from "./AdminPageReport";
import EmployeReport from "./EmployeReport";
import AdminEmployeeStatus from "./AdminEmployeeStatus";
import EmployeeDailyStatus from "./EmployeeDailyStatus";
import EmployeeDailyStatusReport from "./EmployeeDailyStatusReport";

function RouterPage() {
  return (
    <Routes>
      {/* ================= LOGIN ================= */}
      <Route path="/" element={<Login />} />

      {/* ================= ADMIN ================= */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="create-employees" element={<CreateEmployee />} />
        <Route path="employees" element={<Employees />} />
        <Route path="employees/edit/:id" element={<CreateEmployee />} />
        <Route path="employees/view/:id" element={<ViewEmployee />} />
        <Route path="leaves" element={<PendingLeaves />} />
        <Route path="admin-reports" element={<AdminPageReport />} />
        <Route path="employee-status" element={<AdminEmployeeStatus />} />
      </Route>

      {/* ================= EMPLOYEE ================= */}
      <Route path="/employee" element={<EmployeeLayout />}>
        <Route index element={<EmployeeDashboard />} />

        {/* <Route path="profile" element={<EmployeeProfile />} /> */}

        <Route path="leave" element={<ApplyLeave />} />

        <Route path="employee-reports" element={<EmployeReport />} />

        <Route path="daily-status" element={<EmployeeDailyStatus />} />

        {/* FIXED */}
        <Route
          path="daily-status-report"
          element={<EmployeeDailyStatusReport />}
        />
      </Route>

      {/* fallback */}
      <Route path="*" element={<h2>Page Not Found</h2>} />
    </Routes>
  );
}

export default RouterPage;
