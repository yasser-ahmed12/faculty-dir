/**
 * Express application factory — wires the MVC layers together.
 * View = EJS templates + Bootstrap 5, Controller = src/controllers, Model = src/models + src/repositories.
 */
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');
const { publicRouter, adminRouter } = require('./routes');
const { viewLocals } = require('./middleware/auth');

function createApp() {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Basic security headers
  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
    next();
  });

  const nm = path.join(__dirname, '..', 'node_modules');
  app.use('/vendor/bootstrap', express.static(path.join(nm, 'bootstrap', 'dist')));
  app.use('/vendor/bootstrap-icons', express.static(path.join(nm, 'bootstrap-icons', 'font')));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.use(session({
    name: 'fsd.sid',
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 2 * 60 * 60 * 1000 },
  }));
  app.use(viewLocals);

  app.use('/', publicRouter);
  app.use('/admin', adminRouter);

  app.use((req, res) => res.status(404).render('error', { title: 'Not found', code: 404, message: "We couldn't find that page or faculty member." }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    console.error(err);
    const code = err.code === 'LIMIT_FILE_SIZE' ? 413 : 500;
    res.status(code).render('error', { title: 'Error', code, message: code === 413 ? 'Photo must be 2 MB or smaller.' : 'Something went wrong. Please try again.' });
  });
  return app;
}

module.exports = { createApp };
