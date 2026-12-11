
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const pool = require("../config/db");

const router = express.Router();

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);

// CREATE JWT TOKEN
function createToken(user) {
    return jwt.sign(
        {
            user_id: user.user_id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
}

// FORMAT USER RESPONSE
function formatUser(user) {
    return {
        user_id: user.user_id,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role
    };
}

// NORMAL LOGIN
router.post("/login", async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                message: "Please enter your username/email and password."
            });
        }

        const result = await pool.query(
            `SELECT user_id, full_name, username, email,
                    password_hash, role
             FROM users
             WHERE LOWER(email) = LOWER($1)
                OR LOWER(username) = LOWER($1)
             LIMIT 1`,
            [identifier.trim()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Account not found."
            });
        }

        const user = result.rows[0];

        if (!user.password_hash) {
            return res.status(401).json({
                message: "Please sign in using Google."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Incorrect password."
            });
        }

        const token = createToken(user);

        res.json({
            message: "Login successful!",
            token,
            user: formatUser(user)
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Server error. Please try again."
        });
    }
});

// GOOGLE LOGIN
router.post("/google", async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                message: "Google credential is required."
            });
        }

        // Verify Google credential
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.email_verified) {
            return res.status(401).json({
                message: "Google email is not verified."
            });
        }

        const googleId = payload.sub;
        const email = payload.email.toLowerCase();
        const fullName = payload.name || "Google User";

        // Check existing Google account
        let result = await pool.query(
            `SELECT user_id, full_name, username, email, role,
                    google_id
             FROM users
             WHERE google_id = $1`,
            [googleId]
        );

        let user;

        if (result.rows.length > 0) {
            user = result.rows[0];

        } else {
            // Check whether the email already exists
            result = await pool.query(
                `SELECT user_id, full_name, username, email,
                        role, google_id
                 FROM users
                 WHERE LOWER(email) = LOWER($1)`,
                [email]
            );

            if (result.rows.length > 0) {
                user = result.rows[0];

                // Do not link an email already linked to another Google ID
                if (user.google_id && user.google_id !== googleId) {
                    return res.status(409).json({
                        message: "This email is linked to another Google account."
                    });
                }

                // Link verified Google account
                if (!user.google_id) {
                    const linked = await pool.query(
                        `UPDATE users
                         SET google_id = $1
                         WHERE user_id = $2
                         AND google_id IS NULL
                         RETURNING user_id, full_name, username,
                                   email, role`,
                        [googleId, user.user_id]
                    );

                    if (linked.rows.length === 0) {
                        return res.status(409).json({
                            message: "Unable to link Google account."
                        });
                    }

                    user = linked.rows[0];
                }

            } else {
                // Generate a unique username
                const baseUsername = email
                    .split("@")[0]
                    .toLowerCase()
                    .replace(/[^a-z0-9_]/g, "")
                    .slice(0, 40) || "googleuser";

                let username;
                let usernameExists = true;

                while (usernameExists) {
                    username = baseUsername + "_" +
                        crypto.randomBytes(4).toString("hex");

                    const check = await pool.query(
                        "SELECT user_id FROM users WHERE username = $1",
                        [username]
                    );

                    usernameExists = check.rows.length > 0;
                }

                // Create new Google user
                const newUser = await pool.query(
                    `INSERT INTO users
                        (full_name, username, email,
                         password_hash, google_id, role)
                     VALUES ($1, $2, $3, NULL, $4, 'applicant')
                     RETURNING user_id, full_name, username,
                               email, role`,
                    [fullName, username, email, googleId]
                );

                user = newUser.rows[0];
            }
        }

        // Create JWT token
        const token = createToken(user);

        res.json({
            message: "Google login successful!",
            token,
            user: formatUser(user)
        });

    } catch (error) {
        console.error("Google login error:", error);

        res.status(401).json({
            message: "Google authentication failed."
        });
    }
});

module.exports = router;
