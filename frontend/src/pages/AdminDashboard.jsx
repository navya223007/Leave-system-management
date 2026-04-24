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

      setData({
        pending: res.data.pending ?? 0,
        approved: res.data.approved ?? 0,
        rejected: res.data.rejected ?? 0,
      });
    } catch (err) {
      console.log(err.message);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  return (
    <>
      <div style={styles.container}>
        <h2 style={styles.title}>Admin Dashboard</h2>

        <div className="dashboard-grid">
          <div className="card pending">
            <h3>Pending</h3>
            <h1>{data.pending}</h1>
          </div>

          <div className="card approved">
            <h3>Approved</h3>
            <h1>{data.approved}</h1>
          </div>

          <div className="card rejected">
            <h3>Rejected</h3>
            <h1>{data.rejected}</h1>
          </div>
        </div>
      </div>

      {/* Responsive CSS */}

      <style>{`

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .card {
          padding: 25px;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
          transition: 0.3s;
        }

        .card:hover {
          transform: translateY(-5px);
        }

        .pending {
          background: #fff3cd;
        }

        .approved {
          background: #d1e7dd;
        }

        .rejected {
          background: #f8d7da;
        }

        /* Tablet */

        @media (max-width: 992px) {
          .dashboard-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        /* Mobile */

        @media (max-width: 576px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }

          .card h1 {
            font-size: 28px;
          }

          .card h3 {
            font-size: 16px;
          }
        }

      `}</style>
    </>
  );
}

export default AdminDashboard;

const styles = {
  container: {
    padding: "20px",
    minHeight: "100vh",
    background: "#f4f6f9",
  },

  title: {
    marginBottom: "20px",
    fontSize: "24px",
    fontWeight: "bold",
  },
};
