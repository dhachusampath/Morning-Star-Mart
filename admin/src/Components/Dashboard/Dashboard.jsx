import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import {
  FiUsers,
  FiShoppingBag,
  FiDollarSign,
  FiTrendingUp,
  FiPackage,
  FiAlertTriangle,
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";

import axios from "axios";

import { Bar, Doughnut, Line } from "react-chartjs-2";

// IMPORTANT FIX — include PointElement!
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { useStore } from "../context/Store";

// REGISTER ONLY ONCE OUTSIDE THE COMPONENT
ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { API_BASE_URL } = useStore();
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    console.log("Calling Dashboard API...");

    axios
      .get(`${API_BASE_URL}/api/admin`)
      .then((res) => {
        console.log("Dashboard API Success:", res.data);
        setMetrics(res.data);
      })
      .catch((err) => {
        console.log("Dashboard API Error:", err);
      });
  }, []);

  if (!metrics)
    return <div className="admin-loading">Loading dashboard...</div>;

  return (
    <div className="admin-dashboard">
      <h1 className="admin-title">Admin Dashboard</h1>

      {/* TOP METRICS */}
      <div className="admin-metrics-grid">
        <div className="admin-metric-card">
          <FiUsers className="admin-icon" />
          <h3>{metrics.totalUsers}</h3>
          <p>Total Users</p>
        </div>

        <div className="admin-metric-card">
          <FiShoppingBag className="admin-icon" />
          <h3>{metrics.totalOrders}</h3>
          <p>Total Orders</p>
        </div>

        <div className="admin-metric-card">
          <span className="admin-currency-icon">LKR</span>
          <h3>Rs. {metrics.totalRevenue.toLocaleString()}</h3>
          <p>Total Revenue</p>
        </div>

        <div className="admin-metric-card">
          <FiTrendingUp className="admin-icon" />
          <h3>Rs. {metrics.todayRevenue.toLocaleString()}</h3>
          <p>Today Revenue</p>
        </div>
      </div>

      {/* SECOND ROW */}
      <div className="admin-metrics-grid">
        <div className="admin-metric-card">
          <FiUsers className="admin-icon" />
          <h3>{metrics.newUsersToday}</h3>
          <p>New Users Today</p>
        </div>

        <div className="admin-metric-card">
          <FiPackage className="admin-icon" />
          <h3>{metrics.lowStockCount}</h3>
          <p>Low Stock Alerts</p>
        </div>

        <div className="admin-metric-card">
          <FiAlertTriangle className="admin-icon" />
          <h3>{metrics.pendingOrders}</h3>
          <p>Pending Orders</p>
        </div>
      </div>

      {/* TOP SELLING PRODUCTS */}
      <div className="admin-top-products">
        <h2>Top Selling Products</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {metrics.topProducts.map((p, i) => (
              <tr key={i}>
                <td>{p.title}</td>
                <td>{p.sold}</td>
                <td>Rs. {p.revenue.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CHARTS SECTION */}
      <div className="admin-charts-row">
        {/* SALES BY CATEGORY */}
        <div className="admin-chart-box">
          <h3>Orders by Payment Method</h3>
          <Doughnut
            data={{
              labels: ["Online", "COD"],
              datasets: [
                {
                  data: [
                    metrics.paymentBreakdown.online,
                    metrics.paymentBreakdown.cod,
                  ],
                  backgroundColor: ["#4CAF50", "#FF9800"],
                },
              ],
            }}
          />
        </div>

        {/* SALES TREND */}
        <div className="admin-chart-box">
          <h3>7-Day Sales Trend</h3>
          <Line
            data={{
              labels: metrics.salesTrend.map((t) => t.date),
              datasets: [
                {
                  label: "Revenue",
                  data: metrics.salesTrend.map((t) => t.total),
                  borderColor: "#4CAF50",
                  tension: 0.4,
                },
              ],
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
