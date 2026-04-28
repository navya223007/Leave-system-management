import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";

function Employees() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);

  // LOAD EMPLOYEES
  const loadEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/employees-reports");
      setEmployees(res.data);
    } catch (error) {
      console.log("Error fetching employees:", error);
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!id) {
      alert("Invalid ID");
      return;
    }

    const confirmDelete = window.confirm("Are you sure you want to delete?");

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/employees/${id}`);

      alert("Deleted successfully");
      loadEmployees();
    } catch (err) {
      console.log(err);
      alert("Delete failed");
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  return (
    <div style={styles.pageContainer}>
      {/* Animated Shapes */}
      <div style={styles.shape1}></div>
      <div style={styles.shape2}></div>
      <div style={styles.shape3}></div>

      <div style={styles.content}>
        {/* HEADER */}
        <div style={styles.header}>
          <h2 style={styles.title}>Employee List</h2>

          <button
            onClick={() => navigate("/admin/create-employees")}
            className="btn btn-success"
          >
            + Create Employee
          </button>
        </div>

        {/* TABLE */}
        <div className="table-responsive" style={styles.tableBox}>
          <table className="table table-bordered table-hover text-nowrap bg-white">
            <thead className="table-primary">
              <tr>
                <th>Emp ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Sub Department</th>
                <th>Employee Type</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {employees.length > 0 ? (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.emp_id}</td>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.role}</td>
                    <td>{emp.department}</td>
                    <td>{emp.subDepartment}</td>
                    <td>{emp.employeeType}</td>

                    <td>
                      <button
                        onClick={() =>
                          navigate(`/admin/employees/view/${emp.id}`)
                        }
                        className="btn btn-sm btn-primary me-2"
                      >
                        <FaEye />
                      </button>

                      <button
                        onClick={() =>
                          navigate(`/admin/employees/edit/${emp.id}`)
                        }
                        className="btn btn-sm btn-warning me-2"
                      >
                        <FaEdit />
                      </button>

                      <button
                        onClick={() => handleDelete(emp.id)}
                        className="btn btn-sm btn-danger"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center">
                    No Employees Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* BACK BUTTON */}
        <div className="mt-3">
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="btn btn-secondary"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default Employees;

const styles = {
  pageContainer: {
    minHeight: "100vh",
    position: "relative",
    overflow: "hidden",

    background: "linear-gradient(135deg, #0f172a, #1e3a8a, #2563eb)",

    padding: "20px",
  },

  content: {
    position: "relative",
    zIndex: 2,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
    flexWrap: "wrap",
  },

  title: {
    color: "white",
    fontSize: "24px",
    fontWeight: "bold",
  },

  tableBox: {
    background: "rgba(255,255,255,0.95)",
    padding: "15px",
    borderRadius: "12px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
  },

  shape1: {
    position: "absolute",
    width: "180px",
    height: "180px",
    background: "#38bdf8",
    borderRadius: "50%",
    top: "10%",
    left: "5%",
    opacity: 0.3,
    animation: "float 6s ease-in-out infinite",
  },

  shape2: {
    position: "absolute",
    width: "220px",
    height: "220px",
    background: "#a78bfa",
    borderRadius: "50%",
    bottom: "10%",
    right: "5%",
    opacity: 0.3,
    animation: "float 8s ease-in-out infinite",
  },

  shape3: {
    position: "absolute",
    width: "140px",
    height: "140px",
    background: "#34d399",
    borderRadius: "50%",
    top: "50%",
    right: "25%",
    opacity: 0.3,
    animation: "float 7s ease-in-out infinite",
  },
};
