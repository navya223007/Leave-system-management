import React, { useEffect, useState } from "react";
import axios from "axios";

function ReportTable({ role }) {
  const user = JSON.parse(localStorage.getItem("user"));

  const [reports, setReports] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [empId, setEmpId] = useState("all");
  const [month, setMonth] = useState("all");
  const [status, setStatus] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const reportsPerPage = 10;

  // ================= FETCH EMPLOYEES =================
  useEffect(() => {
    const fetchEmployees = async () => {
      if (role === "admin") {
        const res = await axios.get("http://localhost:5000/employees-reports");
        setEmployees(res.data);
      }
    };
    fetchEmployees();
  }, [role]);

  // ================= FETCH REPORTS =================
  useEffect(() => {
    const fetchReports = async () => {
      const empIdToSend = role === "employee" ? user.emp_id : empId;

      const res = await axios.get("http://localhost:5000/api/leaves/report", {
        params: {
          role,
          emp_id: empIdToSend,
          month,
          status,
        },
      });

      setReports(res.data);
      setCurrentPage(1);
    };

    fetchReports();
  }, [empId, month, status, role, user.emp_id]);

  // ================= PAGINATION =================
  const indexOfLast = currentPage * reportsPerPage;
  const indexOfFirst = indexOfLast - reportsPerPage;
  const currentReports = reports.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(reports.length / reportsPerPage);

  // ================= STATUS CLASS =================
  const getStatusClass = (status) => {
    if (status === "approved") return "bg-success text-white";
    if (status === "rejected") return "bg-danger text-white";
    return "bg-warning text-dark";
  };

  return (
    <div className="container-fluid py-3">
      {/* TITLE */}
      <h3 className="mb-4 fw-bold">Reports</h3>

      {/* FILTERS */}
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-3">
            {role === "admin" && (
              <div className="col-md-4">
                <label className="form-label">Employee</label>
                <select
                  className="form-select"
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                >
                  <option value="all">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp.emp_id} value={emp.emp_id}>
                      {emp.name} ({emp.emp_id})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="col-md-4">
              <label className="form-label">Month</label>
              <select
                className="form-select"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              >
                <option value="all">All Months</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(0, i).toLocaleString("default", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle text-center mb-0">
              <thead className="table-dark">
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
                  <th>Reject Reason</th>
                </tr>
              </thead>

              <tbody>
                {currentReports.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="py-4">
                      No records found
                    </td>
                  </tr>
                ) : (
                  currentReports.map((r) => (
                    <tr key={r.id}>
                      <td>{r.emp_id}</td>
                      <td>{r.name}</td>
                      <td>{r.department}</td>
                      <td>{r.leave_type}</td>

                      <td>
                        {r.created_at
                          ? new Date(r.created_at).toLocaleString()
                          : "-"}
                      </td>

                      <td>{r.reason_text || r.reason_type}</td>

                      <td>
                        {r.date ? new Date(r.date).toLocaleDateString() : "-"}
                      </td>

                      {/* STATUS FIXED CELL */}
                      <td>
                        <span
                          className={`badge px-3 py-2 rounded-pill ${getStatusClass(
                            r.status,
                          )}`}
                          style={{ minWidth: "100px" }}
                        >
                          {r.status}
                        </span>
                      </td>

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
        </div>
      </div>

      {/* PAGINATION */}
      <div className="d-flex justify-content-center align-items-center gap-3 mt-3">
        <button
          className="btn btn-outline-primary"
          onClick={() => setCurrentPage((p) => p - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>

        <span className="fw-bold">
          Page {currentPage} of {totalPages}
        </span>

        <button
          className="btn btn-outline-primary"
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default ReportTable;
