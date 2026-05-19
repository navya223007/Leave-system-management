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

/* ================= PERSONAL DETAILS ================= */

import EmployeePersonalDetails from "./EmployeePersonalDetails";
import CreateEmployeePersonalDetails from "./CreateEmployeePersonalDetails";
import PersonalDetailsList from "./PersonalDetailsList";
import ReadEmployeePersonalDetails from "./ReadEmployeePersonalDetails";
import EditEmployeePersonalDetails from "./EditEmployeePersonalDetails";
import MyProfile from "./MyProfile";

import ProtectedRoute from "./ProtectedRoute";

function RouterPage() {
  return (
    <Routes>
      {/* ================= LOGIN ================= */}
      <Route path="/" element={<Login />} />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" />} />

        <Route path="dashboard" element={<AdminDashboard />} />

        <Route path="create-employees" element={<CreateEmployee />} />
        <Route path="employees" element={<Employees />} />
        <Route path="employees/edit/:id" element={<CreateEmployee />} />
        <Route path="employees/view/:id" element={<ViewEmployee />} />

        <Route path="leaves" element={<PendingLeaves />} />

        <Route path="admin-reports" element={<AdminPageReport />} />
        <Route path="employee-status" element={<AdminEmployeeStatus />} />

        {/* ================= PERSONAL DETAILS (ADMIN) ================= */}

        <Route path="employee-details" element={<EmployeePersonalDetails />} />

        <Route
          path="employee-details/create"
          element={<CreateEmployeePersonalDetails />}
        />

        {/* 🔥 TABLE PAGE (ADMIN MAIN LIST) */}
        <Route
          path="employee-details-personal/list"
          element={<PersonalDetailsList />}
        />

        <Route
          path="employee-details/read/:emp_id"
          element={<ReadEmployeePersonalDetails />}
        />

        <Route
          path="employee-details/edit/:emp_id"
          element={<EditEmployeePersonalDetails />}
        />
      </Route>

      {/* ================= EMPLOYEE ================= */}
      <Route
        path="/employee"
        element={
          <ProtectedRoute role="employee">
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<EmployeeDashboard />} />

        <Route path="leave" element={<ApplyLeave />} />

        <Route path="employee-reports" element={<EmployeReport />} />

        <Route path="daily-status" element={<EmployeeDailyStatus />} />
        <Route
          path="daily-status-report"
          element={<EmployeeDailyStatusReport />}
        />

        {/* ================= EMPLOYEE MY DETAILS ================= */}

        {/* 🔥 MAIN TABLE (OWN DATA ONLY) */}
        <Route path="my-details" element={<MyProfile />} />

        {/* READ ONLY */}
        <Route
          path="my-details/read"
          element={<ReadEmployeePersonalDetails />}
        />

        {/* EDIT OWN PROFILE (OPTIONAL) */}
        <Route
          path="my-details/edit"
          element={<EditEmployeePersonalDetails />}
        />
      </Route>

      {/* ================= NOT FOUND ================= */}
      <Route
        path="*"
        element={<h2 className="text-center mt-5">Page Not Found</h2>}
      />
    </Routes>
  );
}

export default RouterPage;
