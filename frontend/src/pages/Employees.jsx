import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";

function Employees() {
  const API = `http://${window.location.hostname}:8000`;

  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);

  // ✅ DELETE EMPLOYEE
  const handleDelete = async (id) => {
    if (!id) {
      alert("Invalid ID");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete?"
    );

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

  // ✅ LOAD EMPLOYEES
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

  // ✅ FULL ROW COLORS
  const getRowStyle = (empId) => {
    if (!empId) return {};

    // ADMIN
    if (empId.startsWith("ADMIN")) {
      return {
        background:
          "linear-gradient(90deg, rgba(239,68,68,0.18), rgba(220,38,38,0.10))",
        color: "#7f1d1d",
        borderLeft: "8px solid #dc2626",
      };
    }

    // EMP
    if (empId.startsWith("EMP")) {
      return {
        background:
          "linear-gradient(90deg, rgba(59,130,246,0.18), rgba(37,99,235,0.10))",
        color: "#1e3a8a",
        borderLeft: "8px solid #2563eb",
      };
    }

    // SES-SE
    if (empId.startsWith("SES-SE")) {
      return {
        background:
          "linear-gradient(90deg, rgba(139,92,246,0.18), rgba(124,58,237,0.10))",
        color: "#5b21b6",
        borderLeft: "8px solid #7c3aed",
      };
    }

    // SES-TE
    if (empId.startsWith("SES-TE")) {
      return {
        background:
          "linear-gradient(90deg, rgba(16,185,129,0.18), rgba(5,150,105,0.10))",
        color: "#065f46",
        borderLeft: "8px solid #059669",
      };
    }

    // SES-HR
    if (empId.startsWith("SES-HR")) {
      return {
        background:
          "linear-gradient(90deg, rgba(78, 70, 57, 0.18), rgba(217,119,6,0.10))",
        color: "#92400e",
        borderLeft: "8px solid #d97706",
      };
    }

    // SES-TST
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
      <style>
        {`
        tbody tr td {
          background: transparent !important;
        }
      `}
      </style>

      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-blue-600 p-4 md:p-6 lg:p-8 xl:p-10">

        {/* ANIMATED CIRCLES */}
        <div className="absolute w-24 h-24 md:w-32 md:h-32 xl:w-40 xl:h-40 bg-sky-400 rounded-full top-10 left-5 opacity-30 animate-pulse"></div>

        <div className="absolute w-32 h-32 md:w-44 md:h-44 xl:w-52 xl:h-52 bg-purple-400 rounded-full bottom-10 right-5 opacity-30 animate-pulse"></div>

        <div className="absolute w-20 h-20 md:w-28 md:h-28 xl:w-36 xl:h-36 bg-green-400 rounded-full top-1/2 right-1/4 opacity-30 animate-pulse"></div>

        <div className="relative z-10 max-w-7xl mx-auto">

          {/* HEADER */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">

            <h2 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-center">
              Employee List
            </h2>

            <button
              onClick={() => navigate("/admin/create-employees")}
              className="btn btn-success px-4 py-2 text-sm md:text-base xl:text-lg"
            >
              + Create Employee
            </button>
          </div>

          {/* TABLE */}
          <div className="bg-white bg-opacity-95 p-4 lg:p-6 xl:p-8 rounded-4 shadow-lg overflow-x-auto">

            <table
              className="table text-nowrap w-full align-middle"
              style={{
                borderCollapse: "separate",
                borderSpacing: "0 12px",
              }}
            >
              <thead className="table-primary">
                <tr>
                  <th className="px-2 py-2 px-md-3 py-md-3 small">
                    Emp ID
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small">
                    Name
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small">
                    Email
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small">
                    Password
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small">
                    Role
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small">
                    Department
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small hidden lg:table-cell">
                    Sub Department
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small hidden md:table-cell">
                    Employee Type
                  </th>

                  <th className="px-2 py-2 px-md-3 py-md-3 small text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {employees.length > 0 ? (
                  employees.map((emp) => (
                    <tr
                      key={emp.id}
                      style={{
                        ...getRowStyle(emp.emp_id),
                        transition: "all 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.01)";
                        e.currentTarget.style.boxShadow =
                          "0 10px 25px rgba(0,0,0,0.15)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >

                      {/* EMP ID */}
                      <td
                        className="fw-bold px-2 py-2 px-md-3 py-md-3 small"
                        style={{
                          borderTopLeftRadius: "14px",
                          borderBottomLeftRadius: "14px",
                        }}
                      >
                        {emp.emp_id}
                      </td>

                      {/* NAME */}
                      <td className="px-2 py-2 px-md-3 py-md-3 small fw-semibold">
                        {emp.name}
                      </td>

                      {/* EMAIL */}
                      <td className="px-2 py-2 px-md-3 py-md-3 small">
                        {emp.email}
                      </td>

                      {/* PASSWORD */}
                      <td className="px-2 py-2 px-md-3 py-md-3 small fw-bold">
                        {emp.password}
                      </td>

                      {/* ROLE */}
                      <td className="px-2 py-2 px-md-3 py-md-3 small">
                        {emp.role}
                      </td>

                      {/* DEPARTMENT */}
                      <td className="px-2 py-2 px-md-3 py-md-3 small">
                        {emp.department}
                      </td>

                      {/* SUB DEPARTMENT */}
                      <td className="px-2 py-2 px-md-3 py-md-3 small hidden lg:table-cell">
                        {emp.subDepartment}
                      </td>

                      {/* EMPLOYEE TYPE */}
                      <td className="px-2 py-2 px-md-3 py-md-3 small hidden md:table-cell">
                        {emp.employeeType}
                      </td>

                      {/* ACTIONS */}
                      <td
                        className="px-2 py-2 px-md-3 py-md-3"
                        style={{
                          borderTopRightRadius: "14px",
                          borderBottomRightRadius: "14px",
                        }}
                      >
                        <div
                          className="d-flex justify-content-center flex-nowrap"
                          style={{
                            gap: "8px",
                            minWidth: "120px",
                          }}
                        >

                          {/* VIEW */}
                          <button
                            onClick={() =>
                              navigate(`/admin/employees/view/${emp.id}`)
                            }
                            className="btn btn-sm btn-primary d-flex align-items-center justify-content-center"
                            style={{
                              minWidth: "38px",
                              height: "38px",
                              borderRadius: "10px",
                            }}
                          >
                            <FaEye />
                          </button>

                          {/* EDIT */}
                          <button
                            onClick={() =>
                              navigate(`/admin/employees/edit/${emp.id}`)
                            }
                            className="btn btn-sm btn-warning d-flex align-items-center justify-content-center"
                            style={{
                              minWidth: "38px",
                              height: "38px",
                              borderRadius: "10px",
                            }}
                          >
                            <FaEdit />
                          </button>

                          {/* DELETE */}
                          <button
                            onClick={() => handleDelete(emp.id)}
                            className="btn btn-sm btn-danger d-flex align-items-center justify-content-center"
                            style={{
                              minWidth: "38px",
                              height: "38px",
                              borderRadius: "10px",
                            }}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="9"
                      className="text-center py-4 fw-bold"
                    >
                      No Employees Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* BACK BUTTON */}
          <div className="mt-4">
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="btn btn-secondary px-4 py-2 text-sm md:text-base xl:text-lg"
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