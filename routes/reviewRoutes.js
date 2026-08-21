const express = require("express");

const router = express.Router();

const reviewController = require("../controllers/reviewController");

// Middleware
const { isLoggedIn, isAdmin } = require("../middleware/auth");

// ======================================================
// USER ROUTES
// ======================================================

// Add Review
router.post(
    "/review/add/:id",
    isLoggedIn,
    reviewController.addReview
);

// Update Review
router.post(
    "/review/update/:id",
    isLoggedIn,
    reviewController.updateReview
);

// Delete Review
router.post(
    "/review/delete/:id",
    isLoggedIn,
    reviewController.deleteReview
);

// ======================================================
// ADMIN ROUTES
// ======================================================

// All Reviews
router.get(
    "/admin/reviews",
    isAdmin,
    reviewController.getAllReviews
);

// Approve Review
router.post(
    "/admin/review/approve/:id",
    isAdmin,
    reviewController.approveReview
);

// Reject Review
router.post(
    "/admin/review/reject/:id",
    isAdmin,
    reviewController.rejectReview
);

// Delete Review (Admin)
router.post(
    "/admin/review/delete/:id",
    isAdmin,
    reviewController.adminDeleteReview
);

module.exports = router;