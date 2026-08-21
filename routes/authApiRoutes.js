const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

/*
====================================
REGISTER
POST /api/auth/register
====================================
*/

router.post("/api/auth/register", async (req, res) => {

    try {

        const { fullName, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {

            return res.status(400).json({
                success: false,
                message: "Email already exists."
            });

        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({

            fullName,
            email,
            password: hashedPassword,
            role: "customer"

        });

        res.status(201).json({

            success: true,
            message: "Registration successful.",
            user

        });

    } catch (err) {

        res.status(500).json({

            success: false,
            message: err.message

        });

    }

});

/*
====================================
LOGIN
POST /api/auth/login
====================================
*/

router.post("/api/auth/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(401).json({

                success: false,
                message: "Invalid email or password."

            });

        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {

            return res.status(401).json({

                success: false,
                message: "Invalid email or password."

            });

        }

        const token = jwt.sign(

            {

                id: user._id,
                role: user.role

            },

            process.env.JWT_SECRET || "luxebagssecret",

            {

                expiresIn: "7d"

            }

        );

        res.json({

            success: true,
            message: "Login successful.",
            token,
            user

        });

    } catch (err) {

        res.status(500).json({

            success: false,
            message: err.message

        });

    }

});

/*
====================================
GET PROFILE
GET /api/auth/profile
====================================
*/

router.get("/api/auth/profile", async (req, res) => {

    try {

        const auth = req.headers.authorization;

        if (!auth) {

            return res.status(401).json({

                success: false,
                message: "No token provided."

            });

        }

        const token = auth.split(" ")[1];

        const decoded = jwt.verify(

            token,

            process.env.JWT_SECRET || "luxebagssecret"

        );

        const user = await User.findById(decoded.id).select("-password");

        res.json({

            success: true,
            user

        });

    } catch (err) {

        res.status(401).json({

            success: false,
            message: "Invalid token."

        });

    }

});

module.exports = router;