const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { logActivity } = require("../utils/audit");

const router = express.Router();

// 1. GET ALL PAYMENTS
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.payment_id, p.amount, p.payment_method, p.reference_number, p.status, p.payment_date,
              a.application_id, a.business_name, u.full_name AS applicant_name
       FROM payments p
       JOIN applications a ON p.application_id = a.application_id
       JOIN users u ON a.applicant_id = u.user_id
       ORDER BY p.created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Fetch payments error:", error);
    res.status(500).json({ message: "Unable to load payments." });
  }
});

// 2. GET APPROVED APPLICATIONS (Ready to be paid)
router.get("/ready", requireAuth, requireAdmin, async (req, res) => {
  try {
    // Find approved applications that DO NOT have a 'Paid' payment yet
    const result = await pool.query(
      `SELECT a.application_id, a.business_name, u.full_name AS applicant_name
       FROM applications a
       JOIN users u ON a.applicant_id = u.user_id
       LEFT JOIN payments p ON a.application_id = p.application_id AND LOWER(TRIM(p.status)) = 'paid'
       WHERE LOWER(TRIM(a.status)) = 'approved' 
       AND p.payment_id IS NULL`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Fetch ready applications error:", error);
    res.status(500).json({ message: "Unable to load approved applications." });
  }
});

// 3. RECORD A NEW PAYMENT
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const { application_id, amount, payment_method, reference_number } = req.body;

  if (!application_id || !amount || !payment_method) {
    return res.status(400).json({ message: "Please fill in all required fields." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO payments (application_id, amount, payment_method, reference_number, status, payment_date)
       VALUES ($1, $2, $3, $4, 'Paid', CURRENT_DATE)
       RETURNING *`,
      [application_id, amount, payment_method, reference_number || null]
    );

    await logActivity({
      userId: req.user.user_id,
      action: "PAYMENT_RECORDED",
      description: `Recorded payment of ₱${amount} for Application #${application_id}.`
    }, client);

    await client.query("COMMIT");

    res.status(201).json({
      message: "Payment recorded successfully!",
      payment: result.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Record payment error:", error);
    res.status(500).json({ message: "Unable to record payment." });
  } finally {
    client.release();
  }
});

module.exports = router;