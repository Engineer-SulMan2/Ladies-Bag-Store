const Order = require("../models/Order");
const { sendSMS } = require("../utils/sendSMS");
const transporter = require("../config/email");

// ======================================================
// Send Order Status Update Email (fire-and-forget)
// ======================================================

function sendStatusEmail(order, statusText, siteUrl) {

    if (!order.email) return;

    const orderLink = `${siteUrl}/orders/${order._id}`;

    transporter.sendMail({

        from: process.env.EMAIL_USER,

        to: order.email,

        subject: `Your LuxeBags Order is now "${statusText}"`,

        html: `
            <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;">

                <h2 style="color:#b76e79;margin-bottom:10px;">LuxeBags</h2>

                <p>Hi ${order.customerName},</p>

                <p>Your order <strong>#${order._id.toString().slice(-8)}</strong> status has been updated to:</p>

                <p style="display:inline-block;background:#b76e79;color:#fff;padding:10px 22px;
                    border-radius:30px;font-weight:bold;margin:12px 0;">
                    ${statusText}
                </p>

                <p>You can view your order details anytime here:</p>

                <p>
                    <a href="${orderLink}"
                        style="display:inline-block;background:#111;color:#fff;
                        padding:12px 24px;border-radius:30px;text-decoration:none;">
                        View My Order
                    </a>
                </p>

                <p style="margin-top:25px;color:#777;font-size:13px;">
                    Thank you for shopping with LuxeBags.
                </p>

            </div>
        `

    }).catch(err => {

        console.log("Order status email failed:", err.message);

    });

}

// ======================================================
// Customer - My Orders
// ======================================================

