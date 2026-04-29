import React, { useEffect, useState } from "react";
import axios from "axios";

function EmployeeDailyStatus() {
  const [employee, setEmployee] = useState({});
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  // ================= FETCH EMPLOYEE =================

  useEffect(() => {
    fetchEmployee();
  }, []);

  const fetchEmployee = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      console.log("Logged user:", user);

      if (!user) {
        setLoading(false);
        return;
      }

      // ✅ FIXED API URL (IMPORTANT)

      const res = await axios.get(`http://localhost:5000/employees/${user.id}`);

      console.log("Employee data:", res.data);

      setEmployee(res.data);
      setLoading(false);
    } catch (err) {
      console.log("Fetch employee error:", err);
      setLoading(false);
    }
  };

  // ================= SUBMIT STATUS =================

  const submitStatus = async () => {
    try {
      if (!projectName.trim() || !description.trim()) {
        alert("Please fill all fields");
        return;
      }

      await axios.post("http://localhost:5000/api/daily-status", {
        emp_id: employee.emp_id,
        project_name: projectName,
        subtask: description,
      });

      alert("Daily status submitted successfully");

      setProjectName("");
      setDescription("");
    } catch (err) {
      console.log(err);

      if (err.response && err.response.data.message) {
        alert(err.response.data.message);
      } else {
        alert("Error submitting status");
      }
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <h2 className="text-lg font-semibold">Loading employee details...</h2>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded shadow max-w-3xl mx-auto">
      {/* ================= TITLE ================= */}

      <h2 className="text-2xl font-bold mb-6 text-blue-700">
        Daily Status Update
      </h2>

      {/* ================= EMPLOYEE DETAILS ================= */}

      <div className="mb-6 p-4 bg-gray-100 rounded border">
        <h3 className="font-semibold mb-3 text-gray-700">Employee Details</h3>

        <p className="mb-2">
          Name :<b className="ml-2 text-blue-600">{employee.name || "N/A"}</b>
        </p>

        <p className="mb-2">
          Employee ID :
          <b className="ml-2 text-blue-600">{employee.emp_id || "N/A"}</b>
        </p>

        <p>
          Department :
          <b className="ml-2 text-blue-600">{employee.department || "N/A"}</b>
        </p>
      </div>

      {/* ================= PROJECT NAME ================= */}

      <div className="mb-4">
        <label className="block mb-1 font-medium">Project Name</label>

        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter project name"
        />
      </div>

      {/* ================= DESCRIPTION ================= */}

      <div className="mb-6">
        <label className="block mb-1 font-medium">Description</label>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="4"
          className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter work description"
        />
      </div>

      {/* ================= BUTTON ================= */}

      <button
        onClick={submitStatus}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
      >
        Submit Daily Status
      </button>
    </div>
  );
}

export default EmployeeDailyStatus;
