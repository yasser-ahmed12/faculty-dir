const { createApp } = require('./src/app');
const adminRepository = require('./src/repositories/AdminRepository');
const { seed } = require('./db/seed');

// First run: create demo data and the default admin account.
if (adminRepository.count() === 0) seed();

const PORT = Number(process.env.PORT) || 3000;
createApp().listen(PORT, () => {
  console.log(`Online Faculty Staff Directory running at http://localhost:${PORT}`);
  console.log('Admin panel: http://localhost:' + PORT + '/admin  (see README for demo login)');
});
