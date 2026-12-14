# Discussion notes — likely questions and short answers

**Why MVC?** Pages (Views, `app/src/views`), request handling (Controllers, `app/src/controllers`) and data (Models + Repositories) are kept apart, so a page can change without touching the database code.

**Which design patterns did you use?**
- *Singleton* — `Database.getInstance()` in `app/src/config/Database.js` returns the one shared database connection.
- *Repository* — every SQL statement lives in `app/src/repositories`; controllers never write SQL.
- *MVC* — the overall structure.

**How does search work?** `FacultyRepository.search()` builds one SQL query. Each "Search by" option (Name, Department, Courses Taught, Area of Expertise, Professional Interest) maps to one `LIKE ?` condition. University and department filters are added with `AND`, so they combine (FR-5.2).

**How do you stop SQL injection?** Every query uses `?` placeholders; what the user types is passed as a parameter, never pasted into the SQL text.

**How are passwords stored?** As bcrypt hashes (`AdminRepository`). Login compares with `bcrypt.compareSync`.

**How is the admin area protected?** `adminRouter.use(requireAdmin)` — every admin page after `/login` redirects to the login page if there is no admin session (FR-1.2).

**How does delete confirmation work?** The delete form has `onsubmit="return confirm(...)"`, so the browser asks before deleting (FR-3.3).

**Why do changes appear immediately (FR-3.4)?** Public pages and admin pages read the same database on every request.

**Many-to-many?** Faculty ↔ Course through the `faculty_courses` table.

**How did you test?** 24 test cases (`npm test` in the `app` folder), one or more per requirement, also run by hand in the browser.

**SSD vs sequence diagram?** An SSD shows the system as one black box (actor ↔ system); the sequence diagram shows the objects inside (controller, repository, database).

**Demo order:** Home → choose a university → Search by Area of Expertise "Machine Learning" → open a profile → search "zzz" ("No faculty found") → Admin login with a wrong password → correct login → Add faculty with an empty form → add a real one → edit → delete (confirm) → logout.
