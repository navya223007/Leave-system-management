import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";

function Employees() {
  const API = `http://${window.location.hostname}:8000`;

  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);

  // ================= PAGINATION ADDED =================
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(employees.length / itemsPerPage);

  const paginatedEmployees = employees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const goPrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const goNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  // reset page when data changes
  useEffect(() => {
    setCurrentPage(1);
  }, [employees]);

  // ====================================================

  // DELETE
  const handleDelete = async (id) => {
    if (!id) {
      alert("Invalid ID");
      return;
    }

    const confirmDelete = window.confirm("Are you sure you want to delete?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`${API}/employees/${id}`);

      alert("Deleted successfully");

      const res = await axios.get(`${API}/employees-reports`);
      setEmployees(res.data);
    } catch (err) {
      console.log(err);

      if (err.response?.status === 403) {
        alert("Session expired");
        navigate("/");
      } else {
        alert("Delete failed");
      }
    }
  };

  // LOAD
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const res = await axios.get(`${API}/employees-reports`);
        setEmployees(res.data);
      } catch (error) {
        console.log("Error fetching employees:", error);

        if (error.response?.status === 403) {
          alert("Session expired. Please login again.");
          navigate("/");
        }
      }
    };

    loadEmployees();
  }, []);

  // ROW COLORS (UNCHANGED)
  const getRowStyle = (empId) => {
    if (!empId) return {};

    if (empId.startsWith("ADMIN")) {
      return {
        background:
          "linear-gradient(90deg, rgba(239,68,68,0.18), rgba(220,38,38,0.10))",
        color: "#7f1d1d",
        borderLeft: "8px solid #dc2626",
      };
    }

    if (empId.startsWith("EMP")) {
      return {
        background:
          "linear-gradient(90deg, rgba(59,130,246,0.18), rgba(37,99,235,0.10))",
        color: "#1e3a8a",
        borderLeft: "8px solid #2563eb",
      };
    }

    if (empId.startsWith("SES-SE")) {
      return {
        background:
          "linear-gradient(90deg, rgba(139,92,246,0.18), rgba(124,58,237,0.10))",
        color: "#5b21b6",
        borderLeft: "8px solid #7c3aed",
      };
    }

    if (empId.startsWith("SES-TE")) {
      return {
        background:
          "linear-gradient(90deg, rgba(16,185,129,0.18), rgba(5,150,105,0.10))",
        color: "#065f46",
        borderLeft: "8px solid #059669",
      };
    }

    if (empId.startsWith("SES-HR")) {
      return {
        background:
          "linear-gradient(90deg, rgba(78, 70, 57, 0.18), rgba(217,119,6,0.10))",
        color: "#92400e",
        borderLeft: "8px solid #d97706",
      };
    }

    if (empId.startsWith("SES-TST")) {
      return {
        background:
          "linear-gradient(90deg, rgba(236,72,153,0.18), rgba(219,39,119,0.10))",
        color: "#9d174d",
        borderLeft: "8px solid #db2777",
      };
    }

    return {};
  };

  return (
    <>
      <style>{`
        tbody tr td {
          background: transparent !important;
        }
      `}</style>

      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-blue-600 p-4 md:p-6 lg:p-8 xl:p-10">
        <div className="relative z-10 max-w-7xl mx-auto">
          {/* HEADER */}
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-bold">Employee List</h2>
          </div>

          {/* TABLE */}
          <div className="bg-white bg-opacity-95 p-4 rounded-4 shadow-lg overflow-x-auto">
            <table
              className="table text-nowrap w-full align-middle"
              style={{ borderCollapse: "separate", borderSpacing: "0 12px" }}
            >
              <thead className="table-primary">
                <tr>
                  <th>Emp ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Password</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Sub Department</th>
                  <th>Employee Type</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedEmployees.length > 0 ? (
                  paginatedEmployees.map((emp) => (
                    <tr key={emp.id} style={getRowStyle(emp.emp_id)}>
                      <td>{emp.emp_id}</td>
                      <td>{emp.name}</td>
                      <td>{emp.email}</td>
                      <td>{emp.password}</td>
                      <td>{emp.role}</td>
                      <td>{emp.department}</td>
                      <td>{emp.subDepartment}</td>
                      <td>{emp.employeeType}</td>

                      <td>
                        <div className="d-flex gap-2 justify-content-center">
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() =>
                              navigate(`/admin/employees/view/${emp.id}`)
                            }
                          >
                            <FaEye />
                          </button>

                          <button
                            className="btn btn-warning btn-sm"
                            onClick={() =>
                              navigate(`/admin/employees/edit/${emp.id}`)
                            }
                          >
                            <FaEdit />
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(emp.id)}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="text-center">
                      No Employees Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* ================= PAGINATION UI ================= */}
          {employees.length > 0 && (
            <div className="d-flex justify-content-center align-items-center gap-3 mt-3">
              <button
                className="btn btn-secondary btn-sm"
                onClick={goPrev}
                disabled={currentPage === 1}
              >
                Prev
              </button>

              <span className="text-white fw-bold">
                Page {currentPage} of {totalPages}
              </span>

              <button
                className="btn btn-secondary btn-sm"
                onClick={goNext}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}

          {/* BACK */}
          <div className="mt-4">
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="btn btn-secondary"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default Employees;
