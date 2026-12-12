import { useEffect, useState } from "react";
import api from "../services/api";

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const response = await api.get("/admin/dashboard");
                setDashboard(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load admin dashboard"
                );
            }
        };

        loadDashboard();
    }, []);

    return (

    <div className="admin-dashboard">
        <h1>Smart Learning Admin Dashboard</h1>

        {error && (
            <p className="dashboard-error">
                {error}
            </p>
        )}

        {!dashboard && !error && (
            <p className="dashboard-loading">
                Loading dashboard...
            </p>
        )}

        {dashboard && (
            <div className="dashboard-info-card">
                <h3>{dashboard.message}</h3>

                <p>
                    <strong>Role:</strong> {dashboard.role}
                </p>

                <p>
                    <strong>Status:</strong> {dashboard.status}
                </p>
            </div>
        )}
    </div>
);
}

export default AdminDashboard;