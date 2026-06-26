require("dotenv").config();
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs"); // ADD THIS
const cookieParser = require("cookie-parser");

const multer = require("multer");
const archiver = require("archiver");
const ExcelJS = require("exceljs");

const app = express();
const SECRET_KEY = process.env.JWT_SECRET || "your_jwt_secret";

// ================= MIDDLEWARE =================
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());

// 🔥 GLOBAL LOGGER
app.use((req, res, next) => {
  console.log("📡 REQUEST:", req.method, req.url);
  next();
});

// ================= DB CONNECTION =================
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.log("❌ DB Connection Error:", err);
    return;
  }
  console.log("✅ MySQL Connected");
});

// ================= TOKEN VERIFICATION =================
const verifyToken = (req, res, next) => {
  try {
    console.log("🍪 Cookies received:", req.cookies);
    const authHeader = req.headers.authorization;
    let token = req.cookies?.token;

    if (!token && authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Access denied. Please login." });
    }

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
      if (err) {
        return res
          .status(403)
          .json({ message: "Session expired. Please login again." });
      }

      // 🔥 VERIFY AGAINST DATABASE (TOTAL TAKEN DATABASE)
      db.query(
        "SELECT id, emp_id, name, role, department FROM users WHERE id = ?",
        [decoded.id],
        (dbErr, results) => {
          if (dbErr || results.length === 0) {
            return res
              .status(403)
              .json({ message: "User not found or session invalid" });
          }

          req.user = results[0];
          next();
        },
      );
    });
  } catch (error) {
    res.status(500).json({ message: "Token verification failed" });
  }
};

// ================= AUTH APIs =================
app.post("/login", (req, res) => {
  console.log("🔑 Login Attempt:", req.body);
  const { emp_id, password } = req.body;

  if (!emp_id || !password) {
    return res
      .status(400)
      .json({ message: "Employee ID and Password are required" });
  }

  db.query(
    "SELECT * FROM users WHERE emp_id=?",
    [emp_id.trim()],
    (err, result) => {
      if (err) {
        console.log("❌ Login DB Error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (result.length === 0) {
        return res
          .status(401)
          .json({ message: "Invalid Employee ID or Password" });
      }

      const user = result[0];
      if (user.password.trim() !== password.trim()) {
        return res
          .status(401)
          .json({ message: "Invalid Employee ID or Password" });
      }

      const token = jwt.sign(
        {
          id: user.id,
          role: String(user.role).trim().toLowerCase(),
          emp_id: user.emp_id,
        },
        SECRET_KEY,
        { expiresIn: "1d" },
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/", // 👈 IMPORTANT ADD THIS
        maxAge: 24 * 60 * 60 * 1000,
      });
      res.json({
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          emp_id: user.emp_id,
          role: String(user.role).trim().toLowerCase(),
          department: user.department,
        },
      });
    },
  );
});

