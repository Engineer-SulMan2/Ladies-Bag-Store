const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

/*
====================================
GET ALL ORDERS
====================================
*/

router.get("/api/orders", async (req, res) => {

    try {

        const orders = await Order.find()
            .populate("user")
            .populate("items.product");

        res.json({
            success: true,
            total: orders.length,
            orders
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});

/*
====================================
GET SINGLE ORDER
====================================
*/

router.get("/api/orders/:id", async (req, res) => {

    try {

        const order = await Order.findById(req.params.id)
            .populate("user")
            .populate("items.product");

        if (!order) {

            return res.status(404).json({
                success: false,
                message: "Order not found."
            });

        }

        res.json({
            success: true,
            order
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});

/*
====================================
UPDATE ORDER STATUS
====================================
*/

router.put("/api/orders/:id/status", async (req, res) => {

    try {

        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).json({
                success: false,
                message: "Order not found."
            });

        }

        order.status = req.body.status;

        await order.save();

        res.json({
            success: true,
            message: "Order status updated.",
            order
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});

module.exports = router;