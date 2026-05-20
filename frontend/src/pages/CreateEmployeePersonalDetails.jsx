import React, { useState, memo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaIdCard,
  FaUniversity,
  FaCalendarAlt,
  FaUpload,
  FaSave,
  FaUserTie,
} from "react-icons/fa";

/* ======================================================
   FIELD COMPONENT
====================================================== */

const Field = memo(
  ({
    label,
    icon,
    name,
    type = "text",
    color,
    value,
    onChange,
    error,
    placeholder,
  }) => (
    <div className="col-lg-6">
      <div className="formRow">
        <div className="leftSide">
          <span className="icon" style={{ color }}>
            {icon}
          </span>

          <span className="label">{label}</span>
        </div>

        <div style={{ flex: 1, width: "100%" }}>
          <input
            type={type}
            className={`form-control form-control-lg inputBox ${
              error ? "inputError" : ""
            }`}
            name={name}
            value={value || ""}
            onChange={onChange}
            placeholder={placeholder}
            autoComplete="off"
          />

          {error && <div className="errorBox">⚠ {error}</div>}
        </div>
      </div>
    </div>
  ),
);

/* ======================================================
   FILE FIELD
====================================================== */

const FileField = memo(
  ({ label, name, handleFileChange, filePreview, errors }) => (
    <div className="col-lg-6">
      <div className="formRow">
        <div className="leftSide">
          <span className="icon fileIcon">
            <FaUpload />
          </span>

          <span className="label">{label}</span>
        </div>

        <div style={{ flex: 1 }}>
          <input
            type="file"
            className="form-control form-control-lg inputBox"
            name={name}
            onChange={handleFileChange}
          />

          {errors[name] && <div className="errorBox">⚠ {errors[name]}</div>}

          {filePreview[name] && (
            <img
              src={filePreview[name]}
              alt="preview"
              style={{
                width: "60px",
                marginTop: "5px",
                borderRadius: "6px",
              }}
            />
          )}
        </div>
      </div>
    </div>
  ),
);

