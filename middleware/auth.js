const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =====================================
// CHECK USER LOGIN
// =====================================

exports.isLoggedIn = async (req, res, next) => {

    try {

        const token = req.cookies.token;

        if (!token) {

            req.session.returnTo = req.originalUrl;

            return res.redirect("/login");

        }

        const decoded = jwt.verify(

            token,

            process.env.JWT_SECRET

        );

        const user = await User.findById(decoded.id);

        if (!user) {

            res.clearCookie("token");

            req.session.returnTo = req.originalUrl;

            return res.redirect("/login");

        }

        req.user = user;

        res.locals.user = user;

        next();

    }

    catch (err) {

        console.log(err);

        res.clearCookie("token");

        req.session.returnTo = req.originalUrl;

        return res.redirect("/login");

    }

};

// =====================================
// OPTIONAL USER
// =====================================

exports.checkUser = async (req, res, next) => {

    try {

        const token = req.cookies.token;

        if (!token) {

            res.locals.user = null;

            return next();

        }

        const decoded = jwt.verify(

            token,

            process.env.JWT_SECRET

        );

        const user = await User.findById(decoded.id);

        req.user = user;

        res.locals.user = user;

        next();

    }

    catch (err) {

        req.user = null;

        res.locals.user = null;

        next();

    }

};

// =====================================
// ADMIN ONLY
// =====================================

exports.isAdmin = async (req, res, next) => {

    try {

        const token = req.cookies.token;

        if (!token) {

            return res.redirect("/login");

        }

        const decoded = jwt.verify(

            token,

            process.env.JWT_SECRET

        );

        const user = await User.findById(decoded.id);

        if (!user) {

            return res.redirect("/login");

        }

        if (user.role !== "admin") {

            return res.redirect("/");

        }

        req.user = user;

        res.locals.user = user;

        next();

    }

    catch (err) {

        console.log(err);

        return res.redirect("/login");

    }

};