const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");

/*
====================================
GET CART
GET /api/cart
====================================
*/

router.get("/api/cart", async (req, res) => {

    try {

        const cart = await Cart.find().populate("product");

        res.json({

            success: true,

            total: cart.length,

            cart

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
ADD TO CART
POST /api/cart/:productId
====================================
*/

router.post("/api/cart/:productId", async (req, res) => {

    try {

        const product = await Product.findById(req.params.productId);

        if (!product) {

            return res.status(404).json({

                success: false,

                message: "Product not found."

            });

        }

        let item = await Cart.findOne({

            product: product._id

        });

        if (item) {

            item.quantity += 1;

            await item.save();

        } else {

            item = await Cart.create({

                product: product._id,

                quantity: 1

            });

        }

        res.status(201).json({

            success: true,

            message: "Product added to cart.",

            item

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
UPDATE CART QUANTITY
PUT /api/cart/:productId
====================================
*/

router.put("/api/cart/:productId", async (req, res) => {

    try {

        const quantity = Number(req.body.quantity);

        const item = await Cart.findOne({

            product: req.params.productId

        });

        if (!item) {

            return res.status(404).json({

                success: false,

                message: "Cart item not found."

            });

        }

        item.quantity = quantity;

        await item.save();

        res.json({

            success: true,

            message: "Cart updated.",

            item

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
REMOVE FROM CART
DELETE /api/cart/:productId
====================================
*/

router.delete("/api/cart/:productId", async (req, res) => {

    try {

        await Cart.findOneAndDelete({

            product: req.params.productId

        });

        res.json({

            success: true,

            message: "Product removed from cart."

        });

    } catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

});

module.exports = router;