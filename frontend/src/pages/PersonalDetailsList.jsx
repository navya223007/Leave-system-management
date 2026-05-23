import React, { useEffect, useMemo, useState } from "react";
import {
  FaEye,
  FaEdit,
  FaTrash,
  FaSearch,
  FaFilter,
  FaUserTie,
  FaCheckCircle,
  FaTimesCircle,
  FaDownload,
  FaFileExport,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

function PersonalDetailsList() {
  const [employees, setEmployees] = useState([]);

  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const [selectedEmployee, setSelectedEmployee] = useState("");

  const [showAppraisal, setShowAppraisal] = useState(false);

  const [selectedEmp, setSelectedEmp] = useState(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";

    const date = new Date(dateStr);

    return date.toLocaleDateString("en-GB");
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/personal-details");

      const data = await res.json();

      setEmployees(data);
    } catch (error) {
      console.log(error);
    }
  };

  // =========================================
  // FILTER
  // =========================================

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const empName = (emp.emp_name || "").toLowerCase();

      const empId = (emp.emp_id || "").toLowerCase();

      const pan = (emp.pan_number || "").toLowerCase();

      const searchText = search.toLowerCase();

      const matchesSearch =
        empName.includes(searchText) ||
        empId.includes(searchText) ||
        pan.includes(searchText);

      const matchesDropdown =
        selectedEmployee === "" || emp.emp_id === selectedEmployee;

      return matchesSearch && matchesDropdown;
    });
  }, [employees, search, selectedEmployee]);

  // =========================================
  // ACTIONS
  // =========================================

  const handleView = (emp) => {
    navigate(`/admin/employee-details/read/${emp.emp_id}`);
  };

  const handleEdit = (emp) => {
    navigate(`/admin/employee-details/edit/${emp.emp_id}`);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure want to delete employee?",
    );

    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `http://localhost:8000/api/personal-details/${id}`,
        {
          method: "DELETE",
        },
      );

      const data = await res.json();

      alert(data.message);

      fetchEmployees();
    } catch (error) {
      console.log(error);
    }
  };

  const handleDownload = async (emp) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/download-employee/${emp.emp_id}`,
      );

      if (!response.ok) {
        alert("Download failed");
        return;
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");

      a.href = url;

      a.download = `${emp.emp_id}.zip`;

      document.body.appendChild(a);

      a.click();

      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);

      alert("Error downloading file");
    }
  };

  // EXPORT ALL

  const handleExportAll = () => {
    window.open(
      "http://localhost:8000/api/export-all-personal-details",
      "_blank",
    );
  };

  // DOWNLOAD ALL FILES

  const handleDownloadAllFiles = () => {
    window.open(
      "http://localhost:8000/api/download-all-personal-files",
      "_blank",
    );
  };

  return (
    <>
      <div className="container-fluid px-0 overflow-hidden">
        <div className="card shadow-sm border-0 w-100">
          <div className="card-body">
            {/* HEADER */}

            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3 mb-4">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: "55px",
                    height: "55px",
                    fontSize: "22px",
                  }}
                >
                  <FaUserTie />
                </div>

                <div>
                  <h3 className="mb-1">Employee Personal Details List</h3>

                  <p className="text-muted mb-0">
                    Manage Employee Personal Information
                  </p>
                </div>
              </div>

              {/* RIGHT BUTTONS */}

              <div className="d-flex flex-column flex-sm-row gap-2 w-100 w-lg-auto ">
                {/* <button className="btn btn-primary" onClick={handleExportAll}>
                  <FaFileExport className="me-2" />
                  Export All
                </button> */}

                <button
                  className="btn btn-success ms-auto"
                  onClick={handleDownloadAllFiles}
                >
                  <FaDownload className="me-2" />
                  Download All Files
                </button>
              </div>
            </div>

            {/* FILTERS */}

            <div className="row g-3 mb-4">
              {/* SEARCH */}

              <div className="col-12 col-lg-6">
                <div className="input-group">
                  <span className="input-group-text">
                    <FaSearch />
                  </span>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by Name / Employee ID / PAN"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* DROPDOWN */}

              <div className="col-12 col-lg-6">
                <div className="input-group">
                  <span className="input-group-text">
                    <FaFilter />
                  </span>

                  <select
                    className="form-select"
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                  >
                    <option value="">All Employees</option>

                    {employees.map((emp) => (
                      <option key={emp.id || emp.emp_id} value={emp.emp_id}>
                        {emp.emp_name || "Employee"} ({emp.emp_id || "No ID"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* TABLE */}
            <div
              className="table-responsive"
              style={{
                overflowX: "auto",
                width: "100%",
              }}
            >
              <table className="table table-hover table-bordered align-middle">
                <thead className="table-dark">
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
                  {filteredEmployees.length > 0 ? (
                    filteredEmployees.map((emp) => (
                      <tr key={emp.id || emp.emp_id}>
                        {/* EMPLOYEE */}

                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <div
                              className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                              style={{
                                width: "40px",
                                height: "40px",
                                fontWeight: "bold",
                              }}
                            >
                              {(emp.emp_name || "E").charAt(0)}
                            </div>

                            <div>
                              <div className="fw-bold">
                                {emp.emp_name || "No Name"}
                              </div>

                              <small className="text-muted">
                                {emp.emp_id || "No ID"}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* DOB */}

                        <td>
                          {emp.date_of_birth
                            ? formatDate(emp.date_of_birth)
                            : "-"}
                        </td>

                        {/* DOJ */}

                        <td>
                          {emp.date_of_joining
                            ? formatDate(emp.date_of_joining)
                            : "-"}
                        </td>

                        {/* AADHAAR */}

                        <td>
                          {emp.aadhaar_number ? (
                            <span className="text-success fw-semibold">
                              <FaCheckCircle className="me-1" />
                              {emp.aadhaar_number}
                            </span>
                          ) : (
                            <span className="text-danger fw-semibold">
                              <FaTimesCircle className="me-1" />
                              Not Added
                            </span>
                          )}
                        </td>

                        {/* AADHAAR FILE */}

                        <td>
                          {emp.aadhaar_file ? (
                            <div className="d-flex flex-column gap-2">
                              <img
                                src={`http://localhost:8000/uploads/aadhaar/${emp.aadhaar_file}`}
                                alt="aadhaar"
                                className="img-thumbnail"
                                style={{
                                  width: "70px",
                                  height: "70px",
                                  objectFit: "cover",
                                  cursor: "pointer",
                                }}
                                onClick={() =>
                                  window.open(
                                    `http://localhost:8000/uploads/aadhaar/${emp.aadhaar_file}`,
                                    "_blank",
                                  )
                                }
                              />

                              <a
                                href={`http://localhost:8000/uploads/aadhaar/${emp.aadhaar_file}`}
                                download
                                className="btn btn-sm btn-outline-primary"
                              >
                                Download
                              </a>
                            </div>
                          ) : (
                            <span className="text-danger">No File</span>
                          )}
                        </td>

                        {/* PAN */}

                        <td>
                          {emp.pan_number ? (
                            <span className="text-success fw-semibold">
                              <FaCheckCircle className="me-1" />
                              {emp.pan_number}
                            </span>
                          ) : (
                            <span className="text-danger fw-semibold">
                              <FaTimesCircle className="me-1" />
                              Not Added
                            </span>
                          )}
                        </td>

                        {/* PAN FILE */}

                        <td>
                          {emp.pan_file ? (
                            <div className="d-flex flex-column gap-2">
                              <img
                                src={`http://localhost:8000/uploads/pan/${emp.pan_file}`}
                                alt="pan"
                                className="img-thumbnail"
                                style={{
                                  width: "70px",
                                  height: "70px",
                                  objectFit: "cover",
                                  cursor: "pointer",
                                }}
                                onClick={() =>
                                  window.open(
                                    `http://localhost:8000/uploads/pan/${emp.pan_file}`,
                                    "_blank",
                                  )
                                }
                              />

                              <a
                                href={`http://localhost:8000/uploads/pan/${emp.pan_file}`}
                                download
                                className="btn btn-sm btn-outline-primary"
                              >
                                Download
                              </a>
                            </div>
                          ) : (
                            <span className="text-danger">No File</span>
                          )}
                        </td>

                        {/* BANK */}

                        <td>
                          {emp.bank_account_number ? (
                            <span className="text-success fw-semibold">
                              <FaCheckCircle className="me-1" />
                              {emp.bank_account_number}
                            </span>
                          ) : (
                            <span className="text-danger fw-semibold">
                              <FaTimesCircle className="me-1" />
                              Not Added
                            </span>
                          )}
                        </td>

                        {/* BANK FILE */}

                        <td>
                          {emp.bank_file ? (
                            <div className="d-flex flex-column gap-2">
                              <img
                                src={`http://localhost:8000/uploads/bank/${emp.bank_file}`}
                                alt="bank"
                                className="img-thumbnail"
                                style={{
                                  width: "70px",
                                  height: "70px",
                                  objectFit: "cover",
                                  cursor: "pointer",
                                }}
                                onClick={() =>
                                  window.open(
                                    `http://localhost:8000/uploads/bank/${emp.bank_file}`,
                                    "_blank",
                                  )
                                }
                              />

                              <a
                                href={`http://localhost:8000/uploads/bank/${emp.bank_file}`}
                                download
                                className="btn btn-sm btn-outline-primary"
                              >
                                Download
                              </a>
                            </div>
                          ) : (
                            <span className="text-danger">No File</span>
                          )}
                        </td>

                        {/* IFSC */}

                        <td>
                          {emp.ifsc_code ? (
                            <span className="text-success fw-semibold">
                              <FaCheckCircle className="me-1" />
                              {emp.ifsc_code}
                            </span>
                          ) : (
                            <span className="text-danger fw-semibold">
                              <FaTimesCircle className="me-1" />
                              Not Added
                            </span>
                          )}
                        </td>

                        {/* ACTIONS */}

                        <td>
                          <div className="d-flex flex-wrap gap-2">
                            <button
                              className="btn btn-info btn-sm text-white"
                              onClick={() => handleView(emp)}
                            >
                              <FaEye />
                            </button>

                            <button
                              className="btn btn-warning btn-sm text-white"
                              onClick={() => handleEdit(emp)}
                            >
                              <FaEdit />
                            </button>

                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(emp.emp_id)}
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>

                        {/* APPRAISAL */}

                        <td>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setSelectedEmp(emp);

                              setShowAppraisal(true);
                            }}
                          >
                            Appraisal
                          </button>
                        </td>

                        {/* DOWNLOAD */}

                        <td>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleDownload(emp)}
                          >
                            <FaDownload className="me-1" />
                            Download
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="13" className="text-center py-5">
                        No employee records found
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
          tabIndex="-1"
          style={{
            background: "rgba(0,0,0,0.5)",
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Employee Appraisal</h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAppraisal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div
                    className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: "60px",
                      height: "60px",
                      fontSize: "22px",
                    }}
                  >
                    {selectedEmp.emp_name?.charAt(0)}
                  </div>

                  <div>
                    <h5 className="mb-0">{selectedEmp.emp_name}</h5>

                    <small className="text-muted">{selectedEmp.emp_id}</small>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="card border-primary">
                      <div className="card-body text-center">
                        <h6>Joining Date</h6>

                        <div>{formatDate(selectedEmp.date_of_joining)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="card border-warning">
                      <div className="card-body text-center">
                        <h6>Last Appraisal</h6>

                        <div>{formatDate(selectedEmp.last_appraisal_date)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="card border-success">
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
      <style>{`
  
  html, body {
    overflow-x: hidden;
  }

  .table td,
  .table th {
    white-space: nowrap;
    vertical-align: middle;
  }

  .card {
    overflow: hidden;
  }

  @media (max-width: 991px) {

    .table td,
    .table th {
      min-width: 140px;
    }

  }

  @media (min-width: 992px) {

    .table-responsive {
      overflow-x: auto;
    }

  }

`}</style>
      <style>{`
  
  html, body {
    overflow-x: hidden;
  }

  .table td,
  .table th {
    white-space: nowrap;
    vertical-align: middle;
  }

  .card {
    overflow: hidden;
  }

  @media (max-width: 991px) {

    .table td,
    .table th {
      min-width: 140px;
    }

  }

  @media (min-width: 992px) {

    .table-responsive {
      overflow-x: auto;
    }

  }

`}</style>
    </>
  );
}

export default PersonalDetailsList;
