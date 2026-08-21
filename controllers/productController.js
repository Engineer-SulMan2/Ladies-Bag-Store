const Product = require("../models/Product");
const Review = require("../models/Review");

// ======================================================
// SHOP PAGE
// ======================================================

exports.shop = async (req, res) => {

    try {

        const search = req.query.search || "";
        const category = req.query.category || "";
        const brand = req.query.brand || "";
        const sort = req.query.sort || "newest";

        const query = {};

        if (search) {

            query.$or = [

                {
                    name: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    brand: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    category: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                }

            ];

        }

        if (category) {

            query.category = {
                $regex: `^${category}$`,
                $options: "i"
            };

        }

        if (brand) {

            query.brand = brand;

        }

        let sortOption = { createdAt: -1 };

        if (sort === "price-asc") {
            sortOption = { price: 1 };
        } else if (sort === "price-desc") {
            sortOption = { price: -1 };
        } else if (sort === "name-asc") {
            sortOption = { name: 1 };
        }

        const products = await Product.find(query)

            .sort(sortOption);

        res.render("shop", {

            title: "Shop",

            products,

            search,

            category,

            brand,

            sort

        });

    }

    catch (err) {

        console.log(err);

        res.redirect("/");

    }

};

// ======================================================
// PRODUCT DETAILS
// ======================================================

exports.productDetails = async (req, res) => {

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {

            req.flash(

                "error",

                "Product not found."

            );

            return res.redirect("/shop");

        }

        // ======================================
        // Related Products
        // ======================================

        const relatedProducts = await Product.find({

            category: product.category,

            _id: {

                $ne: product._id

            }

        }).limit(4);

        // ======================================
        // Approved Reviews
        // ======================================

        const reviews = await Review.find({

            product: product._id,

            isApproved: true

        }).sort({

            createdAt: -1

        });

        // ======================================
        // Rating Summary
        // ======================================

        const totalReviews = reviews.length;

        let averageRating = 0;

        if (totalReviews > 0) {

            let totalRating = 0;

            reviews.forEach(review => {

                totalRating += review.rating;

            });

            averageRating = (

                totalRating / totalReviews

            ).toFixed(1);

        }

        // ======================================
        // Logged In User Review
        // ======================================

        let userReview = null;

        if (req.user) {

            userReview = await Review.findOne({

                product: product._id,

                user: req.user._id

            });

        }

                // ======================================
        // Render Product Details Page
        // ======================================

        res.render("productDetails", {

            title: product.name,

            product,

            relatedProducts,

            reviews,

            totalReviews,

            averageRating,

            userReview

        });

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to load product."

        );

        return res.redirect("/shop");

    }

};

// ======================================================
// SEARCH PRODUCTS
// ======================================================

exports.searchProducts = async (req, res) => {

    try {

        const keyword = req.query.search || "";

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

                },

                {

                    description: {

                        $regex: keyword,

                        $options: "i"

                    }

                }

            ]

        });

        res.render("shop", {

            title: "Search Results",

            products,

            search: keyword,

            category: "",

            brand: ""

        });

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Search failed."

        );

        res.redirect("/shop");

    }

};

// ======================================================
// CATEGORY PRODUCTS
// ======================================================

exports.categoryProducts = async (req, res) => {

    try {

        const category = req.params.category;

        const products = await Product.find({

            category: {
                $regex: `^${category}$`,
                $options: "i"
            }

        });

        res.render("shop", {

            title: category,

            products,

            search: "",

            category,

            brand: ""

        });

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to load category."

        );

        res.redirect("/shop");

    }

};

// ======================================================
// BRAND PRODUCTS
// ======================================================

exports.brandProducts = async (req, res) => {

    try {

        const brand = req.params.brand;

        const products = await Product.find({

            brand: brand

        });

        res.render("shop", {

            title: brand,

            products,

            search: "",

            category: "",

            brand

        });

    }

    catch (err) {

        console.log(err);

        req.flash(

            "error",

            "Unable to load brand."

        );

        res.redirect("/shop");

    }

};