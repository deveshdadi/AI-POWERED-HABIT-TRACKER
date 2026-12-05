const Habit = require("../models/Habit");
const { generateAIText } = require("../services/geminiService");
const { formatDate } = require("../utils/dateUtils");

const generateWeeklyReport = async (req, res) => {
    try {
        // Fetch only the logged-in user's active habits
        const habits = await Habit.find({
            user: req.user._id,
            isArchived: false
        });

        if (habits.length === 0) {
            return res.status(400).json({
                message: "Create some habits first to generate your weekly report."
            });
        }

        // Calculate current week's Monday (local time)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const monday = new Date(today);
        monday.setDate(
            today.getDate() - ((today.getDay() + 6) % 7)
        );

        const mondayStr = formatDate(monday);
        const todayStr = formatDate(today);
        const elapsedDays = Math.min(
            7,
            Math.round((today - monday) / 86400000) + 1
        );

        // Calculate weekly statistics
        let weeklyCompleted = 0;
        const habitPerformance = [];

        habits.forEach((habit) => {
            const completedThisWeek = habit.completedDates.filter(
                (date) => date >= mondayStr && date <= todayStr
            ).length;

            // Each habit can be logged once per day in completedDates.
            // For Weekly habits, cap elapsed possible completions at min(target, elapsedDays)
            // while still passing the full weeklyTarget to Gemini.
            const target = Math.max(1, habit.target || 1);
            const possibleCompletions =
                habit.frequency === "Weekly"
                    ? Math.min(target, elapsedDays)
                    : elapsedDays;

            weeklyCompleted += completedThisWeek;

            habitPerformance.push({
                habitName: habit.name,
                category: habit.category,
                frequency: habit.frequency,
                weeklyTarget: habit.frequency === "Weekly" ? target : 7,
                completedThisWeek,
                possibleCompletions
            });
        });

        const totalPossible = habitPerformance.reduce(
            (sum, habit) => sum + habit.possibleCompletions,
            0
        );

        const completionRate = totalPossible
            ? Math.min(100, Math.round((weeklyCompleted / totalPossible) * 100))
            : 0;

        // Prepare real statistics for Gemini
        const weeklyData = {
            weekStarting: mondayStr,
            reportDate: todayStr,
            totalHabits: habits.length,
            weeklyCompleted,
            completionRate,
            habits: habitPerformance
        };

        const prompt = `
You are a friendly, practical habit-building coach.

Generate a personalised weekly progress report using the following
actual habit statistics.

USER'S WEEKLY DATA:
${JSON.stringify(weeklyData, null, 2)}

Include these sections:

1. Weekly Summary
2. Best Performing Habit
3. Habits That Need Improvement
4. Achievements Worth Celebrating
5. Three Practical Recommendations
6. Motivational Closing Message

Instructions:
- Use only the supplied statistics.
- Do not invent achievements or completion records.
- Be encouraging but honest.
- Keep the report concise and easy to understand.
- Use clear headings and readable formatting.
`;

        const report = await generateAIText(prompt);

        res.status(200).json({
            success: true,
            weeklyData,
            report
        });

    } catch (error) {
        console.error("Weekly AI Report Error:", error);

        res.status(500).json({
            message: "Failed to generate weekly AI report."
        });
    }
};

module.exports = {
    generateWeeklyReport
};