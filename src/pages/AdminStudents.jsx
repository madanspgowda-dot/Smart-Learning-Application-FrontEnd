import { useEffect, useState } from "react";
import { Search, Users, BookOpen, TrendingUp, Eye, ArrowLeft } from "lucide-react";
import api from "../services/api";
import "./AdminStudents.css";

function AdminStudents() {
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        loadStudents();
    }, []);

    const loadStudents = async (searchText = "") => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/students", {
                params: searchText ? { search: searchText } : {}
            });

            setStudents(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load students."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        loadStudents(search.trim());
    };

    const viewStudent = async (studentId) => {
        try {
            const response = await api.get(
                `/admin/students/${studentId}`
            );

            setSelectedStudent(response.data);
        } catch (err) {
            alert("Unable to load student details.");
        }
    };

    return (
        <div className="admin-students">

            <div className="students-header">
                <div>
                    <h1>Student Management</h1>
                    <p>Manage and monitor registered students.</p>
                </div>
            </div>

            {!selectedStudent ? (
                <>
                    <div className="student-stats">
                        <div className="student-stat-card">
                            <Users size={28} />
                            <div>
                                <h3>{students.length}</h3>
                                <p>Students Found</p>
                            </div>
                        </div>

                        <div className="student-stat-card">
                            <BookOpen size={28} />
                            <div>
                                <h3>
                                    {students.reduce(
                                        (sum, student) =>
                                            sum + student.completedLessons,
                                        0
                                    )}
                                </h3>
                                <p>Completed Lessons</p>
                            </div>
                        </div>

                        <div className="student-stat-card">
                            <TrendingUp size={28} />
                            <div>
                                <h3>
                                    {students.length
                                        ? (
                                            students.reduce(
                                                (sum, student) =>
                                                    sum + student.progressPercentage,
                                                0
                                            ) / students.length
                                        ).toFixed(1) + "%"
                                        : "0%"}
                                </h3>
                                <p>Average Progress</p>
                            </div>
                        </div>
                    </div>

                    <form className="student-search" onSubmit={handleSearch}>
                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <button type="submit">Search</button>

                        <button
                            type="button"
                            className="refresh-button"
                            onClick={() => {
                                setSearch("");
                                loadStudents();
                            }}
                        >
                            Reset
                        </button>
                    </form>

                    <div className="students-table-container">
                        <h2>Registered Students</h2>

                        {loading ? (
                            <p>Loading students...</p>
                        ) : error ? (
                            <p className="student-error">{error}</p>
                        ) : students.length === 0 ? (
                            <p>No students found.</p>
                        ) : (
                            <table className="students-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Completed</th>
                                        <th>Progress</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {students.map((student) => (
                                        <tr key={student.id}>
                                            <td>{student.id}</td>
                                            <td>{student.name}</td>
                                            <td>{student.email}</td>
                                            <td>
                                                {student.completedLessons}/
                                                {student.totalLessons}
                                            </td>
                                            <td>
                                                <div className="progress-cell">
                                                    <div className="progress-track">
                                                        <div
                                                            className="progress-fill"
                                                            style={{
                                                                width: `${student.progressPercentage}%`
                                                            }}
                                                        />
                                                    </div>

                                                    <span>
                                                        {student.progressPercentage}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    className="view-student-btn"
                                                    onClick={() =>
                                                        viewStudent(student.id)
                                                    }
                                                >
                                                    <Eye size={16} />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            ) : (
                <div className="student-details">
                    <button
                        className="back-students-btn"
                        onClick={() => setSelectedStudent(null)}
                    >
                        <ArrowLeft size={18} />
                        Back to Students
                    </button>

                    <h2>{selectedStudent.name}</h2>
                    <p>{selectedStudent.email}</p>

                    <div className="student-detail-grid">
                        <div>
                            <h3>{selectedStudent.totalLessons}</h3>
                            <p>Total Lessons</p>
                        </div>

                        <div>
                            <h3>{selectedStudent.completedLessons}</h3>
                            <p>Completed Lessons</p>
                        </div>

                        <div>
                            <h3>{selectedStudent.remainingLessons}</h3>
                            <p>Remaining Lessons</p>
                        </div>

                        <div>
                            <h3>
                                {selectedStudent.progressPercentage}%
                            </h3>
                            <p>Learning Progress</p>
                        </div>
                    </div>

                    <div className="detail-progress">
                        <h3>Overall Learning Progress</h3>

                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${selectedStudent.progressPercentage}%`
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminStudents;