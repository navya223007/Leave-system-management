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
    // DD/MM/YYYY format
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

  /* =========================================
     FILTERED DATA
  ========================================= */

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

  /* =========================================
     ACTIONS
  ========================================= */
  const handleView = (emp) => {
    navigate(`/admin/employee-details/read/${emp.emp_id}`);
  };

  const handleEdit = (emp) => {
    navigate(`/admin/employee-details/edit/${emp.emp_id}`);
  };

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure want to delete employee?",
    );

    if (confirmDelete) {
      setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    }
  };

  return (
    <div className="page">
      <div className="cardBox">
        {/* HEADER */}

        <div className="headerSection">
          <div className="headerLeft">
            <div className="iconBox">
              <FaUserTie />
            </div>

            <div>
              <h3>Employee Personal Details List</h3>

              <p>Manage Employee Personal Information</p>
            </div>
          </div>
        </div>

        {/* FILTERS */}

        <div className="topControls">
          {/* SEARCH */}

          <div className="searchBox">
            <FaSearch className="searchIcon" />

            <input
              type="text"
              placeholder="Search by Name / Employee ID / PAN"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* DROPDOWN */}

          <div className="filterBox">
            <FaFilter className="filterIcon" />

            <select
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

        {/* TABLE */}

        <div className="table-responsive customTable">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Employee</th>
                <th>DOB</th>
                <th>DOJ</th>
                <th>Aadhaar</th>
                <th>PAN</th>
                <th>Bank</th>
                <th>IFSC</th>
                <th className="text-center">Actions</th>
                <th>Apraisal</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id || emp.emp_id}>
                    <td>
                      <div className="employeeInfo">
                        <div className="avatar">
                          {(emp.emp_name || "E").charAt(0)}
                        </div>

                        <div>
                          <div className="empName">
                            {emp.emp_name || "No Name"}
                          </div>

                          <div className="empId">{emp.emp_id || "No ID"}</div>
                        </div>
                      </div>
                    </td>

                    <td>{emp.date_of_birth || "-"}</td>

                    <td>{emp.date_of_joining || "-"}</td>

                    {/* AADHAAR */}

                    <td>
                      {emp.aadhaar_number ? (
                        <span className="verifiedText">
                          <FaCheckCircle className="successIcon" />
                          Added
                        </span>
                      ) : (
                        <span className="missingText">
                          <FaTimesCircle className="errorIcon" />
                          Not Added
                        </span>
                      )}
                    </td>

                    {/* PAN */}

                    <td>
                      {emp.pan_number ? (
                        <span className="verifiedText">
                          <FaCheckCircle className="successIcon" />
                          Added
                        </span>
                      ) : (
                        <span className="missingText">
                          <FaTimesCircle className="errorIcon" />
                          Not Added
                        </span>
                      )}
                    </td>

                    {/* BANK */}

                    <td>
                      {emp.bank_account_number ? (
                        <span className="verifiedText">
                          <FaCheckCircle className="successIcon" />
                          Added
                        </span>
                      ) : (
                        <span className="missingText">
                          <FaTimesCircle className="errorIcon" />
                          Not Added
                        </span>
                      )}
                    </td>

                    {/* IFSC */}

                    <td>
                      {emp.ifsc_code ? (
                        <span className="verifiedText">
                          <FaCheckCircle className="successIcon" />
                          Added
                        </span>
                      ) : (
                        <span className="missingText">
                          <FaTimesCircle className="errorIcon" />
                          Not Added
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="actionButtons">
                        <button
                          className="actionBtn viewBtn"
                          onClick={() => handleView(emp)}
                        >
                          <FaEye />
                        </button>

                        <button
                          className="actionBtn editBtn"
                          onClick={() => handleEdit(emp)}
                        >
                          <FaEdit />
                        </button>

                        <button
                          className="actionBtn deleteBtn"
                          onClick={() => handleDelete(emp.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        className="apraisalBtn"
                        style={{ background: "#6f42c1" }}
                        onClick={() => {
                          setSelectedEmp(emp);
                          setShowAppraisal(true);
                        }}
                      >
                        Appraisal
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="emptyBox">No employee records found</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {showAppraisal && selectedEmp && (
        <div className="modalOverlay" onClick={() => setShowAppraisal(false)}>
          <div className="modalBox" onClick={(e) => e.stopPropagation()}>
            <h3 className="modalTitle">Appraisal Details</h3>

            <div className="empHeader">
              <div className="empCircle">{selectedEmp.emp_name?.charAt(0)}</div>

              <div>
                <h4>{selectedEmp.emp_name}</h4>
                <p>{selectedEmp.emp_id}</p>
              </div>
            </div>

            {/* SIMPLE CLEAN TIMELINE */}
            <div className="timelineRow">
              <div className="timelineItem">
                🟢 Joining: <b>{formatDate(selectedEmp.date_of_joining)}</b>
              </div>

              <div className="timelineItem">
                🔵 Last Appraisal:{" "}
                <b>{formatDate(selectedEmp.last_appraisal_date)}</b>
              </div>

              <div className="timelineItem">
                🟡 Next Appraisal:{" "}
                <b>{formatDate(selectedEmp.next_appraisal_date)}</b>
              </div>
            </div>

            <button
              className="closeBtn"
              onClick={() => setShowAppraisal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* =========================================
          STYLES
      ========================================= */}

      <style>{`
      
.page{
  min-height:100vh;
  padding:30px;
  background:
  linear-gradient(135deg,#eef4ff,#f5f7fb,#edf2ff);
}

.cardBox{
  background:rgba(255,255,255,0.78);
  backdrop-filter:blur(14px);
  border-radius:24px;
  padding:30px;
  box-shadow:
  0 10px 30px rgba(0,0,0,0.08),
  0 0 0 1px rgba(255,255,255,0.4);
}

/* HEADER */

.headerSection{
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:25px;
}

.headerLeft{
  display:flex;
  align-items:center;
  gap:15px;
}

.iconBox{
  width:60px;
  height:60px;
  border-radius:18px;
  display:flex;
  align-items:center;
  justify-content:center;
  background:
  linear-gradient(135deg,#0d6efd,#6610f2);
  color:white;
  font-size:24px;
  box-shadow:0 10px 25px rgba(13,110,253,0.25);
}

.headerLeft h3{
  margin:0;
  font-weight:700;
}

.headerLeft p{
  margin:0;
  color:#6c757d;
}

/* TOP CONTROLS */

.topControls{
  display:flex;
  gap:15px;
  justify-content:space-between;
  flex-wrap:wrap;
  margin-bottom:25px;
}

.searchBox,
.filterBox{
  position:relative;
  flex:1;
  min-width:260px;
}

.searchBox input,
.filterBox select{
  width:100%;
  height:55px;
  border:none;
  outline:none;
  padding:0 18px 0 48px;
  border-radius:16px;
  background:white;
  box-shadow:
  0 4px 12px rgba(0,0,0,0.05);
  font-size:15px;
}

.searchIcon,
.filterIcon{
  position:absolute;
  top:50%;
  left:18px;
  transform:translateY(-50%);
  color:#0d6efd;
}

/* TABLE */
/* TABLE */

.customTable{
  width:100%;
  overflow-x:auto;
  overflow-y:hidden;
  border-radius:20px;
  -webkit-overflow-scrolling:touch;
  scrollbar-width:thin;
  background:white;
}

/* SCROLLBAR */

.customTable::-webkit-scrollbar{
  height:8px;
}

.customTable::-webkit-scrollbar-thumb{
  background:#b8c7ff;
  border-radius:20px;
}

.customTable::-webkit-scrollbar-track{
  background:#eef2ff;
}

.table{
  min-width:1100px;
  margin-bottom:0 !important;
  background:white;
  border-collapse:separate;
  border-spacing:0;
}

.table thead{
  background:
  linear-gradient(135deg,#0d6efd,#6610f2);
  color:white;
}

.table thead th{
  border:none;
  padding:18px 15px;
  font-size:14px;
  white-space:nowrap;
}

.table tbody tr{
  transition:0.2s ease;
}

.table tbody tr:hover{
  background:#f8fbff;
}

.table tbody td{
  padding:18px 15px;
  border-bottom:1px solid #eef2ff;
  white-space:nowrap;
}

/* EMPLOYEE INFO */

.employeeInfo{
  display:flex;
  align-items:center;
  gap:12px;
}

.avatar{
  width:45px;
  height:45px;
  border-radius:50%;
  display:flex;
  align-items:center;
  justify-content:center;
  background:
  linear-gradient(135deg,#0d6efd,#6610f2);
  color:white;
  font-weight:700;
}

.empName{
  font-weight:700;
  color:#212529;
}

.empId{
  font-size:13px;
  color:#6c757d;
}

/* ACTION BUTTONS */

.actionButtons{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:10px;
}

.actionBtn{
  width:40px;
  height:40px;
  border:none;
  border-radius:12px;
  display:flex;
  align-items:center;
  justify-content:center;
  color:white;
  transition:0.2s ease;

    display:flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  flex-wrap:wrap; /* prevents overflow in small screens */
}

.actionBtn:hover{
  transform:translateY(-2px);
}

.viewBtn{
  background:#0d6efd;
}

.editBtn{
  background:#198754;
}

.deleteBtn{
  background:#dc3545;
}

.apraisalBtn{
  background:#6f42c1;
  color:white;
  border:none;    
  width:auto;
  min-width:90px;
  padding:8px 12px;
  display:flex;
  align-items:center;
  justify-content:center;
  white-space:nowrap;
  font-size:16px;
  border-radius:10px;
}

/* EMPTY */

.emptyBox{
  padding:40px;
  text-align:center;
  font-weight:600;
  color:#6c757d;
}
.verifiedText{
  display:flex;
  align-items:center;
  gap:8px;
  color:#198754;
  font-weight:600;
  background:#e9f9ef;
  width:fit-content;
  padding:7px 14px;
  border-radius:30px;
  animation:fadeIn 0.3s ease;
}

.missingText{
  display:flex;
  align-items:center;
  gap:8px;
  color:#dc3545;
  font-weight:600;
  background:#ffecef;
  width:fit-content;
  padding:7px 14px;
  border-radius:30px;
  animation:fadeIn 0.3s ease;
}

.successIcon{
  font-size:15px;
}

.errorIcon{
  font-size:15px;
}

@keyframes fadeIn{
  from{
    opacity:0;
    transform:translateY(5px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}
/* MOBILE */

@media (max-width:768px){

  .page{
    padding:15px;
  }

  .cardBox{
    padding:20px;
  }

  .headerSection{
    flex-direction:column;
    align-items:flex-start;
    gap:15px;
  }

  .topControls{
    flex-direction:column;
  }

  .searchBox,
  .filterBox{
    width:100%;
  }

}


// APPRISLA MODAL
.modalOverlay{
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);

  display: flex;
  justify-content: center;
  align-items: center;

  z-index: 9999;
}

/* SIMPLE MODAL */
.modalBox{
  width: 380px;
  background: #fff;
  padding: 20px;
  border-radius: 16px;

  animation: pop 0.2s ease;
}

@keyframes pop{
  from{
    transform: scale(0.9);
    opacity: 0;
  }
  to{
    transform: scale(1);
    opacity: 1;
  }
}

/* HEADER */
.empHeader{
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
}

.empCircle{
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: #0d6efd;
  color: white;

  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

/* TIMELINE SIMPLE */
.timelineRow{
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.timelineItem{
  background: #f8f9fa;
  padding: 10px;
  border-radius: 10px;
  font-size: 14px;
}

/* BUTTON */
.closeBtn{
  margin-top: 15px;
  width: 100%;
  padding: 10px;

  border: none;
  border-radius: 10px;

  background: #dc3545;
  color: white;
  cursor: pointer;
}
      `}</style>
    </div>
  );
}

export default PersonalDetailsList;
