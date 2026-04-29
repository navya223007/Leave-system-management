import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminEmployeeStatus() {
  const [statusList, setStatusList] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [selectedEmp, setSelectedEmp] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");

  const [viewText, setViewText] = useState("");
  const [showModal, setShowModal] = useState(false);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/employees-reports");
      setEmployees(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch status
  const fetchStatus = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/daily-status/report",
        {
          params: {
            emp_id: selectedEmp,
            month: selectedMonth,
          },
        },
      );

      setStatusList(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [selectedEmp, selectedMonth]);

  const handleView = (text) => {
    setViewText(text);
    setShowModal(true);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Employee Daily Status Report</h2>

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        {/* Employee Dropdown */}
        <select
          value={selectedEmp}
          onChange={(e) => setSelectedEmp(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="all">All Employees</option>

          {employees.map((emp) => (
            <option key={emp.emp_id} value={emp.emp_id}>
              {emp.emp_id} - {emp.name}
            </option>
          ))}
        </select>

        {/* Month Dropdown */}
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="all">All Months</option>
          <option value="1">January</option>
          <option value="2">February</option>
          <option value="3">March</option>
          <option value="4">April</option>
          <option value="5">May</option>
          <option value="6">June</option>
          <option value="7">July</option>
          <option value="8">August</option>
          <option value="9">September</option>
          <option value="10">October</option>
          <option value="11">November</option>
          <option value="12">December</option>
        </select>
      </div>

      {/* Table */}
      <table className="w-full border">
        <thead>
          <tr className="bg-blue-600 text-white">
            <th className="p-2 border">Employee ID</th>
            <th className="p-2 border">Name</th>
            <th className="p-2 border">Department</th>
            <th className="p-2 border">Project</th>
            <th className="p-2 border">Description</th>
            <th className="p-2 border">Date</th>
            <th className="p-2 border">Action</th>
          </tr>
        </thead>

        <tbody>
          {statusList.map((item) => (
            <tr key={item.id}>
              <td className="p-2 border">{item.emp_id}</td>
              <td className="p-2 border">{item.name}</td>
              <td className="p-2 border">{item.department}</td>
              <td className="p-2 border">{item.project_name}</td>

              {/* 2 line description */}
              <td className="p-2 border">
                <div
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {item.subtask}
                </div>
              </td>

              <td className="p-2 border">
                {new Date(item.status_date).toLocaleDateString()}
              </td>

              {/* Separate View Button */}
              <td className="p-2 border text-center">
                <button
                  onClick={() => handleView(item.subtask)}
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-lg font-bold mb-3">Full Description</h3>

            <p className="whitespace-pre-wrap">{viewText}</p>

            <button
              onClick={() => setShowModal(false)}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEmployeeStatus;
