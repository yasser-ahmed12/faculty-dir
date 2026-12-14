/**
 * Database — SINGLETON pattern.
 * Exactly one SQLite connection is created for the whole application and
 * shared by every repository. Uses Node's built-in `node:sqlite` driver.
 */
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS universities (
  university_id INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL UNIQUE,
  location      TEXT NOT NULL,
  website       TEXT
);

CREATE TABLE IF NOT EXISTS departments (
  department_id INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  university_id INTEGER NOT NULL REFERENCES universities(university_id) ON DELETE CASCADE,
  UNIQUE (name, university_id)
);

CREATE TABLE IF NOT EXISTS faculty (
  faculty_id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name                  TEXT NOT NULL,
  email                 TEXT NOT NULL UNIQUE,
  designation           TEXT NOT NULL,
  department_id         INTEGER NOT NULL REFERENCES departments(department_id) ON DELETE CASCADE,
  area_of_expertise     TEXT NOT NULL,
  professional_interest TEXT,
  photo                 TEXT,
  created_at            TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS courses (
  course_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  course_code  TEXT NOT NULL UNIQUE,
  course_name  TEXT NOT NULL,
  credit_hours INTEGER NOT NULL CHECK (credit_hours BETWEEN 1 AND 6)
);

CREATE TABLE IF NOT EXISTS faculty_courses (
  faculty_id INTEGER NOT NULL REFERENCES faculty(faculty_id) ON DELETE CASCADE,
  course_id  INTEGER NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  PRIMARY KEY (faculty_id, course_id)
);

CREATE TABLE IF NOT EXISTS admins (
  admin_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_faculty_department ON faculty(department_id);
CREATE INDEX IF NOT EXISTS idx_departments_university ON departments(university_id);
`;

class Database {
  static #instance = null;

  /** @returns {Database} the single shared instance */
  static getInstance() {
    if (!Database.#instance) Database.#instance = new Database(process.env.DB_FILE);
    return Database.#instance;
  }

  /** Test helper: drop the current instance so the next getInstance() opens a fresh DB. */
  static reset() {
    if (Database.#instance) Database.#instance.connection.close();
    Database.#instance = null;
  }

  constructor(file) {
    if (Database.#instance) throw new Error('Use Database.getInstance()');
    const dbFile = file || path.join(__dirname, '..', '..', 'data', 'directory.db');
    if (dbFile !== ':memory:') fs.mkdirSync(path.dirname(dbFile), { recursive: true });
    this.connection = new DatabaseSync(dbFile);
    this.connection.exec(SCHEMA);
  }

  /** Run a function inside a transaction; rolls back on error. */
  transaction(fn) {
    this.connection.exec('BEGIN');
    try {
      const result = fn();
      this.connection.exec('COMMIT');
      return result;
    } catch (err) {
      this.connection.exec('ROLLBACK');
      throw err;
    }
  }
}

module.exports = Database;
