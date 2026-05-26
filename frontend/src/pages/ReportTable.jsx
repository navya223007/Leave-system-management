import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

function ReportTable({ role }) {
  const API = `http://${window.location.hostname}:8000`;

  const { user } = useAuth();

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
        const res = await axios.get(`${API}/employees-reports`);

        setEmployees(res.data);
      }
    };

    fetchEmployees();
  }, [role]);

  // ================= FETCH REPORTS =================

  useEffect(() => {
    const fetchReports = async () => {
      const empIdToSend = role === "employee" ? user?.emp_id : empId;

      const res = await axios.get(`${API}/api/leaves/report`, {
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
  }, [empId, month, status, role, user?.emp_id]);

  // ================= PAGINATION =================

  const indexOfLast = currentPage * reportsPerPage;

  const indexOfFirst = indexOfLast - reportsPerPage;

  const currentReports = reports.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(reports.length / reportsPerPage);

  // ================= STATUS STYLE =================

  const getStatusClass = (status) => {
    switch (status) {
      case "approved":
        return "statusApproved";

      case "rejected":
        return "statusRejected";

      default:
        return "statusPending";
    }
  };

  return (
    <div className="reportPage">
      {/* ================= HEADER ================= */}

      <div className="topHeader">
        <div>
          <h2 className="pageTitle">Leave Reports</h2>

          <p className="pageSubTitle">
            Employee leave reports and approval tracking
          </p>
        </div>

        <div className="reportCountBox">
          <span>Total Reports</span>

          <h3>{reports.length}</h3>
        </div>
      </div>

      {/* ================= FILTERS ================= */}

      <div className="filterCard">
        <div className="filterGrid">
          {/* EMPLOYEE */}

          {role === "admin" && (
            <div className="filterItem">
              <label>Employee</label>

              <select value={empId} onChange={(e) => setEmpId(e.target.value)}>
                <option value="all">All Employees</option>

                {employees.map((emp) => (
                  <option key={emp.emp_id} value={emp.emp_id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* MONTH */}

          <div className="filterItem">
            <label className="form-label">Month</label>

            <select
              className="form-select py-2"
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
          {/* STATUS */}

          <div className="filterItem">
            <label className="form-label">Status</label>

            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                paddingRight: "45px",
              }}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* ================= TABLE ================= */}

      <div className="tableCard">
        <div className="table-responsive">
          <table className="modernTable">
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
                <th>Reject Reason</th>
              </tr>
            </thead>

            <tbody>
              {currentReports.length === 0 ? (
                <tr>
                  <td colSpan="10">
                    <div className="emptyBox">No records found</div>
                  </td>
                </tr>
              ) : (
                currentReports.map((r) => (
                  <tr key={r.id}>
                    {/* EMP ID */}

                    <td>
                      <div className="empIdBox">{r.emp_id || "-"}</div>
                    </td>

                    {/* NAME */}

                    <td>
                      <div className="nameBox">{r.name || "-"}</div>
                    </td>

                    {/* DEPARTMENT */}

                    <td>
                      <span className="deptBadge">{r.department || "-"}</span>
                    </td>

                    {/* LEAVE TYPE */}

                    <td>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        {/* LEAVE TYPE */}
                        <span
                          className="badge"
                          style={{
                            background:
                              r.leave_type === "half"
                                ? "linear-gradient(135deg,#ff9800,#ffb74d)"
                                : "#0d6efd",
                            color: "#fff",
                            padding: "7px 14px",
                            borderRadius: "30px",
                            fontWeight: "700",
                            fontSize: "13px",
                            textTransform: "capitalize",
                          }}
                        >
                          {r.leave_type === "half"
                            ? "Half Day"
                            : r.leave_type === "full"
                              ? "Full Day"
                              : r.leave_type}
                        </span>

                        {/* SESSION */}
                        {r.leave_type === "half" && (
                          <small
                            style={{
                              background: "#eef4ff",
                              color: "#0d6efd",
                              padding: "4px 10px",
                              borderRadius: "20px",
                              fontWeight: "600",
                              fontSize: "12px",
                            }}
                          >
                            {r.session === "morning"
                              ? "🌅 Morning"
                              : r.session === "afternoon"
                                ? "🌇 Afternoon"
                                : "-"}
                          </small>
                        )}

                        {/* FULL DAY TYPE */}
                        {r.leave_type === "full" && (
                          <small
                            style={{
                              background: "#f3f4f6",
                              color: "#111827",
                              padding: "4px 10px",
                              borderRadius: "20px",
                              fontWeight: "600",
                              fontSize: "12px",
                            }}
                          >
                            {r.sub_type === "single"
                              ? "📅 Single Day"
                              : r.sub_type === "multi"
                                ? "🗓 Multiple Days"
                                : "-"}
                          </small>
                        )}
                      </div>
                    </td>
                    {/* APPLIED TIME */}

                    <td>
                      {r.created_at
                        ? new Date(r.created_at).toLocaleString()
                        : "-"}
                    </td>

                    {/* REASON */}
                    <td>
                      <div
                        className="reasonType"
                        style={{
                          textTransform: "capitalize",
                          fontWeight: "600",
                        }}
                      >
                        {r.reason_type === "other"
                          ? "Other Description"
                          : r.reason_type || "-"}
                      </div>

                      {r.reason_type === "other" && r.reason_text && (
                        <small
                          className="reasonText"
                          style={{
                            display: "block",
                            color: "#64748b",
                            marginTop: "2px",
                          }}
                        >
                          👉 {r.reason_text}
                        </small>
                      )}
                    </td>

                    {/* DATE */}
                    <td>
                      {r.leave_type === "full" && r.sub_type === "multi" ? (
                        r.selected_dates && r.selected_dates.length > 0 ? (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "4px",
                              maxWidth: "250px",
                            }}
                          >
                            {r.selected_dates.map((d, idx) => (
                              <span
                                key={idx}
                                className="badge bg-secondary"
                                style={{ fontSize: "11px" }}
                              >
                                {d}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted">-</span>
                        )
                      ) : (
                        <div style={{ fontWeight: "500" }}>
                          {r.date ? new Date(r.date).toLocaleDateString() : "-"}
                        </div>
                      )}
                    </td>

                    {/* STATUS */}

                    <td>
                      <span
                        className={`statusBadge ${getStatusClass(r.status)}`}
                      >
                        {r.status}
                      </span>
                    </td>

                    {/* ACTION TIME */}

                    <td>
                      {r.action_time
                        ? new Date(r.action_time).toLocaleString()
                        : "-"}
                    </td>

                    {/* REJECT REASON */}

                    <td className="rejectReason">{r.reject_reason || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= PAGINATION ================= */}

      <div className="paginationWrapper">
        <button
          className="pageBtn"
          onClick={() => setCurrentPage((p) => p - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>

        <div className="pageNumber">
          {currentPage} / {totalPages}
        </div>

        <button
          className="pageBtn"
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>

      <style>{`

/* ================= GLOBAL PAGE ================= */

.reportPage{
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg,#eef4ff,#f8fbff,#edf2ff);
  box-sizing: border-box;

  /* ⭐ IMPORTANT FIX FOR SIDEBAR */
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg,#eef4ff,#f8fbff,#edf2ff);
  box-sizing: border-box;

  /* ⭐ IMPORTANT FIX FOR SIDEBAR */
  width: 100%;
 
  overflow-x: hidden;
}

/* ================= TOP HEADER ================= */

.topHeader{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:15px;
  flex-wrap:wrap;
  margin-bottom:20px;
}

.topHeader > div:first-child{
  display:flex;
  flex-direction:column;
  min-width:200px;
}

.pageTitle{
  margin:0;
  font-size:32px;
  font-weight:800;
  color:#1e293b;
  line-height:1.2;
}

.pageSubTitle{
  margin-top:5px;
  font-size:14px;
  color:#64748b;
}

.reportCountBox{
  background:linear-gradient(135deg,#0d6efd,#6610f2);
  color:#fff;
  padding:16px 18px;
  border-radius:16px;
  min-width:160px;
  text-align:center;
  box-shadow:0 10px 25px rgba(13,110,253,0.25);

  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
}

.reportCountBox span{
  font-size:13px;
  opacity:0.9;
}

.reportCountBox h3{
  margin:3px 0 0;
  font-size:28px;
  font-weight:800;
}

/* ================= FILTERS ================= */

.filterCard{
  background:#fff;
  border-radius:20px;
  padding:18px;
  box-shadow:0 6px 20px rgba(0,0,0,0.08);
  margin-bottom:20px;
}

.filterGrid{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
  gap:15px;
}

.filterItem{
  display:flex;
  flex-direction:column;
  gap:6px;
}

.filterItem label{
  font-size:13px;
  font-weight:700;
  color:#334155;
}

.filterItem select{
  height:44px;
  border-radius:12px;
  border:1px solid #dbeafe;
  padding:0 12px;
  font-size:14px;
  outline:none;
  background:#f8fafc;
}

.filterItem select:focus{
  border-color:#0d6efd;
  box-shadow:0 0 0 3px rgba(13,110,253,0.15);
}

/* ================= TABLE ================= */

.tableCard{
  background:#fff;
  border-radius:20px;
  overflow:hidden;
  box-shadow:0 8px 25px rgba(0,0,0,0.08);
}

.table-responsive{
  width:100%;
  overflow-x:auto;
  -webkit-overflow-scrolling:touch;
}

.modernTable{
  width:100%;
  min-width:1200px;
  border-collapse:collapse;
}

.modernTable thead{
  background:linear-gradient(135deg,#0d6efd,#6610f2);
  color:#fff;
}

.modernTable th,
.modernTable td{
  padding:14px 12px;
  font-size:13px;
  white-space:nowrap;
}

.modernTable tbody tr{
  border-bottom:1px solid #eef2ff;
  transition:0.2s;
}

.modernTable tbody tr:hover{
  background:#f8fbff;
}

/* ================= BADGES ================= */

.empIdBox{ color:#0d6efd; font-weight:700; }
.nameBox{ font-weight:700; color:#0f172a; }

.deptBadge{
  background:#eef4ff;
  color:#0d6efd;
  padding:5px 10px;
  border-radius:12px;
  font-size:12px;
  font-weight:600;
}

.statusBadge{
  padding:5px 10px;
  border-radius:12px;
  font-size:12px;
  font-weight:700;
  text-transform:capitalize;
}

.statusApproved{ background:#dcfce7; color:#15803d; }
.statusRejected{ background:#fee2e2; color:#dc2626; }
.statusPending{ background:#fef3c7; color:#d97706; }

/* ================= PAGINATION ================= */

.paginationWrapper{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:10px;
  margin-top:20px;
  flex-wrap:wrap;
}

.pageBtn{
  background:linear-gradient(135deg,#0d6efd,#6610f2);
  border:none;
  color:#fff;
  padding:10px 14px;
  border-radius:12px;
  font-weight:700;
  font-size:13px;
  min-width:100px;
}

.pageBtn:disabled{ opacity:0.5; }

.pageNumber{
  background:#f1f5f9;
  padding:8px 12px;
  border-radius:10px;
  font-weight:800;
  font-size:14px;
}

/* ================= RESPONSIVE FIXES ================= */
/* TABLET (992px) — YOUR MISSING PART FIXED */

@media(max-width:992px){
  .reportPage {
    margin-left: 0;
    width: 100%;
  }

  .topHeader{
    flex-direction:column;
    align-items:stretch;
    gap:12px;
  }

  .pageTitle{
    font-size:26px;
  }

  .reportCountBox{
    width:100%;
    flex-direction:row;
    justify-content:space-between;
    align-items:center;
  }

  .filterGrid{
    grid-template-columns:repeat(2,1fr);
  }

  .modernTable{
    min-width:1000px;
  }

  .paginationWrapper{
    gap:10px;
  }
}

/* MOBILE (768px) */

@media(max-width:768px){

  .pageTitle{
    font-size:22px;
  }

  .filterGrid{
    grid-template-columns:1fr;
  }

  .modernTable{
    min-width:900px;
  }

  .pageBtn{
    min-width:80px;
    font-size:12px;
    padding:8px 10px;
  }
}

/* SMALL MOBILE (480px) */

@media(max-width:480px){

  .reportCountBox{
    flex-direction:column;
    width:100%;
    text-align:center;
  }

  .paginationWrapper{
    flex-direction:column;
    width:100%;
  }

  .pageBtn{
    width:100%;
  }

  .pageNumber{
    width:100%;
    text-align:center;
  }
}

`}</style>
    </div>
  );
}

export default ReportTable;
