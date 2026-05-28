import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  FaCheckCircle,
  FaTimesCircle,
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
    try {
      const res = await axios.get(`${API}/employees-reports`);
      setEmployees(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // ================= FETCH STATUS =================

  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${API}/api/daily-status/report`, {
        params: {
          emp_id: selectedEmp,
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
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [selectedEmp, selectedMonth, selectedStatus]);

  // ================= APPROVE =================

  const handleApprove = async (id) => {
    try {
      await axios.put(`${API}/api/daily-status/approve/${id}`);
      fetchStatus();
    } catch (err) {
      console.log(err);
    }
  };

  // ================= REJECT =================

  const handleReject = async (id) => {
    try {
      await axios.put(`${API}/api/daily-status/reject/${id}`);
      fetchStatus();
    } catch (err) {
      console.log(err);
    }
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
    <>
      <div className="modernEmployeeWrapper container-fluid">
        {/* ================= HEADER ================= */}

        <div className="modernTopBar">
          <div>
            <h2 className="modernTitle">Employee Status Reports</h2>

            <p className="modernSubtitle">
              Manage employee daily work updates & approvals
            </p>
          </div>

          <button
            className="backDashboardBtn"
            onClick={() => navigate("/admin/dashboard")}
          >
            <FaArrowLeft />
            Back
          </button>
        </div>

        {/* ================= FILTERS ================= */}

        <div className="modernFilterCard">
          <div className="row g-3">
            <div className="col-xl-4 col-lg-4 col-md-6 col-12">
              <label className="filterLabel">Employee</label>

              <select
                className="modernSelect"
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

            <div className="col-xl-4 col-lg-4 col-md-6 col-12">
              <label className="filterLabel">Month</label>

              <select
                className="modernSelect"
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

            <div className="col-xl-4 col-lg-4 col-md-6 col-12">
              <label className="filterLabel">Status</label>

              <select
                className="modernSelect"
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

        <div className="modernEmployeeCard">
          <div className="table-responsive">
            <table className="table modernEmployeeTable align-middle mb-0">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Project</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {currentRows.length > 0 ? (
                  currentRows.map((item) => (
                    <tr key={item.id}>
                      {/* ================= EMPLOYEE ================= */}

                      <td>
                        <div className="employeeInfo">
                          <div className="employeeAvatar">
                            <FaUserTie />
                          </div>

                          <div className="employeeName">{item.name}</div>
                        </div>
                      </td>

                      {/* ================= PROJECT ================= */}

                      <td>
                        <div className="projectTag">{item.project_name}</div>
                      </td>

                      {/* ================= DESCRIPTION ================= */}

                      <td>
                        <div className="readMoreWrapper">
                          <div className="descriptionInline">
                            <div className="descriptionText">
                              {item.subtask}
                            </div>

                            {item.subtask?.length > 70 && (
                              <button className="readMoreBtn">Read More</button>
                            )}
                          </div>

                          {item.subtask?.length > 70 && (
                            <div className="hoverDescriptionCard">
                              <div className="hoverTitle">Full Description</div>

                              <div className="hoverContent">{item.subtask}</div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* ================= DATE ================= */}

                      <td>
                        <div className="dateBox">
                          <FaCalendarAlt />

                          {new Date(item.status_date).toLocaleDateString()}
                        </div>
                      </td>

                      {/* ================= STATUS ================= */}

                      <td>{getBadge(item.status)}</td>

                      {/* ================= ACTION ================= */}

                      <td>
                        {(!item.status || item.status === "pending") && (
                          <div className="actionWrapper">
                            <button
                              className="approveBtn"
                              onClick={() => handleApprove(item.id)}
                            >
                              <FaCheckCircle />
                              Approve
                            </button>

                            <button
                              className="rejectBtn"
                              onClick={() => handleReject(item.id)}
                            >
                              <FaTimesCircle />
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5 fw-bold">
                      No Data Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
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

      {/* ================= CSS ================= */}

      <style>{`

/* ===================================== */
/* PAGE */
/* ===================================== */

.modernEmployeeWrapper{
  min-height:100vh;
  padding:24px;

  background:
  linear-gradient(
    135deg,
    #eef4ff 0%,
    #f8fbff 45%,
    #ffffff 100%
  );
}

/* ===================================== */
/* HEADER */
/* ===================================== */

.modernTopBar{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:20px;
  flex-wrap:wrap;

  padding:28px;

  border-radius:24px;

  margin-bottom:24px;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  box-shadow:
  0 14px 35px rgba(13,110,253,0.22);
}

.modernTitle{
  color:#ffffff;
  font-size:32px;
  font-weight:800;
  margin:0;
}

.modernSubtitle{
  color:rgba(255,255,255,0.92);
  margin-top:6px;
  margin-bottom:0;

  font-size:15px;
  font-weight:500;
}

.backDashboardBtn{
  border:none;

  background:#ffffff;
  color:#0d6efd;

  padding:12px 22px;

  border-radius:14px;

  display:flex;
  align-items:center;
  gap:8px;

  font-size:14px;
  font-weight:700;

  transition:0.25s;
}

.backDashboardBtn:hover{
  transform:translateY(-2px);
}

/* ===================================== */
/* FILTER */
/* ===================================== */

.modernFilterCard{
  background:#ffffff;

  padding:24px;

  border-radius:24px;

  margin-bottom:24px;

  box-shadow:
  0 8px 25px rgba(0,0,0,0.06);
}

.filterLabel{
  display:block;

  margin-bottom:10px;

  color:#111827;

  font-size:14px;
  font-weight:700;
}

.modernSelect{
  width:100%;
  height:52px;

  border-radius:14px;

  border:1px solid #dbe4ff;

  background:#f8fbff;

  padding:0 14px;

  color:#111827;

  font-size:14px;
  font-weight:600;

  transition:0.2s;
}

.modernSelect:focus{
  outline:none;

  border-color:#0d6efd;

  box-shadow:
  0 0 0 4px rgba(13,110,253,0.14);
}

/* ===================================== */
/* TABLE CARD */
/* ===================================== */

.modernEmployeeCard{
  background:#ffffff;

  border-radius:24px;

  padding:20px;

  box-shadow:
  0 10px 30px rgba(0,0,0,0.06);

  overflow:visible !important;
}

.table-responsive{
  overflow-x:auto;
  overflow-y:visible !important;
}

/* ===================================== */
/* TABLE */
/* ===================================== */

.modernEmployeeTable{
  width:100%;
  min-width:1100px;

  border-collapse:separate !important;

  border-spacing:0 8px !important;
}

/* ===================================== */
/* TABLE HEAD */
/* ===================================== */

.modernEmployeeTable thead th{
  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  ) !important;

  color:#ffffff !important;

  border:none !important;

  padding:16px !important;

  font-size:14px;
  font-weight:800;

  white-space:nowrap;
}

.modernEmployeeTable thead th:first-child{
  border-top-left-radius:16px;
  border-bottom-left-radius:16px;
}

.modernEmployeeTable thead th:last-child{
  border-top-right-radius:16px;
  border-bottom-right-radius:16px;
}

/* ===================================== */
/* TABLE BODY */
/* ===================================== */

.modernEmployeeTable tbody td{
  background:#ffffff !important;

  color:#111827 !important;

  border:none !important;

  padding:15px 16px !important;

  vertical-align:middle;

  font-size:14px;
  font-weight:600;
}

.modernEmployeeTable tbody tr{
  transition:0.22s ease;
}

.modernEmployeeTable tbody tr:hover td{
  background:#f4f8ff !important;

  box-shadow:
  0 4px 14px rgba(0,0,0,0.04);
}

.modernEmployeeTable tbody tr td:first-child{
  border-top-left-radius:18px;
  border-bottom-left-radius:18px;
}

.modernEmployeeTable tbody tr td:last-child{
  border-top-right-radius:18px;
  border-bottom-right-radius:18px;
}

/* ===================================== */
/* EMPLOYEE */
/* ===================================== */

.employeeInfo{
  display:flex;
  align-items:center;
  gap:14px;
}

.employeeAvatar{
  width:46px;
  height:46px;

  border-radius:14px;

  display:flex;
  align-items:center;
  justify-content:center;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:#ffffff;

  font-size:18px;
}

.employeeName{
  color:#111827 !important;

  font-size:15px;
  font-weight:800;
}

/* ===================================== */
/* PROJECT */
/* ===================================== */

.projectTag{
  display:inline-flex;

  padding:8px 14px;

  border-radius:999px;

  background:#e9f1ff;

  color:#0d6efd;

  font-size:13px;
  font-weight:700;
}

/* ===================================== */
/* DATE */
/* ===================================== */

.dateBox{
  display:flex;
  align-items:center;
  gap:8px;

  color:#111827;
}

/* ===================================== */
/* DESCRIPTION */
/* ===================================== */

.readMoreWrapper{
  position:relative;

  width:320px;
}

.descriptionInline{
  display:flex;
  align-items:center;
  gap:8px;
}

.descriptionText{
  flex:1;

  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;

  color:#1f2937 !important;

  font-size:14px;
  font-weight:600;
}

.readMoreBtn{
  border:none;
  background:none;

  padding:0;

  color:#2563eb;

  font-size:13px;
  font-weight:800;

  flex-shrink:0;

  cursor:pointer;
}

.readMoreBtn:hover{
  color:#1d4ed8;
}

/* ===================================== */
/* HOVER CARD */
/* ===================================== */

.hoverDescriptionCard{
  position:absolute;

  top:120%;
  right:0;

  width:380px;

  background:#ffffff;

  border-radius:18px;

  padding:18px;

  box-shadow:
  0 18px 45px rgba(0,0,0,0.18);

  opacity:0;
  visibility:hidden;

  transform:translateY(10px);

  transition:0.22s ease;

  z-index:9999;
}

.readMoreWrapper:hover .hoverDescriptionCard{
  opacity:1;
  visibility:visible;

  transform:translateY(0);
}

.hoverTitle{
  color:#0d6efd;

  font-size:16px;
  font-weight:800;

  margin-bottom:10px;
}

.hoverContent{
  color:#111827;

  line-height:1.7;

  font-size:14px;

  max-height:260px;

  overflow-y:auto;

  white-space:pre-wrap;
}

/* ===================================== */
/* ACTION BUTTONS */
/* ===================================== */

.actionWrapper{
  display:flex;
  gap:10px;
}

.approveBtn,
.rejectBtn{
  border:none;

  padding:10px 16px;

  border-radius:12px;

  display:flex;
  align-items:center;
  gap:8px;

  color:#ffffff;

  font-size:13px;
  font-weight:700;

  transition:0.2s;
}

.approveBtn{
  background:
  linear-gradient(
    135deg,
    #16a34a,
    #22c55e
  );
}

.rejectBtn{
  background:
  linear-gradient(
    135deg,
    #dc2626,
    #ef4444
  );
}

.approveBtn:hover,
.rejectBtn:hover{
  transform:translateY(-2px);
}

/* ===================================== */
/* PAGINATION */
/* ===================================== */

.paginationWrapper{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:10px;

  flex-wrap:wrap;

  margin-top:28px;
}

.pageBtn,
.pageNumber{
  border:none;

  border-radius:14px;

  font-weight:700;

  transition:0.2s;
}

.pageBtn{
  padding:10px 18px;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:#ffffff;
}

.pageNumber{
  width:42px;
  height:42px;

  background:#e9f1ff;

  color:#0d6efd;
}

.activePage{
  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:#ffffff;
}

.pageBtn:hover,
.pageNumber:hover{
  transform:translateY(-2px);
}

/* ===================================== */
/* DARK MODE */
/* ===================================== */

.bg-dark .modernEmployeeWrapper{
  background:
  linear-gradient(
    135deg,
    #0f172a 0%,
    #111827 45%,
    #1e293b 100%
  );
}

.bg-dark .modernFilterCard,
.bg-dark .modernEmployeeCard{
  background:#1e293b;
}

.bg-dark .filterLabel,
.bg-dark .employeeName,
.bg-dark .dateBox,
.bg-dark .modernEmployeeTable tbody td{
  color:#f8fafc !important;
}

.bg-dark .modernSelect{
  background:#0f172a;
  border:1px solid #334155;
  color:#ffffff;
}

.bg-dark .modernEmployeeTable tbody td{
  background:#111827 !important;
}

.bg-dark .modernEmployeeTable tbody tr:hover td{
  background:#1e293b !important;
}

.bg-dark .descriptionText{
  color:#e5e7eb !important;
}

.bg-dark .hoverDescriptionCard{
  background:#0f172a;
}

.bg-dark .hoverContent{
  color:#f1f5f9;
}

/* ===================================== */
/* MOBILE */
/* ===================================== */

@media(max-width:992px){

  .actionWrapper{
    flex-direction:column;
  }

}

@media(max-width:768px){

  .modernEmployeeWrapper{
    padding:14px;
  }

  .modernTopBar{
    padding:20px;
  }

  .modernTitle{
    font-size:24px;
  }

  .modernEmployeeCard,
  .modernFilterCard{
    padding:16px;
  }

  .readMoreWrapper{
    width:240px;
  }

  .hoverDescriptionCard{
    width:280px;

    right:auto;
    left:0;
  }

  .modernEmployeeTable{
    min-width:950px;
  }

}

      `}</style>
    </>
  );
}

export default AdminEmployeeStatus;
