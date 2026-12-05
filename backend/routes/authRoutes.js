const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    getMe,
    updateProfile,
    changePassword,
    logoutUser
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get logged-in user
router.get("/me", protect, getMe);

// Update profile & password
router.patch("/profile", protect, updateProfile);
router.patch("/password", protect, changePassword);

// Logout
router.post("/logout", logoutUser);

module.exports = router;