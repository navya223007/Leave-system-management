import React, { useEffect, useState } from "react";
import axios from "axios";
import LeaveCard from "./LeaveCard";

function PendingLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= FETCH =================
  const fetchLeaves = async () => {
    try {
      setLoading(true);

      const res = await axios.get("http://localhost:5000/api/leaves/pending");

      setLeaves(res.data || []);
    } catch (err) {
      console.log("FETCH ERROR:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // ================= REMOVE FROM UI =================
  const handleRemove = (id) => {
    setLeaves((prev) => prev.filter((item) => item.id !== id));
  };

  // ================= APPROVE =================
  const handleApprove = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/leaves/approve/${id}`);

      handleRemove(id);
    } catch (err) {
      console.log(err.message);
    }
  };

  // ================= REJECT =================
  const handleReject = async (id) => {
    const reason = prompt("Enter reject reason:");
    if (!reason) return;

    try {
      await axios.put(`http://localhost:5000/api/leaves/reject/${id}`, {
        reason,
      });

      handleRemove(id);
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h2 className="text-xl font-bold text-blue-600 mb-4">Pending Leaves</h2>

      {loading ? (
        <p>Loading...</p>
      ) : leaves.length === 0 ? (
        <p>No pending leaves</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {leaves.map((item) => (
            <LeaveCard
              key={item.id}
              data={item}
              showActions={true}
              onDelete={handleRemove}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default PendingLeaves;

/* ================= STYLES ================= */
const styles = {
  page: {
    padding: 20,
    background: "#f5f5f5",
    minHeight: "100vh",
  },
  title: {
    marginBottom: 15,
    color: "#1976d2",
  },
};