// 🔥 NEW AUTH VERIFICATION ROUTE
app.get("/api/auth/verify", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// 🔥 NEW LOGOUT ROUTE
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

app.get("/profile", verifyToken, (req, res) => {
  res.json({ message: "Protected data", user: req.user });
});
// ================= EMPLOYEE APIs =================

const designationPrefixMap = {
  TE: "SES-TE",
  SE: "SES-SE",
  HR: "SES-HR",
  TESE: "SES-TST", // Match frontend value "TESE" to backend prefix
  HE: "SES-HE", // Added support for Hardware Engineers
};

// --- CREATE EMPLOYEE ---
app.post("/create-employees", verifyToken, (req, res) => {
  console.log("📝 Create Employee Body:", req.body);
  const userRole = (req.user.role || "").toString().trim().toLowerCase();

  if (userRole !== "admin") {
    return res.status(403).json({
      message: `Access denied. Admin only. Your role: ${userRole}`,
    });
  }

  const d = req.body;

  // VALIDATIONS
  if (!d.name || !d.email || !d.password) {
    return res
      .status(400)
      .json({ message: "Name, Email and Password are required" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(d.email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  if (
    d.role === "employee" &&
    (!d.department || !d.subDepartment || !d.employeeType)
  ) {
    return res.status(400).json({
      message:
        "Department, Sub Department and Employee Type are required for employees",
    });
  }

  const prefix = designationPrefixMap[d.designation];
  if (!prefix) {
    return res.status(400).json({ message: "Invalid designation selected" });
  }

  // GENERATE NEW ID
  const getLastIdSql = `SELECT emp_id FROM users WHERE emp_id LIKE '${prefix}%' ORDER BY emp_id DESC LIMIT 1`;

  db.query(getLastIdSql, (err, result) => {
    if (err) return res.status(500).json(err);

    let nextEmpId = `${prefix}001`;
    if (result.length > 0) {
      const lastEmpId = result[0].emp_id;
      const lastNumber = parseInt(lastEmpId.replace(prefix, ""));
      const nextNumber = lastNumber + 1;
      nextEmpId = `${prefix}${String(nextNumber).padStart(3, "0")}`;
    }

    const insertSql = `
      INSERT INTO users (emp_id, designation, name, email, password, role, department, employeeType, subDepartment)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      insertSql,
      [
        nextEmpId,
        d.designation,
        d.name.trim(),
        d.email.trim(),
        d.password,
        d.role || "employee",
        d.department || null,
        d.employeeType || null,
        d.subDepartment || null,
      ],
      (err) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ message: "Email already exists" });
          }
          return res.status(500).json(err);
        }
        res.status(201).json({
          message: "Employee created successfully",
          emp_id: nextEmpId,
        });
      },
    );
  });
});

// --- UPDATE EMPLOYEE ---
app.put("/employees/:id", verifyToken, (req, res) => {
  const d = req.body;
  const employeeId = req.params.id;

  // First fetch existing employee record to compare designations
  db.query(
    "SELECT designation, emp_id FROM users WHERE id = ?",
    [employeeId],
    (err, currentRecord) => {
      if (err) return res.status(500).json(err);
      if (currentRecord.length === 0)
        return res.status(404).json({ message: "Employee not found" });

      const existingEmployee = currentRecord[0];
      const prefix = designationPrefixMap[d.designation];

      if (!prefix) {
        return res
          .status(400)
          .json({ message: "Invalid designation selected" });
      }

      // Execution helper to carry out the update statement execution
      const executeUpdate = (finalEmpId) => {
        const sql = `
        UPDATE users 
        SET emp_id=?, designation=?, name=?, email=?, role=?, department=?, subDepartment=?, employeeType=?
        WHERE id=?
      `;
        db.query(
          sql,
          [
            finalEmpId,
            d.designation,
            d.name,
            d.email,
            d.role,
            d.department,
            d.subDepartment,
            d.employeeType,
            employeeId,
          ],
          (err) => {
            if (err) return res.status(500).json(err);
            res.json({
              message: "Employee updated successfully",
              emp_id: finalEmpId,
            });
          },
        );
      };

      // ONLY generate a new ID if the designation has explicitly changed
      if (existingEmployee.designation !== d.designation) {
        const getLastIdSql = `SELECT emp_id FROM users WHERE emp_id LIKE ? ORDER BY emp_id DESC LIMIT 1`;
        db.query(getLastIdSql, [`${prefix}%`], (err, result) => {
          if (err) return res.status(500).json(err);

          let nextEmpId = `${prefix}001`;
          if (result.length > 0) {
            const lastEmpId = result[0].emp_id;
            const lastNumber = parseInt(lastEmpId.replace(prefix, ""));
            const nextNumber = lastNumber + 1;
            nextEmpId = `${prefix}${String(nextNumber).padStart(3, "0")}`;
          }
          executeUpdate(nextEmpId);
        });
      } else {
        // Keep old employee configuration id if designation is unmodified
        executeUpdate(existingEmployee.emp_id);
      }
    },
  );
});

// --- GET ALL REPORTS ---
app.get("/employees-reports", verifyToken, (req, res) => {
  const sql = `SELECT id, emp_id, designation, name, email, password, role, department, subDepartment, employeeType FROM users ORDER BY emp_id ASC`;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// --- GET SINGLE EMPLOYEE ---
app.get("/employees/:id", verifyToken, (req, res) => {
  db.query("SELECT * FROM users WHERE id=?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.length === 0)
      return res.status(404).json({ message: "Employee not found" });
    res.json(result[0]);
  });
});

// --- DELETE EMPLOYEE ---
app.delete("/employees/:id", verifyToken, (req, res) => {
  db.query("DELETE FROM users WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Employee deleted successfully" });
  });
});

// ================= CHANGE PASSWORD =================

app.put("/api/change-password", verifyToken, (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  // Validation
  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      message: "New Password and Confirm Password do not match",
    });
  }

  // Get logged-in user
  db.query(
    "SELECT id, password FROM users WHERE id = ?",
    [req.user.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
        });
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const user = result[0];

      // Verify current password
      if (user.password.trim() !== currentPassword.trim()) {
        return res.status(400).json({
          message: "Current password is incorrect",
        });
      }

      // Update password
      db.query(
        "UPDATE users SET password = ? WHERE id = ?",
        [newPassword.trim(), req.user.id],
        (updateErr) => {
          if (updateErr) {
            return res.status(500).json({
              message: "Failed to update password",
            });
          }

          res.json({
            message: "Password changed successfully",
          });
        },
      );
    },
  );
});

const nodemailer = require("nodemailer");
const cron = require("node-cron");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// ================= FUTURE LEAVE REMINDER =================
cron.schedule("0 7 * * *", () => {
  console.log("Running Leave Reminder Cron");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dateStr = tomorrow.toISOString().split("T")[0];

  db.query(
    "SELECT * FROM leaves WHERE date=? AND status='pending' AND reminder_morning=0",
    [dateStr],
    async (err, rows) => {
      if (err) {
        console.log(err);
        return;
      }

      for (const leave of rows) {
        try {
          await transporter.sendMail({
            from: process.env.MAIL_USER,
            to: process.env.MAIL_USER,
            subject: "📢 Tomorrow Leave Alert",
            html: `
              <h2>📢 Tomorrow Leave Alert</h2>

              <p><b>Employee ID:</b> ${leave.emp_id}</p>
              <p><b>Name:</b> ${leave.name}</p>
              <p><b>Department:</b> ${leave.department}</p>
              <p><b>Leave Date:</b> ${leave.date}</p>
              <p><b>Reason:</b> ${leave.reason_type}</p>

              <p style="color:red;font-weight:bold;">
                Employee leave starts tomorrow.
              </p>
            `,
          });

          db.query("UPDATE leaves SET reminder_morning=1 WHERE id=?", [
            leave.id,
          ]);

          console.log("✅ Reminder Sent:", leave.emp_id);
        } catch (mailErr) {
          console.log(mailErr);
        }
      }
    },
  );
});
// ================= LEAVE APIs =================
app.post("/api/leaves/apply", verifyToken, (req, res) => {
  console.log(req.body);

  const d = req.body;

  const sql = `
    INSERT INTO leaves
    (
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
      is_emergency
    )
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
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
      d.is_emergency || 0,
    ],
    async (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json(err);
      }

      try {
        // Emergency Leave ki matrame immediate mail
        if (d.is_emergency == 1) {
          await transporter.sendMail({
            from: process.env.MAIL_USER,
            to: process.env.MAIL_USER,
            subject: "🚨 Emergency Leave Request",
            html: `
              <div style="padding:20px;font-family:Arial,sans-serif;">

                <h2 style="color:red;">
                  🚨 Emergency Leave Request
                </h2>

                <p><b>Employee ID:</b> ${d.emp_id}</p>
                <p><b>Name:</b> ${d.name}</p>
                <p><b>Department:</b> ${d.department}</p>

                <p><b>Leave Date:</b> ${d.date}</p>

                <p><b>Leave Type:</b> ${d.leave_type}</p>

                <p><b>Reason Type:</b> ${d.reason_type}</p>

                <p><b>Description:</b> ${d.reason_text || "-"}</p>

                <hr>

                <p style="color:red;font-weight:bold;">
                  Immediate Approval Required
                </p>

              </div>
            `,
          });

          console.log("✅ Emergency Leave Mail Sent");
        }

        // Future Leave ayithe immediate mail ravadu
      } catch (mailErr) {
        console.log("❌ Mail Error:", mailErr);
      }

      res.json({
        message: "Leave applied successfully",
        id: result.insertId,
      });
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
      res.json({ message: "Leave updated successfully" });
    },
  );
});

app.get("/api/leaves/employee/:emp_id", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM leaves WHERE emp_id=? AND (employee_checked IS NULL OR employee_checked=0) ORDER BY id DESC",
    [req.params.emp_id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    },
  );
});

app.get("/api/leaves/pending", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM leaves WHERE status='pending' ORDER BY id DESC",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    },
  );
});

