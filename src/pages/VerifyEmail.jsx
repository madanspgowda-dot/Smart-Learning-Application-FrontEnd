import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft } from "lucide-react";
import api from "../services/api";
import "./VerifyEmail.css";

function VerifyEmail() {
    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(
        location.state?.email || ""
    );

    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const inputRefs = useRef([]);

    // Countdown
    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown(value => value - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [countdown]);

    // Handle OTP input
    const handleOtpChange = (value, index) => {
        if (!/^\d*$/.test(value)) return;

        const updatedOtp = [...otp];
        updatedOtp[index] = value.slice(-1);

        setOtp(updatedOtp);
        setError("");

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    // Handle keyboard navigation
    const handleKeyDown = (e, index) => {
        if (
            e.key === "Backspace" &&
            !otp[index] &&
            index > 0
        ) {
            inputRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowRight" && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    // Handle OTP paste
    const handlePaste = (e) => {
        e.preventDefault();

        const pasted = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        const updatedOtp = ["", "", "", "", "", ""];

        pasted.split("").forEach((digit, index) => {
            updatedOtp[index] = digit;
        });

        setOtp(updatedOtp);

        inputRefs.current[
            Math.min(pasted.length, 5)
        ]?.focus();
    };

    // Verify OTP
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        const enteredOtp = otp.join("");

        if (enteredOtp.length !== 6) {
            setError("Please enter all 6 digits.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post(
                "/auth/verify-email",
                {
                    email: email.trim().toLowerCase(),
                    otp: enteredOtp
                }
            );

            setMessage(response.data.message);

            setTimeout(() => {
                navigate("/login", {
                    state: {
                        message: "Email verified successfully! Please login."
                    }
                });
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "OTP verification failed."
            );
        } finally {
            setLoading(false);
        }
    };

    // Resend OTP
    const handleResendOtp = async () => {
        setError("");
        setMessage("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        setResending(true);

        try {
            const response = await api.post(
                "/auth/resend-otp",
                {
                    email: email.trim().toLowerCase()
                }
            );

            setMessage(response.data.message);
            setOtp(["", "", "", "", "", ""]);
            setCountdown(60);

            inputRefs.current[0]?.focus();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to resend OTP."
            );
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="verify-container">

            <div className="verify-card">

                <div className="verify-icon">
                    <Mail size={32} />
                </div>

                <h1>Verify Your Email</h1>

                <p className="verify-description">
                    We've sent a 6-digit verification code
                    to your email address.
                </p>

                <input
                    className="verify-email"
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <form onSubmit={handleSubmit}>

                    <div className="otp-input-container">

                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={(element) => {
                                    inputRefs.current[index] = element;
                                }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) =>
                                    handleOtpChange(
                                        e.target.value,
                                        index
                                    )
                                }
                                onKeyDown={(e) =>
                                    handleKeyDown(e, index)
                                }
                                onPaste={handlePaste}
                                className="otp-box"
                                aria-label={`OTP digit ${index + 1}`}
                            />
                        ))}

                    </div>

                    <p className="otp-info">
                        OTP is valid for 5 minutes.
                    </p>

                    <button
                        type="submit"
                        className="verify-button"
                        disabled={loading}
                    >
                        {loading ? "Verifying..." : "Verify Email"}
                    </button>

                </form>

                {message && (
                    <p className="success">{message}</p>
                )}

                {error && (
                    <p className="error">{error}</p>
                )}

                <div className="resend-section">

                    <p>Didn't receive the code?</p>

                    <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resending || countdown > 0}
                        className="resend-button"
                    >
                        {resending
                            ? "Sending..."
                            : countdown > 0
                                ? `Resend OTP in ${countdown}s`
                                : "Resend OTP"
                        }
                    </button>

                </div>

                <Link to="/login" className="back-login">
                    <ArrowLeft size={16} />
                    Back to Login
                </Link>

            </div>

        </div>
    );
}

export default VerifyEmail;