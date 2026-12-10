
const express = require("express");
const crypto = require("crypto");
const pool = require("../config/db");

const router = express.Router();

// GOOGLE FORMS SUBMISSION
router.post("/google-form", async (req, res) => {
    try {
        const secret = req.headers["x-obpis-secret"];
        const expectedSecret = process.env.OBPIS_FORM_SECRET;

        // Verify Google Forms integration secret
        if (!secret || !expectedSecret) {
            return res.status(401).json({
                message: "Unauthorized request."
            });
        }

        const provided = Buffer.from(secret);
        const expected = Buffer.from(expectedSecret);

        if (
            provided.length !== expected.length ||
            !crypto.timingSafeEqual(provided, expected)
        ) {
            return res.status(401).json({
                message: "Invalid integration secret."
            });
        }

        const {
            email,
            business_name,
            business_type,
            business_address
        } = req.body;

        // Validate required information
        if (
            !email ||
            !business_name ||
            !business_type ||
            !business_address
        ) {
            return res.status(400).json({
                message: "Please complete all required fields."
            });
        }

        // Find the existing OBPIS applicant
        const userResult = await pool.query(
            `SELECT user_id, role
             FROM users
             WHERE LOWER(email) = LOWER($1)
             LIMIT 1`,
            [email.trim()]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                message: "No registered OBPIS applicant found for this email."
            });
        }

        const user = userResult.rows[0];

        if (user.role !== "applicant") {
            return res.status(403).json({
                message: "Only applicant accounts can submit applications."
            });
        }

        // Save application to PostgreSQL
        const result = await pool.query(
            `INSERT INTO applications
                (applicant_id, business_name, business_type,
                 business_address, status)
             VALUES ($1, $2, $3, $4, 'Submitted')
             RETURNING *`,
            [
                user.user_id,
                business_name.trim(),
                business_type.trim(),
                business_address.trim()
            ]
        );

        res.status(201).json({
            message: "Business permit application submitted successfully!",
            application: result.rows[0]
        });

    } catch (error) {
        console.error("Google Forms application error:", error);

        res.status(500).json({
            message: "Unable to process application."
        });
    }
});

module.exports = router;
