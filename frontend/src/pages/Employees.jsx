import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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

    const confirmDelete = window.confirm("Are you sure?");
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

  const btnView = {
    padding: "5px 10px",
    marginRight: "5px",
    backgroundColor: "#3498db",
    color: "white",
    border: "none",
    cursor: "pointer",
  };

  const btnEdit = {
    padding: "5px 10px",
    marginRight: "5px",
    backgroundColor: "#f39c12",
    color: "white",
    border: "none",
    cursor: "pointer",
  };

  const btnDelete = {
    padding: "5px 10px",
    backgroundColor: "#e74c3c",
    color: "white",
    border: "none",
    cursor: "pointer",
  };

  return (
    <div style={{ padding: "20px" }}>
      {/* TOP BAR */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2>Employee List</h2>

        <button
          onClick={() => navigate("/admin/create-employees")}
          style={{
            padding: "10px 15px",
            backgroundColor: "green",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          + Create Employee
        </button>
      </div>

      {/* TABLE */}
      <table
        border="1"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          textAlign: "center",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#f1f5f9" }}>
            <th>Emp ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Department</th>
            <th>Sub Department</th>
            <th>Employee Type</th>
            <th>Actions</th> {/* NEW */}
          </tr>
        </thead>

        <tbody>
          {employees && employees.length > 0 ? (
            employees.map((emp) => (
              <tr key={emp.id || emp.emp_id}>
                <td>{emp.emp_id}</td>
                <td>{emp.name}</td>
                <td>{emp.email}</td>
                <td>{emp.role}</td>
                <td>{emp.department}</td>
                <td>{emp.subDepartment}</td>
                <td>{emp.employeeType}</td>

                {/* ACTION BUTTONS */}
                <td>
                  <button
                    onClick={() => navigate(`/admin/employees/view/${emp.id}`)}
                    style={btnView}
                  >
                    View
                  </button>

                  <button
                    onClick={() => navigate(`/admin/employees/edit/${emp.id}`)}
                    style={btnEdit}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(emp.id)}
                    style={btnDelete}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8">No Employees Found</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* BACK BUTTON */}
      <div style={{ marginTop: "20px" }}>
        <button
          onClick={() => navigate("/admin/dashboard")}
          style={{
            padding: "10px 15px",
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          ← Back
        </button>
      </div>
    </div>
  );
}

export default Employees;
