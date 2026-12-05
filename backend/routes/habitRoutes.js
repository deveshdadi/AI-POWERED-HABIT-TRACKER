const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createHabit,
    getHabits,
    updateHabit,
    deleteHabit,
    toggleHabitCompletion
} = require("../controllers/habitController");

const {
    getHabitAnalytics
} = require("../controllers/analyticsController");

const {
    generateWeeklyReport,
    generateHabitSuggestions,
    getStreakRecoveryPlan,
    chatWithHabitCoach,
    getMorningMotivation
} = require("../controllers/aiController");

// All habit routes require authentication
router.use(protect);

// Analytics
router.get("/analytics", getHabitAnalytics);

// AI Features
router.get("/ai/weekly-report", generateWeeklyReport);
router.post("/ai/suggestions", generateHabitSuggestions);
router.get("/ai/streak-recovery", getStreakRecoveryPlan);
router.post("/ai/chat", chatWithHabitCoach);
router.get("/ai/motivation", getMorningMotivation);

// Habit CRUD
router.post("/", createHabit);
router.get("/", getHabits);
router.put("/:id", updateHabit);
router.delete("/:id", deleteHabit);

// Habit completion
router.patch("/:id/toggle", toggleHabitCompletion);

module.exports = router;