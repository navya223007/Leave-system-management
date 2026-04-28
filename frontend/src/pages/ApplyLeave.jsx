import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import { FaCalendarAlt, FaTrash } from "react-icons/fa";
import "react-datepicker/dist/react-datepicker.css";

export default function ApplyLeave() {
  const employee = JSON.parse(localStorage.getItem("user")) || {};
  const location = useLocation();
  const navigate = useNavigate();

  const editData = location.state?.leave || null;
  const isEdit = !!editData;

  const halfRef = useRef(null);
  const singleRef = useRef(null);
  const multiRef = useRef(null);

  const today = new Date();

  const [leaveType, setLeaveType] = useState("half");
  const [subType, setSubType] = useState("single");

  const [date, setDate] = useState(null);
  const [session, setSession] = useState("");

  const [selectedDates, setSelectedDates] = useState([]);

  const [reasonType, setReasonType] = useState("");
  const [reasonText, setReasonText] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ================= EDIT MODE LOAD =================
  useEffect(() => {
    if (!editData) return;

    setLeaveType(editData.leave_type || "half");
    setSubType(editData.sub_type || "single");

    setDate(editData.date ? new Date(editData.date) : null);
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

  // ================= RESET ONLY ON USER CHANGE =================
  useEffect(() => {
    if (!isEdit) {
      setDate(null);
      setSession("");
      setSelectedDates([]);
    }
  }, [leaveType]);

  useEffect(() => {
    if (!isEdit && leaveType === "full") {
      setDate(null);
    }
  }, [subType]);

  // ================= VALIDATION =================
  const validate = () => {
    if (!leaveType) return "Select leave type";

    if (leaveType === "half") {
      if (!date) return "Select date";
      if (!session) return "Select Morning or Afternoon";
    }

    if (leaveType === "full") {
      if (subType === "single" && !date) return "Select single date";

      if (subType === "multi" && selectedDates.length === 0)
        return "Select at least one date";
    }

    if (!reasonType) return "Select reason";

    if (reasonType === "other" && !reasonText) return "Enter reason text";

    return null;
  };

  // ================= MULTI DATE =================
  const addMultiDate = (d) => {
    const val = formatLocalDate(d);
    if (!selectedDates.includes(val)) {
      setSelectedDates([...selectedDates, val]);
    }
  };

  const removeDate = (d) => {
    setSelectedDates(selectedDates.filter((x) => x !== d));
  };
  const formatLocalDate = (d) => {
    if (!d) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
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
      department: employee.department,
      leave_type: leaveType,
      sub_type: leaveType === "full" ? subType : null,
      date: date ? formatLocalDate(date) : null,
      selected_dates: subType === "multi" ? selectedDates : [],
      session: leaveType === "half" ? session : null,
      reason_type: reasonType,
      reason_text: reasonText,
    };

    try {
      const res = isEdit
        ? await axios.put(
            `http://localhost:5000/api/leaves/update/${editData.id}`,
            payload,
          )
        : await axios.post("http://localhost:5000/api/leaves/apply", payload);

      alert(res.data.message);
      navigate("/employee");
    } catch (err) {
      setError("Submit failed");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100 p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-center text-blue-700 mb-4">
          {isEdit ? "Edit Leave" : "Apply Leave"}
        </h2>

        {error && <p className="text-red-500 text-center">{error}</p>}

        {/* EMP INFO */}
        <div className="bg-blue-50 p-3 rounded mb-4 text-center">
          {employee.name} | {employee.emp_id}
        </div>

        {/* LEAVE TYPE */}
        <div className="flex gap-4 mb-4">
          <label>
            <input
              type="radio"
              checked={leaveType === "half"}
              onChange={() => setLeaveType("half")}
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

        {/* HALF */}
        {leaveType === "half" && (
          <div className="mb-4 space-y-3">
            <button
              onClick={() => halfRef.current.setOpen(true)}
              className="p-3 bg-blue-500 text-white rounded-lg"
            >
              <FaCalendarAlt />
            </button>

            {date && (
              <div className="flex items-center gap-2 bg-blue-100 px-3 py-1 rounded-full">
                {formatLocalDate(date)}
                <FaTrash onClick={() => setDate(null)} />
              </div>
            )}

            <DatePicker
              ref={halfRef}
              selected={date}
              onChange={(d) => setDate(d)}
              minDate={today}
              className="hidden"
            />

            {/* SESSION */}
            <div className="flex gap-4">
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
          </div>
        )}

        {/* FULL */}
        {leaveType === "full" && (
          <div>
            <select
              value={subType}
              onChange={(e) => setSubType(e.target.value)}
              className="w-full p-2 border rounded mb-3"
            >
              <option value="single">Single</option>
              <option value="multi">Multiple</option>
            </select>

            {/* SINGLE */}
            {subType === "single" && (
              <div className="mb-3">
                <button
                  onClick={() => singleRef.current.setOpen(true)}
                  className="p-3 bg-green-500 text-white rounded-lg"
                >
                  <FaCalendarAlt />
                </button>

                {date && (
                  <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full">
                    {formatLocalDate(date)}
                    <FaTrash onClick={() => setDate(null)} />
                  </div>
                )}

                <DatePicker
                  ref={singleRef}
                  selected={date}
                  onChange={(d) => setDate(d)}
                  minDate={today}
                  className="hidden"
                />
              </div>
            )}

            {/* MULTI */}
            {subType === "multi" && (
              <>
                <button
                  onClick={() => multiRef.current.setOpen(true)}
                  className="p-3 bg-purple-500 text-white rounded-lg mb-3"
                >
                  <FaCalendarAlt />
                </button>

                <DatePicker
                  ref={multiRef}
                  onChange={addMultiDate}
                  minDate={today}
                  className="hidden"
                />

                <div className="flex flex-wrap gap-2">
                  {selectedDates.map((d, i) => (
                    <div
                      key={i}
                      className="bg-purple-100 px-3 py-1 rounded-full flex gap-2"
                    >
                      {d}
                      <FaTrash onClick={() => removeDate(d)} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* REASON */}
        <div className="mt-4">
          <label>Reason</label>

          <div className="flex gap-3 mt-2 flex-wrap">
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
              className="w-full border p-2 mt-2 rounded"
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
            />
          )}
        </div>

        {/* SUBMIT */}
        <button
          onClick={submit}
          className="w-full mt-5 bg-blue-600 text-white py-2 rounded-lg"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
    </div>
  );
}
