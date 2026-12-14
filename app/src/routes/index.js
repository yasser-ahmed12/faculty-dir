const express = require('express');
const directory = require('../controllers/DirectoryController');
const auth = require('../controllers/AuthController');
const faculty = require('../controllers/AdminFacultyController');
const catalog = require('../controllers/AdminCatalogController');
const { requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public pages — no login needed (FR-4.1)
const publicRouter = express.Router();
publicRouter.get('/', (req, res) => directory.home(req, res));
publicRouter.get('/faculty', (req, res) => directory.list(req, res));
publicRouter.get('/faculty/:id', (req, res, next) => directory.profile(req, res, next));

// Admin pages — everything after requireAdmin needs a login (FR-1.2)
const adminRouter = express.Router();
adminRouter.get('/login', (req, res) => auth.showLogin(req, res));
adminRouter.post('/login', (req, res) => auth.login(req, res));
adminRouter.use(requireAdmin);
adminRouter.post('/logout', (req, res) => auth.logout(req, res));
adminRouter.get('/', (req, res) => res.redirect('/admin/faculty'));
adminRouter.get('/faculty', (req, res) => faculty.index(req, res));
adminRouter.get('/faculty/new', (req, res) => faculty.newForm(req, res));
adminRouter.post('/faculty', upload.single('photo'), (req, res) => faculty.create(req, res));
adminRouter.get('/faculty/:id/edit', (req, res, next) => faculty.editForm(req, res, next));
adminRouter.post('/faculty/:id', upload.single('photo'), (req, res, next) => faculty.update(req, res, next));
adminRouter.post('/faculty/:id/delete', (req, res) => faculty.destroy(req, res));
adminRouter.get('/universities', (req, res) => catalog.universities(req, res));
adminRouter.post('/universities', (req, res) => catalog.createUniversity(req, res));
adminRouter.post('/departments', (req, res) => catalog.createDepartment(req, res));
adminRouter.get('/courses', (req, res) => catalog.courses(req, res));
adminRouter.post('/courses', (req, res) => catalog.createCourse(req, res));

module.exports = { publicRouter, adminRouter };
