import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/bgimage/login.jpg";

function Login() {
  const [emp_id, setEmpId] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/login", {
        emp_id,
        password,
      });

      const user = res.data.user;

      localStorage.setItem(
        "user",
        JSON.stringify({
          id: user.id,
          emp_id: user.emp_id,
          name: user.name,
          role: user.role,
          department: user.department,
        }),
      );

      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/employee");
      }
    } catch (error) {
      alert("Login failed");
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",

        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Glass Login Card */}

      <div
        style={{
          width: "350px",
          padding: "30px",

          borderRadius: "15px",

          background: "rgba(255, 255, 255, 0.15)",

          backdropFilter: "blur(10px)",

          WebkitBackdropFilter: "blur(10px)",

          border: "1px solid rgba(255,255,255,0.3)",

          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",

          color: "white",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "20px",
          }}
        >
          Employee Login
        </h2>

        {/* Employee ID */}

        <input
          type="text"
          placeholder="Employee ID"
          value={emp_id}
          onChange={(e) => setEmpId(e.target.value)}
          style={input}
        />

        {/* Password */}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={input}
        />

        {/* Button */}

        <button onClick={handleLogin} style={button}>
          Login
        </button>
      </div>
    </div>
  );
}

/* styles */

const input = {
  width: "100%",
  padding: "10px",
  marginBottom: "15px",

  borderRadius: "8px",

  border: "none",

  color: "black",
  outline: "none",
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
