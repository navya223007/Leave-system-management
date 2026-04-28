import React, { useEffect, useState } from "react";
import axios from "axios";

function ReportTable({ role }) {
  const user = JSON.parse(localStorage.getItem("user"));

  const [reports, setReports] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [empId, setEmpId] = useState("all");
  const [month, setMonth] = useState("all");
  const [status, setStatus] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const reportsPerPage = 10;

  // ================= FETCH EMPLOYEES =================

  const fetchEmployees = async () => {
    if (role === "admin") {
      try {
        const res = await axios.get("http://localhost:5000/employees-reports");
        setEmployees(res.data);
      } catch (err) {
        console.log(err);
      }
    }
  };

  // ================= FETCH REPORT =================

  const fetchReports = async () => {
    try {
      const empIdToSend = role === "employee" ? user.emp_id : empId;

      const res = await axios.get("http://localhost:5000/api/leaves/report", {
        params: {
          role: role,
          emp_id: empIdToSend,
          month: month,
          status: status,
        },
      });

      setReports(res.data);
      setCurrentPage(1);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchReports();
  }, [empId, month, status]);

  // ================= PAGINATION =================

  const indexOfLast = currentPage * reportsPerPage;
  const indexOfFirst = indexOfLast - reportsPerPage;

  const currentReports = reports.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(reports.length / reportsPerPage);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // ================= STATUS STYLE =================

  const getStatusClass = (status) => {
    if (status === "approved") return "bg-green-600";

    if (status === "rejected") return "bg-red-600";

    return "bg-orange-500";
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-blue-900 to-blue-600 px-4 sm:px-6 lg:px-8 py-6">
      {/* TITLE */}

      <h2 className="text-white text-2xl font-bold mb-6">Reports</h2>

      {/* FILTER CARD */}

      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* EMPLOYEE */}

          {role === "admin" && (
            <div>
              <label className="font-semibold text-gray-700">Employee</label>

              <select
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                className="w-full mt-1 p-2 border rounded-lg"
              >
                <option value="all">All Employees</option>

                {employees.map((emp) => (
                  <option key={emp.emp_id} value={emp.emp_id}>
                    {emp.name} ({emp.emp_id})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* MONTH */}

          <div>
            <label className="font-semibold text-gray-700">Month</label>

            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full mt-1 p-2 border rounded-lg"
            >
              <option value="all">All Months</option>

              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString("default", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
          </div>

          {/* STATUS */}

          <div>
            <label className="font-semibold text-gray-700">Status</label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full mt-1 p-2 border rounded-lg"
            >
              <option value="all">All Status</option>

              <option value="pending">Pending</option>

              <option value="approved">Approved</option>

              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="w-full overflow-x-auto bg-white rounded-xl shadow-lg">
        <table className="min-w-full border border-gray-200 text-sm whitespace-nowrap">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="p-3 border">Emp ID</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Department</th>
              <th className="p-3 border">Leave Type</th>
              <th className="p-3 border">Applied Time</th>
              <th className="p-3 border">Reason</th>
              <th className="p-3 border">Date</th>
              <th className="p-3 border">Status</th>
              <th className="p-3 border">Accepted Time</th>
              <th className="p-3 border">Rejected Reason</th>
            </tr>
          </thead>

          <tbody>
            {currentReports.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center p-4">
                  No records found
                </td>
              </tr>
            ) : (
              currentReports.map((r) => (
                <tr key={r.id} className="hover:bg-gray-100">
                  <td className="p-2 border">{r.emp_id}</td>

                  <td className="p-2 border">{r.name}</td>

                  <td className="p-2 border">{r.department}</td>

                  <td className="p-2 border">{r.leave_type}</td>

                  <td className="p-2 border">
                    {r.created_at
                      ? new Date(r.created_at).toLocaleString()
                      : "-"}
                  </td>

                  <td className="p-2 border">
                    {r.reason_text || r.reason_type}
                  </td>

                  <td className="p-2 border">
                    {r.date ? new Date(r.date).toLocaleDateString() : "-"}
                  </td>

                  <td className="p-2 border">
                    <span
                      className={`text-white px-3 py-1 rounded font-bold ${getStatusClass(
                        r.status,
                      )}`}
                    >
                      {r.status}
                    </span>
                  </td>

                  <td className="p-2 border">
                    {r.status === "approved"
                      ? new Date(r.created_at).toLocaleString()
                      : "-"}
                  </td>

                  <td className="p-2 border">{r.reject_reason || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}

      <div className="flex flex-wrap justify-center items-center gap-4 mt-6 text-white font-semibold">
        <button
          onClick={prevPage}
          disabled={currentPage === 1}
          className="bg-white text-blue-700 px-4 py-2 rounded-lg shadow"
        >
          ⬅ Prev
        </button>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={nextPage}
          disabled={currentPage === totalPages}
          className="bg-white text-blue-700 px-4 py-2 rounded-lg shadow"
        >
          Next ➡
        </button>
      </div>
    </div>
  );
}

export default ReportTable;
