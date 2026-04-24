import React from "react";

function AnimatedShapesPage() {
  return (
    <>
      <div className="container">
        {/* Animated Shapes */}
        <div className="shapes">
          <span className="circle"></span>
          <span className="square"></span>
          <span className="rectangle"></span>
          <span className="triangle"></span>

          <span className="circle small"></span>
          <span className="square small"></span>
          <span className="rectangle small"></span>

          {/* NEW MODERN SHAPES */}

          <span className="diamond"></span>
          <span className="pentagon"></span>
          <span className="star"></span>
          <span className="ring"></span>
          <span className="plus"></span>
          <span className="blob"></span>

          {/* Rocket */}
          <div className="rocket">
            <div className="rocket-body"></div>
            <div className="rocket-window"></div>
            <div className="rocket-fire"></div>
          </div>
        </div>

        {/* Login Card */}
        <div className="card">
          <h2>Login Page</h2>

          <input type="text" placeholder="Enter Email" />
          <input type="password" placeholder="Enter Password" />

          <button>Login</button>
        </div>
      </div>

      <style>{`

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.container {
  height: 100vh;
  width: 100%;
  position: relative;
  overflow: hidden;

  background: linear-gradient(135deg,#667eea,#764ba2);

  display: flex;
  justify-content: center;
  align-items: center;
}

/* Card */

.card {
  width: 320px;
  padding: 30px;
  border-radius: 15px;

  background: rgba(255,255,255,0.15);
  backdrop-filter: blur(10px);

  box-shadow: 0 8px 32px rgba(0,0,0,0.2);

  display: flex;
  flex-direction: column;
  gap: 15px;

  z-index: 10;
}

.card h2 {
  text-align: center;
  color: white;
}

.card input {
  padding: 10px;
  border-radius: 8px;
  border: none;
}

.card button {
  padding: 10px;
  border-radius: 8px;
  border: none;

  background: #ff6b6b;
  color: white;

  cursor: pointer;
  transition: 0.3s;
}

.card button:hover {
  background: #ff4757;
}

/* COMMON SHAPE */

.shapes span,
.rocket {
  position: absolute;
  animation: float 12s linear infinite;
}

/* BASIC SHAPES */

.circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  top: 10%;
  left: 15%;
}

.square {
  width: 70px;
  height: 70px;
  background: rgba(255,255,255,0.15);
  top: 70%;
  left: 20%;
}

.rectangle {
  width: 120px;
  height: 60px;
  background: rgba(255,255,255,0.1);
  top: 50%;
  left: 75%;
}

.triangle {
  width: 0;
  height: 0;
  border-left: 40px solid transparent;
  border-right: 40px solid transparent;
  border-bottom: 70px solid rgba(255,255,255,0.2);
  top: 20%;
  left: 70%;
}

/* NEW MODERN SHAPES */

.diamond {
  width: 60px;
  height: 60px;
  background: rgba(255,255,255,0.2);
  transform: rotate(45deg);
  top: 30%;
  left: 85%;
}

.pentagon {
  width: 70px;
  height: 70px;
  background: rgba(255,255,255,0.2);
  clip-path: polygon(
    50% 0%,
    100% 38%,
    82% 100%,
    18% 100%,
    0% 38%
  );
  top: 75%;
  left: 80%;
}

.star {
  width: 70px;
  height: 70px;
  background: rgba(255,255,255,0.2);
  clip-path: polygon(
    50% 0%,
    61% 35%,
    98% 35%,
    68% 57%,
    79% 91%,
    50% 70%,
    21% 91%,
    32% 57%,
    2% 35%,
    39% 35%
  );
  top: 15%;
  left: 50%;
}

.ring {
  width: 80px;
  height: 80px;
  border: 4px solid white;
  border-radius: 50%;
  top: 60%;
  left: 60%;
}

.plus {
  width: 60px;
  height: 60px;
  background: white;
  clip-path: polygon(
    40% 0%,
    60% 0%,
    60% 40%,
    100% 40%,
    100% 60%,
    60% 60%,
    60% 100%,
    40% 100%,
    40% 60%,
    0% 60%,
    0% 40%,
    40% 40%
  );
  top: 40%;
  left: 10%;
}

.blob {
  width: 100px;
  height: 100px;
  background: rgba(255,255,255,0.2);
  border-radius: 50% 40% 60% 30%;
  top: 85%;
  left: 45%;
}

/* ROCKET */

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

/* SMALL */

.small {
  transform: scale(0.6);
}

.small.circle {
  top: 80%;
  left: 60%;
}

.small.square {
  top: 30%;
  left: 40%;
}

.small.rectangle {
  top: 60%;
  left: 10%;
}

/* ANIMATION */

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

export default AnimatedShapesPage;
