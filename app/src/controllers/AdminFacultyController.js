/** Add faculty (FR-2.2, FR-2.3) and manage faculty (FR-3.1 – FR-3.4). Admin only. */
const universityRepository = require('../repositories/UniversityRepository');
const facultyRepository = require('../repositories/FacultyRepository');
const courseRepository = require('../repositories/CourseRepository');
const { validateFaculty, hasErrors } = require('../services/validation/validators');

const formOptions = () => ({ universities: universityRepository.findAll(), departments: universityRepository.getDepartments(), courses: courseRepository.findAll() });

class AdminFacultyController {
  index(req, res) {
    res.render('admin/faculty-index', { title: 'Manage Faculty', faculty: facultyRepository.search({}) });
  }

  newForm(req, res) {
    res.render('admin/faculty-form', { title: 'Add Faculty', mode: 'create', values: { courseIds: [] }, errors: {}, ...formOptions() });
  }

  create(req, res) {
    const { data, errors } = validateFaculty(req.body);
    if (req.file) data.photo = '/uploads/' + req.file.filename;
    if (hasErrors(errors)) {
      return res.status(422).render('admin/faculty-form', { title: 'Add Faculty', mode: 'create', values: data, errors, ...formOptions() });
    }
    facultyRepository.create(data);
    req.flash('success', `${data.name} was added.`);
    res.redirect('/admin/faculty');
  }

  editForm(req, res, next) {
    const f = facultyRepository.findById(Number(req.params.id));
    if (!f) return next();
    const values = { ...f, courseIds: f.courses.map(c => c.courseId) };
    res.render('admin/faculty-form', { title: 'Edit Faculty', mode: 'edit', faculty: f, values, errors: {}, ...formOptions() });
  }

  update(req, res, next) {
    const id = Number(req.params.id);
    const f = facultyRepository.findById(id);
    if (!f) return next();
    const { data, errors } = validateFaculty(req.body, { exceptId: id });
    if (req.file) data.photo = '/uploads/' + req.file.filename;
    if (hasErrors(errors)) {
      return res.status(422).render('admin/faculty-form', { title: 'Edit Faculty', mode: 'edit', faculty: f, values: data, errors, ...formOptions() });
    }
    facultyRepository.update(id, data);
    req.flash('success', `${data.name} was updated.`);
    res.redirect('/admin/faculty');
  }

  destroy(req, res) {
    facultyRepository.delete(Number(req.params.id));
    req.flash('success', 'Faculty member was deleted.');
    res.redirect('/admin/faculty');
  }
}

module.exports = new AdminFacultyController();
