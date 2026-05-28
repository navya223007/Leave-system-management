import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  FaClipboardList,
  FaCheckCircle,
  FaTimesCircle,
  FaUsers,
  FaArrowLeft,
  FaCalendarAlt,
  FaUserTie,
} from "react-icons/fa";

function AdminEmployeeStatus() {
  const API =
    process.env.REACT_APP_API_URL || `http://${window.location.hostname}:8000`;

  const navigate = useNavigate();

  const [statusList, setStatusList] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [selectedEmp, setSelectedEmp] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // ================= PAGINATION =================
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 6;

  // ================= FETCH EMPLOYEES =================
  const fetchEmployees = async () => {
    const res = await axios.get(`${API}/employees-reports`);
    setEmployees(res.data);
  };

  // ================= FETCH STATUS =================
  const fetchStatus = async () => {
    const res = await axios.get(`${API}/api/daily-status/report`, {
      params: {
        emp_id: selectedEmp,
        month: selectedMonth,
        status: selectedStatus,
      },
    });

    setStatusList(res.data);
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [selectedEmp, selectedMonth, selectedStatus]);

  // ================= APPROVE / REJECT =================
  const handleApprove = async (id) => {
    await axios.put(`${API}/api/daily-status/approve/${id}`);
    fetchStatus();
  };

  const handleReject = async (id) => {
    await axios.put(`${API}/api/daily-status/reject/${id}`);
    fetchStatus();
  };

  // ================= BADGE =================
  const getBadge = (status) => (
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

  // ================= PAGINATION =================
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentRows = statusList.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(statusList.length / rowsPerPage);

  return (
    <div className="container-fluid p-3 ">
      {/* ================= HEADER ================= */}
      <div
        className="card border-0 shadow-lg rounded-4 mb-3"
        style={{ background: "linear-gradient(135deg,#0d6efd,#6610f2)" }}
      >
        <div className="card-body text-white d-flex justify-content-between align-items-center">
          <div>
            <h4 className="mb-0">Employee Status Reports</h4>
          </div>

          <button
            className="btn btn-light"
            onClick={() => navigate("/admin/dashboard")}
          >
            <FaArrowLeft className="me-2" />
            Back
          </button>
        </div>
      </div>

      {/* ================= FILTERS ================= */}
      <div className="card shadow rounded-4 mb-3">
        <div className="card-body row g-3">
          <div className="col-md-4">
            <select
              className="form-select"
              value={selectedEmp}
              onChange={(e) => setSelectedEmp(e.target.value)}
            >
              <option value="all">All Employees</option>
              {employees.map((e) => (
                <option key={e.emp_id} value={e.emp_id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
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

          <div className="col-md-4">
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

      {/* ================= TABLE ================= */}
      <div className="card shadow-lg rounded-4 ">
        <div className="table-responsive">
          <table className="table align-middle mb-0 ">
            <thead>
              <tr className="text-center">
                <th className="employeeStatusPage">Employee</th>
                <th>Project</th>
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
                    <td>
                      <FaUserTie className="me-2" />
                      {item.name}
                    </td>

                    <td className="text-start fw-semibold">
                      {item.project_name}
                    </td>

                    {/* ================= READ MORE ================= */}
                    <td className="text-start">
                      {item.subtask?.length > 40 ? (
                        <div className="readMoreWrapper">
                          <span className="descriptionText">
                            {item.subtask.substring(0, 40)}...
                          </span>

                          <span className="readMoreBtn">Read More</span>

                          {/* SMART RESPONSIVE POPUP */}
                          <div className="hoverDescriptionCard">
                            <div className="hoverTitle">Full Description</div>
                            <div className="hoverContent">{item.subtask}</div>
                          </div>
                        </div>
                      ) : (
                        item.subtask
                      )}
                    </td>
                    <td>
                      <FaCalendarAlt className="me-1" />
                      {new Date(item.status_date).toLocaleDateString()}
                    </td>

                    <td>{getBadge(item.status)}</td>

                    <td>
                      {(!item.status || item.status === "pending") && (
                        <>
                          <button
                            className="btn btn-success btn-sm me-2"
                            onClick={() => handleApprove(item.id)}
                          >
                            Approve
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleReject(item.id)}
                          >
                            Reject
                          </button>
                        </>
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

      {/* ================= CSS (IMPORTANT FIX HERE) ================= */}
      <style>{`

  /* ============================= */
/* FULL PAGE BACKGROUND FIX */
/* ============================= */

.employeeStatusPage{
  min-height: 100vh;

  background: linear-gradient(
    135deg,
    #42a34a 0%,
    #11429c 35%,
    #ffffff 100%
  );

  color: #000 !important;
}

/* prevent theme override */
.employeeStatusPage *{
  color: inherit;
}

/* ============================= */
/* 🔥 TABLE RESPONSIVE FIX ONLY */
/* ============================= */

.table-responsive{
  width: 100%;
  overflow-x: auto !important;   /* IMPORTANT */
  overflow-y: visible !important;
  -webkit-overflow-scrolling: touch;
}

/* prevent table shrink breaking layout */
table{
  min-width: 950px;  /* keeps your columns stable */
}

/* prevent text breaking layout */
td, th{
  white-space: nowrap;
  vertical-align: middle;
}

/* allow description column to wrap only */
td.text-start{
  white-space: normal !important;
}

/* ============================= */
/* MOBILE SCROLL IMPROVEMENT */
/* ============================= */

@media (max-width: 768px){

  .table-responsive{
    overflow-x: auto !important;
    border-radius: 12px;
  }

  table{
    min-width: 800px;
  }
}



tbody tr{
  position: relative;
  z-index: 1;
}

tbody tr:hover{
  z-index: 5;
  background: #f8fbff;
}

/* ============================= */
/* READ MORE WRAPPER */
/* ============================= */

.readMoreWrapper{
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  max-width: 100%;
}

.descriptionText{
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
  color: #495057;
  font-size: 14px;
}

.readMoreBtn{
  color: #0d6efd;
  font-weight: 700;
  font-size: 13px;
}

/* ============================= */
/* 🔥 SMART RESPONSIVE HOVER CARD */
/* ============================= */

.hoverDescriptionCard{
  position: fixed;   /* IMPORTANT: avoids table clipping */

  top: 50%;
  left: 50%;

  transform: translate(-50%, -50%) scale(0.92);

  width: min(650px, 92vw);
  max-height: min(75vh, 600px);

  background: #fff;
  border-radius: 18px;
  padding: 20px;

  box-shadow: 0 25px 60px rgba(0,0,0,0.25);

  opacity: 0;
  visibility: hidden;

  transition: all 0.25s ease;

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
  border-bottom: 1px solid #eef2ff;
  padding-bottom: 8px;
  flex-shrink: 0;
}

/* ============================= */
/* CONTENT SCROLL SAFE */
/* ============================= */

.hoverContent{
  font-size: 14px;
  line-height: 1.7;
  color: #495057;

  overflow-y: auto;
  padding-right: 6px;

  white-space: pre-wrap;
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
/* DARK BACKDROP (OPTIONAL BUT NICE) */
/* ============================= */

.hoverDescriptionCard::before{
  content: "";
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.35);
  z-index: -1;
}

/* ============================= */
/* PAGINATION WRAPPER */
/* ============================= */

.paginationWrapper{
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 20px 10px;
  flex-wrap: wrap;
  margin-top: 10px;
}

/* ============================= */
/* COMMON BUTTON STYLE */
/* ============================= */

.pageBtn,
.pageNumber{
  border: none;
  border-radius: 10px;
  font-weight: 700;
  font-size: 14px;
  transition: all 0.25s ease;
  cursor: pointer;
}

/* ============================= */
/* PREV / NEXT BUTTONS */
/* ============================= */

.pageBtn{
  padding: 9px 18px;
  color: #fff;
  background: linear-gradient(135deg, #0d6efd, #6610f2);
  box-shadow: 0 6px 15px rgba(13,110,253,0.25);
}

.pageBtn:hover:not(:disabled){
  transform: translateY(-2px);
  box-shadow: 0 10px 22px rgba(13,110,253,0.35);
}

.pageBtn:disabled{
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* ============================= */
/* PAGE NUMBER BUTTONS */
/* ============================= */

.pageNumber{
  width: 42px;
  height: 42px;
  display: flex;
  justify-content: center;
  align-items: center;

  background: #eef4ff;
  color: #0d6efd;
}

.pageNumber:hover{
  background: #dbe8ff;
  transform: translateY(-2px);
}

/* ACTIVE PAGE */
.activePage{
  background: linear-gradient(135deg, #0d6efd, #6610f2);
  color: #fff;
  box-shadow: 0 8px 18px rgba(13,110,253,0.35);
}


/* ============================= */
/* MOBILE RESPONSIVE */
/* ============================= */

@media (max-width: 768px){

  .hoverDescriptionCard{
    width: 95vw;
    max-height: 70vh;
    padding: 14px;
  }

  .descriptionText{
    max-width: 140px;
  }
     .pageBtn{
    padding: 7px 14px;
    font-size: 13px;
  }

  .pageNumber{
    width: 36px;
    height: 36px;
    font-size: 13px;
  }

  .paginationWrapper{
    gap: 6px;
  }
}      `}</style>
    </div>
  );
}

export default AdminEmployeeStatus;
