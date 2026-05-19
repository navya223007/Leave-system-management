import React, { useEffect, useState } from "react";
import { FaCheckCircle, FaTimesCircle, FaDownload } from "react-icons/fa";

function MyProfile() {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  const empId = localStorage.getItem("emp_id");

  useEffect(() => {
    if (!empId) {
      console.log("❌ emp_id not found in localStorage");
      setLoading(false);
      return;
    }

    fetchEmployee();
  }, [empId]);

  const fetchEmployee = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:8000/api/personal-details/${empId}`,
      );

      if (!res.ok) {
        console.log("API Error:", res.status);
        setLoading(false);
        return;
      }

      const data = await res.json();
      setEmployee(data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB");
  };

  const handleDownload = () => {
    if (!empId) return;

    window.open(
      `http://localhost:8000/api/download-employee/${empId}`,
      "_blank",
    );
  };

  return (
    <div className="page">
      <div className="cardBox">
        <h3>My Profile</h3>

        <div className="table-responsive customTable">
          <table className="table align-middle employeeTable mb-0">
            <thead>
              <tr>
                <th>Employee</th>
                <th>DOB</th>
                <th>DOJ</th>
                <th>Aadhaar</th>
                <th>Aadhaar File</th>
                <th>PAN</th>
                <th>PAN File</th>
                <th>Bank</th>
                <th>Bank File</th>
                <th>IFSC</th>
                <th>Download</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="11" className="text-center">
                    Loading...
                  </td>
                </tr>
              ) : employee ? (
                <tr key={employee.emp_id}>
                  <td>
                    <div className="employeeInfo">
                      <div className="avatar">
                        {(employee.emp_name || "E").charAt(0)}
                      </div>
                      <div>
                        <div className="empName">{employee.emp_name}</div>
                        <div className="empId">{employee.emp_id}</div>
                      </div>
                    </div>
                  </td>

                  <td>{formatDate(employee.date_of_birth)}</td>
                  <td>{formatDate(employee.date_of_joining)}</td>

                  <td>
                    {employee.aadhaar_number ? (
                      <span className="verifiedText">
                        <FaCheckCircle /> Added
                      </span>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle /> Not Added
                      </span>
                    )}
                  </td>

                  <td>
                    {employee.aadhaar_file ? (
                      <a
                        href={`http://localhost:8000/uploads/aadhaar/${employee.aadhaar_file}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View File
                      </a>
                    ) : (
                      "No File"
                    )}
                  </td>

                  <td>
                    {employee.pan_number ? (
                      <span className="verifiedText">
                        <FaCheckCircle /> Added
                      </span>
                    ) : (
                      "Not Added"
                    )}
                  </td>

                  <td>
                    {employee.pan_file ? (
                      <a
                        href={`http://localhost:8000/uploads/pan/${employee.pan_file}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View File
                      </a>
                    ) : (
                      "No File"
                    )}
                  </td>

                  <td>
                    {employee.bank_account_number ? "Added" : "Not Added"}
                  </td>

                  <td>
                    {employee.bank_file ? (
                      <a
                        href={`http://localhost:8000/uploads/bank/${employee.bank_file}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View File
                      </a>
                    ) : (
                      "No File"
                    )}
                  </td>

                  <td>{employee.ifsc_code || "-"}</td>

                  <td>
                    <button className="downloadBtn" onClick={handleDownload}>
                      <FaDownload /> Download
                    </button>
                  </td>
                </tr>
              ) : (
                <tr>
                  <td colSpan="11" className="text-center">
                    No Employee Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
