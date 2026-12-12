import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./PasswordReset.css";

const ForgotPassword = () => {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");

    const [step, setStep] = useState(1);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [countdown, setCountdown] = useState(0);

    // OTP RESEND COUNTDOWN
    useEffect(() => {

        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown(countdown - 1);
        }, 1000);

        return () => clearTimeout(timer);

    }, [countdown]);

    // SEND OTP
    const handleSendOtp = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post(
                "/auth/forgot-password",
                {
                    email: email.trim()
                }
            );

            setMessage(response.data.message);

            setStep(2);
            setCountdown(60);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to send OTP. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };

    // VERIFY OTP
    const handleVerifyOtp = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post(
                "/auth/verify-reset-otp",
                {
                    email: email.trim(),
                    otp: otp
                }
            );

            // Store email for the next screen.
            // The backend independently checks OTP verification.
            sessionStorage.setItem(
                "passwordResetEmail",
                email.trim()
            );

            setMessage(response.data.message);

            navigate("/reset-password", {
                state: {
                    email: email.trim()
                }
            });

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "OTP verification failed."
            );

        } finally {

            setLoading(false);

        }
    };

    // RESEND OTP
    const handleResendOtp = async () => {

        setError("");
        setMessage("");

        try {

            setLoading(true);

            const response = await api.post(
                "/auth/resend-reset-otp",
                {
                    email: email.trim()
                }
            );

            setMessage(response.data.message);

            setOtp("");
            setCountdown(60);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to resend OTP."
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="password-reset-container">

            <div className="password-reset-card">

                <div className="reset-icon">
                    🔐
                </div>

                <h2>Forgot Password?</h2>

                <p className="reset-description">
                    {step === 1
                        ? "Enter your registered email address. We'll send you a password reset OTP."
                        : "Enter the 6-digit OTP sent to your email address."
                    }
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

                {/* STEP 1: ENTER EMAIL */}

                {step === 1 && (

                    <form onSubmit={handleSendOtp}>

                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your registered email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Sending OTP..."
                                : "Send OTP"
                            }
                        </button>

                    </form>

                )}

                {/* STEP 2: VERIFY OTP */}

                {step === 2 && (

                    <form onSubmit={handleVerifyOtp}>

                        <label>Email Address</label>

                        <input
                            type="email"
                            value={email}
                            readOnly
                        />

                        <label>Enter 6-Digit OTP</label>

                        <input
                            type="text"
                            placeholder="Enter OTP"
                            value={otp}
                            onChange={(e) =>
                                setOtp(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6)
                                )
                            }
                            maxLength="6"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Verifying..."
                                : "Verify OTP"
                            }
                        </button>

                        <div className="resend-section">

                            {countdown > 0 ? (

                                <p>
                                    Resend OTP in{" "}
                                    <strong>{countdown}s</strong>
                                </p>

                            ) : (

                                <button
                                    type="button"
                                    className="resend-button"
                                    onClick={handleResendOtp}
                                    disabled={loading}
                                >
                                    Resend OTP
                                </button>

                            )}

                        </div>

                    </form>

                )}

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

export default ForgotPassword;