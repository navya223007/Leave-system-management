import React, { useEffect, useState } from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaDownload,
  FaEye,
  FaEdit,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

function MyProfile() {
  const [employee, setEmployee] = useState(null);

  const [loading, setLoading] = useState(true);

  const empId = localStorage.getItem("emp_id");

  const [selectedEmp, setSelectedEmp] = useState(null);

  const [showAppraisal, setShowAppraisal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        if (!empId) {
          console.warn("No emp_id found in localStorage!");
          setLoading(false);
          return;
        }

        setLoading(true);

        const res = await fetch(
          `http://localhost:8000/api/personal-details/${empId}`,
        );

        if (!res.ok) {
          const errorData = await res.json();

          console.error("Server Responded With Error:", errorData);

          setEmployee(null);

          setLoading(false);

          return;
        }

        const data = await res.json();

        setEmployee(data);
      } catch (err) {
        console.error("Network/Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [empId]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";

    return new Date(dateStr).toLocaleDateString("en-GB");
  };

  const handleView = (emp) => {
    navigate(`/employee/my-details/read/${emp.emp_id}`);
  };

  const handleEdit = (emp) => {
    navigate(`/employee/my-details/edit/${emp.emp_id}`);
  };

  const handleDownload = () => {
    if (!empId) return;

    window.open(
      `http://localhost:8000/api/download-employee/${empId}`,
      "_blank",
    );
  };

  return (
    <>
      <div className="container-fluid px-0 py-2">
        <div className="card shadow-lg border-0 profileCard">
          <div className="card-body p-3 p-md-4">
            {/* HEADER */}

            <div className="profileHeader mb-4">
              <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div className="profileAvatar">
                    {employee?.emp_name?.charAt(0) || "E"}
                  </div>

                  <div>
                    <h3 className="mb-1 fw-bold profileTitle">My Profile</h3>

                    <p className="profileSubTitle mb-0">
                      Employee Personal Details
                    </p>
                  </div>
                </div>

                <button
                  className="btn btn-success downloadBtn"
                  onClick={handleDownload}
                >
                  <FaDownload />
                  Download
                </button>
              </div>
            </div>

            {/* TABLE */}

            <div className="table-responsive profileTableWrapper">
              <table className="table align-middle mb-0 profileTable">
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
                    <th>Actions</th>
                    <th>Appraisal</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="12" className="text-center py-5">
                        Loading...
                      </td>
                    </tr>
                  ) : employee ? (
                    <tr>
                      {/* EMPLOYEE */}

                      <td className="minCell">
                        <div className="d-flex align-items-center gap-2 employeeBox">
                          <div className="employeeAvatar">
                            {employee?.emp_name?.charAt(0) || "E"}
                          </div>

                          <div>
                            <div className="fw-bold text-nowrap employeeName">
                              {employee.emp_name}
                            </div>

                            <small className="employeeId">
                              {employee.emp_id}
                            </small>
                          </div>
                        </div>
                      </td>

                      {/* DOB */}

                      <td className="text-nowrap">
                        {formatDate(employee.date_of_birth)}
                      </td>

                      {/* DOJ */}

                      <td className="text-nowrap">
                        {formatDate(employee.date_of_joining)}
                      </td>

                      {/* AADHAAR */}

                      <td className="minCell">
                        {employee.aadhaar_number ? (
                          <span className="text-success fw-semibold small">
                            <FaCheckCircle className="me-1" />
                            {employee.aadhaar_number}
                          </span>
                        ) : (
                          <span className="text-danger fw-semibold small">
                            <FaTimesCircle className="me-1" />
                            Not Added
                          </span>
                        )}
                      </td>

                      {/* AADHAAR FILE */}

                      <td className="minCell">
                        {employee.aadhaar_file ? (
                          <div className="d-flex flex-column gap-2">
                            <img
                              src={`http://localhost:8000/uploads/aadhaar/${employee.aadhaar_file}`}
                              alt="aadhaar"
                              className="img-thumbnail fileImage"
                              onClick={() =>
                                window.open(
                                  `http://localhost:8000/uploads/aadhaar/${employee.aadhaar_file}`,
                                  "_blank",
                                )
                              }
                            />

                            <a
                              href={`http://localhost:8000/api/download-file/aadhaar/${employee.aadhaar_file}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              Download
                            </a>
                          </div>
                        ) : (
                          <span className="text-danger small">No File ❌</span>
                        )}
                      </td>

                      {/* PAN */}

                      <td className="minCell">
                        {employee.pan_number ? (
                          <span className="text-success fw-semibold small">
                            <FaCheckCircle className="me-1" />
                            {employee.pan_number}
                          </span>
                        ) : (
                          <span className="text-danger fw-semibold small">
                            <FaTimesCircle className="me-1" />
                            Not Added
                          </span>
                        )}
                      </td>

                      {/* PAN FILE */}

                      <td className="minCell">
                        {employee.pan_file ? (
                          <div className="d-flex flex-column gap-2">
                            <img
                              src={`http://localhost:8000/uploads/pan/${employee.pan_file}`}
                              alt="pan"
                              className="img-thumbnail fileImage"
                              onClick={() =>
                                window.open(
                                  `http://localhost:8000/uploads/pan/${employee.pan_file}`,
                                  "_blank",
                                )
                              }
                            />

                            <a
                              href={`http://localhost:8000/api/download-file/pan/${employee.pan_file}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              Download
                            </a>
                          </div>
                        ) : (
                          <span className="text-danger small">No File ❌</span>
                        )}
                      </td>

                      {/* BANK */}

                      <td className="minCell">
                        {employee.bank_account_number ? (
                          <span className="text-success fw-semibold small">
                            <FaCheckCircle className="me-1" />
                            {employee.bank_account_number}
                          </span>
                        ) : (
                          <span className="text-danger fw-semibold small">
                            <FaTimesCircle className="me-1" />
                            Not Added
                          </span>
                        )}
                      </td>

                      {/* BANK FILE */}

                      <td className="minCell">
                        {employee.bank_file ? (
                          <div className="d-flex flex-column gap-2">
                            <img
                              src={`http://localhost:8000/uploads/bank/${employee.bank_file}`}
                              alt="bank"
                              className="img-thumbnail fileImage"
                              onClick={() =>
                                window.open(
                                  `http://localhost:8000/uploads/bank/${employee.bank_file}`,
                                  "_blank",
                                )
                              }
                            />

                            <a
                              href={`http://localhost:8000/api/download-file/bank/${employee.bank_file}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              Download
                            </a>
                          </div>
                        ) : (
                          <span className="text-danger small">No File ❌</span>
                        )}
                      </td>

                      {/* IFSC */}

                      <td className="minCell">
                        {employee.ifsc_code ? (
                          <span className="text-success fw-semibold small">
                            <FaCheckCircle className="me-1" />
                            {employee.ifsc_code}
                          </span>
                        ) : (
                          <span className="text-danger fw-semibold small">
                            <FaTimesCircle className="me-1" />
                            Not Added
                          </span>
                        )}
                      </td>

                      {/* ACTIONS */}

                      <td className="minCell">
                        <div className="d-flex flex-wrap gap-2">
                          <button
                            className="btn btn-info btn-sm text-white"
                            onClick={() => handleView(employee)}
                          >
                            <FaEye />
                          </button>

                          <button
                            className="btn btn-warning btn-sm text-white"
                            onClick={() => handleEdit(employee)}
                          >
                            <FaEdit />
                          </button>
                        </div>
                      </td>

                      {/* APPRAISAL */}

                      <td className="minCell">
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setSelectedEmp(employee);
                            setShowAppraisal(true);
                          }}
                        >
                          Appraisal
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan="12" className="text-center py-5">
                        No Employee Data Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL */}

      {showAppraisal && selectedEmp && (
        <div
          className="modal fade show d-block"
          style={{
            background: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(3px)",
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Employee Appraisal</h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAppraisal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div className="largeAvatar">
                    {selectedEmp.emp_name?.charAt(0)}
                  </div>

                  <div>
                    <h5 className="mb-1 fw-bold">{selectedEmp.emp_name}</h5>

                    <small className="employeeId">{selectedEmp.emp_id}</small>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowAppraisal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSS */}

      <style>{`
/* =========================================================
   GLOBAL
========================================================= */

html,
body{
  overflow-x:hidden;
}

*{
  box-sizing:border-box;
}

/* =========================================================
   LIGHT MODE
========================================================= */

.bg-light{
  background:#f3f4f6 !important;
  color:#111827 !important;
}

.bg-light .profileCard{
  background:#ffffff !important;
  border:1px solid #e5e7eb !important;
  color:#111827 !important;
}

.bg-light .card-body{
  background:#ffffff !important;
  color:#111827 !important;
}

/* TEXT */

.bg-light .profileTitle,
.bg-light .employeeName,
.bg-light td,
.bg-light h1,
.bg-light h2,
.bg-light h3,
.bg-light h4,
.bg-light h5,
.bg-light h6,
.bg-light span,
.bg-light div,
.bg-light p{
  color:#111827 !important;
}

.bg-light .employeeId,
.bg-light .profileSubTitle{
  color:#6b7280 !important;
}

/* TABLE HEADER */

.bg-light .profileTable thead{
  background:linear-gradient(
    135deg,
    #2563eb,
    #3b82f6
  ) !important;
}

.bg-light .profileTable thead tr{
  background:transparent !important;
}

.bg-light .profileTable thead th{
  background:transparent !important;
  color:#ffffff !important;
  border:none !important;
  font-weight:700;
}

/* TABLE BODY */

.bg-light .profileTable tbody tr{
  background:#ffffff !important;
}

.bg-light .profileTable tbody td{
  background:#ffffff !important;
  color:#111827 !important;
  border-color:#e5e7eb !important;
}

.bg-light .profileTable tbody tr:hover td{
  background:#f8fafc !important;
}

/* MODAL */

.bg-light .modal-content{
  background:#ffffff !important;
  color:#111827 !important;
}

/* =========================================================
   DARK MODE
========================================================= */

.bg-dark{
  background:#0f172a !important;
  color:#f9fafb !important;
}

.bg-dark .profileCard{
  background:#111827 !important;
  border:1px solid #374151 !important;
  color:#f9fafb !important;
}

.bg-dark .card-body{
  background:#111827 !important;
  color:#f9fafb !important;
}

.bg-dark .profileTitle,
.bg-dark .employeeName,
.bg-dark td,
.bg-dark h1,
.bg-dark h2,
.bg-dark h3,
.bg-dark h4,
.bg-dark h5,
.bg-dark h6,
.bg-dark span,
.bg-dark div,
.bg-dark p{
  color:#f9fafb !important;
}

.bg-dark .employeeId,
.bg-dark .profileSubTitle{
  color:#cbd5e1 !important;
}

/* TABLE HEADER */

.bg-dark .profileTable thead{
  background:linear-gradient(
    135deg,
    #1e3a8a,
    #2563eb
  ) !important;
}

.bg-dark .profileTable thead tr{
  background:transparent !important;
}

.bg-dark .profileTable thead th{
  background:transparent !important;
  color:#ffffff !important;
  border:none !important;
  font-weight:700;
}

/* TABLE BODY */

.bg-dark .profileTable tbody tr{
  background:#111827 !important;
}

.bg-dark .profileTable tbody td{
  background:#111827 !important;
  color:#f9fafb !important;
  border-color:#374151 !important;
}

.bg-dark .profileTable tbody tr:hover td{
  background:#1f2937 !important;
}

.bg-dark .modal-content{
  background:#111827 !important;
  color:#f9fafb !important;
}

.bg-dark .btn-close{
  filter:invert(1);
}

/* =========================================================
   CARD
========================================================= */

.profileCard{
  border-radius:22px;
  overflow:hidden;
  transition:0.3s ease;
}

.profileCard:hover{
  transform:translateY(-2px);
}

/* =========================================================
   HEADER
========================================================= */

.profileHeader{
  padding-bottom:18px;
  border-bottom:1px solid rgba(148,163,184,0.2);
}

.profileAvatar{
  width:65px;
  height:65px;
  border-radius:50%;
  background:linear-gradient(135deg,#0d6efd,#2563eb);
  color:#ffffff !important;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:26px;
  font-weight:800;
  flex-shrink:0;
}

/* =========================================================
   TABLE
========================================================= */

.profileTableWrapper{
  width:100%;
  overflow-x:auto;
}

.profileTable{
  width:100%;
  min-width:1200px;
}

.profileTable th{
  white-space:nowrap;
  font-size:14px;
  padding:15px 12px;
}

.profileTable td{
  padding:14px 12px;
  vertical-align:middle;
}

/* =========================================================
   EMPLOYEE
========================================================= */

.employeeBox{
  min-width:180px;
}

.employeeAvatar{
  width:42px;
  height:42px;
  border-radius:50%;
  background:linear-gradient(135deg,#0d6efd,#2563eb);
  color:#ffffff !important;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight:700;
}

.largeAvatar{
  width:70px;
  height:70px;
  border-radius:50%;
  background:linear-gradient(135deg,#0d6efd,#2563eb);
  color:#ffffff !important;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:28px;
  font-weight:bold;
}

/* =========================================================
   FILE IMAGE
========================================================= */

.fileImage{
  width:70px;
  height:70px;
  object-fit:cover;
  cursor:pointer;
  border-radius:10px;
  transition:0.3s ease;
}

.fileImage:hover{
  transform:scale(1.05);
}

/* =========================================================
   BUTTONS
========================================================= */

.profileTable .btn,
.downloadBtn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  font-weight:600;
  transition:0.3s ease;
}

.profileTable .btn:hover,
.downloadBtn:hover{
  transform:translateY(-2px);
}

/* =========================================================
   RESPONSIVE
========================================================= */

@media(max-width:768px){

  .profileTable{
    min-width:900px;
  }

  .profileTable th,
  .profileTable td{
    font-size:12px;
    padding:10px 8px;
  }

  .fileImage{
    width:50px;
    height:50px;
  }
}
      `}</style>
    </>
  );
}

export default MyProfile;
