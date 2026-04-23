import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function CreateEmployee() {
  const navigate = useNavigate();
  const { id } = useParams(); // edit mode

  const [emp_id, setEmpId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] = useState("employee");
  const [department, setDepartment] = useState("");
  const [subDepartment, setSubDepartment] = useState("");
  const [employeeType, setEmployeeType] = useState("");

  // LOAD DATA FOR EDIT
  useEffect(() => {
    if (id) {
      axios.get(`http://localhost:5000/employees/${id}`).then((res) => {
        const data = res.data;

        setEmpId(data.emp_id || "");
        setName(data.name || "");
        setEmail(data.email || "");
        setRole(data.role || "employee");
        setDepartment(data.department || "");
        setSubDepartment(data.subDepartment || "");
        setEmployeeType(data.employeeType || "");
      });
    }
  }, [id]);

  // SUBMIT
  const submitEmployee = async () => {
    try {
      if (id) {
        // UPDATE (password NOT required)
        await axios.put(`http://localhost:5000/employees/${id}`, {
          emp_id,
          name,
          email,
          role,
          department,
          employeeType,
          subDepartment,
        });

        alert("Employee Updated Successfully");
      } else {
        // CREATE
        if (!emp_id || !name || !email || !password) {
          alert("Please fill required fields");
          return;
        }

        await axios.post("http://localhost:5000/create-employees", {
          emp_id,
          name,
          email,
          password,
          role,
          department,
          employeeType,
          subDepartment,
        });

        alert("Employee Created Successfully");
      }

      navigate("/admin/employees");
    } catch (error) {
      console.log(error);
      alert("Error saving employee");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>{id ? "Edit Employee" : "Create Employee"}</h2>

      <input
        placeholder="Employee ID"
        value={emp_id}
        onChange={(e) => setEmpId(e.target.value)}
        style={input}
      />

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={input}
      />

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={input}
      />

      {/* password only for create */}
      {!id && (
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={input}
        />
      )}

      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        style={input}
      >
        <option value="employee">Employee</option>
        <option value="admin">Admin</option>
      </select>

      <select
        value={department}
        onChange={(e) => setDepartment(e.target.value)}
        style={input}
      >
        <option value="">Select Department</option>
        <option value="software">Software</option>
        <option value="networking">Networking</option>
        <option value="cloud">Cloud</option>
        <option value="hardware">Hardware</option>
        <option value="hr">HR</option>
        <option value="finance">Finance</option>
      </select>

      <select
        value={subDepartment}
        onChange={(e) => setSubDepartment(e.target.value)}
        style={input}
      >
        <option value="">Select Sub Department</option>
        <option value="frontend">Frontend</option>
        <option value="backend">Backend</option>
        <option value="fullstack">Fullstack</option>
        <option value="devops">DevOps</option>
        <option value="cloud">Cloud</option>
      </select>

      <select
        value={employeeType}
        onChange={(e) => setEmployeeType(e.target.value)}
        style={input}
      >
        <option value="">Select Employee Type</option>
        <option value="permanent">Permanent</option>
        <option value="temporary">Temporary</option>
        <option value="trainee">Trainee</option>
      </select>

      <button onClick={submitEmployee} style={btn}>
        {id ? "Update Employee" : "Create Employee"}
      </button>

      <button onClick={() => navigate("/admin/employees")} style={backBtn}>
        Back
      </button>
    </div>
  );
}

const input = {
  display: "block",
  margin: "10px 0",
  padding: "10px",
  width: "300px",
};

const btn = {
  padding: "10px 15px",
  backgroundColor: "green",
  color: "white",
  border: "none",
  marginRight: "10px",
  cursor: "pointer",
};

const backBtn = {
  padding: "10px 15px",
  backgroundColor: "#1976d2",
  color: "white",
  border: "none",
  cursor: "pointer",
};

export default CreateEmployee;
