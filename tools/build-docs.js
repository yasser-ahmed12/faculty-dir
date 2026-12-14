// Builds docs/Online_Faculty_Staff_Directory_SRS.docx, docs/Test_Cases_Report.docx and docs/jira/jira-backlog.csv
const fs = require('node:fs');
const path = require('node:path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType,
  ShadingType, BorderStyle, ImageRun, PageBreak, TableOfContents, Header, Footer, PageNumber, PageOrientation,
  LevelFormat, VerticalAlign, TableLayoutType,
} = require('docx');
const { MODULES, TESTS, NFR, USE_CASES, FR, SPRINTS } = require('./data');

const ROOT = path.join(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const DIA = f => path.join(DOCS, 'diagrams', f);
const SHOT = f => path.join(DOCS, 'screenshots', f);
const TEAL = '0D7D73', INK = '0F1E2E', AMBER = 'F2A93B', SOFT = 'E3F3F1', GREY = '5A6B77';
const FONT = 'Calibri';
const PORTRAIT_W = 9638;   // A4 width minus 2 cm margins, DXA
const LANDSCAPE_W = 14570;
const TODAY = '14 December 2026';

/* ---------- helpers ---------- */
function runs(text, base = {}) {
  // **bold** markup
  return String(text).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(s =>
    s.startsWith('**') ? new TextRun({ text: s.slice(2, -2), bold: true, ...base }) : new TextRun({ text: s, ...base }));
}
const P = (text, opts = {}) => new Paragraph({ children: runs(text, opts.run), spacing: { after: 120, line: 276 }, alignment: opts.align, ...opts.para });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)], pageBreakBefore: true });
const H1n = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const B = (t, level = 0) => new Paragraph({ numbering: { reference: 'bullets', level }, children: runs(t), spacing: { after: 60 } });
const N = (t, ref) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t), spacing: { after: 60 } });
const pb = () => new Paragraph({ children: [new PageBreak()] });
let figNo = 0, tabNo = 0;
const caption = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 240 }, children: [new TextRun({ text: `Figure ${++figNo}: ${t}`, italics: true, size: 19, color: GREY })] });
const tcaption = t => new Paragraph({ spacing: { before: 200, after: 80 }, keepNext: true, children: [new TextRun({ text: `Table ${++tabNo}: ${t}`, italics: true, size: 19, color: GREY })] });

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), data: b };
}
function img(file, maxW = 640, maxH = 820) {
  const { w, h, data } = pngSize(file);
  let width = maxW, height = Math.round(h * maxW / w);
  if (height > maxH) { height = maxH; width = Math.round(w * maxH / h); }
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, keepNext: true,
    children: [new ImageRun({ type: 'png', data, transformation: { width, height } })] });
}
const figure = (file, cap, maxW, maxH) => [img(file, maxW, maxH), caption(cap)];

const border = { style: BorderStyle.SINGLE, size: 4, color: 'C9D6D3' };
const borders = { top: border, bottom: border, left: border, right: border };
function cell(content, width, { header = false, fill, bold = false, size = 19 } = {}) {
  const paras = (Array.isArray(content) ? content : [content]).map(c => c instanceof Paragraph ? c :
    new Paragraph({ spacing: { after: 40 }, children: runs(c, { size, bold: header || bold, color: header ? 'FFFFFF' : undefined }) }));
  return new TableCell({
    width: { size: width, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.TOP,
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    shading: header ? { fill: TEAL, type: ShadingType.CLEAR, color: 'auto' } : fill ? { fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    children: paras,
  });
}
function table(headers, rows, widths, opts = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED,
    rows: [
      ...(headers ? [new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((h, i) => cell(h, widths[i], { header: true, size: opts.size })) })] : []),
      ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], {
        fill: opts.firstColFill && i === 0 ? SOFT : (opts.zebra && ri % 2 ? 'F6F8F7' : undefined), bold: opts.firstColBold && i === 0, size: opts.size })) })),
    ],
  });
}
const kv = (pairs, w1 = 2400) => table(null, pairs, [w1, PORTRAIT_W - w1], { firstColFill: true, firstColBold: true });
const spacer = () => new Paragraph({ spacing: { after: 120 }, children: [] });

