module.exports = (req, res, next) => {

    if (!req.user) {
        return res.redirect("/login");
    }

    if (req.user.role !== "admin") {
        return res.send("Access Denied");
    }

    next();
};