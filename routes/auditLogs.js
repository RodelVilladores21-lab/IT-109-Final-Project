const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET ALL AUDIT LOGS
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.log_id, l.action, l.description, l.created_at,
              u.full_name AS performed_by
       FROM audit_logs l
       LEFT JOIN users u ON u.user_id = l.user_id
       ORDER BY l.created_at DESC
       LIMIT 100`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Audit logs error:", error);
    res.status(500).json({ message: "Unable to load audit logs." });
  }
});

module.exports = router;