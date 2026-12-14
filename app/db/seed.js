/**
 * Demo data. Faculty names are fictional. Run `npm run seed` to reset the database.
 * Demo admin login:  username "admin"  /  password "Admin@123"
 */
const Database = require('../src/config/Database');
const adminRepository = require('../src/repositories/AdminRepository');
const universityRepository = require('../src/repositories/UniversityRepository');
const courseRepository = require('../src/repositories/CourseRepository');
const facultyRepository = require('../src/repositories/FacultyRepository');

const UNIVERSITIES = [
  { name: 'Beni-Suef University', location: 'Beni Suef, Egypt', website: 'https://www.bsu.edu.eg', departments: ['Computer Science', 'Information Systems', 'Artificial Intelligence'] },
  { name: 'Cairo University', location: 'Giza, Egypt', website: 'https://cu.edu.eg', departments: ['Computer Science', 'Information Technology', 'Operations Research'] },
  { name: 'Ain Shams University', location: 'Cairo, Egypt', website: 'https://www.asu.edu.eg', departments: ['Computer Systems', 'Scientific Computing', 'Information Systems'] },
  { name: 'Helwan University', location: 'Helwan, Egypt', website: 'https://www.helwan.edu.eg', departments: ['Software Engineering', 'Computer Science'] },
];

const COURSES = [
  ['CS101', 'Introduction to Programming', 3], ['CS201', 'Data Structures', 3], ['CS301', 'Algorithms Analysis', 3],
  ['CS341', 'Operating Systems', 3], ['CS352', 'Computer Networks', 3], ['IS211', 'Database Systems', 3],
  ['IS312', 'Systems Analysis & Design', 3], ['SE301', 'Software Engineering', 3], ['SE411', 'Software Testing', 3],
  ['AI301', 'Artificial Intelligence', 3], ['AI412', 'Machine Learning', 3], ['AI421', 'Deep Learning', 3],
  ['AI431', 'Natural Language Processing', 3], ['CS461', 'Computer Vision', 3], ['IT331', 'Web Development', 3],
  ['IT441', 'Cloud Computing', 3], ['CS471', 'Information Security', 3], ['OR201', 'Linear Programming', 3],
];

