const express = require("express");
const router = express.Router();

const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

/*
====================================
GET WISHLIST
====================================
*/

router.get("/api/wishlist", async (req, res) => {

    try {

        const wishlist = await Wishlist.find().populate("product");

        res.json({

            success: true,

            total: wishlist.length,

            wishlist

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
ADD TO WISHLIST
====================================
*/

router.post("/api/wishlist/:productId", async (req, res) => {

    try {

        const product = await Product.findById(req.params.productId);

        if (!product) {

            return res.status(404).json({

                success: false,

                message: "Product not found."

            });

        }

        const exists = await Wishlist.findOne({

            product: product._id

        });

        if (exists) {

            return res.json({

                success: true,

                message: "Already in wishlist."

            });

        }

        const item = await Wishlist.create({

            product: product._id

        });

        res.status(201).json({

            success: true,

            message: "Added to wishlist.",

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
REMOVE WISHLIST ITEM
====================================
*/

router.delete("/api/wishlist/:productId", async (req, res) => {

    try {

        await Wishlist.findOneAndDelete({

            product: req.params.productId

        });

        res.json({

            success: true,

            message: "Wishlist item removed."

        });

    } catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

});

module.exports = router;