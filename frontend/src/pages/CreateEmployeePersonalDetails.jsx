import React, { useState } from "react";
import axios from "axios";
import {
  FaIdCard,
  FaUniversity,
  FaCalendarAlt,
  FaUpload,
  FaSave,
  FaUserTie,
} from "react-icons/fa";

function CreateEmployeePersonalDetails() {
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

  const [files, setFiles] = useState({
    aadhaar_file: null,
    pan_file: null,
    bank_file: null,
    ifsc_file: null, // ✅ ADD THIS
  });
  const [filePreview, setFilePreview] = useState({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const validateAadhaar = (value) => {
    return /^\d{12}$/.test(value); // 12 digits only
  };

  const validatePAN = (value) => {
    return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value); // ABCDE1234F
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({ ...formData, [name]: value });

    let newErrors = { ...errors };

    // Aadhaar validation
    if (name === "aadhaar_number") {
      if (!validateAadhaar(value)) {
        newErrors.aadhaar_number = "Aadhaar must be 12 digits";
      } else {
        delete newErrors.aadhaar_number;
      }
    }

    // PAN validation
    if (name === "pan_number") {
      if (!validatePAN(value)) {
        newErrors.pan_number = "Invalid PAN format (ABCDE1234F)";
      } else {
        delete newErrors.pan_number;
      }
    }

    setErrors(newErrors);
  };

  const handleFileChange = (e) => {
    const { name, files: fileList } = e.target;
    const file = fileList[0];

    if (!file) return;

    setFiles((prev) => ({
      ...prev,
      [name]: file,
    }));

    // preview only when file selected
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
      // if not image → still store but no preview
      setFilePreview((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const data = new FormData();

      Object.keys(formData).forEach((k) => data.append(k, formData[k]));
      Object.keys(files).forEach((k) => files[k] && data.append(k, files[k]));

      await axios.post("http://localhost:3000/api/personal-details", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Saved Successfully");
    } catch (err) {
      alert("Error");
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, icon, name, type = "text", color }) => (
    <div className="col-lg-6">
      <div className="formRow">
        <div className="leftSide">
          <span className="icon" style={{ color }}>
            {icon}
          </span>
          <span className="label">{label}</span>
        </div>

        <input
          type={type}
          className="form-control form-control-lg inputBox"
          name={name}
          value={formData[name]}
          onChange={handleChange}
        />
      </div>
    </div>
  );

  const FileField = ({ label, name }) => (
    <div className="col-lg-6">
      <div className="formRow">
        {/* LEFT LABEL */}
        <div className="leftSide">
          <span className="icon fileIcon">
            <FaUpload />
          </span>
          <span className="label">{label}</span>
        </div>

        {/* RIGHT SIDE */}
        <div style={{ flex: 1 }}>
          <input
            type="file"
            className="form-control form-control-lg inputBox"
            name={name}
            onChange={handleFileChange}
          />

          {/* ERROR MESSAGE */}
          {errors[name] && (
            <small style={{ color: "red" }}>{errors[name]}</small>
          )}

          {/* ✅ PREVIEW (CORRECT PLACE) */}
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
  );
  return (
    <div className="page">
      <div className="cardBox">
        {/* HEADER */}
        <div className="header">
          <div className="iconBox">
            <FaUserTie />
          </div>
          <div>
            <h3>Create Employee Personal Details</h3>
            <p>Aadhaar, PAN, Bank & Personal Info</p>
          </div>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="row g-4">
            <Field
              label="Employee Name"
              icon={<FaUserTie />}
              name="emp_name"
              color="#0d6efd"
            />
            <Field
              label="Employee ID"
              icon={<FaIdCard />}
              name="emp_id"
              color="#0d6efd"
            />
            <Field
              label="Date Of Birth"
              icon={<FaCalendarAlt />}
              name="date_of_birth"
              type="date"
              color="#17a2b8"
            />
            <Field
              label="Date Of Joining"
              icon={<FaCalendarAlt />}
              name="date_of_joining"
              type="date"
              color="#6610f2"
            />

            <Field
              label="Aadhaar Number"
              icon={<FaIdCard />}
              name="aadhaar_number"
              color="#28a745"
            />
            <FileField label="Aadhaar File" name="aadhaar_file" />

            <Field
              label="PAN Number"
              icon={<FaIdCard />}
              name="pan_number"
              color="#dc3545"
            />
            <FileField label="PAN File" color="#dc3545" name="pan_file" />

            <Field
              label="Bank Account"
              icon={<FaUniversity />}
              name="bank_account_number"
              color="#ffc107"
            />
            <FileField label="Bank File" name="bank_file" />

            <Field
              label="IFSC Code"
              icon={<FaIdCard />}
              name="ifsc_code" // ✅ FIXED
              color="#0d6efd"
            />
          </div>

          {/* ✅ ONLY ADDED BUTTONS (NO UI CHANGE) */}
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

      {/* STYLE (UNCHANGED) */}
      <style>{`
        .page{
          padding:30px;
          background:#f5f7fb;
          min-height:100vh;
        }

        .cardBox{
          background:white;
          padding:30px;
          border-radius:18px;
          box-shadow:0 10px 25px rgba(0,0,0,0.08);
        }

        .header{
          display:flex;
          gap:15px;
          align-items:center;
          margin-bottom:25px;
        }

        .iconBox{
          width:55px;
          height:55px;
          display:flex;
          align-items:center;
          justify-content:center;
          background:linear-gradient(135deg,#0d6efd,#4f8cff);
          color:white;
          border-radius:12px;
          font-size:22px;
        }

        .formRow{
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:15px;
          padding:10px 0;
        }

        .leftSide{
          width:200px;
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
          border-radius:10px;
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
        }
      `}</style>
    </div>
  );
}

export default CreateEmployeePersonalDetails;
