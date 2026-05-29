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
    <>
      <div className="container-fluid dailyPage px-2 px-md-3 py-3">
        {/* ======================================================
            HEADER
        ====================================================== */}

        <div className="dailyStatusHeader card border-0 shadow-lg mb-3">
          <div className="card-body headerBody">
            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3">
              <div className="d-flex align-items-center gap-3">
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

              <div className="reportCountBox">
                <div className="reportCountLabel">Total Reports</div>

                <div className="reportCountValue">{statusList.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================
            FILTERS
        ====================================================== */}

        <div className="card filterCard border-0 shadow-sm mb-3">
          <div className="card-body py-3">
            <div className="row g-3">
              <div className="col-12 col-md-6 col-lg-4">
                <select
                  className="form-select customSelect"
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

              <div className="col-12 col-md-6 col-lg-4">
                <select
                  className="form-select customSelect"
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
        </div>

        {/* ======================================================
            TABLE
        ====================================================== */}

        <div className="card tableCard border-0 shadow-lg">
          <div className="table-responsive customTableWrapper">
            <table className="table customTable align-middle mb-0">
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
                            className="btn btn-primary btn-sm editBtn"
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

.dailyPage{
  min-height:100vh;
  transition:0.3s ease;
}

/* =====================================================
   LIGHT MODE
===================================================== */

.bg-light .dailyPage{
  background:#f1f5f9 !important;
}

.bg-light .filterCard,
.bg-light .tableCard{
  background:#ffffff !important;
  border:1px solid #e5e7eb !important;
}

.bg-light .filterCard .card-body,
.bg-light .tableCard .card-body{
  background:#ffffff !important;
}

/* TEXT COLOR FIX */

.bg-light .tableCard,
.bg-light .filterCard,
.bg-light .customTable tbody td,
.bg-light .customTable tbody tr td,
.bg-light .descriptionText{
  color:#111827 !important;
}

/* TABLE BODY */

.bg-light .customTable tbody td{
  background:#ffffff !important;
  border-color:#e5e7eb !important;
}

.bg-light .customTable tbody tr:hover td{
  background:#f8fafc !important;
}

/* SELECT */

.bg-light .customSelect{
  background:#ffffff !important;
  color:#111827 !important;
  border:1px solid #cbd5e1 !important;
}

/* HOVER CARD */

.bg-light .hoverDescriptionCard{
  background:#ffffff !important;
  border:1px solid #e5e7eb !important;
}

.bg-light .hoverTitle{
  color:#2563eb !important;
}

.bg-light .hoverContent{
  color:#374151 !important;
}

/* =====================================================
   DARK MODE
===================================================== */

.bg-dark .dailyPage{
  background:#0f172a !important;
}

.bg-dark .filterCard,
.bg-dark .tableCard{
  background:#111827 !important;
  border:1px solid #374151 !important;
}

.bg-dark .filterCard .card-body,
.bg-dark .tableCard .card-body{
  background:#111827 !important;
}

/* TEXT COLOR FIX */

.bg-dark .tableCard,
.bg-dark .filterCard,
.bg-dark .customTable tbody td,
.bg-dark .customTable tbody tr td,
.bg-dark .descriptionText{
  color:#f9fafb !important;
}

/* TABLE BODY */

.bg-dark .customTable tbody td{
  background:#111827 !important;
  border-color:#374151 !important;
}

.bg-dark .customTable tbody tr:hover td{
  background:#1e293b !important;
}

/* SELECT */

.bg-dark .customSelect{
  background:#0f172a !important;
  color:#ffffff !important;
  border:1px solid #475569 !important;
}

.bg-dark option{
  background:#111827 !important;
  color:#ffffff !important;
}

/* HOVER CARD */

.bg-dark .hoverDescriptionCard{
  background:#111827 !important;
  border:1px solid #374151 !important;
}

.bg-dark .hoverTitle{
  color:#60a5fa !important;
}

.bg-dark .hoverContent{
  color:#f1f5f9 !important;
}

/* =====================================================
   HEADER
===================================================== */

.dailyStatusHeader{
  border-radius:22px;
  overflow:hidden;

  background:linear-gradient(
    135deg,
    #2563eb,
    #1d4ed8,
    #4f46e5
  ) !important;
}

.headerBody{
  background:transparent !important;
  padding:22px !important;
}

.dailyStatusHeader *{
  color:#ffffff !important;
}

.headerIcon{
  width:68px;
  height:68px;

  border-radius:50%;

  background:rgba(255,255,255,0.18);

  display:flex;
  align-items:center;
  justify-content:center;

  font-size:28px;

  flex-shrink:0;
}

.headerTitle{
  font-size:28px;
  font-weight:800;
}

