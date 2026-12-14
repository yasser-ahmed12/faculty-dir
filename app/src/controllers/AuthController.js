/** Admin login and logout (FR-1.1 – FR-1.3). */
const adminRepository = require('../repositories/AdminRepository');

class AuthController {
  showLogin(req, res) {
    if (req.session.admin) return res.redirect('/admin/faculty');
    res.render('admin/login', { title: 'Admin Login', error: null, username: '', loggedOut: req.query.loggedOut === '1' });
  }

  login(req, res) {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    const admin = adminRepository.verify(username, password);
    if (!admin) {
      return res.status(401).render('admin/login', { title: 'Admin Login', error: 'Invalid username or password.', username });
    }
    req.session.admin = { id: admin.adminId, username: admin.username };
    res.redirect('/admin/faculty');
  }

  logout(req, res) {
    req.session.destroy(() => res.redirect('/admin/login?loggedOut=1'));
  }
}

module.exports = new AuthController();
