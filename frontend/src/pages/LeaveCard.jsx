import React from "react";
import axios from "axios";
import { FaEdit } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

function LeaveCard({ data = {}, onDelete, showActions = false }) {
  const navigate = useNavigate();

  const id = data.id;
  const empId = data.emp_id || "N/A";
  const name = data.name || "N/A";
  const department = data.department || "N/A";

  const getLeaveTypeLabel = (type) => {
    switch (type) {
      case "half":
        return "Half Day";
      case "full":
        return "Full Day";
      case "multi":
        return "Multiple Days";
      default:
        return "N/A";
    }
  };

  const formatDate = (d) => {
    if (!d) return "N/A";
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? "N/A" : dt.toLocaleString();
  };

  const getReason = () => {
    if (!data.reason_type) return "N/A";
    return data.reason_type === "other"
      ? data.reason_text || "N/A"
      : data.reason_type;
  };

  const getDates = () => {
    if (!data.selected_dates) return [];

    if (Array.isArray(data.selected_dates)) return data.selected_dates;

    try {
      return JSON.parse(data.selected_dates);
    } catch {
      return [];
    }
  };

  const handleEdit = () => {
    navigate("/employee/leave", {
      state: { leave: data },
    });
  };

  const handleApprove = async () => {
    try {
      await axios.put(`http://localhost:5000/api/leaves/approve/${id}`);
      onDelete?.(id);
    } catch (err) {
      console.log(err.message);
    }
  };

  const handleReject = async () => {
    const reason = prompt("Enter reject reason:");
    if (!reason) return;

    try {
      await axios.put(`http://localhost:5000/api/leaves/reject/${id}`, {
        reason,
      });
      onDelete?.(id);
    } catch (err) {
      console.log(err.message);
    }
  };

  // ================= MARK AS READ =================
  const handleMarkRead = async () => {
    try {
      await axios.put(`http://localhost:5000/api/leaves/mark-read/${id}`);

      onDelete?.(id);
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>{getLeaveTypeLabel(data.leave_type)}</h3>

      <p>
        <b>Emp ID:</b> {empId}
      </p>
      <p>
        <b>Name:</b> {name}
      </p>
      <p>
        <b>Department:</b> {department}
      </p>

      <p>
        <b>Applied Time:</b> {formatDate(data.created_at)}
      </p>

      <p>
        <b>Reason:</b> {getReason()}
      </p>

      {data.date && (
        <p>
          <b>Date:</b> {data.date} {data.session ? `(${data.session})` : ""}
        </p>
      )}

      {getDates().length > 0 && (
        <p>
          <b>Dates:</b> {getDates().join(", ")}
        </p>
      )}

      <p>
        <b>Status:</b>{" "}
        <span style={statusColor(data.status)}>{data.status || "pending"}</span>
      </p>

      {data.status === "rejected" && data.reject_reason && (
        <p style={{ color: "red" }}>
          <b>Reject Reason:</b> {data.reject_reason}
        </p>
      )}

      {/* ================= EMPLOYEE EDIT ================= */}
      {!showActions && data.status === "pending" && (
        <button style={styles.editBtn} onClick={handleEdit}>
          <FaEdit /> Edit
        </button>
      )}

      {/* ================= ADMIN ACTIONS ================= */}
      {showActions && data.status === "pending" && (
        <div style={styles.btnRow}>
          <button style={styles.approveBtn} onClick={handleApprove}>
            Approve
          </button>

          <button style={styles.rejectBtn} onClick={handleReject}>
            Reject
          </button>
        </div>
      )}

      {/* ================= EMPLOYEE MARK AS READ (FINAL FIX) ================= */}
      {!showActions && data.status !== "pending" && (
        <label style={{ marginTop: 10, display: "block" }}>
          <input type="checkbox" onChange={handleMarkRead} /> Mark as read
        </label>
      )}
    </div>
  );
}

export default LeaveCard;

/* ================= STYLES ================= */
const styles = {
  card: {
    padding: 15,
    borderRadius: 10,
    background: "#fff",
    boxShadow: "0 0 10px rgba(0,0,0,0.1)",
    marginBottom: 12,
  },

  title: {
    color: "#1976d2",
    marginBottom: 8,
  },

  editBtn: {
    marginTop: 10,
    padding: "6px 12px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 6,
  },

  btnRow: {
    display: "flex",
    gap: 10,
    marginTop: 10,
  },

  approveBtn: {
    padding: "6px 10px",
    background: "green",
    color: "#fff",
    border: "none",
    borderRadius: 6,
  },

  rejectBtn: {
    padding: "6px 10px",
    background: "red",
    color: "#fff",
    border: "none",
    borderRadius: 6,
  },
};

const statusColor = (status) => ({
  color:
    status === "approved" ? "green" : status === "rejected" ? "red" : "orange",
  fontWeight: "bold",
});
