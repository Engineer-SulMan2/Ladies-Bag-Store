const Coupon = require("../models/Coupon");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

// ======================================================
// Create Coupon
// ======================================================

exports.createCoupon = async (req, res) => {

    try {

        const {

            code,

            description,

            discountType,

            discountValue,

            minimumOrderAmount,

            maximumDiscount,

            usageLimit,

            expiryDate,

            applicableProducts

        } = req.body;

        const existingCoupon = await Coupon.findOne({

            code: code.toUpperCase()

        });

        if (existingCoupon) {

            return res.send("Coupon code already exists.");

        }

        // Checkbox list comes as a single string, an array, or undefined
        // depending on how many products were selected.
        let productIds = [];

        if (Array.isArray(applicableProducts)) {
            productIds = applicableProducts;
        } else if (applicableProducts) {
            productIds = [applicableProducts];
        }

        await Coupon.create({

            code: code.toUpperCase(),

            description,

            discountType,

            discountValue,

            minimumOrderAmount,

            maximumDiscount,

            usageLimit,

            expiryDate,

            applicableProducts: productIds

        });

        res.redirect("/admin/coupons");

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to create coupon.");

    }

};

// ======================================================
// Admin - All Coupons
// ======================================================

exports.adminCoupons = async (req, res) => {

    try {

        const coupons = await Coupon.find()

            .sort({ createdAt: -1 });

        const products = await Product.find()

            .sort({ name: 1 });

        res.render("admin/coupons", {

            coupons,

            products

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load coupons.");

    }

};

// ======================================================
// Coupon Details
// ======================================================

exports.couponDetails = async (req, res) => {

    try {

        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {

            return res.status(404).send("Coupon not found.");

        }

        const products = await Product.find()

            .sort({ name: 1 });

        res.render("admin/coupon-details", {

            coupon,

            products

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load coupon.");

    }

};

// ======================================================
// Update Coupon
// ======================================================

exports.updateCoupon = async (req, res) => {

    try {

        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {

            return res.status(404).send("Coupon not found.");

        }

        const {

            code,

            description,

            discountType,

            discountValue,

            minimumOrderAmount,

            maximumDiscount,

            usageLimit,

            expiryDate,

            isActive,

            applicableProducts

        } = req.body;

        let productIds = [];

        if (Array.isArray(applicableProducts)) {
            productIds = applicableProducts;
        } else if (applicableProducts) {
            productIds = [applicableProducts];
        }

        coupon.code = code.toUpperCase();

        coupon.description = description;

        coupon.discountType = discountType;

        coupon.discountValue = discountValue;

        coupon.minimumOrderAmount = minimumOrderAmount;

        coupon.maximumDiscount = maximumDiscount;

        coupon.usageLimit = usageLimit;

        coupon.expiryDate = expiryDate;

        coupon.isActive = isActive === "true" || isActive === true;

        coupon.applicableProducts = productIds;

        await coupon.save();

        res.redirect("/admin/coupons");

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to update coupon.");

    }

};

// ======================================================
// Delete Coupon
// ======================================================

exports.deleteCoupon = async (req, res) => {

    try {

        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {

            return res.status(404).send("Coupon not found.");

        }

        await Coupon.findByIdAndDelete(req.params.id);

        res.redirect("/admin/coupons");

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to delete coupon.");

    }

};

// ======================================================
// Activate / Deactivate Coupon
// ======================================================

exports.toggleCouponStatus = async (req, res) => {

    try {

        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {

            return res.status(404).send("Coupon not found.");

        }

        coupon.isActive = !coupon.isActive;

        await coupon.save();

        res.redirect("/admin/coupons");

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to update coupon status.");

    }

};

// ======================================================
// Coupon Statistics
// ======================================================

exports.couponStats = async (req, res) => {

    try {

        const totalCoupons = await Coupon.countDocuments();

        const activeCoupons = await Coupon.countDocuments({
            isActive: true
        });

        const inactiveCoupons = await Coupon.countDocuments({
            isActive: false
        });

        const expiredCoupons = await Coupon.countDocuments({
            expiryDate: { $lt: new Date() }
        });

        res.render("admin/coupon-stats", {

            totalCoupons,

            activeCoupons,

            inactiveCoupons,

            expiredCoupons

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load coupon statistics.");

    }

};

// ======================================================
// Apply Coupon
// ======================================================

exports.applyCoupon = async (req, res) => {

    try {

        const { code } = req.body;

        const coupon = await Coupon.findOne({

            code: code.toUpperCase(),

            isActive: true

        });

        if (!coupon) {

            return res.json({

                success: false,

                message: "Invalid coupon code."

            });

        }

        if (new Date() > coupon.expiryDate) {

            return res.json({

                success: false,

                message: "Coupon has expired."

            });

        }

        if (
            coupon.usageLimit > 0 &&
            coupon.usedCount >= coupon.usageLimit
        ) {

            return res.json({

                success: false,

                message: "Coupon usage limit reached."

            });

        }

        // Pull the real cart from the database rather than trusting a
        // client-sent total, and work out which items this coupon
        // actually applies to.
        const cartItems = await Cart.find().populate("product");

        const cartTotal = cartItems.reduce(
            (sum, item) => sum + (item.product.salePrice * item.quantity),
            0
        );

        let eligibleTotal = cartTotal;

        if (coupon.applicableProducts && coupon.applicableProducts.length > 0) {

            const applicableIds = coupon.applicableProducts.map(id => id.toString());

            const eligibleItems = cartItems.filter(item =>
                applicableIds.includes(item.product._id.toString())
            );

            if (eligibleItems.length === 0) {

                return res.json({

                    success: false,

                    message: "This coupon doesn't apply to any items in your cart."

                });

            }

            eligibleTotal = eligibleItems.reduce(
                (sum, item) => sum + (item.product.salePrice * item.quantity),
                0
            );

        }

        if (
            eligibleTotal < coupon.minimumOrderAmount
        ) {

            return res.json({

                success: false,

                message:
                    "Minimum order amount not reached."

            });

        }

        if (
            coupon.usersUsed.includes(req.user._id)
        ) {

            return res.json({

                success: false,

                message:
                    "You have already used this coupon."

            });

        }

        let discount = 0;

        if (coupon.discountType === "percentage") {

            discount =
                (eligibleTotal * coupon.discountValue) / 100;

            if (
                coupon.maximumDiscount > 0 &&
                discount > coupon.maximumDiscount
            ) {

                discount = coupon.maximumDiscount;

            }

        } else {

            // Fixed discount can never exceed the eligible amount
            discount = Math.min(coupon.discountValue, eligibleTotal);

        }

        const finalTotal = Math.max(cartTotal - discount, 0);

        res.json({

            success: true,

            message: `Coupon "${coupon.code}" applied successfully!`,

            couponId: coupon._id,

            couponCode: coupon.code,

            discount,

            finalTotal

        });

    } catch (err) {

        console.log(err);

        res.status(500).json({

            success: false,

            message: "Unable to apply coupon."

        });

    }

};

// ======================================================
// Mark Coupon As Used
// ======================================================

exports.markCouponUsed = async (couponId, userId) => {

    try {

        const coupon = await Coupon.findById(couponId);

        if (!coupon) return;

        coupon.usedCount += 1;

        coupon.usersUsed.push(userId);

        await coupon.save();

    } catch (err) {

        console.log(err);

    }

};