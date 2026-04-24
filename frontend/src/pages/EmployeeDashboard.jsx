import React, { useEffect, useState } from "react";
import axios from "axios";
import LeaveCard from "./LeaveCard";

function EmployeeDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [leaves, setLeaves] = useState([]);

  // ================= FETCH =================
  const fetchLeaves = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/leaves/employee/${user.emp_id}`,
      );

      // ✅ show ONLY unread leaves
      const filtered = res.data.filter((item) => item.employee_checked !== 1);

      setLeaves(filtered);
    } catch (err) {
      console.log(err.message);
    }
  };

  useEffect(() => {
    if (user?.emp_id) fetchLeaves();
  }, [user?.emp_id]); // ✅ FIXED dependency

  // ================= MARK AS READ =================
  const handleMarkRead = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/leaves/mark-read/${id}`);

      // ✅ refresh data after marking read
      fetchLeaves();
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h2 className="text-xl font-bold mb-4">My Leaves</h2>

      {leaves.length === 0 ? (
        <p>No new leaves</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {leaves.map((item) => (
            <LeaveCard key={item.id} data={item} onDelete={handleMarkRead} />
          ))}
        </div>
      )}
    </div>
  );
}

export default EmployeeDashboard;
