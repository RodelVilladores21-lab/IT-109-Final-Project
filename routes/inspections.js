const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { logActivity } = require("../utils/audit");

const router = express.Router();

// GET ALL INSPECTIONS
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.inspection_id, i.inspection_type, i.inspection_date, i.result, i.findings,
              a.application_id, a.business_name, u.full_name AS applicant_name
       FROM inspections i
       JOIN applications a ON i.application_id = a.application_id
       JOIN users u ON a.applicant_id = u.user_id
       ORDER BY i.created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Unable to load inspections." });
  }
});

// GET APPLICATIONS READY FOR INSPECTION (Submitted or Under Review)
router.get("/ready", requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT application_id, business_name 
       FROM applications 
       WHERE status IN ('Submitted', 'Under Review')`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Unable to load ready applications." });
  }
});

// SCHEDULE / RECORD AN INSPECTION
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const { application_id, inspection_type, inspection_date, result, findings } = req.body;

  if (!application_id || !inspection_type || !inspection_date || !result) {
    return res.status(400).json({ message: "Please fill in all required fields." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const insertResult = await client.query(
      `INSERT INTO inspections (application_id, inspection_type, inspection_date, result, findings)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [application_id, inspection_type, inspection_date, result, findings]
    );

    // If passed, automatically set application to 'Under Review' (ready for admin to approve)
    if (result === "Passed") {
      await client.query(
        `UPDATE applications SET status = 'Under Review', updated_at = CURRENT_TIMESTAMP WHERE application_id = $1`,
        [application_id]
      );
    }

    await logActivity({
      userId: req.user.user_id,
      action: "INSPECTION_RECORDED",
      description: `Recorded ${inspection_type} inspection for App #${application_id}. Result: ${result}`
    }, client);

    await client.query("COMMIT");
    res.status(201).json({ message: "Inspection recorded successfully!", inspection: insertResult.rows[0] });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Inspection error:", error);
    res.status(500).json({ message: "Unable to record inspection." });
  } finally {
    client.release();
  }
});

module.exports = router;