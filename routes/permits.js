const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { logActivity } = require("../utils/audit");

const router = express.Router();

// 1. GET ALL PERMITS
// 2. GET APPROVED APPLICATIONS (Ready to be issued a permit)
// 1. GET ALL PERMITS
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.permit_id, p.permit_number, p.issue_date, p.expiry_date, p.status,
              a.business_name, a.application_id,
              u.full_name AS applicant_name
       FROM permits p
       JOIN applications a ON p.application_id = a.application_id
       JOIN users u ON a.applicant_id = u.user_id
       ORDER BY p.permit_id DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Fetch permits error:", error);
    res.status(500).json({ message: "Unable to load permits." });
  }
});

// 2. GET APPROVED APPLICATIONS (Ready to be issued a permit)
router.get("/ready", requireAuth, requireAdmin, async (req, res) => {
  try {
    // Find approved applications that DO NOT have a permit yet
    const result = await pool.query(
      `SELECT a.application_id, a.business_name, u.full_name AS applicant_name
       FROM applications a
       JOIN users u ON a.applicant_id = u.user_id
       LEFT JOIN permits p ON a.application_id = p.application_id
       WHERE a.status = 'Approved' AND p.permit_id IS NULL`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Fetch ready applications error:", error);
    res.status(500).json({ message: "Unable to load approved applications." });
  }
});

// 3. ISSUE A NEW PERMIT
// 3. ISSUE A NEW PERMIT
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const { application_id, permit_number, expiry_date } = req.body;

  if (!application_id || !permit_number || !expiry_date) {
    return res.status(400).json({ message: "Please fill in all fields." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // ADDED CURRENT_DATE HERE
     const result = await client.query(
      `INSERT INTO permits (application_id, permit_number, issue_date, expiry_date, status)
       VALUES ($1, $2, CURRENT_DATE, $3, 'Issued')
       RETURNING *`,
      [application_id, permit_number, expiry_date]
    );

    await logActivity({
      userId: req.user.user_id,
      action: "PERMIT_ISSUED",
      description: `Issued Permit #${permit_number} for Application #${application_id}.`
    }, client);

    await client.query("COMMIT");

    res.status(201).json({
      message: "Permit issued successfully!",
      permit: result.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Issue permit error:", error); // This will print the exact error in your terminal
    res.status(500).json({ message: "Unable to issue permit." });
  } finally {
    client.release();
  }
});

module.exports = router;