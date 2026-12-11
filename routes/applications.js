const express = require("express");
const crypto = require("crypto");
const pool = require("../config/db");
const transporter = require("../config/mailer");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { logActivity } = require("../utils/audit");

const router = express.Router();

const APPLICATION_STATUSES = ["Submitted", "Under Review", "Approved", "Rejected"];

// =====================================================================
// GOOGLE FORMS SUBMISSION (Accepts any email, auto-creates applicant)
// =====================================================================
router.post("/google-form", async (req, res) => {
  console.log("[google-form] Incoming submission:", JSON.stringify(req.body));

  const secret = req.headers["x-obpis-secret"];
  const expectedSecret = (process.env.OBPIS_FORM_SECRET || "").trim();

  if (!secret || !expectedSecret || secret.trim() !== expectedSecret) {
    console.warn("[google-form] Rejected: secret missing or does not match.");
    return res.status(401).json({ message: "Unauthorized request." });
  }

  const { applicant_name, email, contact_number, business_name, business_type, business_address } = req.body || {};
  const documents = Array.isArray(req.body?.documents) ? req.body.documents : [];

  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    console.warn("[google-form] Rejected: missing or invalid email.");
    return res.status(400).json({ message: "A valid email is required." });
  }

  const clean = (v, fallback) => (v && String(v).trim()) || fallback;
  const safeName = clean(applicant_name, "Unknown Applicant");
  const safePhone = clean(contact_number, null);
  const safeBusinessName = clean(business_name, "Unnamed Business");
  const safeBusinessType = clean(business_type, "Not Specified");
  const safeBusinessAddress = clean(business_address, "Not Specified");

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. Find existing user by email
    const userResult = await client.query(
      "SELECT user_id, role FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [cleanEmail]
    );

    let userId;
    let accountCreated = false;

    if (userResult.rows.length === 0) {
      // 2. Auto-create applicant account with a guaranteed-unique username
      const baseUsername = cleanEmail.split("@")[0].replace(/[^a-z0-9_]/g, "").slice(0, 30) || "applicant";
      let username;
      for (let i = 0; i < 5; i++) {
        username = `${baseUsername}_${crypto.randomBytes(3).toString("hex")}`;
        const taken = await client.query("SELECT 1 FROM users WHERE username = $1", [username]);
        if (taken.rows.length === 0) break;
      }

      const newUser = await client.query(
        `INSERT INTO users (full_name, username, email, phone, role)
         VALUES ($1, $2, $3, $4, 'applicant')
         RETURNING user_id`,
        [safeName, username, cleanEmail, safePhone]
      );
      userId = newUser.rows[0].user_id;
      accountCreated = true;

      await logActivity({
        userId,
        action: "APPLICANT_ACCOUNT_CREATED",
        description: `Applicant account auto-created for ${cleanEmail} via Google Form.`
      }, client);
    } else {
      userId = userResult.rows[0].user_id;
      if (userResult.rows[0].role !== "applicant") {
        await client.query("ROLLBACK");
        console.warn(`[google-form] Rejected: ${cleanEmail} belongs to a ${userResult.rows[0].role} account.`);
        return res.status(403).json({ message: "This email belongs to a staff/admin account and cannot submit applications." });
      }
      if (safePhone) {
        await client.query("UPDATE users SET phone = COALESCE(phone, $1) WHERE user_id = $2", [safePhone, userId]);
      }
    }

    // 3. Save application. date_submitted is set explicitly so new rows sort to the TOP of the list.
    const result = await client.query(
      `INSERT INTO applications
       (applicant_id, business_name, business_type, business_address, status, date_submitted)
       VALUES ($1, $2, $3, $4, 'Submitted', CURRENT_TIMESTAMP)
       RETURNING *`,
      [userId, safeBusinessName, safeBusinessType, safeBusinessAddress]
    );
    const application = result.rows[0];

    // 4. Save uploaded Google Form files (Google Drive links) as application documents.
    //    Each document uses a SAVEPOINT, so a bad document can never cancel the application itself.
    let savedDocuments = 0;
    for (const doc of documents.slice(0, 30)) {
      const fileUrl = String(doc?.file_url || "").trim();
      if (!/^https:\/\/(drive|docs)\.google\.com\//.test(fileUrl)) {
        console.warn("[google-form] Skipped document with invalid link:", fileUrl);
        continue;
      }
      try {
        await client.query("SAVEPOINT doc_insert");
        await client.query(
          `INSERT INTO documents (application_id, document_name, file_url, file_type, is_verified)
           VALUES ($1, $2, $3, $4, FALSE)`,
          [
            application.application_id,
            clean(doc.document_name, "Uploaded Document").slice(0, 100),
            fileUrl,
            clean(doc.file_type, "File").slice(0, 20)
          ]
        );
        await client.query("RELEASE SAVEPOINT doc_insert");
        savedDocuments++;
      } catch (docError) {
        await client.query("ROLLBACK TO SAVEPOINT doc_insert");
        console.error("[google-form] Could not save document:", docError.message, docError.detail || "");
      }
    }

    await logActivity({
      userId,
      action: "APPLICATION_SUBMITTED",
      description: `Application #${application.application_id} (${safeBusinessName}) submitted via Google Form by ${cleanEmail} with ${savedDocuments} document(s).`
    }, client);

    await client.query("COMMIT");

    console.log(`[google-form] Saved application #${application.application_id} for ${cleanEmail}` +
      (accountCreated ? " (new applicant account)" : "") + `, ${savedDocuments} document(s).`);

    res.status(201).json({
      message: "Business permit application submitted successfully!",
      accountCreated,
      documentsSaved: savedDocuments,
      application
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[google-form] Database error:", error.message, error.detail || "");
    res.status(500).json({ message: "Unable to process application.", error: error.message });
  } finally {
    client.release();
  }
});