// [university, department, name, designation, expertise, interest, course codes]
const FACULTY = [
  ['Beni-Suef University', 'Computer Science', 'Prof. Hesham Abdelrahman', 'Professor', 'Algorithms, Graph Theory', 'Parallel algorithms for large graphs', ['CS201', 'CS301']],
  ['Beni-Suef University', 'Computer Science', 'Dr. Mariam El-Sayed', 'Associate Professor', 'Computer Networks, IoT', 'Low-power sensor networks for smart farming', ['CS352', 'IT441']],
  ['Beni-Suef University', 'Computer Science', 'Dr. Omar Fathy', 'Lecturer', 'Information Security, Cryptography', 'Post-quantum cryptography', ['CS471', 'CS101']],
  ['Beni-Suef University', 'Information Systems', 'Prof. Nadia Kamal', 'Professor', 'Database Systems, Data Warehousing', 'Query optimisation in distributed databases', ['IS211', 'IS312']],
  ['Beni-Suef University', 'Information Systems', 'Dr. Youssef Hamdy', 'Assistant Professor', 'Business Intelligence, Data Mining', 'Decision support for healthcare', ['IS312']],
  ['Beni-Suef University', 'Artificial Intelligence', 'Dr. Salma Mostafa', 'Associate Professor', 'Machine Learning, Deep Learning', 'Medical image analysis', ['AI412', 'AI421']],
  ['Beni-Suef University', 'Artificial Intelligence', 'Dr. Karim Abdelaziz', 'Lecturer', 'Natural Language Processing', 'Arabic language models', ['AI431', 'AI301']],
  ['Cairo University', 'Computer Science', 'Prof. Laila Farouk', 'Professor', 'Operating Systems, Distributed Systems', 'Fault-tolerant cloud platforms', ['CS341', 'IT441']],
  ['Cairo University', 'Computer Science', 'Dr. Tarek Mansour', 'Associate Professor', 'Computer Vision, Image Processing', 'Autonomous driving perception', ['CS461', 'AI421']],
  ['Cairo University', 'Computer Science', 'Dr. Rania Adel', 'Assistant Professor', 'Software Engineering, Software Testing', 'Automated test generation', ['SE301', 'SE411']],
  ['Cairo University', 'Information Technology', 'Dr. Ahmed Samir', 'Lecturer', 'Web Development, Cloud Computing', 'Serverless architectures', ['IT331', 'IT441']],
  ['Cairo University', 'Information Technology', 'Dr. Heba Nabil', 'Associate Professor', 'Computer Networks, Network Security', 'Software-defined networking', ['CS352', 'CS471']],
  ['Cairo University', 'Operations Research', 'Prof. Mohamed Zaki', 'Professor', 'Optimisation, Linear Programming', 'Supply-chain optimisation', ['OR201']],
  ['Ain Shams University', 'Computer Systems', 'Dr. Yasmine Hassan', 'Associate Professor', 'Embedded Systems, IoT', 'Edge AI on microcontrollers', ['CS341', 'CS352']],
  ['Ain Shams University', 'Computer Systems', 'Dr. Khaled Ibrahim', 'Lecturer', 'Computer Architecture, Parallel Computing', 'GPU acceleration', ['CS101', 'CS301']],
  ['Ain Shams University', 'Scientific Computing', 'Prof. Amira Soliman', 'Professor', 'Machine Learning, Bioinformatics', 'Protein structure prediction', ['AI412', 'AI301']],
  ['Ain Shams University', 'Scientific Computing', 'Dr. Mahmoud Reda', 'Assistant Professor', 'Data Science, Statistics', 'Explainable AI', ['AI412']],
  ['Ain Shams University', 'Information Systems', 'Dr. Dina Lotfy', 'Associate Professor', 'Database Systems, Big Data', 'Real-time data pipelines', ['IS211', 'IT441']],
  ['Helwan University', 'Software Engineering', 'Dr. Sherif Gamal', 'Associate Professor', 'Software Architecture, Design Patterns', 'Microservices migration', ['SE301', 'IS312']],
  ['Helwan University', 'Software Engineering', 'Dr. Noha Wael', 'Lecturer', 'Software Testing, Quality Assurance', 'Mutation testing', ['SE411', 'CS101']],
  ['Helwan University', 'Computer Science', 'Prof. Ibrahim Saad', 'Professor', 'Artificial Intelligence, Robotics', 'Multi-robot coordination', ['AI301', 'CS461']],
  ['Helwan University', 'Computer Science', 'Dr. Aya Hosny', 'Assistant Professor', 'Human-Computer Interaction, Web Development', 'Accessible user interfaces', ['IT331', 'SE301']],
];

const emailOf = (name, uni) => {
  const parts = name.replace(/^(Prof\.|Dr\.)\s*/, '').toLowerCase().split(' ');
  const domain = { 'Beni-Suef University': 'fcai.bsu.edu.eg', 'Cairo University': 'fci.cu.edu.eg', 'Ain Shams University': 'cis.asu.edu.eg', 'Helwan University': 'fci.helwan.edu.eg' }[uni];
  return `${parts[0]}.${parts[parts.length - 1]}@${domain}`.replace(/[^a-z0-9.@-]/g, '');
};

function seed({ quiet = false } = {}) {
  const db = Database.getInstance();
  db.connection.exec('DELETE FROM faculty_courses; DELETE FROM faculty; DELETE FROM courses; DELETE FROM departments; DELETE FROM universities; DELETE FROM admins;');
  adminRepository.create('admin', 'Admin@123');

  const deptIds = {};
  for (const u of UNIVERSITIES) {
    const uid = universityRepository.create(u);
    for (const d of u.departments) deptIds[`${u.name}|${d}`] = universityRepository.createDepartment({ name: d, universityId: uid });
  }
  const courseIds = {};
  for (const [courseCode, courseName, creditHours] of COURSES) courseIds[courseCode] = courseRepository.create({ courseCode, courseName, creditHours });

  for (const [uni, dept, name, designation, areaOfExpertise, professionalInterest, codes] of FACULTY) {
    facultyRepository.create({
      name, designation, areaOfExpertise, professionalInterest,
      email: emailOf(name, uni), departmentId: deptIds[`${uni}|${dept}`], courseIds: codes.map(c => courseIds[c]),
    });
  }
  if (!quiet) console.log(`Seeded ${UNIVERSITIES.length} universities, ${Object.keys(deptIds).length} departments, ${COURSES.length} courses, ${FACULTY.length} faculty. Admin: admin / Admin@123`);
}

if (require.main === module) seed();
module.exports = { seed, FACULTY, UNIVERSITIES, COURSES };
