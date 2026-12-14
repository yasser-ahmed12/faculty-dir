// Renders every UML diagram (Mermaid source below) to docs/diagrams/*.png and *.svg using local Chrome.
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer-core');

const OUT = path.join(__dirname, '..', 'docs', 'diagrams');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const D = {};

/* ---------------- Activity diagrams ---------------- */
const actStyle = `
  classDef start fill:#0f1e2e,stroke:#0f1e2e,color:#fff
  classDef act fill:#e3f3f1,stroke:#0d7d73,color:#0f1e2e,stroke-width:1.5px
  classDef dec fill:#fdf0db,stroke:#d48a1d,color:#5a3a06
  classDef err fill:#fde8e8,stroke:#c0392b,color:#7b1f17`;

D['03-activity-search'] = `flowchart TD
  S((●)):::start --> A1[Open Faculty Directory<br/>no login required]:::act
  A1 --> A2[Select university<br/>or keep All Universities]:::act
  A2 --> A3[System loads faculty list]:::act
  A3 --> Q1{Search / refine?}:::dec
  Q1 -- No --> A9
  Q1 -- Yes --> A4[Choose Search By: Name / Department /<br/>Course / Expertise / Interest / All]:::act
  A4 --> A5[Optionally pick a department]:::act
  A5 --> A6[Enter keyword]:::act
  A6 --> A7[Validate input, build strategy,<br/>run parameterised query]:::act
  A7 --> Q2{Results found?}:::dec
  Q2 -- No --> E1[Show 'No faculty found']:::err
  E1 --> A6
  Q2 -- Yes --> A8[Display matching faculty cards]:::act
  A8 --> A9[Select a faculty member]:::act
  A9 --> A10[View full profile: name, department,<br/>courses, expertise, interest, email]:::act
  A10 --> F((◉)):::start
${actStyle}`;

D['04-activity-add-faculty'] = `flowchart TD
  S((●)):::start --> L1[Enter username and password]:::act
  L1 --> Q0{Credentials valid?}:::dec
  Q0 -- No --> E0[Show 'Invalid username or password']:::err
  E0 --> L1
  Q0 -- Yes --> D1[Open admin panel]:::act
  D1 --> Q1{University and<br/>department exist?}:::dec
  Q1 -- No --> U1[Add university / add department]:::act
  U1 --> F1
  Q1 -- Yes --> F1[Open Add Faculty form]:::act
  F1 --> F2[Enter name, email, designation, university,<br/>department, expertise, interest, courses, photo]:::act
  F2 --> F3[Submit form]:::act
  F3 --> Q2{Required fields valid<br/>and email unique?}:::dec
  Q2 -- No --> E1[Highlight invalid fields<br/>keep entered values]:::err
  E1 --> F2
  Q2 -- Yes --> F4[Save faculty and course links<br/>in one transaction]:::act
  F4 --> F5[Show success message;<br/>record visible in public directory]:::act
  F5 --> F((◉)):::start
${actStyle}`;

D['05-activity-manage-faculty'] = `flowchart TD
  S((●)):::start --> M1[Admin opens Manage Faculty]:::act
  M1 --> M2[View all faculty records<br/>optionally filter by keyword / university]:::act
  M2 --> M3[Select a faculty record]:::act
  M3 --> Q1{Operation?}:::dec
  Q1 -- Update --> U1[Open pre-filled edit form]:::act
  U1 --> U2[Change details and save]:::act
  U2 --> Q2{Valid?}:::dec
  Q2 -- No --> E1[Show field errors]:::err
  E1 --> U2
  Q2 -- Yes --> U3[Update record]:::act
  Q1 -- Delete --> D1[Show confirmation dialog]:::act
  D1 --> Q3{Confirmed?}:::dec
  Q3 -- No --> M2
  Q3 -- Yes --> D2[Delete record and course links]:::act
  U3 --> R1[Public directory reflects change immediately]:::act
  D2 --> R1
  R1 --> Q4{More changes?}:::dec
  Q4 -- Yes --> M2
  Q4 -- No --> L1[Logout: session destroyed]:::act
  L1 --> F((◉)):::start
${actStyle}`;