// =====================================================================
// ADMIN ROUTES
// =====================================================================

// LIST APPLICATIONS
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const offset = (page - 1) * limit;

    if (status && !APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status filter." });
    }

    const conditions = [];
    const values = [];

    if (status) {
      values.push(status);
      conditions.push(`a.status = $${values.length}`);
    }

    if (search) {
      const term = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
      values.push(term);
      const p = `$${values.length}`;
      conditions.push(`(
        a.business_name ILIKE ${p}
        OR a.business_type ILIKE ${p}
        OR a.business_address ILIKE ${p}
        OR u.full_name ILIKE ${p}
        OR u.email ILIKE ${p}
        OR CAST(a.application_id AS TEXT) ILIKE ${p}
      )`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM applications a
       JOIN users u ON u.user_id = a.applicant_id
       ${where}`,
      values
    );

    const listResult = await pool.query(
      `SELECT a.application_id, a.business_name, a.business_type,
              a.business_address, a.status, a.date_submitted, a.updated_at,
              u.user_id AS applicant_id, u.full_name AS applicant_name,
              u.email AS applicant_email
       FROM applications a
       JOIN users u ON u.user_id = a.applicant_id
       ${where}
       ORDER BY a.date_submitted DESC NULLS LAST, a.application_id DESC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, limit, offset]
    );

    const statusResult = await pool.query(
      `SELECT status, COUNT(*)::int AS count
       FROM applications
       GROUP BY status`
    );

    const statusCounts = { All: 0 };
    APPLICATION_STATUSES.forEach((s) => { statusCounts[s] = 0; });
    statusResult.rows.forEach((row) => {
      statusCounts[row.status] = row.count;
      statusCounts.All += row.count;
    });

    const total = countResult.rows[0].total;

    res.json({
      applications: listResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1)
      },
      statusCounts,
      statuses: APPLICATION_STATUSES
    });

  } catch (error) {
    console.error("List applications error:", error);
    res.status(500).json({ message: "Unable to load applications." });
  }
});

// VIEW ONE APPLICATION
router.get("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid application ID." });
    }

    const appResult = await pool.query(
      `SELECT a.*,
              u.full_name AS applicant_name, u.email AS applicant_email,
              u.username AS applicant_username, u.phone AS applicant_phone,
              u.created_at AS applicant_since
       FROM applications a
       JOIN users u ON u.user_id = a.applicant_id
       WHERE a.application_id = $1`,
      [id]
    );

    if (appResult.rows.length === 0) {
      return res.status(404).json({ message: "Application not found." });
    }

    const [documents, inspections, payments, permits, activity] = await Promise.all([
      pool.query(`SELECT document_id, document_name, file_url, file_type, is_verified, uploaded_at FROM documents WHERE application_id = $1 ORDER BY uploaded_at DESC`, [id]),
      pool.query(`SELECT inspection_id, inspection_type, inspection_date, result, findings, created_at FROM inspections WHERE application_id = $1 ORDER BY created_at DESC`, [id]),
      pool.query(`SELECT payment_id, amount, payment_method, reference_number, status, payment_date FROM payments WHERE application_id = $1 ORDER BY created_at DESC`, [id]),
      pool.query(`SELECT permit_id, permit_number, issue_date, expiry_date, status FROM permits WHERE application_id = $1 ORDER BY created_at DESC`, [id]),
      pool.query(`SELECT l.log_id, l.action, l.description, l.created_at, u.full_name AS performed_by FROM audit_logs l LEFT JOIN users u ON u.user_id = l.user_id WHERE l.description LIKE $1 ORDER BY l.created_at DESC LIMIT 20`, [`Application #${id} %`])
    ]);

    res.json({
      application: appResult.rows[0],
      documents: documents.rows,
      inspections: inspections.rows,
      payments: payments.rows,
      permits: permits.rows,
      activity: activity.rows,
      statuses: APPLICATION_STATUSES
    });

  } catch (error) {
    console.error("Application details error:", error);
    res.status(500).json({ message: "Unable to load application details." });
  }
});

