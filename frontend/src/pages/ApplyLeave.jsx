import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

function ApplyLeave() {
  const employee = JSON.parse(localStorage.getItem("user")) || {};
  const location = useLocation();
  const navigate = useNavigate();

  const editData = location.state?.leave || null;
  const isEdit = !!editData;

  const today = new Date().toISOString().split("T")[0];

  const [leaveType, setLeaveType] = useState("half");
  const [subType, setSubType] = useState("single");

  const [date, setDate] = useState("");
  const [session, setSession] = useState("");

  const [selectedDates, setSelectedDates] = useState([]);

  const [reasonType, setReasonType] = useState("");
  const [reasonText, setReasonText] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ================= EDIT MODE =================
  useEffect(() => {
    if (!editData) return;

    setLeaveType(editData.leave_type || "half");
    setSubType(editData.sub_type || "single");

    setDate(editData.date ? editData.date.split("T")[0] : "");
    setSession(editData.session || "");

    setReasonType(editData.reason_type || "");
    setReasonText(editData.reason_text || "");

    try {
      const parsed =
        typeof editData.selected_dates === "string"
          ? JSON.parse(editData.selected_dates)
          : editData.selected_dates;

      setSelectedDates(parsed || []);
    } catch {
      setSelectedDates([]);
    }
  }, [editData]);

  // ================= ADD MULTI DATE =================
  const addDate = (e) => {
    const value = e.target.value;
    if (!value) return;

    if (new Date(value) < new Date(today)) return; // prevent past date

    if (!selectedDates.includes(value)) {
      setSelectedDates([...selectedDates, value]);
    }
  };

  const removeDate = (d) => {
    setSelectedDates(selectedDates.filter((x) => x !== d));
  };

  // ================= VALIDATION =================
  const validate = () => {
    if (!reasonType) return "Select reason type";

    if (leaveType === "half" && !session) return "Select session";

    if (leaveType === "half" && !date) return "Select date";

    if (leaveType === "full") {
      if (subType === "single" && !date) return "Select date";

      if (subType === "multi" && selectedDates.length === 0)
        return "Select at least one date";
    }

    if (reasonType === "other" && !reasonText) return "Enter reason";

    return null;
  };

  // ================= SUBMIT =================
  const submit = async () => {
    const err = validate();
    if (err) return setError(err);

    setError("");
    setLoading(true);

    const payload = {
      emp_id: employee.emp_id,
      name: employee.name,
      department: employee.department || "General",
      leave_type: leaveType,
      sub_type: leaveType === "full" ? subType : null,
      date: leaveType === "half" ? date : subType === "single" ? date : null,
      selected_dates: subType === "multi" ? selectedDates : [],
      session: leaveType === "half" ? session : null,
      reason_type: reasonType,
      reason_text: reasonText,
    };

    try {
      let res;

      if (isEdit) {
        // ✅ UPDATE EXISTING CARD (IMPORTANT)
        res = await axios.put(
          `http://localhost:5000/api/leaves/update/${editData.id}`,
          payload,
        );
      } else {
        // ❌ NEW CARD ONLY
        res = await axios.post(
          "http://localhost:5000/api/leaves/apply",
          payload,
        );
      }

      alert(res.data.message);
      navigate("/employee");
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError("Submit failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2>{isEdit ? "Edit Leave" : "Apply Leave"}</h2>

        {error && <p style={styles.error}>{error}</p>}

        {/* EMPLOYEE INFO */}
        <div style={styles.info}>
          {employee.name} | {employee.emp_id} | {employee.department}
        </div>

        {/* LEAVE TYPE */}
        <label>Leave Type</label>
        <div style={styles.radioRow}>
          <label>
            <input
              type="radio"
              checked={leaveType === "half"}
              onChange={() => {
                setLeaveType("half");
                setSelectedDates([]);
              }}
            />{" "}
            Half Day
          </label>

          <label>
            <input
              type="radio"
              checked={leaveType === "full"}
              onChange={() => setLeaveType("full")}
            />{" "}
            Full Day
          </label>
        </div>

        {/* HALF DAY */}
        {leaveType === "half" && (
          <>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={styles.input}
            />

            <div style={styles.radioRow}>
              <label>
                <input
                  type="radio"
                  checked={session === "morning"}
                  onChange={() => setSession("morning")}
                />{" "}
                Morning
              </label>

              <label>
                <input
                  type="radio"
                  checked={session === "afternoon"}
                  onChange={() => setSession("afternoon")}
                />{" "}
                Afternoon
              </label>
            </div>
          </>
        )}

        {/* FULL DAY */}
        {leaveType === "full" && (
          <>
            <select
              value={subType}
              onChange={(e) => setSubType(e.target.value)}
              style={styles.input}
            >
              <option value="single">Single Day</option>
              <option value="multi">Multiple Days</option>
            </select>

            {subType === "single" && (
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={styles.input}
              />
            )}

            {subType === "multi" && (
              <>
                <input type="date" min={today} onChange={addDate} />

                <div>
                  {selectedDates.map((d, i) => (
                    <div key={i} style={styles.dateRow}>
                      {d}
                      <button onClick={() => removeDate(d)}>X</button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* REASON */}
        <label>Reason</label>
        <div style={styles.radioRow}>
          {["sick", "travel", "family", "other"].map((r) => (
            <label key={r}>
              <input
                type="radio"
                checked={reasonType === r}
                onChange={() => setReasonType(r)}
              />{" "}
              {r}
            </label>
          ))}
        </div>

        {reasonType === "other" && (
          <textarea
            style={styles.input}
            value={reasonText}
            onChange={(e) => setReasonText(e.target.value)}
          />
        )}

        {/* BUTTONS */}
        <div style={styles.btnRow}>
          <button onClick={() => navigate(-1)} style={styles.backBtn}>
            Back
          </button>

          <button onClick={submit} disabled={loading} style={styles.submitBtn}>
            {loading
              ? isEdit
                ? "Updating..."
                : "Submitting..."
              : isEdit
                ? "Update"
                : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ApplyLeave;

/* ================= STYLES ================= */
const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg,#e3f2fd,#f5f5f5)",
  },

  card: {
    width: 460,
    padding: 20,
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
  },

  info: {
    background: "#e3f2fd",
    padding: 10,
    marginBottom: 10,
  },

  input: {
    width: "100%",
    padding: 8,
    marginBottom: 10,
  },

  radioRow: {
    display: "flex",
    gap: 15,
    marginBottom: 10,
  },

  btnRow: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: 15,
  },

  backBtn: {
    width: "48%",
    padding: 10,
    background: "#757575",
    color: "#fff",
    border: "none",
    borderRadius: 6,
  },

  submitBtn: {
    width: "48%",
    padding: 10,
    background: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: 6,
  },

  error: {
    color: "red",
    marginBottom: 10,
  },
};
