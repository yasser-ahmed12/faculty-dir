/** REPOSITORY pattern — all SQL for universities and departments lives here. */
const Database = require('../config/Database');
const { University, Department } = require('../models/entities');

class UniversityRepository {
  get db() { return Database.getInstance().connection; }

  findAll() {
    return this.db.prepare(`
      SELECT u.*, COUNT(DISTINCT d.department_id) AS department_count, COUNT(f.faculty_id) AS faculty_count
      FROM universities u
      LEFT JOIN departments d ON d.university_id = u.university_id
      LEFT JOIN faculty f ON f.department_id = d.department_id
      GROUP BY u.university_id ORDER BY u.name`).all().map(r => new University(r));
  }

  findById(id) {
    const row = this.db.prepare('SELECT * FROM universities WHERE university_id = ?').get(id);
    return row ? new University(row) : null;
  }

  existsByName(name) {
    return !!this.db.prepare('SELECT 1 FROM universities WHERE lower(name) = lower(?)').get(name);
  }

  create({ name, location, website }) {
    const r = this.db.prepare('INSERT INTO universities (name, location, website) VALUES (?, ?, ?)').run(name, location, website || null);
    return Number(r.lastInsertRowid);
  }


  /* ---- departments ---- */
  getDepartments(universityId) {
    const sql = `
      SELECT d.*, u.name AS university_name, COUNT(f.faculty_id) AS faculty_count
      FROM departments d JOIN universities u ON u.university_id = d.university_id
      LEFT JOIN faculty f ON f.department_id = d.department_id
      ${universityId ? 'WHERE d.university_id = ?' : ''}
      GROUP BY d.department_id ORDER BY u.name, d.name`;
    const stmt = this.db.prepare(sql);
    return (universityId ? stmt.all(universityId) : stmt.all()).map(r => new Department(r));
  }

  findDepartment(id) {
    const row = this.db.prepare(`SELECT d.*, u.name AS university_name FROM departments d
      JOIN universities u ON u.university_id = d.university_id WHERE d.department_id = ?`).get(id);
    return row ? new Department(row) : null;
  }

  departmentExists(name, universityId) {
    return !!this.db.prepare('SELECT 1 FROM departments WHERE lower(name) = lower(?) AND university_id = ?').get(name, universityId);
  }

  createDepartment({ name, universityId }) {
    const r = this.db.prepare('INSERT INTO departments (name, university_id) VALUES (?, ?)').run(name, universityId);
    return Number(r.lastInsertRowid);
  }

}

module.exports = new UniversityRepository();
