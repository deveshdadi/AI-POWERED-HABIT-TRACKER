const Habit = require("../models/Habit");

// CREATE NEW HABIT
const createHabit = async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            frequency,
            target,
            preferredTime
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Habit name is required"
            });
        }

        const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const existingHabit = await Habit.findOne({
            user: req.user._id,
            isArchived: false,
            name: { $regex: new RegExp(`^${escapedName}$`, "i") }
        });

        if (existingHabit) {
            return res.status(409).json({
                message: "A habit with this name already exists."
            });
        }

        const habit = await Habit.create({
            user: req.user._id,
            name: name.trim(),
            description: description || "",
            category: category || "Other",
            frequency: frequency || "Daily",
            target: target || 1,
            preferredTime: preferredTime || "Anytime"
        });

        res.status(201).json({
            message: "Habit created successfully!",
            habit
        });

    } catch (error) {
        console.error("Create Habit Error:", error);

        res.status(500).json({
            message: "Failed to create habit"
        });
    }
};

// GET ALL USER HABITS
const getHabits = async (req, res) => {
    try {
        const habits = await Habit.find({
            user: req.user._id,
            isArchived: false
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: habits.length,
            habits
        });

    } catch (error) {
        console.error("Get Habits Error:", error);

        res.status(500).json({
            message: "Failed to fetch habits"
        });
    }
};

// UPDATE HABIT
const updateHabit = async (req, res) => {
    try {
        const allowedFields = [
            "name",
            "description",
            "category",
            "frequency",
            "target",
            "preferredTime"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.name !== undefined) {
            if (
                typeof updates.name !== "string" ||
                !updates.name.trim()
            ) {
                return res.status(400).json({
                    message: "Habit name cannot be empty"
                });
            }

            updates.name = updates.name.trim();
        }

        const habit = await Habit.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!habit) {
            return res.status(404).json({
                message: "Habit not found"
            });
        }

        res.status(200).json({
            message: "Habit updated successfully!",
            habit
        });

    } catch (error) {
        console.error("Update Habit Error:", error);

        res.status(500).json({
            message: "Failed to update habit"
        });
    }
};

// DELETE HABIT
const deleteHabit = async (req, res) => {
    try {
        const habit = await Habit.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!habit) {
            return res.status(404).json({
                message: "Habit not found"
            });
        }

        res.status(200).json({
            message: "Habit deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Habit Error:", error);

        res.status(500).json({
            message: "Failed to delete habit"
        });
    }
};

// TOGGLE HABIT COMPLETION
const toggleHabitCompletion = async (req, res) => {
    try {
        const { date } = req.body;

        if (
            !date ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(Date.parse(`${date}T00:00:00Z`))
        ) {
            return res.status(400).json({
                message: "Please provide a valid date in YYYY-MM-DD format"
            });
        }

        const habit = await Habit.findOne({
            _id: req.params.id,
            user: req.user._id,
            isArchived: false
        });

        if (!habit) {
            return res.status(404).json({
                message: "Habit not found"
            });
        }

        const alreadyCompleted = habit.completedDates.includes(date);

        if (alreadyCompleted) {
            habit.completedDates = habit.completedDates.filter(
                completedDate => completedDate !== date
            );
        } else {
            habit.completedDates.push(date);
        }

        await habit.save();

        res.status(200).json({
            message: alreadyCompleted
                ? "Habit marked as incomplete"
                : "Habit completed successfully!",
            habit
        });

    } catch (error) {
        console.error("Toggle Habit Error:", error);

        res.status(500).json({
            message: "Failed to update habit completion"
        });
    }
};

module.exports = {
    createHabit,
    getHabits,
    updateHabit,
    deleteHabit,
    toggleHabitCompletion
};