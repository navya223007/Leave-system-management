import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";

function Employees() {
  const API = `http://${window.location.hostname}:8000`;

  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);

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

  useEffect(() => {
    setCurrentPage(1);
  }, [employees]);

  const handleDelete = async (id) => {
    if (!id) return;

    const confirmDelete = window.confirm("Are you sure you want to delete?");
    if (!confirmDelete) return;

    await axios.delete(`${API}/employees/${id}`);
    const res = await axios.get(`${API}/employees-reports`);
    setEmployees(res.data);
  };

  useEffect(() => {
    const loadEmployees = async () => {
      const res = await axios.get(`${API}/employees-reports`);
      setEmployees(res.data);
    };

    loadEmployees();
  }, []);

  // ================= ROW COLORS (UNCHANGED) =================
  const getRowStyle = (empId) => {
    if (!empId) return {};

    if (empId.startsWith("ADMIN")) {
      return {
        background:
          "linear-gradient(90deg, rgba(239,68,68,0.18), rgba(220,38,38,0.10))",
        color: "inherit",
        borderLeft: "8px solid #dc2626",
      };
    }

    if (empId.startsWith("EMP")) {
      return {
        background:
          "linear-gradient(90deg, rgba(59,130,246,0.18), rgba(37,99,235,0.10))",
        color: "inherit",
        borderLeft: "8px solid #2563eb",
      };
    }

    if (empId.startsWith("SES-SE")) {
      return {
        background:
          "linear-gradient(90deg, rgba(139,92,246,0.18), rgba(124,58,237,0.10))",
        color: "inherit",
        borderLeft: "8px solid #7c3aed",
      };
    }

    if (empId.startsWith("SES-TE")) {
      return {
        background:
          "linear-gradient(90deg, rgba(16,185,129,0.18), rgba(5,150,105,0.10))",
        color: "inherit",
        borderLeft: "8px solid #059669",
      };
    }

    if (empId.startsWith("SES-HR")) {
      return {
        background:
          "linear-gradient(90deg, rgba(245,158,11,0.18), rgba(217,119,6,0.10))",
        color: "inherit",
        borderLeft: "8px solid #d97706",
      };
    }

    if (empId.startsWith("SES-TST")) {
      return {
        background:
          "linear-gradient(90deg, rgba(236,72,153,0.18), rgba(219,39,119,0.10))",
        color: "inherit",
        borderLeft: "8px solid #db2777",
      };
    }

    return { color: "inherit" };
  };

  return (
    <>
      {/* ONLY TEXT FIX - NO THEME CHANGE */}
      <style>{`
        tbody tr td {
          background: transparent !important;
          color: inherit !important;
        }

        table {
          color: inherit;
        }

        th {
          color: inherit;
          font-weight: 600;
        }

        .table-wrapper {
          background: var(--bs-body-bg, white);
        }
      `}</style>

      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-blue-600 p-4 md:p-6 lg:p-8 xl:p-10">
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-bold">Employee List</h2>
          </div>

          {/* TABLE */}
          <div className="bg-white bg-opacity-95 p-4 rounded-4 shadow-lg overflow-x-auto table-wrapper">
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
                          <button className="btn btn-primary btn-sm">
                            <FaEye />
                          </button>
                          <button className="btn btn-warning btn-sm">
                            <FaEdit />
                          </button>
                          <button className="btn btn-danger btn-sm">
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

          {/* PAGINATION */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            <button className="btn btn-secondary btn-sm" onClick={goPrev}>
              Prev
            </button>

            <span className="fw-bold text-white">
              Page {currentPage} of {totalPages}
            </span>

            <button className="btn btn-secondary btn-sm" onClick={goNext}>
              Next
            </button>
          </div>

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
