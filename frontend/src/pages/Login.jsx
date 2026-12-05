import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Login() {
    const navigate = useNavigate();
    const { setUser } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            setUser(response.data.user);

            navigate("/dashboard");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Login failed. Please check your credentials."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <Link to="/" className="auth-brand">
                <span className="brand-icon">D</span>
                <span>DEV-HABITS</span>
            </Link>

            <div className="auth-container">

                <div className="auth-decoration">
                    <div className="decoration-content">

                        <span className="decoration-label">
                            WELCOME BACK
                        </span>

                        <h1>
                            Every day is
                            <br />
                            a new opportunity.
                        </h1>

                        <p>
                            Your progress is built one day at a time.
                            Continue your journey towards becoming your
                            best self.
                        </p>

                        <div className="decoration-quote">
                            "Success is the sum of small efforts,
                            repeated day in and day out."
                        </div>

                    </div>
                </div>

                <div className="auth-form-section">

                    <div className="auth-form">

                        <span className="form-eyebrow">
                            WELCOME BACK
                        </span>

                        <h2>Log in to your account</h2>

                        <p className="form-description">
                            Enter your credentials to continue your journey.
                        </p>

                        {error && (
                            <div className="auth-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="form-group">
                                <label>Email Address</label>

                                <input
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Password</label>

                                <div className="password-wrapper">

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>

                                </div>
                            </div>

                            <div className="auth-options">

                                <label className="remember-option">
                                    <input type="checkbox" />
                                    Remember me
                                </label>

                                <a
                                    href="#"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    Forgot password?
                                </a>

                            </div>

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                            >
                                {loading ? "Logging in..." : "Log In"}

                                {!loading && <ArrowRight size={18} />}
                            </button>

                        </form>

                        <div className="auth-switch">
                            Don't have an account?
                            <Link to="/signup"> Create account</Link>
                        </div>

                        <div className="auth-security">
                            <ShieldCheck size={16} />
                            Your information is securely protected.
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Login;