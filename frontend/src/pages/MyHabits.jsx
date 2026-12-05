import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
    Plus,
    Search,
    Target,
    Dumbbell,
    BookOpen,
    Droplets,
    Moon,
    Trash2,
    CheckCircle2,
    Flame,
    X,
    Clock,
    Sparkles,
    ArrowLeft
} from "lucide-react";

import API from "../services/api";

import "./MyHabits.css";

const iconMap = {
    Fitness: Dumbbell,
    Learning: BookOpen,
    Health: Droplets,
    Mindfulness: Moon,
    Productivity: Target,
    Other: Clock
};

// Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export default function MyHabits() {

    const [habits, setHabits] = useState([]);

    const [showForm, setShowForm] = useState(false);

    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [newHabit, setNewHabit] = useState({
        name: "",
        category: "Health",
        preferredTime: "8:00 AM"
    });

    const today = getTodayDate();

    // LOAD HABITS WHEN PAGE OPENS
    useEffect(() => {
        let ignore = false;

        const loadInitialHabits = async () => {
            try {
                const response = await API.get("/habits");
                if (!ignore) {
                    setHabits(response.data.habits);
                }
            } catch (error) {
                console.error("Fetch Habits Error:", error);
                if (!ignore) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load habits. Please try again."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadInitialHabits();

        return () => {
            ignore = true;
        };
    }, []);

    // CHECK COMPLETION FOR TODAY
    const isCompletedToday = (habit) => {
        return habit.completedDates?.includes(today) || false;
    };

    const completed = habits.filter(isCompletedToday).length;

    const progress = habits.length
        ? Math.round((completed / habits.length) * 100)
        : 0;

    // SEARCH HABITS
    const filteredHabits = habits.filter((habit) =>
        habit.name.toLowerCase().includes(search.toLowerCase())
    );

    // CREATE NEW HABIT
    const addHabit = async (e) => {
        e.preventDefault();

        if (!newHabit.name.trim()) {
            return;
        }

        try {
            setSaving(true);
            setError("");

            const response = await API.post("/habits", {
                name: newHabit.name.trim(),
                category: newHabit.category,
                frequency: "Daily",
                target: 1,
                preferredTime: newHabit.preferredTime
            });

            setHabits((previous) => [
                response.data.habit,
                ...previous
            ]);

            setNewHabit({
                name: "",
                category: "Health",
                preferredTime: "8:00 AM"
            });

            setShowForm(false);

        } catch (error) {
            console.error("Create Habit Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to create habit."
            );

        } finally {
            setSaving(false);
        }
    };

    // TOGGLE HABIT COMPLETION
    const toggleHabit = async (id) => {
        try {
            setError("");

            const response = await API.patch(
                `/habits/${id}/toggle`,
                {
                    date: today
                }
            );

            setHabits((previous) =>
                previous.map((habit) =>
                    habit._id === id
                        ? response.data.habit
                        : habit
                )
            );

        } catch (error) {
            console.error("Toggle Habit Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to update habit."
            );
        }
    };

    // DELETE HABIT
    const deleteHabit = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this habit?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await API.delete(`/habits/${id}`);

            setHabits((previous) =>
                previous.filter((habit) => habit._id !== id)
            );

        } catch (error) {
            console.error("Delete Habit Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to delete habit."
            );
        }
    };

    return (
        <div className="habits-page">

            {/* HEADER */}

            <header className="habits-header">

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
                    <span className="page-eyebrow">
                        YOUR PERSONAL ROUTINE
                    </span>

                    <h1>My Habits</h1>

                    <p>
                        Build consistency, one habit at a time.
                    </p>
                </div>

                <button
                    className="create-habit-btn"
                    onClick={() => setShowForm(true)}
                >
                    <Plus size={18} />
                    Create Habit
                </button>

            </header>

            {/* ERROR MESSAGE */}

            {error && (
                <div className="habit-error">
                    {error}
                </div>
            )}

            {/* OVERVIEW */}

            <section className="habit-overview">

                <div className="overview-card">

                    <Target />

                    <span>TOTAL HABITS</span>

                    <h2>{habits.length}</h2>

                    <small>Your active routines</small>

                </div>

                <div className="overview-card">

                    <CheckCircle2 />

                    <span>COMPLETED TODAY</span>

                    <h2>{completed}</h2>

                    <small>Habits completed</small>

                </div>

                <div className="overview-card">

                    <Flame />

                    <span>DAILY PROGRESS</span>

                    <h2>{progress}%</h2>

                    <small>Today's completion rate</small>

                </div>

            </section>

            {/* HABIT MANAGEMENT */}

            <section className="habit-management">

                <div className="habit-toolbar">

                    <div>
                        <h3>Your Daily Routines</h3>

                        <p>
                            Manage and track your everyday habits.
                        </p>
                    </div>

                    <div className="habit-search">

                        <Search size={17} />

                        <input
                            placeholder="Search habits..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                    </div>

                </div>

                <div className="habit-items">

                    {loading ? (

                        <div className="empty-habits">
                            <p>Loading your habits...</p>
                        </div>

                    ) : filteredHabits.length > 0 ? (

                        filteredHabits.map((habit) => {

                            const Icon =
                                iconMap[habit.category] || Target;

                            const completedToday =
                                isCompletedToday(habit);

                            return (

                                <div
                                    className="managed-habit"
                                    key={habit._id}
                                >

                                    <div className="managed-habit-icon">

                                        <Icon size={21} />

                                    </div>

                                    <div className="managed-habit-info">

                                        <strong>
                                            {habit.name}
                                        </strong>

                                        <span>
                                            {habit.category}
                                            {" · "}
                                            {habit.preferredTime || "Anytime"}
                                        </span>

                                    </div>

                                    <span
                                        className={
                                            completedToday
                                                ? "habit-complete"
                                                : "habit-pending"
                                        }
                                    >
                                        {completedToday
                                            ? "Completed"
                                            : "Pending"}
                                    </span>

                                    <button
                                        className={
                                            completedToday
                                                ? "habit-toggle done"
                                                : "habit-toggle"
                                        }
                                        onClick={() =>
                                            toggleHabit(habit._id)
                                        }
                                        title="Toggle completion"
                                    >
                                        <CheckCircle2 size={19} />
                                    </button>

                                    <button
                                        className="habit-delete"
                                        onClick={() =>
                                            deleteHabit(habit._id)
                                        }
                                        title="Delete habit"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                </div>

                            );

                        })

                    ) : (

                        <div className="empty-habits">

                            <Target size={30} />

                            <p>
                                {search
                                    ? "No matching habits found."
                                    : "No habits yet. Create your first habit!"}
                            </p>

                        </div>

                    )}

                </div>

            </section>

            {/* CREATE HABIT MODAL */}

            {showForm && (

                <div className="habit-modal-overlay">

                    <div className="habit-modal">

                        <div className="modal-heading">

                            <div>
                                <Sparkles size={21} />

                                <h3>Create a New Habit</h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={addHabit}>

                            <label>Habit Name</label>

                            <input
                                type="text"
                                placeholder="Example: Morning Exercise"
                                value={newHabit.name}
                                onChange={(e) =>
                                    setNewHabit({
                                        ...newHabit,
                                        name: e.target.value
                                    })
                                }
                                required
                            />

                            <label>Category</label>

                            <select
                                value={newHabit.category}
                                onChange={(e) =>
                                    setNewHabit({
                                        ...newHabit,
                                        category: e.target.value
                                    })
                                }
                            >
                                <option>Health</option>
                                <option>Fitness</option>
                                <option>Learning</option>
                                <option>Mindfulness</option>
                                <option>Productivity</option>
                                <option>Other</option>
                            </select>

                            <label>Preferred Time</label>

                            <input
                                type="text"
                                placeholder="Example: 8:00 AM"
                                value={newHabit.preferredTime}
                                onChange={(e) =>
                                    setNewHabit({
                                        ...newHabit,
                                        preferredTime: e.target.value
                                    })
                                }
                            />

                            <button
                                className="create-habit-btn"
                                type="submit"
                                disabled={saving}
                            >
                                <Plus size={17} />

                                {saving
                                    ? "Creating..."
                                    : "Add Habit"}
                            </button>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}