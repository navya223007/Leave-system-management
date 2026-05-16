// EDIT PAGE
// EditEmployeePersonalDetails.jsx

import React from "react";

function EditEmployeePersonalDetails() {
  return (
    <div
      className="p-4 rounded-4"
      style={{
        background: "linear-gradient(to right, #f6d365, #fda085)",
      }}
    >
      <h3 className="fw-bold mb-4">Edit Employee Details</h3>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label>Name</label>
          <input type="text" className="form-control" defaultValue="Navya" />
        </div>

        <div className="col-md-6 mb-3">
          <label>Aadhaar</label>
          <input type="text" className="form-control" defaultValue="XXXX1234" />
        </div>

        <div className="col-md-6 mb-3">
          <label>PAN</label>
          <input
            type="text"
            className="form-control"
            defaultValue="ABCDE1234F"
          />
        </div>

        <div className="col-md-6 mb-3">
          <label>IFSC Code</label>
          <input
            type="text"
            className="form-control"
            defaultValue="SBIN000123"
          />
        </div>
      </div>

      <button className="btn btn-dark mt-3 px-4">Update</button>
    </div>
  );
}

export default EditEmployeePersonalDetails;
