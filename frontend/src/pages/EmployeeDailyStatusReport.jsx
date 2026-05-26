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

  // ================= FETCH =================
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
    if (user?.emp_id) fetchStatus();
  }, [selectedMonth, selectedStatus, user?.emp_id]);

  // ================= PAGINATION =================
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentRows = statusList.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(statusList.length / rowsPerPage);

  const handleEdit = (item) => {
    navigate("/employee/daily-status", {
      state: { editData: item },
    });
  };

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
      {/* HEADER */}
      <div
        className="card border-0 shadow-lg rounded-4 overflow-hidden mb-4"
        style={{ background: "linear-gradient(135deg,#0d6efd,#4f8cff)" }}
      >
        <div className="card-body p-4">
          <div className="row align-items-center">
            <div className="col-lg-8 d-flex align-items-center gap-3">
              <div
                style={{
                  width: 75,
                  height: 75,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.2)",
                  color: "#fff",
                  fontSize: 30,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FaClipboardList />
              </div>

              <div>
                <h2 className="fw-bold text-white mb-1">Daily Status Report</h2>
                <p className="text-light mb-0">
                  View submitted daily work reports and updates
                </p>
              </div>
            </div>

            <div className="col-lg-4 mt-3 mt-lg-0 text-lg-end text-white">
              <div
                className="px-4 py-3 rounded-4"
                style={{ background: "rgba(255,255,255,0.15)" }}
              >
                Total Reports
                <div className="fw-bold fs-4">{statusList.length}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FILTERS */}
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
                  {new Date(0, i).toLocaleString("default", { month: "long" })}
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

      {/* TABLE WRAPPER (IMPORTANT FIX) */}
      <div className="card border-0 shadow-lg rounded-4">
        <div className="table-responsive customTableFix">
          <table
            className="table align-middle mb-0"
            style={{ minWidth: "900px" }}
          >
            <thead style={{ background: "#0d6efd", color: "#fff" }}>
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
                          <FaEdit /> Edit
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

        {/* ================= PAGINATION ================= */}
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
              className={`pageNumber ${currentPage === i + 1 ? "activePage" : ""}`}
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

      {/* ================= CSS FIX ONLY ================= */}
      <style>{`

/* ============================= */
/* TABLE RESPONSIVE FIX */
/* ============================= */

.customTableFix{
  overflow-x: auto;
}

/* ============================= */
/* GLOBAL TEXT SAFETY FIX */
/* ============================= */

td, th {
  word-break: break-word;
}

* {
  box-sizing: border-box;
}

/* ============================= */
/* READ MORE WRAPPER */
/* ============================= */

.readMoreWrapper{
  position: relative;
  display: inline-flex;
  gap: 6px;
  cursor: pointer;
}

/* DESCRIPTION TEXT */
.descriptionText{
  max-width: 220px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* READ MORE BUTTON */
.readMoreBtn{
  color: #0d6efd;
  font-weight: 700;
}

/* ============================= */
/* HOVER CARD FIX */
/* ============================= */

.hoverDescriptionCard{
  position: fixed;

  top: 50%;
  left: 50%;

  transform: translate(-50%, -50%) scale(0.92);

  width: min(650px, 92vw);
  max-height: 70vh;

  background: #fff;
  border-radius: 16px;
  padding: 18px;

  box-shadow: 0 25px 60px rgba(0,0,0,0.25);

  opacity: 0;
  visibility: hidden;

  transition: 0.25s ease;

  z-index: 999999;

  display: flex;
  flex-direction: column;
}

/* SHOW ON HOVER */
.readMoreWrapper:hover .hoverDescriptionCard{
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, -50%) scale(1);
}

/* ============================= */
/* TITLE */
/* ============================= */

.hoverTitle{
  font-size: 16px;
  font-weight: 800;
  color: #0d6efd;
  margin-bottom: 10px;
  flex-shrink: 0;
}

/* ============================= */
/* CONTENT SCROLL FIX */
/* ============================= */

.hoverContent{
  font-size: 14px;
  line-height: 1.7;

  overflow-y: auto;

  white-space: pre-wrap;
  word-break: break-word;

  flex: 1;

  padding-right: 6px;
}

/* SCROLLBAR */
.hoverContent::-webkit-scrollbar{
  width: 6px;
}

.hoverContent::-webkit-scrollbar-thumb{
  background: #0d6efd;
  border-radius: 10px;
}

.hoverContent::-webkit-scrollbar-track{
  background: #eef4ff;
}

/* ============================= */
/* PAGINATION */
/* ============================= */

.paginationWrapper{
  display:flex;
  justify-content:center;
  gap:10px;
  padding:15px;
  flex-wrap:wrap;
}

.pageBtn,
.pageNumber{
  border:none;
  padding:8px 14px;
  border-radius:8px;
  background:#0d6efd;
  color:#fff;
  font-weight:700;
}

.activePage{
  background:#6610f2;
}

/* ============================= */
/* RESPONSIVE FIX (IMPORTANT) */
/* ============================= */

@media (max-width: 768px){

  .descriptionText{
    max-width: 140px;
  }

  .hoverDescriptionCard{
    width: 95vw;
    max-height: 70vh;
  }
}

`}</style>
    </div>
  );
}

export default EmployeeDailyStatusReport;
