const Cart = require("../models/Cart");
const Product = require("../models/Product");

// ===============================
// Show Cart
// ===============================

exports.getCart = async (req, res) => {

    try {

        const cartItems = await Cart.find({

            user: req.user ? req.user._id : null

        }).populate("product");

        let total = 0;
        let cartCount = 0;

        cartItems.forEach(item => {

            total += item.product.salePrice * item.quantity;

            cartCount += item.quantity;

        });

        res.render("cart", {

            cartItems,

            total,

            cartCount

        });

    } catch (err) {

        console.log(err);

        res.status(500).send("Unable to load cart.");

    }

};

// ===============================
// Add To Cart
// ===============================

exports.addToCart = async (req, res) => {

    try {

        const productId = req.params.id;

        const userId = req.user ? req.user._id : null;

        const exist = await Cart.findOne({

            product: productId,

            user: userId

        });

        if (exist) {

            exist.quantity++;

            // Item is being interacted with again — clear any
            // abandoned-cart reminder flag so a future reminder
            // can go out for this fresh activity.
            exist.reminderSent = false;

            await exist.save();

        } else {

            await Cart.create({

                product: productId,

                quantity: 1,

                user: userId

            });

        }

        res.redirect("/cart");

    } catch (err) {

        console.log(err);

    }

};

// ===============================
// Increase Quantity
// ===============================

exports.increase = async (req, res) => {

    try {

        const item = await Cart.findOne({

            _id: req.params.id,

            user: req.user ? req.user._id : null

        });

        if (!item) {
            return res.redirect("/cart");
        }

        item.quantity++;

        item.reminderSent = false;

        await item.save();

        res.redirect("/cart");

    } catch (err) {

        console.log(err);

    }

};

// ===============================
// Decrease Quantity
// ===============================

exports.decrease = async (req, res) => {

    try {

        const item = await Cart.findOne({

            _id: req.params.id,

            user: req.user ? req.user._id : null

        });

        if (!item) {
            return res.redirect("/cart");
        }

        if (item.quantity > 1) {

            item.quantity--;

            await item.save();

        }

        res.redirect("/cart");

    } catch (err) {

        console.log(err);

    }

};

// ===============================
// Delete Item
// ===============================

exports.remove = async (req, res) => {

    try {

        await Cart.findOneAndDelete({

            _id: req.params.id,

            user: req.user ? req.user._id : null

        });

        res.redirect("/cart");

    } catch (err) {

        console.log(err);

    }

};