const express = require("express");
const router = express.Router();

const Product = require("../models/Product");

/*
====================================
GET ALL PRODUCTS
GET /api/products
====================================
*/

router.get("/api/products", async (req, res) => {

    try {

        const products = await Product.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: products.length,
            products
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
GET SINGLE PRODUCT
GET /api/products/:id
====================================
*/

router.get("/api/products/:id", async (req, res) => {

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {

            return res.status(404).json({
                success: false,
                message: "Product not found"
            });

        }

        res.status(200).json({
            success: true,
            product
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
SEARCH PRODUCTS
GET /api/products/search?keyword=Luxury
====================================
*/

router.get("/api/products/search", async (req, res) => {

    try {

        const keyword = req.query.keyword || "";

        const products = await Product.find({

            $or: [

                {
                    name: {
                        $regex: keyword,
                        $options: "i"
                    }
                },

                {
                    brand: {
                        $regex: keyword,
                        $options: "i"
                    }
                },

                {
                    category: {
                        $regex: keyword,
                        $options: "i"
                    }
                }

            ]

        });

        res.status(200).json({

            success: true,

            total: products.length,

            products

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
CREATE PRODUCT
POST /api/products
====================================
*/

router.post("/api/products", async (req, res) => {

    try {

        const product = await Product.create(req.body);

        res.status(201).json({

            success: true,

            message: "Product created successfully.",

            product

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
UPDATE PRODUCT
PUT /api/products/:id
====================================
*/

router.put("/api/products/:id", async (req, res) => {

    try {

        const product = await Product.findByIdAndUpdate(

            req.params.id,

            req.body,

            {

                new: true,

                runValidators: true

            }

        );

        if (!product) {

            return res.status(404).json({

                success: false,

                message: "Product not found"

            });

        }

        res.json({

            success: true,

            message: "Product updated successfully.",

            product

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
DELETE PRODUCT
DELETE /api/products/:id
====================================
*/

router.delete("/api/products/:id", async (req, res) => {

    try {

        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {

            return res.status(404).json({

                success: false,

                message: "Product not found"

            });

        }

        res.json({

            success: true,

            message: "Product deleted successfully."

        });

    } catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

});

module.exports = router;