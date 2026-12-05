const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            default: ""
        },
        category: {
            type: String,
            enum: [
                "Health",
                "Fitness",
                "Learning",
                "Productivity",
                "Mindfulness",
                "Other"
            ],
            default: "Other"
        },
        frequency: {
            type: String,
            enum: ["Daily", "Weekly"],
            default: "Daily"
        },
        target: {
            type: Number,
            default: 1,
            min: 1
        },
        preferredTime: {
            type: String,
            default: "Anytime"
        },
        completedDates: {
            type: [String],
            default: []
        },
        isArchived: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

const Habit = mongoose.model("Habit", habitSchema);

module.exports = Habit;