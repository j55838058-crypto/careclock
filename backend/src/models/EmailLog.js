const { db } = require('../config/db');

const EmailLog = {
  create({ emailTaskId, userId, recipientEmail, subject, status, errorMessage }) {
    const stmt = db.prepare(`
      INSERT INTO email_logs (email_task_id, user_id, recipient_email, subject, status, error_message)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      emailTaskId || null,
      userId,
      recipientEmail,
      subject,
      status,
      errorMessage || null
    );
    return db.prepare(`SELECT * FROM email_logs WHERE id = ?`).get(info.lastInsertRowid);
  },

  history(userId, limit = 100) {
    return db
      .prepare(
        `SELECT * FROM email_logs WHERE user_id = ? ORDER BY sent_at DESC LIMIT ?`
      )
      .all(userId, limit);
  },
};

module.exports = EmailLog;
