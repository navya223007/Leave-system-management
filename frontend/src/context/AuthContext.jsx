import React, { createContext, useContext, useState, useEffect } from "react";

import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const API = `http://${window.location.hostname}:8000`;

  // ✅ AXIOS COOKIE SUPPORT
  axios.defaults.withCredentials = true;

  // =====================================================
  // VERIFY USER
  // =====================================================

  const verifyUser = async () => {
    try {
      const res = await axios.get(`${API}/api/auth/verify`, {
        withCredentials: true,
      });

      console.log("VERIFY USER:", res.data.user);

      // ✅ SET USER
      setUser(res.data.user);

      // ✅ STORE LOCAL STORAGE
      localStorage.setItem("emp_id", res.data.user.emp_id);

      localStorage.setItem("role", res.data.user.role);

      localStorage.setItem("name", res.data.user.name);
    } catch (error) {
      console.log("VERIFY ERROR:", error);

      setUser(null);

      // ✅ CLEAR STORAGE
      localStorage.removeItem("emp_id");

      localStorage.removeItem("role");

      localStorage.removeItem("name");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // PAGE LOAD VERIFY
  // =====================================================

  useEffect(() => {
    verifyUser();
  }, []);

  // =====================================================
  // LOGIN
  // =====================================================

  const login = (userData) => {
    console.log("LOGIN USER:", userData);

    // ✅ STORE LOCAL STORAGE
    localStorage.setItem("emp_id", userData.emp_id);

    localStorage.setItem("role", userData.role);

    localStorage.setItem("name", userData.name);

    // ✅ SET USER
    setUser(userData);
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = async () => {
    try {
      await axios.post(`${API}/api/auth/logout`);

      // ✅ CLEAR USER
      setUser(null);

      // ✅ CLEAR STORAGE
      localStorage.removeItem("emp_id");

      localStorage.removeItem("role");

      localStorage.removeItem("name");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // =====================================================
  // PROVIDER
  // =====================================================

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        verifyUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// =====================================================
// CUSTOM HOOK
// =====================================================

export const useAuth = () => useContext(AuthContext);
