import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {

    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

   const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    const email = form.email.trim().toLowerCase();

    try {
        await register({
            ...form,
            email
        });

        navigate("/verify-email", {
            state: { email }
        });

    } catch (err) {
        const message =
            err.response?.data?.message || "Registration failed";

        if (message.toLowerCase().includes("wait") ||
            message.toLowerCase().includes("otp")) {

            // Existing unverified account
            navigate("/verify-email", {
                state: {
                    email,
                    message
                }
            });

        } else {
            setError(message);
        }

    } finally {
        setLoading(false);
    }
};
    return (
        <div className="auth-container">

            <div className="auth-card">

                <h1>Create Account</h1>

                <p>Start your learning journey today!</p>

                <form onSubmit={handleSubmit}>

                    <input
                        name="name"
                        placeholder="Full Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="email"
                        type="email"
                        placeholder="Email Address"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        minLength={8}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating Account..." : "Register"}
                    </button>

                </form>

                {error && (
                    <p className="error">{error}</p>
                )}

                <p>
                    Already have an account?
                    <Link to="/login"> Login</Link>
                </p>

            </div>

        </div>
    );
}

export default Register;