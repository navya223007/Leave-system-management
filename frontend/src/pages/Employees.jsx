import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/bgimage/emp.jpg";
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
      <div style={styles.overlay}></div>

      <div style={styles.card}>
        {/* HEADER */}
        <div style={styles.header}>
          <h2 style={styles.title}>Employee List</h2>

          <button
            onClick={() => navigate("/admin/create-employees")}
            style={styles.createBtn}
          >
            + Create Employee
          </button>
        </div>

        {/* TABLE */}
        <div className="w-full overflow-x-auto">
          <table className="w-full bg-white border rounded-xl">
            <thead className="bg-blue-500 text-white">
              <tr>
                <th className="px-4 py-3 border">Emp ID</th>
                <th className="px-4 py-3 border">Name</th>
                <th className="px-4 py-3 border">Email</th>
                <th className="px-4 py-3 border">Role</th>
                <th className="px-4 py-3 border">Department</th>
                <th className="px-4 py-3 border">Sub Department</th>
                <th className="px-4 py-3 border">Employee Type</th>
                <th className="px-4 py-3 border">Actions</th>
              </tr>
            </thead>

            <tbody>
              {employees.length > 0 ? (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 border">{emp.emp_id}</td>

                    <td className="px-4 py-3 border">{emp.name}</td>

                    <td className="px-4 py-3 border">{emp.email}</td>

                    <td className="px-4 py-3 border">{emp.role}</td>

                    <td className="px-4 py-3 border">{emp.department}</td>

                    <td className="px-4 py-3 border">{emp.subDepartment}</td>

                    <td className="px-4 py-3 border">{emp.employeeType}</td>

                    {/* ACTIONS */}
                    <td className="px-4 py-3 border">
                      <div
                        className="
                        flex
                        flex-col
                        sm:flex-row
                        sm:flex-nowrap
                        gap-2
                        whitespace-nowrap
                      "
                      >
                        {/* VIEW */}
                        <button
                          title="View"
                          onClick={() =>
                            navigate(`/admin/employees/view/${emp.id}`)
                          }
                          className="
                          group
                          flex items-center
                          justify-center
                          gap-2
                          w-full sm:w-auto
                          px-3 py-2
                          bg-sky-100 text-sky-600
                          rounded-lg
                          hover:bg-sky-200
                          transition
                        "
                        >
                          <FaEye />

                          <span className="hidden sm:inline group-hover:inline">
                            View
                          </span>
                        </button>

                        {/* EDIT */}
                        <button
                          title="Edit"
                          onClick={() =>
                            navigate(`/admin/employees/edit/${emp.id}`)
                          }
                          className="
                          group
                          flex items-center
                          justify-center
                          gap-2
                          w-full sm:w-auto
                          px-3 py-2
                          bg-amber-100 text-amber-600
                          rounded-lg
                          hover:bg-amber-200
                          transition
                        "
                        >
                          <FaEdit />

                          <span className="hidden sm:inline group-hover:inline">
                            Edit
                          </span>
                        </button>

                        {/* DELETE */}
                        <button
                          title="Delete"
                          onClick={() => handleDelete(emp.id)}
                          className="
                          group
                          flex items-center
                          justify-center
                          gap-2
                          w-full sm:w-auto
                          px-3 py-2
                          bg-rose-100 text-rose-600
                          rounded-lg
                          hover:bg-rose-200
                          transition
                        "
                        >
                          <FaTrash />

                          <span className="hidden sm:inline group-hover:inline">
                            Delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-6">
                    No Employees Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* BACK BUTTON */}
        <div style={styles.backWrapper}>
          <button
            onClick={() => navigate("/admin/dashboard")}
            style={styles.backBtn}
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
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative",

    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",

    padding: "20px",
    boxSizing: "border-box",

    overflowY: "auto",
  },

  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.55)",
    zIndex: 1,
  },

  card: {
    position: "relative",
    zIndex: 2,

    width: "100%",
    maxWidth: "1200px",

    background: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(10px)",

    borderRadius: "15px",
    padding: "25px",

    boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: "20px",
  },

  title: {
    color: "white",
    fontSize: "24px",
    fontWeight: "bold",
  },

  createBtn: {
    padding: "10px 18px",
    background: "linear-gradient(45deg,#00c853,#64dd17)",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  backWrapper: {
    marginTop: "20px",
  },

  backBtn: {
    padding: "10px 15px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
};
