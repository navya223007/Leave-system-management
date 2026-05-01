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

      setLeaves(res.data);
    } catch (err) {
      console.log(err.message);
    }
  };

  useEffect(() => {
    if (user?.emp_id) fetchLeaves();
  }, [user?.emp_id]);

  // ================= MARK AS VIEW =================
  const handleMarkRead = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/leaves/mark-read/${id}`);
      fetchLeaves();
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <div className="container mt-3">
      <h3 className="text-white">My Leaves</h3>

      {leaves.length === 0 ? (
        <p className="text-white">No leaves</p>
      ) : (
        <div className="row">
          {leaves.map((item) => (
            <div className="col-md-4" key={item.id}>
              <LeaveCard data={item} onDelete={handleMarkRead} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EmployeeDashboard;