function CreateEmployeePersonalDetails() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    emp_name: "",
    emp_id: "",
    aadhaar_number: "",
    pan_number: "",
    date_of_birth: "",
    date_of_joining: "",
    bank_account_number: "",
    ifsc_code: "",
  });

  const fetchEmployeeData = async (empId) => {
    try {
      const res = await axios.get(
        `http://localhost:8000/api/employee-basic/${empId}`,
      );

      const data = res.data;

      setFormData((prev) => ({
        ...prev,
        emp_id: data.emp_id || "",
        emp_name: data.name || data.emp_name || "",
      }));

      setErrors((prev) => {
        const updatedErrors = { ...prev };

        delete updatedErrors.emp_name;

        return updatedErrors;
      });
    } catch (err) {
      console.log(err);

      // CLEAR NAME IF EMPLOYEE NOT FOUND
      setFormData((prev) => ({
        ...prev,
        emp_name: "",
      }));
    }
  };

  const [files, setFiles] = useState({
    aadhaar_file: null,
    pan_file: null,
    bank_file: null,
  });

  const [filePreview, setFilePreview] = useState({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  /* ======================================================
     HANDLE CHANGE
  ====================================================== */

  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    /* EMPLOYEE ID */

    if (name === "emp_id") {
      updatedValue = value.toUpperCase();
    }

    /* DATE FORMAT */

    if (name === "date_of_birth" || name === "date_of_joining") {
      updatedValue = value.replace(/\D/g, "").slice(0, 8);

      if (updatedValue.length > 4) {
        updatedValue =
          updatedValue.slice(0, 2) +
          "/" +
          updatedValue.slice(2, 4) +
          "/" +
          updatedValue.slice(4);
      } else if (updatedValue.length > 2) {
        updatedValue = updatedValue.slice(0, 2) + "/" + updatedValue.slice(2);
      }
    }

    /* PAN */

    if (name === "pan_number") {
      updatedValue = value.toUpperCase().slice(0, 10);
    }

    /* AADHAAR */

    if (name === "aadhaar_number") {
      updatedValue = value.replace(/\D/g, "").slice(0, 12);
    }

    /* BANK */

    if (name === "bank_account_number") {
      updatedValue = value.replace(/\D/g, "").slice(0, 18);
    }

    /* IFSC */

    if (name === "ifsc_code") {
      updatedValue = value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 11);
    }

    /* SET FORM DATA */

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    let newErrors = { ...errors };

    /* EMPLOYEE NAME */

    if (name === "emp_name") {
      if (!updatedValue.trim()) {
        newErrors.emp_name = "Employee Name is required";
      } else if (updatedValue.trim().length < 3) {
        newErrors.emp_name = "Employee name must contain minimum 3 letters";
      } else {
        delete newErrors.emp_name;
      }
    }

    /* EMPLOYEE ID */

    if (name === "emp_id") {
      if (!updatedValue.trim()) {
        newErrors.emp_id = "Employee ID is required";
      } else {
        delete newErrors.emp_id;

        // FETCH ONLY WHEN FULL ID ENTERED
        // EXAMPLE: SES-TE001

        if (updatedValue.length >= 9) {
          fetchEmployeeData(updatedValue);
        }
      }
    }

    /* DATE VALIDATION */

    const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;

    if (name === "date_of_birth") {
      if (!updatedValue.trim()) {
        newErrors.date_of_birth = "Date Of Birth is required";
      } else if (!dateRegex.test(updatedValue)) {
        newErrors.date_of_birth = "Date format should be DD/MM/YYYY";
      } else {
        delete newErrors.date_of_birth;
      }
    }

    if (name === "date_of_joining") {
      if (!updatedValue.trim()) {
        newErrors.date_of_joining = "Date Of Joining is required";
      } else if (!dateRegex.test(updatedValue)) {
        newErrors.date_of_joining = "Date format should be DD/MM/YYYY";
      } else {
        delete newErrors.date_of_joining;
      }
    }

    /* AADHAAR */

    if (name === "aadhaar_number") {
      if (updatedValue && updatedValue.length !== 12) {
        newErrors.aadhaar_number = "Aadhaar number must be exactly 12 digits";
      } else {
        delete newErrors.aadhaar_number;
      }
    }

    /* PAN */

    if (name === "pan_number") {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

      if (updatedValue && !panRegex.test(updatedValue)) {
        newErrors.pan_number = "PAN format should be like ABCDE1234F";
      } else {
        delete newErrors.pan_number;
      }
    }

    /* BANK */

    if (name === "bank_account_number") {
      if (updatedValue && updatedValue.length < 9) {
        newErrors.bank_account_number = "Bank account number is too short";
      } else {
        delete newErrors.bank_account_number;
      }
    }

    /* IFSC */

    if (name === "ifsc_code") {
      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

      if (updatedValue && !ifscRegex.test(updatedValue)) {
        newErrors.ifsc_code = "IFSC format should be like SBIN0001234";
      } else {
        delete newErrors.ifsc_code;
      }
    }

    setErrors(newErrors);
  };

  /* ======================================================
     FILE CHANGE
  ====================================================== */

  const handleFileChange = (e) => {
    const { name, files: fileList } = e.target;

    const file = fileList[0];

    if (!file) return;

    setFiles((prev) => ({
      ...prev,
      [name]: file,
    }));

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();

      reader.onload = () => {
        setFilePreview((prev) => ({
          ...prev,
          [name]: reader.result,
        }));
      };

      reader.readAsDataURL(file);
    } else {
      setFilePreview((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  /* ======================================================
     SUBMIT
  ====================================================== */

  /* ======================================================
   REQUIRED VALIDATION ONLY
====================================================== */

  const handleSubmit = async (e) => {
    e.preventDefault();

    let newErrors = {};

    const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;

    /* ======================================================
     ONLY REQUIRED FIRST TIME
  ====================================================== */

    if (!formData.emp_name.trim()) {
      newErrors.emp_name = "Employee Name is required";
    }

    if (!formData.emp_id.trim()) {
      newErrors.emp_id = "Employee ID is required";
    }

    if (!formData.date_of_birth.trim()) {
      newErrors.date_of_birth = "Date Of Birth is required";
    }

    if (!formData.date_of_joining.trim()) {
      newErrors.date_of_joining = "Date Of Joining is required";
    }

    /* ======================================================
     DATE FORMAT VALIDATION
  ====================================================== */

    if (formData.date_of_birth && !dateRegex.test(formData.date_of_birth)) {
      newErrors.date_of_birth = "Date format should be DD/MM/YYYY";
    }

    if (formData.date_of_joining && !dateRegex.test(formData.date_of_joining)) {
      newErrors.date_of_joining = "Date format should be DD/MM/YYYY";
    }

    /* ======================================================
     AADHAAR VALIDATION
     ONLY IF USER TYPES
  ====================================================== */

    if (formData.aadhaar_number && formData.aadhaar_number.length !== 12) {
      newErrors.aadhaar_number = "Aadhaar number must be exactly 12 digits";
    }

    /* ======================================================
     PAN VALIDATION
     ONLY IF USER TYPES
  ====================================================== */

    if (formData.pan_number) {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

      if (!panRegex.test(formData.pan_number)) {
        newErrors.pan_number = "PAN format should be like ABCDE1234F";
      }
    }

    /* ======================================================
     BANK VALIDATION
     ONLY IF USER TYPES
  ====================================================== */

    if (
      formData.bank_account_number &&
      formData.bank_account_number.length < 9
    ) {
      newErrors.bank_account_number = "Bank account number is too short";
    }

    /* ======================================================
     IFSC VALIDATION
     ONLY IF USER TYPES
  ====================================================== */

    if (formData.ifsc_code) {
      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

      if (!ifscRegex.test(formData.ifsc_code)) {
        newErrors.ifsc_code = "IFSC format should be like SBIN0001234";
      }
    }

    /* ======================================================
     STOP IF ERRORS
  ====================================================== */

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      Object.keys(formData).forEach((k) => {
        data.append(k, formData[k]);
      });

      Object.keys(files).forEach((k) => {
        if (files[k]) {
          data.append(k, files[k]);
        }
      });

      await axios.post("http://localhost:8000/api/personal-details", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Saved Successfully");

      navigate("/admin/employee-details-personal/list");
    } catch (err) {
      console.log(err);

      alert("Error saving employee");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="cardBox">
        <div className="header">
          <div className="iconBox">
            <FaUserTie />
          </div>

          <div>
            <h3>Create Employee Personal Details</h3>

            <p>Aadhaar, PAN, Bank & Personal Info</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="row g-4">
            <Field
              label="Employee Name"
              icon={<FaUserTie />}
              name="emp_name"
              color="#0d6efd"
              value={formData.emp_name}
              onChange={handleChange}
              error={errors.emp_name}
              placeholder="Enter employee name"
            />

            <Field
              label="Employee ID"
              icon={<FaIdCard />}
              name="emp_id"
              color="#0d6efd"
              value={formData.emp_id}
              onChange={handleChange}
              error={errors.emp_id}
              placeholder="EMP001"
            />

            <Field
              label="Date Of Birth"
              icon={<FaCalendarAlt />}
              name="date_of_birth"
              type="text"
              color="#17a2b8"
              value={formData.date_of_birth}
              onChange={handleChange}
              error={errors.date_of_birth}
              placeholder="dd/mm/yyyy"
            />

            <Field
              label="Date Of Joining"
              icon={<FaCalendarAlt />}
              name="date_of_joining"
              type="text"
              color="#6610f2"
              value={formData.date_of_joining}
              onChange={handleChange}
              error={errors.date_of_joining}
              placeholder="dd/mm/yyyy"
            />

            <Field
              label="Aadhaar Number"
              icon={<FaIdCard />}
              name="aadhaar_number"
              color="#28a745"
              value={formData.aadhaar_number}
              onChange={handleChange}
              error={errors.aadhaar_number}
              placeholder="123412341234"
            />

            <FileField
              label="Aadhaar File"
              name="aadhaar_file"
              handleFileChange={handleFileChange}
              filePreview={filePreview}
              errors={errors}
            />

            <Field
              label="PAN Number"
              icon={<FaIdCard />}
              name="pan_number"
              color="#dc3545"
              value={formData.pan_number}
              onChange={handleChange}
              error={errors.pan_number}
              placeholder="ABCDE1234F"
            />

            <FileField
              label="PAN File"
              name="pan_file"
              handleFileChange={handleFileChange}
              filePreview={filePreview}
              errors={errors}
            />

            <Field
              label="Bank Account"
              icon={<FaUniversity />}
              name="bank_account_number"
              color="#ffc107"
              value={formData.bank_account_number}
              onChange={handleChange}
              error={errors.bank_account_number}
              placeholder="123456789012"
            />

            <FileField
              label="Bank File"
              name="bank_file"
              handleFileChange={handleFileChange}
              filePreview={filePreview}
              errors={errors}
            />

            <Field
              label="IFSC Code"
              icon={<FaIdCard />}
              name="ifsc_code"
              color="#0d6efd"
              value={formData.ifsc_code}
              onChange={handleChange}
              error={errors.ifsc_code}
              placeholder="SBIN0001234"
            />
          </div>

          <div className="col-12 mt-4 d-flex justify-content-between">
            <button
              type="button"
              className="btn btn-outline-dark px-4 rounded-pill"
              onClick={() => window.history.back()}
            >
              ← Back
            </button>

            <button
              type="submit"
              className="btn btn-primary px-5 rounded-pill"
              disabled={loading}
            >
              <FaSave className="me-2" />

              {loading ? "Saving..." : "Save Details"}
            </button>
          </div>
        </form>
      </div>

      <style>{`

.page{
  position:relative;
  padding:30px;
  min-height:100vh;
  overflow:hidden;
  background:
  linear-gradient(135deg,#eef4ff,#f5f7fb,#edf2ff);
}

.page::before{
  content:"";
  position:absolute;
  width:350px;
  height:350px;
  background:rgba(13,110,253,0.12);
  border-radius:50%;
  top:-120px;
  left:-120px;
  animation:move1 8s infinite alternate ease-in-out;
}

.page::after{
  content:"";
  position:absolute;
  width:300px;
  height:300px;
  background:rgba(102,16,242,0.12);
  border-radius:50%;
  bottom:-100px;
  right:-100px;
  animation:move2 10s infinite alternate ease-in-out;
}

.cardBox{
  position:relative;
  z-index:2;
  background:rgba(255,255,255,0.72);
  backdrop-filter:blur(14px);
  padding:30px;
  border-radius:24px;
  box-shadow:
  0 10px 25px rgba(0,0,0,0.08),
  0 0 0 1px rgba(255,255,255,0.4);
}

.header{
  display:flex;
  gap:15px;
  align-items:center;
  margin-bottom:25px;
}

.iconBox{
  width:58px;
  height:58px;
  display:flex;
  align-items:center;
  justify-content:center;
  background:linear-gradient(135deg,#0d6efd,#6610f2);
  color:white;
  border-radius:16px;
  font-size:24px;
  box-shadow:0 8px 20px rgba(13,110,253,0.25);
}

.header h3{
  margin:0;
  font-weight:700;
}

.header p{
  margin:0;
  color:#6c757d;
}

.formRow{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:15px;
  padding:12px 0;
}

.leftSide{
  width:220px;
  display:flex;
  align-items:center;
  gap:10px;
  font-weight:600;
  white-space:nowrap;
}

.icon{
  font-size:20px;
}

.fileIcon{
  color:#6c757d;
}

.inputBox{
  flex:1;
  border-radius:14px !important;
  border:1px solid #dbe4ff !important;
  background:rgba(255,255,255,0.9) !important;
  transition:border-color .15s ease,
  box-shadow .15s ease !important;
  box-shadow:none !important;
}

.inputBox:focus{
  border-color:#0d6efd !important;
  box-shadow:
  0 0 0 4px rgba(13,110,253,0.12) !important;
}

.inputError{
  border:1px solid #dc3545 !important;
  background:#fff5f5 !important;
}

.errorBox{
  margin-top:6px;
  background:#ffe9ec;
  color:#dc3545;
  padding:8px 12px;
  border-radius:10px;
  font-size:13px;
  font-weight:600;
}

.btn-primary{
  background:linear-gradient(135deg,#0d6efd,#6610f2);
  border:none;
}

.btn-outline-dark{
  border-radius:12px;
}

@media (max-width:768px){

  .formRow{
    flex-direction:column;
    align-items:flex-start;
  }

  .leftSide{
    width:100%;
  }

  .inputBox{
    width:100%;
  }

  .cardBox{
    padding:20px;
  }

}

      `}</style>
    </div>
  );
}

export default CreateEmployeePersonalDetails;
