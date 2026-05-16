// READ PAGE
// ReadEmployeePersonalDetails.jsx

import React from "react";

function ReadEmployeePersonalDetails() {
  return (
    <div
      className="p-4 rounded-4 text-dark"
      style={{
        background: "linear-gradient(to right, #89f7fe, #66a6ff)",
      }}
    >
      <h3 className="fw-bold mb-4">Read Employee Details</h3>

      <div className="row">
        <div className="col-md-6 mb-3">
          <strong>Employee ID :</strong> SES-TE001
        </div>

        <div className="col-md-6 mb-3">
          <strong>Name :</strong> Navya
        </div>

        <div className="col-md-6 mb-3">
          <strong>Aadhaar :</strong> XXXX1234
        </div>

        <div className="col-md-6 mb-3">
          <strong>PAN :</strong> ABCDE1234F
        </div>

        <div className="col-md-6 mb-3">
          <strong>DOB :</strong> 2000-10-10
        </div>

        <div className="col-md-6 mb-3">
          <strong>Date of Joining :</strong> 2025-01-01
        </div>

        <div className="col-md-6 mb-3">
          <strong>Last Appraisal :</strong> 2026-01-01
        </div>

        <div className="col-md-6 mb-3">
          <strong>Next Appraisal :</strong> 2027-01-01
        </div>
      </div>
    </div>
  );
}

export default ReadEmployeePersonalDetails;
