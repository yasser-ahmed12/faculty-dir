/**
 * Middleware chain (CHAIN OF RESPONSIBILITY): each handler either passes the
 * request on with next() or ends it. requireAdmin enforces FR-1.2 / RBAC.
 */
function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next();
  if (req.path.startsWith('/api') || req.xhr) return res.status(401).json({ error: 'Authentication required' });
  req.session.returnTo = req.originalUrl;
  return res.redirect('/admin/login');
}

/** Exposes session data and one-shot flash messages to every view. */
function viewLocals(req, res, next) {
  res.locals.admin = req.session.admin || null;
  res.locals.flash = req.session.flash || null;
  res.locals.currentPath = req.path;
  delete req.session.flash;
  req.flash = (type, message) => { req.session.flash = { type, message }; };
  next();
}

module.exports = { requireAdmin, viewLocals };