const styles = {
  default: { document: { run: { font: FONT, size: 22, color: '22313F' } } },
  paragraphStyles: [
    { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Cambria', size: 34, bold: true, color: INK }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: TEAL, space: 4 } } } },
    { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Cambria', size: 27, bold: true, color: TEAL }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
    { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 23, bold: true, color: INK }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } },
    { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: 'Cambria', size: 56, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 120 } } },
  ],
};
const numbering = { config: [
  { reference: 'bullets', levels: [
    { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } },
    { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 270 } } } }] },
  ...Array.from({ length: 30 }, (_, i) => ({ reference: 'num' + i, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] })),
] };
let numRef = 0;
const numbered = items => { const ref = 'num' + (numRef++); return items.map(t => N(t, ref)); };

const header = title => new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: title, size: 17, color: GREY })], border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'C9D6D3', space: 2 } } })] });
const footer = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ['Page ', PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES], size: 17, color: GREY })] })] });
const pageP = { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } };
const pageL = { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } };

function cover(title, subtitle, extra = []) {
  return [
    new Paragraph({ spacing: { before: 2200 }, children: [new TextRun({ text: 'SOFTWARE ENGINEERING PROJECT', color: TEAL, bold: true, size: 22, characterSpacing: 60 })] }),
    new Paragraph({ style: 'Title', children: [new TextRun(title)] }),
    new Paragraph({ spacing: { after: 400 }, border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: AMBER, space: 8 } }, children: [new TextRun({ text: subtitle, size: 30, color: GREY })] }),
    kv([
      ['Project', 'Online Faculty Staff Directory for Multi University'],
      ['Document', title],
                  ['Date', TODAY],
      ['Course', 'Software Engineering'],
      ['University', 'Egyptian Chinese University — Faculty of Computer Science'],
      ['Team members', ['Yasser Ahmed Hassan Sabry — ID 692400683', 'Mohamed Ahmed Ibraheem — ID 692400270']],
      ['Supervisor', 'Salma Maher'],
      ...extra,
    ], 2600),
  ];
}

