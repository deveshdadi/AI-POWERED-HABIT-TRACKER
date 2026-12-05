const Habit = require("../models/Habit");
const { generateAIText, generateAIJSON } = require("../services/geminiService");
const { formatDate } = require("../utils/dateUtils");

const VALID_CATEGORIES = [
    "Health",
    "Fitness",
    "Learning",
    "Productivity",
    "Mindfulness",
    "Other"
];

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

const generateHabitSuggestions = async (req, res) => {
    try {
        const {
            goals = "",
            interests = "",
            dailyRoutine = "",
            freeTime = "",
            difficulty = "Moderate",
            improvementAreas = []
        } = req.body;

        const cleanGoals = String(goals).trim();
        const cleanInterests = String(interests).trim();
        const cleanRoutine = String(dailyRoutine).trim();
        const cleanFreeTime = String(freeTime).trim();
        const cleanDifficulty = String(difficulty).trim() || "Moderate";
        const areasList = Array.isArray(improvementAreas)
            ? improvementAreas.map((item) => String(item).trim()).filter(Boolean)
            : String(improvementAreas).split(",").map((item) => item.trim()).filter(Boolean);

        if (!cleanGoals && areasList.length === 0) {
            return res.status(400).json({
                message: "Please share at least your personal goals or areas to improve."
            });
        }

        const existingHabits = await Habit.find({
            user: req.user._id,
            isArchived: false
        }).select("name category");

        const existingNames = existingHabits.map((habit) => habit.name);
        const existingNameSet = new Set(
            existingNames.map((name) => name.trim().toLowerCase())
        );

        const prompt = `
You are an expert habit design coach.

Recommend 4 to 5 realistic, specific, actionable habits tailored to the user's profile.
Do NOT recommend any habit that duplicates or closely matches the user's existing habits.

USER PROFILE:
- Personal goals: ${cleanGoals || "Not specified"}
- Interests: ${cleanInterests || "Not specified"}
- Daily routine: ${cleanRoutine || "Flexible"}
- Available free time per day: ${cleanFreeTime || "15-30 minutes"}
- Preferred difficulty: ${cleanDifficulty}
- Areas to improve: ${areasList.length ? areasList.join(", ") : "General self-improvement"}
- Existing habits to avoid duplicating: ${existingNames.length ? existingNames.join(", ") : "None yet"}

Return a JSON object with this exact shape:
{
  "recommendations": [
    {
      "name": "Short clear habit title (max 50 chars)",
      "description": "1-2 concise sentences describing what to do",
      "category": "One of: Health, Fitness, Learning, Productivity, Mindfulness, Other",
      "frequency": "Daily or Weekly",
      "target": 1,
      "preferredTime": "Suggested time of day e.g. 7:30 AM, Morning, Evening, or Anytime",
      "estimatedTime": "e.g. 15 mins/day",
      "reason": "1 concise sentence explaining why this fits their goals and routine"
    }
  ]
}

Rules:
- Keep habits realistic for the stated free time and difficulty.
- For Daily habits set target to 1. For Weekly habits set target between 1 and 7.
- Use only the allowed categories exactly as written.
`;

        const parsed = await generateAIJSON(prompt);
        const rawList = Array.isArray(parsed?.recommendations)
            ? parsed.recommendations
            : Array.isArray(parsed)
                ? parsed
                : [];

        const seenNames = new Set(existingNameSet);
        const suggestions = [];

        for (const item of rawList) {
            const name = String(item?.name || "").trim();
            if (!name) continue;

            const normalizedKey = name.toLowerCase();
            if (seenNames.has(normalizedKey)) continue;
            seenNames.add(normalizedKey);

            const category = VALID_CATEGORIES.includes(item?.category)
                ? item.category
                : "Other";

            const frequency = item?.frequency === "Weekly" ? "Weekly" : "Daily";
            const rawTarget = Number.parseInt(item?.target, 10);
            const target =
                frequency === "Weekly"
                    ? Math.min(7, Math.max(1, Number.isNaN(rawTarget) ? 3 : rawTarget))
                    : 1;

            suggestions.push({
                name: name.slice(0, 80),
                description: String(item?.description || "").trim(),
                category,
                frequency,
                target,
                preferredTime: String(item?.preferredTime || "Anytime").trim(),
                estimatedTime: String(item?.estimatedTime || "15 mins").trim(),
                reason: String(item?.reason || "").trim()
            });
        }

        if (suggestions.length === 0) {
            return res.status(502).json({
                message: "Could not generate new unique habit recommendations. Please try adjusting your preferences."
            });
        }

        res.status(200).json({
            success: true,
            suggestions
        });

    } catch (error) {
        console.error("Habit Suggestions AI Error:", error);

        res.status(500).json({
            message: "Failed to generate AI habit suggestions."
        });
    }
};

module.exports = {
    generateWeeklyReport,
    generateHabitSuggestions
};