/* ---------------- ERD ---------------- */
D['06-erd'] = `erDiagram
  UNIVERSITIES ||--o{ DEPARTMENTS : has
  DEPARTMENTS ||--o{ FACULTY : employs
  FACULTY ||--o{ FACULTY_COURSES : teaches
  COURSES ||--o{ FACULTY_COURSES : "taught in"
  UNIVERSITIES {
    INTEGER university_id PK
    TEXT name UK "NOT NULL"
    TEXT location "NOT NULL"
    TEXT website
  }
  DEPARTMENTS {
    INTEGER department_id PK
    TEXT name "NOT NULL, unique per university"
    INTEGER university_id FK
  }
  FACULTY {
    INTEGER faculty_id PK
    TEXT name "NOT NULL"
    TEXT email UK "NOT NULL"
    TEXT designation "NOT NULL"
    INTEGER department_id FK
    TEXT area_of_expertise "NOT NULL"
    TEXT professional_interest
    TEXT photo
    TEXT created_at
  }
  COURSES {
    INTEGER course_id PK
    TEXT course_code UK
    TEXT course_name "NOT NULL"
    INTEGER credit_hours "CHECK 1-6"
  }
  FACULTY_COURSES {
    INTEGER faculty_id PK,FK
    INTEGER course_id PK,FK
  }
  ADMINS {
    INTEGER admin_id PK
    TEXT username UK
    TEXT password_hash "bcrypt"
  }`;

/* ---------------- Domain class diagram (updated) ---------------- */
D['07-class-diagram'] = `classDiagram
  direction LR
  class Visitor {
    <<actor>>
    -sessionId : string
    -searchKeyword : string
    -filterBy : string
    -selectedUniversity : int
    +viewFacultyList()
    +searchFaculty()
    +refineSearch()
    +viewFacultyDetails()
  }
  class Admin {
    -adminId : int
    -username : string
    -passwordHash : string
    +login(username, password) bool
    +logout()
    +addUniversity(u : University)
    +addDepartment(d : Department)
    +addFaculty(f : Faculty)
    +updateFaculty(f : Faculty)
    +deleteFaculty(id : int)
    +addCourse(c : Course)
    +viewFacultyList() Faculty[]
  }
  class University {
    -universityId : int
    -name : string
    -location : string
    -website : string
    +getDepartments() Department[]
    +getUniversityDetails()
  }
  class Department {
    -departmentId : int
    -name : string
    -universityId : int
    +getFacultyList() Faculty[]
    +getDepartmentDetails()
  }
  class Faculty {
    -facultyId : int
    -name : string
    -email : string
    -designation : string
    -departmentId : int
    -areaOfExpertise : string
    -professionalInterest : string
    -photo : string
    +getFacultyDetails()
    +getCourses() Course[]
  }
  class Course {
    -courseId : int
    -courseCode : string
    -courseName : string
    -creditHours : int
    +getCourseDetails()
  }
  University "1" *-- "1..*" Department : has
  Department "1" o-- "0..*" Faculty : employs
  Faculty "0..*" -- "0..*" Course : teaches
  Admin "1" --> "0..*" Faculty : manages
  Admin "1" --> "0..*" University : manages
  Visitor "0..*" ..> "0..*" Faculty : searches
  Visitor "0..*" ..> "0..*" University : browses`;

/* ---------------- System Sequence Diagrams ---------------- */
D['08-ssd-search'] = `sequenceDiagram
  autonumber
  actor V as User (Student / Visitor)
  participant S as :FacultyDirectorySystem
  V->>S: openDirectory()
  S-->>V: universities
  V->>S: selectUniversity(universityId)
  S-->>V: facultyList
  loop refine until satisfied
    V->>S: search(filterBy, keyword, departmentId)
    alt matches found
      S-->>V: matchingFaculty[]
    else no matches
      S-->>V: "No faculty found"
    end
  end
  V->>S: viewFacultyDetails(facultyId)
  S-->>V: profile (name, department, courses, expertise, interest)`;

D['09-ssd-admin'] = `sequenceDiagram
  autonumber
  actor A as Admin
  participant S as :FacultyDirectorySystem
  A->>S: login(username, password)
  alt invalid
    S-->>A: error "Invalid username or password"
  else valid
    S-->>A: Manage Faculty page
  end
  A->>S: addUniversity(name, location, website)
  S-->>A: confirmation
  A->>S: addDepartment(universityId, name)
  S-->>A: confirmation
  A->>S: addFaculty(name, email, designation, departmentId, expertise, interest, courses, photo)
  alt validation fails
    S-->>A: fieldErrors
  else ok
    S-->>A: "added and visible in directory"
  end
  A->>S: updateFaculty(facultyId, details)
  S-->>A: confirmation
  A->>S: deleteFaculty(facultyId)
  S-->>A: confirmation prompt
  A->>S: confirmDelete()
  S-->>A: "deleted"
  A->>S: logout()
  S-->>A: login page`;

