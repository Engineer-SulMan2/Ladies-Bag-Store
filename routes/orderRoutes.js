const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");

const { isLoggedIn } = require("../middleware/auth");
const adminOnly = require("../middleware/admin");

// Customer Routes
router.get("/orders", isLoggedIn, orderController.myOrders);
router.get("/orders/:id", isLoggedIn, orderController.orderDetails);
router.get("/orders/cancel/:id", isLoggedIn, orderController.cancelOrder);

// Admin Routes
router.get("/admin/orders", isLoggedIn, adminOnly, orderController.adminOrders);
router.get("/admin/orders/search", isLoggedIn, adminOnly, orderController.searchOrders);
router.get("/admin/orders/status/:status", isLoggedIn, adminOnly, orderController.filterOrders);
router.get("/admin/orders/stats", isLoggedIn, adminOnly, orderController.orderStats);
router.get("/admin/orders/receipt/:id", isLoggedIn, adminOnly, orderController.viewReceipt);
router.post("/admin/orders/update/:id", isLoggedIn, adminOnly, orderController.updateStatus);
router.post("/admin/orders/payment/:id", isLoggedIn, adminOnly, orderController.updatePaymentStatus);
router.post("/admin/orders/tracking/:id", isLoggedIn, adminOnly, orderController.updateTracking);
router.get("/admin/orders/delete/:id", isLoggedIn, adminOnly, orderController.deleteOrder);

// IMPORTANT: This dynamic route must always be last.
router.get("/admin/orders/:id", isLoggedIn, adminOnly, orderController.adminOrderDetails);

module.exports = router;