import { useEffect, useState } from "react";
import api from "../services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { Link } from "react-router-dom";
import {
  FileDown,
  FileSpreadsheet
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import {
  Users,
  ClipboardList,
  TrendingUp,
  Award,
  XCircle,
  RefreshCw,
  Search,
} from "lucide-react";

import "./AdminPerformance.css";

function AdminPerformance() {
  const [summary, setSummary] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");

  const fetchPerformance = async () => {
    try {
      setLoading(true);
      setError("");

      const [summaryResponse, attemptsResponse] =
        await Promise.all([
          api.get("/admin/performance/summary"),
          api.get("/admin/performance/attempts"),
        ]);

      setSummary(summaryResponse.data);
      setAttempts(attemptsResponse.data);
    } catch (err) {
      console.error("Performance API error:", err);
      setError("Unable to load student performance data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  if (loading) {
    return (
      <div className="performance-loading">
        Loading performance data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="performance-error">
        <p>{error}</p>
        <button onClick={fetchPerformance}>Try Again</button>
      </div>
    );
  }

  // Pass and fail chart data
  const resultData = [
    { name: "Passed", value: summary?.passed || 0 },
    { name: "Failed", value: summary?.failed || 0 },
  ];

  // Course-wise attempts
  const courseMap = {};

  attempts.forEach((attempt) => {
    const courseName = attempt.courseName || "Unknown";

    if (!courseMap[courseName]) {
      courseMap[courseName] = {
        course: courseName,
        total: 0,
      };
    }

    courseMap[courseName].total++;
  });

  const courseData = Object.values(courseMap);

  // Available courses for filter
  const courses = [
    "All",
    ...new Set(
      attempts.map((attempt) => attempt.courseName).filter(Boolean)
    ),
  ];

  // Search and filter student attempts
  const filteredAttempts = attempts.filter((attempt) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      (attempt.studentName || "").toLowerCase().includes(search) ||
      (attempt.email || "").toLowerCase().includes(search);

    const matchesCourse =
      selectedCourse === "All" ||
      attempt.courseName === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  const COLORS = ["#16a34a", "#ef4444"];
  const exportPDF = () => {
  if (filteredAttempts.length === 0) {
    alert("No student records available to export.");
    return;
  }

  const doc = new jsPDF("landscape");

  doc.setFontSize(18);
  doc.text("Smart Learning - Student Performance Report", 14, 18);

  doc.setFontSize(10);
  doc.text(
    `Total Records: ${filteredAttempts.length}`,
    14,
    27
  );

  autoTable(doc, {
    startY: 35,

    head: [[
      "Student",
      "Email",
      "Course",
      "Score",
      "Percentage",
      "Result",
      "Attempted At"
    ]],

    body: filteredAttempts.map((attempt) => [
      attempt.studentName,
      attempt.email,
      attempt.courseName,
      `${attempt.score}/${attempt.totalQuestions}`,
      `${Number(attempt.percentage).toFixed(2)}%`,
      attempt.result,
      new Date(attempt.attemptedAt).toLocaleString()
    ]),

    styles: {
      fontSize: 8,
      cellPadding: 3
    },

    headStyles: {
      fillColor: [79, 70, 229]
    }
  });

  doc.save("SmartLearning-Student-Performance.pdf");
};
const exportExcel = () => {
  if (filteredAttempts.length === 0) {
    alert("No student records available to export.");
    return;
  }

  const excelData = filteredAttempts.map((attempt) => ({
    "Student Name": attempt.studentName,
    "Email": attempt.email,
    "Course": attempt.courseName,
    "Score": `${attempt.score}/${attempt.totalQuestions}`,
    "Percentage": Number(attempt.percentage).toFixed(2) + "%",
    "Result": attempt.result,
    "Attempted At": new Date(
      attempt.attemptedAt
    ).toLocaleString()
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Student Performance"
  );

  XLSX.writeFile(
    workbook,
    "SmartLearning-Student-Performance.xlsx"
  );
};

  return (
    <div className="admin-performance">

      {/* Header */}

      <div className="performance-header">
        <div>
          <h1>Student Performance</h1>
          <p>Monitor student quiz results and learning progress.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchPerformance}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}

      <div className="performance-stats">

        <div className="performance-card">
          <div className="performance-icon blue">
            <ClipboardList />
          </div>
          <div>
            <h3>Total Attempts</h3>
            <h2>{summary?.totalAttempts ?? 0}</h2>
          </div>
        </div>

        <div className="performance-card">
          <div className="performance-icon purple">
            <Users />
          </div>
          <div>
            <h3>Students Participated</h3>
            <h2>{summary?.totalStudents ?? 0}</h2>
          </div>
        </div>

        <div className="performance-card">
          <div className="performance-icon orange">
            <TrendingUp />
          </div>
          <div>
            <h3>Average Percentage</h3>
            <h2>{summary?.averagePercentage ?? 0}%</h2>
          </div>
        </div>

        <div className="performance-card">
          <div className="performance-icon green">
            <Award />
          </div>
          <div>
            <h3>Passed Attempts</h3>
            <h2>{summary?.passed ?? 0}</h2>
          </div>
        </div>

        <div className="performance-card">
          <div className="performance-icon red">
            <XCircle />
          </div>
          <div>
            <h3>Failed Attempts</h3>
            <h2>{summary?.failed ?? 0}</h2>
          </div>
        </div>

      </div>

      {/* Charts */}

      <div className="performance-charts">

        <div className="performance-chart-card">
          <h3>Pass vs Fail</h3>

          {summary?.totalAttempts > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={resultData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {resultData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="performance-empty">
              No quiz attempts yet.
            </p>
          )}
        </div>

        <div className="performance-chart-card">
          <h3>Course-wise Quiz Attempts</h3>

          {courseData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={courseData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="course" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="total"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="performance-empty">
              No course data available.
            </p>
          )}
        </div>

      </div>

      {/* Student Performance Table */}

      <div className="performance-table-card">

        <h3>Individual Student Quiz Performance</h3>
        <div className="performance-export-buttons">

  <button
    className="export-pdf-button"
    onClick={exportPDF}
  >
    <FileDown size={17} />
    Export PDF
  </button>

  <button
    className="export-excel-button"
    onClick={exportExcel}
  >
    <FileSpreadsheet size={17} />
    Export Excel
  </button>

</div>

        {/* Search and Course Filter */}

        <div className="performance-filters">

          <div className="performance-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search student name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            {courses.map((course) => (
              <option key={course} value={course}>
                {course === "All" ? "All Courses" : course}
              </option>
            ))}
          </select>

        </div>

        <p className="performance-result-count">
          Showing {filteredAttempts.length} of {attempts.length} attempts
        </p>

        <div className="performance-table-wrapper">

          <table className="performance-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Course</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Result</th>
                <th>Attempted At</th>
              </tr>
            </thead>

            <tbody>

              {filteredAttempts.length > 0 ? (
                filteredAttempts.map((attempt) => (
                  <tr key={attempt.attemptId}>

                    <td>
  <Link
    to={`/admin/performance/student/${attempt.studentId}`}
    className="student-profile-link"
  >
    {attempt.studentName}
  </Link>
</td>

                    <td>{attempt.email}</td>

                    <td>{attempt.courseName}</td>

                    <td>
                      {attempt.score}/{attempt.totalQuestions}
                    </td>

                    <td>
                      {Number(attempt.percentage).toFixed(2)}%
                    </td>

                    <td>
                      <span
                        className={`result-badge ${
                          attempt.result === "Pass"
                            ? "pass"
                            : "fail"
                        }`}
                      >
                        {attempt.result}
                      </span>
                    </td>

                    <td>
                      {new Date(attempt.attemptedAt).toLocaleString()}
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-attempts">
                    No matching student records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AdminPerformance;