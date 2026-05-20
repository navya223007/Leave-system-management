import React, { useEffect, useState } from "react";
import { FaCheckCircle, FaTimesCircle, FaDownload } from "react-icons/fa";

import { FaEye, FaEdit } from "react-icons/fa";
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
          console.log("localStorage emp_id:", empId);
          setLoading(false);
          return;
        }

        // ✅ CHECK LOGIN EMPLOYEE ID
        console.log("LOGIN EMP ID:", empId);

        setLoading(true);

        const res = await fetch(
          `http://localhost:8000/api/personal-details/${empId}`,
        );

        // ✅ CHECK API STATUS
        console.log("API STATUS:", res.status);

        if (!res.ok) {
          console.log("API Error:", res.status);
          setLoading(false);
          return;
        }

        const data = await res.json();

        // ✅ CHECK API DATA
        console.log("EMPLOYEE DATA:", data);

        setEmployee(data);

        setLoading(false);
      } catch (err) {
        console.log("FETCH ERROR:", err);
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
                <th>Actions</th>
                <th>Appraisal</th>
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
                        {employee?.emp_name?.charAt(0) || "E"}
                      </div>
                      <div>
                        <div className="empName">{employee.emp_name}</div>
                        <div className="empId">{employee.emp_id}</div>
                      </div>
                    </div>
                  </td>

                  <td>{formatDate(employee.date_of_birth)}</td>
                  <td>{formatDate(employee.date_of_joining)}</td>

                  {/* AADHAAR */}

                  <td>
                    {employee.aadhaar_number ? (
                      <span className="verifiedText">
                        <FaCheckCircle className="successIcon" />
                        {employee.aadhaar_number}
                      </span>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle className="errorIcon" />
                        Not Added
                      </span>
                    )}
                  </td>

                  {/* AADHAAR FILE */}

                  <td>
                    {employee.aadhaar_file ? (
                      <div className="filePreviewWrapper">
                        <img
                          src={`http://localhost:8000/uploads/aadhaar/${employee.aadhaar_file}`}
                          alt="aadhaar"
                          className="tableFilePreview"
                          onClick={() =>
                            window.open(
                              `http://localhost:8000/uploads/aadhaar/${employee.aadhaar_file}`,
                              "_blank",
                            )
                          }
                        />

                        <div className="fileActions">
                          <span className="verifiedText">
                            <FaCheckCircle className="successIcon" />
                            Uploaded ✔
                          </span>

                          <a
                            href={`http://localhost:8000/uploads/aadhaar/${employee.aadhaar_file}`}
                            download
                            className="downloadBtn"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle className="errorIcon" />
                        No File ❌
                      </span>
                    )}
                  </td>

                  {/* PAN */}

                  <td>
                    {employee.pan_number ? (
                      <span className="verifiedText">
                        <FaCheckCircle className="successIcon" />
                        {employee.pan_number}
                      </span>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle className="errorIcon" />
                        Not Added
                      </span>
                    )}
                  </td>

                  {/* PAN FILE */}

                  <td>
                    {employee.pan_file ? (
                      <div className="filePreviewWrapper">
                        <img
                          src={`http://localhost:8000/uploads/pan/${employee.pan_file}`}
                          alt="pan"
                          className="tableFilePreview"
                          onClick={() =>
                            window.open(
                              `http://localhost:8000/uploads/pan/${employee.pan_file}`,
                              "_blank",
                            )
                          }
                        />

                        <div className="fileActions">
                          <span className="verifiedText">
                            <FaCheckCircle className="successIcon" />
                            Uploaded ✔
                          </span>

                          <a
                            href={`http://localhost:8000/uploads/pan/${employee.pan_file}`}
                            download
                            className="downloadBtn"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle className="errorIcon" />
                        No File ❌
                      </span>
                    )}
                  </td>

                  {/* BANK */}

                  <td>
                    {employee.bank_account_number ? (
                      <span className="verifiedText">
                        <FaCheckCircle className="successIcon" />
                        {employee.bank_account_number}
                      </span>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle className="errorIcon" />
                        Not Added
                      </span>
                    )}
                  </td>

                  {/* BANK FILE */}

                  <td>
                    {employee.bank_file ? (
                      <div className="filePreviewWrapper">
                        <img
                          src={`http://localhost:8000/uploads/bank/${employee.bank_file}`}
                          alt="bank"
                          className="tableFilePreview"
                          onClick={() =>
                            window.open(
                              `http://localhost:8000/uploads/bank/${employee.bank_file}`,
                              "_blank",
                            )
                          }
                        />

                        <div className="fileActions">
                          <span className="verifiedText">
                            <FaCheckCircle className="successIcon" />
                            Uploaded ✔
                          </span>

                          <a
                            href={`http://localhost:8000/uploads/bank/${employee.bank_file}`}
                            download
                            className="downloadBtn"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle className="errorIcon" />
                        No File ❌
                      </span>
                    )}
                  </td>

                  {/* IFSC */}

                  <td>
                    {employee.ifsc_code ? (
                      <span className="verifiedText">
                        <FaCheckCircle className="successIcon" />
                        {employee.ifsc_code}
                      </span>
                    ) : (
                      <span className="missingText">
                        <FaTimesCircle className="errorIcon" />
                        Not Added
                      </span>
                    )}
                  </td>

                  {/* ACTIONS */}

                  <td>
                    <div className="actionButtons">
                      <button
                        className="actionBtn viewBtn"
                        onClick={() => handleView(employee)}
                      >
                        <FaEye />
                      </button>

                      <button
                        className="actionBtn editBtn"
                        onClick={() => handleEdit(employee)}
                      >
                        <FaEdit />
                      </button>
                    </div>
                  </td>

                  <td>
                    <button
                      className="apraisalBtn"
                      onClick={() => {
                        setSelectedEmp(employee);
                        setShowAppraisal(true);
                      }}
                    >
                      Appraisal
                    </button>
                  </td>

                  <td>
                    <button className="downloadBtn" onClick={handleDownload}>
                      <FaDownload /> Download
                    </button>
                  </td>
                </tr>
              ) : (
                <tr>
                  <td colSpan="13" className="text-center">
                    No Employee Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* ================= APPRAISAL MODAL ================= */}

      {showAppraisal && selectedEmp && (
        <div className="modalOverlay" onClick={() => setShowAppraisal(false)}>
          <div
            className="modalBox appraisalModal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modalTop">
              <h3 className="modalTitle">Employee Appraisal</h3>

              <button
                className="closeIconBtn"
                onClick={() => setShowAppraisal(false)}
              >
                ✕
              </button>
            </div>

            {/* EMPLOYEE */}

            <div className="empHeaderCard">
              <div className="empCircle largeCircle">
                {selectedEmp.emp_name?.charAt(0)}
              </div>

              <div>
                <h4>{selectedEmp.emp_name}</h4>

                <p>{selectedEmp.emp_id}</p>
              </div>
            </div>

            {/* DATE ROW */}

            <div className="dateCardsRow">
              {/* JOINING */}

              <div className="dateCard joinCard">
                <div className="dateLabel">Joining Date</div>

                <div className="dateValue">
                  {formatDate(selectedEmp.date_of_joining)}
                </div>
              </div>

              {/* LAST */}

              <div className="dateCard appraisalCard">
                <div className="dateLabel">Last Appraisal</div>

                <div className="dateValue">
                  {formatDate(selectedEmp.last_appraisal_date)}
                </div>
              </div>

              {/* NEXT */}

              <div className="dateCard nextCard">
                <div className="dateLabel">Next Appraisal</div>

                <div className="dateValue">
                  {formatDate(selectedEmp.next_appraisal_date)}
                </div>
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
      <style>{`

/* ================= PAGE ================= */

.page{
  min-height:100vh;
  padding:30px;

  background:
  linear-gradient(
    135deg,
    #eef4ff,
    #f5f7fb,
    #edf2ff
  );
}

/* ================= CARD ================= */

.cardBox{
  background:rgba(255,255,255,0.82);

  backdrop-filter:blur(14px);

  border-radius:30px;

  padding:30px;

  box-shadow:
  0 10px 35px rgba(0,0,0,0.08);

  overflow:hidden;
}

/* ================= HEADER ================= */

.headerSection{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:20px;
  flex-wrap:wrap;

  margin-bottom:28px;
}

.headerLeft{
  display:flex;
  align-items:center;
  gap:18px;
}

.iconBox{
  width:70px;
  height:70px;

  border-radius:22px;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  display:flex;
  align-items:center;
  justify-content:center;

  color:white;
  font-size:30px;

  box-shadow:
  0 10px 24px rgba(13,110,253,0.25);
}

.headerLeft h3{
  margin:0;
  font-size:34px;
  font-weight:800;
  color:#212529;
}

.headerLeft p{
  margin:4px 0 0;
  color:#6c757d;
  font-size:16px;
}

/* ================= HEADER BUTTONS ================= */

.headerButtons{
  display:flex;
  align-items:center;
  gap:14px;
  flex-wrap:wrap;
}

.exportBtn,
.downloadZipBtn{
  border:none;
  height:52px;

  padding:0 22px;

  border-radius:16px;

  color:white;

  font-weight:700;

  display:flex;
  align-items:center;
  justify-content:center;
  gap:10px;

  transition:0.3s;

  font-size:15px;
}

.exportBtn{
  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #3d8bfd
  );

  box-shadow:
  0 8px 20px rgba(13,110,253,0.25);
}

.downloadZipBtn{
  background:
  linear-gradient(
    135deg,
    #198754,
    #20c997
  );

  box-shadow:
  0 8px 20px rgba(25,135,84,0.25);
}

.exportBtn:hover,
.downloadZipBtn:hover{
  transform:
  translateY(-3px)
  scale(1.02);
}

/* ================= FILTER ================= */

.topControls{
  display:flex;
  gap:20px;
  margin-bottom:25px;
  flex-wrap:wrap;
}

.searchBox,
.filterBox{
  flex:1;
  position:relative;
  min-width:260px;
}

.searchBox input,
.filterBox select{
  width:100%;
  height:60px;

  border:none;
  outline:none;

  border-radius:18px;

  background:white;

  padding:0 18px 0 52px;

  font-size:16px;

  box-shadow:
  0 4px 12px rgba(0,0,0,0.05);

  transition:0.3s;
}

.searchBox input:focus,
.filterBox select:focus{
  box-shadow:
  0 0 0 4px rgba(13,110,253,0.12);
}

.searchIcon,
.filterIcon{
  position:absolute;
  left:18px;
  top:50%;
  transform:translateY(-50%);
  color:#0d6efd;
  font-size:18px;
}

/* ================= TABLE ================= */

.customTable{
  overflow-x:auto;
  overflow-y:hidden;

  border-radius:24px;

  background:white;

  border:1px solid #edf2ff;
}

/* SCROLL */

.customTable::-webkit-scrollbar{
  height:8px;
}

.customTable::-webkit-scrollbar-thumb{
  background:#c7d2fe;
  border-radius:20px;
}

.employeeTable{
  min-width:2100px;
  margin-bottom:0 !important;
}

.table thead{
  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:white;
}

.table thead th{
  border:none;

  padding:20px 18px;

  font-size:15px;
  font-weight:700;

  white-space:nowrap;
}

.table tbody td{
  padding:18px;
  vertical-align:middle;
  white-space:nowrap;

  border-bottom:1px solid #eef2ff;
}

.table tbody tr{
  transition:0.3s;
}

.table tbody tr:hover{
  background:#f8fbff;
  transform:scale(1.001);
}

/* ================= EMPLOYEE ================= */

.employeeInfo{
  display:flex;
  align-items:center;
  gap:14px;
}

.avatar{
  width:55px;
  height:55px;

  border-radius:50%;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:white;

  display:flex;
  align-items:center;
  justify-content:center;

  font-weight:800;
  font-size:22px;

  flex-shrink:0;
}

.empName{
  font-size:16px;
  font-weight:700;
  color:#212529;
}

.empId{
  font-size:13px;
  color:#6c757d;
}

/* ================= STATUS ================= */

.verifiedText,
.missingText{
  display:flex;
  align-items:center;
  gap:8px;

  padding:9px 14px;

  border-radius:30px;

  font-weight:700;

  width:fit-content;

  transition:0.3s;
}

.verifiedText{
  background:#eafaf1;
  color:#198754;
}

.missingText{
  background:#ffecef;
  color:#dc3545;
}

.verifiedText:hover,
.missingText:hover{
  transform:translateY(-2px);
}

.successIcon{
  font-size:16px;
}

.errorIcon{
  font-size:16px;
}

/* ================= FILE PREVIEW ================= */

.filePreviewWrapper{
  display:flex;
  align-items:center;
  gap:12px;
}

.tableFilePreview{
  width:68px;
  height:68px;

  object-fit:cover;

  border-radius:16px;

  border:3px solid #e9ecef;

  cursor:pointer;

  transition:0.35s;
}

.tableFilePreview:hover{
  transform:
  scale(1.08)
  rotate(1deg);

  border-color:#0d6efd;

  box-shadow:
  0 10px 20px rgba(13,110,253,0.25);
}

.fileActions{
  display:flex;
  flex-direction:column;
  gap:6px;
}

.downloadBtn{
  width:fit-content;

  background:#198754;
  color:white;

  text-decoration:none;

  padding:6px 12px;

  border-radius:10px;

  font-size:13px;
  font-weight:600;

  transition:0.3s;
}

.downloadBtn:hover{
  background:#157347;
  color:white;

  transform:translateY(-2px);
}

/* ================= ACTION BUTTONS ================= */

.actionButtons{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:10px;
}

.actionBtn{
  width:44px;
  height:44px;

  border:none;

  border-radius:14px;

  display:flex;
  align-items:center;
  justify-content:center;

  color:white;

  transition:0.3s;

  font-size:16px;
}

.actionBtn:hover{
  transform:
  translateY(-3px)
  scale(1.05);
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

/* ================= BUTTONS ================= */

.apraisalBtn{
  border:none;

  background:
  linear-gradient(
    135deg,
    #6610f2,
    #8b5cf6
  );

  color:white;

  padding:11px 18px;

  border-radius:14px;

  font-weight:700;

  transition:0.3s;
}

.apraisalBtn:hover{
  transform:
  translateY(-3px)
  scale(1.03);
}

.downloadAllBtn{
  border:none;

  background:
  linear-gradient(
    135deg,
    #198754,
    #20c997
  );

  color:white;

  padding:11px 18px;

  border-radius:14px;

  display:flex;
  align-items:center;
  gap:10px;

  font-weight:700;

  transition:0.3s;
}

.downloadAllBtn:hover{
  transform:
  translateY(-3px)
  scale(1.03);
}

/* ================= EMPTY ================= */

.emptyBox{
  text-align:center;

  padding:50px;

  font-size:18px;
  font-weight:700;

  color:#6c757d;
}

/* ================= MODAL ================= */

.modalOverlay{
  position:fixed;
  inset:0;

  background:
  rgba(0,0,0,0.55);

  display:flex;
  align-items:center;
  justify-content:center;

  padding:20px;

  z-index:9999;

  backdrop-filter:blur(4px);
}

.modalBox{
  width:900px;
  max-width:100%;

  background:white;

  border-radius:30px;

  padding:30px;

  animation:modalPop 0.35s ease;

  position:relative;
}

@keyframes modalPop{
  from{
    opacity:0;
    transform:
    scale(0.9)
    translateY(20px);
  }

  to{
    opacity:1;
    transform:
    scale(1)
    translateY(0);
  }
}

.modalTop{
  display:flex;
  align-items:center;
  justify-content:space-between;

  margin-bottom:25px;
}

.modalTitle{
  margin:0;

  font-size:28px;
  font-weight:800;
}

.closeIconBtn{
  width:45px;
  height:45px;

  border:none;

  border-radius:14px;

  background:#f1f3f5;

  font-size:18px;

  transition:0.3s;
}

.closeIconBtn:hover{
  background:#dc3545;
  color:white;

  transform:
  rotate(90deg)
  scale(1.05);
}

/* ================= EMPLOYEE CARD ================= */

.empHeaderCard{
  display:flex;
  align-items:center;
  gap:18px;

  padding:22px;

  border-radius:24px;

  background:
  linear-gradient(
    135deg,
    #eef4ff,
    #f8fbff
  );

  margin-bottom:28px;
}

.largeCircle{
  width:80px;
  height:80px;

  border-radius:50%;

  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #6610f2
  );

  color:white;

  display:flex;
  align-items:center;
  justify-content:center;

  font-size:30px;
  font-weight:800;
}

.empHeaderCard h4{
  margin:0;
  font-size:28px;
  font-weight:800;
}

.empHeaderCard p{
  margin:4px 0 0;
  color:#6c757d;
  font-size:15px;
}

/* ================= DATE CARDS ================= */

.dateCardsRow{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:20px;
}

.dateCard{
  position:relative;

  overflow:hidden;

  border-radius:24px;

  padding:28px;

  color:white;

  transition:0.35s;

  cursor:pointer;
}

.dateCard::after{
  content:"";

  position:absolute;
  inset:0;

  background:
  linear-gradient(
    rgba(255,255,255,0.15),
    transparent
  );

  opacity:0;

  transition:0.3s;
}

.dateCard:hover::after{
  opacity:1;
}

.dateCard:hover{
  transform:
  translateY(-6px)
  scale(1.02);
}

.joinCard{
  background:
  linear-gradient(
    135deg,
    #0d6efd,
    #3d8bfd
  );
}

.appraisalCard{
  background:
  linear-gradient(
    135deg,
    #6610f2,
    #8b5cf6
  );
}

.nextCard{
  background:
  linear-gradient(
    135deg,
    #198754,
    #20c997
  );
}

.dateLabel{
  font-size:15px;
  opacity:0.92;

  margin-bottom:12px;
}

.dateValue{
  font-size:28px;
  font-weight:800;

  letter-spacing:1px;
}

/* ================= CLOSE BTN ================= */

.closeBtn{
  margin-top:30px;

  width:100%;
  height:56px;

  border:none;

  border-radius:18px;

  background:
  linear-gradient(
    135deg,
    #dc3545,
    #ff5c6c
  );

  color:white;

  font-size:17px;
  font-weight:800;

  transition:0.3s;
}

.closeBtn:hover{
  transform:
  translateY(-3px)
  scale(1.01);
}

/* ================= RESPONSIVE ================= */

@media(max-width:1200px){

  .headerLeft h3{
    font-size:28px;
  }

}

@media(max-width:992px){

  .dateCardsRow{
    grid-template-columns:1fr;
  }

  .modalBox{
    width:100%;
  }

}

@media(max-width:768px){

  .page{
    padding:15px;
  }

  .cardBox{
    padding:20px;
    border-radius:22px;
  }

  .headerSection{
    flex-direction:column;
    align-items:flex-start;
  }

  .headerButtons{
    width:100%;
  }

  .exportBtn,
  .downloadZipBtn{
    width:100%;
  }

  .topControls{
    flex-direction:column;
  }

  .searchBox,
  .filterBox{
    width:100%;
  }

  .headerLeft h3{
    font-size:22px;
  }

  .iconBox{
    width:58px;
    height:58px;
    font-size:24px;
  }

  .employeeTable{
    min-width:2000px;
  }

  .modalBox{
    padding:20px;
    border-radius:22px;
  }

  .modalTitle{
    font-size:22px;
  }

  .empHeaderCard{
    flex-direction:column;
    text-align:center;
  }

  .dateValue{
    font-size:22px;
  }

}

`}</style>
    </div>
  );
}

export default MyProfile;