/* ---------------- Detailed sequence diagrams ---------------- */
D['10-seq-search'] = `sequenceDiagram
  autonumber
  actor V as Visitor
  participant B as Browser (View)
  participant R as Router
  participant C as DirectoryController
  participant FR as FacultyRepository
  participant DB as Database (Singleton)
  V->>B: choose "Area of Expertise", type "Machine Learning"
  B->>R: GET /faculty?university=1&filter=expertise&q=Machine Learning
  R->>C: list(req, res)
  C->>FR: search(criteria)
  FR->>FR: pick condition for "expertise": f.area_of_expertise LIKE ?
  FR->>DB: prepare(SELECT … WHERE …).all(params)
  DB-->>FR: rows
  FR->>FR: hydrate rows → Faculty objects (+ courses)
  FR-->>C: Faculty[]
  alt results.length = 0
    C->>B: render list.ejs with "No faculty found"
  else results
    C->>B: render list.ejs with faculty cards
  end
  B-->>V: results page`;

D['11-seq-add-faculty'] = `sequenceDiagram
  autonumber
  actor A as Admin
  participant B as Browser (View)
  participant MW as requireAdmin
  participant UP as upload (multer)
  participant C as AdminFacultyController
  participant VAL as validateFaculty
  participant FR as FacultyRepository
  participant DB as Database
  A->>B: fill Add Faculty form, Save
  B->>MW: POST /admin/faculty (multipart)
  alt no admin session
    MW-->>B: 302 → /admin/login
  else authenticated
    MW->>UP: next()
    UP->>UP: accept image ≤ 2 MB, store file
    UP->>C: create(req, res)
    C->>VAL: validateFaculty(body)
    VAL->>FR: emailExists(email)
    FR-->>VAL: false
    VAL-->>C: { data, errors }
    alt errors
      C-->>B: 422 re-render form with messages
    else valid
      C->>FR: create(data)
      FR->>DB: BEGIN
      FR->>DB: INSERT faculty
      FR->>DB: INSERT faculty_courses (each course)
      FR->>DB: COMMIT
      C-->>B: 302 → /admin/faculty + success message
    end
  end
  B-->>A: success message`;

D['12-seq-login-delete'] = `sequenceDiagram
  autonumber
  actor A as Admin
  participant B as Browser
  participant AC as AuthController
  participant AR as AdminRepository
  participant MW as requireAdmin
  participant FC as AdminFacultyController
  participant FR as FacultyRepository
  A->>B: enter username + password
  B->>AC: POST /admin/login
  AC->>AR: verify(username, password)
  AR->>AR: bcrypt.compare(password, hash)
  alt invalid
    AR-->>AC: null
    AC-->>B: 401 "Invalid username or password"
  else valid
    AR-->>AC: Admin
    AC->>AC: regenerate session, store admin
    AC-->>B: 302 → /admin
  end
  A->>B: click Delete on a faculty row
  B->>B: show confirmation modal
  A->>B: Yes, delete
  B->>MW: POST /admin/faculty/7/delete
  MW->>FC: destroy(req, res)
  FC->>FR: findById(7)
  FR-->>FC: Faculty
  FC->>FR: delete(7)
  FR-->>FC: 1 row
  FC-->>B: 302 → /admin/faculty + "deleted" flash
  A->>B: Logout
  B->>AC: POST /admin/logout
  AC-->>B: session destroyed, 302 → /admin/login`;

