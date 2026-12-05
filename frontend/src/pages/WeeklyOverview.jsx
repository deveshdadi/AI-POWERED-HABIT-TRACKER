import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Flame,
    Target,
    Trophy,
    TrendingUp,
    CheckCircle2,
    CalendarDays,
    ArrowLeft
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from "recharts";

import { getHabitAnalytics } from "../services/analyticsService";
import AIWeeklyReport from "../components/AIWeeklyReport";

import "./WeeklyOverview.css";

export default function WeeklyOverview() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const data = await getHabitAnalytics();
                setAnalytics(data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load weekly analytics."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    if (loading) {
        return <div className="weekly-page"><p>Loading analytics...</p></div>;
    }

    if (error) {
        return <div className="weekly-page"><p>{error}</p></div>;
    }

    const summary = analytics.summary;
    const weeklyData = analytics.weeklyOverview;
    const habits = analytics.habits;

    return (
        <div className="weekly-page">

            <header className="weekly-header">
                <div>
                    <Link
                        to="/dashboard"
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            color: "#65ddae",
                            fontSize: "13px",
                            marginBottom: "10px"
                        }}
                    >
                        <ArrowLeft size={15} />
                        Back to Dashboard
                    </Link>
                    <span>YOUR PERFORMANCE</span>
                    <h1>Weekly Overview</h1>
                    <p>Track your consistency and celebrate your progress.</p>
                </div>
                <CalendarDays size={30} />
            </header>

            <section className="weekly-stats">

                <div className="weekly-stat-card">
                    <Target />
                    <span>Total Habits</span>
                    <h2>{summary.totalHabits}</h2>
                </div>

                <div className="weekly-stat-card">
                    <CheckCircle2 />
                    <span>Completed Days</span>
                    <h2>{summary.totalCompletedDays}</h2>
                </div>

                <div className="weekly-stat-card">
                    <Flame />
                    <span>Current Streaks</span>
                    <h2>{summary.totalCurrentStreak}</h2>
                </div>

                <div className="weekly-stat-card">
                    <Trophy />
                    <span>Longest Streak</span>
                    <h2>{summary.totalLongestStreak}</h2>
                </div>

            </section>

            <section className="weekly-chart-card">

                <div className="weekly-section-heading">
                    <div>
                        <h2>Weekly Activity</h2>
                        <p>Daily completed habits this week.</p>
                    </div>

                    <TrendingUp size={23} />
                </div>

                <div className="weekly-chart">
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={weeklyData}>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="rgba(255,255,255,0.08)"
                            />

                            <XAxis
                                dataKey="day"
                                stroke="#9BAFA5"
                            />

                            <YAxis
                                allowDecimals={false}
                                stroke="#9BAFA5"
                            />

                            <Tooltip />

                            <Bar
                                dataKey="completed"
                                fill="#42C99A"
                                radius={[7, 7, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="weekly-completion">
                    <span>Weekly Completion Rate</span>
                    <strong>{summary.weeklyCompletionRate}%</strong>
                </div>

            </section>

            <section className="weekly-habits-card">

                <h2>Habit Streaks</h2>
                <p>Your consistency for each habit.</p>

                {habits.length === 0 ? (
                    <div className="weekly-empty">
                        No habits available yet. Create your first habit!
                    </div>
                ) : (

                    habits.map((habit) => (

                        <div className="streak-row" key={habit.habitId}>

                            <div>
                                <strong>{habit.name}</strong>
                                <span>{habit.category}</span>
                            </div>

                            <div className="streak-values">
                                <span>
                                    <Flame size={16} />
                                    {habit.currentStreak} day streak
                                </span>

                                <small>
                                    Best: {habit.longestStreak} days
                                </small>
                            </div>

                        </div>

                    ))

                )}

            </section>

            <AIWeeklyReport
                hasHabits={habits.length > 0}
                habitsLoading={false}
            />

        </div>
    );
}