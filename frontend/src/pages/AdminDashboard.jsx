import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard() {
  const [data, setData] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  // FETCH COUNTS
  const fetchCounts = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/dashboard/admin-counts",
      );

      setData(res.data);
    } catch (err) {
      console.log(err.message);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Admin Dashboard</h2>

      <div style={styles.grid}>
        <div style={{ ...styles.card, background: "#fff3cd" }}>
          <h3>Pending</h3>
          <h1>{data.pending}</h1>
        </div>

        <div style={{ ...styles.card, background: "#d1e7dd" }}>
          <h3>Approved</h3>
          <h1>{data.approved}</h1>
        </div>

        <div style={{ ...styles.card, background: "#f8d7da" }}>
          <h3>Rejected</h3>
          <h1>{data.rejected}</h1>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

const styles = {
  container: {
    padding: 20,
  },
  title: {
    marginBottom: 20,
  },
  grid: {
    display: "flex",
    gap: 20,
  },
  card: {
    flex: 1,
    padding: 20,
    borderRadius: 10,
    textAlign: "center",
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
  },
};