// app.put("/api/leaves/approve/:id", verifyToken, (req, res) => {
//   db.query(
//     "UPDATE leaves SET status='approved', action_time=NOW() WHERE id=?",
//     [req.params.id],
//     (err) => {
//       if (err) return res.status(500).json(err);
//       res.json({ message: "Leave approved" });
//     },
//   );
// });

// app.put("/api/leaves/reject/:id", verifyToken, (req, res) => {
//   db.query(
//     "UPDATE leaves SET status='rejected', reject_reason=?, action_time=NOW() WHERE id=?",
//     [req.body.reason, req.params.id],
//     (err) => {
//       if (err) return res.status(500).json(err);
//       res.json({ message: "Leave rejected" });
//     },
//   );
// });

// navya
// ================= APPROVE LEAVE =================
app.put("/api/leaves/approve/:id", verifyToken, (req, res) => {
  db.query("SELECT * FROM leaves WHERE id=?", [req.params.id], (err, rows) => {
    if (err) return res.status(500).json(err);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Leave not found",
      });
    }

    const leave = rows[0];

    db.query(
      "UPDATE leaves SET status='approved', action_time=NOW() WHERE id=?",
      [req.params.id],
      async (err) => {
        if (err) return res.status(500).json(err);

        try {
          db.query(
            "SELECT email FROM users WHERE emp_id=?",
            [leave.emp_id],
            async (e, users) => {
              if (!e && users.length > 0) {
                await transporter.sendMail({
                  from: process.env.MAIL_USER,
                  to: users[0].email,
                  subject: "✅ Leave Approved",
                  html: `
                      <div style="padding:20px;font-family:Arial,sans-serif;">
                        <h2 style="color:green;">
                          ✅ Leave Approved
                        </h2>

                        <p><b>Employee ID:</b> ${leave.emp_id}</p>
                        <p><b>Name:</b> ${leave.name}</p>
                        <p><b>Department:</b> ${leave.department}</p>
                        <p><b>Date:</b> ${leave.date || "-"}</p>
                        <p><b>Leave Type:</b> ${leave.leave_type}</p>
                        <p><b>Reason Type:</b> ${leave.reason_type}</p>
                        <p><b>Description:</b> ${leave.reason_text || "-"}</p>

                        <hr>

                        <p style="color:green;font-weight:bold;font-size:16px;">
                          Your leave request has been approved successfully.
                        </p>
                      </div>
                    `,
                });

                console.log("✅ Leave Approval Mail Sent To:", users[0].email);
              }
            },
          );
        } catch (mailErr) {
          console.log("❌ Approval Mail Error:", mailErr);
        }

        res.json({
          message: "Leave approved successfully",
        });
      },
    );
  });
});

