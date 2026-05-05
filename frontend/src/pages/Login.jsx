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
      if (!emp_id || !password) {
        alert("Please enter Employee ID and Password");
        return;
      }

      const res = await axios.post("http://localhost:5000/login", {
        emp_id,
        password,
      });

      const { user, token } = res.data;

      // ✅ store token also
      localStorage.setItem("token", token);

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

      // ✅ navigation
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/employee");
      }
    } catch (error) {
      console.log("Login Error:", error);

      if (error.response) {
        // Server responded with error
        alert(error.response.data.message || "Login failed");
      } else if (error.request) {
        // No response from server
        alert("Server not responding. Please try again later.");
      } else {
        // Other error
        alert("Something went wrong");
      }
    }
  };

  return (
    <>
      <div
        style={{
          height: "100vh",
          position: "relative",
          overflow: "hidden",

          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",

          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* Animated Shapes */}

        <div className="shapes">
          <span className="circle"></span>
          <span className="square"></span>
          <span className="triangle"></span>
          <span className="diamond"></span>
          <span className="ring"></span>
          <span className="blob"></span>

          {/* Rocket */}

          <div className="rocket">
            <div className="rocket-body"></div>
            <div className="rocket-window"></div>
            <div className="rocket-fire"></div>
          </div>
        </div>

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
            zIndex: 10,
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

          <button onClick={handleLogin} style={button}>
            Login
          </button>
        </div>
      </div>

      {/* CSS */}

      <style>{`

        .shapes span,
        .rocket {
          position: absolute;
          animation: float 12s linear infinite;
        }

        .circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(255,255,255,0.2);
          top: 10%;
          left: 10%;
        }

        .square {
          width: 70px;
          height: 70px;
          background: rgba(255,255,255,0.15);
          top: 75%;
          left: 15%;
        }

        .triangle {
          width: 0;
          height: 0;
          border-left: 40px solid transparent;
          border-right: 40px solid transparent;
          border-bottom: 70px solid rgba(255,255,255,0.2);
          top: 20%;
          right: 15%;
        }

        .diamond {
          width: 60px;
          height: 60px;
          background: rgba(255,255,255,0.2);
          transform: rotate(45deg);
          top: 40%;
          left: 80%;
        }

        .ring {
          width: 80px;
          height: 80px;
          border: 3px solid white;
          border-radius: 50%;
          top: 65%;
          right: 20%;
        }

        .blob {
          width: 100px;
          height: 100px;
          background: rgba(255,255,255,0.2);
          border-radius: 50% 40% 60% 30%;
          top: 85%;
          left: 45%;
        }

        /* Rocket */

        .rocket {
          width: 40px;
          height: 80px;
          top: 5%;
          left: 80%;
        }

        .rocket-body {
          width: 40px;
          height: 80px;
          background: white;
          border-radius: 20px;
          position: absolute;
        }

        .rocket-window {
          width: 15px;
          height: 15px;
          background: skyblue;
          border-radius: 50%;
          position: absolute;
          top: 20px;
          left: 12px;
        }

        .rocket-fire {
          width: 10px;
          height: 20px;
          background: orange;
          position: absolute;
          bottom: -20px;
          left: 15px;
          border-radius: 5px;
        }

        @keyframes float {

          0% {
            transform: translateY(0px) rotate(0deg);
          }

          50% {
            transform: translateY(-40px) rotate(180deg);
          }

          100% {
            transform: translateY(0px) rotate(360deg);
          }

        }

      `}</style>
    </>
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