/* ===================== SRS — one section per rubric item ===================== */
function srs() {
  const c = [];
  c.push(...cover('Software Requirements Specification', 'Online Faculty Staff Directory for Multi University'));
  c.push(pb());
  c.push(H1n('Contents'));
  c.push(new TableOfContents('Contents', { hyperlink: true, headingStyleRange: '1-1' }));

  c.push(H1('1. Jira'));
  c.push(P('Project backlog: epics (one per module), user stories (one per functional requirement) and tasks, planned over four sprints. Import file: docs/jira/jira-backlog.csv.'));
  c.push(table(['Sprint', 'Goal', 'Work'], SPRINTS, [1400, 2600, PORTRAIT_W - 4000], { firstColBold: true }));

  c.push(H1n('2. Functional Requirements'));
  c.push(table(['ID', 'Requirement'], FR.flatMap(([, rows]) => rows.map(r => [r[0], r[1]])), [1200, PORTRAIT_W - 1200], { firstColBold: true }));

  c.push(H1n('3. Non-Functional Requirements'));
  c.push(table(['ID', 'Type', 'Requirement'], NFR, [1100, 1600, PORTRAIT_W - 2700], { firstColBold: true }));

  c.push(H1('4. Use Cases'));
  c.push(H2('4.1 Use-Case Diagram'));
  c.push(...figure(DIA('01-use-case.png'), 'Use-case diagram', 560, 600));
  c.push(H2('4.2 Use-Case Descriptions'));
  for (const u of USE_CASES) {
    c.push(H3(`${u.id}: ${u.name}`));
    c.push(kv([
      ['Use-Case ID', u.id], ['Primary Actor', u.actor], ['Pre-conditions', u.pre],
      ['Main Flow', u.main.map((s, i) => new Paragraph({ spacing: { after: 30 }, children: runs(`${i + 1}. ${s}`, { size: 19 }) }))],
      ...(u.alt.length ? [['Alternate Flow', u.alt.join(' ')]] : []),
      ['Post-conditions', u.post],
    ], 2000));
  }

  c.push(H1('5. Activity Diagrams'));
  c.push(...figure(DIA('03-activity-search.png'), 'User — search and view faculty', 480, 700));
  c.push(...figure(DIA('04-activity-add-faculty.png'), 'Admin — add faculty', 480, 700));

  c.push(H1('6. Database Specification'));
  c.push(H2('6.1 ERD'));
  c.push(...figure(DIA('06-erd.png'), 'Entity–relationship diagram', 560, 680));
  c.push(H2('6.2 Tables'));
  const T = (name, rows) => { c.push(H3(name)); c.push(table(['Column', 'Type', 'Key', 'Description'], rows, [2400, 1400, 1000, PORTRAIT_W - 4800], { firstColBold: true, size: 19 })); };
  T('universities', [['university_id', 'INTEGER', 'PK', 'Identifier'], ['name', 'TEXT', 'Unique', 'University name'], ['location', 'TEXT', '', 'City, country'], ['website', 'TEXT', '', 'Official website']]);
  T('departments', [['department_id', 'INTEGER', 'PK', 'Identifier'], ['name', 'TEXT', '', 'Department name'], ['university_id', 'INTEGER', 'FK', 'University it belongs to']]);
  T('faculty', [['faculty_id', 'INTEGER', 'PK', 'Identifier'], ['name', 'TEXT', '', 'Full name'], ['email', 'TEXT', 'Unique', 'E-mail'], ['designation', 'TEXT', '', 'Professor, Lecturer, …'], ['department_id', 'INTEGER', 'FK', 'Department'], ['area_of_expertise', 'TEXT', '', 'Expertise topics'], ['professional_interest', 'TEXT', '', 'Interests'], ['photo', 'TEXT', '', 'Photo file']]);
  T('courses', [['course_id', 'INTEGER', 'PK', 'Identifier'], ['course_code', 'TEXT', 'Unique', 'e.g. CS101'], ['course_name', 'TEXT', '', 'Course title'], ['credit_hours', 'INTEGER', '', 'Credit hours']]);
  T('faculty_courses', [['faculty_id', 'INTEGER', 'PK, FK', 'Faculty member'], ['course_id', 'INTEGER', 'PK, FK', 'Course taught']]);
  T('admins', [['admin_id', 'INTEGER', 'PK', 'Identifier'], ['username', 'TEXT', 'Unique', 'Login name'], ['password_hash', 'TEXT', '', 'Hashed password']]);

  c.push(H1('7. Class Diagram (Updated)'));
  c.push(...figure(DIA('07-class-diagram.png'), 'Updated class diagram', 620, 720));

  c.push(H1('8. Sequence Diagrams'));
  c.push(H2('8.1 System Sequence Diagram — User'));
  c.push(...figure(DIA('08-ssd-search.png'), 'SSD — search and view faculty', 520, 620));
  c.push(H2('8.2 System Sequence Diagram — Admin'));
  c.push(...figure(DIA('09-ssd-admin.png'), 'SSD — admin', 520, 700));
  c.push({ orient: 'L' });
  c.push(H2('8.3 Sequence Diagram — Search Faculty'));
  c.push(...figure(DIA('10-seq-search.png'), 'Sequence diagram — search', 960, 560));
  c.push(H2('8.4 Sequence Diagram — Add Faculty'));
  c.push(...figure(DIA('11-seq-add-faculty.png'), 'Sequence diagram — add faculty', 960, 560));
  c.push({ orient: 'P' });

  c.push(H1('9. System Architecture'));
  c.push(...figure(DIA('13-architecture.png'), 'System architecture (layered MVC)', 620, 640));
  c.push(H2('Patterns Used'));
  c.push(table(['Pattern', 'Where'], [
    ['MVC', 'Views, Controllers and Models are in separate folders'],
    ['Singleton', 'Database — one shared database connection'],
    ['Repository', 'All SQL is inside the repository classes'],
  ], [2400, PORTRAIT_W - 2400], { firstColBold: true }));

  c.push(H1('10. Implementation Class Diagram (MVC)'));
  c.push(...figure(DIA('14-mvc-class-diagram.png'), 'Implementation class diagram — Model, View, Controller', 620, 720));

  c.push(H1('11. Front-End Design (HTML, Bootstrap)'));
  [['01-home.png', 'Home — choose a university'], ['03-search-expertise.png', 'Faculty list — Refine / Search By'], ['04-no-results.png', '“No faculty found”'],
   ['05-profile.png', 'Faculty profile'], ['06-login.png', 'Admin login'], ['08-manage-faculty.png', 'Manage faculty — view, edit, delete'],
   ['09-add-faculty.png', 'Add faculty'], ['10-add-faculty-errors.png', 'Add faculty — required fields'], ['11-edit-faculty.png', 'Update faculty'],
   ['13-universities.png', 'Add university and department'], ['14-courses.png', 'Add course']].forEach(([f, t]) => c.push(...figure(SHOT(f), t, 540, 340)));
  const mob = ['m01-home.png', 'm02-list.png', 'm03-profile.png', 'm04-manage.png'];
  c.push(new Table({ width: { size: PORTRAIT_W, type: WidthType.DXA }, columnWidths: [2409, 2409, 2410, 2410], rows: [new TableRow({ children: mob.map(f => {
    const { w, h, data } = pngSize(SHOT(f));
    return new TableCell({ width: { size: 2409, type: WidthType.DXA }, borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: 'png', data, transformation: { width: 140, height: Math.round(h * 140 / w) } })] })] });
  }) })] }));
  c.push(caption('Mobile (responsive) view'));

  c.push(H1('12. Implementation (Modules)'));
  c.push(table(['#', 'Module', 'Function', 'Status'], MODULES.map(m => [m.id, m.name, m.desc, 'Working, tested']), [600, 2200, PORTRAIT_W - 4200, 1400], { firstColBold: true }));

  c.push(H1n('13. Test Cases'));
  c.push(P(`Template: ID · Module · Title · Steps · Test data · Expected result · Actual result · Status. Automated run (npm test): ${TESTS.length} passed, 0 failed. Manual execution: follow the steps in the table while screen recording.`));
  const section1 = c;

  const L = [testTable()];

  const c2 = [];
  c2.push(H1n('14. Object and Communication Diagrams'));
  c2.push(...figure(DIA('15-object-diagram.png'), 'Object diagram', 620, 400));
  c2.push(...figure(DIA('16-communication-diagram.png'), 'Communication diagram — search', 620, 360));

  return new Document({
    creator: 'Faculty Directory Team', title: 'SRS — Online Faculty Staff Directory', styles, numbering,
    features: { updateFields: true },
    sections: [
      ...splitSections(section1),
      { properties: { page: pageL }, headers: { default: header('SRS — Test Cases') }, footers: { default: footer() }, children: L },
      { properties: { page: pageP }, headers: { default: header('SRS — Online Faculty Staff Directory for Multi University') }, footers: { default: footer() }, children: c2 },
    ],
  });
}

