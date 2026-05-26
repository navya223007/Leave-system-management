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
        console.log("Employee Data Loaded Successfully:", data);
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
      <div className="container-fluid px-0">
        <div className="card shadow-sm border-0 profileCard">
          <div className="card-body p-3 p-md-4">
            {/* HEADER */}

            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3 mb-4">
              <div className="d-flex align-items-center gap-3">
                <div className="profileAvatar">
                  {employee?.emp_name?.charAt(0) || "E"}
                </div>

                <div>
                  <h3 className="mb-1 fw-bold">My Profile</h3>

                  <p className="text-muted mb-0">Employee Personal Details</p>
                </div>
              </div>
            </div>

            {/* TABLE */}

            <div className="table-responsive profileTableWrapper">
              <table className="table table-hover align-middle mb-0 profileTable">
                <thead className="table-info">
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
                    <th>Download</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="13" className="text-center py-5">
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
                            <div className="fw-bold text-nowrap">
                              {employee.emp_name}
                            </div>

                            <small className="text-muted text-nowrap">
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
                          <div className="d-flex flex-column align-items-start gap-2">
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
                          <div className="d-flex flex-column align-items-start gap-2">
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
                          <div className="d-flex flex-column align-items-start gap-2">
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

                      {/* DOWNLOAD */}

                      <td className="minCell">
                        <button
                          className="btn btn-success btn-sm d-inline-flex align-items-center gap-2"
                          onClick={handleDownload}
                        >
                          <FaDownload />
                          <span>Download</span>
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan="13" className="text-center py-5">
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

      {/* APPRAISAL MODAL */}

      {showAppraisal && selectedEmp && (
        <div
          className="modal fade show d-block"
          style={{
            background: "rgba(0,0,0,0.5)",
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow">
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

                    <small className="text-muted">{selectedEmp.emp_id}</small>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <div className="card border-primary h-100">
                      <div className="card-body text-center">
                        <h6>Joining Date</h6>

                        <div>{formatDate(selectedEmp.date_of_joining)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <div className="card border-warning h-100">
                      <div className="card-body text-center">
                        <h6>Last Appraisal</h6>

                        <div>{formatDate(selectedEmp.last_appraisal_date)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <div className="card border-success h-100">
                      <div className="card-body text-center">
                        <h6>Next Appraisal</h6>

                        <div>{formatDate(selectedEmp.next_appraisal_date)}</div>
                      </div>
                    </div>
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

.profileCard{
  overflow:hidden;
  border-radius:16px;
}

.profileTableWrapper{
  width:100%;
  overflow-x:auto;
  overflow-y:hidden;
  -webkit-overflow-scrolling:touch;
}

.profileTable{
  width:100%;
  min-width:1200px;
  margin-bottom:0;
}

.profileTable th{
  white-space:nowrap;
  font-size:14px;
  padding:14px 12px;
  vertical-align:middle;
}

.profileTable td{
  vertical-align:middle;
  padding:14px 12px;
  min-width:110px;
  word-break:break-word;
}

/* BUTTONS */

.profileTable .btn{
  white-space:nowrap;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  flex-wrap:nowrap;
}

.profileTable .btn-success{
  min-width:110px;
}

/* AVATARS */

.profileAvatar{
  width:60px;
  height:60px;
  border-radius:50%;
  background:#0d6efd;
  color:white;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:24px;
  font-weight:bold;
  flex-shrink:0;
}

.employeeAvatar{
  width:42px;
  height:42px;
  border-radius:50%;
  background:#0d6efd;
  color:white;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight:bold;
  flex-shrink:0;
}

.largeAvatar{
  width:70px;
  height:70px;
  border-radius:50%;
  background:#0d6efd;
  color:white;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:28px;
  font-weight:bold;
}

/* FILE IMAGE */

.fileImage{
  width:70px;
  height:70px;
  object-fit:cover;
  cursor:pointer;
  border-radius:8px;
}

/* EMPLOYEE BOX */

.employeeBox{
  min-width:180px;
}

/* CELL */

.minCell{
  min-width:130px;
}

/* ========================= */
/* LAPTOP + IPAD PRO */
/* ========================= */

@media (max-width:1366px){

  .profileTable{
    min-width:1150px;
  }

  .profileTable th,
  .profileTable td{
    padding:12px 10px;
    font-size:13px;
  }

  .fileImage{
    width:60px;
    height:60px;
  }

  .profileTable .btn{
    font-size:12px;
    padding:6px 10px;
  }

}

/* ========================= */
/* TABLET */
/* ========================= */

@media(max-width:991px){

  .profileTable{
    min-width:1000px;
  }

  .profileCard .card-body{
    padding:16px;
  }

  .profileAvatar{
    width:52px;
    height:52px;
    font-size:20px;
  }

  .largeAvatar{
    width:60px;
    height:60px;
    font-size:24px;
  }

  .profileTable th,
  .profileTable td{
    padding:10px 8px;
    font-size:12px;
  }

  .fileImage{
    width:55px;
    height:55px;
  }

  .profileTable .btn{
    font-size:11px;
    padding:5px 8px;
    gap:4px;
  }

}

/* ========================= */
/* MOBILE */
/* ========================= */

@media(max-width:768px){

  .profileTable{
    min-width:900px;
  }

  .profileAvatar{
    width:48px;
    height:48px;
    font-size:18px;
  }

  .employeeAvatar{
    width:38px;
    height:38px;
    font-size:14px;
  }

  .largeAvatar{
    width:55px;
    height:55px;
    font-size:22px;
  }

  .profileTable th,
  .profileTable td{
    padding:8px;
    font-size:11px;
  }

  .fileImage{
    width:50px;
    height:50px;
  }

  .profileTable .btn{
    font-size:10px;
    padding:4px 7px;
  }

}

/* ========================= */
/* EXTRA SMALL */
/* ========================= */

@media(max-width:576px){

  .profileTable{
    min-width:850px;
  }

  .profileCard .card-body{
    padding:12px;
  }

  .profileAvatar{
    width:44px;
    height:44px;
    font-size:16px;
  }

}

/* MODAL */

.modal-content{
  border-radius:16px;
}

.modal-body .card{
  border-radius:14px;
}

/* IMPORTANT */

body{
  overflow-x:hidden;
}

.container-fluid{
  overflow-x:hidden;
}

`}</style>
    </>
  );
}

export default MyProfile;
