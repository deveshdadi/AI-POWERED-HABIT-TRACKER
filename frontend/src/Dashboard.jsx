import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import {
    LayoutDashboard,
    Target,
    CalendarDays,
    ChartNoAxesCombined,
    BrainCircuit,
    MessageCircle,
    Settings,
    Bell,
    Search,
    Flame,
    Trophy,
    CheckCircle2,
    ArrowUpRight,
    Plus,
    LogOut,
    Sparkles,
    Wand2,
    Menu,
    X
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    Tooltip,
    CartesianGrid
} from "recharts";

import API from "./services/api";
import AIWeeklyReport from "./components/AIWeeklyReport";
import MorningMotivation from "./components/MorningMotivation";

import "./Dashboard.css";

const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [habits, setHabits] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const today = getTodayDate();

    // FETCH DASHBOARD DATA
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError("");

                const [habitResponse, analyticsResponse] =
                    await Promise.all([
                        API.get("/habits"),
                        API.get("/habits/analytics")
                    ]);

                setHabits(habitResponse.data.habits);
                setAnalytics(analyticsResponse.data);

            } catch (error) {
                console.error("Dashboard Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load dashboard data."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // TODAY'S COMPLETED HABITS
    const completedHabits = habits.filter((habit) =>
        habit.completedDates?.includes(today)
    ).length;

    const totalHabits = habits.length;

    const dailyProgress = totalHabits
        ? Math.round((completedHabits / totalHabits) * 100)
        : 0;

    // REAL ANALYTICS
    const summary = analytics?.summary || {};

    const weeklyData = analytics?.weeklyOverview?.map((day) => ({
        day: day.day,
        completed: day.completed
    })) || [];

    const currentStreak = summary.totalCurrentStreak || 0;
    const longestStreak = summary.totalLongestStreak || 0;
    const weeklyRate = summary.weeklyCompletionRate || 0;

    // LOGOUT
    const handleLogout = async () => {
        try {
            await logout();
            navigate("/login");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const filteredTodayHabits = habits.filter((habit) =>
        habit.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        habit.category.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    return (
        <div className="dashboard-layout">

            {mobileMenuOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* SIDEBAR */}

            <aside className={`dashboard-sidebar ${mobileMenuOpen ? "open" : ""}`}>

                <div className="sidebar-brand-row">
                    <Link to="/" className="dashboard-brand" onClick={() => setMobileMenuOpen(false)}>
                        <span className="dashboard-brand-icon">D</span>
                        DEV-HABITS
                    </Link>

                    <button
                        type="button"
                        className="mobile-close-btn"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close navigation menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-section-title">
                    WORKSPACE
                </div>

                <nav className="sidebar-navigation">

                    <Link to="/dashboard" className="sidebar-link active">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/habits" className="sidebar-link">
                        <Target size={19} />
                        My Habits
                    </Link>

                    <Link to="/weekly" className="sidebar-link">
                        <CalendarDays size={19} />
                        Weekly Overview
                    </Link>

                    <Link to="/weekly" className="sidebar-link">
                        <ChartNoAxesCombined size={19} />
                        Insights
                    </Link>

                </nav>

                <div className="sidebar-section-title">
                    AI FEATURES
                </div>

                <nav className="sidebar-navigation">

                    <Link to="/habit-wizard" className="sidebar-link">
                        <Wand2 size={19} />
                        Habit Wizard
                        <span className="sidebar-new">NEW</span>
                    </Link>

                    <Link to="/ai-coach" className="sidebar-link">
                        <BrainCircuit size={19} />
                        Streak Recovery
                    </Link>

                    <Link to="/ai-chat" className="sidebar-link">
                        <MessageCircle size={19} />
                        AI Chat
                    </Link>

                </nav>

                <div className="sidebar-bottom">

                    <Link to="/settings" className="sidebar-link">
                        <Settings size={19} />
                        Settings
                    </Link>

                    <button
                        className="sidebar-link logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Log Out
                    </button>

                    <div className="sidebar-profile">

                        <div className="profile-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "D"}
                        </div>

                        <div>
                            <strong>{user?.name || "User"}</strong>
                            <span>Free Account</span>
                        </div>

                    </div>

                </div>

            </aside>

            {/* MAIN CONTENT */}

            <main className="dashboard-main">

                {/* TOPBAR */}

                <header className="dashboard-topbar">

                    <div className="topbar-left">
                        <button
                            type="button"
                            className="mobile-menu-btn"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open navigation menu"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="dashboard-breadcrumb">
                            Workspace <span>/</span> Dashboard
                        </div>
                    </div>

                    <div className="dashboard-top-actions">

                        <div className="dashboard-search">
                            <Search size={17} />
                            <input
                                placeholder="Search habits..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <Link to="/ai-coach" className="notification-button" title="Streak Recovery Coach">
                            <Bell size={19} />
                            <span></span>
                        </Link>

                        <Link to="/settings" className="topbar-avatar" title="Account Settings">
                            {user?.name?.charAt(0)?.toUpperCase() || "D"}
                        </Link>

                    </div>

                </header>

                {/* PAGE CONTENT */}

                <div className="dashboard-content">

                    {/* WELCOME */}

                    <section className="dashboard-welcome">

                        <div>

                            <div className="dashboard-eyebrow">
                                YOUR PERSONAL GROWTH SPACE
                            </div>

                            <h1>
                                Welcome back, {user?.name?.split(" ")[0] || "there"}!
                                <span> ✨</span>
                            </h1>

                            <p>
                                Every small action brings you closer to your best self.
                                Let's make today count.
                            </p>

                        </div>

                        <Link to="/habits" className="dashboard-add-button">
                            <Plus size={18} />
                            Add New Habit
                        </Link>

                    </section>

                    {/* ERROR */}

                    {error && (
                        <div className="dashboard-error">
                            {error}
                        </div>
                    )}

                    {/* MORNING MOTIVATION */}

                    <MorningMotivation />

                    {/* STATISTICS */}

                    <section className="dashboard-stats" id="analytics">

                        <div className="stat-card">

                            <div className="stat-top">
                                <span>Total Habits</span>

                                <div className="stat-icon green">
                                    <Target size={20} />
                                </div>
                            </div>

                            <h2>
                                {loading ? "..." : totalHabits}
                            </h2>

                            <span className="stat-caption">
                                Across all categories
                            </span>

                        </div>

                        <div className="stat-card">

                            <div className="stat-top">
                                <span>Current Streak</span>

                                <div className="stat-icon orange">
                                    <Flame size={20} />
                                </div>
                            </div>

                            <h2>
                                {loading ? "..." : currentStreak}
                                <small> days</small>
                            </h2>

                            <span className="stat-caption">
                                Combined active streaks
                            </span>

                        </div>

                        <div className="stat-card">

                            <div className="stat-top">
                                <span>Completion Rate</span>

                                <div className="stat-icon teal">
                                    <CheckCircle2 size={20} />
                                </div>
                            </div>

                            <h2>
                                {loading ? "..." : `${weeklyRate}%`}
                            </h2>

                            <span className="stat-caption">
                                This week's progress
                            </span>

                        </div>

                        <div className="stat-card">

                            <div className="stat-top">
                                <span>Best Streak</span>

                                <div className="stat-icon amber">
                                    <Trophy size={20} />
                                </div>
                            </div>

                            <h2>
                                {loading ? "..." : longestStreak}
                                <small> days</small>
                            </h2>

                            <span className="stat-caption">
                                Your personal record
                            </span>

                        </div>

                    </section>

                    {/* CHART AND HABITS */}

                    <section className="dashboard-grid">

                        {/* WEEKLY CHART */}

                        <div className="dashboard-card weekly-card" id="weekly">

                            <div className="card-heading">

                                <div>
                                    <h3>Weekly Activity</h3>
                                    <p>Your habit completion this week</p>
                                </div>

                                <Link to="/weekly" className="card-badge">
                                    This Week
                                </Link>

                            </div>

                            <div className="weekly-chart">

                                {loading ? (

                                    <p>Loading weekly activity...</p>

                                ) : (

                                    <ResponsiveContainer width="100%" height="100%">

                                        <BarChart data={weeklyData}>

                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                vertical={false}
                                                stroke="rgba(255,255,255,0.07)"
                                            />

                                            <XAxis
                                                dataKey="day"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{
                                                    fill: "#91A99B",
                                                    fontSize: 12
                                                }}
                                            />

                                            <Tooltip
                                                contentStyle={{
                                                    background: "#10251F",
                                                    border: "1px solid #315C48",
                                                    borderRadius: "10px",
                                                    color: "#fff"
                                                }}
                                            />

                                            <Bar
                                                dataKey="completed"
                                                fill="#42C99A"
                                                radius={[6, 6, 0, 0]}
                                                barSize={25}
                                            />

                                        </BarChart>

                                    </ResponsiveContainer>

                                )}

                            </div>

                        </div>

                        {/* TODAY'S HABITS */}

                        <div className="dashboard-card today-card">

                            <div className="card-heading">

                                <div>
                                    <h3>Today's Habits</h3>
                                    <p>Your daily checklist</p>
                                </div>

                                <Link to="/habits" className="view-all">
                                    View all <ArrowUpRight size={15} />
                                </Link>

                            </div>

                            <div className="habit-progress">

                                <div>
                                    <strong>
                                        {loading
                                            ? "Loading..."
                                            : `${completedHabits} of ${totalHabits} completed`}
                                    </strong>

                                    <span>Daily progress</span>
                                </div>

                                <strong className="progress-percentage">
                                    {loading ? "..." : `${dailyProgress}%`}
                                </strong>

                            </div>

                            <div className="progress-track">

                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${dailyProgress}%`
                                    }}
                                ></div>

                            </div>

                            <div className="today-habit-list">

                                {loading ? (

                                    <p>Loading your habits...</p>

                                ) : habits.length === 0 ? (

                                    <div className="empty-dashboard-habits">
                                        <Target size={25} />
                                        <p>No habits yet. Start building your routine!</p>

                                        <Link to="/habits">
                                            Create your first habit
                                        </Link>
                                    </div>

                                ) : filteredTodayHabits.length === 0 ? (

                                    <div className="empty-dashboard-habits">
                                        <Target size={25} />
                                        <p>No habits match "{searchQuery}".</p>
                                    </div>

                                ) : (

                                    filteredTodayHabits.slice(0, 5).map((habit) => {

                                        const done =
                                            habit.completedDates?.includes(today);

                                        return (

                                            <div
                                                className="today-habit"
                                                key={habit._id}
                                            >

                                                <div
                                                    className={`habit-check ${done ? "checked" : ""}`}
                                                >
                                                    {done && (
                                                        <CheckCircle2 size={18} />
                                                    )}
                                                </div>

                                                <div className="today-habit-info">
                                                    <strong>{habit.name}</strong>
                                                    <span>{habit.category}</span>
                                                </div>

                                                <span className="habit-time">
                                                    {habit.preferredTime || "Anytime"}
                                                </span>

                                            </div>

                                        );
                                    })

                                )}

                            </div>

                        </div>

                    </section>

                    {/* AI COACH */}

                    <section className="ai-coach-banner" id="ai-coach">

                        <div className="ai-coach-icon">
                            <Sparkles size={25} />
                        </div>

                        <div className="ai-coach-text">

                            <span>YOUR PERSONAL AI ASSISTANT</span>

                            <h3>Ready to level up your habits?</h3>

                            <p>
                                Get personalized insights, recommendations
                                and motivation powered by AI.
                            </p>

                        </div>

                        <a href="#ai-weekly-report" className="ai-coach-button">
                            Generate Weekly Report <ArrowUpRight size={17} />
                        </a>

                    </section>

                    <AIWeeklyReport
                        hasHabits={habits.length > 0}
                        habitsLoading={loading}
                    />

                    {/* FOOTER */}

                    <footer className="dashboard-footer">
                        <span>© 2026 DEV-HABITS</span>
                        <span>Small Habits. Remarkable Transformations.</span>
                    </footer>

                </div>

            </main>

        </div>
    );
}

export default Dashboard;