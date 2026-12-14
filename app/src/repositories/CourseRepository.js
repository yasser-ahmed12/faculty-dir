/** REPOSITORY pattern — data access for courses. */
const Database = require('../config/Database');
const { Course } = require('../models/entities');

class CourseRepository {
  get db() { return Database.getInstance().connection; }

  findAll() {
    return this.db.prepare(`SELECT c.*, COUNT(fc.faculty_id) AS faculty_count FROM courses c
      LEFT JOIN faculty_courses fc ON fc.course_id = c.course_id GROUP BY c.course_id ORDER BY c.course_code`)
      .all().map(r => new Course(r));
  }

  findByFaculty(facultyId) {
    return this.db.prepare(`SELECT c.* FROM courses c JOIN faculty_courses fc ON fc.course_id = c.course_id
      WHERE fc.faculty_id = ? ORDER BY c.course_code`).all(facultyId).map(r => new Course(r));
  }

  existsByCode(code) { return !!this.db.prepare('SELECT 1 FROM courses WHERE upper(course_code) = upper(?)').get(code); }

  create({ courseCode, courseName, creditHours }) {
    const r = this.db.prepare('INSERT INTO courses (course_code, course_name, credit_hours) VALUES (?, ?, ?)')
      .run(courseCode.toUpperCase(), courseName, creditHours);
    return Number(r.lastInsertRowid);
  }

}

module.exports = new CourseRepository();
