import { useEffect, useState } from "react";
import { Sun, RefreshCw, Compass, AlertCircle } from "lucide-react";
import { fetchMorningMotivation } from "../services/aiService";
import "./MorningMotivation.css";

export default function MorningMotivation() {
    const [motivation, setMotivation] = useState(null);
    const [refreshesRemaining, setRefreshesRemaining] = useState(5);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadMotivation = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            setError("");

            const data = await fetchMorningMotivation(isRefresh);
            setMotivation(data.motivation);
            if (typeof data.refreshesRemaining === "number") {
                setRefreshesRemaining(data.refreshesRemaining);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load today's motivation right now."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        const initMotivation = async () => {
            try {
                const data = await fetchMorningMotivation(false);
                if (ignore) return;
                setMotivation(data.motivation);
                if (typeof data.refreshesRemaining === "number") {
                    setRefreshesRemaining(data.refreshesRemaining);
                }
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load today's motivation right now."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        initMotivation();

        return () => {
            ignore = true;
        };
    }, []);

    return (
        <section className="motivation-card">
            <div className="motivation-top">
                <div className="motivation-badge">
                    <Sun size={14} />
                    AI MORNING MOTIVATION
                </div>

                <button
                    type="button"
                    className="motivation-refresh-btn"
                    onClick={() => loadMotivation(true)}
                    disabled={loading || refreshing || refreshesRemaining <= 0}
                    title="Generate a fresh daily message"
                >
                    <RefreshCw size={14} className={refreshing ? "motivation-spin" : ""} />
                    {refreshing
                        ? "Refreshing..."
                        : `Refresh (${refreshesRemaining} left)`}
                </button>
            </div>

            {loading ? (
                <div className="motivation-loading">
                    Preparing your personalised boost for today...
                </div>
            ) : error && !motivation ? (
                <div className="motivation-error" role="alert">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            ) : motivation ? (
                <div className="motivation-content">
                    {error && (
                        <div className="motivation-error inline" role="alert">
                            <AlertCircle size={15} />
                            <span>{error}</span>
                        </div>
                    )}

                    <h3>{motivation.greeting}</h3>
                    <p className="motivation-message">{motivation.message}</p>

                    {motivation.dailyAction && (
                        <div className="motivation-action">
                            <Compass size={16} />
                            <div>
                                <span>TODAY'S PRACTICAL ACTION</span>
                                <strong>{motivation.dailyAction}</strong>
                            </div>
                        </div>
                    )}
                </div>
            ) : null}
        </section>
    );
}
