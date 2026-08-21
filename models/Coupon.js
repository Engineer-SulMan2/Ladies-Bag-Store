const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema({

    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    discountType: {
        type: String,
        enum: ["percentage", "fixed"],
        required: true
    },

    discountValue: {
        type: Number,
        required: true
    },

    minimumOrderAmount: {
        type: Number,
        default: 0
    },

    maximumDiscount: {
        type: Number,
        default: 0
    },

    usageLimit: {
        type: Number,
        default: 0
    },

    usedCount: {
        type: Number,
        default: 0
    },

    expiryDate: {
        type: Date,
        required: true
    },

    isActive: {
        type: Boolean,
        default: true
    },

    // Empty array = coupon applies to ALL products.
    // Non-empty array = coupon only applies to these specific products.
    applicableProducts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    }],

    usersUsed: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }]

},
{
    timestamps: true
});

module.exports = mongoose.model("Coupon", couponSchema);