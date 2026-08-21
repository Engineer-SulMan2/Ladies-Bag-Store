const Cart = require("../models/Cart");
const transporter = require("../config/email");

// ======================================================
// Abandoned Cart Recovery
// ======================================================
// Finds cart items belonging to logged-in customers that have sat
// idle for more than ABANDONED_HOURS and haven't already had a
// reminder sent, groups them by customer, and emails each customer
// a summary of what they left behind — once per idle cart.
// ======================================================

const ABANDONED_HOURS = 2;

async function sendAbandonedCartReminders() {

    try {

        const cutoff = new Date(Date.now() - ABANDONED_HOURS * 60 * 60 * 1000);

        const idleItems = await Cart.find({

            user: { $ne: null },

            reminderSent: false,

            updatedAt: { $lte: cutoff }

        })
            .populate("product")
            .populate("user");

        if (idleItems.length === 0) {
            return;
        }

        // Group idle cart items by customer
        const byUser = {};

        idleItems.forEach(item => {

            if (!item.user || !item.user.email || !item.product) return;

            const userId = item.user._id.toString();

            if (!byUser[userId]) {

                byUser[userId] = {
                    user: item.user,
                    items: []
                };

            }

            byUser[userId].items.push(item);

        });

        const siteUrl = process.env.SITE_URL || "http://localhost:3000";

        for (const userId in byUser) {

            const { user, items } = byUser[userId];

            let total = 0;

            const rows = items.map(item => {

                const price = item.product.salePrice || item.product.price;

                total += price * item.quantity;

                return `
                    <tr>
                        <td style="padding:10px;border-bottom:1px solid #eee;">
                            <img src="${item.product.image}" width="60" style="border-radius:8px;display:block;">
                        </td>
                        <td style="padding:10px;border-bottom:1px solid #eee;">
                            ${item.product.name}<br>
                            <span style="color:#888;font-size:12px;">Qty: ${item.quantity}</span>
                        </td>
                        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;">
                            Rs ${price * item.quantity}
                        </td>
                    </tr>
                `;

            }).join("");

            transporter.sendMail({

                from: process.env.EMAIL_USER,

                to: user.email,

                subject: "You left something in your cart 🛍️",

                html: `
                    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;">

                        <h2 style="color:#b76e79;margin-bottom:6px;">LuxeBags</h2>

                        <p>Hi ${user.fullName || "there"},</p>

                        <p>You left ${items.length > 1 ? "some items" : "an item"} in your cart. They're still waiting for you!</p>

                        <table style="width:100%;border-collapse:collapse;margin:18px 0;">
                            ${rows}
                        </table>

                        <p style="font-weight:bold;font-size:16px;">Total: Rs ${total}</p>

                        <p>
                            <a href="${siteUrl}/cart"
                                style="display:inline-block;background:#111;color:#fff;
                                padding:13px 28px;border-radius:30px;text-decoration:none;
                                margin-top:10px;">
                                Complete Your Order
                            </a>
                        </p>

                        <p style="margin-top:25px;color:#777;font-size:13px;">
                            If you've already checked out, please ignore this email.
                        </p>

                    </div>
                `

            }).catch(err => {

                console.log("Abandoned cart email failed:", err.message);

            });

            // Mark every idle item for this customer as reminded so
            // we never send this same nudge twice.
            await Cart.updateMany(
                { _id: { $in: items.map(i => i._id) } },
                { reminderSent: true }
            );

        }

        console.log(`Abandoned cart reminders sent to ${Object.keys(byUser).length} customer(s).`);

    } catch (err) {

        console.log("Abandoned cart job error:", err.message);

    }

}

module.exports = sendAbandonedCartReminders;