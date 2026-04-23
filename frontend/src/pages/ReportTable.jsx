import React, { useEffect, useState } from "react";
import axios from "axios";

function ReportTable({ role }) {
  const user = JSON.parse(localStorage.getItem("user"));

  const [reports, setReports] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [empId, setEmpId] = useState("all");
  const [month, setMonth] = useState("all");
  const [status, setStatus] = useState("all");

  // ================= FETCH EMPLOYEES (ADMIN ONLY) =================

  const fetchEmployees = async () => {
    if (role === "admin") {
      try {
        const res = await axios.get("http://localhost:5000/employees-reports");
        setEmployees(res.data);
      } catch (err) {
        console.log(err);
      }
    }
  };

  // ================= FETCH REPORT =================

  const fetchReports = async () => {
    try {
      const empIdToSend = role === "employee" ? user.emp_id : empId;

      console.log("Sending emp_id:", empIdToSend);

      const res = await axios.get("http://localhost:5000/api/leaves/report", {
        params: {
          role: role,
          emp_id: empIdToSend,
          month: month,
          status: status,
        },
      });

      setReports(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchReports();
  }, [empId, month, status]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Reports</h2>

      {/* ================= DROPDOWNS ================= */}

      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 20,
        }}
      >
        {/* ADMIN ONLY — EMPLOYEE DROPDOWN */}

        {role === "admin" && (
          <select value={empId} onChange={(e) => setEmpId(e.target.value)}>
            <option value="all">All Employees</option>

            {employees.map((emp) => (
              <option key={emp.emp_id} value={emp.emp_id}>
                {emp.name} ({emp.emp_id})
              </option>
            ))}
          </select>
        )}

        {/* MONTH DROPDOWN */}

        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">All Months</option>

          <option value="1">January</option>
          <option value="2">February</option>
          <option value="3">March</option>
          <option value="4">April</option>
          <option value="5">May</option>
          <option value="6">June</option>
          <option value="7">July</option>
          <option value="8">August</option>
          <option value="9">September</option>
          <option value="10">October</option>
          <option value="11">November</option>
          <option value="12">December</option>
        </select>

        {/* STATUS DROPDOWN */}

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Status</option>

          <option value="pending">Pending</option>

          <option value="approved">Approved</option>

          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* ================= TABLE ================= */}

      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            <th>Emp ID</th>
            <th>Name</th>
            <th>Department</th>
            <th>Leave Type</th>
            <th>Applied Time</th>
            <th>Reason</th>
            <th>Date</th>
            <th>Status</th>
            <th>Accepted Time</th>
            <th>Rejected Reason</th>
          </tr>
        </thead>

        <tbody>
          {reports.length === 0 ? (
            <tr>
              <td colSpan="10">No records found</td>
            </tr>
          ) : (
            reports.map((r) => (
              <tr key={r.id}>
                <td>{r.emp_id}</td>

                <td>{r.name}</td>

                <td>{r.department}</td>

                <td>{r.leave_type}</td>

                <td>
                  {r.created_at ? new Date(r.created_at).toLocaleString() : "-"}
                </td>

                <td>{r.reason_text || r.reason_type}</td>

                <td>{r.date ? new Date(r.date).toLocaleDateString() : "-"}</td>

                <td>{r.status}</td>

                <td>
                  {r.status === "approved"
                    ? new Date(r.created_at).toLocaleString()
                    : "-"}
                </td>

                <td>{r.reject_reason || "-"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ReportTable;
