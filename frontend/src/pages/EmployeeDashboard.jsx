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
    <div style={{ padding: 20 }}>
      <h2>My Leaves</h2>

      {leaves.length === 0 ? (
        <p>No new leaves</p>
      ) : (
        leaves.map((item) => (
          <LeaveCard key={item.id} data={item} onDelete={handleMarkRead} />
        ))
      )}
    </div>
  );
}

export default EmployeeDashboard;
