/** Public directory: faculty list (FR-4.x), search (FR-5.x) and profile. No login needed. */
const universityRepository = require('../repositories/UniversityRepository');
const facultyRepository = require('../repositories/FacultyRepository');

// The five "Search by" options from FR-5.1
const FILTERS = [
  { key: 'name', label: 'Name' },
  { key: 'department', label: 'Department' },
  { key: 'course', label: 'Courses Taught' },
  { key: 'expertise', label: 'Area of Expertise' },
  { key: 'interest', label: 'Professional Interest' },
];

class DirectoryController {
  home(req, res) {
    res.render('directory/home', { title: 'Faculty Directory', universities: universityRepository.findAll(), filters: FILTERS });
  }

  list(req, res) {
    const criteria = {
      universityId: Number(req.query.university) || 0,
      departmentId: Number(req.query.department) || 0,
      filter: FILTERS.some(f => f.key === req.query.filter) ? req.query.filter : 'name',
      keyword: typeof req.query.q === 'string' ? req.query.q.trim() : '',
    };
    res.render('directory/list', {
      title: 'Faculty Directory',
      criteria,
      results: facultyRepository.search(criteria),
      universities: universityRepository.findAll(),
      departments: universityRepository.getDepartments(),
      filters: FILTERS,
    });
  }

  profile(req, res, next) {
    const faculty = facultyRepository.findById(Number(req.params.id));
    if (!faculty) return next(); // shows the 404 page
    res.render('directory/profile', { title: faculty.name, faculty });
  }
}

module.exports = new DirectoryController();
