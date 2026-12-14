// Shared content for the SRS, test report and Jira backlog.
// FR, NFR and use cases use the wording of the team's original SRS.

const MODULES = [
  { id: 'M1', name: 'Admin Authentication', desc: 'Admin logs in with username and password, admin pages are blocked without login, admin logs out.' },
  { id: 'M2', name: 'Add Faculty', desc: 'Admin adds universities, departments, courses and faculty members. Required fields and duplicates are checked.' },
  { id: 'M3', name: 'Manage Faculty', desc: 'Admin views all faculty, updates details and deletes a record after confirmation.' },
  { id: 'M4', name: 'Faculty List', desc: 'Users open the directory without login, choose a university and see its faculty.' },
  { id: 'M5', name: 'Refine / Search By', desc: 'Search by Name, Department, Courses Taught, Area of Expertise or Professional Interest; combine filters.' },
  { id: 'M6', name: 'Faculty Profile', desc: 'Shows name, designation, department, university, email, courses, expertise and interest.' },
];

// [id, module, requirement, title, preconditions, steps, test data, expected]
const TESTS = [
  ['TC-01', 'M1', 'FR-1.1', 'Login with valid username and password', 'Admin account exists', '1. Open Admin Login  2. Enter username and password  3. Click Sign in', 'admin / Admin@123', 'Manage Faculty page opens'],
  ['TC-02', 'M1', 'FR-1.1', 'Login with wrong password', 'Admin account exists', '1. Enter username and a wrong password  2. Click Sign in', 'admin / wrong', '“Invalid username or password” shown'],
  ['TC-03', 'M1', 'FR-1.2', 'Admin pages blocked without login', 'Not logged in', '1. Open /admin/faculty directly', '—', 'Redirected to the login page'],
  ['TC-04', 'M1', 'FR-1.3', 'Logout', 'Logged in', '1. Click Logout  2. Open /admin/faculty', '—', 'Login page shown; session ended'],
  ['TC-05', 'M2', 'FR-2.1', 'Add a university', 'Logged in', '1. Open Universities & Depts  2. Enter name and location  3. Click Add university', 'Minia University, Minia', 'University appears in the list'],
  ['TC-06', 'M2', 'FR-2.1', 'Add a department', 'Logged in', '1. Choose a university  2. Enter department name  3. Click Add department', 'Bioinformatics', 'Department appears under the university'],
  ['TC-07', 'M2', 'FR-2.2', 'Add a course', 'Logged in', '1. Open Courses  2. Enter code, name, credit hours  3. Click Add course', 'DS501, Big Data Analytics, 3', 'Course appears in the list'],
  ['TC-08', 'M2', 'FR-2.2', 'Register a new faculty member', 'Logged in', '1. Open Add Faculty  2. Fill all fields  3. Click Save', 'Dr. Test Person, test.person@uni.edu.eg', 'Success message; faculty appears in the list'],
  ['TC-09', 'M2', 'FR-2.3', 'Empty required fields rejected', 'Logged in', '1. Open Add Faculty  2. Click Save with an empty form', '(empty)', 'Error message under each required field'],
  ['TC-10', 'M2', 'FR-2.3', 'Duplicate faculty rejected', 'TC-08 done', '1. Add another faculty member with the same email', 'test.person@uni.edu.eg', '“already exists” message; not saved'],
  ['TC-11', 'M3', 'FR-3.1', 'View all faculty', 'Logged in', '1. Open Manage Faculty', '—', 'All 22 faculty members listed'],
  ['TC-12', 'M3', 'FR-3.2', 'Update faculty details', 'Logged in', '1. Click Edit  2. Change area of expertise  3. Save', 'Quantum Algorithms', 'Success message; new value saved'],
  ['TC-13', 'M3', 'FR-3.3', 'Delete with confirmation', 'Logged in', '1. Click Delete  2. Click OK in the confirmation prompt', '—', 'Prompt shown; record removed'],
  ['TC-14', 'M3', 'FR-3.4', 'Changes appear immediately', 'TC-12 done', '1. Open the faculty member’s public profile', '—', 'Profile shows the updated value'],
  ['TC-15', 'M4', 'FR-4.1', 'Open directory without login', 'Not logged in', '1. Open the home page and Browse Faculty', '—', 'Pages open with no login'],
  ['TC-16', 'M4', 'FR-4.2', 'Select a university', '—', '1. Click Cairo University on the home page', '—', 'Only Cairo University faculty listed'],
  ['TC-17', 'M6', 'FR-4.3', 'Open a faculty profile', '—', '1. Click Dr. Salma Mostafa', '—', 'Name, department, courses, expertise and interest shown'],
  ['TC-18', 'M5', 'FR-5.1', 'Search by Name', '—', '1. Search by: Name  2. Type “salma”  3. Apply', 'salma', 'Dr. Salma Mostafa shown'],
  ['TC-19', 'M5', 'FR-5.1', 'Search by Department', '—', '1. Search by: Department  2. Type “Software Engineering”', 'Software Engineering', 'Only Software Engineering faculty shown'],
  ['TC-20', 'M5', 'FR-5.1', 'Search by Courses Taught', '—', '1. Search by: Courses Taught  2. Type “CS201”', 'CS201', 'Faculty teaching CS201 shown'],
  ['TC-21', 'M5', 'FR-5.1', 'Search by Area of Expertise', '—', '1. Search by: Area of Expertise  2. Type “Computer Vision”', 'Computer Vision', 'Dr. Tarek Mansour shown'],
  ['TC-22', 'M5', 'FR-5.1', 'Search by Professional Interest', '—', '1. Search by: Professional Interest  2. Type “Arabic”', 'Arabic', 'Dr. Karim Abdelaziz shown'],
  ['TC-23', 'M5', 'FR-5.2', 'Combine filters', '—', '1. University: Beni-Suef  2. Department: Computer Science  3. Expertise “Networks”', '—', 'Dr. Mariam El-Sayed only'],
  ['TC-24', 'M5', 'FR-5.3', '“No faculty found” message', '—', '1. Search by Name “zzzzzz”', 'zzzzzz', '“No faculty found” shown'],
];

