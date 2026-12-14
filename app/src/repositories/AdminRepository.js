/** REPOSITORY pattern — admin accounts. Passwords are stored only as bcrypt hashes (NFR Security). */
const bcrypt = require('bcryptjs');
const Database = require('../config/Database');
const { Admin } = require('../models/entities');

class AdminRepository {
  get db() { return Database.getInstance().connection; }

  create(username, password) {
    const hash = bcrypt.hashSync(password, 10);
    return Number(this.db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(username, hash).lastInsertRowid);
  }

  /** Returns the Admin when the credentials are valid, otherwise null. */
  verify(username, password) {
    const row = this.db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
    if (!row || !bcrypt.compareSync(password, row.password_hash)) return null;
    return new Admin(row);
  }

  count() { return this.db.prepare('SELECT COUNT(*) AS n FROM admins').get().n; }
}

module.exports = new AdminRepository();
