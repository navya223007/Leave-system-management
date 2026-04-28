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

  const handleMarkRead = async () => {
    try {
      await axios.put(`http://localhost:5000/api/leaves/mark-read/${id}`);
      onDelete?.(id);
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <div
      className="
        w-full
        rounded-2xl
        p-5 sm:p-6 md:p-6
        bg-gradient-to-br from-white via-gray-50 to-gray-100
        shadow-md
        hover:shadow-2xl
        transition-all duration-300
        border border-gray-200
        break-words
      "
    >
      {/* TITLE */}
      <h3 className="text-blue-700 font-extrabold text-xl sm:text-2xl md:text-2xl mb-4">
        {getLeaveTypeLabel(data.leave_type)}
      </h3>

      {/* INFO */}
      <div className="space-y-2 text-sm sm:text-base md:text-[16px] text-gray-700 leading-relaxed">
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
          <b>Applied:</b> {formatDate(data.created_at)}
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
          <p className="break-words">
            <b>Dates:</b> {getDates().join(", ")}
          </p>
        )}

        <p>
          <b>Status:</b>{" "}
          <span
            className="font-bold px-3 py-1 rounded-md text-sm sm:text-base"
            style={{
              background:
                data.status === "approved"
                  ? "#dcfce7"
                  : data.status === "rejected"
                    ? "#fee2e2"
                    : "#ffedd5",
              color:
                data.status === "approved"
                  ? "#16a34a"
                  : data.status === "rejected"
                    ? "#dc2626"
                    : "#f97316",
            }}
          >
            {data.status || "pending"}
          </span>
        </p>

        {data.status === "rejected" && data.reject_reason && (
          <p className="text-red-500 text-sm sm:text-base">
            <b>Reject:</b> {data.reject_reason}
          </p>
        )}
      </div>

      {/* BUTTONS */}
      <div className="mt-5 flex flex-wrap gap-3">
        {/* EDIT */}
        {!showActions && data.status === "pending" && (
          <button
            onClick={handleEdit}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm sm:text-base transition"
          >
            <FaEdit /> Edit
          </button>
        )}

        {/* ADMIN ACTIONS */}
        {showActions && data.status === "pending" && (
          <>
            <button
              onClick={handleApprove}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm sm:text-base transition"
            >
              Approve
            </button>

            <button
              onClick={handleReject}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm sm:text-base transition"
            >
              Reject
            </button>
          </>
        )}

        {/* MARK READ */}
        {!showActions && data.status !== "pending" && (
          <label className="text-sm sm:text-base flex items-center gap-2 text-gray-600">
            <input type="checkbox" onChange={handleMarkRead} />
            Mark as read
          </label>
        )}
      </div>
    </div>
  );
}

export default LeaveCard;
