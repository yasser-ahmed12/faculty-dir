/** REPOSITORY pattern — data access for faculty members and their course assignments. */
const Database = require('../config/Database');
const { Faculty } = require('../models/entities');
const courseRepository = require('./CourseRepository');

// SQL condition for each "Search by" option (FR-5.1). The keyword is always passed as a ? parameter.
const SEARCH_CONDITIONS = {
  name: 'f.name LIKE ?',
  department: 'd.name LIKE ?',
  expertise: 'f.area_of_expertise LIKE ?',
  interest: 'f.professional_interest LIKE ?',
  course: `EXISTS (SELECT 1 FROM faculty_courses fc JOIN courses c ON c.course_id = fc.course_id
           WHERE fc.faculty_id = f.faculty_id AND (c.course_name || ' ' || c.course_code) LIKE ?)`,
};

const BASE_SELECT = `
  SELECT f.*, d.name AS department_name, u.university_id, u.name AS university_name
  FROM faculty f
  JOIN departments d ON d.department_id = f.department_id
  JOIN universities u ON u.university_id = d.university_id`;

class FacultyRepository {
  get database() { return Database.getInstance(); }
  get db() { return this.database.connection; }

  #hydrate(row) { return new Faculty(row, courseRepository.findByFaculty(row.faculty_id)); }

  findById(id) {
    const row = this.db.prepare(`${BASE_SELECT} WHERE f.faculty_id = ?`).get(id);
    return row ? this.#hydrate(row) : null;
  }

  /** Search / refine (FR-4.2, FR-5.1, FR-5.2). Every criterion is optional and they can be combined. */
  search({ universityId, departmentId, filter = 'name', keyword = '' } = {}) {
    const where = [];
    const params = [];
    if (universityId) { where.push('u.university_id = ?'); params.push(universityId); }
    if (departmentId) { where.push('d.department_id = ?'); params.push(departmentId); }
    if (keyword) { where.push(SEARCH_CONDITIONS[filter] || SEARCH_CONDITIONS.name); params.push(`%${keyword}%`); }
    const sql = `${BASE_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY f.name`;
    return this.db.prepare(sql).all(...params).map(r => this.#hydrate(r));
  }

  emailExists(email, exceptId = 0) {
    return !!this.db.prepare('SELECT 1 FROM faculty WHERE lower(email) = lower(?) AND faculty_id <> ?').get(email, exceptId);
  }

  create(data) {
    return this.database.transaction(() => {
      const r = this.db.prepare(`INSERT INTO faculty (name, email, designation, department_id, area_of_expertise, professional_interest, photo)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).run(data.name, data.email, data.designation, data.departmentId,
        data.areaOfExpertise, data.professionalInterest || null, data.photo || null);
      const id = Number(r.lastInsertRowid);
      this.#setCourses(id, data.courseIds);
      return id;
    });
  }

  update(id, data) {
    return this.database.transaction(() => {
      const changes = this.db.prepare(`UPDATE faculty SET name = ?, email = ?, designation = ?, department_id = ?,
        area_of_expertise = ?, professional_interest = ?, photo = COALESCE(?, photo) WHERE faculty_id = ?`)
        .run(data.name, data.email, data.designation, data.departmentId, data.areaOfExpertise,
          data.professionalInterest || null, data.photo || null, id).changes;
      this.#setCourses(id, data.courseIds);
      return changes;
    });
  }

  delete(id) { return this.db.prepare('DELETE FROM faculty WHERE faculty_id = ?').run(id).changes; }

  #setCourses(facultyId, courseIds = []) {
    this.db.prepare('DELETE FROM faculty_courses WHERE faculty_id = ?').run(facultyId);
    const ins = this.db.prepare('INSERT OR IGNORE INTO faculty_courses (faculty_id, course_id) VALUES (?, ?)');
    for (const cid of courseIds) ins.run(facultyId, cid);
  }

}

module.exports = new FacultyRepository();
