const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");
const transporter = require("../config/email");
const { sendSMS } = require("../utils/sendSMS");

// ===========================================
// Delivery Charges
// ===========================================
// Free delivery (either option) when the customer buys more than
// 1 item. Otherwise Standard is Rs 250 and Express is Rs 500.

const DELIVERY_RATES = {
    standard: 250,
    express: 500
};

function calculateDeliveryCharge(deliveryType, subtotal, totalQuantity) {

    if (subtotal === 0) {
        return 0;
    }

    if (totalQuantity > 1) {
        return 0;
    }

    return DELIVERY_RATES[deliveryType] || DELIVERY_RATES.standard;

}


// ===========================================
// Checkout Page
// ===========================================

exports.checkoutPage = async (req, res) => {

    try {

        const cartItems = await Cart.find({

            user: req.user ? req.user._id : null

        }).populate("product");

        let subtotal = 0;

        let totalQuantity = 0;

        cartItems.forEach(item => {

            subtotal += item.product.salePrice * item.quantity;

            totalQuantity += item.quantity;

        });

        // Free delivery when the customer buys more than 1 item.
        // Defaults to "standard" until the customer picks an option
        // on the form (the JS on the page updates this live).
        const deliveryCharge =
            calculateDeliveryCharge("standard", subtotal, totalQuantity);

        const total = subtotal + deliveryCharge;

        res.render("checkout", {

            cartItems,

            subtotal,

            deliveryCharge,

            total,

            totalQuantity

        });

    }

    catch (err) {

        console.log(err);

        res.status(500).send("Checkout page error.");

    }

};


// ===========================================
// Place Order
// ===========================================

