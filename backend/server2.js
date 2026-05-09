require("dotenv").config();
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();

// ✅ CORS
app.use(
  cors({
    origin: [
      "http://localhost:3008",
      "https://leaves.softelectronicsolutions.com",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.log("DB Error Full:", err);
    return;
  } else console.log("MySQL Connected");
});

// ✅ JWT
const SECRET_KEY = process.env.JWT_SECRET;
const verifyToken = (req, res, next) => {
  try {
    const header = req.headers["authorization"];

    if (!header) {
      return res
        .status(401)
        .json({ message: "Access denied. No token provided" });
    }

    if (!header.startsWith("Bearer ")) {
      return res.status(400).json({ message: "Invalid token format" });
    }

    const token = header.split(" ")[1];

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: "Token expired or invalid" });
      }

      req.user = decoded;
      next();
    });
  } catch (error) {
    console.log("VerifyToken Error:", error);
    res.status(500).json({ message: "Server error during authentication" });
  }
};

// ================= LOGIN =================
// app.post("/login", (req, res) => {
//   try {
//     const { emp_id, password } = req.body;

//     // ✅ validation
//     if (!emp_id || !password) {
//       return res.status(400).json({
//         message: "Employee ID and Password are required",
//       });
//     }

//     db.query(
//       "SELECT * FROM users WHERE emp_id=? AND password=?",
//       [emp_id, password],
//       (err, result) => {
//         if (err) {
//           console.log("DB Error:", err);
//           return res.status(500).json({
//             message: "Database error",
//           });
//         }

//         if (result.length === 0) {
//           return res.status(401).json({
//             message: "Invalid Employee ID or Password",
//           });
//         }

//         const user = result[0];

//         const token = jwt.sign(
//           { id: user.id, role: user.role, emp_id: user.emp_id },
//           SECRET_KEY,
//           { expiresIn: "1d" },
//         );

