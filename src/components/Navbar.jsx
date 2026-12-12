import { Link, useNavigate } from "react-router-dom";

import {
    BookOpen,
    LayoutDashboard,
    GraduationCap,
    UserRound,
    LogOut,
    Menu,
    X
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";

import "./Navbar.css";

function Navbar() {

    const { student, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
        navigate("/login");
    };

    if (!student) {
        return null;
    }

    return (
        <nav className="navbar">

            <Link to="/dashboard" className="navbar-logo">
                <GraduationCap size={30} />
                <span>Smart Learning</span>
            </Link>

            <button
                className="menu-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle navigation"
            >
                {menuOpen ? <X /> : <Menu />}
            </button>

            <div className={`navbar-links ${menuOpen ? "active" : ""}`}>

                <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                >
                    <LayoutDashboard size={18} />
                    Dashboard
                </Link>

                <Link
                    to="/dashboard#courses"
                    onClick={() => setMenuOpen(false)}
                >
                    <BookOpen size={18} />
                    Explore Courses
                </Link>

                <Link
                    to="/study-materials"
                    onClick={() => setMenuOpen(false)}
                >
                    <BookOpen size={18} />
                    Study Materials
                </Link>

                <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                >
                    <UserRound size={18} />
                    My Profile
                </Link>

                <div className="navbar-user">
                    <span>{student.name}</span>
                </div>

                <button
                    className="navbar-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </div>

        </nav>
    );
}

export default Navbar;