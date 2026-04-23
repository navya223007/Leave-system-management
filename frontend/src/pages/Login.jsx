import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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

      // ✅ STORE FULL USER DATA (IMPORTANT FIX)
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: user.id,
          emp_id: user.emp_id,
          name: user.name,
          role: user.role,
          department: user.department, // ✅ FIX ADDED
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
    <div style={{ padding: 20 }}>
      <h2>Login</h2>

      <input
        placeholder="Employee ID"
        value={emp_id}
        onChange={(e) => setEmpId(e.target.value)}
      />

      <br />
      <br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br />
      <br />

      <button onClick={handleLogin}>Login</button>
    </div>
  );
}

export default Login;
