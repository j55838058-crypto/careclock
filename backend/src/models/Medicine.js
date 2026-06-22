const { db } = require('../config/db');

function serializeRow(row) {
  if (!row) return null;
  return {
    ...row,
    time_slots: JSON.parse(row.time_slots || '[]'),
    days_of_week: row.days_of_week ? row.days_of_week.split(',') : [],
    active: !!row.active,
  };
}

const Medicine = {
  create(userId, data) {
    const stmt = db.prepare(`
      INSERT INTO medicines
        (user_id, name, dosage, frequency_type, days_of_week, interval_hours,
         time_slots, stock, low_stock_threshold, notes)
      VALUES (@user_id, @name, @dosage, @frequency_type, @days_of_week, @interval_hours,
              @time_slots, @stock, @low_stock_threshold, @notes)
    `);
    const info = stmt.run({
      user_id: userId,
      name: data.name,
      dosage: data.dosage,
      frequency_type: data.frequencyType,
      days_of_week: data.daysOfWeek && data.daysOfWeek.length ? data.daysOfWeek.join(',') : null,
      interval_hours: data.intervalHours || null,
      time_slots: JSON.stringify(data.timeSlots || []),
      stock: data.stock ?? 0,
      low_stock_threshold: data.lowStockThreshold ?? 5,
      notes: data.notes || null,
    });
    return Medicine.findById(info.lastInsertRowid);
  },

  findById(id) {
    const row = db.prepare(`SELECT * FROM medicines WHERE id = ?`).get(id);
    return serializeRow(row);
  },

  findByUser(userId, { activeOnly = false } = {}) {
    const query = activeOnly
      ? `SELECT * FROM medicines WHERE user_id = ? AND active = 1 ORDER BY created_at DESC`
      : `SELECT * FROM medicines WHERE user_id = ? ORDER BY created_at DESC`;
    const rows = db.prepare(query).all(userId);
    return rows.map(serializeRow);
  },

  update(id, data) {
    const existing = db.prepare(`SELECT * FROM medicines WHERE id = ?`).get(id);
    if (!existing) return null;
    const merged = {
      name: data.name ?? existing.name,
      dosage: data.dosage ?? existing.dosage,
      frequency_type: data.frequencyType ?? existing.frequency_type,
      days_of_week: data.daysOfWeek
        ? data.daysOfWeek.join(',')
        : existing.days_of_week,
      interval_hours: data.intervalHours ?? existing.interval_hours,
      time_slots: data.timeSlots ? JSON.stringify(data.timeSlots) : existing.time_slots,
      stock: data.stock ?? existing.stock,
      low_stock_threshold: data.lowStockThreshold ?? existing.low_stock_threshold,
      notes: data.notes ?? existing.notes,
      active: data.active === undefined ? existing.active : (data.active ? 1 : 0),
    };
    db.prepare(`
      UPDATE medicines SET
        name = @name, dosage = @dosage, frequency_type = @frequency_type,
        days_of_week = @days_of_week, interval_hours = @interval_hours,
        time_slots = @time_slots, stock = @stock,
        low_stock_threshold = @low_stock_threshold, notes = @notes,
        active = @active, updated_at = datetime('now')
      WHERE id = @id
    `).run({ ...merged, id });
    return Medicine.findById(id);
  },

  adjustStock(id, delta) {
    db.prepare(
      `UPDATE medicines SET stock = MAX(stock + ?, 0), updated_at = datetime('now') WHERE id = ?`
    ).run(delta, id);
    return Medicine.findById(id);
  },

  remove(id) {
    db.prepare(`DELETE FROM medicines WHERE id = ?`).run(id);
  },

  belongsToUser(id, userId) {
    const row = db
      .prepare(`SELECT id FROM medicines WHERE id = ? AND user_id = ?`)
      .get(id, userId);
    return !!row;
  },

  findAllActive() {
    const rows = db.prepare(`SELECT * FROM medicines WHERE active = 1`).all();
    return rows.map(serializeRow);
  },

  lowStock(userId) {
    const rows = db
      .prepare(
        `SELECT * FROM medicines WHERE user_id = ? AND active = 1 AND stock <= low_stock_threshold`
      )
      .all(userId);
    return rows.map(serializeRow);
  },
};

module.exports = Medicine;
