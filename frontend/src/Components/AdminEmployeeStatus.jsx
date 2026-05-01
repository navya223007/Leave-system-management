import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminEmployeeStatus() {
  const [statusList, setStatusList] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [selectedEmp, setSelectedEmp] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");

  const [viewText, setViewText] = useState("");
  const [selectedRow, setSelectedRow] = useState(null);

  // ================= FETCH EMPLOYEES =================
  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/employees-reports");
      setEmployees(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/daily-status/report",
          {
            params: {
              emp_id: selectedEmp,
              month: selectedMonth,
            },
          },
        );
        setStatusList(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    fetchStatus();
  }, [selectedEmp, selectedMonth]);

  return (
    <div className="page-container">
      {/* ================= TITLE ================= */}
      <h2 className="page-title mb-4">Employee Daily Status Report</h2>

      {/* ================= FILTERS ================= */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <label className="form-label">Employee</label>
          <select
            className="form-select"
            value={selectedEmp}
            onChange={(e) => setSelectedEmp(e.target.value)}
          >
            <option value="all">All Employees</option>
            {employees.map((emp) => (
              <option key={emp.emp_id} value={emp.emp_id}>
                {emp.emp_id} - {emp.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-6">
          <label className="form-label">Month</label>
          <select
            className="form-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">All Months</option>
            {[...Array(12)].map((_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString("default", {
                  month: "long",
                })}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Emp ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Project</th>
                  <th style={{ minWidth: "200px" }}>Description</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {statusList.length > 0 ? (
                  statusList.map((item) => (
                    <tr key={item.id}>
                      <td>{item.emp_id}</td>
                      <td>{item.name}</td>
                      <td>{item.department}</td>
                      <td>{item.project_name}</td>

                      <td>
                        {item.subtask?.length > 40
                          ? item.subtask.substring(0, 40) + "..."
                          : item.subtask}
                      </td>

                      <td>{new Date(item.status_date).toLocaleDateString()}</td>

                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          data-bs-toggle="modal"
                          data-bs-target="#viewModal"
                          onClick={() => {
                            setViewText(item.subtask);
                            setSelectedRow(item);
                          }}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      No Data Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ================= MODAL ================= */}
      <div className="modal fade" id="viewModal" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Full Description</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="modal-body">
              {selectedRow && (
                <div className="mb-3">
                  <div>
                    <b>Employee:</b> {selectedRow.name}
                  </div>
                  <div>
                    <b>Project:</b> {selectedRow.project_name}
                  </div>
                  <div>
                    <b>Date:</b>{" "}
                    {new Date(selectedRow.status_date).toLocaleDateString()}
                  </div>
                </div>
              )}

              <hr />

              <p style={{ whiteSpace: "pre-line" }}>{viewText}</p>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" data-bs-dismiss="modal">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminEmployeeStatus;
