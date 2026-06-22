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
import EditMyProfile from "./EditMyProfile";
import ReadMyProfile from "./ReadMyProfile";
import ChangePassword from "./ChangePassword";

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

        {/* ================= ADMIN PERSONAL DETAILS ================= */}
        <Route path="employee-details" element={<EmployeePersonalDetails />} />

        <Route
          path="employee-details/create"
          element={<CreateEmployeePersonalDetails />}
        />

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
        <Route path="change-password" element={<ChangePassword />} />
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

        <Route path="my-details" element={<MyProfile />} />

        {/* READ PAGE */}
        <Route path="my-details/read/:emp_id" element={<ReadMyProfile />} />

        {/* ✅ FIXED EDIT ROUTE (IMPORTANT) */}
        <Route path="my-details/edit/:emp_id" element={<EditMyProfile />} />
        <Route path="change-password" element={<ChangePassword />} />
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
