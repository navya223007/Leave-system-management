import React, { useEffect, useState } from "react";
import axios from "axios";

function EmployeeDailyStatusReport() {
  const [statusList, setStatusList] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("all");

  const [viewText, setViewText] = useState("");
  const [showViewModal, setShowViewModal] = useState(false);

  const [editId, setEditId] = useState(null);
  const [editProject, setEditProject] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));

  // Fetch status
  const fetchStatus = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/daily-status/report",
        {
          params: {
            emp_id: user.emp_id,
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
    fetchStatus();
  }, [selectedMonth, user.emp_id]);

  // View
  const handleView = (text) => {
    setViewText(text);
    setShowViewModal(true);
  };

  // Edit
  const handleEdit = (item) => {
    setEditId(item.id);
    setEditProject(item.project_name);
    setEditDescription(item.subtask);
    setShowEditModal(true);
  };

  // Update
  const handleUpdate = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/daily-status/update/${editId}`,
        {
          project_name: editProject,
          subtask: editDescription,
        },
      );

      alert("Status updated successfully");

      setShowEditModal(false);
      fetchStatus();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">My Daily Status Report</h2>

      {/* Month Dropdown */}
      <div className="mb-4">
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
            <th className="p-2 border">Project</th>
            <th className="p-2 border">Description</th>
            <th className="p-2 border">Date</th>
            <th className="p-2 border">Action</th>
          </tr>
        </thead>

        <tbody>
          {statusList.map((item) => (
            <tr key={item.id}>
              <td className="p-2 border">{item.project_name}</td>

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

              <td className="p-2 border text-center space-x-2">
                <button
                  onClick={() => handleView(item.subtask)}
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                >
                  View
                </button>

                <button
                  onClick={() => handleEdit(item)}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* View Modal */}
      {showViewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-lg font-bold mb-3">Full Description</h3>

            <p className="whitespace-pre-wrap">{viewText}</p>

            <button
              onClick={() => setShowViewModal(false)}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded w-[900px] max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Edit Status</h3>

            <input
              type="text"
              value={editProject}
              onChange={(e) => setEditProject(e.target.value)}
              className="border p-2 w-full mb-4"
              placeholder="Project Name"
            />

            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="border p-2 w-full"
              rows="8"
              placeholder="Description"
            />

            <div className="flex gap-2 mt-5">
              <button
                onClick={handleUpdate}
                className="bg-blue-600 text-white px-5 py-2 rounded"
              >
                Update
              </button>

              <button
                onClick={() => setShowEditModal(false)}
                className="bg-gray-600 text-white px-5 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDailyStatusReport;
