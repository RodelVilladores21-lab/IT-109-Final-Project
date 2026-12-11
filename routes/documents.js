const express = require("express");
const pool = require("../config/db");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { logActivity } = require("../utils/audit");

const router = express.Router();

// GET ALL DOCUMENTS (optionally ?application_id=5)
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const values = [];
    let where = "";
    const appId = parseInt(req.query.application_id, 10);
    if (Number.isInteger(appId) && appId > 0) {
      values.push(appId);
      where = "WHERE d.application_id = $1";
    }

    const result = await pool.query(
      `SELECT d.document_id, d.document_name, d.file_url, d.file_type, d.is_verified, d.uploaded_at,
              a.application_id, a.business_name, a.business_type, a.status AS application_status,
              u.full_name AS applicant_name, u.email AS applicant_email
       FROM documents d
       JOIN applications a ON d.application_id = a.application_id
       JOIN users u ON a.applicant_id = u.user_id
       ${where}
       ORDER BY a.application_id DESC, d.document_id ASC`,
      values
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Fetch documents error:", error);
    res.status(500).json({ message: "Unable to load documents." });
  }
});

// MARK A DOCUMENT AS VERIFIED / NOT VERIFIED
router.patch("/:id/verify", requireAuth, requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: "Invalid document ID." });
  const isVerified = req.body.is_verified === true;

  try {
    const result = await pool.query(
      `UPDATE documents SET is_verified = $1 WHERE document_id = $2
       RETURNING document_id, document_name, application_id, is_verified`,
      [isVerified, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: "Document not found." });

    const doc = result.rows[0];
    await logActivity({
      userId: req.user.user_id,
      action: isVerified ? "DOCUMENT_VERIFIED" : "DOCUMENT_UNVERIFIED",
      description: `Application #${doc.application_id} document "${doc.document_name}" marked as ${isVerified ? "verified" : "not verified"}.`
    });

    res.json({ message: `Document marked as ${isVerified ? "verified" : "pending"}.`, document: doc });
  } catch (error) {
    console.error("Verify document error:", error);
    res.status(500).json({ message: "Unable to update the document." });
  }
});

module.exports = router;