// ================= REJECT LEAVE =================
app.put("/api/leaves/reject/:id", verifyToken, (req, res) => {
  const reason = req.body.reason || "No reason provided";

  db.query("SELECT * FROM leaves WHERE id=?", [req.params.id], (err, rows) => {
    if (err) return res.status(500).json(err);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Leave not found",
      });
    }

    const leave = rows[0];

    db.query(
      "UPDATE leaves SET status='rejected', reject_reason=?, action_time=NOW() WHERE id=?",
      [reason, req.params.id],
      async (err) => {
        if (err) return res.status(500).json(err);

        try {
          db.query(
            "SELECT email FROM users WHERE emp_id=?",
            [leave.emp_id],
            async (e, users) => {
              if (!e && users.length > 0) {
                await transporter.sendMail({
                  from: process.env.MAIL_USER,
                  to: users[0].email,
                  subject: "❌ Leave Rejected",
                  html: `
                      <div style="padding:20px;font-family:Arial,sans-serif;">
                        <h2 style="color:red;">
                          ❌ Leave Rejected
                        </h2>

                        <p><b>Employee ID:</b> ${leave.emp_id}</p>
                        <p><b>Name:</b> ${leave.name}</p>
                        <p><b>Department:</b> ${leave.department}</p>
                        <p><b>Date:</b> ${leave.date || "-"}</p>
                        <p><b>Leave Type:</b> ${leave.leave_type}</p>
                        <p><b>Reason Type:</b> ${leave.reason_type}</p>
                        <p><b>Description:</b> ${leave.reason_text || "-"}</p>

                        <hr>

                        <p>
                          <b>Reject Reason:</b>
                          <span style="color:red;font-weight:bold;">
                            ${reason}
                          </span>
                        </p>

                        <p style="color:red;font-weight:bold;font-size:16px;">
                          Your leave request has been rejected.
                        </p>
                      </div>
                    `,
                });

                console.log("✅ Leave Rejection Mail Sent To:", users[0].email);
              }
            },
          );
        } catch (mailErr) {
          console.log("❌ Rejection Mail Error:", mailErr);
        }

        res.json({
          message: "Leave rejected successfully",
        });
      },
    );
  });
});
// navya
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
  let sql = "SELECT * FROM leaves WHERE 1=1";
  const params = [];

  if (role === "employee" || (role === "admin" && emp_id && emp_id !== "all")) {
    sql += " AND emp_id = ?";
    params.push(emp_id);
  }

  // Uses created_at timestamp to accurately capture standard calendar months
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
    if (err) return res.status(500).json(err);

    const data = result.map((r) => ({
      ...r,
      // Normalize empty strings to explicit nulls so your frontend filters act reliably
      reason_text:
        r.reason_type === "other" && r.reason_text
          ? r.reason_text.trim()
          : null,
      date:
        r.leave_type === "half" ||
        (r.leave_type === "full" && r.sub_type === "single")
          ? r.date
          : null,

      selected_dates: (() => {
        if (r.leave_type === "full" && r.sub_type === "multi") {
          try {
            return typeof r.selected_dates === "string"
              ? JSON.parse(r.selected_dates)
              : r.selected_dates || [];
          } catch {
            return [];
          }
        }
        return []; // Clean fallback for non-multiple rows
      })(),
    }));

    res.json(data);
  });
});
app.get("/api/dashboard/admin-counts", verifyToken, (req, res) => {
  db.query(
    "SELECT SUM(status='pending') AS pending, SUM(status='approved') AS approved, SUM(status='rejected') AS rejected FROM leaves",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result[0] || { pending: 0, approved: 0, rejected: 0 });
    },
  );
});

// ================= DAILY STATUS APIs =================
// ================= DAILY STATUS APIs =================

// CREATE DAILY STATUS
// app.post("/api/daily-status", verifyToken, (req, res) => {
//   const d = req.body;

//   const statusDate = d.status_date;

//   db.query(
//     `INSERT INTO daily_status
//     (
//       emp_id,
//       project_name,
//       subtask,
//       assigned_by,
//       status_date,
//       status_month,
//       status_year
//     )
//     VALUES
//     (
//       ?, ?, ?, ?,
//       ?,
//       MONTH(?),
//       YEAR(?)
//     )`,
//     [
//       d.emp_id,
//       d.project_name,
//       d.subtask,
//       d.assigned_by,
//       statusDate,
//       statusDate,
//       statusDate,
//     ],
//     (err) => {
//       if (err) return res.status(500).json(err);

//       res.json({
//         message: "Daily status submitted",
//       });
//     },
//   );
// });

