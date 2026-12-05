const Habit = require("../models/Habit");

const {
    calculateCurrentStreak,
    calculateLongestStreak
} = require("../utils/dateUtils");

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getHabitAnalytics = async (req, res) => {
    try {
        const habits = await Habit.find({
            user: req.user._id,
            isArchived: false
        });

        let totalCompletedDays = 0;
        let totalCurrentStreak = 0;
        let totalLongestStreak = 0;

        const habitAnalytics = habits.map((habit) => {
            const dates = habit.completedDates || [];

            const currentStreak = calculateCurrentStreak(dates);
            const longestStreak = calculateLongestStreak(dates);

            totalCompletedDays += dates.length;
            totalCurrentStreak += currentStreak;

            totalLongestStreak = Math.max(
                totalLongestStreak,
                longestStreak
            );

            return {
                habitId: habit._id,
                name: habit.name,
                category: habit.category,
                currentStreak,
                longestStreak,
                completedDays: dates.length
            };
        });

        // WEEKLY OVERVIEW
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const monday = new Date(today);

        monday.setDate(
            today.getDate() - ((today.getDay() + 6) % 7)
        );

        const weeklyOverview = [];

        for (let i = 0; i < 7; i++) {
            const date = new Date(monday);
            date.setDate(monday.getDate() + i);

            const dateString = formatDate(date);

            let completed = 0;

            habits.forEach((habit) => {
                if (habit.completedDates.includes(dateString)) {
                    completed++;
                }
            });

            weeklyOverview.push({
                date: dateString,
                day: date.toLocaleDateString("en-US", {
                    weekday: "short"
                }),
                completed,
                total: habits.length
            });
        }

        // WEEKLY COMPLETION RATE (UP TO TODAY)
        const elapsedDays = Math.min(
            7,
            Math.floor((today - monday) / 86400000) + 1
        );

        const weeklyCompleted = weeklyOverview
            .slice(0, elapsedDays)
            .reduce((sum, day) => sum + day.completed, 0);

        const weeklyPossible = habits.length * elapsedDays;

        const weeklyCompletionRate = weeklyPossible
            ? Math.round((weeklyCompleted / weeklyPossible) * 100)
            : 0;

        // 90-DAY ACTIVITY HEATMAP
        const heatmap = [];

        const startDate = new Date(today);
        startDate.setDate(today.getDate() - 89);

        for (let i = 0; i < 90; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);

            const dateString = formatDate(date);

            let completed = 0;

            habits.forEach((habit) => {
                if (habit.completedDates.includes(dateString)) {
                    completed++;
                }
            });

            heatmap.push({
                date: dateString,
                completed,
                total: habits.length
            });
        }

        const activeDays = heatmap.filter(
            (day) => day.completed > 0
        ).length;

        const heatmapCompletions = heatmap.reduce(
            (sum, day) => sum + day.completed,
            0
        );

        const consistencyRate = heatmap.length
            ? Math.round((activeDays / 90) * 100)
            : 0;

        res.status(200).json({
            summary: {
                totalHabits: habits.length,
                totalCompletedDays,
                totalCurrentStreak,
                totalLongestStreak,
                weeklyCompletionRate,
                activeDays,
                heatmapCompletions,
                consistencyRate
            },

            weeklyOverview,

            heatmap,

            habits: habitAnalytics
        });

    } catch (error) {
        console.error("Analytics Error:", error);

        res.status(500).json({
            message: "Failed to calculate habit analytics"
        });
    }
};

module.exports = { getHabitAnalytics };