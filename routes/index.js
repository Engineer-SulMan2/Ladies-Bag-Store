const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const Category = require("../models/Category");
const Order = require("../models/Order");
const Wishlist = require("../models/Wishlist");
const Coupon = require("../models/Coupon");
const { isLoggedIn } = require("../middleware/auth");

router.get("/", async (req, res) => {
    try {

        const products = await Product.find();

        // Feature the best currently-active, non-expired percentage
        // coupon on the homepage offer banner (highest discount first).
        const featuredCoupon = await Coupon.findOne({
            isActive: true,
            discountType: "percentage",
            expiryDate: { $gt: new Date() }
        }).sort({ discountValue: -1 });

        res.render("home", { products, featuredCoupon });

    } catch (err) {
        res.render("home", { products: [], featuredCoupon: null });
    }
});



router.get("/about", (req, res) => {
    res.render("about");
});

router.get("/contact", (req, res) => {
    res.render("contact");
});

router.get("/terms", (req, res) => {
    res.render("terms");
});

const contactController = require("../controllers/contactController");

router.post("/contact/send", contactController.sendMessage);

router.get("/login", (req, res) => {
    res.render("login");
});

router.get("/register", (req, res) => {
    res.render("register");
});

router.get("/profile", isLoggedIn, async (req, res) => {

    try {

        const orderCount = await Order.countDocuments({ user: req.user._id });

        const wishlistCount = await Wishlist.countDocuments({ user: req.user._id });

        const recentOrders = await Order.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(3);

        res.render("profile", {
            user: req.user,
            orderCount,
            wishlistCount,
            recentOrders
        });

    } catch (err) {

        console.log(err);

        res.render("profile", {
            user: req.user,
            orderCount: 0,
            wishlistCount: 0,
            recentOrders: []
        });

    }

});


router.get("/collections", async (req, res) => {

    try {

        let query = {};

        if (req.query.collection) {

            query.collection = req.query.collection;

        }

        const products = await Product.find(query).sort({ createdAt: -1 });

        res.render("collections", {
            products,
            selectedCollection: req.query.collection || null
        });

    } catch (err) {

        console.log(err);

        res.render("collections", {
            products: [],
            selectedCollection: null
        });

    }

});

module.exports = router;