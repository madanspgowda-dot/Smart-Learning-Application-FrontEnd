import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    UserRound,
    Mail,
    GraduationCap,
    BookOpen,
    CheckCircle,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "./Profile.css";

function Profile() {

    const { student, logout } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [completedLessons, setCompletedLessons] = useState(0);
    const [totalLessons, setTotalLessons] = useState(0);

    useEffect(() => {

        const fetchStatistics = async () => {

            try {

                const response = await api.get("/courses");

                const courseList = response.data;

                setCourses(courseList);

                const results = await Promise.all(
                    courseList.map(async (course) => {

                        const progressResponse = await api.get(
                            `/progress/me/courses/${course.id}`
                        );

                        return progressResponse.data;
                    })
                );

                const total = results.reduce(
                    (sum, item) => sum + item.totalLessons, 0
                );

                const completed = results.reduce(
                    (sum, item) => sum + item.completedLessons, 0
                );

                setTotalLessons(total);
                setCompletedLessons(completed);

            } catch (error) {

                console.error("Unable to load profile statistics:", error);
            }
        };

        fetchStatistics();

    }, []);

    const percentage = totalLessons === 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 100);

    const handleLogout = () => {

        logout();
        navigate("/login");
    };

    return (

        <div className="profile-page">

            <div className="profile-header">
                <h1>My Profile</h1>
                <p>Manage your Smart Learning account.</p>
            </div>

            <div className="profile-card">

                <div className="profile-avatar">
                    <UserRound size={45} />
                </div>

                <h2>{student?.name || "Student"}</h2>

                <p>Smart Learning Student</p>

                <div className="profile-information">

                    <div>
                        <UserRound size={20} />
                        <span>{student?.name}</span>
                    </div>

                    <div>
                        <Mail size={20} />
                        <span>{student?.email}</span>
                    </div>

                    <div>
                        <GraduationCap size={20} />
                        <span>Student ID: {student?.id}</span>
                    </div>

                </div>

            </div>

            <h2 className="profile-section-title">
                My Learning Statistics
            </h2>

            <div className="profile-stats">

                <div className="profile-stat-card">
                    <BookOpen size={30} />
                    <h2>{courses.length}</h2>
                    <p>Available Courses</p>
                </div>

                <div className="profile-stat-card">
                    <CheckCircle size={30} />
                    <h2>{completedLessons}</h2>
                    <p>Completed Lessons</p>
                </div>

                <div className="profile-stat-card">
                    <GraduationCap size={30} />
                    <h2>{percentage}%</h2>
                    <p>Overall Progress</p>
                </div>

            </div>

            <div className="profile-progress-card">

                <h2>Learning Progress</h2>

                <div className="profile-progress-heading">
                    <span>Course completion</span>
                    <strong>{percentage}%</strong>
                </div>

                <div className="profile-progress-bar">
                    <div
                        className="profile-progress-fill"
                        style={{ width: `${percentage}%` }}
                    />
                </div>

                <p>
                    Completed {completedLessons} of {totalLessons} lessons.
                </p>

            </div>

            <button
                className="profile-logout-button"
                onClick={handleLogout}
            >
                <LogOut size={18} />
                Logout
            </button>

        </div>
    );
}

export default Profile;