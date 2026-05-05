const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "123456789",
  database: "leave_system",
});

// Login API
app.post("/login", (req, res) => {
  const { emp_id, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE emp_id=? AND password=?",
    [emp_id, password],
    (err, result) => {
      if (err) return res.status(500).json(err);

      if (result.length === 0) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const user = result[0];

      const token = jwt.sign({ id: user.id, role: user.role }, "secretkey", {
        expiresIn: "1d",
      });

      res.json({
        token,
        user: {
          id: user.id,
          emp_id: user.emp_id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        },
      });
    },
  );
});

app.post("/create-employees", (req, res) => {
  const {
    emp_id,
    name,
    email,
    password,
    role,
    department,
    employeeType,
    subDepartment,
  } = req.body;

  if (!emp_id || !name || !email || !password) {
    return res.status(400).json({ message: "Required fields missing" });
  }

  const insertSql =
    "INSERT INTO users (emp_id, name, email, password, role, department, employeeType, subDepartment) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

  db.query(
    insertSql,
    [
      emp_id,
      name,
      email,
      password,
      role,
      department,
      employeeType,
      subDepartment,
    ],
    (err, result) => {
      if (err) {
        console.log(err);

        // ✅ HANDLE DUPLICATE EMP_ID
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({
            message: "Employee ID already exists",
          });
        }

        return res.status(500).json({
          message: "Error creating employee",
        });
      }

      res.json({ message: "Employee created successfully" });
    },
  );
});
app.get("/employees-reports", (req, res) => {
  const sql =
    "SELECT id, emp_id, name, email, role, department, subDepartment, employeeType FROM users";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Error fetching employees" });
    }

    res.json(result);
  });
});
// 🟢 DELETE API
app.delete("/employees/:id", (req, res) => {
  const id = req.params.id;

  db.query("DELETE FROM users WHERE id=?", [id], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Employee deleted successfully" });
  });
});

// 🟡 GET SINGLE EMPLOYEE (for edit page)
app.get("/employees/:id", (req, res) => {
  const id = req.params.id;

  if (!id) {
    return res.status(400).json({ message: "ID is required" });
  }

  db.query("SELECT * FROM users WHERE id=?", [id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json(result[0]);
  });
});
// 🟠 UPDATE API
app.put("/employees/:id", (req, res) => {
  const id = req.params.id;

  const { emp_id, name, email, role, department, subDepartment, employeeType } =
    req.body;

  const sql =
    "UPDATE users SET emp_id=?, name=?, email=?, role=?, department=?, subDepartment=?, employeeType=? WHERE id=?";

  db.query(
    sql,
    [emp_id, name, email, role, department, subDepartment, employeeType, id],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Update failed" });
      }

      res.json({ message: "Updated successfully" });
    },
  );
});

// ================= 1. APPLY LEAVE =================
// ================= APPLY LEAVE =================
app.post("/api/leaves/apply", (req, res) => {
  const d = req.body;

  const sql = `
    INSERT INTO leaves
    (emp_id, name, department, leave_type, sub_type, date, selected_dates, session, reason_type, reason_text)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    d.emp_id || null,
    d.name || null,
    d.department || null,
    d.leave_type || null,
    d.sub_type || null,
    d.date || null,
    JSON.stringify(d.selected_dates || []),
    d.session || null,
    d.reason_type || null,
    d.reason_text || null,
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json({
        message: "Leave insert failed",
        error: err.message,
      });
    }

    res.json({
      message: "Leave applied successfully",
      id: result.insertId,
    });
  });
});

app.get("/api/leaves/employee/:emp_id", (req, res) => {
  const emp_id = req.params.emp_id;

  const sql = `
    SELECT * FROM leaves
    WHERE emp_id = ?
    AND (employee_checked IS NULL OR employee_checked = 0)
    ORDER BY id DESC
  `;

  db.query(sql, [emp_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }

    res.json(result);
  });
});
app.put("/api/leaves/update/:id", (req, res) => {
  const id = req.params.id;
  const d = req.body;

  const sql = `
    UPDATE leaves
    SET emp_id=?, name=?, department=?, leave_type=?, sub_type=?,
        date=?, selected_dates=?, session=?, reason_type=?, reason_text=?
    WHERE id=?
  `;

  const values = [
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
    id,
  ];

  db.query(sql, values, (err) => {
    if (err) {
      return res.status(500).json({
        message: "Update failed",
        error: err.message,
      });
    }

    res.json({ message: "Leave updated successfully" });
  });
});

app.put("/api/leaves/approve/:id", (req, res) => {
  const id = req.params.id;

  const sql = `
    UPDATE leaves 
    SET status = 'approved',
        action_time = NOW()
    WHERE id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Approved successfully" });
  });
});
app.put("/api/leaves/reject/:id", (req, res) => {
  const id = req.params.id;
  const { reason } = req.body;

  const sql = `
    UPDATE leaves 
    SET status = 'rejected',
        reject_reason = ?,
        action_time = NOW()
    WHERE id = ?
  `;

  db.query(sql, [reason, id], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Rejected successfully" });
  });
});
app.get("/api/leaves/pending", (req, res) => {
  db.query(
    "SELECT * FROM leaves WHERE status='pending' ORDER BY id DESC",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    },
  );
});