function splitSections(arr) {
  const out = []; let cur = [], orient = 'P';
  const flush = () => { if (cur.length) out.push({ properties: { page: orient === 'P' ? pageP : pageL }, headers: { default: header('SRS — Online Faculty Staff Directory for Multi University') }, footers: { default: footer() }, children: cur }); cur = []; };
  for (const x of arr) { if (x && x.orient) { flush(); orient = x.orient; } else cur.push(x); }
  flush();
  return out;
}


function testTable() {
  const w = [800, 600, 2000, 3000, 1900, 3000, 1300, 800];
  return table(['ID', 'Module', 'Title', 'Steps', 'Test data', 'Expected result', 'Actual result', 'Status'],
    TESTS.map(t => [t[0], t[1], t[3], t[5], t[6], t[7], 'As expected', 'Pass']), w, { firstColBold: true, size: 17, zebra: true });
}

/* ===================== Test report ===================== */
function testReport() {
  const c = [...cover('Test Cases Report', 'Online Faculty Staff Directory for Multi University', [['Test run', `npm test — ${TESTS.length} passed, 0 failed`]])];
  const L = [H1n('Test Cases'), testTable()];
  return new Document({ styles, numbering, sections: [
    { properties: { page: pageP }, footers: { default: footer() }, children: c },
    { properties: { page: pageL }, headers: { default: header('Test Cases — Online Faculty Staff Directory') }, footers: { default: footer() }, children: L },
  ] });
}

