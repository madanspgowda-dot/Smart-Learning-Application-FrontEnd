
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useLocation
} from "react-router-dom";

// Context
import { AuthProvider } from "./context/AuthContext";

// Components
import Navbar from "./components/Navbar";
import AdminLayout from "./components/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Student Pages
import Dashboard from "./pages/Dashboard";
import Lessons from "./pages/Lessons";
import LessonDetails from "./pages/LessonDetails";
import Quiz from "./pages/Quiz";
import Profile from "./pages/Profile";
import StudentStudyMaterials from "./pages/StudentStudyMaterials";

// Admin Pages
import AdminOverview from "./pages/AdminOverview";
import AdminCourses from "./pages/AdminCourses";
import AdminLessons from "./pages/AdminLessons";
import AdminQuizzes from "./pages/AdminQuizzes";
import AdminStudents from "./pages/AdminStudents";
import AdminPerformance from "./pages/AdminPerformance";
import AdminStudyMaterials from "./pages/AdminStudyMaterials";
import StudentPerformanceProfile from "./pages/admin/StudentPerformanceProfile";

// Styles
import "./App.css";


// Hide Student Navbar on Admin Pages
function ConditionalNavbar() {
    const location = useLocation();

    if (location.pathname.startsWith("/admin")) {
        return null;
    }

    return <Navbar />;
}


// Application Routes
function AppContent() {
    return (
        <BrowserRouter>

            <ConditionalNavbar />

            <Routes>

                {/* Default Route */}
                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />


                {/* Public Authentication Routes */}
                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/verify-email" element={<VerifyEmail />} />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />


                {/* Protected Admin Routes */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute requiredRole="ADMIN">
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        index
                        element={<Navigate to="overview" replace />}
                    />

                    <Route
                        path="overview"
                        element={<AdminOverview />}
                    />

                    <Route
                        path="courses"
                        element={<AdminCourses />}
                    />

                    <Route
                        path="lessons"
                        element={<AdminLessons />}
                    />

                    <Route
                        path="quizzes"
                        element={<AdminQuizzes />}
                    />

                    <Route
                        path="study-materials"
                        element={<AdminStudyMaterials />}
                    />

                    <Route
                        path="students"
                        element={<AdminStudents />}
                    />

                    <Route
                        path="performance"
                        element={<AdminPerformance />}
                    />

                    <Route
                        path="performance/student/:studentId"
                        element={<StudentPerformanceProfile />}
                    />

                </Route>


                {/* Protected Student Routes */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/study-materials"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <StudentStudyMaterials />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/lessons/:courseId"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <Lessons />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/lesson/:lessonId"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <LessonDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/quiz/:courseId"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <Quiz />
                        </ProtectedRoute>
                    }
                />


                {/* Unknown Routes */}
                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}


// Main Application
function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;
