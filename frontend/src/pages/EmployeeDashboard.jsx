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

      const filtered = res.data.filter((item) => item.employee_checked !== 1);

      setLeaves(filtered);
    } catch (err) {
      console.log(err.message);
    }
  };

  useEffect(() => {
    if (user?.emp_id) fetchLeaves();
  }, [user?.emp_id]);

  // ================= MARK AS READ =================
  const handleMarkRead = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/leaves/mark-read/${id}`);

      fetchLeaves();
    } catch (err) {
      console.log(err.message);
    }
  };
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-800 p-4">
      {/* ================= BACKGROUND SHAPES ================= */}

      {/* Circle 1 */}
      <div className="absolute w-72 h-72 bg-pink-500 rounded-full opacity-1 top-10 left-10 animate-bounce blur-xl"></div>

      {/* Circle 2 */}
      <div className="absolute w-80 h-80 bg-blue-400 rounded-full opacity-1 bottom-10 right-10 animate-pulse blur-xl"></div>

      {/* Circle 3 */}
      <div className="absolute w-60 h-60 bg-green-400 rounded-full opacity-1 top-1/2 left-1/2 animate-spin blur-xl"></div>

      {/* Square shape */}
      <div className="absolute w-40 h-40 bg-yellow-400 opacity-20 top-20 right-20 rotate-45 animate-bounce blur-lg"></div>

      {/* Small floating dots */}
      <div className="absolute w-6 h-6 bg-white rounded-full top-1/4 left-1/3 animate-ping"></div>
      <div className="absolute w-4 h-4 bg-white rounded-full bottom-1/4 right-1/3 animate-ping"></div>

      {/* ================= CONTENT ================= */}

      <div className="relative z-10">
        <h2 className="text-2xl font-bold text-white mb-6 text-center sm:text-left">
          My Leaves
        </h2>

        {leaves.length === 0 ? (
          <p className="text-white text-center">No new leaves</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {leaves.map((item) => (
              <LeaveCard key={item.id} data={item} onDelete={handleMarkRead} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployeeDashboard;
