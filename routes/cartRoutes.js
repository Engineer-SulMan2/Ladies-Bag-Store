const express = require("express");

const router = express.Router();

const cartController = require("../controllers/cartController");

router.get("/cart",cartController.getCart);

router.get("/cart/add/:id",cartController.addToCart);

router.get("/cart/increase/:id",cartController.increase);

router.get("/cart/decrease/:id",cartController.decrease);

router.get("/cart/delete/:id",cartController.remove);

module.exports = router;