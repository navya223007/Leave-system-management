import React, { useEffect, useState } from "react";
import axios from "axios";

function EmployeeDailyStatus() {
  const [employee, setEmployee] = useState({});
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployee();
  }, []);

  const fetchEmployee = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return setLoading(false);

      const res = await axios.get(`http://localhost:5000/employees/${user.id}`);
      setEmployee(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const submitStatus = async () => {
    try {
      if (!projectName || !description) {
        alert("Please fill all fields");
        return;
      }

      await axios.post("http://localhost:5000/api/daily-status", {
        emp_id: employee.emp_id,
        project_name: projectName,
        subtask: description,
      });

      alert("Submitted successfully");
      setProjectName("");
      setDescription("");
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 dark:text-gray-300">
        Loading employee details...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-100 via-white to-gray-200 dark:from-gray-900 dark:via-black dark:to-gray-800">
      {/* ================= GLASS CARD ================= */}
      <div className="w-full max-w-3xl backdrop-blur-2xl bg-white/20 dark:bg-black/40 border border-white/20 shadow-2xl rounded-3xl p-8 text-gray-900 dark:text-white">
        {/* TITLE */}
        <h2 className="text-3xl font-bold text-center text-blue-600 dark:text-blue-400 mb-6">
          Daily Status Update
        </h2>

        {/* EMPLOYEE INFO */}
        <div className="mb-8 flex flex-wrap justify-between gap-4 text-sm md:text-base bg-white/30 dark:bg-black/30 p-4 rounded-2xl border border-white/20">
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

        {/* FORM */}
        <div className="space-y-6">
          {/* PROJECT NAME */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700 dark:text-gray-300">
              Project Name
            </label>

            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full p-4 rounded-xl bg-white/40 dark:bg-black/40 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter project name"
            />
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block mb-2 font-semibold text-gray-700 dark:text-gray-300">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="10"
              className="w-full p-4 rounded-xl bg-white/40 dark:bg-black/40 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y max-h-[250px] overflow-auto"
              placeholder="Write detailed work description..."
            />
          </div>

          {/* BUTTON */}
          <button
            onClick={submitStatus}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg transition"
          >
            Submit Status
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDailyStatus;
