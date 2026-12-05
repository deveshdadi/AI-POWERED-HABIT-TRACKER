import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
    Sparkles,
    RefreshCw,
    AlertCircle,
    Target,
    CalendarRange,
    CheckCircle2,
    TrendingUp
} from "lucide-react";
import { fetchWeeklyAIReport } from "../services/aiService";
import "./AIWeeklyReport.css";

function renderInlineBold(text) {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
            return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        return part;
    });
}

function FormattedReportBody({ content }) {
    const lines = content.split(/\r?\n/);
    const elements = [];
    let listItems = [];

    const flushList = (keyPrefix) => {
        if (listItems.length > 0) {
            elements.push(
                <ul className="ai-report-list" key={`${keyPrefix}-list`}>
                    {listItems.map((item, idx) => (
                        <li key={idx}>{renderInlineBold(item)}</li>
                    ))}
                </ul>
            );
            listItems = [];
        }
    };

    lines.forEach((rawLine, index) => {
        const line = rawLine.trim();

        if (!line) {
            flushList(`empty-${index}`);
            return;
        }

        const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
        const numberedHeadingMatch = line.match(/^(\d+\.\s+\*\*?.+?\*\*?)$/);

        if (headingMatch) {
            flushList(`h-${index}`);
            const title = headingMatch[2].replace(/\*\*/g, "");
            elements.push(
                <h4 className="ai-report-heading" key={`h-${index}`}>
                    {title}
                </h4>
            );
            return;
        }

        if (numberedHeadingMatch && !line.includes(": ")) {
            flushList(`nh-${index}`);
            elements.push(
                <h4 className="ai-report-heading" key={`nh-${index}`}>
                    {line.replace(/\*\*/g, "")}
                </h4>
            );
            return;
        }

        const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
        if (bulletMatch) {
            listItems.push(bulletMatch[1]);
            return;
        }

        flushList(`p-${index}`);
        elements.push(
            <p className="ai-report-paragraph" key={`p-${index}`}>
                {renderInlineBold(line)}
            </p>
        );
    });

    flushList("end");

    return <div className="ai-report-body">{elements}</div>;
}

export default function AIWeeklyReport({ hasHabits = true, habitsLoading = false }) {
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const lastFetchedAtRef = useRef(0);

    const handleGenerate = async () => {
        if (loading || habitsLoading) return;

        if (!hasHabits) {
            setError("Create at least one habit first so AI can analyse your weekly progress.");
            return;
        }

        // Prevent rapid duplicate clicks within 5 seconds
        const now = Date.now();
        if (reportData && now - lastFetchedAtRef.current < 5000) {
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await fetchWeeklyAIReport();
            setReportData(data);
            lastFetchedAtRef.current = Date.now();
        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Unable to generate your AI weekly report right now. Please try again.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const weeklyData = reportData?.weeklyData;

    return (
        <section className="ai-report-card" id="ai-weekly-report">
            <div className="ai-report-header">
                <div className="ai-report-title-group">
                    <div className="ai-report-badge">
                        <Sparkles size={14} />
                        AI WEEKLY PROGRESS REPORT
                    </div>
                    <h3>Weekly Performance Analysis</h3>
                    <p>
                        Get personalised feedback, highlights, and actionable recommendations
                        based on your actual habit check-ins this week.
                    </p>
                </div>

                <button
                    type="button"
                    className="ai-report-button"
                    onClick={handleGenerate}
                    disabled={loading || habitsLoading || !hasHabits}
                >
                    {loading ? (
                        <>
                            <RefreshCw size={16} className="ai-spin" />
                            Generating Report...
                        </>
                    ) : reportData ? (
                        <>
                            <RefreshCw size={16} />
                            Regenerate Report
                        </>
                    ) : (
                        <>
                            <Sparkles size={16} />
                            Generate AI Weekly Report
                        </>
                    )}
                </button>
            </div>

            {!habitsLoading && !hasHabits && (
                <div className="ai-report-empty">
                    <Target size={24} />
                    <div>
                        <strong>No habits tracked yet</strong>
                        <p>
                            Create your first habit and log check-ins to unlock your personalised
                            AI weekly report.
                        </p>
                    </div>
                    <Link to="/habits" className="ai-report-empty-link">
                        Create a Habit
                    </Link>
                </div>
            )}

            {error && (
                <div className="ai-report-error" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {loading && (
                <div className="ai-report-loading">
                    <div className="ai-loading-pulse">
                        <Sparkles size={20} />
                    </div>
                    <div>
                        <strong>Analysing your weekly consistency...</strong>
                        <p>Gemini is reviewing your completions and building tailored advice.</p>
                    </div>
                </div>
            )}

            {!loading && reportData?.report && (
                <div className="ai-report-result">
                    {weeklyData && (
                        <div className="ai-report-metrics">
                            <div className="ai-metric-chip">
                                <CalendarRange size={15} />
                                <span>Week Starting</span>
                                <strong>{weeklyData.weekStarting}</strong>
                            </div>
                            <div className="ai-metric-chip">
                                <CheckCircle2 size={15} />
                                <span>Weekly Check-ins</span>
                                <strong>{weeklyData.weeklyCompleted}</strong>
                            </div>
                            <div className="ai-metric-chip">
                                <TrendingUp size={15} />
                                <span>Completion Rate</span>
                                <strong>{weeklyData.completionRate}%</strong>
                            </div>
                        </div>
                    )}

                    <FormattedReportBody content={reportData.report} />
                </div>
            )}
        </section>
    );
}
