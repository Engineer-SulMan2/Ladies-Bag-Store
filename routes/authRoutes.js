const express = require("express");

const router = express.Router();

const auth = require("../controllers/authController");

// Register
router.get("/register", auth.registerPage);
router.post("/register", auth.register);

// Login
router.get("/login", auth.loginPage);
router.post("/login", auth.login);

// Forgot Password
router.get("/forgot-password", auth.forgotPasswordPage);
router.post("/forgot-password", auth.forgotPassword);

// Reset Password
router.get("/reset-password/:id", auth.resetPasswordPage);
router.post("/reset-password/:id", auth.resetPassword);

// Logout
router.get("/logout", auth.logout);

module.exports = router;