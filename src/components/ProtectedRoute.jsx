import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, requiredRole }) {

    const { student } = useAuth();

    const token = localStorage.getItem("token");

    // Check whether user is logged in
    if (!student || !token) {
        return <Navigate to="/login" replace />;
    }

    // Check user role
    if (requiredRole && student.role !== requiredRole) {

        if (student.role === "ADMIN") {
            return <Navigate to="/admin/overview" replace />;
        }

        return <Navigate to="/dashboard" replace />;
    }

    // Render nested routes or children
    return children ? children : <Outlet />;
}

export default ProtectedRoute;