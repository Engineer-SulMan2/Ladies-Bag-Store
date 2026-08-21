const express = require("express");
const router = express.Router();

const Review = require("../models/Review");

/*
====================================
GET PRODUCT REVIEWS
====================================
*/

router.get("/api/reviews/:productId", async (req, res) => {

    try {

        const reviews = await Review.find({
            product: req.params.productId
        });

        res.json({
            success: true,
            total: reviews.length,
            reviews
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
ADD REVIEW
====================================
*/

router.post("/api/reviews", async (req, res) => {

    try {

        const review = await Review.create(req.body);

        res.status(201).json({
            success: true,
            message: "Review added successfully.",
            review
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});

module.exports = router;