// UPDATE APPLICATION STATUS
router.patch("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const status = String(req.body.status || "").trim();
  const remarks = String(req.body.remarks || "").trim();

  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: "Invalid application ID." });
  if (!APPLICATION_STATUSES.includes(status)) return res.status(400).json({ message: "Please choose a valid status." });
  if (status === "Rejected" && !remarks) return res.status(400).json({ message: "Please give a reason for rejecting this application." });

  // ENFORCE RULE: Must pass inspection before approval
  if (status === "Approved") {
    const inspectionCheck = await pool.query(
      "SELECT * FROM inspections WHERE application_id = $1 AND result = 'Passed'", 
      [id]
    );
    if (inspectionCheck.rows.length === 0) {
      return res.status(400).json({ message: "Cannot approve. This business has not passed the physical inspection yet." });
    }
  }

  const client = await pool.connect();
  let updated;
  let previousStatus;

  try {
    await client.query("BEGIN");

    const current = await client.query(
      `SELECT a.application_id, a.status, a.business_name, u.full_name AS applicant_name, u.email AS applicant_email
       FROM applications a JOIN users u ON u.user_id = a.applicant_id
       WHERE a.application_id = $1 FOR UPDATE OF a`,
      [id]
    );

    if (current.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Application not found." });
    }

    previousStatus = current.rows[0].status;

    if (previousStatus === status) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: `This application is already ${status}.` });
    }

    const result = await client.query(
      `UPDATE applications SET status = $1, remarks = $2, updated_at = CURRENT_TIMESTAMP WHERE application_id = $3 RETURNING *`,
      [status, remarks || null, id]
    );

    updated = {
      ...result.rows[0],
      applicant_name: current.rows[0].applicant_name,
      applicant_email: current.rows[0].applicant_email
    };

    await logActivity({
      userId: req.user.user_id,
      action: status === "Approved" ? "APPLICATION_APPROVED" : status === "Rejected" ? "APPLICATION_REJECTED" : "APPLICATION_STATUS_UPDATED",
      description: `Application #${id} (${updated.business_name}) changed from ${previousStatus} to ${status}.` + (remarks ? ` Remarks: ${remarks}` : ".")
    }, client);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Update application status error:", error);
    return res.status(500).json({ message: "Unable to update the application status." });
  } finally {
    client.release();
  }

  // Send Email (After DB commit)
  let emailSent = false;
  try {
    await sendStatusEmail(updated);
    emailSent = true;
  } catch (error) {
    console.error("Status email error:", error.message);
  }

  res.json({
    message: `Application marked as ${status}.` + (emailSent ? " The applicant was notified by email." : " The email notification could not be sent."),
    application: updated,
    emailSent
  });
});

// EMAIL HELPERS
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function statusMessage(status) {
  switch (status) {
    case "Approved": return "Your business permit application has been approved. We will contact you about the next steps, including inspection and payment.";
    case "Rejected": return "Your business permit application was not approved. Please read the remarks below, correct the issues, and submit a new application.";
    case "Under Review": return "Your business permit application is now being reviewed by our administrators.";
    default: return `Your business permit application status is now: ${status}.`;
  }
}

async function sendStatusEmail(app) {
  if (!app?.applicant_email) return;
  const name = escapeHtml(app.applicant_name);
  const business = escapeHtml(app.business_name);
  const status = escapeHtml(app.status);
  const remarks = app.remarks ? escapeHtml(app.remarks).replace(/\n/g, "<br>") : "";

  await transporter.sendMail({
    from: `"OBPIS Notifications" <${process.env.EMAIL_USER}>`,
    to: app.applicant_email,
    subject: `OBPIS: Application #${app.application_id} is ${app.status}`,
    text: `Hello ${app.applicant_name},\n\n${statusMessage(app.status)}\n\nApplication #${app.application_id}\nBusiness: ${app.business_name}\nStatus: ${app.status}\n` + (app.remarks ? `Remarks: ${app.remarks}\n` : "") + `\nOBPIS - Online Business Permit and Information System`,
    html: `
      <div style="font-family:Arial,sans-serif;color:#263d2c;max-width:560px">
        <h2 style="color:#245832">OBPIS Application Update</h2>
        <p>Hello ${name},</p>
        <p>${escapeHtml(statusMessage(app.status))}</p>
        <table style="border-collapse:collapse;font-size:14px">
          <tr><td style="padding:4px 12px 4px 0;color:#6b776e">Application</td><td>#${app.application_id}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#6b776e">Business</td><td>${business}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#6b776e">Status</td><td><strong>${status}</strong></td></tr>
        </table>
        ${remarks ? `<p style="margin-top:16px"><strong>Remarks:</strong><br>${remarks}</p>` : ""}
        <p style="margin-top:24px;font-size:12px;color:#879087">OBPIS - Online Business Permit and Information System</p>
      </div>`
  });
}

module.exports = router;