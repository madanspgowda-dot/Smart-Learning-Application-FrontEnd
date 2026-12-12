import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardList,
  TrendingUp,
  Award,
  XCircle,
} from "lucide-react";

import api from "../../services/api";
import "./StudentPerformanceProfile.css";

function StudentPerformanceProfile() {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [studentResponse, attemptsResponse] = await Promise.all([
          api.get(`/admin/students/${studentId}`),
          api.get("/admin/performance/attempts"),
        ]);

        setStudent(studentResponse.data);

        const studentAttempts = attemptsResponse.data.filter(
          (attempt) =>
            String(attempt.studentId) === String(studentId)
        );

        setAttempts(studentAttempts);
      } catch (err) {
        console.error("Profile loading error:", err);
        setError("Unable to load student profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [studentId]);

  const totalAttempts = attempts.length;

  const averagePercentage =
    totalAttempts > 0
      ? attempts.reduce(
          (total, attempt) =>
            total + Number(attempt.percentage || 0),
          0
        ) / totalAttempts
      : 0;

  const passed = attempts.filter(
    (attempt) => attempt.result === "Pass"
  ).length;

  const failed = totalAttempts - passed;

  if (loading) {
    return (
      <div className="student-profile-loading">
        Loading student profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-profile-error">
        {error}
      </div>
    );
  }

  if (!student) {
    return <h2>Student not found.</h2>;
  }

  return (
    <div className="student-profile">

      <button
        className="profile-back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
        Back to Performance
      </button>

      <div className="profile-header">
        <h2>{student.name}</h2>
        <p>{student.email}</p>
        <span>Student ID: {student.id}</span>
      </div>

      <div className="profile-stats">

        <div className="profile-stat-card">
          <ClipboardList />
          <h3>{totalAttempts}</h3>
          <p>Total Quiz Attempts</p>
        </div>

        <div className="profile-stat-card">
          <TrendingUp />
          <h3>{averagePercentage.toFixed(2)}%</h3>
          <p>Average Score</p>
        </div>

        <div className="profile-stat-card">
          <Award />
          <h3>{passed}</h3>
          <p>Passed</p>
        </div>

        <div className="profile-stat-card">
          <XCircle />
          <h3>{failed}</h3>
          <p>Failed</p>
        </div>

      </div>

      <div className="profile-history">

        <h3>Quiz Attempt History</h3>

        {attempts.length === 0 ? (
          <p className="no-attempts">
            This student has not attempted any quizzes yet.
          </p>
        ) : (
          <div className="profile-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Result</th>
                  <th>Attempted At</th>
                </tr>
              </thead>

              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.attemptId}>
                    <td>{attempt.courseName}</td>

                    <td>
                      {attempt.score}/{attempt.totalQuestions}
                    </td>

                    <td>
                      {Number(attempt.percentage).toFixed(2)}%
                    </td>

                    <td>
                      <span
                        className={
                          attempt.result === "Pass"
                            ? "profile-pass"
                            : "profile-fail"
                        }
                      >
                        {attempt.result}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        attempt.attemptedAt
                      ).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default StudentPerformanceProfile;