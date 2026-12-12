import { useEffect, useState } from "react";

import {
    Users,
    BookOpen,
    GraduationCap,
    ClipboardList,
    CheckCircle,
    RefreshCw
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import api from "../services/api";
import "./AdminOverview.css";

function AdminOverview() {

    // Dashboard Statistics State
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalCourses: 0,
        totalLessons: 0,
        totalQuizzes: 0,
        completedLessons: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Student Growth State
    const [growthData, setGrowthData] = useState([]);
    const [growthPeriod, setGrowthPeriod] = useState("daily");
    const [growthLoading, setGrowthLoading] = useState(false);
    const [growthError, setGrowthError] = useState("");

    // Fetch Dashboard Statistics
    const fetchStats = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/dashboard/stats");

            setStats(response.data);

        } catch (err) {
            console.error("Dashboard statistics error:", err);
            setError("Unable to load dashboard statistics.");

        } finally {
            setLoading(false);
        }
    };

    // Fetch Student Growth Statistics
    const fetchStudentGrowth = async (period) => {
        try {
            setGrowthLoading(true);
            setGrowthError("");

            const response = await api.get(
                `/admin/dashboard/student-growth?period=${period}`
            );

            setGrowthData(response.data);

        } catch (err) {
            console.error("Student growth error:", err);
            setGrowthError("Unable to load student growth data.");

        } finally {
            setGrowthLoading(false);
        }
    };

    // Load Dashboard Statistics
    useEffect(() => {
        fetchStats();
    }, []);

    // Load Student Growth Whenever Period Changes
    useEffect(() => {
        fetchStudentGrowth(growthPeriod);
    }, [growthPeriod]);

    // Dashboard Cards
    const cards = [
        {
            title: "Total Students",
            value: stats.totalStudents,
            icon: <Users />,
            color: "blue"
        },
        {
            title: "Total Courses",
            value: stats.totalCourses,
            icon: <BookOpen />,
            color: "green"
        },
        {
            title: "Total Lessons",
            value: stats.totalLessons,
            icon: <GraduationCap />,
            color: "orange"
        },
        {
            title: "Total Quizzes",
            value: stats.totalQuizzes,
            icon: <ClipboardList />,
            color: "purple"
        },
        {
            title: "Completed Lessons",
            value: stats.completedLessons,
            icon: <CheckCircle />,
            color: "pink"
        }
    ];

    // Bar Chart Data
    const barData = [
        {
            name: "Students",
            total: stats.totalStudents
        },
        {
            name: "Courses",
            total: stats.totalCourses
        },
        {
            name: "Lessons",
            total: stats.totalLessons
        },
        {
            name: "Quizzes",
            total: stats.totalQuizzes
        }
    ];

    // Lesson Completion Calculation
    const totalPossibleCompletions =
        stats.totalStudents * stats.totalLessons;

    const remainingLessons = Math.max(
        0,
        totalPossibleCompletions - stats.completedLessons
    );

    const pieData = [
        {
            name: "Completed",
            value: stats.completedLessons
        },
        {
            name: "Remaining",
            value: remainingLessons
        }
    ];

    const pieColors = ["#16a34a", "#e2e8f0"];

    return (

        <div className="admin-overview">

            {/* Dashboard Header */}

            <div className="overview-header">

                <div>
                    <h1>Dashboard Overview</h1>

                    <p>
                        Welcome to Smart Learning Administration.
                    </p>
                </div>

                <button
                    className="refresh-button"
                    onClick={() => {
                        fetchStats();
                        fetchStudentGrowth(growthPeriod);
                    }}
                    disabled={loading || growthLoading}
                >
                    <RefreshCw size={18} />
                    Refresh
                </button>

            </div>

            {/* Dashboard Error */}

            {error && (
                <div className="overview-error">
                    {error}
                </div>
            )}

            {/* Dashboard Loading */}

            {loading ? (

                <div className="overview-loading">
                    Loading dashboard...
                </div>

            ) : (

                <>

                    {/* Statistics Cards */}

                    <div className="stats-grid">

                        {cards.map((card) => (

                            <div
                                className="stat-card"
                                key={card.title}
                            >

                                <div className={`stat-icon ${card.color}`}>
                                    {card.icon}
                                </div>

                                <div className="stat-details">

                                    <p>{card.title}</p>

                                    <h2>{card.value}</h2>

                                </div>

                            </div>

                        ))}

                    </div>

                    {/* Dashboard Charts */}

                    <div className="charts-grid">

                        {/* Learning Platform Bar Chart */}

                        <div className="chart-card">

                            <h3>Learning Platform Statistics</h3>

                            <p>
                                Overview of platform resources
                            </p>

                            <ResponsiveContainer
                                width="100%"
                                height={300}
                            >

                                <BarChart data={barData}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis dataKey="name" />

                                    <YAxis allowDecimals={false} />

                                    <Tooltip />

                                    <Bar
                                        dataKey="total"
                                        fill="#2563eb"
                                        radius={[6, 6, 0, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </div>

                        {/* Lesson Completion Pie Chart */}

                        <div className="chart-card">

                            <h3>Lesson Completion</h3>

                            <p>
                                Overall student lesson activity
                            </p>

                            {totalPossibleCompletions === 0 ? (

                                <div className="empty-chart">
                                    No student lesson activity available.
                                </div>

                            ) : (

                                <ResponsiveContainer
                                    width="100%"
                                    height={300}
                                >

                                    <PieChart>

                                        <Pie
                                            data={pieData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={95}
                                            label
                                        >

                                            {pieData.map((entry, index) => (

                                                <Cell
                                                    key={entry.name}
                                                    fill={pieColors[index]}
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            )}

                            <div className="completion-summary">

                                <strong>
                                    {stats.completedLessons}
                                </strong>

                                <span>
                                    {" "}completed lessons
                                </span>

                            </div>

                        </div>

                    </div>

                </>

            )}

            {/* Student Growth Chart */}

            <div className="growth-chart-card">

                <div className="growth-header">

                    <div>

                        <h3>
                            Student Registration Growth
                        </h3>

                        <p>
                            Track new student registrations over time.
                        </p>

                    </div>

                    {/* Daily / Monthly Dropdown */}

                    <select
                        value={growthPeriod}
                        onChange={(e) =>
                            setGrowthPeriod(e.target.value)
                        }
                    >

                        <option value="daily">
                            Daily
                        </option>

                        <option value="monthly">
                            Monthly
                        </option>

                    </select>

                </div>

                {/* Growth Chart Loading */}

                {growthLoading ? (

                    <div className="empty-chart">
                        Loading student growth...
                    </div>

                ) : growthError ? (

                    <div className="overview-error">
                        {growthError}
                    </div>

                ) : growthData.length === 0 ? (

                    <div className="empty-chart">
                        No registration data available.
                    </div>

                ) : (

                    <ResponsiveContainer
                        width="100%"
                        height={350}
                    >

                        <BarChart data={growthData}>

                            <CartesianGrid
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                dataKey="label"
                                angle={-20}
                                textAnchor="end"
                                height={65}
                            />

                            <YAxis allowDecimals={false} />

                            <Tooltip />

                            <Bar
                                dataKey="total"
                                name="New Students"
                                fill="#2563eb"
                                radius={[6, 6, 0, 0]}
                            />

                        </BarChart>

                    </ResponsiveContainer>

                )}

            </div>

        </div>

    );
}

export default AdminOverview;