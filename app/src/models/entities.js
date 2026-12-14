/**
 * Domain entities (the "M" in MVC). They mirror the design class diagram:
 * University 1─* Department 1─* Faculty *─* Course, Admin manages Faculty.
 */
class University {
  constructor({ university_id, name, location, website, department_count = 0, faculty_count = 0 }) {
    Object.assign(this, { universityId: university_id, name, location, website, departmentCount: department_count, facultyCount: faculty_count });
  }
  getUniversityDetails() { return { id: this.universityId, name: this.name, location: this.location, website: this.website }; }
}

class Department {
  constructor({ department_id, name, university_id, university_name, faculty_count = 0 }) {
    Object.assign(this, { departmentId: department_id, name, universityId: university_id, universityName: university_name, facultyCount: faculty_count });
  }
  getDepartmentDetails() { return { id: this.departmentId, name: this.name, universityId: this.universityId }; }
}

class Course {
  constructor({ course_id, course_code, course_name, credit_hours, faculty_count = 0 }) {
    Object.assign(this, { courseId: course_id, courseCode: course_code, courseName: course_name, creditHours: credit_hours, facultyCount: faculty_count });
  }
  getCourseDetails() { return `${this.courseCode} — ${this.courseName} (${this.creditHours} cr.)`; }
}

class Faculty {
  constructor(row, courses = []) {
    this.facultyId = row.faculty_id;
    this.name = row.name;
    this.email = row.email;
    this.designation = row.designation;
    this.departmentId = row.department_id;
    this.departmentName = row.department_name;
    this.universityId = row.university_id;
    this.universityName = row.university_name;
    this.areaOfExpertise = row.area_of_expertise;
    this.professionalInterest = row.professional_interest;
    this.photo = row.photo;
    this.courses = courses;
  }
  get initials() {
    return this.name.replace(/^(Prof\.|Dr\.|Eng\.)\s*/i, '').split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  }
  get expertiseTags() { return (this.areaOfExpertise || '').split(',').map(s => s.trim()).filter(Boolean); }
  getFacultyDetails() {
    return {
      id: this.facultyId, name: this.name, email: this.email, designation: this.designation,
      university: this.universityName, department: this.departmentName,
      areaOfExpertise: this.areaOfExpertise, professionalInterest: this.professionalInterest,
      courses: this.courses.map(c => ({ code: c.courseCode, name: c.courseName })), photo: this.photo,
    };
  }
}

class Admin {
  constructor({ admin_id, username }) { this.adminId = admin_id; this.username = username; }
}

module.exports = { University, Department, Course, Faculty, Admin };
