const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.query("SELECT emp_id, name, role FROM users", (err, result) => {
  if (err) {
    console.error("❌ DB Error:", err);
  } else {
    console.log("👥 CURRENT USERS:");
    console.table(result);
  }
  db.end();
});
