import {
    createContext,
    useContext,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {

    const [student, setStudent] = useState(() => {
        const saved = localStorage.getItem("student");

        try {
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    // Save login information
    const saveLogin = (data) => {

        localStorage.setItem(
            "token",
            data.token || data.accessToken
        );

        localStorage.setItem(
            "refreshToken",
            data.refreshToken
        );

        const studentData = {
            id: data.studentId,
            name: data.name,
            email: data.email,
            role: data.role
        };

        localStorage.setItem(
            "student",
            JSON.stringify(studentData)
        );

        setStudent(studentData);
    };

    // Student registration
    // Does NOT automatically log in
    const register = async (data) => {

        const response = await api.post(
            "/auth/register",
            data
        );

        return response.data;
    };

    // Student login
    const login = async (data) => {

        const response = await api.post(
            "/auth/login",
            data
        );

        saveLogin(response.data);

        return response.data;
    };

    // Student logout
    const logout = async () => {

        const refreshToken =
            localStorage.getItem("refreshToken");

        try {

            if (refreshToken) {

                await api.post(
                    "/auth/logout",
                    { refreshToken }
                );
            }

        } catch (error) {

            console.error(
                "Server logout failed:",
                error
            );

        } finally {

            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("student");

            setStudent(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                student,
                register,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}