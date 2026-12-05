const Habit = require("../models/Habit");
const { generateAIText } = require("../services/geminiService");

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

        // Calculate current week's Monday
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const monday = new Date(today);
        monday.setDate(
            today.getDate() - ((today.getDay() + 6) % 7)
        );

        // Calculate weekly statistics
        let weeklyCompleted = 0;
        const habitPerformance = [];

        habits.forEach((habit) => {
            const completedThisWeek = habit.completedDates.filter(
                (date) => {
                    const completionDate = new Date(`${date}T00:00:00`);
                    return completionDate >= monday &&
                        completionDate <= today;
                }
            ).length;

            const elapsedDays = Math.floor(
                (today - monday) / 86400000
            ) + 1;

            const possibleCompletions =
                habit.frequency === "Daily"
                    ? elapsedDays
                    : Math.ceil(elapsedDays / 7) * habit.target;

            weeklyCompleted += completedThisWeek;

            habitPerformance.push({
                habitName: habit.name,
                category: habit.category,
                frequency: habit.frequency,
                completedThisWeek,
                possibleCompletions
            });
        });

        const totalPossible = habitPerformance.reduce(
            (sum, habit) => sum + habit.possibleCompletions,
            0
        );

        const completionRate = totalPossible
            ? Math.round((weeklyCompleted / totalPossible) * 100)
            : 0;

        // Prepare real statistics for Gemini
        const weeklyData = {
            weekStarting: monday.toISOString().split("T")[0],
            reportDate: today.toISOString().split("T")[0],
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