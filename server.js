
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

const authRoutes = require("./routes/auth");
const applicationRoutes = require("./routes/applications");

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);

// Test API route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to OBPIS API"
    });
});

// Test database connection through API
app.get("/api/health", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.json({
            status: "success",
            message: "OBPIS API and PostgreSQL are working!",
            database_time: result.rows[0].current_time
        });

    } catch (error) {
        res.status(500).json({
            status: "error",
            message: "Database connection failed"
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`OBPIS API running at http://localhost:${PORT}`);
});