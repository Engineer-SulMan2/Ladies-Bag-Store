const express = require("express");
const router = express.Router();
const upload = require("../config/multer");
const checkoutController = require("../controllers/checkoutController");
const Order = require("../models/Order");

// Checkout
router.get("/checkout", checkoutController.checkoutPage);
router.post(
    "/checkout",
    upload.fields([
        { name: "receipt", maxCount: 1 },
        { name: "jazzReceipt", maxCount: 1 },
        { name: "easyReceipt", maxCount: 1 }
    ]),
    checkoutController.placeOrder
);
// Dynamic Order Success Page
router.get("/order-success/:id", async (req, res) => {

    try {

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.send("Order not found.");

        }

        res.render("order-success", {
            order
        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Server Error");

    }

});

module.exports = router;