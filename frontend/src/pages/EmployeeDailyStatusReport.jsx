import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

import { FaClipboardList, FaEdit, FaCalendarAlt } from "react-icons/fa";

function EmployeeDailyStatusReport() {
  const [statusList, setStatusList] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);

  const rowsPerPage = 6;

  const navigate = useNavigate();

  const API =
    process.env.REACT_APP_API_URL || `http://${window.location.hostname}:8000`;

  const { user } = useAuth();

  // ======================================================
  // FETCH
  // ======================================================

  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${API}/api/daily-status/report`, {
        params: {
          emp_id: user?.emp_id,
          month: selectedMonth,
          status: selectedStatus,
        },
      });

      setStatusList(res.data);
      setCurrentPage(1);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (user?.emp_id) {
      fetchStatus();
    }
  }, [selectedMonth, selectedStatus, user?.emp_id]);

  // ======================================================
  // PAGINATION
  // ======================================================

  const indexOfLast = currentPage * rowsPerPage;

  const indexOfFirst = indexOfLast - rowsPerPage;

  const currentRows = statusList.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(statusList.length / rowsPerPage);

  // ======================================================
  // EDIT
  // ======================================================

  const handleEdit = (item) => {
    navigate("/employee/daily-status", {
      state: { editData: item },
    });
  };

  // ======================================================
  // STATUS BADGE
  // ======================================================

  const getStatusBadge = (status) => (
    <span
      className={`badge px-3 py-2 rounded-pill fw-semibold ${
        status === "approved"
          ? "bg-success"
          : status === "rejected"
            ? "bg-danger"
            : "bg-warning text-dark"
      }`}
    >
      {status || "pending"}
    </span>
  );

  if (!user?.emp_id) {
    return <div className="text-center p-5">Login Again</div>;
  }

  return (
    <div className="container-fluid p-2 p-md-4">
      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="dailyStatusHeader card border-0 shadow-lg rounded-4 overflow-hidden mb-4">
        <div className="dailyHeaderBody card-body p-4">
          <div className="row align-items-center">
            <div className="col-lg-8 d-flex align-items-center gap-3">
              <div className="headerIcon">
                <FaClipboardList />
              </div>

              <div>
                <h2 className="headerTitle mb-1">Daily Status Report</h2>

                <p className="headerSubTitle mb-0">
                  View submitted daily work reports and updates
                </p>
              </div>
            </div>

            <div className="col-lg-4 mt-3 mt-lg-0 text-lg-end">
              <div className="reportCountBox">
                <div className="reportCountLabel">Total Reports</div>

                <div className="reportCountValue">{statusList.length}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          FILTERS
      ====================================================== */}

      <div className="card border-0 shadow rounded-4 mb-4">
        <div className="card-body row g-3">
          <div className="col-md-6 col-lg-4">
            <select
              className="form-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="all">All Months</option>

              {[...Array(12)].map((_, i) => (
                <option key={i} value={i + 1}>
                  {new Date(0, i).toLocaleString("default", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6 col-lg-4">
            <select
              className="form-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* ======================================================
          TABLE
      ====================================================== */}

      <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
        <div className="table-responsive customTableFix">
          <table
            className="table align-middle mb-0"
            style={{ minWidth: "900px" }}
          >
            <thead>
              <tr className="text-center">
                <th>Project</th>
                <th>Assigned By</th>
                <th>Description</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {currentRows.length > 0 ? (
                currentRows.map((item) => (
                  <tr key={item.id} className="text-center">
                    <td className="text-start fw-semibold">
                      {item.project_name}
                    </td>

                    <td>{item.assigned_by || "-"}</td>

                    <td className="text-start">
                      <div className="readMoreWrapper">
                        <span className="descriptionText">
                          {item.subtask?.length > 60
                            ? item.subtask.substring(0, 60) + "..."
                            : item.subtask}
                        </span>

                        <span className="readMoreBtn">Read More</span>

                        <div className="hoverDescriptionCard">
                          <div className="hoverTitle">Full Description</div>

                          <div className="hoverContent">{item.subtask}</div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <FaCalendarAlt className="me-1" />

                      {new Date(item.status_date).toLocaleDateString()}
                    </td>

                    <td>{getStatusBadge(item.status)}</td>

                    <td>
                      {item.status === "pending" && (
                        <button
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => handleEdit(item)}
                        >
                          <FaEdit className="me-1" />
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ======================================================
            PAGINATION
        ====================================================== */}

        <div className="paginationWrapper">
          <button
            className="pageBtn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Prev
          </button>

          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              className={`pageNumber ${
                currentPage === i + 1 ? "activePage" : ""
              }`}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}

          <button
            className="pageBtn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {/* ======================================================
          CSS
      ====================================================== */}

      <style>{`

