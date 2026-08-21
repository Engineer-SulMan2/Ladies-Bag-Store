const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ============================
// Register Page
// ============================

exports.registerPage = (req, res) => {
    res.render("register");
};

// ============================
// Login Page
// ============================

exports.loginPage = (req, res) => {
    res.render("login");
};

// ============================
// Register User
// ============================

exports.register = async (req, res) => {

    try {

        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {

            req.flash("error", "All fields are required.");

            return res.redirect("/register");

        }

        const exist = await User.findOne({ email });

        if (exist) {

            req.flash("error", "An account with this email already exists. Please use a different email or login instead.");

            return res.redirect("/register");

        }

        const hash = await bcrypt.hash(password, 10);

        // Role is always hardcoded to "customer" here — even if the
        // request body ever contains a "role" field (e.g. someone
        // tampering with the form), it is ignored and never used.
        await User.create({
            fullName,
            email,
            password: hash,
            role: "customer"
        });

        req.flash("success", "Account created successfully! Please login to continue.");

        return res.redirect("/login");

    } catch (err) {

        console.error(err);

        req.flash("error", "Something went wrong. Please try again.");

        return res.redirect("/register");

    }

};

// ============================
// Login User
// ============================

exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {

            req.flash("error", "Invalid email address.");

            return res.redirect("/login");

        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {

            req.flash("error", "Incorrect password. Please try again.");

            return res.redirect("/login");

        }

        const token = jwt.sign(
    {
        id: user._id,
        role: user.role,
        fullName: user.fullName
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "7d"
    }
);

        res.cookie("token", token, {
            httpOnly: true
        });

        // Send the customer back to whatever page they were trying to
        // reach (e.g. their order details from an email link) instead
        // of always dropping them on the home page.
        const returnTo = req.session.returnTo || "/";

        delete req.session.returnTo;

        return res.redirect(returnTo);

    } catch (err) {

        console.error(err);

        req.flash("error", "Something went wrong. Please try again.");

        return res.redirect("/login");

    }

};
// ============================
// Forgot Password Page
// ============================

exports.forgotPasswordPage = (req, res) => {
    res.render("forgotPassword");
};

// ============================
// Forgot Password
// ============================

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("Email not found.");
        }

        return res.redirect("/reset-password/" + user._id);
    } catch (err) {
        console.log(err);
        return res.send("Something went wrong.");
    }
};

// ============================
// Reset Password Page
// ============================

exports.resetPasswordPage = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.redirect("/forgot-password");
        }

        return res.render("resetPassword", { user });
    } catch (err) {
        console.log(err);
        return res.redirect("/forgot-password");
    }
};

// ============================
// Reset Password
// ============================

exports.resetPassword = async (req, res) => {
    try {
        const { password } = req.body;

        const hash = await bcrypt.hash(password, 10);

        await User.findByIdAndUpdate(req.params.id, { password: hash });

        return res.redirect("/login");
    } catch (err) {
        console.log(err);
        return res.send("Unable to reset password.");
    }
};
// ============================
// Logout
// ============================

exports.logout = (req, res) => {

    res.clearCookie("token");

    res.redirect("/");

};