/* ---------------- System architecture ---------------- */
/* ---------------- Implementation class diagram (MVC) ---------------- */
D['14-mvc-class-diagram'] = `classDiagram
  direction TB
  namespace View {
    class HomeView {
      <<EJS view>>
      +template : home.ejs
    }
    class ListView {
      <<EJS view>>
      +template : list.ejs
    }
    class ProfileView {
      <<EJS view>>
      +template : profile.ejs
    }
    class AdminViews {
      <<EJS view>>
      +template : login, faculty-index, faculty-form, universities, courses
    }
  }
  namespace Controller {
    class DirectoryController {
      +home(req, res)
      +list(req, res)
      +profile(req, res, next)
    }
    class AuthController {
      +showLogin(req, res)
      +login(req, res)
      +logout(req, res)
    }
    class AdminFacultyController {
      +index(req, res)
      +newForm(req, res)
      +create(req, res)
      +editForm(req, res, next)
      +update(req, res, next)
      +destroy(req, res)
    }
    class AdminCatalogController {
      +universities(req, res)
      +createUniversity(req, res)
      +createDepartment(req, res)
      +courses(req, res)
      +createCourse(req, res)
    }
  }
  namespace Model {
    class Database {
      <<Singleton>>
      -instance$ : Database
      +connection : DatabaseSync
      +getInstance()$ Database
      +transaction(fn)
    }
    class FacultyRepository {
      <<Repository>>
      +findById(id) Faculty
      +search(criteria) Faculty[]
      +create(data) int
      +update(id, data) int
      +delete(id) int
      +emailExists(email, exceptId) bool
    }
    class UniversityRepository {
      <<Repository>>
      +findAll() University[]
      +findById(id) University
      +create(data) int
      +getDepartments(universityId) Department[]
      +createDepartment(data) int
    }
    class CourseRepository {
      <<Repository>>
      +findAll() Course[]
      +findByFaculty(id) Course[]
      +create(data) int
    }
    class AdminRepository {
      <<Repository>>
      +create(username, password) int
      +verify(username, password) Admin
    }
    class Faculty {
      <<entity>>
    }
    class University {
      <<entity>>
    }
    class Course {
      <<entity>>
    }
  }
  DirectoryController ..> HomeView : renders
  DirectoryController ..> ListView : renders
  DirectoryController ..> ProfileView : renders
  AuthController ..> AdminViews : renders
  AdminFacultyController ..> AdminViews : renders
  AdminCatalogController ..> AdminViews : renders
  DirectoryController --> FacultyRepository
  DirectoryController --> UniversityRepository
  AuthController --> AdminRepository
  AdminFacultyController --> FacultyRepository
  AdminCatalogController --> UniversityRepository
  AdminCatalogController --> CourseRepository
  FacultyRepository --> Database
  UniversityRepository --> Database
  CourseRepository --> Database
  AdminRepository --> Database
  FacultyRepository ..> Faculty : returns
  UniversityRepository ..> University : returns
  CourseRepository ..> Course : returns`;

/* ---------------- Object diagram ---------------- */
const ob = (title, attrs) => `"<div style='text-align:left;white-space:nowrap'><b><u>${title}</u></b><hr/>${attrs.join('<br/>').replace(/"/g, '#quot;')}</div>"`;
D['15-object-diagram'] = `flowchart LR
  U[${ob('bsu : University', ['universityId = 1', 'name = "Beni-Suef University"', 'location = "Beni Suef, Egypt"'])}]
  D1[${ob('ai : Department', ['departmentId = 3', 'name = "Artificial Intelligence"', 'universityId = 1'])}]
  D2[${ob('cs : Department', ['departmentId = 1', 'name = "Computer Science"', 'universityId = 1'])}]
  F1[${ob('salma : Faculty', ['facultyId = 6', 'name = "Dr. Salma Mostafa"', 'designation = "Associate Professor"', 'areaOfExpertise = "Machine Learning, Deep Learning"'])}]
  F2[${ob('karim : Faculty', ['facultyId = 7', 'name = "Dr. Karim Abdelaziz"', 'designation = "Lecturer"', 'areaOfExpertise = "Natural Language Processing"'])}]
  C1[${ob('ml : Course', ['courseCode = "AI412"', 'courseName = "Machine Learning"', 'creditHours = 3'])}]
  C2[${ob('dl : Course', ['courseCode = "AI421"', 'courseName = "Deep Learning"', 'creditHours = 3'])}]
  C3[${ob('nlp : Course', ['courseCode = "AI431"', 'courseName = "Natural Language Processing"', 'creditHours = 3'])}]
  A[${ob('admin : Admin', ['adminId = 1', 'username = "admin"'])}]
  U --- D1
  U --- D2
  D1 --- F1
  D1 --- F2
  F1 --- C1
  F1 --- C2
  F2 --- C3
  A -. manages .- F1
  A -. manages .- F2
  classDef obj fill:#ffffff,stroke:#0d7d73,stroke-width:1.5px,color:#0f1e2e,text-align:left
  class U,D1,D2,F1,F2,C1,C2,C3,A obj`;

