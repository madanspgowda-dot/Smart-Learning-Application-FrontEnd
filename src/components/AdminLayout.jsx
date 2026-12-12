import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    BookOpen,
    GraduationCap,
    ClipboardList,
    Users,
    TrendingUp,
    LogOut,
    Menu,
    X
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./AdminLayout.css";

function AdminLayout() {
    const [menuOpen, setMenuOpen] = useState(false);

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    const links = [
        {
            name: "Dashboard",
            path: "/admin/overview",
            icon: <LayoutDashboard />
        },
        {
            name: "Courses",
            path: "/admin/courses",
            icon: <BookOpen />
        },
        {
            name: "Lessons",
            path: "/admin/lessons",
            icon: <GraduationCap />
        },
        {
            name: "Study Materials",
            path: "/admin/study-materials",
            icon: <BookOpen />
        },
        {
            name: "Quizzes",
            path: "/admin/quizzes",
            icon: <ClipboardList />
        },
        {
            name: "Students",
            path: "/admin/students",
            icon: <Users />
        },
        {
            name: "Student Performance",
            path: "/admin/performance",
            icon: <TrendingUp />
        }
    ];

    return (
        <div className="admin-layout">

            <button
                className="mobile-menu-button"
                onClick={() => setMenuOpen(!menuOpen)}
            >
                {menuOpen ? <X /> : <Menu />}
            </button>

            <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>

                <div className="admin-logo">
                    <BookOpen size={28} />
                    <h2>Smart Learning</h2>
                </div>

                <div className="admin-sidebar-heading">
                    ADMIN MENU
                </div>

                <nav className="admin-nav">

                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            end
                            className={({ isActive }) =>
                                isActive
                                    ? "admin-nav-link active"
                                    : "admin-nav-link"
                            }
                            onClick={() => setMenuOpen(false)}
                        >
                            {link.icon}
                            <span>{link.name}</span>
                        </NavLink>
                    ))}

                </nav>

                <button
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    <LogOut />
                    <span>Logout</span>
                </button>

            </aside>

            <main className="admin-main">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;