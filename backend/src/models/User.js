const { db } = require('../config/db');

const User = {
  create({ name, email, passwordHash }) {
    const stmt = db.prepare(
      `INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)`
    );
    const info = stmt.run(name, email.toLowerCase().trim(), passwordHash);
    return User.findById(info.lastInsertRowid);
  },

  findByEmail(email) {
    return db
      .prepare(`SELECT * FROM users WHERE email = ?`)
      .get(email.toLowerCase().trim());
  },

  findById(id) {
    return db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
  },

  updateCaregiver(id, { caregiverName, caregiverEmail }) {
    db.prepare(
      `UPDATE users SET caregiver_name = ?, caregiver_email = ? WHERE id = ?`
    ).run(caregiverName || null, caregiverEmail || null, id);
    return User.findById(id);
  },

  toSafeJSON(user) {
    if (!user) return null;
    const { password_hash, ...safe } = user;
    return safe;
  },
};

module.exports = User;
