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

  // =================================================
  // FETCH EMPLOYEES
  // =================================================

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API}/employees-reports`);

      setEmployees(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // =================================================
  // FETCH STATUS
  // =================================================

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

  // =================================================
  // APPROVE
  // =================================================

  const handleApprove = async (id) => {
    try {
      await axios.put(`${API}/api/daily-status/approve/${id}`, {});

      fetchStatus();
    } catch (err) {
      console.log(err);
    }
  };

  // =================================================
  // REJECT
  // =================================================

  const handleReject = async (id) => {
    try {
      await axios.put(`${API}/api/daily-status/reject/${id}`, {});

      fetchStatus();
    } catch (err) {
      console.log(err);
    }
  };

  // =================================================
  // STATUS BADGE
  // =================================================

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

  return (
    <div className="container-fluid p-2 p-md-4">
      {/* ================================================= */}
      {/* TOP HEADER */}
      {/* ================================================= */}

      <div
        className="card border-0 shadow-lg rounded-4 overflow-hidden mb-4"
        style={{
          background: "linear-gradient(135deg,#0d6efd,#6610f2)",
        }}
      >
        <div className="card-body p-4">
          <div className="row align-items-center">
            {/* LEFT */}

            <div className="col-lg-8">
              <div className="d-flex align-items-center gap-3 flex-wrap">
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{
                    width: "75px",
                    height: "75px",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.18)",
                    color: "#fff",
                    fontSize: "30px",
                  }}
                >
                  <FaClipboardList />
                </div>

                <div>
                  <h2 className="fw-bold text-white mb-1">
                    Employee Status Reports
                  </h2>

                  <p className="text-light mb-0">
                    Manage employee daily reports, approve and reject status
                    updates
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT */}

            <div className="col-lg-4 mt-4 mt-lg-0">
              <div className="d-flex flex-wrap gap-3 justify-content-lg-end">
                {/* TOTAL */}

                <div
                  className="px-4 py-3 rounded-4 text-white shadow"
                  style={{
                    background: "rgba(255,255,255,0.15)",
                    minWidth: "140px",
                  }}
                >
                  <div className="small">Total Reports</div>

                  <div className="fw-bold fs-4">{statusList.length}</div>
                </div>

                {/* BACK */}

                <button
                  className="btn btn-light rounded-4 px-4 fw-semibold shadow-sm"
                  onClick={() => navigate("/admin/dashboard")}
                >
                  <FaArrowLeft className="me-2" />
                  Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* QUICK STATS */}
      {/* ================================================= */}

      <div className="row g-3 mb-4">
        {/* EMPLOYEES */}

        <div className="col-12 col-md-4">
          <div className="card border-0 statsCard employeesCard h-100">
            <div className="card-body p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <div className="statsLabel">Employees</div>

                  <div className="statsCount">{employees.length}</div>

                  <div className="statsSub">Total Registered Employees</div>
                </div>

                <div className="statsIcon">
                  <FaUsers />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PENDING */}

        <div className="col-12 col-md-4">
          <div className="card border-0 statsCard pendingCard h-100">
            <div className="card-body p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <div className="statsLabel">Pending Reports</div>

                  <div className="statsCount">
                    {
                      statusList.filter(
                        (x) => !x.status || x.status === "pending",
                      ).length
                    }
                  </div>

                  <div className="statsSub">Waiting For Approval</div>
                </div>

                <div className="statsIcon">
                  <FaClipboardList />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* APPROVED */}

        <div className="col-12 col-md-4">
          <div className="card border-0 statsCard approvedCard h-100">
            <div className="card-body p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <div className="statsLabel">Approved Reports</div>

                  <div className="statsCount">
                    {statusList.filter((x) => x.status === "approved").length}
                  </div>

                  <div className="statsSub">Successfully Approved</div>
                </div>

                <div className="statsIcon">
                  <FaCheckCircle />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* FILTERS */}
      {/* ================================================= */}

      <div className="card border-0 shadow rounded-4 mb-4">
        <div className="card-body p-4">
          <div className="row g-3">
            {/* EMPLOYEE */}

            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold text-secondary">
                Employee
              </label>

              <select
                className="form-select rounded-4 py-3"
                value={selectedEmp}
                onChange={(e) => setSelectedEmp(e.target.value)}
              >
                <option value="all">All Employees</option>

                {employees.map((emp) => (
                  <option key={emp.emp_id} value={emp.emp_id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>

            {/* MONTH */}

            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold text-secondary">
                Select Month
              </label>

              <select
                className="form-select rounded-4 py-3"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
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

            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold text-secondary">
                Status
              </label>

              <select
                className="form-select rounded-4 py-3"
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

      {/* ================================================= */}
      {/* TABLE */}
      {/* ================================================= */}

      <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table
            className="table align-middle mb-0"
            style={{
              minWidth: "1100px",
            }}
          >
            <thead
              style={{
                background: "linear-gradient(135deg,#0d6efd,#6610f2)",
                color: "white",
              }}
            >
              <tr className="text-center">
                <th className="py-3">Employee</th>

                <th>Project</th>

                <th>Assigned By</th>

                <th>Description</th>

                <th>Date</th>

                <th>Status</th>

                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {statusList.length > 0 ? (
                statusList.map((item) => (
                  <tr key={item.id} className="text-center">
                    {/* EMPLOYEE */}

                    <td className="fw-semibold">
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <FaUserTie />
                        {item.name}
                      </div>
                    </td>

                    {/* PROJECT */}

                    <td className="text-start fw-semibold px-3">
                      {item.project_name}
                    </td>

                    {/* ASSIGNED */}

                    <td>{item.assigned_by || "-"}</td>

                    {/* DESCRIPTION */}

                    <td className="text-start px-3">
                      {item.subtask?.length > 45 ? (
                        <div className="readMoreWrapper">
                          {item.subtask.substring(0, 45)}...
                          <span className="readMoreBtn">Read More</span>
                          {/* HOVER CARD */}
                          <div className="hoverDescriptionCard">
                            <div className="hoverTitle">Full Description</div>

                            <div className="hoverContent">{item.subtask}</div>
                          </div>
                        </div>
                      ) : (
                        item.subtask
                      )}
                    </td>

                    {/* DATE */}

                    <td>
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <FaCalendarAlt size={14} />

                        {new Date(item.status_date).toLocaleDateString()}
                      </div>
                    </td>

                    {/* STATUS */}

                    <td>{getBadge(item.status)}</td>

                    {/* ACTION */}

                    <td>
                      <div className="d-flex flex-wrap justify-content-center gap-2">
                        {(!item.status || item.status === "pending") && (
                          <>
                            {/* APPROVE */}

                            <button
                              className="btn btn-success btn-sm rounded-pill px-3 d-flex align-items-center gap-2"
                              onClick={() => handleApprove(item.id)}
                            >
                              <FaCheckCircle />
                              Approve
                            </button>

                            {/* REJECT */}

                            <button
                              className="btn btn-danger btn-sm rounded-pill px-3 d-flex align-items-center gap-2"
                              onClick={() => handleReject(item.id)}
                            >
                              <FaTimesCircle />
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="text-muted fw-semibold">
                      No Daily Status Reports Found
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================================================= */}
      {/* CSS */}
      {/* ================================================= */}

      <style>{`

      body{
        overflow-x:hidden;
        background:#f4f7fb;
      }

      /* ======================================= */
      /* STATS CARDS */
      /* ======================================= */

      .statsCard{

        border-radius:22px;

        overflow:hidden;

        transition:all 0.35s ease;

        cursor:pointer;

        position:relative;

        min-height:90px;

        box-shadow:
          0 8px 25px rgba(0,0,0,0.08);
      }

      .statsCard:hover{

        transform:
          translateY(-6px);

        box-shadow:
          0 18px 40px rgba(0,0,0,0.15);
      }

      /* CARD COLORS */

      .employeesCard{
        background:
          linear-gradient(
            135deg,
            #198754,
            #28c76f
          );
      }

      .pendingCard{
        background:
          linear-gradient(
            135deg,
            #ffb703,
            #fb8500
          );
      }

      .approvedCard{
        background:
          linear-gradient(
            135deg,
            #0d6efd,
            #36a2ff
          );
      }

      /* LABEL */

      .statsLabel{

        color:rgba(255,255,255,0.85);
        

        font-size:14px;

        font-weight:600;

        margin-bottom:8px;
      }

      /* COUNT */

      .statsCount{

        font-size:20px;

        font-weight:800;

        line-height:1;

        color:white;

        margin-bottom:6px;
      }

      /* SUBTEXT */

      .statsSub{

        color:rgba(255,255,255,0.9);

        font-size:13px;

        font-weight:500;
      }

      /* ICON */

      .statsIcon{

        width:38px;
        height:38px;

        border-radius:18px;

        background:
          rgba(255,255,255,0.18);

        display:flex;
        align-items:center;
        justify-content:center;

        color:white;

        font-size:26px;

        backdrop-filter:blur(6px);

        transition:0.35s;
      }

      .statsCard:hover .statsIcon{

        transform:
          rotate(-8deg)
          scale(1.08);

        background:
          rgba(255,255,255,0.24);
      }

      /* ===================================== */
      /* TABLE */
      /* ===================================== */

      .table tbody tr{
        transition:0.3s;
      }

      .table tbody tr:hover{
        background:#f8fbff;
      }

      /* ===================================== */
      /* READ MORE */
      /* ===================================== */

      .readMoreWrapper{
        position:relative;
        display:inline-block;
        cursor:pointer;
      }

      .readMoreBtn{
        color:#0d6efd;
        font-weight:700;
        margin-left:6px;
        transition:0.3s;
      }

      .readMoreBtn:hover{
        color:#6610f2;
        text-decoration:underline;
      }

      /* ===================================== */
      /* HOVER CARD */
      /* ===================================== */

      .hoverDescriptionCard{

        position:fixed;

        top:50%;
        left:50%;

        transform:
          translate(-50%, -50%)
          scale(0.92);

        width:500px;
        max-width:92vw;

        background:white;

        border-radius:24px;

        padding:22px;

        border:1px solid #e9ecef;

        box-shadow:
          0 20px 60px rgba(0,0,0,0.25);

        z-index:999999;

        opacity:0;
        visibility:hidden;

        transition:
          all 0.35s ease;

        pointer-events:none;
      }

      /* SHOW */

      .readMoreWrapper:hover
      .hoverDescriptionCard{

        opacity:1;
        visibility:visible;

        transform:
          translate(-50%, -50%)
          scale(1);

        pointer-events:auto;
      }

      /* TITLE */

      .hoverTitle{

        font-size:18px;

        font-weight:800;

        color:#0d6efd;

        margin-bottom:15px;

        border-bottom:
          1px solid #eef2ff;

        padding-bottom:10px;
      }

      /* CONTENT */

      .hoverContent{

        font-size:15px;

        color:#495057;

        line-height:1.9;

        max-height:320px;

        overflow-y:auto;

        white-space:pre-wrap;

        padding-right:5px;
      }

      /* SCROLLBAR */

      .hoverContent::-webkit-scrollbar{
        width:6px;
      }

      .hoverContent::-webkit-scrollbar-thumb{
        background:#0d6efd;
        border-radius:10px;
      }

      .hoverContent::-webkit-scrollbar-track{
        background:#eef4ff;
      }

      /* MOBILE */

      @media(max-width:768px){

        .statsCard{
          min-height:125px;
        }

        .statsCount{
          font-size:30px;
        }

        .statsIcon{
          width:50px;
          height:50px;
          font-size:22px;
        }

        .hoverDescriptionCard{
          width:92vw;
          padding:18px;
        }

        .hoverContent{
          max-height:250px;
          font-size:14px;
        }

      }

      `}</style>
    </div>
  );
}

export default AdminEmployeeStatus;
