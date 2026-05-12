import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useLocation } from "react-router-dom";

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

  useEffect(() => {
    if (user) {
      setEmployee({
        name: user.name,
        emp_id: user.emp_id,
        department: user.department,
      });
    }
  }, [user]);

  useEffect(() => {
    if (editData) {
      setProjectName(editData.project_name || "");
      setDescription(editData.subtask || "");
      setAssignedBy(editData.assigned_by || "");
      setEditId(editData.id);
    }
  }, [editData]);
  const submitStatus = async () => {
    try {
      if (!projectName || !description || !assignedBy) {
        alert("Please fill all fields");
        return;
      }

      // minimum 25 words validation
      const wordCount = description.trim().split(/\s+/).length;

      if (wordCount < 25) {
        alert("Please describe more. Minimum 25 words required.");
        return;
      }

      // START LOADING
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

      setProjectName("");
      setDescription("");
      setAssignedBy("");
      setEditId(null);
    } catch (err) {
      console.log(err);
      alert("Server busy. Please try again.");
    } finally {
      // STOP LOADING
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 text-muted">
        Loading employee details...
      </div>
    );
  }

  return (
    <div className="container-fluid p-3">
      {/* TITLE */}
      <div className="mb-3">
        <h3 className="fw-bold">Daily Status Update</h3>
      </div>

      {/* EMPLOYEE INFO */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body d-flex flex-wrap justify-content-between gap-3">
          <div>
            <b>Name:</b> {employee.name || "N/A"}
          </div>
          <div>
            <b>ID:</b> {employee.emp_id || "N/A"}
          </div>
          <div>
            <b>Dept:</b> {employee.department || "N/A"}
          </div>
        </div>
      </div>

      {/* FORM */}
      <div className="card shadow-sm">
        <div className="card-body">
          {/* PROJECT NAME */}
          <div className="mb-3">
            <label className="form-label fw-semibold">Project Name</label>

            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="form-control"
              placeholder="Enter project name"
            />
          </div>
          {/* TASK ASSIGNED BY */}
          <div className="mb-3">
            <label className="form-label fw-semibold">Task Assigned By</label>

            <input
              value={assignedBy}
              onChange={(e) => setAssignedBy(e.target.value)}
              className="form-control"
              placeholder="Enter manager / lead name"
            />
          </div>

          {/* DESCRIPTION */}
          <div className="mb-3">
            <label className="form-label fw-semibold">Description</label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="6"
              className="form-control"
              placeholder="Write detailed work description..."
            />

            <small className="text-muted">Minimum 25 words required</small>
          </div>

          {/* BUTTON */}
          <div className="text-end">
            <button onClick={submitStatus} className="btn btn-primary px-4">
              {editId ? "Update Status" : "Submit Status"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDailyStatus;
