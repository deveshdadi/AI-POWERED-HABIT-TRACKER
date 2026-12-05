import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    BrainCircuit,
    RefreshCw,
    Sparkles,
    AlertCircle,
    CheckCircle2,
    Flame,
    Calendar,
    Target,
    HeartHandshake,
    Clock
} from "lucide-react";
import { fetchStreakRecoveryPlan } from "../services/aiService";
import "./StreakRecovery.css";

export default function StreakRecovery() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const lastFetchedAtRef = useRef(0);

    const handleFetchRecovery = async () => {
        if (loading) return;

        const now = Date.now();
        if (data && now - lastFetchedAtRef.current < 5000) {
            return;
        }

        try {
            setLoading(true);
            setError("");

            const result = await fetchStreakRecoveryPlan();
            setData(result);
            lastFetchedAtRef.current = Date.now();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load streak recovery suggestions right now. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const interruptedMap = new Map(
        (data?.interruptedHabits || []).map((item) => [
            item.name.trim().toLowerCase(),
            item
        ])
    );

    const plan = data?.recoveryPlan;

    return (
        <div className="recovery-page">
            <header className="recovery-header">
                <div>
                    <Link to="/dashboard" className="recovery-back-link">
                        <ArrowLeft size={15} />
                        Back to Dashboard
                    </Link>
                    <div className="recovery-eyebrow">
                        <BrainCircuit size={14} />
                        AI STREAK RECOVERY COACH
                    </div>
                    <h1>Restart With Confidence</h1>
                    <p>
                        Missed a few days? Let Gemini inspect your habit history and build
                        a supportive, realistic restart plan with zero guilt.
                    </p>
                </div>

                <button
                    type="button"
                    className="recovery-action-btn"
                    onClick={handleFetchRecovery}
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <RefreshCw size={16} className="recovery-spin" />
                            Analysing Streaks...
                        </>
                    ) : data ? (
                        <>
                            <RefreshCw size={16} />
                            Refresh Recovery Suggestions
                        </>
                    ) : (
                        <>
                            <Sparkles size={16} />
                            View Recovery Suggestions
                        </>
                    )}
                </button>
            </header>

            {error && (
                <div className="recovery-error" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {!data && !loading && !error && (
                <section className="recovery-intro-card">
                    <HeartHandshake size={32} />
                    <div>
                        <h2>Every streak pause is just a data point, not a failure.</h2>
                        <p>
                            Click <strong>View Recovery Suggestions</strong> above to check
                            which habits have interrupted streaks and get smaller starter goals
                            tailored to your past progress.
                        </p>
                    </div>
                </section>
            )}

            {loading && (
                <section className="recovery-loading-card">
                    <div className="recovery-pulse">
                        <BrainCircuit size={22} />
                    </div>
                    <div>
                        <strong>Reviewing your completion history...</strong>
                        <p>
                            Identifying interrupted streaks and preparing realistic restart steps.
                        </p>
                    </div>
                </section>
            )}

            {!loading && data?.status === "no_habits" && (
                <section className="recovery-status-card">
                    <Target size={28} />
                    <div>
                        <h3>No habits yet</h3>
                        <p>{data.message}</p>
                        <Link to="/habit-wizard" className="recovery-link-btn">
                            Try Habit Suggestion Wizard
                        </Link>
                    </div>
                </section>
            )}

            {!loading && data?.status === "all_on_track" && (
                <section className="recovery-status-card success">
                    <CheckCircle2 size={28} />
                    <div>
                        <h3>You're right on track!</h3>
                        <p>{data.message}</p>
                        <Link to="/habits" className="recovery-link-btn">
                            Go to My Habits
                        </Link>
                    </div>
                </section>
            )}

            {!loading && data?.status === "recovery_needed" && plan && (
                <div className="recovery-results">
                    <section className="recovery-summary-card">
                        <div className="recovery-summary-block">
                            <h3>Encouraging Feedback</h3>
                            <p>{plan.encouragement}</p>
                        </div>

                        <div className="recovery-summary-block">
                            <h3>Practical Restart Strategy</h3>
                            <p>{plan.overallStrategy}</p>
                        </div>
                    </section>

                    <section className="recovery-plans-grid">
                        {plan.habitPlans.map((habitPlan, index) => {
                            const stats = interruptedMap.get(
                                habitPlan.habitName.trim().toLowerCase()
                            );

                            return (
                                <article className="recovery-habit-card" key={`${habitPlan.habitName}-${index}`}>
                                    <div className="recovery-habit-top">
                                        <h3>{habitPlan.habitName}</h3>
                                        {stats && (
                                            <span className="recovery-category-badge">
                                                {stats.category}
                                            </span>
                                        )}
                                    </div>

                                    {stats && (
                                        <div className="recovery-stats-row">
                                            <span>
                                                <Flame size={14} />
                                                Best Streak: {stats.longestStreak} days
                                            </span>
                                            <span>
                                                <CheckCircle2 size={14} />
                                                Total: {stats.totalCompletions} check-ins
                                            </span>
                                            <span>
                                                <Calendar size={14} />
                                                {stats.lastCompletedDate
                                                    ? `Last done: ${stats.lastCompletedDate}`
                                                    : "Not started yet"}
                                            </span>
                                        </div>
                                    )}

                                    <p className="recovery-feedback">{habitPlan.feedback}</p>

                                    <div className="recovery-smaller-goal">
                                        <strong>Smaller Starter Goal</strong>
                                        <p>{habitPlan.smallerGoal}</p>
                                    </div>

                                    {habitPlan.restartSteps?.length > 0 && (
                                        <div className="recovery-steps">
                                            <strong>Restart Plan</strong>
                                            <ul>
                                                {habitPlan.restartSteps.map((step, idx) => (
                                                    <li key={idx}>{step}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {habitPlan.suggestedSchedule && (
                                        <div className="recovery-schedule">
                                            <Clock size={14} />
                                            <span>{habitPlan.suggestedSchedule}</span>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </section>

                    {plan.closingBoost && (
                        <div className="recovery-closing">
                            <Sparkles size={18} />
                            <span>{plan.closingBoost}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
