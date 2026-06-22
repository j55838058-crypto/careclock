const { db } = require('../config/db');

const EmailTask = {
  create(userId, data) {
    const stmt = db.prepare(`
      INSERT INTO email_tasks
        (user_id, recipient_email, subject, message_body, scheduled_time, recurrence_type, recurrence_day)
      VALUES (@user_id, @recipient_email, @subject, @message_body, @scheduled_time, @recurrence_type, @recurrence_day)
    `);
    const info = stmt.run({
      user_id: userId,
      recipient_email: data.recipientEmail,
      subject: data.subject,
      message_body: data.messageBody,
      scheduled_time: data.scheduledTime,
      recurrence_type: data.recurrenceType || 'none',
      recurrence_day: data.recurrenceDay ?? null,
    });
    return EmailTask.findById(info.lastInsertRowid);
  },

  findById(id) {
    return db.prepare(`SELECT * FROM email_tasks WHERE id = ?`).get(id);
  },

  findByUser(userId) {
    return db
      .prepare(`SELECT * FROM email_tasks WHERE user_id = ? ORDER BY scheduled_time ASC`)
      .all(userId);
  },

  update(id, data) {
    const existing = EmailTask.findById(id);
    if (!existing) return null;
    const merged = {
      recipient_email: data.recipientEmail ?? existing.recipient_email,
      subject: data.subject ?? existing.subject,
      message_body: data.messageBody ?? existing.message_body,
      scheduled_time: data.scheduledTime ?? existing.scheduled_time,
      recurrence_type: data.recurrenceType ?? existing.recurrence_type,
      recurrence_day: data.recurrenceDay ?? existing.recurrence_day,
      active: data.active === undefined ? existing.active : (data.active ? 1 : 0),
    };
    db.prepare(`
      UPDATE email_tasks SET
        recipient_email = @recipient_email, subject = @subject, message_body = @message_body,
        scheduled_time = @scheduled_time, recurrence_type = @recurrence_type,
        recurrence_day = @recurrence_day, active = @active, updated_at = datetime('now')
      WHERE id = @id
    `).run({ ...merged, id });
    return EmailTask.findById(id);
  },

  remove(id) {
    db.prepare(`DELETE FROM email_tasks WHERE id = ?`).run(id);
  },

  belongsToUser(id, userId) {
    const row = db
      .prepare(`SELECT id FROM email_tasks WHERE id = ? AND user_id = ?`)
      .get(id, userId);
    return !!row;
  },

  findDuePending(nowIso) {
    return db
      .prepare(
        `SELECT * FROM email_tasks WHERE active = 1 AND scheduled_time <= ?`
      )
      .all(nowIso);
  },

  reschedule(id, nextScheduledIso) {
    db.prepare(
      `UPDATE email_tasks SET scheduled_time = ?, last_sent_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`
    ).run(nextScheduledIso, id);
  },

  deactivate(id) {
    db.prepare(
      `UPDATE email_tasks SET active = 0, last_sent_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`
    ).run(id);
  },

  upcomingForUser(userId, limit = 5) {
    return db
      .prepare(
        `SELECT * FROM email_tasks WHERE user_id = ? AND active = 1
         ORDER BY scheduled_time ASC LIMIT ?`
      )
      .all(userId, limit);
  },
};

module.exports = EmailTask;
