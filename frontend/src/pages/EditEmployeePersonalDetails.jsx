import React, { useEffect, useState, memo } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaIdCard,
  FaUniversity,
  FaCalendarAlt,
  FaUpload,
  FaSave,
  FaUserTie,
} from "react-icons/fa";

/* ================= FIELD ================= */

const Field = memo(({ label, icon, name, value, onChange, color, error }) => (
  <div className="col-lg-6">
    <div className="formRow">
      <div className="leftSide">
        <span className="icon" style={{ color }}>
          {icon}
        </span>
        <span className="label">{label}</span>
      </div>

      <div style={{ flex: 1 }}>
        <input
          className={`form-control form-control-lg inputBox ${error ? "inputError" : ""}`}
          name={name}
          value={value || ""}
          onChange={onChange}
        />
        {error && <div className="errorBox">⚠ {error}</div>}
      </div>
    </div>
  </div>
));

/* ================= FILE ================= */

const FileField = memo(({ label, name, onChange, preview }) => (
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
          onChange={onChange}
        />

        {preview && (
          <img
            src={preview}
            alt="preview"
            style={{ width: 60, marginTop: 8 }}
          />
        )}
      </div>
    </div>
  </div>
));

/* ================= MAIN ================= */

function EditEmployeePersonalDetails() {
  const { emp_id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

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

  const [files, setFiles] = useState({});
  const [preview, setPreview] = useState({});
  const [errors, setErrors] = useState({});

  /* ================= HANDLE INPUT (WITH VALIDATION SAME AS CREATE) ================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;
    let newErrors = { ...errors };

    // ================= DATE FORMAT =================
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
    }

    // ================= PAN =================
    if (name === "pan_number") {
      updatedValue = value.toUpperCase().slice(0, 10);
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

      if (updatedValue && !panRegex.test(updatedValue)) {
        newErrors.pan_number = "PAN format should be ABCDE1234F";
      } else {
        delete newErrors.pan_number;
      }
    }

    // ================= AADHAAR =================
    if (name === "aadhaar_number") {
      updatedValue = value.replace(/\D/g, "").slice(0, 12);

      if (updatedValue && updatedValue.length !== 12) {
        newErrors.aadhaar_number = "Aadhaar must be 12 digits";
      } else {
        delete newErrors.aadhaar_number;
      }
    }

    // ================= BANK =================
    if (name === "bank_account_number") {
      updatedValue = value.replace(/\D/g, "").slice(0, 18);

      if (updatedValue && updatedValue.length < 9) {
        newErrors.bank_account_number = "Bank number too short";
      } else {
        delete newErrors.bank_account_number;
      }
    }

    // ================= IFSC =================
    if (name === "ifsc_code") {
      updatedValue = value.toUpperCase().slice(0, 11);
      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

      if (updatedValue && !ifscRegex.test(updatedValue)) {
        newErrors.ifsc_code = "Invalid IFSC format";
      } else {
        delete newErrors.ifsc_code;
      }
    }

    // ================= EMP NAME =================
    if (name === "emp_name") {
      if (!updatedValue.trim()) {
        newErrors.emp_name = "Employee Name required";
      } else if (updatedValue.trim().length < 3) {
        newErrors.emp_name = "Minimum 3 letters";
      } else {
        delete newErrors.emp_name;
      }
    }

    // ================= FINAL SET =================
    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setErrors(newErrors);
  };

  /* ================= FILE ================= */

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const name = e.target.name;

    setFiles({ ...files, [name]: file });

    const reader = new FileReader();
    reader.onload = () => setPreview((p) => ({ ...p, [name]: reader.result }));
    reader.readAsDataURL(file);
  };

  /* ================= UPDATE API ================= */

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const data = new FormData();

      // ✅ THIS IS THE FIX YOU ASKED
      Object.keys(formData).forEach((k) => {
        data.append(k, formData[k] || "");
      });

      Object.keys(files).forEach((k) => {
        if (files[k]) {
          data.append(k, files[k]);
        }
      });

      await axios.put(
        `http://localhost:8000/api/personal-details/${emp_id}`,
        data,
      );

      alert("Updated Successfully");
      navigate("/admin/employee-details-personal/list");
    } catch (err) {
      console.log(err);
      alert("Update Failed");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  };
  useEffect(() => {
    const load = async () => {
      const res = await axios.get(
        `http://localhost:8000/api/personal-details/${emp_id}`,
      );

      const data = res.data;

      setFormData({
        ...data,
        date_of_birth: formatDate(data.date_of_birth),
        date_of_joining: formatDate(data.date_of_joining),
      });
    };

    load();
  }, [emp_id]);

  return (
    <div className="page">
      <div className="cardBox">
        {/* HEADER */}
        <div className="header">
          <div className="iconBox">
            <FaUserTie />
          </div>
          <div>
            <h3>Edit Employee Personal Details</h3>
            <p>Update Aadhaar, PAN, Bank, Files</p>
          </div>
        </div>

        <form onSubmit={handleUpdate}>
          <div className="row g-4">
            <Field
              label="Name"
              icon={<FaUserTie />}
              name="emp_name"
              value={formData.emp_name}
              onChange={handleChange}
              color="#0d6efd"
              error={errors.emp_name}
            />

            <Field
              label="Emp ID"
              icon={<FaIdCard />}
              name="emp_id"
              value={formData.emp_id}
              onChange={handleChange}
              color="#0d6efd"
            />

            <Field
              label="Date Of Birth"
              icon={<FaCalendarAlt />}
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              color="#17a2b8"
              error={errors.date_of_birth}
            />

            <Field
              label="Date Of Joining"
              icon={<FaCalendarAlt />}
              name="date_of_joining"
              value={formData.date_of_joining}
              onChange={handleChange}
              color="#6610f2"
              error={errors.date_of_joining}
            />

            <Field
              label="Aadhaar"
              icon={<FaIdCard />}
              name="aadhaar_number"
              value={formData.aadhaar_number}
              onChange={handleChange}
              color="#28a745"
              error={errors.aadhaar_number}
            />

            <FileField
              label="Aadhaar File"
              name="aadhaar_file"
              onChange={handleFileChange}
              preview={preview.aadhaar_file}
            />

            <Field
              label="PAN"
              icon={<FaIdCard />}
              name="pan_number"
              value={formData.pan_number}
              onChange={handleChange}
              color="#dc3545"
            />

            <FileField
              label="PAN File"
              name="pan_file"
              onChange={handleFileChange}
              preview={preview.pan_file}
            />

            <Field
              label="Bank"
              icon={<FaUniversity />}
              name="bank_account_number"
              value={formData.bank_account_number}
              onChange={handleChange}
              color="#ffc107"
            />

            <FileField
              label="Bank File"
              name="bank_file"
              onChange={handleFileChange}
              preview={preview.bank_file}
            />
          </div>

          {/* BUTTONS */}
          <div className="d-flex justify-content-between mt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-dark rounded-pill px-4"
            >
              Back
            </button>

            <button
              type="submit"
              className="btn btn-success rounded-pill px-5"
              disabled={loading}
            >
              <FaSave className="me-2" />
              {loading ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </div>

      {/* ================= STYLE (SAME AS CREATE + GREEN TOUCH) ================= */}

      <style>{`
.page{
  min-height:100vh;
  padding:30px;
  // background:linear-gradient(135deg,#eef4ff,#f5f7fb,#edf2ff);
    background:rgba(138, 158, 90, 0.75);
}

.cardBox{
  background:rgba(138, 158, 90, 0.75);
  backdrop-filter:blur(14px);
  padding:30px;
  border-radius:24px;
}

/* ================= HEADER ================= */

.header{
  display:flex;
  gap:15px;
  margin-bottom:25px;
  align-items:center;
}

.iconBox{
  width:58px;
  height:58px;
  display:flex;
  align-items:center;
  justify-content:center;
  background:linear-gradient(135deg,#198754,#0d6efd);
  color:white;
  border-radius:16px;
}

/* ================= FORM ROW (FIXED) ================= */

.formRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 12px 0;
}

.leftSide {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 220px;
  font-weight: 600;
  white-space: nowrap;
}

/* ================= ICON + LABEL ================= */

.icon {
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.label {
  font-size: 14px;
  color: #333;
}

/* ================= INPUT ================= */

.inputBox {
  flex: 1;
  width: 100%;
  border-radius: 14px !important;
}

.inputError {
  border: 1px solid red !important;
}

/* ================= ERROR ================= */

.errorBox {
  margin-top: 6px;
  font-size: 12px;
  color: red;
}

/* ================= MOBILE RESPONSIVE ================= */


`}</style>
    </div>
  );
}

export default EditEmployeePersonalDetails;