app.post("/api/daily-status", verifyToken, (req, res) => {
  const d = req.body;

  const sql = `
    INSERT INTO daily_status
    (emp_id, project_name, subtask, assigned_by, status_date, status_month, status_year)
    VALUES (?, ?, ?, ?, ?, MONTH(?), YEAR(?))
  `;

  db.query(
    sql,
    [
      d.emp_id,
      d.project_name,
      d.subtask,
      d.assigned_by,
      d.status_date,
      d.status_date,
      d.status_date,
    ],
    (err) => {
      if (err) {
        // ✅ THIS IS YOUR MAIN LOGIC
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({
            message: "Already submitted for today",
          });
        }

        return res.status(500).json(err);
      }

      res.json({ message: "Daily status submitted" });
    },
  );
});

// REPORT
app.get("/api/daily-status/report", verifyToken, (req, res) => {
  const { emp_id, month, status } = req.query;

  let sql =
    "SELECT d.*, u.name, u.department FROM daily_status d LEFT JOIN users u ON d.emp_id=u.emp_id WHERE 1=1";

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

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
});

// UPDATE DAILY STATUS
app.put("/api/daily-status/update/:id", verifyToken, (req, res) => {
  const { project_name, subtask, assigned_by, status_date } = req.body;

  const sql = `
    UPDATE daily_status
    SET project_name = ?,
        subtask = ?,
        assigned_by = ?,
        status_date = ?,
        status_month = MONTH(?),
        status_year = YEAR(?)
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      project_name,
      subtask,
      assigned_by,
      status_date,
      status_date,
      status_date,
      req.params.id,
    ],
    (err, result) => {
      if (err) {
        // 🔥 HANDLE DUPLICATE ERROR PROPERLY
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({
            message: "Already a record exists for this date. Cannot update.",
          });
        }

        return res.status(500).json({
          message: "Update failed",
        });
      }

      return res.json({
        message: "Updated successfully",
      });
    },
  );
});

app.put("/api/daily-status/approve/:id", verifyToken, (req, res) => {
  console.log("BODY:", req.body);
  console.log("ID:", req.params.id);

  const { admin_comment } = req.body;

  db.query(
    "UPDATE daily_status SET status='approved', admin_comment=? WHERE id=?",
    [admin_comment, req.params.id],
    (err, result) => {
      if (err) {
        console.log("DB ERROR:", err);
        return res.status(500).json(err);
      }

      console.log("RESULT:", result);

      res.json({
        message: "Approved Successfully",
      });
    },
  );
});
app.put("/api/daily-status/reject/:id", verifyToken, (req, res) => {
  const { admin_comment } = req.body;

  db.query(
    "UPDATE daily_status SET status='rejected', admin_comment=? WHERE id=?",
    [admin_comment, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);

      res.json({
        message: "Rejected Successfully",
      });
    },
  );
});

// ======================================================
// CREATE UPLOAD FOLDERS
// ======================================================

const folders = ["uploads", "uploads/aadhaar", "uploads/pan", "uploads/bank"];

for (const folder of folders) {
  fs.mkdirSync(folder, { recursive: true });
}

// ======================================================
// MULTER STORAGE
// ======================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "aadhaar_file") {
      cb(null, "uploads/aadhaar");
    } else if (file.fieldname === "pan_file") {
      cb(null, "uploads/pan");
    } else {
      cb(null, "uploads/bank");
    }
  },

  filename: (req, file, cb) => {
    const safeFileName =
      Date.now() + "-" + file.originalname.replace(/\s/g, "_");

    cb(null, safeFileName);
  },
});

// ======================================================
// FILE FILTER
// ======================================================

const upload = multer({
  storage,

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      // PDF
      "application/pdf",

      // Images
      "image/png",
      "image/jpg",
      "image/jpeg",

      // ZIP
      "application/zip",
      "application/x-zip-compressed",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, Images, and ZIP files allowed"), false);
    }
  },

  // 20MB LIMIT
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

// ======================================================
// STATIC FILES
// ======================================================

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ======================================================
// DATE FORMAT FUNCTIONS
// ======================================================

const formatDate = (dateStr) => {
  if (!dateStr) return null;

  // if already YYYY-MM-DD
  if (dateStr.includes("-")) {
    return dateStr;
  }

  // convert DD/MM/YYYY -> YYYY-MM-DD
  const [dd, mm, yyyy] = dateStr.split("/");

  return `${yyyy}-${mm}-${dd}`;
};

const toMySQLDate = (date) => {
  if (!date) return null;

  return date.toISOString().split("T")[0];
};

// ======================================================
// AUTO FETCH EMPLOYEE DETAILS
// ======================================================

app.get("/api/employee-basic/:emp_id", (req, res) => {
  const sql = `
    SELECT
      emp_id,
      name,
      department,
      subDepartment,
      employeeType
    FROM users
    WHERE emp_id=?
  `;

  db.query(sql, [req.params.emp_id], (err, result) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        message: "Database Error",
      });
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    res.json(result[0]);
  });
});
// ======================================================
// SAVE EMPLOYEE PERSONAL DETAILS
// ======================================================
app.post(
  "/api/personal-details",
  upload.fields([
    { name: "aadhaar_file", maxCount: 1 },
    { name: "pan_file", maxCount: 1 },
    { name: "bank_file", maxCount: 1 },
  ]),
  (req, res) => {
    try {
      const d = req.body;

      console.log("BODY DATA:", d);
      console.log("FILES:", req.files);

      // FORMAT DATES
      const formattedDOB = formatDate(d.date_of_birth);
      const formattedDOJ = formatDate(d.date_of_joining);

      if (!formattedDOJ) {
        return res.status(400).json({
          message: "Invalid Date of Joining",
        });
      }

      const joiningDate = new Date(formattedDOJ);
      const today = new Date();

      if (isNaN(joiningDate.getTime())) {
        return res.status(400).json({
          message: "Invalid Joining Date format after conversion",
        });
      }

      // APPRAISAL LOGIC
      let lastAppraisal = new Date(joiningDate);

      while (lastAppraisal <= today) {
        lastAppraisal.setFullYear(lastAppraisal.getFullYear() + 1);
      }

      const nextAppraisal = new Date(lastAppraisal);
      lastAppraisal.setFullYear(lastAppraisal.getFullYear() - 1);

      // FINAL MYSQL SAFE DATES
      const lastAppraisalDate = toMySQLDate(lastAppraisal);
      const nextAppraisalDate = toMySQLDate(nextAppraisal);

      const sql = `
        INSERT INTO employee_personal_details (
          emp_id,
          emp_name,
          aadhaar_number,
          pan_number,
          date_of_birth,
          date_of_joining,
          bank_account_number,
          ifsc_code,
          aadhaar_file,
          pan_file,
          bank_file,
          last_appraisal_date,
          next_appraisal_date
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          d.emp_id,
          d.emp_name,
          d.aadhaar_number || null,
          d.pan_number || null,
          formattedDOB,
          formattedDOJ,
          d.bank_account_number || null,
          d.ifsc_code || null,
          req.files?.aadhaar_file?.[0]?.filename || null,
          req.files?.pan_file?.[0]?.filename || null,
          req.files?.bank_file?.[0]?.filename || null,
          lastAppraisalDate,
          nextAppraisalDate,
        ],
        (err, result) => {
          if (err) {
            console.log("FULL DB ERROR:", err.sqlMessage);
            console.log("SQL STATE:", err.sqlState);
            console.log("CODE:", err.code);

            return res.status(500).json({
              message: err.sqlMessage,
              code: err.code,
            });
          }

          return res.status(201).json({
            message: "Personal Details Saved Successfully",
            id: result.insertId,
          });
        },
      );
    } catch (error) {
      console.log("SERVER ERROR:", error);

      return res.status(500).json({
        message: "Server Error",
        error: error.message,
      });
    }
  },
);

