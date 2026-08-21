const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");
const Review = require("../models/Review");
const fs = require("fs");
const path = require("path");

// Dashboard
exports.dashboard = async (req, res) => {

    const totalProducts = await Product.countDocuments();

    const totalOrders = await Order.countDocuments();

    const pendingOrders = await Order.countDocuments({ orderStatus: "Pending" });

    const totalCustomers = await User.countDocuments({ role: { $ne: "admin" } });

    const pendingReviews = await Review.countDocuments({ isApproved: false });

    const revenueResult = await Order.aggregate([

        { $match: { orderStatus: "Delivered" } },

        { $group: { _id: null, revenue: { $sum: "$totalAmount" } } }

    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].revenue : 0;

    // ---------------------------------------------
    // Low Stock Alert
    // ---------------------------------------------

    const LOW_STOCK_THRESHOLD = 5;

    const lowStockProducts = await Product.find({

        stock: { $gt: 0, $lte: LOW_STOCK_THRESHOLD }

    }).sort({ stock: 1 });

    const outOfStockCount = await Product.countDocuments({ stock: { $lte: 0 } });

    // ---------------------------------------------
    // Sales Chart (last 7 days)
    // ---------------------------------------------

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const salesByDay = await Order.aggregate([

        { $match: { createdAt: { $gte: sevenDaysAgo } } },

        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                revenue: { $sum: "$totalAmount" },
                orders: { $sum: 1 }
            }
        },

        { $sort: { _id: 1 } }

    ]);

    // Build a full 7-day array (filling in days with no orders as 0)
    const chartLabels = [];
    const chartRevenue = [];
    const chartOrders = [];

    for (let i = 6; i >= 0; i--) {

        const d = new Date();
        d.setDate(d.getDate() - i);

        const key = d.toISOString().split("T")[0];

        const match = salesByDay.find(day => day._id === key);

        chartLabels.push(d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" }));
        chartRevenue.push(match ? match.revenue : 0);
        chartOrders.push(match ? match.orders : 0);

    }

    res.render("admin/dashboard", {
        totalProducts,
        totalOrders,
        pendingOrders,
        totalCustomers,
        pendingReviews,
        totalRevenue,
        lowStockProducts,
        outOfStockCount,
        chartLabels,
        chartRevenue,
        chartOrders
    });

};

// All Products
exports.products = async (req, res) => {

    const products = await Product.find();

    res.render("admin/products", {
        products
    });

};

// Add Product Page
exports.addPage = (req, res) => {

    res.render("admin/addProduct");

};

// Save Product
// Save Product
exports.addProduct = async (req, res) => {

    try {

        const image = req.files && req.files.image
            ? "/uploads/products/" + req.files.image[0].filename
            : "";

        const images = req.files && req.files.gallery
            ? req.files.gallery.map(file => "/uploads/products/" + file.filename)
            : [];

        await Product.create({

            name: req.body.name,
            brand: req.body.brand,
            category: req.body.category,
            collection: req.body.collection || null,

            shortDescription: req.body.shortDescription,

            description: req.body.description,

            price: req.body.price,

            onSale: req.body.onSale === "on",
            discountPercent: req.body.onSale === "on" ? (req.body.discountPercent || 0) : 0,

            image,
            images,

            stock: req.body.stock

        });

        res.redirect("/admin/products?added=true");

    } catch (err) {

        console.log(err);

        res.redirect("/admin/products?error=true");

    }

};

// Edit Page
exports.editPage = async (req, res) => {

    const product = await Product.findById(req.params.id);

    res.render("admin/editProduct", {
        product
    });

};

// Update Product
exports.updateProduct = async (req, res) => {

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.redirect("/admin/products");
        }

        let image = product.image;

        if (req.files && req.files.image) {

            // Delete old image
            if (product.image) {

                const oldImage = path.join(
                    __dirname,
                    "../public",
                    product.image
                );

                if (fs.existsSync(oldImage)) {
                    fs.unlinkSync(oldImage);
                }

            }

            image = "/uploads/products/" + req.files.image[0].filename;

        }

        // ---------------------------------------------
        // Gallery images: remove any checked for deletion,
        // then append any newly uploaded ones.
        // ---------------------------------------------

        let images = product.images || [];

        let removeGallery = req.body.removeGallery || [];

        if (!Array.isArray(removeGallery)) {
            removeGallery = [removeGallery];
        }

        if (removeGallery.length > 0) {

            removeGallery.forEach(imgPath => {

                const fullPath = path.join(__dirname, "../public", imgPath);

                if (fs.existsSync(fullPath)) {
                    fs.unlinkSync(fullPath);
                }

            });

            images = images.filter(img => !removeGallery.includes(img));

        }

        if (req.files && req.files.gallery) {

            const newGalleryImages = req.files.gallery.map(
                file => "/uploads/products/" + file.filename
            );

            images = images.concat(newGalleryImages);

        }

        await Product.findByIdAndUpdate(req.params.id, {

            name: req.body.name,
            brand: req.body.brand,
            category: req.body.category,
            collection: req.body.collection || null,
            price: req.body.price,
            onSale: req.body.onSale === "on",
            discountPercent: req.body.onSale === "on" ? (req.body.discountPercent || 0) : 0,
            stock: req.body.stock,
            description: req.body.description,
            image,
            images

        });

        res.redirect("/admin/products?updated=true");

    } catch (err) {

        console.log(err);
        res.redirect("/admin/products");

    }

};

// Delete Product
exports.deleteProduct = async (req, res) => {

    try {

        const product = await Product.findById(req.params.id);

        if (product && product.image) {

            const imagePath = path.join(
                __dirname,
                "../public",
                product.image
            );

            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }

        }

        await Product.findByIdAndDelete(req.params.id);

        res.redirect("/admin/products");

    } catch (err) {

        console.log(err);
        res.redirect("/admin/products");

    }

};