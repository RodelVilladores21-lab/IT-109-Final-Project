const pool = require("../config/db");

// RECORD AN ACTIVITY IN audit_logs
// Pass a transaction client (from pool.connect()) as `db` when the log must be
// saved together with other changes; otherwise the shared pool is used.
async function logActivity({ userId, action, description }, db = pool) {
  await db.query(
    `INSERT INTO audit_logs (user_id, action, description)
     VALUES ($1, $2, $3)`,
    [userId || null, action, description || null]
  );
}

module.exports = { logActivity };