//         res.status(200).json({
//           message: "Login successful",
//           token,
//           user,
//         });
//       },
//     );
//   } catch (error) {
//     console.log("Login Error:", error);
//     res.status(500).json({
//       message: "Something went wrong",
//     });
//   }
// });
app.post("/login", (req, res) => {
  console.log("LOGIN API HIT");

  try {
    const { emp_id, password } = req.body;

    console.log("Received:", emp_id, password);

    if (!emp_id || !password) {
      return res.status(400).json({
        message: "Employee ID and Password are required",
      });
    }

    db.query(
      "SELECT * FROM users WHERE emp_id=? AND password=?",
      [emp_id, password],
      (err, result) => {
        console.log("DB Query Executed");

        if (err) {
          console.log("DB Error:", err);

          return res.status(500).json({
            message: "Database error",
          });
        }

        console.log("DB Result:", result);

        if (result.length === 0) {
          return res.status(401).json({
            message: "Invalid Employee ID or Password",
          });
        }

        const user = result[0];

        const token = jwt.sign(
          {
            id: user.id,
            role: user.role,
            emp_id: user.emp_id,
          },
          SECRET_KEY,
          { expiresIn: "1d" },
        );

        res.status(200).json({
          message: "Login successful",
          token,
          user,
        });
      },
    );
  } catch (error) {
    console.log("Login Error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
});
// ================= EMPLOYEES =================
app.post("/create-employees", verifyToken, (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Access denied" });

  const d = req.body;

  const sql = `
    INSERT INTO users 
    (emp_id, name, email, password, role, department, employeeType, subDepartment)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      d.emp_id,
      d.name,
      d.email,
      d.password,
      d.role,
      d.department,
      d.employeeType,
      d.subDepartment,
    ],
    (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY")
          return res.status(400).json({ message: "Employee exists" });

        return res.status(500).json(err);
      }

      res.json({ message: "Employee created" });
    },
  );
});

app.get("/employees-reports", verifyToken, (req, res) => {
  db.query(
    "SELECT id, emp_id, name, email, role, department, subDepartment, employeeType FROM users",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    },
  );
});

app.delete("/employees/:id", verifyToken, (req, res) => {
  db.query("DELETE FROM users WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Deleted" });
  });
});

app.get("/employees/:id", verifyToken, (req, res) => {
  db.query("SELECT * FROM users WHERE id=?", [req.params.id], (err, r) => {
    if (err) return res.status(500).json(err);
    if (r.length === 0) return res.status(404).json({ message: "Not found" });
    res.json(r[0]);
  });
});

app.put("/employees/:id", verifyToken, (req, res) => {
  const d = req.body;

  const sql = `
    UPDATE users 
    SET emp_id=?, name=?, email=?, role=?, department=?, subDepartment=?, employeeType=? 
    WHERE id=?
  `;

  db.query(
    sql,
    [
      d.emp_id,
      d.name,
      d.email,
      d.role,
      d.department,
      d.subDepartment,
      d.employeeType,
      req.params.id,
    ],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Updated" });
    },
  );
});

// ================= LEAVES =================
app.post("/api/leaves/apply", verifyToken, (req, res) => {
  const d = req.body;

  const sql = `
    INSERT INTO leaves
    (emp_id, name, department, leave_type, sub_type, date, selected_dates, session, reason_type, reason_text)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      d.emp_id,
      d.name,
      d.department,
      d.leave_type,
      d.sub_type,
      d.date,
      JSON.stringify(d.selected_dates || []),
      d.session,
      d.reason_type,
      d.reason_text,
    ],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Leave applied", id: result.insertId });
    },
  );
});
app.put("/api/leaves/update/:id", verifyToken, (req, res) => {
  const d = req.body;

  const sql = `
    UPDATE leaves 
    SET emp_id=?, name=?, department=?, leave_type=?, sub_type=?,
        date=?, selected_dates=?, session=?, reason_type=?, reason_text=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      d.emp_id,
      d.name,
      d.department,
      d.leave_type,
      d.sub_type,
      d.date,
      JSON.stringify(d.selected_dates || []),
      d.session,
      d.reason_type,
      d.reason_text,
      req.params.id,
    ],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Updated successfully" });
    },
  );
});
// ✅ YOUR ORIGINAL APIs (RESTORED)

app.get("/api/leaves/employee/:emp_id", verifyToken, (req, res) => {
  db.query(
    `SELECT * FROM leaves 
     WHERE emp_id=? 
     AND (employee_checked IS NULL OR employee_checked=0)
     ORDER BY id DESC`,
    [req.params.emp_id],
    (err, r) => {
      if (err) return res.status(500).json(err);
      res.json(r);
    },
  );
});

app.put("/api/leaves/approve/:id", verifyToken, (req, res) => {
  db.query(
    "UPDATE leaves SET status='approved', action_time=NOW() WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Approved" });
    },
  );
});

app.put("/api/leaves/reject/:id", verifyToken, (req, res) => {
  db.query(
    "UPDATE leaves SET status='rejected', reject_reason=?, action_time=NOW() WHERE id=?",
    [req.body.reason, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Rejected" });
    },
  );
});
app.get("/api/leaves/pending", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM leaves WHERE status='pending' ORDER BY id DESC",
    (err, r) => {
      if (err) return res.status(500).json(err);
      res.json(r);
    },
  );
});

app.put("/api/leaves/mark-read/:id", verifyToken, (req, res) => {
  db.query(
    "UPDATE leaves SET employee_checked=1 WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Marked as read" });
    },
  );
});
app.get("/api/leaves/report", verifyToken, (req, res) => {
  const { role, emp_id, month, status } = req.query;

  let sql = `
    SELECT
      id,
      emp_id,
      name,
      department,

      leave_type,
      sub_type,
      date,
      selected_dates,
      session,

      reason_type,
      reason_text,

      status,
      reject_reason,

      created_at,
      action_time,

      employee_checked
    FROM leaves
    WHERE 1=1
  `;

  const params = [];

  // employee filter
  if (role === "employee") {
    sql += " AND emp_id = ?";
    params.push(emp_id);
  }

  if (role === "admin" && emp_id && emp_id !== "all") {
    sql += " AND emp_id = ?";
    params.push(emp_id);
  }

  // month filter
  if (month && month !== "all") {
    sql += " AND MONTH(created_at) = ?";
    params.push(month);
  }

  // status filter
  if (status && status !== "all") {
    sql += " AND status = ?";
    params.push(status);
  }

  sql += " ORDER BY created_at DESC";

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json(err);

    const data = result.map((r) => ({
      id: r.id,
      emp_id: r.emp_id,
      name: r.name,
      department: r.department,

      leave_type: r.leave_type,
      sub_type: r.sub_type,
      date: r.date,

      // safe JSON parse
      selected_dates: (() => {
        try {
          if (!r.selected_dates) return [];
          if (typeof r.selected_dates === "string") {
            return JSON.parse(r.selected_dates);
          }
          return r.selected_dates;
        } catch {
          return String(r.selected_dates).split(",");
        }
      })(),

      session: r.session,

      reason_type: r.reason_type,
      reason_text: r.reason_text,

      status: r.status,
      reject_reason: r.reject_reason || "",

      created_at: r.created_at,
      action_time: r.action_time,

      employee_checked: r.employee_checked,
    }));

    res.json(data);
  });
});
app.get("/api/dashboard/admin-counts", verifyToken, (req, res) => {
  db.query(
    `SELECT 
      SUM(status='pending') AS pending,
      SUM(status='approved') AS approved,
      SUM(status='rejected') AS rejected
     FROM leaves`,
    (err, r) => {
      if (err) return res.status(500).json(err);
      res.json(r[0]);
    },
  );
});

// ================= DAILY STATUS =================
app.post("/api/daily-status", verifyToken, (req, res) => {
  const d = req.body;

  db.query(
    `INSERT INTO daily_status
     (emp_id, project_name, subtask, assigned_by, status_date, status_month, status_year)
     VALUES (?, ?, ?, ?, CURDATE(), MONTH(CURDATE()), YEAR(CURDATE()))`,
    [d.emp_id, d.project_name, d.subtask, d.assigned_by],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Submitted" });
    },
  );
});

app.get("/api/daily-status/report", verifyToken, (req, res) => {
  const { emp_id, month, status } = req.query;

  let sql = `
    SELECT d.*, u.name, u.department
    FROM daily_status d
    LEFT JOIN users u ON d.emp_id=u.emp_id
    WHERE 1=1
  `;
  const params = [];

  if (emp_id && emp_id !== "all") {
    sql += " AND d.emp_id=?";
    params.push(emp_id);
  }

  if (month && month !== "all") {
    sql += " AND d.status_month=?";
    params.push(Number(month));
  }

  if (status && status !== "all") {
    sql += " AND d.status=?";
    params.push(status);
  }

  sql += " ORDER BY d.status_date DESC";

  db.query(sql, params, (err, r) => {
    if (err) return res.status(500).json(err);
    res.json(r);
  });
});

app.put("/api/daily-status/update/:id", verifyToken, (req, res) => {
  const d = req.body;

  db.query(
    "UPDATE daily_status SET project_name=?, subtask=?, assigned_by=? WHERE id=?",
    [d.project_name, d.subtask, d.assigned_by, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Updated" });
    },
  );
});

app.put("/api/daily-status/approve/:id", verifyToken, (req, res) => {
  db.query(
    "UPDATE daily_status SET status='approved' WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Approved" });
    },
  );
});

app.put("/api/daily-status/reject/:id", verifyToken, (req, res) => {
  db.query(
    "UPDATE daily_status SET status='rejected' WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Rejected" });
    },
  );
});
app.get("/api", (req, res) => {
  res.send("Backend Running");
});

// ================= STATIC REACT BUILD =================
app.use(express.static(path.join(__dirname, "build")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "build", "index.html"));
});
// ================= SERVER =================
app.listen(8000, "0.0.0.0", () => {
  console.log("Server running on port 8000");
});

// https://leaves.softelectronicsolutions.com
