const transporter = require("../config/email");

// ======================================================
// Send Contact Message
// ======================================================

exports.sendMessage = async (req, res) => {

    const backUrl = req.get("Referer") || "/contact";

    try {

        const { name, email, subject, message } = req.body;

        if (!name || !email || !message) {

            req.flash("error", "Please fill in all required fields.");

            return res.redirect(backUrl);

        }

        // Send in the background - don't make the customer wait on SMTP
        transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: process.env.EMAIL_USER,

            replyTo: email,

            subject: `New Contact Message: ${subject || "General Inquiry"}`,

            html: `
                <h2>New Message From LuxeBags Contact Form</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Subject:</strong> ${subject || "N/A"}</p>
                <p><strong>Message:</strong></p>
                <p>${message}</p>
            `

        }).catch(mailErr => {

            console.log("Contact form email failed:", mailErr.message);

        });

        req.flash("success", "Your message has been sent! We'll get back to you soon.");

        res.redirect(backUrl);

    } catch (err) {

        console.log(err);

        req.flash("error", "Something went wrong. Please try again.");

        res.redirect(backUrl);

    }

};