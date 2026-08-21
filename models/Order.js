const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    customerName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    altPhone: {
        type: String,
        default: ""
    },

    country: {
        type: String,
        default: "Pakistan"
    },

    province: {
        type: String,
        required: true
    },

    city: {
        type: String,
        required: true
    },

    zip: {
        type: String,
        default: ""
    },

    address: {
        type: String,
        required: true
    },

    landmark: {
        type: String,
        default: ""
    },

    paymentMethod: {
        type: String,
        enum: [
            "Cash On Delivery",
            "Bank Transfer",
            "JazzCash",
            "EasyPaisa"
        ],
        default: "Cash On Delivery"
    },

  delivery: {
        type: String,
        enum: [
            "standard",
            "express"
        ],
        default: "standard"
    },

    notes: {
        type: String,
        default: ""
    },

    // ==========================
    // Bank Transfer
    // ==========================

    transactionId: {
        type: String,
        default: ""
    },

    paymentDate: {
        type: Date
    },

    amountPaid: {
        type: Number,
        default: 0
    },

    bankReceipt: {
        type: String,
        default: ""
    },

    // ==========================
    // JazzCash
    // ==========================

    jazzTransaction: {
        type: String,
        default: ""
    },

    jazzAmount: {
        type: Number,
        default: 0
    },

    jazzReceipt: {
        type: String,
        default: ""
    },

    // ==========================
    // EasyPaisa
    // ==========================

    easyTransaction: {
        type: String,
        default: ""
    },

    easyAmount: {
        type: Number,
        default: 0
    },

    easyReceipt: {
        type: String,
        default: ""
    },

    // ==========================
    // Payment Verification
    // ==========================

    paymentStatus: {
        type: String,
        enum: [
            "Cash on Delivery",
            "Pending Verification",
            "Verified",
            "Rejected"
        ],
        default: "Cash on Delivery"
    },
        // ==========================
    // Order Items
    // ==========================

    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },

            quantity: {
                type: Number,
                default: 1
            },

            price: {
                type: Number,
                required: true
            }
        }
    ],

    // ==========================
    // Order Pricing
    // ==========================

    subtotal: {
        type: Number,
        required: true
    },

    deliveryCharge: {
        type: Number,
        default: 250
    },

    // ==========================
// Coupon
// ==========================

coupon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Coupon",
    default: null
},

couponCode: {
    type: String,
    default: ""
},

discount: {
    type: Number,
    default: 0
},

    totalAmount: {
        type: Number,
        required: true
    },

    // ==========================
    // Order Status
    // ==========================

    orderStatus: {
        type: String,
        enum: [
            "Pending",
            "Confirmed",
            "Payment Verified",
            "Processing",
            "Packed",
            "Shipped",
            "Out For Delivery",
            "Delivered",
            "Cancelled",
            "Returned",
            "Refunded"
        ],
        default: "Pending"
    }

    ,

// ==========================
// Shipping & Tracking
// ==========================

trackingNumber: {
    type: String,
    default: ""
},

courierCompany: {
    type: String,
    default: ""
},

shippingDate: {
    type: Date,
    default: null
},

deliveredDate: {
    type: Date,
    default: null
},

adminNotes: {
    type: String,
    default: ""
}

}, {
    timestamps: true
});

module.exports = mongoose.model("Order", orderSchema);