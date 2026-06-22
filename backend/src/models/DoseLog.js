const { db } = require('../config/db');

const DoseLog = {
  /** Idempotent insert: ignores if a log for this medicine+time already exists. */
  createIfMissing(medicineId, userId, scheduledTimeIso) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO dose_logs (medicine_id, user_id, scheduled_time, status)
      VALUES (?, ?, ?, 'pending')
    `);
    stmt.run(medicineId, userId, scheduledTimeIso);
    return db
      .prepare(`SELECT * FROM dose_logs WHERE medicine_id = ? AND scheduled_time = ?`)
      .get(medicineId, scheduledTimeIso);
  },

  findById(id) {
    return db.prepare(`SELECT * FROM dose_logs WHERE id = ?`).get(id);
  },

  findTodayForUser(userId, dayStartIso, dayEndIso) {
    return db
      .prepare(
        `SELECT dl.*, m.name AS medicine_name, m.dosage, m.stock
         FROM dose_logs dl
         JOIN medicines m ON m.id = dl.medicine_id
         WHERE dl.user_id = ? AND dl.scheduled_time BETWEEN ? AND ?
         ORDER BY dl.scheduled_time ASC`
      )
      .all(userId, dayStartIso, dayEndIso);
  },

  history(userId, limit = 100) {
    return db
      .prepare(
        `SELECT dl.*, m.name AS medicine_name, m.dosage
         FROM dose_logs dl
         JOIN medicines m ON m.id = dl.medicine_id
         WHERE dl.user_id = ? AND dl.status IN ('taken','missed')
         ORDER BY dl.scheduled_time DESC LIMIT ?`
      )
      .all(userId, limit);
  },

  markTaken(id) {
    db.prepare(
      `UPDATE dose_logs SET status = 'taken', taken_at = datetime('now') WHERE id = ?`
    ).run(id);
    return DoseLog.findById(id);
  },

  snooze(id, untilIso) {
    db.prepare(
      `UPDATE dose_logs SET status = 'snoozed', snoozed_until = ? WHERE id = ?`
    ).run(untilIso, id);
    return DoseLog.findById(id);
  },

  markMissed(id) {
    db.prepare(`UPDATE dose_logs SET status = 'missed' WHERE id = ?`).run(id);
    return DoseLog.findById(id);
  },

  markStockDecremented(id) {
    db.prepare(`UPDATE dose_logs SET stock_decremented = 1 WHERE id = ?`).run(id);
  },

  markCaregiverAlerted(id) {
    db.prepare(`UPDATE dose_logs SET caregiver_alerted = 1 WHERE id = ?`).run(id);
  },

  findOverduePending(graceMinutesAgoIso) {
    // Pending or snoozed doses whose scheduled (or snooze) time has passed the grace window.
    return db
      .prepare(
        `SELECT dl.*, u.caregiver_email, u.caregiver_name, u.email AS user_email, u.name AS user_name,
                m.name AS medicine_name
         FROM dose_logs dl
         JOIN users u ON u.id = dl.user_id
         JOIN medicines m ON m.id = dl.medicine_id
         WHERE dl.status IN ('pending','snoozed')
           AND dl.caregiver_alerted = 0
           AND COALESCE(dl.snoozed_until, dl.scheduled_time) <= ?`
      )
      .all(graceMinutesAgoIso);
  },

  findPendingDueForStockDecrement(nowIso) {
    return db
      .prepare(
        `SELECT * FROM dose_logs
         WHERE stock_decremented = 0 AND scheduled_time <= ? AND status != 'taken'`
      )
      .all(nowIso);
  },

  belongsToUser(id, userId) {
    const row = db
      .prepare(`SELECT id FROM dose_logs WHERE id = ? AND user_id = ?`)
      .get(id, userId);
    return !!row;
  },

  /** All dose log dates (YYYY-MM-DD) with their aggregate outcome, most recent first. */
  dailyOutcomes(userId, sinceIso) {
    return db
      .prepare(
        `SELECT
            date(scheduled_time) AS day,
            SUM(CASE WHEN status = 'missed' THEN 1 ELSE 0 END) AS missed_count,
            SUM(CASE WHEN status = 'taken' THEN 1 ELSE 0 END) AS taken_count,
            COUNT(*) AS total_count
         FROM dose_logs
         WHERE user_id = ? AND scheduled_time >= ?
         GROUP BY date(scheduled_time)
         ORDER BY day DESC`
      )
      .all(userId, sinceIso);
  },
};

module.exports = DoseLog;
