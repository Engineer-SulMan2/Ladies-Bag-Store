const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, "public/uploads/receipts");

    },

    filename: (req, file, cb) => {

        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            path.extname(file.originalname);

        cb(null, uniqueName);

    }

});

const fileFilter = (req, file, cb) => {

    const allowed = /jpg|jpeg|png|pdf/;

    const ext = allowed.test(
        path.extname(file.originalname).toLowerCase()
    );

    if (ext) {

        cb(null, true);

    } else {

        cb(new Error("Only JPG, PNG and PDF files are allowed."));

    }

};

module.exports = multer({

    storage,

    fileFilter,

    limits: {

        fileSize: 5 * 1024 * 1024

    }

});