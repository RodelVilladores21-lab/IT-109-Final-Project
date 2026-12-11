
require("dotenv").config();

const transporter = require("./config/mailer");

async function sendTestEmail() {
    try {
        const info = await transporter.sendMail({
            from: `"OBPIS Business Permit Office" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            subject: "OBPIS Gmail Connection Test",
            text: `
Hello!

This is a test email from the Online Business Permit Processing and Issuance System.

Your Gmail notification system is now working.

OBPIS - Business Permit Office
            `
        });

        console.log("Test email sent successfully!");
        console.log("Message ID:", info.messageId);

    } catch (error) {
        console.error("Email sending failed:", error.message);
    }
}

sendTestEmail();
