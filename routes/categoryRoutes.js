const express = require("express");

const router = express.Router();

const category = require("../controllers/categoryController");

router.get("/categories",category.getCategories);
router.get("/collections", category.collectionsPage);
router.post("/categories",category.addCategory);

module.exports = router;