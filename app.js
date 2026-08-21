require("dotenv").config();

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");

const authApiRoutes = require("./routes/authApiRoutes");
const cartApiRoutes = require("./routes/cartApiRoutes");
const wishlistApiRoutes = require("./routes/wishlistApiRoutes");
const orderApiRoutes = require("./routes/orderApiRoutes");
const categoryApiRoutes = require("./routes/categoryApiRoutes");
const reviewApiRoutes = require("./routes/reviewApiRoutes");
const { checkUser } = require("./middleware/auth");
const connectDB = require("./config/db");
const Cart = require("./models/Cart");
const session = require("express-session");
const flash = require("connect-flash");
const reviewRoutes = require("./routes/reviewRoutes");
const couponRoutes = require("./routes/couponRoutes");
const sendAbandonedCartReminders = require("./utils/abandonedCartReminder");

const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const checkoutRoutes = require("./routes/checkoutRoutes");
const orderRoutes = require("./routes/orderRoutes");
const apiRoutes = require("./routes/apiRoutes");

const app = express();

connectDB();

// ======================================
// Middlewares
// ======================================

app.use(cookieParser());
app.use(checkUser);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static("public"));
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use(flash());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});
// ======================================
// Global Cart Count Middleware
// ======================================

app.use(async (req, res, next) => {

    try {

        const cartItems = await Cart.find({

            user: req.user ? req.user._id : null

        });

        let cartCount = 0;

        cartItems.forEach(item => {

            cartCount += item.quantity;

        });

        res.locals.cartCount = cartCount;

    } catch (err) {

        res.locals.cartCount = 0;

    }

    next();

});

// ======================================
// API Routes
// ======================================

app.use("/", authApiRoutes);
app.use("/", cartApiRoutes);
app.use("/", wishlistApiRoutes);
app.use("/", orderApiRoutes);
app.use("/", categoryApiRoutes);
app.use("/", reviewApiRoutes);

// ======================================
// Website Routes
// ======================================

app.use("/", require("./routes/index"));

app.use("/", productRoutes);
app.use("/", cartRoutes);
app.use("/", authRoutes);
app.use("/", adminRoutes);
app.use("/", categoryRoutes);
app.use("/", wishlistRoutes);
app.use("/", reviewRoutes);
app.use("/", couponRoutes);
app.use("/", checkoutRoutes);
app.use("/", orderRoutes);
app.use("/", apiRoutes);


// ======================================
// Server
// ======================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Server Running On Port ${PORT}`);

    // Check for abandoned carts every 30 minutes and email
    // customers a reminder about what they left behind.
    const THIRTY_MINUTES = 30 * 60 * 1000;

    setInterval(sendAbandonedCartReminders, THIRTY_MINUTES);

    // Also run one check shortly after startup, in case the
    // server was restarted with reminders already overdue.
    setTimeout(sendAbandonedCartReminders, 60 * 1000);

});