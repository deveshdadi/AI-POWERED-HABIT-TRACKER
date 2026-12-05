import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Sparkles,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Plus,
    Clock,
    Target,
    RefreshCw,
    AlertCircle,
    Wand2,
    Repeat
} from "lucide-react";
import API from "../services/api";
import { fetchHabitSuggestions } from "../services/aiService";
import "./HabitWizard.css";

const AREA_OPTIONS = [
    "Health",
    "Fitness",
    "Learning",
    "Productivity",
    "Mindfulness",
    "Sleep & Energy"
];

const ROUTINE_OPTIONS = [
    "Early Morning (6 AM - 9 AM)",
    "Midday / Lunch Break",
    "Evening (After 6 PM)",
    "Night Wind-Down",
    "Flexible Schedule"
];

const FREE_TIME_OPTIONS = [
    "10-15 mins/day",
    "20-30 mins/day",
    "45-60 mins/day",
    "1+ hour/day"
];

const DIFFICULTY_OPTIONS = [
    { value: "Beginner", label: "Beginner (Easy wins)" },
    { value: "Moderate", label: "Moderate (Balanced)" },
    { value: "Challenging", label: "Challenging (Ambitious)" }
];

export default function HabitWizard() {
    const [step, setStep] = useState(1);
    const [answers, setAnswers] = useState({
        goals: "",
        interests: "",
        dailyRoutine: "Morning",
        freeTime: "20-30 mins/day",
        difficulty: "Moderate",
        improvementAreas: ["Productivity"]
    });

    const [existingHabitNames, setExistingHabitNames] = useState(new Set());
    const [suggestions, setSuggestions] = useState([]);
    const [addingMap, setAddingMap] = useState({});
    const [addedMap, setAddedMap] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");

    useEffect(() => {
        const loadExistingHabits = async () => {
            try {
                const response = await API.get("/habits");
                const names = new Set(
                    (response.data.habits || []).map((habit) =>
                        habit.name.trim().toLowerCase()
                    )
                );
                setExistingHabitNames(names);
            } catch (err) {
                console.error("Failed to fetch existing habits:", err);
            }
        };

        loadExistingHabits();
    }, []);

    const toggleArea = (area) => {
        setAnswers((prev) => {
            const exists = prev.improvementAreas.includes(area);
            const updated = exists
                ? prev.improvementAreas.filter((item) => item !== area)
                : [...prev.improvementAreas, area];

            return {
                ...prev,
                improvementAreas: updated
            };
        });
    };

    const handleNext = () => {
        setError("");
        if (step === 1 && !answers.goals.trim() && !answers.interests.trim()) {
            setError("Please share at least one personal goal or interest to continue.");
            return;
        }
        setStep((prev) => Math.min(3, prev + 1));
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (loading) return;

        if (!answers.goals.trim() && answers.improvementAreas.length === 0) {
            setError("Please provide a personal goal or select at least one area to improve.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setActionMessage("");
            setAddedMap({});

            const data = await fetchHabitSuggestions(answers);
            setSuggestions(data.suggestions || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate habit recommendations right now. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAddHabit = async (suggestion) => {
        const key = suggestion.name.trim().toLowerCase();

        if (existingHabitNames.has(key) || addedMap[key] || addingMap[key]) {
            return;
        }

        try {
            setAddingMap((prev) => ({ ...prev, [key]: true }));
            setError("");
            setActionMessage("");

            await API.post("/habits", {
                name: suggestion.name,
                description: suggestion.description,
                category: suggestion.category,
                frequency: suggestion.frequency,
                target: suggestion.target,
                preferredTime: suggestion.preferredTime || "Anytime"
            });

            setExistingHabitNames((prev) => {
                const next = new Set(prev);
                next.add(key);
                return next;
            });

            setAddedMap((prev) => ({ ...prev, [key]: true }));
            setActionMessage(`"${suggestion.name}" was added to your habits!`);
        } catch (err) {
            if (err.response?.status === 409) {
                setExistingHabitNames((prev) => {
                    const next = new Set(prev);
                    next.add(key);
                    return next;
                });
                setActionMessage(`"${suggestion.name}" is already in your active habits.`);
            } else {
                setError(
                    err.response?.data?.message ||
                    `Could not add "${suggestion.name}". Please try again.`
                );
            }
        } finally {
            setAddingMap((prev) => ({ ...prev, [key]: false }));
        }
    };

    return (
        <div className="wizard-page">
            <header className="wizard-header">
                <div>
                    <Link to="/dashboard" className="wizard-back-link">
                        <ArrowLeft size={15} />
                        Back to Dashboard
                    </Link>
                    <div className="wizard-eyebrow">
                        <Wand2 size={14} />
                        AI HABIT SUGGESTION WIZARD
                    </div>
                    <h1>Design Your Ideal Routine</h1>
                    <p>
                        Answer a few quick questions and let Gemini recommend realistic,
                        personalised habits tailored to your schedule.
                    </p>
                </div>

                <Link to="/habits" className="wizard-secondary-link">
                    <Target size={16} />
                    View My Habits
                </Link>
            </header>

            <section className="wizard-card">
                <div className="wizard-steps-bar">
                    {[1, 2, 3].map((num) => (
                        <button
                            key={num}
                            type="button"
                            className={`wizard-step-pill ${step === num ? "active" : ""} ${step > num ? "completed" : ""}`}
                            onClick={() => {
                                setError("");
                                setStep(num);
                            }}
                        >
                            <span>{num}</span>
                            {num === 1 && "Goals & Interests"}
                            {num === 2 && "Routine & Time"}
                            {num === 3 && "Difficulty & Focus"}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="wizard-alert error" role="alert">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {actionMessage && (
                    <div className="wizard-alert success" role="status">
                        <CheckCircle2 size={18} />
                        <span>{actionMessage}</span>
                    </div>
                )}

                <form onSubmit={handleGenerate} className="wizard-form">
                    {step === 1 && (
                        <div className="wizard-step-body">
                            <div className="wizard-field">
                                <label htmlFor="wizard-goals">
                                    What are your main personal goals right now?
                                </label>
                                <textarea
                                    id="wizard-goals"
                                    rows={3}
                                    placeholder="Example: Improve my focus for coding interviews, get fitter, and sleep before 11 PM"
                                    value={answers.goals}
                                    onChange={(e) =>
                                        setAnswers({ ...answers, goals: e.target.value })
                                    }
                                />
                            </div>

                            <div className="wizard-field">
                                <label htmlFor="wizard-interests">
                                    What activities or interests do you genuinely enjoy?
                                </label>
                                <input
                                    id="wizard-interests"
                                    type="text"
                                    placeholder="Example: Reading tech blogs, walking, journaling, bodyweight workouts"
                                    value={answers.interests}
                                    onChange={(e) =>
                                        setAnswers({ ...answers, interests: e.target.value })
                                    }
                                />
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="wizard-step-body">
                            <div className="wizard-field">
                                <label>When does your daily routine feel most flexible?</label>
                                <div className="wizard-chips">
                                    {ROUTINE_OPTIONS.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            className={`wizard-chip ${answers.dailyRoutine === option ? "selected" : ""}`}
                                            onClick={() =>
                                                setAnswers({ ...answers, dailyRoutine: option })
                                            }
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="wizard-field">
                                <label>How much free time can you realistically commit daily?</label>
                                <div className="wizard-chips">
                                    {FREE_TIME_OPTIONS.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            className={`wizard-chip ${answers.freeTime === option ? "selected" : ""}`}
                                            onClick={() =>
                                                setAnswers({ ...answers, freeTime: option })
                                            }
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="wizard-step-body">
                            <div className="wizard-field">
                                <label>Preferred starting difficulty</label>
                                <div className="wizard-chips">
                                    {DIFFICULTY_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            className={`wizard-chip ${answers.difficulty === option.value ? "selected" : ""}`}
                                            onClick={() =>
                                                setAnswers({ ...answers, difficulty: option.value })
                                            }
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="wizard-field">
                                <label>Which areas do you want to improve? (Select one or more)</label>
                                <div className="wizard-chips">
                                    {AREA_OPTIONS.map((area) => (
                                        <button
                                            key={area}
                                            type="button"
                                            className={`wizard-chip ${answers.improvementAreas.includes(area) ? "selected" : ""}`}
                                            onClick={() => toggleArea(area)}
                                        >
                                            {area}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="wizard-actions">
                        {step > 1 ? (
                            <button
                                type="button"
                                className="wizard-btn-secondary"
                                onClick={() => {
                                    setError("");
                                    setStep((prev) => prev - 1);
                                }}
                            >
                                <ArrowLeft size={16} />
                                Back
                            </button>
                        ) : (
                            <div />
                        )}

                        {step < 3 ? (
                            <button
                                type="button"
                                className="wizard-btn-primary"
                                onClick={handleNext}
                            >
                                Next Step
                                <ArrowRight size={16} />
                            </button>
                        ) : (
                            <button
                                type="submit"
                                className="wizard-btn-primary"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <RefreshCw size={16} className="wizard-spin" />
                                        Generating Suggestions...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={16} />
                                        Get AI Recommendations
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </form>
            </section>

            {loading && (
                <div className="wizard-loading-box">
                    <Sparkles size={22} className="wizard-spin" />
                    <div>
                        <strong>Crafting personalised habit suggestions...</strong>
                        <p>Gemini is matching your goals, schedule, and free time.</p>
                    </div>
                </div>
            )}

            {!loading && suggestions.length > 0 && (
                <section className="wizard-results">
                    <div className="wizard-results-heading">
                        <h2>Recommended Habits for You</h2>
                        <p>
                            Review each suggestion below and add the ones that fit your life best.
                        </p>
                    </div>

                    <div className="wizard-results-grid">
                        {suggestions.map((item) => {
                            const key = item.name.trim().toLowerCase();
                            const isAdded = Boolean(addedMap[key]);
                            const alreadyExists = existingHabitNames.has(key);
                            const isAdding = Boolean(addingMap[key]);

                            return (
                                <article className="suggestion-card" key={key}>
                                    <div className="suggestion-top">
                                        <span className="suggestion-category">{item.category}</span>
                                        <span className="suggestion-time">
                                            <Clock size={13} />
                                            {item.estimatedTime}
                                        </span>
                                    </div>

                                    <h3>{item.name}</h3>
                                    <p className="suggestion-description">{item.description}</p>

                                    <div className="suggestion-meta">
                                        <span>
                                            <Repeat size={14} />
                                            {item.frequency}
                                        </span>
                                        <span>
                                            <Target size={14} />
                                            Target: {item.target} {item.frequency === "Weekly" ? "x/week" : "x/day"}
                                        </span>
                                    </div>

                                    <div className="suggestion-reason">
                                        <strong>Why this fits:</strong>
                                        <p>{item.reason}</p>
                                    </div>

                                    <button
                                        type="button"
                                        className={`add-suggestion-btn ${alreadyExists || isAdded ? "added" : ""}`}
                                        onClick={() => handleAddHabit(item)}
                                        disabled={alreadyExists || isAdded || isAdding}
                                    >
                                        {isAdding ? (
                                            <>
                                                <RefreshCw size={15} className="wizard-spin" />
                                                Adding Habit...
                                            </>
                                        ) : isAdded ? (
                                            <>
                                                <CheckCircle2 size={15} />
                                                Added to My Habits
                                            </>
                                        ) : alreadyExists ? (
                                            <>
                                                <CheckCircle2 size={15} />
                                                Already in Your Habits
                                            </>
                                        ) : (
                                            <>
                                                <Plus size={15} />
                                                Add This Habit
                                            </>
                                        )}
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                </section>
            )}
        </div>
    );
}