exports.myOrders = async (req, res) => {

    try {

        let query = {};

        // Logged in user orders
        if (req.user) {
            query.user = req.user._id;
        }

        const orders = await Order.find(query)
            .populate("items.product")
            .sort({ createdAt: -1 });

        res.render("orders", {
            title: "My Orders",
            orders
        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load orders.");

    }

};

// ======================================================
// Customer - Order Details
// ======================================================

exports.orderDetails = async (req, res) => {

    try {

        const order = await Order.findById(req.params.id)
            .populate("items.product");

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        // Security
        if (
            req.user &&
            order.user &&
            order.user.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {

            return res.status(403).send("Access Denied");

        }

        res.render("order-details", {

            title: "Order Details",

            order

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load order.");

    }

};

// ======================================================
// Customer - Cancel Order
// ======================================================

exports.cancelOrder = async (req, res) => {

    try {

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        if (order.orderStatus !== "Pending") {

            return res.send(
                "Only Pending orders can be cancelled."
            );

        }

        order.orderStatus = "Cancelled";

        await order.save();

        res.redirect("/orders");

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to cancel order.");

    }

};

// ======================================================
// Admin - All Orders
// ======================================================

exports.adminOrders = async (req, res) => {

    try {

        const orders = await Order.find()
            .populate("items.product")
            .sort({ createdAt: -1 });

        res.render("admin/orders", {

            title: "Manage Orders",

            orders

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load admin orders.");

    }

};

// ======================================================
// Admin - Order Details
// ======================================================

exports.adminOrderDetails = async (req, res) => {

    try {

        const order = await Order.findById(req.params.id)
            .populate("items.product");

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        res.render("admin/order-details", {

            title: "Order Details",

            order

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load order details.");

    }

};

// ======================================================
// Admin - Search Orders
// ======================================================

exports.searchOrders = async (req, res) => {

    try {

        const keyword = req.query.search || "";

        const orders = await Order.find({

            $or: [

                {
                    customerName: {
                        $regex: keyword,
                        $options: "i"
                    }
                },

                {
                    email: {
                        $regex: keyword,
                        $options: "i"
                    }
                },

                {
                    phone: {
                        $regex: keyword,
                        $options: "i"
                    }
                }

            ]

        })
        .populate("items.product")
        .sort({ createdAt: -1 });

        res.render("admin/orders", {

            title: "Search Orders",

            orders

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Search failed.");

    }

};

// ======================================================
// Admin - Filter Orders
// ======================================================

exports.filterOrders = async (req, res) => {

    try {

        const status = req.params.status;

        const orders = await Order.find({

            orderStatus: status

        })
        .populate("items.product")
        .sort({ createdAt: -1 });

        res.render("admin/orders", {

            title: status + " Orders",

            orders

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Filter failed.");

    }

};


// ======================================================
// Admin - Update Order Status
// ======================================================

exports.updateStatus = async (req, res) => {

    try {

        const { status } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        order.orderStatus = status;

        await order.save();

        const siteUrl = `${req.protocol}://${req.get("host")}`;

        sendStatusEmail(order, status, siteUrl);

        sendSMS(

            order.phone,

            `LuxeBags: Hi ${order.customerName}, your order (#${order._id.toString().slice(-8)}) status has been updated to "${status}".`

        );

        res.redirect("/admin/orders");

    } catch (err) {

        console.log(err);

        res.status(500).send("Status update failed.");

    }

};

// ======================================================
// Admin - Verify / Reject Payment
// ======================================================

exports.updatePaymentStatus = async (req, res) => {

    try {

        const { paymentStatus } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        order.paymentStatus = paymentStatus;

        if (paymentStatus === "Verified") {

            order.orderStatus = "Payment Verified";

        }

        if (paymentStatus === "Rejected") {

            order.orderStatus = "Pending";

        }

        await order.save();

        const siteUrl = `${req.protocol}://${req.get("host")}`;

        sendStatusEmail(order, order.orderStatus, siteUrl);

        res.redirect("/admin/orders");

    } catch (err) {

        console.log(err);

        res.status(500).send("Payment update failed.");

    }

};

// ======================================================
// Admin - Update Tracking
// ======================================================

exports.updateTracking = async (req, res) => {

    try {

        const {

            trackingNumber,
            courierCompany,
            adminNotes,
            shippingDate,
            deliveredDate

        } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        order.trackingNumber = trackingNumber || "";

        order.courierCompany = courierCompany || "";

        order.adminNotes = adminNotes || "";

        if (shippingDate) {

            order.shippingDate = shippingDate;

        }

        if (deliveredDate) {

            order.deliveredDate = deliveredDate;

            order.orderStatus = "Delivered";

        }

        await order.save();

        res.redirect("/admin/orders");

    } catch (err) {

        console.log(err);

        res.status(500).send("Tracking update failed.");

    }

};

// ======================================================
// Admin - View Payment Receipt
// ======================================================

exports.viewReceipt = async (req, res) => {

    try {

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        let receipt = "";

        if (order.bankReceipt) {

            receipt = order.bankReceipt;

        } else if (order.jazzReceipt) {

            receipt = order.jazzReceipt;

        } else if (order.easyReceipt) {

            receipt = order.easyReceipt;

        }

        res.render("admin/view-receipt", {

            title: "Payment Receipt",

            order,

            receipt

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load receipt.");

    }

};

// ======================================================
// Admin - Delete Order
// ======================================================

exports.deleteOrder = async (req, res) => {

    try {

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).send("Order not found.");

        }

        await Order.findByIdAndDelete(req.params.id);

        res.redirect("/admin/orders");

    } catch (err) {

        console.log(err);

        res.status(500).send("Delete failed.");

    }

};

// ======================================================
// Admin - Order Statistics
// ======================================================

exports.orderStats = async (req, res) => {

    try {

        const totalOrders = await Order.countDocuments();

        const pendingOrders = await Order.countDocuments({
            orderStatus: "Pending"
        });

        const deliveredOrders = await Order.countDocuments({
            orderStatus: "Delivered"
        });

        const cancelledOrders = await Order.countDocuments({
            orderStatus: "Cancelled"
        });

        const totalRevenue = await Order.aggregate([
            {
                $match: {
                    orderStatus: "Delivered"
                }
            },
            {
                $group: {
                    _id: null,
                    revenue: {
                        $sum: "$totalAmount"
                    }
                }
            }
        ]);

        res.render("admin/order-stats", {

            title: "Order Statistics",

            totalOrders,

            pendingOrders,

            deliveredOrders,

            cancelledOrders,

            revenue:
                totalRevenue.length > 0
                    ? totalRevenue[0].revenue
                    : 0

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load statistics.");

    }

};