// ======================================================
// GET ALL EMPLOYEE PERSONAL DETAILS
// ======================================================

app.get(
  "/api/personal-details",

  (req, res) => {
    const sql = `

        SELECT *

        FROM employee_personal_details

        ORDER BY created_at DESC
        `;

    db.query(sql, (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);
    });
  },
);

// ======================================================
// GET SINGLE EMPLOYEE DETAILS
// ======================================================

app.get(
  "/api/personal-details/:emp_id",

  (req, res) => {
    const sql = `

        SELECT *

        FROM employee_personal_details

        WHERE emp_id=?
        `;

    db.query(
      sql,

      [req.params.emp_id],

      (err, result) => {
        if (err) {
          return res.status(500).json(err);
        }

        if (result.length === 0) {
          return res.status(404).json({
            message: "Employee not found",
          });
        }

        res.json(result[0]);
      },
    );
  },
);

// ======================================================
// UPDATE PERSONAL DETAILS
// ======================================================
app.put(
  "/api/personal-details/:emp_id",
  upload.fields([
    { name: "aadhaar_file", maxCount: 1 },
    { name: "pan_file", maxCount: 1 },
    { name: "bank_file", maxCount: 1 },
  ]),
  (req, res) => {
    const d = req.body;

    const getOldSql = "SELECT * FROM employee_personal_details WHERE emp_id=?";

    db.query(getOldSql, [req.params.emp_id], (err, result) => {
      if (err) return res.status(500).json(err);

      if (result.length === 0) {
        return res.status(404).json({ message: "Employee not found" });
      }

      const old = result[0];

      // ✅ SAFE FILE HANDLING
      const aadhaarFile =
        req.files?.aadhaar_file?.[0]?.filename || old?.aadhaar_file || null;

      const panFile =
        req.files?.pan_file?.[0]?.filename || old?.pan_file || null;

      const bankFile =
        req.files?.bank_file?.[0]?.filename || old?.bank_file || null;

      // ✅ FIX DATE FORMAT ISSUE (IMPORTANT)
      const convertDate = (dateStr) => {
        if (!dateStr) return null;

        // already yyyy-mm-dd
        if (dateStr.includes("-")) {
          return dateStr;
        }

        const [dd, mm, yyyy] = dateStr.split("/");

        return `${yyyy}-${mm}-${dd}`;
      };

      const joiningDate = new Date(convertDate(d.date_of_joining));

      if (isNaN(joiningDate.getTime())) {
        return res.status(400).json({
          message: "Invalid Date of Joining",
        });
      }

      const today = new Date();

      let lastAppraisal = new Date(joiningDate);

      while (lastAppraisal <= today) {
        lastAppraisal.setFullYear(lastAppraisal.getFullYear() + 1);
      }

      const nextAppraisal = new Date(lastAppraisal);
      lastAppraisal.setFullYear(lastAppraisal.getFullYear() - 1);

      const sql = `
        UPDATE employee_personal_details
        SET
          emp_name=?,
          aadhaar_number=?,
          pan_number=?,
          date_of_birth=?,
          date_of_joining=?,
          bank_account_number=?,
          ifsc_code=?,
          aadhaar_file=?,
          pan_file=?,
          bank_file=?,
          last_appraisal_date=?,
          next_appraisal_date=?
        WHERE emp_id=?
      `;

      db.query(
        sql,
        [
          d.emp_name,
          d.aadhaar_number || null,
          d.pan_number || null,
          convertDate(d.date_of_birth),
          convertDate(d.date_of_joining),
          d.bank_account_number || null,
          d.ifsc_code || null,
          aadhaarFile,
          panFile,
          bankFile,
          lastAppraisal,
          nextAppraisal,
          req.params.emp_id,
        ],
        (err2) => {
          if (err2) {
            console.log("SQL ERROR:", err2.sqlMessage);
            return res.status(500).json({
              message: err2.sqlMessage,
            });
          }

          return res.json({
            message: "Updated Successfully",
          });
        },
      );
    });
  },
);
// ======================================================
// DELETE EMPLOYEE PERSONAL DETAILS
// ======================================================