// [id, category, requirement] — original SRS section 4
const NFR = [
  ['NFR-1', 'Security', 'Admin passwords must be securely hashed before being stored in the database.'],
  ['NFR-2', 'Security', 'Role-Based Access Control (RBAC) must ensure public users have read-only access and only the Admin can create, update, or delete data.'],
  ['NFR-3', 'Security', 'All search inputs must be validated and use parameterized queries to prevent SQL injection.'],
  ['NFR-4', 'Security', 'All data transmissions must use encrypted communication through HTTPS.'],
  ['NFR-5', 'Performance', 'The system shall return search results within 2 seconds under standard internet connectivity.'],
  ['NFR-6', 'Performance', 'The faculty list page shall load within 3 seconds for up to 10,000 faculty records.'],
  ['NFR-7', 'Reliability', 'The database must provide persistent storage with scheduled backups to prevent loss of faculty data.'],
  ['NFR-8', 'Availability', 'The system should maintain 99.9% uptime availability.'],
  ['NFR-9', 'Usability', 'The user interface must be responsive across mobile devices, tablets, and desktop browsers.'],
  ['NFR-10', 'Usability', 'A user should be able to find a faculty member’s details in three steps or fewer.'],
];

// Original SRS section 5
const USE_CASES = [
  { id: 'UC_01', name: 'Search and View Faculty Details', actor: 'User (Student / Visitor)',
    pre: 'The user has opened the directory website. No registration or login is required.',
    main: ['The user opens the Faculty Directory home page.', 'The user selects a university, or keeps “All Universities”.', 'The system displays the faculty list for the selection.',
      'The user chooses a filter (Name, Department, Courses Taught, Area of Expertise, or Professional Interest) and enters a keyword.', 'The system validates the input and runs the search query.',
      'The system displays the matching faculty members.', 'The user selects a faculty member and the system displays the full profile.'],
    alt: ['If no faculty member matches, the system shows “No faculty found” and the user can change the filter or keyword.'],
    post: 'The user has viewed the requested faculty details. No data is changed.' },
  { id: 'UC_02', name: 'Add Faculty', actor: 'Administrator (Admin)',
    pre: 'The Admin is logged in, and the target university and department exist.',
    main: ['The Admin opens the dashboard and selects Add Faculty.', 'The system displays the faculty registration form.',
      'The Admin enters name, email, designation, university, department, courses, area of expertise, professional interest, and photo.', 'The system validates required fields and checks for duplicates.',
      'The system saves the faculty record in the database.', 'The system confirms success and the new faculty member appears in the public directory.'],
    alt: [],
    post: 'The new faculty record is stored and searchable by all users.' },
];

