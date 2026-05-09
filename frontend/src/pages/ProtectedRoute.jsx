import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const userRole = (user.role || "").toLowerCase().trim();
  const requiredRole = (role || "").toLowerCase().trim();

  if (role && userRole !== requiredRole) {
    console.log("ROLE BLOCKED:", userRole, "EXPECTED:", requiredRole);
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;