/* =====================================================
   GLOBAL
===================================================== */

html,
body{
  overflow-x:hidden;
}

*{
  box-sizing:border-box;
}

/* =====================================================
   HEADER FINAL FIX
===================================================== */

.dailyStatusHeader{
  background:linear-gradient(135deg,#0d6efd,#4f8cff) !important;
  border:none !important;
}

/* VERY IMPORTANT FIX */

.dailyHeaderBody{
  background:transparent !important;
}

/* LIGHT MODE FIX */

.bg-light .dailyStatusHeader{
  background:linear-gradient(135deg,#0d6efd,#4f8cff) !important;
}

.bg-light .dailyStatusHeader .dailyHeaderBody{
  background:transparent !important;
}

/* DARK MODE FIX */

.bg-dark .dailyStatusHeader{
  background:linear-gradient(135deg,#0d6efd,#4f8cff) !important;
}

.bg-dark .dailyStatusHeader .dailyHeaderBody{
  background:transparent !important;
}

/* ICON */

.headerIcon{
  width:75px;
  height:75px;

  border-radius:50%;

  background:rgba(255,255,255,0.18);

  color:#ffffff !important;

  font-size:30px;

  display:flex;
  align-items:center;
  justify-content:center;

  flex-shrink:0;
}

/* TITLE */

.headerTitle{
  color:#ffffff !important;
  font-weight:800 !important;
}

/* SUB TITLE */

.headerSubTitle{
  color:rgba(255,255,255,0.92) !important;
  font-size:15px;
}

/* RIGHT BOX */

.reportCountBox{
  background:rgba(255,255,255,0.16) !important;

  padding:16px 24px;

  border-radius:18px;

  display:inline-block;

  backdrop-filter:blur(6px);
}

/* LABEL */

.reportCountLabel{
  color:#ffffff !important;
  font-size:14px;
}

/* VALUE */

.reportCountValue{
  color:#ffffff !important;

  font-size:28px;
  font-weight:800;
}

/* FORCE HEADER TEXT WHITE */

.dailyStatusHeader *{
  color:#ffffff !important;
}

/* =====================================================
   LIGHT MODE
===================================================== */

.bg-light .card{
  background:#ffffff;
  color:#111827;
  border:1px solid #e5e7eb;
}

/* IMPORTANT HEADER OVERRIDE */

.bg-light .dailyStatusHeader{
  background:linear-gradient(135deg,#0d6efd,#4f8cff) !important;
}

.bg-light .dailyStatusHeader *{
  color:#ffffff !important;
}

.bg-light .table{
  color:#111827;
}

.bg-light .table tbody tr{
  background:#ffffff;
}

.bg-light .form-select{
  background:#ffffff;
  color:#111827;
  border:1px solid #d1d5db;
}

.bg-light .hoverDescriptionCard{
  background:#ffffff;
  border:1px solid #e5e7eb;
}

.bg-light .hoverContent{
  color:#374151;
}

.bg-light .hoverTitle{
  color:#0d6efd;
}

/* =====================================================
   DARK MODE
===================================================== */

.bg-dark{
  background:#0f172a !important;
  color:#f9fafb !important;
}

.bg-dark .card{
  background:#111827 !important;
  color:#f9fafb !important;
  border:1px solid #374151 !important;
}

.bg-dark .card-body{
  background:#111827 !important;
  color:#f9fafb !important;
}

/* IMPORTANT HEADER FIX */

.bg-dark .dailyStatusHeader{
  background:linear-gradient(135deg,#0d6efd,#4f8cff) !important;
}

.bg-dark .dailyStatusHeader .dailyHeaderBody{
  background:transparent !important;
}

.bg-dark .dailyStatusHeader *{
  color:#ffffff !important;
}

/* =====================================================
   TABLE
===================================================== */

.table td,
.table th{
  white-space:nowrap;
  vertical-align:middle;
  word-break:break-word;
}

.customTableFix{
  overflow-x:auto;
  width:100%;
}

thead{
  background:#0d6efd !important;
}

thead th{
  color:#ffffff !important;
  border:none !important;
}

.bg-dark .table{
  color:#f9fafb !important;
}

.bg-dark .table tbody tr{
  background:#111827 !important;
}

.bg-dark .table tbody td{
  background:#111827 !important;
  color:#f9fafb !important;
  border-color:#374151 !important;
}

/* =====================================================
   FORM SELECT
===================================================== */

.bg-dark .form-select{
  background:#0f172a !important;
  color:#ffffff !important;
  border:1px solid #475569 !important;
}

.bg-dark option{
  background:#111827 !important;
  color:#ffffff !important;
}

/* =====================================================
   READ MORE
===================================================== */

.readMoreWrapper{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:6px;
  cursor:pointer;
}

.descriptionText{
  max-width:220px;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

.readMoreBtn{
  color:#0d6efd !important;
  font-weight:700;
}

/* =====================================================
   HOVER CARD
===================================================== */

.hoverDescriptionCard{
  position:fixed;

  top:50%;
  left:50%;

  transform:translate(-50%,-50%) scale(0.92);

  width:min(650px,92vw);
  max-height:70vh;

  border-radius:18px;
  padding:20px;

  opacity:0;
  visibility:hidden;

  transition:0.25s ease;

  z-index:999999;

  display:flex;
  flex-direction:column;

  box-shadow:0 25px 60px rgba(0,0,0,0.35);
}

.readMoreWrapper:hover .hoverDescriptionCard{
  opacity:1;
  visibility:visible;
  transform:translate(-50%,-50%) scale(1);
}

.bg-dark .hoverDescriptionCard{
  background:#111827 !important;
  border:1px solid #374151 !important;
}

.bg-light .hoverDescriptionCard{
  background:#ffffff !important;
  border:1px solid #e5e7eb !important;
}

.hoverTitle{
  font-size:16px;
  font-weight:800;
  margin-bottom:12px;
}

.bg-dark .hoverTitle{
  color:#60a5fa !important;
}

.bg-light .hoverTitle{
  color:#0d6efd !important;
}

.hoverContent{
  font-size:14px;
  line-height:1.7;

  overflow-y:auto;

  white-space:pre-wrap;
  word-break:break-word;

  flex:1;
}

.bg-dark .hoverContent{
  color:#f3f4f6 !important;
}

.bg-light .hoverContent{
  color:#374151 !important;
}

/* =====================================================
   PAGINATION
===================================================== */

.paginationWrapper{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:10px;
  padding:18px;
  flex-wrap:wrap;
}

.pageBtn,
.pageNumber{
  border:none;

  padding:8px 15px;

  border-radius:10px;

  background:#0d6efd;

  color:#ffffff;

  font-weight:700;

  transition:0.3s ease;
}

.pageBtn:hover,
.pageNumber:hover{
  transform:translateY(-2px);
}

.activePage{
  background:#6610f2 !important;
}

.pageBtn:disabled{
  opacity:0.5;
  cursor:not-allowed;
}

/* =====================================================
   RESPONSIVE
===================================================== */

@media (max-width:768px){

  .descriptionText{
    max-width:140px;
  }

  .hoverDescriptionCard{
    width:95vw;
    max-height:75vh;
    padding:16px;
  }

  .table td,
  .table th{
    min-width:140px;
    font-size:14px;
  }

  .reportCountBox{
    width:100%;
    text-align:center;
  }
}

      `}</style>
    </div>
  );
}

export default EmployeeDailyStatusReport;
