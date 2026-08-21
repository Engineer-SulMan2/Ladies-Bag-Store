const smsClient = require("../config/sms");

// ======================================================
// Normalize Pakistani phone numbers to E.164 format
// e.g. "0300 1234567" / "0300-1234567" / "923001234567"
// all become "+923001234567"
// ======================================================

function normalizePhone(phone) {

    if (!phone) return null;

    let digits = phone.replace(/[^\d+]/g, "");

    if (digits.startsWith("+92")) {
        return digits;
    }

    if (digits.startsWith("92")) {
        return "+" + digits;
    }

    if (digits.startsWith("0")) {
        return "+92" + digits.slice(1);
    }

    // Fallback: assume it's already a local number missing the leading 0
    return "+92" + digits;

}

// ======================================================
// Send SMS
// ======================================================
// Fire-and-forget style — never throws, only logs on failure,
// so a failed SMS never breaks the checkout / admin flow.

exports.sendSMS = async (phone, message) => {

    try {

        const to = normalizePhone(phone);

        if (!to) {
            console.log("SMS skipped: no phone number provided.");
            return;
        }

        if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
            console.log("SMS skipped: Twilio credentials not configured.");
            return;
        }

        await smsClient.messages.create({

            body: message,

            from: process.env.TWILIO_PHONE_NUMBER,

            to

        });

    } catch (err) {

        console.log("SMS Error:", err.message);

    }

};