app.delete(
  "/api/personal-details/:emp_id",

  (req, res) => {
    const sql = `

        DELETE FROM employee_personal_details

        WHERE emp_id=?
        `;

    db.query(
      sql,

      [req.params.emp_id],

      (err) => {
        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          message: "Employee Deleted Successfully",
        });
      },
    );
  },
);

// ======================================================
// DOWNLOAD SINGLE FILE
// ======================================================

app.get("/api/download-file/:type/:filename", (req, res) => {
  const { type, filename } = req.params;

  let folder = "";

  if (type === "aadhaar") {
    folder = "uploads/aadhaar";
  }

  if (type === "pan") {
    folder = "uploads/pan";
  }

  if (type === "bank") {
    folder = "uploads/bank";
  }

  const filePath = path.join(__dirname, folder, filename);

  res.download(filePath, filename, (err) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        message: "File download failed",
      });
    }
  });
});

// ======================================================
// DOWNLOAD FULL EMPLOYEE ZIP
// ======================================================

app.get("/api/download-employee/:emp_id", (req, res) => {
  const sql = `
    SELECT *
    FROM employee_personal_details
    WHERE emp_id=?
  `;

  db.query(sql, [req.params.emp_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    const emp = result[0];

    // ZIP FILE NAME
    const zipName = `${emp.emp_id}.zip`;

    // IMPORTANT
    res.attachment(zipName);

    // CREATE ZIP
    const archive = archiver("zip", {
      zlib: { level: 9 },
    });

    // ERROR HANDLE
    archive.on("error", (err) => {
      throw err;
    });

    // SEND ZIP TO RESPONSE
    archive.pipe(res);

    // ================= TEXT FILE =================

    const details = `
EMPLOYEE DETAILS

Employee ID : ${emp.emp_id}
Employee Name : ${emp.emp_name}

DOB : ${emp.date_of_birth}
DOJ : ${emp.date_of_joining}

AADHAAR : ${emp.aadhaar_number}
PAN : ${emp.pan_number}

BANK : ${emp.bank_account_number}
IFSC : ${emp.ifsc_code}

LAST APPRAISAL : ${emp.last_appraisal_date}
NEXT APPRAISAL : ${emp.next_appraisal_date}
`;

    archive.append(details, {
      name: "employee-details.txt",
    });

    // ================= AADHAAR =================

    if (emp.aadhaar_file) {
      const aadhaarPath = path.join(
        __dirname,
        "uploads",
        "aadhaar",
        emp.aadhaar_file,
      );

      if (fs.existsSync(aadhaarPath)) {
        archive.file(aadhaarPath, {
          name: emp.aadhaar_file,
        });
      }
    }

    // ================= PAN =================

    if (emp.pan_file) {
      const panPath = path.join(__dirname, "uploads", "pan", emp.pan_file);

      if (fs.existsSync(panPath)) {
        archive.file(panPath, {
          name: emp.pan_file,
        });
      }
    }

    // ================= BANK =================

    if (emp.bank_file) {
      const bankPath = path.join(__dirname, "uploads", "bank", emp.bank_file);

      if (fs.existsSync(bankPath)) {
        archive.file(bankPath, {
          name: emp.bank_file,
        });
      }
    }

    // FINALIZE ZIP
    archive.finalize();
  });
});
// ======================================================
// DOWNLOAD ALL EMPLOYEE
// ======================================================

