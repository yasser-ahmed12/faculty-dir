/** Add universities, departments (FR-2.1) and courses (FR-2.2). Admin only. */
const universityRepository = require('../repositories/UniversityRepository');
const courseRepository = require('../repositories/CourseRepository');
const { validateUniversity, validateDepartment, validateCourse, hasErrors } = require('../services/validation/validators');

class AdminCatalogController {
  universities(req, res, extra = {}) {
    res.status(extra.status || 200).render('admin/universities', {
      title: 'Universities & Departments',
      universities: universityRepository.findAll(),
      departments: universityRepository.getDepartments(),
      errors: {}, values: {}, ...extra,
    });
  }

  createUniversity(req, res) {
    const { data, errors } = validateUniversity(req.body);
    if (hasErrors(errors)) return this.universities(req, res, { errors, values: data, status: 422 });
    universityRepository.create(data);
    req.flash('success', `University "${data.name}" was added.`);
    res.redirect('/admin/universities');
  }

  createDepartment(req, res) {
    const { data, errors } = validateDepartment(req.body);
    if (hasErrors(errors)) return this.universities(req, res, { errors, values: { deptName: data.name, universityId: data.universityId }, status: 422 });
    universityRepository.createDepartment(data);
    req.flash('success', `Department "${data.name}" was added.`);
    res.redirect('/admin/universities');
  }

  courses(req, res, extra = {}) {
    res.status(extra.status || 200).render('admin/courses', { title: 'Courses', courses: courseRepository.findAll(), errors: {}, values: {}, ...extra });
  }

  createCourse(req, res) {
    const { data, errors } = validateCourse(req.body);
    if (hasErrors(errors)) return this.courses(req, res, { errors, values: data, status: 422 });
    courseRepository.create(data);
    req.flash('success', `Course ${data.courseCode} was added.`);
    res.redirect('/admin/courses');
  }
}

module.exports = new AdminCatalogController();
