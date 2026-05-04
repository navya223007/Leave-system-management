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
        const res = await axios.get(
          "http://192.168.29.111:5000/employees-reports",
        );
        setEmployees(res.data);
      }
    };
    fetchEmployees();
  }, [role]);

  // ================= FETCH REPORTS =================
  useEffect(() => {
    const fetchReports = async () => {
      const empIdToSend = role === "employee" ? user.emp_id : empId;

      const res = await axios.get(
        "http://192.168.29.111:5000/api/leaves/report",
        {
          params: {
            role,
            emp_id: empIdToSend,
            month,
            status,
          },
        },
      );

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

  // ================= STATUS COLOR =================
  const getStatusClass = (status) => {
    if (status === "approved") return "bg-success text-white";
    if (status === "rejected") return "bg-danger text-white";
    return "bg-warning text-dark";
  };

  return (
    <div className="container-fluid py-3 px-2 px-md-3">
      {/* TITLE */}
      <h3 className="mb-3 fw-bold text-center text-md-start">Reports</h3>

      {/* ================= FILTERS ================= */}
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-2">
            {role === "admin" && (
              <div className="col-12 col-sm-6 col-lg-4">
                <label className="form-label mb-1">Employee</label>
                <select
                  className="form-select form-select-sm"
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                >
                  <option value="all">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp.emp_id} value={emp.emp_id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="col-12 col-sm-6 col-lg-4">
              <label className="form-label mb-1">Month</label>
              <select
                className="form-select form-select-sm"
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

            <div className="col-12 col-sm-12 col-lg-4">
              <label className="form-label mb-1">Status</label>
              <select
                className="form-select form-select-sm"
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

      {/* ================= TABLE ================= */}
      <div className="table-responsive">
        <table className="table table-bordered table-hover text-center mb-0">
          <thead className="table-dark">
            <tr>
              <th className="d-none d-sm-table-cell">Emp ID</th>
              <th>Name</th>
              <th className="d-none d-md-table-cell">Department</th>
              <th>Leave Type</th>
              <th className="d-none d-lg-table-cell">Applied Time</th>
              <th className="d-none d-xl-table-cell">Reason</th>
              <th>Date</th>
              <th>Status</th>
              <th className="d-none d-lg-table-cell">Accepted Time</th>
              <th className="d-none d-xl-table-cell">Reject Reason</th>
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
                  <td className="d-none d-sm-table-cell">{r.emp_id}</td>
                  <td>{r.name}</td>
                  <td className="d-none d-md-table-cell">{r.department}</td>
                  <td>{r.leave_type}</td>
                  <td className="d-none d-lg-table-cell">
                    {r.created_at
                      ? new Date(r.created_at).toLocaleString()
                      : "-"}
                  </td>
                  <td className="d-none d-xl-table-cell">
                    {r.reason_text || r.reason_type}
                  </td>
                  <td>
                    {r.date ? new Date(r.date).toLocaleDateString() : "-"}
                  </td>

                  <td>
                    <span
                      style={{
                        minWidth: "100px",
                        padding: "6px 10px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600",
                        textTransform: "capitalize",
                        display: "inline-block",
                        letterSpacing: "0.3px",
                        textAlign: "center",
                        border: "1px solid",
                        background:
                          r.status === "approved"
                            ? "#d1e7dd"
                            : r.status === "rejected"
                              ? "#f8d7da"
                              : "#fff3cd",
                        color:
                          r.status === "approved"
                            ? "#0f5132"
                            : r.status === "rejected"
                              ? "#842029"
                              : "#664d03",
                        borderColor:
                          r.status === "approved"
                            ? "#a3cfbb"
                            : r.status === "rejected"
                              ? "#f1aeb5"
                              : "#ffecb5",
                      }}
                    >
                      {r.status}
                    </span>
                  </td>

                  <td className="d-none d-lg-table-cell">
                    {r.status === "approved"
                      ? new Date(r.created_at).toLocaleString()
                      : "-"}
                  </td>

                  <td className="d-none d-xl-table-cell">
                    {r.reject_reason || "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* ================= PAGINATION ================= */}
      <div className="d-flex justify-content-center mt-3 px-2">
        <div
          className="d-flex align-items-center justify-content-center gap-2 bg-light border rounded p-2"
          style={{
            flexWrap: "wrap",
            maxWidth: "100%",
          }}
        >
          {/* Previous */}
          <button
            className="btn btn-outline-primary btn-sm"
            style={{
              minWidth: "90px",
            }}
            onClick={() => setCurrentPage((p) => p - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          {/* Page Info */}
          <span
            className="fw-bold px-2 text-center"
            style={{
              minWidth: "90px",
              display: "inline-block",
            }}
          >
            {currentPage} / {totalPages}
          </span>

          {/* Next */}
          <button
            className="btn btn-outline-primary btn-sm"
            style={{
              minWidth: "90px",
            }}
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportTable;
