const express = require("express");

const router = express.Router();

const wish = require("../controllers/wishlistController");

router.get("/wishlist",wish.getWishlist);

router.get("/wishlist/add/:id",wish.addWishlist);

router.get("/wishlist/delete/:id",wish.removeWishlist);

module.exports = router;