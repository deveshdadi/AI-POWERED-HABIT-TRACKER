import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    User,
    Lock,
    ShieldCheck,
    LogOut,
    Save,
    Eye,
    EyeOff,
    CheckCircle2,
    AlertCircle,
    Settings as SettingsIcon
} from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Settings.css";

export default function Settings() {
    const { user, setUser, logout } = useAuth();
    const navigate = useNavigate();

    const [profileForm, setProfileForm] = useState({
        name: user?.name || "",
        email: user?.email || ""
    });
    const [createdAt, setCreatedAt] = useState(user?.createdAt || null);
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [showPasswords, setShowPasswords] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        const fetchProfileDetails = async () => {
            try {
                const response = await API.get("/auth/me");
                if (response.data?.user) {
                    setProfileForm({
                        name: response.data.user.name || "",
                        email: response.data.user.email || ""
                    });
                    setCreatedAt(response.data.user.createdAt || null);
                }
            } catch (err) {
                console.error("Failed to fetch profile details:", err);
            }
        };

        fetchProfileDetails();
    }, []);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        if (profileSaving) return;

        setProfileMessage("");
        setProfileError("");

        if (!profileForm.name.trim()) {
            setProfileError("Name cannot be empty.");
            return;
        }

        try {
            setProfileSaving(true);
            const response = await API.patch("/auth/profile", {
                name: profileForm.name.trim(),
                email: profileForm.email.trim()
            });

            if (response.data?.user) {
                setUser(response.data.user);
            }
            setProfileMessage(response.data?.message || "Profile updated successfully!");
        } catch (err) {
            setProfileError(
                err.response?.data?.message ||
                "Failed to update profile. Please try again."
            );
        } finally {
            setProfileSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (passwordSaving) return;

        setPasswordMessage("");
        setPasswordError("");

        if (passwordForm.newPassword.length < 8) {
            setPasswordError("New password must be at least 8 characters long.");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("New password and confirmation do not match.");
            return;
        }

        try {
            setPasswordSaving(true);
            const response = await API.patch("/auth/password", {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });

            setPasswordMessage(response.data?.message || "Password changed successfully!");
            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
        } catch (err) {
            setPasswordError(
                err.response?.data?.message ||
                "Failed to change password. Please check your current password."
            );
        } finally {
            setPasswordSaving(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/login");
        } catch (err) {
            console.error("Logout failed:", err);
        }
    };

    const memberSince = createdAt
        ? new Date(createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
        })
        : "Active Member";

    return (
        <div className="settings-page">
            <header className="settings-header">
                <div>
                    <Link to="/dashboard" className="settings-back-link">
                        <ArrowLeft size={15} />
                        Back to Dashboard
                    </Link>
                    <div className="settings-eyebrow">
                        <SettingsIcon size={14} />
                        ACCOUNT SETTINGS
                    </div>
                    <h1>Profile & Security</h1>
                    <p>Manage your personal details, password, and active session.</p>
                </div>

                <div className="settings-profile-pill">
                    <div className="settings-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "D"}
                    </div>
                    <div>
                        <strong>{user?.name || "User"}</strong>
                        <span>{user?.email || ""}</span>
                    </div>
                </div>
            </header>

            <div className="settings-grid">
                <section className="settings-card">
                    <div className="settings-card-heading">
                        <User size={19} />
                        <div>
                            <h2>Profile Information</h2>
                            <p>Update your display name and account email.</p>
                        </div>
                    </div>

                    {profileError && (
                        <div className="settings-alert error" role="alert">
                            <AlertCircle size={16} />
                            <span>{profileError}</span>
                        </div>
                    )}

                    {profileMessage && (
                        <div className="settings-alert success" role="status">
                            <CheckCircle2 size={16} />
                            <span>{profileMessage}</span>
                        </div>
                    )}

                    <form onSubmit={handleProfileSubmit} className="settings-form">
                        <div className="settings-field">
                            <label htmlFor="settings-name">Full Name</label>
                            <input
                                id="settings-name"
                                type="text"
                                value={profileForm.name}
                                onChange={(e) =>
                                    setProfileForm({ ...profileForm, name: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="settings-field">
                            <label htmlFor="settings-email">Email Address</label>
                            <input
                                id="settings-email"
                                type="email"
                                value={profileForm.email}
                                onChange={(e) =>
                                    setProfileForm({ ...profileForm, email: e.target.value })
                                }
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="settings-save-btn"
                            disabled={profileSaving}
                        >
                            <Save size={16} />
                            {profileSaving ? "Saving Changes..." : "Save Profile"}
                        </button>
                    </form>
                </section>

                <section className="settings-card">
                    <div className="settings-card-heading">
                        <Lock size={19} />
                        <div>
                            <h2>Change Password</h2>
                            <p>Choose a strong password of at least 8 characters.</p>
                        </div>
                    </div>

                    {passwordError && (
                        <div className="settings-alert error" role="alert">
                            <AlertCircle size={16} />
                            <span>{passwordError}</span>
                        </div>
                    )}

                    {passwordMessage && (
                        <div className="settings-alert success" role="status">
                            <CheckCircle2 size={16} />
                            <span>{passwordMessage}</span>
                        </div>
                    )}

                    <form onSubmit={handlePasswordSubmit} className="settings-form">
                        <div className="settings-field">
                            <label htmlFor="current-password">Current Password</label>
                            <div className="settings-password-wrap">
                                <input
                                    id="current-password"
                                    type={showPasswords ? "text" : "password"}
                                    value={passwordForm.currentPassword}
                                    onChange={(e) =>
                                        setPasswordForm({
                                            ...passwordForm,
                                            currentPassword: e.target.value
                                        })
                                    }
                                    required
                                />
                                <button
                                    type="button"
                                    className="settings-eye-btn"
                                    onClick={() => setShowPasswords(!showPasswords)}
                                    aria-label="Toggle password visibility"
                                >
                                    {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div className="settings-field">
                            <label htmlFor="new-password">New Password</label>
                            <input
                                id="new-password"
                                type={showPasswords ? "text" : "password"}
                                value={passwordForm.newPassword}
                                onChange={(e) =>
                                    setPasswordForm({
                                        ...passwordForm,
                                        newPassword: e.target.value
                                    })
                                }
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="settings-field">
                            <label htmlFor="confirm-password">Confirm New Password</label>
                            <input
                                id="confirm-password"
                                type={showPasswords ? "text" : "password"}
                                value={passwordForm.confirmPassword}
                                onChange={(e) =>
                                    setPasswordForm({
                                        ...passwordForm,
                                        confirmPassword: e.target.value
                                    })
                                }
                                minLength={8}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="settings-save-btn"
                            disabled={passwordSaving}
                        >
                            <Lock size={16} />
                            {passwordSaving ? "Updating Password..." : "Update Password"}
                        </button>
                    </form>
                </section>
            </div>

            <section className="settings-card settings-account-card">
                <div className="settings-card-heading">
                    <ShieldCheck size={19} />
                    <div>
                        <h2>Account Information & Session</h2>
                        <p>Your session is secured with HttpOnly JWT authentication cookies.</p>
                    </div>
                </div>

                <div className="settings-account-meta">
                    <div>
                        <span>Account Status</span>
                        <strong>Active (Free Plan)</strong>
                    </div>
                    <div>
                        <span>Member Since</span>
                        <strong>{memberSince}</strong>
                    </div>
                    <div>
                        <span>Authentication</span>
                        <strong>HttpOnly Cookie (JWT)</strong>
                    </div>
                </div>

                <button
                    type="button"
                    className="settings-logout-btn"
                    onClick={handleLogout}
                >
                    <LogOut size={16} />
                    Log Out of DEV-HABITS
                </button>
            </section>
        </div>
    );
}
