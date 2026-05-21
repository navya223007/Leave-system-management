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
                      <div className="reasonType">{r.reason_type || "-"}</div>

                      <small className="reasonText">
                        {r.reason_text || "-"}
                      </small>
                    </td>

                    {/* DATE */}

                    <td>
                      <div>
                        {r.date ? new Date(r.date).toLocaleDateString() : "-"}
                      </div>

                      {r.selected_dates?.length > 0 && (
                        <small className="selectedDates">
                          {r.selected_dates.join(" | ")}
                        </small>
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

      {/* ================= CSS ================= */}

      <style>{`

.reportPage{
  min-height:100vh;

  padding:25px;

  background:
  linear-gradient(
    135deg,
    #eef4ff,
    #f8fbff,
    #edf2ff
  );
}

/* ================= HEADER ================= */

.topHeader{
  display:flex;
  align-items:center;
  justify-content:space-between;

  gap:20px;

  margin-bottom:25px;

  flex-wrap:wrap;
}

.pageTitle{
  margin:0;

  font-size:36px;

  font-weight:800;

  color:#1e293b;
}

.pageSubTitle{
  margin-top:6px;

  color:#64748b;

  font-size:15px;
}

.reportCountBox{
  min-width:170px;

  padding:18px 24px;

  border-radius:24px;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:white;

  text-align:center;

  box-shadow:
  0 12px 30px rgba(13,110,253,0.25);
}

.reportCountBox span{
  font-size:14px;

  opacity:0.9;
}

.reportCountBox h3{
  margin:6px 0 0;

  font-size:32px;

  font-weight:800;
}

/* ================= FILTER CARD ================= */

.filterCard{
  background:rgba(255,255,255,0.85);

  backdrop-filter:blur(14px);

  border-radius:30px;

  padding:24px;

  margin-bottom:25px;

  box-shadow:
  0 10px 30px rgba(0,0,0,0.08);
}

.filterGrid{
  display:grid;

  grid-template-columns:
  repeat(auto-fit,minmax(250px,1fr));

  gap:20px;
}

.filterItem{
  display:flex;

  flex-direction:column;

  gap:10px;
}

.filterItem label{
  font-weight:700;

  color:#334155;

  font-size:14px;
}

.filterItem select{
  height:56px;

  border:none;

  outline:none;

  border-radius:18px;

  padding:0 16px;

  background:#f8fafc;

  font-size:15px;

  transition:0.3s;

  box-shadow:
  inset 0 0 0 1px #dbeafe;
}

.filterItem select:focus{
  box-shadow:
  0 0 0 4px rgba(13,110,253,0.15);
}

/* ================= TABLE ================= */

.tableCard{
  background:white;

  border-radius:30px;

  overflow:hidden;

  box-shadow:
  0 10px 35px rgba(0,0,0,0.08);
}

.modernTable{
  width:100%;

  min-width:1700px;

  border-collapse:collapse;
}

.modernTable thead{
  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:white;
}

.modernTable thead th{
  padding:20px 16px;

  font-size:14px;

  font-weight:700;

  border:none;

  white-space:nowrap;
}

.modernTable tbody td{
  padding:18px 16px;

  border-bottom:1px solid #eef2ff;

  vertical-align:middle;

  white-space:nowrap;

  font-size:14px;

  color:#334155;
}

.modernTable tbody tr{
  transition:0.3s;
}

.modernTable tbody tr:hover{
  background:#f8fbff;
}

/* ================= EMPLOYEE ================= */

.empIdBox{
  font-weight:700;

  color:#0d6efd;
}

.nameBox{
  font-weight:700;

  color:#0f172a;
}

.deptBadge{
  background:#eef4ff;

  color:#0d6efd;

  padding:8px 14px;

  border-radius:30px;

  font-weight:700;

  font-size:13px;
}

/* ================= LEAVE ================= */

.leaveType{
  font-weight:700;
}

.halfDayText{
  color:#0d6efd;

  display:block;

  margin-top:4px;
}

/* ================= REASON ================= */

.reasonType{
  font-weight:700;
}

.reasonText{
  color:#64748b;

  display:block;

  margin-top:4px;

  white-space:normal;
}

/* ================= STATUS ================= */

.statusBadge{
  padding:8px 16px;

  border-radius:30px;

  font-size:13px;

  font-weight:700;

  text-transform:capitalize;
}

.statusApproved{
  background:#dcfce7;

  color:#15803d;
}

.statusRejected{
  background:#fee2e2;

  color:#dc2626;
}

.statusPending{
  background:#fef3c7;

  color:#d97706;
}

/* ================= DATES ================= */

.selectedDates{
  display:block;

  margin-top:4px;

  color:#64748b;

  white-space:normal;
}

/* ================= REJECT ================= */

.rejectReason{
  max-width:240px;

  white-space:pre-wrap;
}

/* ================= EMPTY ================= */

.emptyBox{
  padding:50px;

  text-align:center;

  font-size:18px;

  font-weight:700;

  color:#64748b;
}

/* ================= PAGINATION ================= */

.paginationWrapper{
  display:flex;

  align-items:center;
  justify-content:center;

  gap:18px;

  margin-top:25px;

  flex-wrap:wrap;
}

.pageBtn{
  border:none;

  height:50px;

  min-width:120px;

  border-radius:16px;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:white;

  font-weight:700;

  transition:0.3s;
}

.pageBtn:hover:not(:disabled){
  transform:
  translateY(-3px)
  scale(1.03);
}

.pageBtn:disabled{
  opacity:0.5;

  cursor:not-allowed;
}

.pageNumber{
  min-width:100px;

  text-align:center;

  font-size:18px;

  font-weight:800;

  color:#1e293b;
}

/* ================= RESPONSIVE ================= */

@media(max-width:768px){

  .reportPage{
    padding:15px;
  }

  .pageTitle{
    font-size:28px;
  }

  .filterCard{
    padding:18px;
  }

  .topHeader{
    flex-direction:column;

    align-items:flex-start;
  }

  .reportCountBox{
    width:100%;
  }

}

      `}</style>
    </div>
  );
}

export default ReportTable;
