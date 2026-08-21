const twilio = require("twilio");

// ======================================================
// Twilio Client
// ======================================================
// Requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and
// TWILIO_PHONE_NUMBER to be set in your .env file.

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

module.exports = client;