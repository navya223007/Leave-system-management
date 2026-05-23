import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

import { FaClipboardList, FaEdit, FaCalendarAlt } from "react-icons/fa";

function EmployeeDailyStatusReport() {
  const [statusList, setStatusList] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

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
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (user?.emp_id) {
      fetchStatus();
    }
  }, [selectedMonth, selectedStatus, user?.emp_id]);

  // ================= EDIT =================

  const handleEdit = (item) => {
    navigate("/employee/daily-status", {
      state: {
        editData: item,
      },
    });
  };

  // ================= STATUS BADGE =================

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
      {/* ================================================= */}
      {/* TOP HEADER */}
      {/* ================================================= */}

      <div
        className="card border-0 shadow-lg rounded-4 overflow-hidden mb-4"
        style={{
          background: "linear-gradient(135deg,#0d6efd,#4f8cff)",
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
                    background: "rgba(255,255,255,0.2)",
                    color: "#fff",
                    fontSize: "30px",
                  }}
                >
                  <FaClipboardList />
                </div>

                <div>
                  <h2 className="fw-bold text-white mb-1">
                    Daily Status Report
                  </h2>

                  <p className="text-light mb-0">
                    View submitted daily work reports and updates
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT */}

            <div className="col-lg-4 mt-4 mt-lg-0">
              <div className="d-flex justify-content-lg-end">
                <div
                  className="px-4 py-3 rounded-4 text-white shadow"
                  style={{
                    background: "rgba(255,255,255,0.15)",
                  }}
                >
                  <div className="small">Total Reports</div>

                  <div className="fw-bold fs-4">{statusList.length}</div>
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
                Select Status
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

      <div className="card border-0 shadow-lg rounded-4 overflow-visible">
        <div className="table-responsive">
          <table
            className="table align-middle mb-0"
            style={{
              minWidth: "950px",
            }}
          >
            <thead
              style={{
                background: "linear-gradient(135deg,#0d6efd,#6610f2)",
                color: "white",
              }}
            >
              <tr className="text-center">
                <th className="py-3">Project</th>

                <th>Assigned By</th>

                <th>Description</th>

                <th>Date</th>

                <th>Status</th>

                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {statusList.length > 0 ? (
                statusList.map((item) => (
                  <tr key={item.id} className="text-center">
                    {/* PROJECT */}

                    <td className="fw-semibold text-start px-3">
                      {item.project_name}
                    </td>

                    {/* ASSIGNED */}

                    <td>{item.assigned_by || "-"}</td>

                    {/* DESCRIPTION */}

                    <td className="text-start px-3">
                      {item.subtask?.length > 40 ? (
                        <div className="readMoreWrapper">
                          {item.subtask.substring(0, 40)}
                          ...
                          <span className="readMoreBtn">Read More</span>
                          {/* HOVER CARD */}
                          <div className="hoverDescriptionCard">
                            <div className="hoverTitle">Full Description</div>

                            {/* CONTENT */}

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

                    <td>{getStatusBadge(item.status)}</td>

                    {/* ACTION */}

                    <td>
                      <div className="d-flex justify-content-center">
                        {item.status === "pending" && (
                          <button
                            className="btn btn-outline-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-2"
                            onClick={() => handleEdit(item)}
                          >
                            <FaEdit />
                            Edit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-5">
                    <div className="text-muted fw-semibold">
                      No Daily Status Found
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
        transition:all 0.3s ease;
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
          0 25px 60px rgba(0,0,0,0.28);

        z-index:999999;

        opacity:0;
        visibility:hidden;

        transition:
          all 0.35s ease;

        backdrop-filter:blur(10px);
      }

      /* DARK OVERLAY */

      .hoverDescriptionCard::before{
        content:"";

        position:fixed;

        inset:0;

        background:rgba(0,0,0,0.45);

        z-index:-1;
      }

      /* SHOW ON HOVER */

      .readMoreWrapper:hover
      .hoverDescriptionCard{

        opacity:1;
        visibility:visible;

        transform:
          translate(-50%, -50%)
          scale(1);
      }

      /* TITLE */

      .hoverTitle{

        font-size:18px;
        font-weight:800;

        color:#0d6efd;

        margin-bottom:15px;

        border-bottom:
          2px solid #eef2ff;

        padding-bottom:10px;
      }

      /* CONTENT */

      .hoverContent{

        font-size:14px;
        color:#495057;

        line-height:1.9;

        max-height:350px;

        overflow-y:auto;

        white-space:pre-wrap;

        padding-right:8px;
      }

      /* SCROLLBAR */

      .hoverContent::-webkit-scrollbar{
        width:7px;
      }

      .hoverContent::-webkit-scrollbar-thumb{
        background:linear-gradient(
          135deg,
          #0d6efd,
          #6610f2
        );

        border-radius:20px;
      }

      .hoverContent::-webkit-scrollbar-track{
        background:#eef4ff;
        border-radius:20px;
      }

      /* MOBILE */

      @media(max-width:768px){

        .hoverDescriptionCard{

          width:92vw;

          padding:18px;

          border-radius:20px;
        }

        .hoverContent{
          max-height:280px;
        }

      }

      `}</style>
    </div>
  );
}

export default EmployeeDailyStatusReport;