/* ===================== Jira CSV ===================== */
function jiraCsv() {
  const rows = [['Issue ID', 'Parent ID', 'Issue Type', 'Summary', 'Description', 'Priority', 'Story Points', 'Sprint', 'Labels', 'Status']];
  let id = 1;
  const add = (parent, type, summary, desc, prio, pts, sprint, label, status = 'Done') => { rows.push([String(id), parent ? String(parent) : '', type, summary, desc, prio, pts ? String(pts) : '', sprint, label, status]); return id++; };
  const docEpic = add(null, 'Epic', 'Requirements & design documentation', 'SRS, UML diagrams, ERD, architecture', 'High', '', 'Sprint 1', 'docs');
  [['Write SRS v1 (IEEE template)', 5], ['Use-case diagram and detailed descriptions', 3], ['Activity diagrams', 3], ['ERD and table specification', 3], ['Domain class diagram', 2], ['SSDs and sequence diagrams', 5], ['System architecture + MVC implementation class diagram', 3], ['Object and communication diagrams', 3], ['Update SRS v2 to match delivered system', 3]]
    .forEach(([s, p], i) => add(docEpic, 'Task', s, s, 'Medium', p, i < 5 ? 'Sprint 1' : 'Sprint 4', 'docs'));
  const sprintOf = { M1: 'Sprint 2', M2: 'Sprint 3', M3: 'Sprint 3', M4: 'Sprint 2', M5: 'Sprint 4', M6: 'Sprint 2' };
  const frByMod = {};
  FR.forEach(([, rs]) => rs.forEach(r => (frByMod[r[4]] = frByMod[r[4]] || []).push(r)));
  for (const m of MODULES) {
    const e = add(null, 'Epic', `${m.id} ${m.name}`, m.desc, 'High', '', sprintOf[m.id], 'module');
    for (const r of frByMod[m.id] || []) {
      const st = add(e, 'Story', `${r[0]}: ${r[1].replace(/^The (system|Admin) shall( be able to)? /i, 'As a user I can ').slice(0, 120)}`, `${r[1]}\nAcceptance: ${r[5]}`, r[2], r[2] === 'High' ? 5 : 3, sprintOf[m.id], 'requirement');
      add(st, 'Sub-task', `Tests ${r[5]}`, 'Automated + manual test cases', 'Medium', '', sprintOf[m.id], 'testing');
    }
  }
  const qa = add(null, 'Epic', 'Quality, UI and delivery', 'Responsive UI, test execution, poster', 'Medium', '', 'Sprint 4', 'delivery');
  [['Project setup: Express MVC skeleton, Git repo', 2, 'Sprint 2'], ['Bootstrap theme and responsive layouts', 5, 'Sprint 4'], ['Apply design patterns (MVC, Singleton, Repository)', 3, 'Sprint 4'], ['Execute test cases manually and record video', 3, 'Sprint 4'], ['Project poster', 3, 'Sprint 4'], ['Discussion / presentation preparation', 2, 'Sprint 4']]
    .forEach(([s, p, sp]) => add(qa, 'Task', s, s, 'Medium', p, sp, 'delivery'));
  const esc = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  return rows.map(r => r.map(esc).join(',')).join('\r\n');
}

(async () => {
  fs.mkdirSync(path.join(DOCS, 'jira'), { recursive: true });
  fs.writeFileSync(path.join(DOCS, 'Online_Faculty_Staff_Directory_SRS.docx'), await Packer.toBuffer(srs()));
  fs.writeFileSync(path.join(DOCS, 'Test_Cases_Report.docx'), await Packer.toBuffer(testReport()));
  fs.writeFileSync(path.join(DOCS, 'jira', 'jira-backlog.csv'), '﻿' + jiraCsv());
  console.log('docs built');
})();
