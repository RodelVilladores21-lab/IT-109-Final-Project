const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");
const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Route Imports
const authRoutes = require("./routes/auth");
const applicationRoutes = require("./routes/applications");
const auditLogRoutes = require("./routes/auditLogs");
const userRoutes = require("./routes/users");
const permitRoutes = require("./routes/permits");

// PAYMENT AND DOCUMENT ROUTES MUST BE HERE
const paymentRoutes = require("./routes/payments");
const documentRoutes = require("./routes/documents");
const inspectionRoutes = require("./routes/inspections");

// Route Definitions
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/users", userRoutes);
app.use("/api/permits", permitRoutes);

// PAYMENT AND DOCUMENT ROUTES MUST BE USED HERE
app.use("/api/payments", paymentRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/inspections", inspectionRoutes);

// Test API route
app.get("/", (req, res) => {
    res.json({ message: "Welcome to OBPIS API" });
});

// Test database connection through API
app.get("/api/health", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW() AS current_time");
        res.json({
            status: "success",
            message: "OBPIS API and PostgreSQL are working!",
            database_time: result.rows[0].current_time
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: "Database connection failed" });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`OBPIS API running at http://localhost:${PORT}`);
});