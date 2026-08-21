const Product = require("../models/Product");

exports.home = async (req, res) => {

    try {

        const products = await Product.find();

        res.render("home", {
            products
        });

    } catch (error) {

        console.log(error);

        res.render("home", {
            products: []
        });

    }

};