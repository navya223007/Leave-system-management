import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/bgimage/login.jpg";

function Login() {
  const [emp_id, setEmpId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:8000";
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      if (!emp_id.trim() || !password.trim()) {
        alert("Please enter Employee ID and Password");
        return;
      }

      setLoading(true);

      const res = await axios.post(`${API}/login`, {
        emp_id: emp_id.trim(),
        password: password.trim(),
      });

      const { user, token } = res.data;

      // 🔥 SAFE ROLE CLEANING
      const cleanUser = {
        ...user,
        role: (user.role || "").toLowerCase().trim(),
      };

      // 🔥 STORE TOKEN SAFELY
      if (token) {
        localStorage.setItem("token", token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }

      // 🔥 STORE USER
      localStorage.setItem("user", JSON.stringify(cleanUser));

      // 🔥 DEBUG (REMOVE LATER)
      console.log("LOGIN SUCCESS USER:", cleanUser);

      // 🔥 FIXED NAVIGATION
      if (cleanUser.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/employee", { replace: true });
      }

    } catch (error) {
      console.log("Login Error:", error);

      if (error.response) {
        alert(error.response.data.message || "Login failed");
      } else {
        alert("Server not responding");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        style={{
          width: "350px",
          padding: "30px",
          borderRadius: "15px",
          background: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,0.3)",
          color: "white",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
          Employee Login
        </h2>

        <input
          type="text"
          placeholder="Employee ID"
          value={emp_id}
          onChange={(e) => setEmpId(e.target.value)}
          style={input}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={input}
        />

        <button onClick={handleLogin} style={button} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </div>
    </div>
  );
}

const input = {
  width: "100%",
  padding: "10px",
  marginBottom: "15px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  color: "black",
};

const button = {
  width: "100%",
  padding: "10px",
  borderRadius: "8px",
  border: "none",
  backgroundColor: "#9328bd",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer",
};

export default Login;