exports.placeOrder = async (req, res) => {

    try {

        const {

            fullName,
            email,
            phone,
            altPhone,

            country,
            province,
            city,
            zip,
            address,
            landmark,

            paymentMethod,
            delivery,
            notes,

            transactionId,
            paymentDate,
            amountPaid,

            jazzTransaction,
            jazzAmount,

            easyTransaction,
            easyAmount,

            couponId

        } = req.body;


        // ===========================================
        // Uploaded Receipts
        // ===========================================

        let bankReceipt = "";
        let jazzReceipt = "";
        let easyReceipt = "";

        if (req.files) {

            if (req.files.receipt) {

                bankReceipt =
                    "/uploads/receipts/" +
                    req.files.receipt[0].filename;

            }

            if (req.files.jazzReceipt) {

                jazzReceipt =
                    "/uploads/receipts/" +
                    req.files.jazzReceipt[0].filename;

            }

            if (req.files.easyReceipt) {

                easyReceipt =
                    "/uploads/receipts/" +
                    req.files.easyReceipt[0].filename;

            }

        }


        // ===========================================
        // Cart
        // ===========================================

        const cartItems =
            await Cart.find({

                user: req.user ? req.user._id : null

            }).populate("product");


        if (cartItems.length === 0) {

            return res.send("Cart is empty.");

        }


        // ===========================================
        // Payment Validation
        // ===========================================

        if (

            paymentMethod === "Bank Transfer" &&

            (

                !transactionId ||

                !amountPaid ||

                !bankReceipt

            )

        ) {

            return res.send(

                "Please complete Bank Transfer details and upload receipt."

            );

        }


        if (

            paymentMethod === "JazzCash" &&

            (

                !jazzTransaction ||

                !jazzAmount ||

                !jazzReceipt

            )

        ) {

            return res.send(

                "Please complete JazzCash payment and upload screenshot."

            );

        }


        if (

            paymentMethod === "EasyPaisa" &&

            (

                !easyTransaction ||

                !easyAmount ||

                !easyReceipt

            )

        ) {

            return res.send(

                "Please complete EasyPaisa payment and upload screenshot."

            );

        }

                // ===========================================
        // Calculate Cart
        // ===========================================

        let subtotal = 0;

        let totalQuantity = 0;

        const orderItems = [];

        cartItems.forEach(item => {

            subtotal += item.product.salePrice * item.quantity;

            totalQuantity += item.quantity;

            orderItems.push({

                product: item.product._id,

                quantity: item.quantity,

                price: item.product.salePrice

            });

        });

        // Free delivery when the customer buys more than 1 item.
        // Otherwise, charge based on the delivery option they picked.
        const deliveryCharge =
            calculateDeliveryCharge(delivery, subtotal, totalQuantity);


        // ===========================================
        // Coupon
        // ===========================================

        let appliedCoupon = null;

        let discount = 0;

        let couponCode = "";


        if (couponId) {

            appliedCoupon = await Coupon.findById(couponId);

            if (!appliedCoupon) {

                return res.send("Invalid coupon.");

            }

            if (!appliedCoupon.isActive) {

                return res.send("Coupon is inactive.");

            }

            if (
                appliedCoupon.expiryDate &&
                new Date() > appliedCoupon.expiryDate
            ) {

                return res.send("Coupon has expired.");

            }

            if (
                appliedCoupon.minimumOrderAmount &&
                subtotal < appliedCoupon.minimumOrderAmount
            ) {

                return res.send(
                    `Minimum order amount is Rs ${appliedCoupon.minimumOrderAmount}.`
                );

            }

            if (
                appliedCoupon.usageLimit &&
                appliedCoupon.usedCount >= appliedCoupon.usageLimit
            ) {

                return res.send(
                    "Coupon usage limit reached."
                );

            }

            if (
                req.user &&
                appliedCoupon.usersUsed &&
                appliedCoupon.usersUsed.some(
                    userId =>
                        userId.toString() ===
                        req.user._id.toString()
                )
            ) {

                return res.send(
                    "You have already used this coupon."
                );

            }

            couponCode = appliedCoupon.code;

            if (
                appliedCoupon.discountType === "percentage"
            ) {

                discount =
                    subtotal *
                    appliedCoupon.discountValue /
                    100;

                if (
                    appliedCoupon.maximumDiscount &&
                    discount >
                    appliedCoupon.maximumDiscount
                ) {

                    discount =
                        appliedCoupon.maximumDiscount;

                }

            }

            else {

                discount =
                    appliedCoupon.discountValue;

            }

            if (discount > subtotal) {

                discount = subtotal;

            }

        }


        // ===========================================
        // Final Total
        // ===========================================

        const totalAmount =
            subtotal +
            deliveryCharge -
            discount;

                    // ===========================================
        // Create Order
        // ===========================================

        const order = await Order.create({

            user: req.user ? req.user._id : null,

            customerName: fullName,
            email,
            phone,
            altPhone,

            country,
            province,
            city,
            zip,
            address,
            landmark,

            paymentMethod,
            delivery,
            notes,

            transactionId,
            paymentDate,
            amountPaid,

            jazzTransaction,
            jazzAmount,

            easyTransaction,
            easyAmount,

            bankReceipt,
            jazzReceipt,
            easyReceipt,

            paymentStatus:
                paymentMethod === "Cash On Delivery"
                    ? "Cash on Delivery"
                    : "Pending Verification",

            items: orderItems,

            subtotal,

            deliveryCharge,

            coupon: appliedCoupon
                ? appliedCoupon._id
                : null,

            couponCode,

            discount,

            totalAmount,

            orderStatus: "Pending"

        });


        // ===========================================
        // Update Coupon Usage
        // ===========================================

        if (appliedCoupon) {

            appliedCoupon.usedCount += 1;

            if (req.user) {

                const alreadyUsed =
                    appliedCoupon.usersUsed.some(

                        userId =>
                            userId.toString() ===
                            req.user._id.toString()

                    );

                if (!alreadyUsed) {

                    appliedCoupon.usersUsed.push(
                        req.user._id
                    );

                }

            }

            await appliedCoupon.save();

        }


        // ===========================================
        // Send Confirmation Email
        // ===========================================

        try {

            await transporter.sendMail({

                from: process.env.EMAIL_USER,

                to: email,

                subject: `Order Confirmation - ${order._id}`,

                html: `

                    <h2>Thank you for your order!</h2>

                    <p>Hello <b>${fullName}</b>,</p>

                    <p>Your order has been placed successfully.</p>

                    <hr>

                    <p><strong>Order ID:</strong> ${order._id}</p>

                    <p><strong>Subtotal:</strong> Rs ${subtotal}</p>

                    <p><strong>Delivery:</strong> Rs ${deliveryCharge}</p>

                    <p><strong>Discount:</strong> Rs ${discount}</p>

                    ${
                        couponCode
                        ? `<p><strong>Coupon:</strong> ${couponCode}</p>`
                        : ""
                    }

                    <p><strong>Total Amount:</strong> Rs ${totalAmount}</p>

                    <p><strong>Payment Method:</strong> ${paymentMethod}</p>

                    <p><strong>Order Status:</strong> Pending</p>

                    <hr>

                    <p>
                        Thank you for shopping with
                        <b>LuxeBags</b>.
                    </p>

                `

            });

        }

        catch (mailError) {

            console.log("Email Error:", mailError);

        }


        // ===========================================
        // Send Confirmation SMS
        // ===========================================

        sendSMS(

            phone,

            `LuxeBags: Thank you ${fullName}! Your order (#${order._id.toString().slice(-8)}) of Rs ${totalAmount} has been placed and is now Pending.`

        );


        // ===========================================
        // Empty Cart
        // ===========================================

        await Cart.deleteMany({

            user: req.user ? req.user._id : null

        });


        // ===========================================
        // Redirect
        // ===========================================

        req.session.orderSuccess = true;

        return res.redirect(
            `/order-success/${order._id}`
        );

    }

    catch (err) {

        console.log(err);

        return res.status(500).send({

            success: false,

            message: "Order Failed",

            error: err.message

        });

    }

};