// ================= REPORT API =================

app.get("/api/leaves/report", (req, res) => {
  const { role, emp_id, month, status } = req.query;

  let sql = `
    SELECT
      id,
      emp_id,
      name,
      department,
      leave_type,
      sub_type,              -- 🔥 ADD THIS (FIX 1)
      created_at,
      reason_type,
      reason_text,
      date,
      status,
      reject_reason,
      action_time           -- 🔥 ADD THIS (FIX 2)
    FROM leaves
    WHERE 1=1
  `;

  const params = [];

  if (role === "employee") {
    sql += " AND emp_id = ?";
    params.push(emp_id);
  }

  if (role === "admin" && emp_id && emp_id !== "all") {
    sql += " AND emp_id = ?";
    params.push(emp_id);
  }

  if (month && month !== "all") {
    sql += " AND MONTH(created_at) = ?";
    params.push(month);
  }

  if (status && status !== "all") {
    sql += " AND status = ?";
    params.push(status);
  }

  sql += " ORDER BY created_at DESC";

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ message: "Report failed" });

    res.json(result);
  });
});
app.put("/api/leaves/mark-read/:id", (req, res) => {
  const id = req.params.id;

  db.query("UPDATE leaves SET employee_checked=1 WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Marked as read" });
  });
});

app.get("/api/dashboard/admin-counts", (req, res) => {
  const sql = `
    SELECT 
      SUM(status = 'pending') AS pending,
      SUM(status = 'approved') AS approved,
      SUM(status = 'rejected') AS rejected
    FROM leaves
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result[0]);
  });
});

app.post("/api/daily-status", (req, res) => {
  const { emp_id, project_name, subtask, assigned_by } = req.body;

  const sql = `
    INSERT INTO daily_status
    (emp_id, project_name, subtask, assigned_by, status_date, status_month, status_year)
    VALUES (?, ?, ?, ?, CURDATE(), MONTH(CURDATE()), YEAR(CURDATE()))
  `;

  db.query(sql, [emp_id, project_name, subtask, assigned_by], (err) => {
    if (err) {
      console.log("INSERT ERROR:", err);
      return res.status(500).json(err);
    }

    res.json({ message: "Status submitted successfully" });
  });
});
// 🟡 GET EMPLOYEE BY EMP_ID (FIX FOR YOU)
app.get("/employees/by-emp/:emp_id", (req, res) => {
  const emp_id = req.params.emp_id;

  const sql = "SELECT * FROM users WHERE emp_id = ?";

  db.query(sql, [emp_id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json(result[0]);
  });
});
// ================= ADMIN DAILY STATUS REPORT =================

app.get("/api/daily-status/report", verifyToken, (req, res) => {
  const { emp_id, month, status } = req.query;

  let sql = `
    SELECT 
      d.id,
      d.emp_id,
      u.name,
      u.department,
      d.project_name,
      d.subtask,
      d.assigned_by,
      d.status,
      d.status_date,
      d.status_month,
      d.status_year
    FROM daily_status d
    LEFT JOIN users u 
      ON d.emp_id = u.emp_id
    WHERE 1=1
  `;

  const params = [];

  if (emp_id && emp_id !== "all") {
    sql += " AND d.emp_id = ?";
    params.push(emp_id);
  }

  if (month && month !== "all") {
    sql += " AND d.status_month = ?";
    params.push(Number(month));
  }

  if (status && status !== "all") {
    sql += " AND d.status = ?";
    params.push(status);
  }

  sql += " ORDER BY d.status_date DESC";

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});
//  employe edit sttaus

app.put("/api/daily-status/update/:id", (req, res) => {
  const id = req.params.id;
  const { project_name, subtask, assigned_by } = req.body;

  const sql = `
    UPDATE daily_status
    SET project_name = ?, subtask = ?, assigned_by = ?
    WHERE id = ?
  `;

  db.query(sql, [project_name, subtask, assigned_by, id], (err) => {
    if (err) {
      console.log("UPDATE ERROR:", err);
      return res.status(500).json(err);
    }

    res.json({ message: "Status updated successfully" });
  });
});
app.put("/api/daily-status/approve/:id", (req, res) => {
  db.query(
    "UPDATE daily_status SET status='approved' WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Approved" });
    },
  );
});
app.put("/api/daily-status/reject/:id", (req, res) => {
  db.query(
    "UPDATE daily_status SET status='rejected' WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Rejected" });
    },
  );
});
// =================  REPORT =================

const PORT = 5000;

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