/* ---------------- Communication diagram ---------------- */
D['16-communication-diagram'] = `flowchart LR
  V((Visitor))
  B[":Browser"]
  C[":DirectoryController"]
  FR[":FacultyRepository"]
  DB[(":Database")]
  V -- "1: search('expertise', 'Machine Learning')" --> B
  B -- "2: GET /faculty?filter=expertise&q=…" --> C
  C -- "3: search(criteria)" --> FR
  FR -- "4: all(sql, params)" --> DB
  C -- "5: render(list.ejs, results)" --> B
  B -- "6: show results / 'No faculty found'" --> V
  classDef obj fill:#e3f3f1,stroke:#0d7d73,color:#0f1e2e
  class B,C,FR,DB obj`;

/* ---------------- Deployment diagram (bonus) ---------------- */
D['17-deployment'] = `flowchart LR
  subgraph Client["«device» User PC / Phone"]
    BR["«execution env» Web browser"]
  end
  subgraph Server["«device» Application server"]
    subgraph Node["«execution env» Node.js 22+"]
      APP["«artifact» online-faculty-staff-directory<br/>Express 5 MVC app"]
    end
    DBF[("«artifact» directory.db<br/>SQLite")]
    UP[/"«artifact» public/uploads"/]
  end
  BR -- "HTTPS :443" --> APP
  APP -- "node:sqlite" --> DBF
  APP --> UP
  classDef n fill:#e3f3f1,stroke:#0d7d73,color:#0f1e2e
  class BR,APP n`;

const THEME = {
  theme: 'base',
  themeVariables: {
    fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: '15px',
    primaryColor: '#e3f3f1', primaryBorderColor: '#0d7d73', primaryTextColor: '#0f1e2e',
    secondaryColor: '#fdf0db', tertiaryColor: '#f6f8f7', lineColor: '#3b5160',
    actorBkg: '#0d7d73', actorTextColor: '#ffffff', actorBorder: '#08584f', actorLineColor: '#7d9aa0',
    signalColor: '#22313f', signalTextColor: '#0f1e2e', labelBoxBkgColor: '#fdf0db', labelBoxBorderColor: '#d48a1d',
    loopTextColor: '#5a3a06', noteBkgColor: '#fdf0db', noteBorderColor: '#d48a1d', activationBkgColor: '#fdf0db',
    sequenceNumberColor: '#ffffff', classText: '#0f1e2e',
  },
  flowchart: { htmlLabels: true, curve: 'basis', padding: 14 },
  sequence: { mirrorActors: false, actorMargin: 60, messageMargin: 38, boxMargin: 10, noteMargin: 10 },
  er: { layoutDirection: 'TB', minEntityWidth: 140 },
  class: { htmlLabels: false },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 2000, height: 1200, deviceScaleFactor: 2 });
  const mermaidPath = require.resolve('mermaid/dist/mermaid.min.js');
  await page.setContent('<html><body style="margin:0;background:#fff"><div id="c" style="display:inline-block;padding:24px;background:#fff"></div></body></html>');
  await page.addScriptTag({ path: mermaidPath });
  await page.evaluate(cfg => window.mermaid.initialize({ startOnLoad: false, securityLevel: 'loose', ...cfg }), THEME);
  const only = process.argv.slice(2);
  for (const [name, src] of Object.entries(D)) {
    if (only.length && !only.some(o => name.includes(o))) continue;
    try {
      const svg = await page.evaluate(async (id, code) => {
        const { svg } = await window.mermaid.render('m' + id.replace(/\W/g, ''), code);
        const c = document.getElementById('c');
        c.innerHTML = svg;
        const el = c.querySelector('svg');
        const w = parseFloat(el.style.maxWidth) || el.getBBox().width;
        el.style.maxWidth = 'none';
        el.setAttribute('width', Math.min(w, 1900));
        return svg;
      }, name, src);
      fs.writeFileSync(path.join(OUT, name + '.svg'), svg);
      const el = await page.$('#c');
      await el.screenshot({ path: path.join(OUT, name + '.png') });
      console.log('ok  ', name);
    } catch (e) {
      console.log('FAIL', name, e.message.split('\n')[0]);
    }
  }
  await browser.close();
})();
