const express = require("express");
const upload = require("../middleware/upload");
const router = express.Router();

const admin = require("../controllers/adminController");

const { isLoggedIn, isAdmin } = require("../middleware/auth");

router.get("/admin", isLoggedIn, isAdmin, admin.dashboard);

router.get("/admin/products", isLoggedIn, isAdmin, admin.products);

router.get("/admin/add-product", isLoggedIn, isAdmin, admin.addPage);
router.post(
    "/admin/add-product",
    isLoggedIn,
    isAdmin,
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "gallery", maxCount: 5 }
    ]),
    admin.addProduct
);


router.get("/admin/edit-product/:id", isLoggedIn, isAdmin, admin.editPage);

router.post(
    "/admin/edit-product/:id",
    isLoggedIn,
    isAdmin,
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "gallery", maxCount: 5 }
    ]),
    admin.updateProduct
);

router.get("/admin/delete-product/:id", isLoggedIn, isAdmin, admin.deleteProduct);

module.exports = router;