import React, { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";

import { DateRange } from "react-date-range";
import { format } from "date-fns";

import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

import "./Reports.css";
import { useStore } from "../context/Store";

const formatDateTime = (dateStr) => {
  if (!dateStr) return "";
  try {
    return format(new Date(dateStr), "dd MMM yyyy, hh:mm a");
  } catch {
    return dateStr;
  }
};

const Reports = () => {

  const { API_BASE_URL } = useStore();
  const [reportType, setReportType] = useState("customers");
  const [data, setData] = useState([]);

  const [showCalendar, setShowCalendar] = useState(false);

  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);


  const loadReport = () => {
    const from = format(dateRange[0].startDate, "yyyy-MM-dd");
    const to = format(dateRange[0].endDate, "yyyy-MM-dd");

    axios
      .get(`${API_BASE_URL}/api/reports/${reportType}?from=${from}&to=${to}`)
      .then((res) => {
        let reportData = res.data.data || [];

        // 🔥 Convert timestamps
        reportData = reportData.map((item) => {
          const newItem = { ...item };

          Object.keys(newItem).forEach((key) => {
            if (newItem[key] && String(newItem[key]).includes("T")) {
              newItem[key] = formatDateTime(newItem[key]);
            }
          });

          return newItem;
        });

        setData(reportData);
      });
  };

  useEffect(() => {
    loadReport();
  }, [reportType]);

  const exportExcel = () => {
    const sheet = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Report");
    XLSX.writeFile(wb, `${reportType}_report.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(`${reportType.toUpperCase()} REPORT`, 14, 16);
    doc.autoTable({
      startY: 22,
      head: [Object.keys(data[0] || {})],
      body: data.map((row) => Object.values(row)),
    });
    doc.save(`${reportType}_report.pdf`);
  };

  return (
    <div className="mm-report-container">
      <h1 className="mm-report-title">Reports & Analytics</h1>

      {/* Controls */}
      <div className="mm-report-controls">

        {/* Dropdown */}
        <select
          value={reportType}
          className="mm-report-select"
          onChange={(e) => setReportType(e.target.value)}
        >
          <option value="customers">Customer Report</option>
          <option value="revenue">Revenue Report</option>
          <option value="products">Product Report</option>
          <option value="stock">Low Stock Report</option>
          <option value="orders">Order Report</option>
        </select>

        {/* Date Display */}
        <div
          className="mm-date-display"
          onClick={() => setShowCalendar(!showCalendar)}
        >
          {format(dateRange[0].startDate, "dd MMM yyyy")} -{" "}
          {format(dateRange[0].endDate, "dd MMM yyyy")}
        </div>

        {/* Calendar Popup */}
        {showCalendar && (
          <div className="mm-calendar-box">
            <DateRange
              editableDateInputs={true}
              onChange={(item) => setDateRange([item.selection])}
              moveRangeOnFirstSelection={false}
              ranges={dateRange}
            />
            <button
              className="mm-apply-btn"
              onClick={() => {
                loadReport();
                setShowCalendar(false);
              }}
            >
              Apply Filter
            </button>
          </div>
        )}

        <button className="mm-export-btn" onClick={exportPDF}>
          Export PDF
        </button>
        <button className="mm-export-btn" onClick={exportExcel}>
          Export Excel
        </button>
      </div>

      {/* Table */}
      <div className="mm-report-table-wrapper">
        <table className="mm-report-table">
          <thead>
            <tr>
              {Object.keys(data[0] || {}).map((h, i) => (
                <th key={i}>{h.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rIndex) => (
              <tr key={rIndex}>
                {Object.values(row).map((val, cIndex) => (
                  <td key={cIndex}>{String(val)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {data.length === 0 && (
          <p className="mm-empty-report">No data found for this report.</p>
        )}
      </div>
    </div>
  );
};

export default Reports;
