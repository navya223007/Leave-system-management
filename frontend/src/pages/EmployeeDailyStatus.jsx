import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useLocation } from "react-router-dom";

import {
  FaTasks,
  FaProjectDiagram,
  FaUserTie,
  FaClipboardCheck,
  FaEdit,
} from "react-icons/fa";

function EmployeeDailyStatus() {
  const API = `http://${window.location.hostname}:8000`;

  const location = useLocation();
  const editData = location.state?.editData;

  const { user } = useAuth();

  const [employee, setEmployee] = useState({});
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [assignedBy, setAssignedBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  // ================= EMPLOYEE =================

  useEffect(() => {
    if (user) {
      setEmployee({
        name: user.name,
        emp_id: user.emp_id,
        department: user.department,
      });
    }
  }, [user]);

  // ================= EDIT DATA =================

  useEffect(() => {
    if (editData) {
      setProjectName(editData.project_name || "");
      setDescription(editData.subtask || "");
      setAssignedBy(editData.assigned_by || "");
      setEditId(editData.id);
    }
  }, [editData]);

  // ================= SUBMIT =================

  const submitStatus = async () => {
    try {
      if (!projectName || !description || !assignedBy) {
        alert("Please fill all fields");
        return;
      }

      const wordCount = description.trim().split(/\s+/).length;

      if (wordCount < 25) {
        alert("Please describe more. Minimum 25 words required.");
        return;
      }

      setLoading(true);

      // UPDATE

      if (editId) {
        await axios.put(`${API}/api/daily-status/update/${editId}`, {
          project_name: projectName,
          subtask: description,
          assigned_by: assignedBy,
        });

        alert("Updated successfully");
      } else {
        // CREATE

        await axios.post(`${API}/api/daily-status`, {
          emp_id: user.emp_id,
          project_name: projectName,
          subtask: description,
          assigned_by: assignedBy,
        });

        alert("Submitted successfully");
      }

      // RESET

      setProjectName("");
      setDescription("");
      setAssignedBy("");
      setEditId(null);
    } catch (err) {
      console.log(err);
      alert("Server busy. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="container-fluid py-5">
        <div className="d-flex justify-content-center align-items-center vh-100">
          <div className="text-center">
            <div
              className="spinner-border text-primary mb-3"
              style={{ width: "3rem", height: "3rem" }}
            ></div>

            <h5 className="fw-bold text-primary">Please wait...</h5>

            <p className="text-muted">Processing your daily status</p>
          </div>
        </div>
      </div>
    );
  }

  // ================= UI =================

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
                    fontSize: "32px",
                  }}
                >
                  <FaTasks />
                </div>

                <div>
                  <h2 className="fw-bold text-white mb-1">
                    Employee Daily Status
                  </h2>

                  <p className="text-light mb-0">
                    Submit daily work updates, tasks and project progress
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT */}

            {/* <div className="col-lg-4 mt-4 mt-lg-0">
              <div className="d-flex justify-content-lg-end">
                <div
                  className="px-4 py-3 rounded-4 text-white shadow"
                  style={{
                    background: "rgba(255,255,255,0.15)",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <div className="small">Today Status</div>

                  <div className="fw-bold fs-5">
                    {editId ? "Editing Mode" : "New Update"}
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* QUICK INFO CARDS */}
      {/* ================================================= */}

      <div className="row g-3 mb-4">
        {/* EMPLOYEE */}

        <div className="col-lg-4 col-md-6">
          <div
            className="card border-0 shadow rounded-4 h-100"
            style={{
              background: "linear-gradient(135deg,#198754,#28c76f)",
            }}
          >
            <div className="card-body text-white p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold mb-1">Employee</h5>

                  <small>{employee.name || "N/A"}</small>
                </div>

                <FaClipboardCheck size={34} />
              </div>
            </div>
          </div>
        </div>

        {/* EMP ID */}

        <div className="col-lg-4 col-md-6">
          <div
            className="card border-0 shadow rounded-4 h-100"
            style={{
              background: "linear-gradient(135deg,#0d6efd,#36a2ff)",
            }}
          >
            <div className="card-body text-white p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold mb-1">Employee ID</h5>

                  <small>{employee.emp_id || "N/A"}</small>
                </div>

                <FaUserTie size={34} />
              </div>
            </div>
          </div>
        </div>

        {/* DEPARTMENT */}

        <div className="col-lg-4 col-md-12">
          <div
            className="card border-0 shadow rounded-4 h-100"
            style={{
              background: "linear-gradient(135deg,#6f42c1,#9b6dff)",
            }}
          >
            <div className="card-body text-white p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold mb-1">Department</h5>

                  <small>{employee.department || "N/A"}</small>
                </div>

                <FaProjectDiagram size={34} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* FORM CARD */}
      {/* ================================================= */}

      <div className="card border-0 shadow-lg rounded-4">
        <div className="card-body p-3 p-md-4">
          {/* TITLE */}

          <div className="d-flex align-items-center gap-2 mb-4">
            <div
              className="d-flex justify-content-center align-items-center rounded-circle"
              style={{
                width: "45px",
                height: "45px",
                background: "#eef4ff",
                color: "#0d6efd",
              }}
            >
              <FaEdit />
            </div>

            <div>
              <h4 className="fw-bold mb-0">
                {editId ? "Edit Daily Status" : "Submit Daily Status"}
              </h4>

              <small className="text-muted">
                Fill all required work details properly
              </small>
            </div>
          </div>

          {/* PROJECT NAME */}

          <div className="mb-4">
            <label className="form-label fw-bold text-secondary">
              Project Name
            </label>

            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="form-control form-control-lg rounded-4 shadow-sm border-0"
              placeholder="Enter project name"
              style={{
                background: "#f8fbff",
              }}
            />
          </div>

          {/* ASSIGNED BY */}

          <div className="mb-4">
            <label className="form-label fw-bold text-secondary">
              Task Assigned By
            </label>

            <input
              type="text"
              value={assignedBy}
              onChange={(e) => setAssignedBy(e.target.value)}
              className="form-control form-control-lg rounded-4 shadow-sm border-0"
              placeholder="Enter manager / lead name"
              style={{
                background: "#f8fbff",
              }}
            />
          </div>

          {/* DESCRIPTION */}

          <div className="mb-4">
            <label className="form-label fw-bold text-secondary">
              Work Description
            </label>

            <textarea
              rows="7"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-control rounded-4 shadow-sm border-0"
              placeholder="Write detailed work update here..."
              style={{
                background: "#f8fbff",
                resize: "none",
              }}
            ></textarea>

            <div className="d-flex justify-content-between mt-2 flex-wrap gap-2">
              <small className="text-muted">Minimum 25 words required</small>

              <small
                className={`fw-semibold ${
                  description.trim().split(/\s+/).length >= 25
                    ? "text-success"
                    : "text-danger"
                }`}
              >
                Words :{" "}
                {description.trim()
                  ? description.trim().split(/\s+/).length
                  : 0}
              </small>
            </div>
          </div>

          {/* BUTTON */}

          <div className="text-end">
            <button
              onClick={submitStatus}
              className={`btn px-4 py-3 rounded-4 fw-bold shadow ${
                editId ? "btn-warning text-dark" : "btn-primary"
              }`}
              disabled={loading}
            >
              {loading
                ? "Please Wait..."
                : editId
                  ? "Update Status"
                  : "Submit Status"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDailyStatus;