.headerSubTitle{
  font-size:14px;
  opacity:0.92;
}

.reportCountBox{
  background:rgba(255,255,255,0.16);

  padding:12px 20px;

  border-radius:16px;

  text-align:center;

  min-width:150px;

  backdrop-filter:blur(6px);
}

.reportCountLabel{
  font-size:13px;
}

.reportCountValue{
  font-size:28px;
  font-weight:800;
}

/* =====================================================
   TABLE
===================================================== */

.customTableWrapper{
  overflow-x:auto;
}

.customTable{
  min-width:850px;
  margin-bottom:0 !important;
}

/* =====================================================
   FINAL HEADER FIX
===================================================== */

.customTable thead,
.customTable thead tr,
.customTable thead th{
  background:linear-gradient(
    135deg,
    #2563eb,
    #1d4ed8
  ) !important;

  color:#ffffff !important;
}

.customTable thead th *{
  color:#ffffff !important;
}

.bg-dark .customTable thead,
.bg-dark .customTable thead tr,
.bg-dark .customTable thead th{
  background:linear-gradient(
    135deg,
    #2563eb,
    #1d4ed8
  ) !important;

  color:#ffffff !important;
}

.bg-light .customTable thead,
.bg-light .customTable thead tr,
.bg-light .customTable thead th{
  background:linear-gradient(
    135deg,
    #2563eb,
    #1d4ed8
  ) !important;

  color:#ffffff !important;
}

.customTable thead th{
  border:none !important;
  padding:14px 12px;
  font-size:14px;
  white-space:nowrap;
}

.customTable td{
  padding:14px 12px;
  vertical-align:middle;
  white-space:nowrap;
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

  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}

.readMoreBtn{
  color:#2563eb !important;
  font-weight:700;
  font-size:13px;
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

  box-shadow:0 25px 60px rgba(0,0,0,0.35);
}

.readMoreWrapper:hover .hoverDescriptionCard{
  opacity:1;
  visibility:visible;
  transform:translate(-50%,-50%) scale(1);
}

.hoverTitle{
  font-size:16px;
  font-weight:800;
  margin-bottom:12px;
}

.hoverContent{
  font-size:14px;
  line-height:1.7;

  overflow-y:auto;

  white-space:pre-wrap;
  word-break:break-word;
}

/* =====================================================
   BUTTONS
===================================================== */

.editBtn{
  border-radius:10px;
  font-weight:600;
}

.paginationWrapper{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:8px;

  padding:16px;

  flex-wrap:wrap;
}

.pageBtn,
.pageNumber{
  border:none;

  padding:8px 14px;

  border-radius:10px;

  background:#2563eb;

  color:#ffffff !important;

  font-weight:700;

  transition:0.3s ease;
}

.pageBtn:hover,
.pageNumber:hover{
  transform:translateY(-2px);
}

.activePage{
  background:#4f46e5 !important;
}

.pageBtn:disabled{
  opacity:0.5;
  cursor:not-allowed;
}

/* =====================================================
   RESPONSIVE
===================================================== */

@media (max-width:991px){

  .headerTitle{
    font-size:24px;
  }

  .reportCountBox{
    width:100%;
  }
}

@media (max-width:768px){

  .dailyPage{
    padding-top:10px !important;
  }

  .headerBody{
    padding:18px !important;
  }

  .headerIcon{
    width:56px;
    height:56px;
    font-size:22px;
  }

  .headerTitle{
    font-size:21px;
  }

  .headerSubTitle{
    font-size:12px;
  }

  .reportCountValue{
    font-size:22px;
  }

  .descriptionText{
    max-width:140px;
  }

  .customTable td,
  .customTable th{
    font-size:13px;
    padding:10px 8px;
  }

  .hoverDescriptionCard{
    width:94vw;
    padding:16px;
  }
}

@media (max-width:576px){

  .dailyPage{
    padding-left:6px !important;
    padding-right:6px !important;
  }

  .dailyStatusHeader{
    border-radius:18px;
  }

  .headerBody{
    padding:14px !important;
  }

  .headerIcon{
    width:48px;
    height:48px;
    font-size:18px;
  }

  .headerTitle{
    font-size:18px;
  }

  .headerSubTitle{
    font-size:11px;
  }

  .reportCountBox{
    padding:10px;
  }

  .reportCountValue{
    font-size:20px;
  }

  .paginationWrapper{
    gap:6px;
    padding:12px;
  }

  .pageBtn,
  .pageNumber{
    padding:6px 11px;
    font-size:12px;
  }

  .customTable{
    min-width:780px;
  }
}

`}</style>
    </>
  );
}

export default EmployeeDailyStatusReport;
