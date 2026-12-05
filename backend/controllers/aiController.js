const Habit = require("../models/Habit");
const { generateAIText, generateAIJSON } = require("../services/geminiService");
const {
    formatDate,
    calculateCurrentStreak,
    calculateLongestStreak
} = require("../utils/dateUtils");

const VALID_CATEGORIES = [
    "Health",
    "Fitness",
    "Learning",
    "Productivity",
    "Mindfulness",
    "Other"
];

const MOTIVATION_DAILY_LIMIT = 5;
const MOTIVATION_COOLDOWN_MS = 15000;
const motivationCache = new Map();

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

const getStreakRecoveryPlan = async (req, res) => {
    try {
        const habits = await Habit.find({
            user: req.user._id,
            isArchived: false
        });

        if (habits.length === 0) {
            return res.status(200).json({
                success: true,
                status: "no_habits",
                interruptedHabits: [],
                recoveryPlan: null,
                message: "Create some habits first so your Streak Recovery Coach can support you."
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const fourteenDaysAgo = new Date(today);
        fourteenDaysAgo.setDate(today.getDate() - 13);
        const fourteenDaysAgoStr = formatDate(fourteenDaysAgo);
        const todayStr = formatDate(today);

        const interruptedHabits = [];

        habits.forEach((habit) => {
            const dates = [...new Set(habit.completedDates || [])].sort();
            const currentStreak = calculateCurrentStreak(dates);
            const longestStreak = calculateLongestStreak(dates);

            const createdDate = new Date(habit.createdAt || today);
            createdDate.setHours(0, 0, 0, 0);
            const daysSinceCreated = Math.max(
                0,
                Math.round((today - createdDate) / 86400000)
            );

            const lastCompletedDate = dates.length > 0 ? dates[dates.length - 1] : null;
            let daysSinceLastCompletion = null;

            if (lastCompletedDate) {
                const lastDateObj = new Date(`${lastCompletedDate}T00:00:00`);
                daysSinceLastCompletion = Math.max(
                    0,
                    Math.round((today - lastDateObj) / 86400000)
                );
            }

            const recent14DaysCompletions = dates.filter(
                (d) => d >= fourteenDaysAgoStr && d <= todayStr
            ).length;

            // Interrupted if user had a streak that dropped to 0, or stalled >= 2 days after creation
            const hasBrokenStreak = longestStreak > 0 && currentStreak === 0;
            const hasStalled = dates.length === 0 && daysSinceCreated >= 2;

            if (hasBrokenStreak || hasStalled) {
                interruptedHabits.push({
                    habitId: habit._id,
                    name: habit.name,
                    category: habit.category,
                    frequency: habit.frequency,
                    target: habit.target,
                    preferredTime: habit.preferredTime || "Anytime",
                    currentStreak,
                    longestStreak,
                    totalCompletions: dates.length,
                    lastCompletedDate,
                    daysSinceLastCompletion,
                    recent14DaysCompletions,
                    status: hasBrokenStreak ? "broken_streak" : "needs_restart"
                });
            }
        });

        if (interruptedHabits.length === 0) {
            return res.status(200).json({
                success: true,
                status: "all_on_track",
                interruptedHabits: [],
                recoveryPlan: null,
                message: "Great job! None of your active habits have broken streaks right now."
            });
        }

        const prompt = `
You are an empathetic, encouraging habit recovery coach.
A user has missed some habit check-ins and wants a gentle, practical way to restart.

TONE RULES:
- Be warm, supportive, and realistic.
- NEVER use guilt-inducing, shaming, or harsh language.
- Celebrate their previous streaks and past completions as proof they can do it again.
- Recommend smaller, low-friction starter goals when a habit feels too hard to restart.
- Use ONLY the supplied habit statistics; never invent completion dates or records.

HABITS NEEDING RECOVERY:
${JSON.stringify(interruptedHabits, null, 2)}

Return a JSON object with this exact shape:
{
  "encouragement": "2-3 warm, supportive sentences acknowledging past progress without guilt",
  "overallStrategy": "2-3 practical sentences explaining how to restart sustainably this week",
  "habitPlans": [
    {
      "habitName": "Exact habit name from the supplied list",
      "feedback": "1-2 encouraging sentences referencing their real history (e.g. longestStreak or totalCompletions)",
      "smallerGoal": "A smaller, easier starter target to rebuild momentum (e.g. 5 minutes instead of 30)",
      "restartSteps": [
        "Concrete step 1",
        "Concrete step 2"
      ],
      "suggestedSchedule": "Realistic timing or cue tip based on preferredTime"
    }
  ],
  "closingBoost": "1 uplifting closing sentence"
}
`;

        const parsed = await generateAIJSON(prompt);

        const recoveryPlan = {
            encouragement: String(parsed?.encouragement || "").trim(),
            overallStrategy: String(parsed?.overallStrategy || "").trim(),
            habitPlans: Array.isArray(parsed?.habitPlans)
                ? parsed.habitPlans.map((plan) => ({
                    habitName: String(plan?.habitName || "").trim(),
                    feedback: String(plan?.feedback || "").trim(),
                    smallerGoal: String(plan?.smallerGoal || "").trim(),
                    restartSteps: Array.isArray(plan?.restartSteps)
                        ? plan.restartSteps.map((s) => String(s).trim()).filter(Boolean)
                        : [],
                    suggestedSchedule: String(plan?.suggestedSchedule || "").trim()
                }))
                : [],
            closingBoost: String(parsed?.closingBoost || "").trim()
        };

        res.status(200).json({
            success: true,
            status: "recovery_needed",
            interruptedHabits,
            recoveryPlan
        });

    } catch (error) {
        console.error("Streak Recovery AI Error:", error);

        res.status(500).json({
            message: "Failed to generate streak recovery plan."
        });
    }
};

const chatWithHabitCoach = async (req, res) => {
    try {
        const rawMessage = String(req.body?.message || "").trim();

        if (!rawMessage) {
            return res.status(400).json({
                message: "Please enter a message for your AI habit coach."
            });
        }

        if (rawMessage.length > 1000) {
            return res.status(400).json({
                message: "Message is too long. Please keep it under 1000 characters."
            });
        }

        const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
        const safeHistory = rawHistory
            .slice(-8)
            .filter(
                (entry) =>
                    entry &&
                    (entry.role === "user" || entry.role === "assistant") &&
                    typeof entry.content === "string" &&
                    entry.content.trim()
            )
            .map((entry) => ({
                role: entry.role === "user" ? "User" : "Coach",
                content: entry.content.trim().slice(0, 1000)
            }));

        // Fetch only the authenticated user's non-archived habits (no PII sent to AI)
        const habits = await Habit.find({
            user: req.user._id,
            isArchived: false
        }).select("name category frequency target preferredTime completedDates");

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = formatDate(today);

        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 6);
        const sevenDaysAgoStr = formatDate(sevenDaysAgo);

        const habitContext = habits.map((habit) => {
            const dates = [...new Set(habit.completedDates || [])];
            const completedLast7Days = dates.filter(
                (d) => d >= sevenDaysAgoStr && d <= todayStr
            ).length;

            return {
                name: habit.name,
                category: habit.category,
                frequency: habit.frequency,
                target: habit.target,
                preferredTime: habit.preferredTime || "Anytime",
                currentStreak: calculateCurrentStreak(dates),
                longestStreak: calculateLongestStreak(dates),
                totalCompletions: dates.length,
                completedLast7Days,
                completedToday: dates.includes(todayStr)
            };
        });

        const historyBlock = safeHistory.length
            ? safeHistory.map((item) => `${item.role}: ${item.content}`).join("\n")
            : "No prior messages in this session.";

        const prompt = `
You are DEV-HABITS Coach, a practical, supportive AI habit analyst.
Answer the user's question using ONLY the habit statistics supplied below.

RULES:
- Do not invent habit records, dates, or numbers that are not in the data.
- Keep advice grounded, actionable, and encouraging.
- If the user has 0 habits yet, acknowledge that clearly and offer practical guidance on starting small.
- Format your reply cleanly with short paragraphs or concise bullet points.

TODAY'S DATE: ${todayStr}
USER'S HABIT DATA (no personal identifiers):
${habitContext.length ? JSON.stringify(habitContext, null, 2) : "No active habits yet."}

RECENT CONVERSATION:
${historyBlock}

USER'S NEW QUESTION:
${rawMessage}
`;

        const reply = await generateAIText(prompt);

        res.status(200).json({
            success: true,
            reply
        });

    } catch (error) {
        console.error("AI Habit Chat Error:", error);

        res.status(500).json({
            message: "Failed to get a response from AI Habit Coach."
        });
    }
};

const getMorningMotivation = async (req, res) => {
    try {
        const userId = req.user._id.toString();
        const forceRefresh = req.query.refresh === "true";

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = formatDate(today);

        let userEntry = motivationCache.get(userId);
        if (!userEntry || userEntry.dateStr !== todayStr) {
            userEntry = {
                dateStr: todayStr,
                count: 0,
                lastGeneratedAt: 0,
                lastMotivation: null,
                previousMessages: []
            };
            motivationCache.set(userId, userEntry);
        }

        // Return cached daily motivation on initial load if already generated today
        if (!forceRefresh && userEntry.lastMotivation) {
            return res.status(200).json({
                success: true,
                date: todayStr,
                cached: true,
                refreshesRemaining: Math.max(0, MOTIVATION_DAILY_LIMIT - userEntry.count),
                motivation: userEntry.lastMotivation
            });
        }

        if (userEntry.count >= MOTIVATION_DAILY_LIMIT) {
            return res.status(429).json({
                message: `Daily refresh limit reached (${MOTIVATION_DAILY_LIMIT}/day). Come back tomorrow for a new morning boost!`
            });
        }

        const now = Date.now();
        if (forceRefresh && now - userEntry.lastGeneratedAt < MOTIVATION_COOLDOWN_MS) {
            const waitSeconds = Math.ceil(
                (MOTIVATION_COOLDOWN_MS - (now - userEntry.lastGeneratedAt)) / 1000
            );
            return res.status(429).json({
                message: `Please wait ${waitSeconds}s before refreshing your morning motivation.`
            });
        }

        const habits = await Habit.find({
            user: req.user._id,
            isArchived: false
        }).select("name category frequency target preferredTime completedDates");

        const pendingToday = [];
        const completedToday = [];
        let bestActiveStreak = { name: null, streak: 0 };

        habits.forEach((habit) => {
            const dates = [...new Set(habit.completedDates || [])];
            const currentStreak = calculateCurrentStreak(dates);
            const doneToday = dates.includes(todayStr);

            if (currentStreak > bestActiveStreak.streak) {
                bestActiveStreak = { name: habit.name, streak: currentStreak };
            }

            if (doneToday) {
                completedToday.push(habit.name);
            } else {
                pendingToday.push({
                    name: habit.name,
                    category: habit.category,
                    preferredTime: habit.preferredTime || "Anytime",
                    currentStreak
                });
            }
        });

        const contextSummary = {
            totalHabits: habits.length,
            completedTodayCount: completedToday.length,
            completedToday,
            pendingToday,
            bestActiveStreak
        };

        const avoidList = userEntry.previousMessages.length
            ? userEntry.previousMessages.join(" | ")
            : "None yet";

        const prompt = `
You are a grounded, inspiring daily habit coach.
Generate a short morning motivation card tailored to the user's real habits and today's progress.

USER'S HABIT CONTEXT:
${JSON.stringify(contextSummary, null, 2)}

PREVIOUSLY SHOWN MESSAGES TODAY (avoid repeating similar phrasing or angles):
${avoidList}

Return a JSON object with this exact shape:
{
  "greeting": "Short energizing headline (max 7 words)",
  "message": "2 concise, authentic sentences grounded in their actual habits/streaks — avoid generic clichés",
  "dailyAction": "1 specific, realistic practical action for today (mention one of their pending habits if available, or starting small if they have 0 habits)"
}
`;

        const parsed = await generateAIJSON(prompt);

        const motivation = {
            greeting: String(parsed?.greeting || "Make Today Count").trim(),
            message: String(parsed?.message || "").trim(),
            dailyAction: String(parsed?.dailyAction || "").trim()
        };

        userEntry.count += 1;
        userEntry.lastGeneratedAt = Date.now();
        userEntry.lastMotivation = motivation;
        if (motivation.message) {
            userEntry.previousMessages = [
                ...userEntry.previousMessages.slice(-2),
                motivation.message
            ];
        }

        res.status(200).json({
            success: true,
            date: todayStr,
            cached: false,
            refreshesRemaining: Math.max(0, MOTIVATION_DAILY_LIMIT - userEntry.count),
            motivation
        });

    } catch (error) {
        console.error("Morning Motivation AI Error:", error);

        res.status(500).json({
            message: "Failed to generate morning motivation."
        });
    }
};

module.exports = {
    generateWeeklyReport,
    generateHabitSuggestions,
    getStreakRecoveryPlan,
    chatWithHabitCoach,
    getMorningMotivation
};