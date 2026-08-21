const Review = require("../models/Review");
const Product = require("../models/Product");

// ======================================================
// ADD REVIEW
// ======================================================

exports.addReview = async (req, res) => {

    try {

        const productId = req.params.id;

        const {

            rating,

            review

        } = req.body;

        const product = await Product.findById(productId);

        if (!product) {

            req.flash("error", "Product not found.");

            return res.redirect("/shop");

        }

        // Check if user already reviewed

        const alreadyReviewed = await Review.findOne({

            product: productId,

            user: req.user._id

        });

        if (alreadyReviewed) {

            req.flash(

                "error",

                "You have already reviewed this product."

            );

            return res.redirect("/products/" + productId);

        }

        const customerName =
            req.user.name ||
            req.user.fullName ||
            req.user.username ||
            req.user.email ||
            "Anonymous";

        await Review.create({

            product: productId,

            user: req.user._id,

            customerName: customerName,

            rating: Number(rating),

            review: review,

            isApproved: true

        });

        req.flash(

            "success",

            "Review submitted successfully."

        );

        res.redirect("/products/" + productId);

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to submit review."

        );

        res.redirect("/products/" + req.params.id);

    }

};

// ======================================================
// UPDATE REVIEW
// ======================================================

exports.updateReview = async (req, res) => {

    try {

        const productId = req.params.id;

        const {

            rating,

            review

        } = req.body;

        const existingReview = await Review.findOne({

            product: productId,

            user: req.user._id

        });

        if (!existingReview) {

            req.flash(

                "error",

                "Review not found."

            );

            return res.redirect("/products/" + productId);

        }

        existingReview.rating = Number(rating);

        existingReview.review = review;

        existingReview.isApproved = true;

        await existingReview.save();

        req.flash(

            "success",

            "Review updated successfully."

        );

        res.redirect("/products/" + productId);

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to update review."

        );

        res.redirect("/products/" + req.params.id);

    }

};

// ======================================================
// DELETE REVIEW
// ======================================================

exports.deleteReview = async (req, res) => {

    try {

        const productId = req.params.id;

        const review = await Review.findOne({

            product: productId,

            user: req.user._id

        });

        if (!review) {

            req.flash(

                "error",

                "Review not found."

            );

            return res.redirect("/products/" + productId);

        }

        await Review.findByIdAndDelete(review._id);

        req.flash(

            "success",

            "Review deleted successfully."

        );

        res.redirect("/products/" + productId);

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to delete review."

        );

        res.redirect("/products/" + req.params.id);

    }

};

// ======================================================
// GET ALL REVIEWS (ADMIN)
// ======================================================

exports.getAllReviews = async (req, res) => {

    try {

        const reviews = await Review.find()

            .populate("product", "name image")

            .populate("user", "name email")

            .sort({ createdAt: -1 });

        res.render("admin/reviews", {

            title: "Manage Reviews",

            reviews

        });

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to load reviews."

        );

        res.redirect("/admin");

    }

};

// ======================================================
// APPROVE REVIEW
// ======================================================

exports.approveReview = async (req, res) => {

    try {

        await Review.findByIdAndUpdate(

            req.params.id,

            {

                isApproved: true

            }

        );

        req.flash(

            "success",

            "Review approved successfully."

        );

        res.redirect("/admin/reviews");

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to approve review."

        );

        res.redirect("/admin/reviews");

    }

};

// ======================================================
// REJECT REVIEW
// ======================================================

exports.rejectReview = async (req, res) => {

    try {

        await Review.findByIdAndUpdate(

            req.params.id,

            {

                isApproved: false

            }

        );

        req.flash(

            "success",

            "Review rejected successfully."

        );

        res.redirect("/admin/reviews");

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to reject review."

        );

        res.redirect("/admin/reviews");

    }

};

// ======================================================
// ADMIN DELETE REVIEW
// ======================================================

exports.adminDeleteReview = async (req, res) => {

    try {

        await Review.findByIdAndDelete(

            req.params.id

        );

        req.flash(

            "success",

            "Review deleted successfully."

        );

        res.redirect("/admin/reviews");

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to delete review."

        );

        res.redirect("/admin/reviews");

    }

};