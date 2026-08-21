const Wishlist = require("../models/Wishlist");

exports.getWishlist = async (req, res) => {

    const items = await Wishlist.find()
        .populate("product");

    res.render("wishlist", {
        items
    });

};

// Add Product
exports.addWishlist = async (req, res) => {

    const productId = req.params.id;

    const alreadyExist = await Wishlist.findOne({
        product: productId
    });

    if (!alreadyExist) {

        await Wishlist.create({
            product: productId
        });

    }

    res.redirect("/wishlist");

};

// Remove Product
exports.removeWishlist = async (req, res) => {

    await Wishlist.findByIdAndDelete(req.params.id);

    res.redirect("/wishlist");

};