/** Input validation (FR-2.3, NFR security). Each validator returns { data, errors }. */
const universityRepository = require('../../repositories/UniversityRepository');
const facultyRepository = require('../../repositories/FacultyRepository');
const courseRepository = require('../../repositories/CourseRepository');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/[^\s]+$/i;
const clean = v => (typeof v === 'string' ? v.trim() : '');
const toIdList = v => [].concat(v || []).map(Number).filter(n => Number.isInteger(n) && n > 0);

function validateFaculty(body, { exceptId = 0 } = {}) {
  const data = {
    name: clean(body.name),
    email: clean(body.email).toLowerCase(),
    designation: clean(body.designation),
    departmentId: Number(body.departmentId) || 0,
    areaOfExpertise: clean(body.areaOfExpertise),
    professionalInterest: clean(body.professionalInterest),
    courseIds: toIdList(body.courseIds),
  };
  const errors = {};
  if (data.name.length < 3) errors.name = 'Name is required (at least 3 characters).';
  else if (data.name.length > 100) errors.name = 'Name must be 100 characters or fewer.';
  if (!EMAIL_RE.test(data.email)) errors.email = 'A valid email address is required.';
  else if (facultyRepository.emailExists(data.email, exceptId)) errors.email = 'A faculty member with this email already exists.';
  if (!data.designation) errors.designation = 'Designation is required.';
  if (!data.departmentId || !universityRepository.findDepartment(data.departmentId)) errors.departmentId = 'Choose a valid university and department.';
  if (!data.areaOfExpertise) errors.areaOfExpertise = 'Area of expertise is required.';
  return { data, errors };
}

function validateUniversity(body) {
  const data = { name: clean(body.name), location: clean(body.location), website: clean(body.website) };
  const errors = {};
  if (data.name.length < 3) errors.name = 'University name is required.';
  else if (universityRepository.existsByName(data.name)) errors.name = 'This university already exists.';
  if (!data.location) errors.location = 'Location is required.';
  if (data.website && !URL_RE.test(data.website)) errors.website = 'Website must start with http:// or https://';
  return { data, errors };
}

function validateDepartment(body) {
  const data = { name: clean(body.name), universityId: Number(body.universityId) || 0 };
  const errors = {};
  if (!data.universityId || !universityRepository.findById(data.universityId)) errors.universityId = 'Choose a university.';
  if (data.name.length < 2) errors.deptName = 'Department name is required.';
  else if (data.universityId && universityRepository.departmentExists(data.name, data.universityId)) errors.deptName = 'This department already exists in that university.';
  return { data, errors };
}

function validateCourse(body) {
  const data = { courseCode: clean(body.courseCode).toUpperCase(), courseName: clean(body.courseName), creditHours: Number(body.creditHours) };
  const errors = {};
  if (!/^[A-Z]{2,5}\s?\d{3,4}$/.test(data.courseCode)) errors.courseCode = 'Course code like CS101 or CS 101.';
  else if (courseRepository.existsByCode(data.courseCode)) errors.courseCode = 'This course code already exists.';
  if (data.courseName.length < 3) errors.courseName = 'Course name is required.';
  if (!Number.isInteger(data.creditHours) || data.creditHours < 1 || data.creditHours > 6) errors.creditHours = 'Credit hours must be 1–6.';
  return { data, errors };
}

const hasErrors = e => Object.keys(e).length > 0;

module.exports = { validateFaculty, validateUniversity, validateDepartment, validateCourse, hasErrors };
