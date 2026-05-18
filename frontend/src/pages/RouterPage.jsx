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
import ApplyLeave from "./ApplyLeave";

import AdminPageReport from "./AdminPageReport";
import EmployeReport from "./EmployeReport";

import AdminEmployeeStatus from "./AdminEmployeeStatus";

import EmployeeDailyStatus from "./EmployeeDailyStatus";
import EmployeeDailyStatusReport from "./EmployeeDailyStatusReport";

// ======================================================
// PERSONAL DETAILS PAGES
// ======================================================

import EmployeePersonalDetails from "./EmployeePersonalDetails";

import CreateEmployeePersonalDetails from "./CreateEmployeePersonalDetails";

import PersonalDetailsList from "./PersonalDetailsList";

import ReadEmployeePersonalDetails from "./ReadEmployeePersonalDetails";

import EditEmployeePersonalDetails from "./EditEmployeePersonalDetails";

import ProtectedRoute from "./ProtectedRoute";

function RouterPage() {
  return (
    <Routes>
      {/* ====================================================== */}
      {/* LOGIN */}
      {/* ====================================================== */}

      <Route path="/" element={<Login />} />

      {/* ====================================================== */}
      {/* ADMIN ROUTES */}
      {/* ====================================================== */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        {/* DEFAULT */}
        <Route index element={<Navigate to="dashboard" />} />

        {/* DASHBOARD */}
        <Route path="dashboard" element={<AdminDashboard />} />

        {/* CREATE EMPLOYEE */}
        <Route path="create-employees" element={<CreateEmployee />} />

        {/* EMPLOYEES */}
        <Route path="employees" element={<Employees />} />

        {/* EDIT EMPLOYEE */}
        <Route path="employees/edit/:id" element={<CreateEmployee />} />

        {/* VIEW EMPLOYEE */}
        <Route path="employees/view/:id" element={<ViewEmployee />} />

        {/* LEAVES */}
        <Route path="leaves" element={<PendingLeaves />} />

        {/* REPORTS */}
        <Route path="admin-reports" element={<AdminPageReport />} />

        {/* EMPLOYEE STATUS */}
        <Route path="employee-status" element={<AdminEmployeeStatus />} />

        {/* ====================================================== */}
        {/* EMPLOYEE PERSONAL DETAILS - ADMIN */}
        {/* ====================================================== */}
        {/* EMPLOYEE PERSONAL DETAILS HOME */}
        <Route path="employee-details" element={<EmployeePersonalDetails />} />

        {/* CREATE PERSONAL DETAILS */}
        <Route
          path="employee-details/create"
          element={<CreateEmployeePersonalDetails />}
        />

        {/* PERSONAL DETAILS LIST */}
        <Route
          path="employee-details-personal/list"
          element={<PersonalDetailsList />}
        />

        {/* READ PERSONAL DETAILS */}
        <Route
          path="employee-details/read/:emp_id"
          element={<ReadEmployeePersonalDetails />}
        />

        {/* EDIT PERSONAL DETAILS */}
        <Route
          path="employee-details/edit/:emp_id"
          element={<EditEmployeePersonalDetails />}
        />
      </Route>

      {/* ====================================================== */}
      {/* EMPLOYEE ROUTES */}
      {/* ====================================================== */}

      <Route
        path="/employee"
        element={
          <ProtectedRoute role="employee">
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        {/* DASHBOARD */}
        <Route index element={<EmployeeDashboard />} />

        {/* APPLY LEAVE */}
        <Route path="leave" element={<ApplyLeave />} />

        {/* REPORT */}
        <Route path="employee-reports" element={<EmployeReport />} />

        {/* DAILY STATUS */}
        <Route path="daily-status" element={<EmployeeDailyStatus />} />

        {/* DAILY STATUS REPORT */}
        <Route
          path="daily-status-report"
          element={<EmployeeDailyStatusReport />}
        />

        {/* ====================================================== */}
        {/* MY PERSONAL DETAILS - EMPLOYEE */}
        {/* ====================================================== */}

        <Route path="my-details" element={<EmployeePersonalDetails />}>
          {/* EMPLOYEE ONLY READ */}
          <Route index element={<ReadEmployeePersonalDetails />} />

          {/* EMPLOYEE ONLY EDIT */}
          <Route
            path="edit/:emp_id"
            element={<EditEmployeePersonalDetails />}
          />
        </Route>
      </Route>

      {/* ====================================================== */}
      {/* PAGE NOT FOUND */}
      {/* ====================================================== */}

      <Route
        path="*"
        element={<h2 className="text-center mt-5">Page Not Found</h2>}
      />
    </Routes>
  );
}

export default RouterPage;
