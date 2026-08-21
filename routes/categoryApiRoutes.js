const express = require("express");
const router = express.Router();

const Category = require("../models/Category");

/*
====================================
GET ALL CATEGORIES
====================================
*/

router.get("/api/categories", async (req, res) => {

    try {

        const categories = await Category.find();

        res.json({
            success: true,
            total: categories.length,
            categories
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});

module.exports = router;