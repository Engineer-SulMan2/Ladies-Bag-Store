const express = require("express");

const router = express.Router();

const couponController = require("../controllers/couponController");

const { isLoggedIn, isAdmin } = require("../middleware/auth");

// ======================================================
// Customer Routes
// ======================================================

// Apply Coupon
router.post(
    "/coupon/apply",
    isLoggedIn,
    couponController.applyCoupon
);

// ======================================================
// Admin Routes
// ======================================================

// All Coupons
router.get(
    "/admin/coupons",
    isLoggedIn,
    isAdmin,
    couponController.adminCoupons
);

// Coupon Statistics
router.get(
    "/admin/coupons/stats",
    isLoggedIn,
    isAdmin,
    couponController.couponStats
);

// Coupon Details
// IMPORTANT: Keep this route after /stats
router.get(
    "/admin/coupons/:id",
    isLoggedIn,
    isAdmin,
    couponController.couponDetails
);

// Create Coupon
router.post(
    "/admin/coupons/create",
    isLoggedIn,
    isAdmin,
    couponController.createCoupon
);

// Update Coupon
router.post(
    "/admin/coupons/update/:id",
    isLoggedIn,
    isAdmin,
    couponController.updateCoupon
);

// Activate / Deactivate Coupon
router.get(
    "/admin/coupons/toggle/:id",
    isLoggedIn,
    isAdmin,
    couponController.toggleCouponStatus
);

// Delete Coupon
router.get(
    "/admin/coupons/delete/:id",
    isLoggedIn,
    isAdmin,
    couponController.deleteCoupon
);

module.exports = router;