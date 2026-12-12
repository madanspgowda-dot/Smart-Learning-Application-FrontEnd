import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    BookOpen,
    Code,
    Database,
    Brain,
    CheckCircle,
    GraduationCap,
    TrendingUp,
    Library
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import "./Dashboard.css";

const icons = [Code, Brain, Database, BookOpen];

function Dashboard() {

    const { student } = useAuth();

    const [courses, setCourses] = useState([]);
    const [progress, setProgress] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchDashboard = async () => {

            try {

                const courseResponse = await api.get("/courses");

                const courseList = courseResponse.data;

                setCourses(courseList);

                const results = await Promise.all(
                    courseList.map(async (course) => {

                        try {
                            const response = await api.get(
                                `/progress/me/courses/${course.id}`
                            );

                            return {
                                courseId: course.id,
                                data: response.data
                            };

                        } catch (err) {

                            console.error(
                                "Progress error:",
                                course.id,
                                err
                            );

                            return {
                                courseId: course.id,
                                data: null
                            };
                        }
                    })
                );

                const progressMap = {};

                results.forEach((item) => {
                    progressMap[item.courseId] = item.data;
                });

                setProgress(progressMap);

            } catch (err) {

                console.error(err);
                setError("Unable to load dashboard.");

            } finally {

                setLoading(false);
            }
        };

        fetchDashboard();

    }, []);

    const totalCourses = courses.length;

    const totalLessons = courses.reduce(
        (total, course) =>
            total + (progress[course.id]?.totalLessons ?? course.totalLessons ?? 0),
        0
    );

    const completedLessons = Object.values(progress).reduce(
        (total, item) =>
            total + (item?.completedLessons ?? 0),
        0
    );

    const overallProgress = totalLessons === 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 100);

    const statistics = [
        {
            title: "Available Courses",
            value: totalCourses,
            icon: Library
        },
        {
            title: "Total Lessons",
            value: totalLessons,
            icon: BookOpen
        },
        {
            title: "Completed Lessons",
            value: completedLessons,
            icon: CheckCircle
        },
        {
            title: "Overall Progress",
            value: `${overallProgress}%`,
            icon: TrendingUp
        }
    ];

    if (loading) {
        return <div className="dashboard">Loading dashboard...</div>;
    }

    return (

        <div className="dashboard">

            <div className="dashboard-header">

                <div>
                    <h1>Welcome, {student?.name}!</h1>
                    <p>Continue your learning journey.</p>
                </div>

                <GraduationCap size={45} />

            </div>

            {error && <p className="error">{error}</p>}

            {/* Statistics */}

            <div className="stats-grid">

                {statistics.map((stat, index) => {

                    const Icon = stat.icon;

                    return (

                        <div className="stat-card" key={index}>

                            <Icon size={30} />

                            <div>
                                <h2>{stat.value}</h2>
                                <p>{stat.title}</p>
                            </div>

                        </div>
                    );
                })}

            </div>

            {/* Overall Progress */}

            <div className="overall-progress-card">

                <h2>Your Learning Progress</h2>

                <div className="overall-progress-heading">
                    <span>Overall Completion</span>
                    <strong>{overallProgress}%</strong>
                </div>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${overallProgress}%` }}
                    />
                </div>

                <p>
                    You have completed {completedLessons} out of {totalLessons} lessons.
                </p>

            </div>

            {/* Courses */}

            <h2 id="courses">Explore Courses</h2>

            <div className="course-grid">

                {courses.map((course, index) => {

                    const Icon = icons[index % icons.length];

                    const courseProgress = progress[course.id];

                    const percentage = courseProgress?.percentage ?? 0;

                    return (

                        <div className="course-card" key={course.id}>

                            <Icon size={35} />

                            <h3>{course.name}</h3>

                            <p>{course.description}</p>

                            <div className="progress-heading">
                                <span>Course Progress</span>
                                <strong>{percentage}%</strong>
                            </div>

                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>

                            <p>
                                Completed: {courseProgress?.completedLessons ?? 0}
                            </p>

                            <Link to={`/lessons/${course.id}`}>
                                Continue Learning →
                            </Link>

                        </div>
                    );
                })}

            </div>

        </div>
    );
}

export default Dashboard;