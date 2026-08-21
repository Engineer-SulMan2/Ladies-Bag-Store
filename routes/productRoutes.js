const express = require("express");

const router = express.Router();

const productController = require("../controllers/productController");

// Shop Page
router.get("/shop", productController.shop);

// Product Details
router.get("/products/:id", productController.productDetails);

module.exports = router;