// [id, requirement (original wording), priority, use case, module, tests] — grouped as in the original SRS section 3
const FR = [
  ['3.1 Admin Authentication', [
    ['FR-1.1', 'The system shall allow the Admin to log in using a valid username and password.', 'High', 'UC_02', 'M1', 'TC-01, TC-02'],
    ['FR-1.2', 'The system shall block access to all admin pages for any unauthenticated request.', 'High', 'UC_02', 'M1', 'TC-03'],
    ['FR-1.3', 'The system shall allow the Admin to log out and end the session.', 'High', 'UC_02', 'M1', 'TC-04'],
  ]],
  ['3.2 Add Faculty (Admin)', [
    ['FR-2.1', 'The Admin shall be able to add universities and their departments to the directory.', 'High', 'UC_02', 'M2', 'TC-05, TC-06'],
    ['FR-2.2', 'The Admin shall be able to register a new faculty member with name, email, designation, university, department, courses taught, area of expertise, professional interest, and photo.', 'High', 'UC_02', 'M2', 'TC-07, TC-08'],
    ['FR-2.3', 'The system shall validate required fields and reject duplicate faculty records before saving.', 'High', 'UC_02', 'M2', 'TC-09, TC-10'],
  ]],
  ['3.3 Manage Faculty (Admin)', [
    ['FR-3.1', 'The Admin shall be able to view a list of all registered faculty members.', 'High', '—', 'M3', 'TC-11'],
    ['FR-3.2', 'The Admin shall be able to update any faculty member’s details.', 'High', '—', 'M3', 'TC-12'],
    ['FR-3.3', 'The Admin shall be able to delete a faculty record after a confirmation prompt.', 'High', '—', 'M3', 'TC-13'],
    ['FR-3.4', 'All changes made by the Admin shall appear in the public directory immediately.', 'Medium', 'UC_02', 'M3', 'TC-14'],
  ]],
  ['3.4 Faculty List (User)', [
    ['FR-4.1', 'The system shall allow users to access the directory without registration or login.', 'High', 'UC_01', 'M4', 'TC-15'],
    ['FR-4.2', 'Users shall be able to select a university and view its faculty list.', 'High', 'UC_01', 'M4', 'TC-16'],
    ['FR-4.3', 'Users shall be able to open a faculty profile showing name, department, courses, area of expertise, and professional interest.', 'High', 'UC_01', 'M6', 'TC-17'],
  ]],
  ['3.5 Refine / Search By (User)', [
    ['FR-5.1', 'Users shall be able to search faculty by Name, Department, Courses Taught, Area of Expertise, or Professional Interest.', 'High', 'UC_01', 'M5', 'TC-18 – TC-22'],
    ['FR-5.2', 'Users shall be able to combine filters and refine results across one or all universities.', 'Medium', 'UC_01', 'M5', 'TC-23'],
    ['FR-5.3', 'The system shall display a clear “No faculty found” message when a search returns no results.', 'Medium', 'UC_01', 'M5', 'TC-24'],
  ]],
];

const SPRINTS = [
  ['Sprint 1', 'Analysis & design', 'SRS, use-case, activity, class diagrams, ERD'],
  ['Sprint 2', 'Core platform', 'Project setup, database, admin login, faculty list'],
  ['Sprint 3', 'Admin features', 'Add / manage faculty, universities, departments, courses'],
  ['Sprint 4', 'Search & testing', 'Search, responsive pages, test cases, poster'],
];

module.exports = { MODULES, TESTS, NFR, USE_CASES, FR, SPRINTS };
