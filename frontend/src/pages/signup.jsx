import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Signup() {
    const navigate = useNavigate();
    const { setUser } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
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
            const response = await API.post("/auth/register", formData);

            setUser(response.data.user);

            navigate("/dashboard");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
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
                            YOUR JOURNEY STARTS HERE
                        </span>

                        <h1>
                            Build better habits.
                            <br />
                            Build a better you.
                        </h1>

                        <p>
                            Small consistent actions create extraordinary
                            transformations. Start building your future today.
                        </p>

                        <div className="decoration-quote">
                            "We are what we repeatedly do. Excellence,
                            then, is not an act, but a habit."
                        </div>
                    </div>
                </div>

                <div className="auth-form-section">

                    <div className="auth-form">

                        <span className="form-eyebrow">
                            GET STARTED
                        </span>

                        <h2>Create your account</h2>

                        <p className="form-description">
                            Start your personal growth journey with DEV-HABITS.
                        </p>

                        {error && (
                            <div className="auth-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="form-group">
                                <label>Full Name</label>

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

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
                                        placeholder="Minimum 8 characters"
                                        value={formData.password}
                                        onChange={handleChange}
                                        minLength={8}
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

                            <div className="auth-terms">
                                <input type="checkbox" required />

                                <span>
                                    I agree to the Terms of Service and
                                    Privacy Policy.
                                </span>
                            </div>

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Creating Account..."
                                    : "Create Account"
                                }

                                {!loading && <ArrowRight size={18} />}
                            </button>

                        </form>

                        <div className="auth-switch">
                            Already have an account?
                            <Link to="/login"> Log in</Link>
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

export default Signup;