app.get("/api/download-all-personal-files", (req, res) => {
  const sql = `
    SELECT *
    FROM employee_personal_details
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }

    // ZIP NAME
    res.attachment("all-employees-files.zip");

    // CREATE ZIP
    const archive = archiver("zip", {
      zlib: { level: 9 },
    });

    // ERROR
    archive.on("error", (err) => {
      throw err;
    });

    // SEND ZIP
    archive.pipe(res);

    // LOOP ALL EMPLOYEES
    results.forEach((emp) => {
      // FOLDER NAME
      const folderName = `${emp.emp_id}`;

      // ================= TEXT FILE =================

      const details = `
EMPLOYEE DETAILS

Employee ID : ${emp.emp_id}
Employee Name : ${emp.emp_name}

DOB : ${emp.date_of_birth}
DOJ : ${emp.date_of_joining}

AADHAAR : ${emp.aadhaar_number}
PAN : ${emp.pan_number}

BANK : ${emp.bank_account_number}
IFSC : ${emp.ifsc_code}

LAST APPRAISAL : ${emp.last_appraisal_date}
NEXT APPRAISAL : ${emp.next_appraisal_date}
`;

      archive.append(details, {
        name: `${folderName}/employee-details.txt`,
      });

      // ================= AADHAAR FILE =================

      if (emp.aadhaar_file) {
        const aadhaarPath = path.join(
          __dirname,
          "uploads",
          "aadhaar",
          emp.aadhaar_file,
        );

        if (fs.existsSync(aadhaarPath)) {
          archive.file(aadhaarPath, {
            name: `${folderName}/aadhaar-${emp.aadhaar_file}`,
          });
        }
      }

      // ================= PAN FILE =================

      if (emp.pan_file) {
        const panPath = path.join(__dirname, "uploads", "pan", emp.pan_file);

        if (fs.existsSync(panPath)) {
          archive.file(panPath, {
            name: `${folderName}/pan-${emp.pan_file}`,
          });
        }
      }

      // ================= BANK FILE =================

      if (emp.bank_file) {
        const bankPath = path.join(__dirname, "uploads", "bank", emp.bank_file);

        if (fs.existsSync(bankPath)) {
          archive.file(bankPath, {
            name: `${folderName}/bank-${emp.bank_file}`,
          });
        }
      }
    });

    // FINALIZE
    archive.finalize();
  });
});

// ======================================================
// EXPORT ALL PERSONAL DETAILS EXCEL
// ======================================================

app.get("/api/export-all-personal-details", async (req, res) => {
  try {
    const sql = `
      SELECT *
      FROM employee_personal_details
      ORDER BY created_at DESC
    `;

    db.query(sql, async (err, results) => {
      if (err) {
        console.log(err);

        return res.status(500).json({
          message: "Database Error",
        });
      }

      const workbook = new ExcelJS.Workbook();

      const worksheet = workbook.addWorksheet("Employee Personal Details");

      worksheet.columns = [
        {
          header: "Employee ID",
          key: "emp_id",
          width: 20,
        },
        {
          header: "Employee Name",
          key: "emp_name",
          width: 30,
        },
        {
          header: "Aadhaar Number",
          key: "aadhaar_number",
          width: 25,
        },
        {
          header: "PAN Number",
          key: "pan_number",
          width: 25,
        },
        {
          header: "DOB",
          key: "date_of_birth",
          width: 18,
        },
        {
          header: "DOJ",
          key: "date_of_joining",
          width: 18,
        },
        {
          header: "Bank Account",
          key: "bank_account_number",
          width: 25,
        },
        {
          header: "IFSC",
          key: "ifsc_code",
          width: 20,
        },
        {
          header: "Last Appraisal",
          key: "last_appraisal_date",
          width: 20,
        },
        {
          header: "Next Appraisal",
          key: "next_appraisal_date",
          width: 20,
        },
      ];

      results.forEach((emp) => {
        worksheet.addRow({
          emp_id: emp.emp_id,
          emp_name: emp.emp_name,
          aadhaar_number: emp.aadhaar_number,
          pan_number: emp.pan_number,
          date_of_birth: emp.date_of_birth,
          date_of_joining: emp.date_of_joining,
          bank_account_number: emp.bank_account_number,
          ifsc_code: emp.ifsc_code,
          last_appraisal_date: emp.last_appraisal_date,
          next_appraisal_date: emp.next_appraisal_date,
        });
      });

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );

      res.setHeader(
        "Content-Disposition",
        "attachment; filename=employee_personal_details.xlsx",
      );

      await workbook.xlsx.write(res);

      res.end();
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/// ================= FRONTEND BUILD =================

app.use(express.static(path.join(__dirname, "../frontend/build")));

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/build", "index.html"));
});

// 3️⃣ Global Error Handler
app.use((err, req, res, next) => {
  console.log("GLOBAL ERROR:", err);

  res.status(500).json({
    message: err.message || "Server Error",
  });
});

// ================= START SERVER =================

const PORT = process.env.PORT || 8000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// ================= NODE ERROR HANDLERS =================

process.on("uncaughtException", (err) => {
  console.log("UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (err) => {
  console.log("UNHANDLED REJECTION:", err);
});
