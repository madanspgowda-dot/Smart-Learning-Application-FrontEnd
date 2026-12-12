import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./PasswordReset.css";

const ResetPassword = () => {

    const navigate = useNavigate();
    const location = useLocation();

    const email =
        location.state?.email ||
        sessionStorage.getItem("passwordResetEmail");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // CHANGE PASSWORD
    const handleResetPassword = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");

        if (!newPassword || !confirmPassword) {

            setError("Please fill in both password fields.");
            return;
        }

        if (newPassword.length < 8) {

            setError(
                "Password must contain at least 8 characters."
            );

            return;
        }

        if (newPassword !== confirmPassword) {

            setError("Passwords do not match.");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post(
                "/auth/reset-password",
                {
                    email: email,
                    newPassword: newPassword,
                    confirmPassword: confirmPassword
                }
            );

            setMessage(response.data.message);

            sessionStorage.removeItem(
                "passwordResetEmail"
            );

            setTimeout(() => {
                navigate("/login");
            }, 2000);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to change password. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };

    // PREVENT DIRECT ACCESS WITHOUT EMAIL
    if (!email) {

        return (

            <div className="password-reset-container">

                <div className="password-reset-card">

                    <h2>Password Reset</h2>

                    <p>
                        Please verify your OTP first.
                    </p>

                    <button
                        onClick={() =>
                            navigate("/forgot-password")
                        }
                    >
                        Go to Forgot Password
                    </button>

                </div>

            </div>

        );
    }

    return (

        <div className="password-reset-container">

            <div className="password-reset-card">

                <div className="reset-icon">
                    🔑
                </div>

                <h2>Create New Password</h2>

                <p className="reset-description">
                    Your OTP has been verified.
                    Enter your new password below.
                </p>

                {error && (

                    <div className="reset-error">
                        {error}
                    </div>

                )}

                {message && (

                    <div className="reset-success">
                        {message}
                    </div>

                )}

                <form onSubmit={handleResetPassword}>

                    <label>New Password</label>

                    <input
                        type="password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) =>
                            setNewPassword(e.target.value)
                        }
                        minLength={8}
                        required
                    />

                    <label>Confirm Password</label>

                    <input
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) =>
                            setConfirmPassword(e.target.value)
                        }
                        minLength={8}
                        required
                    />

                    <p className="password-hint">
                        Password must contain at least 8 characters.
                    </p>

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Changing Password..."
                            : "Change Password"
                        }
                    </button>

                </form>

                <button
                    type="button"
                    className="back-login-button"
                    onClick={() => navigate("/login")}
                >
                    Back to Login
                </button>

            </div>

        </div>

    );

};

export default ResetPassword;