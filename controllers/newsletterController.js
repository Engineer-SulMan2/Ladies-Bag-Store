const Newsletter = require("../models/Newsletter");
const transporter = require("../config/email");

// ======================================================
// Subscribe To Newsletter
// ======================================================

exports.subscribe = async (req, res) => {

    const backUrl = req.get("Referer") || "/";

    try {

        const { email } = req.body;

        if (!email) {

            req.flash("error", "Please enter a valid email address.");

            return res.redirect(backUrl);

        }

        const existing = await Newsletter.findOne({ email: email.toLowerCase() });

        if (existing) {

            req.flash("error", "You are already subscribed to our newsletter.");

            return res.redirect(backUrl);

        }

        await Newsletter.create({ email });

        // Send confirmation email in the background.
        // NOT awaited on purpose - so the page doesn't hang/keep loading
        // if the SMTP connection is slow or blocked.
        transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: email,

            subject: "Welcome To LuxeBags Newsletter",

            html: `
                <h2>Thank You For Subscribing!</h2>
                <p>You will now receive updates about new arrivals, offers, and exclusive deals from LuxeBags.</p>
            `

        }).catch(mailErr => {

            console.log("Newsletter email failed:", mailErr.message);

        });

        req.flash("success", "Thank you for subscribing to our newsletter!");

        res.redirect(backUrl);

    } catch (err) {

        console.log(err);

        req.flash("error", "Something went wrong. Please try again.");

        res.redirect(backUrl);

    }

};