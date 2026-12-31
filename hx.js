/* HRMS add-on: Recruitment, Onboarding (stage 1). Other routes are placeholders until the next stage. */
(function () {
  'use strict';

  // ---------- utilities ----------
  var KEY = 'hx-data-v1';
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function iso(d) { var x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function addDays(n) { var d = today(); d.setDate(d.getDate() + n); return iso(d); }
  function parse(s) { if (!s) return null; var p = String(s).slice(0, 10).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysUntil(s) { var d = parse(s); return d ? Math.round((d - today()) / 864e5) : null; }
  function fmt(s) { var d = parse(s); if (!d) return '-'; return String(d.getDate()).padStart(2, '0') + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getFullYear(); }
  function fmtDMY(s) { var d = parse(s); return d ? String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear() : '-'; }
  function addMonths(s, m) { var d = parse(s); d.setMonth(d.getMonth() + m); return iso(d); }
  function money(n, c) { if (n === '' || n == null || isNaN(+n)) return '-'; return (c || 'USD') + ' ' + Number(n).toLocaleString('en-US'); }
  function norm(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
  function initials(n) { return String(n || '?').split(' ').map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase(); }
  function uid(p) { return p + Math.random().toString(36).slice(2, 8); }

  /* the currencies offered in salary and allowance fields; add a code here and in PAYROLL_CURRENCIES (hrms-backend.js) */
  window.HX_CURRENCIES = ['USD', 'INR'];

  // ---------- masters ----------
  var M = {
    /* the organization chart (Settings > HRMS Masters) is the only place these are kept */
    get companies() { return window.HXTREE.cos(); },
    get sites() { var o = {}; window.HXTREE.cos().forEach(function (c) { o[c] = window.HXTREE.sites(c); }); return o; },
    get departments() { return window.HXTREE.depts(); },
    grades: ['G1', 'G2', 'G3', 'G4', 'G5'],
    users: ['Sanya Patel (HR)', 'Amit Kumar (HR)', 'Tom Paye (Travel)', 'Ruth Doe (Permits)', 'Abhinav Sir (Mgmt)', 'Neha Gupta (Tech panel)'],
    sources: ['Referral', 'Agency', 'Job portal', 'Walk-in', 'Selected by management'],
    rounds: ['Screening', 'HR', 'Technical', 'Management', 'Final'],
    statusReasons: ['Salary mismatch', 'Better offer', 'Not reachable', 'Skills gap', 'Location', 'Other'],
    reapplyMonths: 6
  };
  var CAND_FLOW = {
    'New': ['Shortlisted', 'Rejected'],
    'Shortlisted': ['Selected', 'On hold', 'Rejected', 'Backed off'],
    'On hold': ['Shortlisted', 'Selected', 'Rejected', 'Backed off'],
    'Selected': ['Backed off'],
    'Rejected': [],
    'Backed off': []
  };
  var STAGES = ['Docs pending', 'Docs verified', 'Contract signed', 'Visa in process', 'Ticketed', 'Arrived', 'Joined'];
  var EXC = ['Declined', 'No-show', 'Cancelled'];
  var DOC_TYPES = ['Passport', 'Medical', 'Police clearance', 'Yellow fever certificate', 'Photograph', 'Education', 'Employment', 'References'];

  // ---------- seed ----------
  function seed() {
    var v = [
      { id: 'VAC-0001', name: 'Site Engineer – Monrovia', desc: 'Supervise civil works at the Monrovia plant. 5+ years in heavy industry.', openings: 3, company: 'Liberia Steel Works', site: 'Monrovia Plant', dept: 'Engineering', position: 'Site Engineer', grade: 'G3', owner: 'Sanya Patel (HR)', lastDate: addDays(12), targetJoin: addDays(45), status: 'Open', reminders: [{ days: 7, to: 'Owner + HR' }, { days: 3, to: 'Owner + HR' }, { days: 1, to: 'Owner + HR' }], custom: [{ date: addDays(2), note: 'Follow up with agency for CVs' }], attachments: ['JD_Site_Engineer.pdf'], created: addDays(-20) },
      { id: 'VAC-0002', name: 'Accountant – Buchanan', desc: 'Handles AP/AR and Tally entries.', openings: 1, company: 'Buchanan Logistics', site: 'Buchanan Port', dept: 'Finance', position: 'Accountant', grade: 'G2', owner: 'Amit Kumar (HR)', lastDate: addDays(2), targetJoin: addDays(30), status: 'Open', reminders: [{ days: 3, to: 'Owner + HR' }], custom: [], attachments: [], created: addDays(-30) },
      { id: 'VAC-0003', name: 'Mechanic – Gbarnga', desc: 'Heavy vehicle mechanic.', openings: 2, company: 'Gbarnga Agro', site: 'Gbarnga Site', dept: 'Maintenance', position: 'Mechanic', grade: 'G1', owner: 'Sanya Patel (HR)', lastDate: addDays(-3), targetJoin: addDays(20), status: 'Expired', reminders: [], custom: [], attachments: [], created: addDays(-40) },
      { id: 'VAC-0004', name: 'Electrical Engineer', desc: 'Plant electrical maintenance.', openings: 2, company: 'Liberia Steel Works', site: 'Monrovia Plant', dept: 'Maintenance', position: 'Electrical Engineer', grade: 'G3', owner: 'Amit Kumar (HR)', lastDate: addDays(25), targetJoin: addDays(60), status: 'Open', reminders: [{ days: 7, to: 'Owner + HR' }], custom: [], attachments: [], created: addDays(-15) },
      { id: 'VAC-0005', name: 'HR Assistant', desc: 'Supports HR operations.', openings: 1, company: 'Liberia Steel Works', site: 'Monrovia Plant', dept: 'Human Resources', position: 'HR Assistant', grade: 'G1', owner: 'Sanya Patel (HR)', lastDate: addDays(0), targetJoin: addDays(20), status: 'On hold', reminders: [], custom: [], attachments: [], created: addDays(-25) }
    ];
    function c(id, fn, ln, dob, vac, status, extra) {
      return Object.assign({ id: id, first: fn, last: ln, dob: dob, vacancy: vac, cv: fn + '_' + ln + '_CV.pdf', cvStatus: 'Received', phone: '+231 77 ' + (100000 + Math.floor(Math.random() * 899999)), email: fn.toLowerCase() + '.' + ln.toLowerCase() + '@mail.com', education: 'B.Tech', exp: 5, relExp: 3, source: 'Agency', notice: 30, curSal: 900, expSal: 1200, offSal: '', remarks: '', stage: 'Screening', status: status, reason: '', statusDate: addDays(-5), history: [{ date: addDays(-10), text: 'Candidate added' }], empId: '' }, extra || {});
    }
    var cands = [
      c('CAN-0001', 'James', 'Kollie', '1990-04-12', 'VAC-0001', 'Selected', { stage: 'Final', offSal: 1500, empId: 'EMP-0201' }),
      c('CAN-0002', 'Grace', 'Toe', '1993-07-02', 'VAC-0002', 'Selected', { stage: 'Final', offSal: 1100, empId: 'EMP-0202' }),
      c('CAN-0003', 'Musu', 'Kamara', '1995-01-20', 'VAC-0001', 'Selected', { stage: 'Final', offSal: 1450, empId: 'EMP-0203' }),
      c('CAN-0004', 'Vikram', 'Singh', '1988-11-05', 'VAC-0003', 'Selected', { stage: 'Final', offSal: 900, empId: 'EMP-0204' }),
      c('CAN-0005', 'Anil', 'Sharma', '1987-03-15', 'VAC-0004', 'Selected', { stage: 'Final', offSal: 2100, empId: 'EMP-0205' }),
      c('CAN-0006', 'Deepak', 'Rao', '1991-09-09', 'VAC-0004', 'Selected', { stage: 'Final', offSal: 2000, empId: 'EMP-0206' }),
      c('CAN-0007', 'Joseph', 'Weah', '1992-06-30', 'VAC-0003', 'Selected', { stage: 'Final', offSal: 850, empId: 'EMP-0207' }),
      c('CAN-0008', 'Fatu', 'Sirleaf', '1996-02-14', null, 'Shortlisted', { stage: 'HR' }),
      c('CAN-0009', 'Rahul', 'Mehta', '1989-12-01', 'VAC-0001', 'Shortlisted', { stage: 'Technical' }),
      c('CAN-0010', 'Comfort', 'Nyan', '1994-08-18', 'VAC-0002', 'New', {}),
      c('CAN-0011', 'Peter', 'Gbowee', '1990-05-25', 'VAC-0004', 'Rejected', { reason: 'Skills gap', statusDate: addDays(-60) }),
      c('CAN-0012', 'Mary', 'Johnson', '1997-10-10', null, 'On hold', { reason: 'Salary mismatch' }),
      c('CAN-0013', 'Samuel', 'Kpoto', '1993-03-03', 'VAC-0004', 'Backed off', { reason: 'Better offer' })
    ];
    var ints = [
      { id: 'INT-0001', cand: 'CAN-0009', round: 'HR', panel: ['Sanya Patel (HR)'], at: addDays(-4) + 'T10:00', mode: 'In person', loc: 'Monrovia office', status: 'Completed', feedback: [{ by: 'Sanya Patel (HR)', r: [4, 4, 5, 4, 3, 4], remarks: 'Good communication.', rec: 'Recommend', expSal: 1300, notice: 30, sign: 'Sanya Patel', date: addDays(-4) }] },
      { id: 'INT-0002', cand: 'CAN-0009', round: 'Technical', panel: ['Neha Gupta (Tech panel)'], at: addDays(1) + 'T11:30', mode: 'Video', loc: 'Teams', status: 'Scheduled', feedback: [] },
      { id: 'INT-0003', cand: 'CAN-0008', round: 'HR', panel: ['Amit Kumar (HR)'], at: addDays(2) + 'T15:00', mode: 'Phone', loc: '', status: 'Scheduled', feedback: [] }
    ];
    function oc(id, cand, stage, owner, extra) {
      var o = { id: id, cand: cand, stage: stage, owner: owner, target: addDays(20), exception: '', created: addDays(-15),
        checklist: [
          { task: 'Collect passport copy', owner: owner, due: addDays(-2), status: 'Pending', verified: '', note: '' },
          { task: 'Medical fitness', owner: owner, due: addDays(3), status: 'Pending', verified: '', note: '' },
          { task: 'Police clearance', owner: 'Ruth Doe (Permits)', due: addDays(5), status: 'Pending', verified: '', note: '' },
          { task: 'Sign contract', owner: owner, due: addDays(7), status: 'Pending', verified: '', note: '' },
          { task: 'Work permit application', owner: 'Ruth Doe (Permits)', due: addDays(10), status: 'Pending', verified: '', note: '' },
          { task: 'Book joining ticket', owner: 'Tom Paye (Travel)', due: addDays(14), status: 'Pending', verified: '', note: '' }
        ],
        docs: DOC_TYPES.map(function (t) { return { type: t, file: '', no: '', issue: '', expiry: '', status: 'Pending', later: t === 'References' }; }),
        contract: { start: '', term: '', salary: '', currency: 'USD', benefits: [], paid: '', unpaid: '', probation: '', empSigned: '', coSigned: '', copy: '' },
        visa: { invite: '', inviteFile: '', ref: '', status: 'Not started', itinerary: '', invoice: '', legs: [], agent: '', family: [], pickup: '', drop: '', room: '' },
        expenses: [],
        arrival: { at: '', pickup: false, manager: '', site: '', room: '', joinDate: '', joinForm: '', bank: { name: '', acc: '', branch: '' }, emergency: { name: '', rel: '', phone: '' }, signoffs: [] },
        excLog: [], history: [{ date: addDays(-15), text: 'Case opened from Recruitment (Offer Accepted)' }] };
      return deepMerge(o, extra || {});
    }
    function verifiedDocs() { return DOC_TYPES.map(function (t) { return { type: t, file: t.replace(/ /g, '_') + '.pdf', no: t === 'Passport' ? 'P' + Math.floor(1e6 + Math.random() * 8e6) : '', issue: addDays(-400), expiry: t === 'Passport' ? addDays(1500) : '', status: 'Verified', later: false }; }); }
    var signed = { start: addDays(15), term: 24, salary: 1500, currency: 'USD', benefits: ['Housing', 'Medical'], paid: 30, unpaid: 10, probation: 3, empSigned: addDays(-3), coSigned: addDays(-2), copy: 'Signed_contract.pdf' };
    var cases = [
      oc('ONB-0001', 'CAN-0001', 'Docs pending', 'Sanya Patel (HR)', { target: addDays(25) }),
      oc('ONB-0002', 'CAN-0002', 'Docs pending', 'Amit Kumar (HR)', { target: addDays(33) }),
      oc('ONB-0003', 'CAN-0003', 'Docs verified', 'Sanya Patel (HR)', { docs: verifiedDocs(), target: addDays(28) }),
      oc('ONB-0004', 'CAN-0004', 'Contract signed', 'Sanya Patel (HR)', { docs: verifiedDocs(), contract: signed, target: addDays(21) }),
      oc('ONB-0005', 'CAN-0005', 'Visa in process', 'Tom Paye (Travel)', { docs: verifiedDocs(), contract: signed, visa: { ref: 'WP-2026-1182', status: 'Applied' }, target: addDays(18) }),
      oc('ONB-0006', 'CAN-0006', 'Ticketed', 'Tom Paye (Travel)', { docs: verifiedDocs(), contract: signed, visa: { ref: 'WP-2026-1170', status: 'Approved', itinerary: 'Itinerary_Rao.pdf', legs: [{ from: 'Mumbai (BOM)', to: 'Addis Ababa (ADD)', no: 'ET 611', dep: addDays(9) + 'T02:30', arr: addDays(9) + 'T06:15' }, { from: 'Addis Ababa (ADD)', to: 'Monrovia (ROB)', no: 'ET 509', dep: addDays(9) + 'T09:40', arr: addDays(9) + 'T13:20' }], agent: 'Skyline Travels' }, expenses: [{ id: 'EXP-0001', type: 'Ticket', amount: 980, currency: 'USD', paidBy: 'Company', receipt: 'Ticket_invoice.pdf', approval: 'Approved', refund: 0 }, { id: 'EXP-0002', type: 'Visa', amount: 250, currency: 'USD', paidBy: 'Company', receipt: 'Visa_fee.pdf', approval: 'Approved', refund: 0 }], target: addDays(12) }),
      oc('ONB-0007', 'CAN-0007', 'Arrived', 'Sanya Patel (HR)', { docs: verifiedDocs(), contract: signed, visa: { ref: 'WP-2026-1101', status: 'Approved', itinerary: 'Itinerary_Weah.pdf', legs: [{ from: 'Accra (ACC)', to: 'Monrovia (ROB)', no: 'KP 033', dep: addDays(-2) + 'T08:00', arr: addDays(-2) + 'T10:30' }] }, arrival: { at: addDays(-2) + 'T10:45', pickup: true, room: 'B-12', site: 'Gbarnga Site' }, target: addDays(1) })
    ];
    return { vacancies: v, candidates: cands, interviews: ints, offers: [{ cand: 'CAN-0001', chain: [{ step: 'HR review', by: 'Sanya Patel (HR)', done: true, comment: 'OK' }, { step: 'Technical panel', by: 'Neha Gupta (Tech panel)', done: true, comment: 'Strong' }, { step: 'Final management', by: 'Abhinav Sir (Mgmt)', done: true, comment: 'Approved' }], salary: 1500, issued: addDays(-12), notes: '', status: 'Accepted', approvalFile: 'Signed_approval.pdf' }], cases: cases, audit: [], seq: { VAC: 5, CAN: 13, INT: 3, ONB: 7, EMP: 207, EXP: 2 } };
  }
  function deepMerge(a, b) { Object.keys(b).forEach(function (k) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) deepMerge(a[k], b[k]); else a[k] = b[k]; }); return a; }

  var DB;
  function load() { try { var s = localStorage.getItem(KEY); if (s) { DB = JSON.parse(s); ensure(); return; } } catch (e) {} DB = seed(); ensure(); save(); }
  function ensure() { var x = seed2(); Object.keys(x).forEach(function (k) { if (DB[k] == null) DB[k] = x[k]; }); Object.keys(x.seq2).forEach(function (k) { if (DB.seq[k] == null) DB.seq[k] = x.seq2[k]; }); toRupees(); applyMasters(); }
  /* once per browser: amounts that were kept in Liberian dollars are now in rupees, worth the same */
  function toRupees() {
    if (DB.inr1) return; DB.inr1 = 1; var n = function (o, k) { if (o && o[k] !== '' && o[k] != null && !isNaN(+o[k])) o[k] = Math.round(+o[k] * 92.9 / 185.5); };
    (DB.candidates || []).forEach(function (c) { if ((c.curCur || c.salCur) === 'LRD') { n(c, 'curSal'); if (c.lastJob) n(c.lastJob, 'salary'); if (c.curCur) c.curCur = 'INR'; } if (c.salCur === 'LRD') { n(c, 'expSal'); if (!c.offCur) n(c, 'offSal'); c.salCur = 'INR'; } if (c.offCur === 'LRD') { n(c, 'offSal'); c.offCur = 'INR'; } });
    (DB.offers || []).forEach(function (o) { if (o.currency === 'LRD') { n(o, 'salary'); o.currency = 'INR'; } });
    (DB.vacancies || []).forEach(function (v) { if (v.budgetCur === 'LRD') { n(v, 'budget'); v.budgetCur = 'INR'; } });
    (DB.cases || []).forEach(function (c) { var k = c.contract; if (k && k.currency === 'LRD') { n(k, 'salary'); (k.allowances || []).forEach(function (a) { n(a, 'amount'); }); k.currency = 'INR'; } });
    Object.keys(DB).map(function (k) { return DB[k]; }).concat((DB.cases || []).map(function (c) { return c.expenses; })).forEach(function (l) { if (Array.isArray(l)) l.forEach(function (e) { if (e && e.currency === 'LRD') { n(e, 'amount'); n(e, 'refund'); e.currency = 'INR'; } }); });
    var p = DB.masters && DB.masters.payroll; if (p && /LRD/.test(p.rate || '')) p.rate = 'INR 92.90 per USD'; setTimeout(save, 0);
  }
  var SAVES = 0;
  function save() { SAVES++; try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
  function next(p) { DB.seq[p] = (DB.seq[p] || 0) + 1; return p + '-' + String(DB.seq[p]).padStart(4, '0'); }
  function audit(what) { DB.audit.unshift({ at: new Date().toISOString(), by: 'Sanya Patel (HR)', what: what }); if (DB.audit.length > 300) DB.audit.length = 300; }
  function vac(id) { return DB.vacancies.find(function (x) { return x.id === id; }); }
  function cand(id) { return DB.candidates.find(function (x) { return x.id === id; }); }
  function caseOf(cid) { return DB.cases.find(function (x) { return x.cand === cid; }); }
  function cname(c) { return c ? [c.first, c.middle, c.last].filter(Boolean).join(' ') : '-'; }
  function filled(v) { return DB.candidates.filter(function (c) { return c.vacancy === v.id && c.status === 'Selected'; }).length; }
  function linkedCount(v) { return DB.candidates.filter(function (c) { return c.vacancy === v.id; }).length; }

  // auto statuses for vacancies
  function refreshVacancy(v) {
    if (v.status === 'Closed' || v.status === 'Draft' || v.status === 'On hold') return;
    var f = filled(v);
    if (f >= v.openings) v.status = 'Filled';
    else if (daysUntil(v.lastDate) < 0) v.status = 'Expired';
    else v.status = 'Open';
  }
  function refreshAll() { DB.vacancies.forEach(refreshVacancy); }

  // ---------- rendering infra ----------
  var ROOT = null, ROUTE = '', CTX = {}, UI = {};
  function chip(text, color) { return '<span class="hx-chip ' + color + '">' + esc(text) + '</span>'; }
  var STATUS_COLOR = { 'Open': 'c-green', 'Draft': 'c-gray', 'On hold': 'c-amber', 'Filled': 'c-blue', 'Expired': 'c-red', 'Closed': 'c-gray', 'New': 'c-navy', 'Shortlisted': 'c-blue', 'Selected': 'c-green', 'Rejected': 'c-red', 'Backed off': 'c-gray', 'Scheduled': 'c-blue', 'Completed': 'c-green', 'Cancelled': 'c-gray', 'Rescheduled': 'c-amber', 'Pending': 'c-amber', 'In Progress': 'c-blue', 'Non-Applicable': 'c-na', 'Received': 'c-blue', 'Verified': 'c-green', 'Returned': 'c-red', 'Approved': 'c-green', 'Issued': 'c-blue', 'Negotiating': 'c-amber', 'Accepted': 'c-green', 'Declined': 'c-red', 'No-show': 'c-red' };
  function st(s) { return chip(lbl(s), STATUS_COLOR[s] || 'c-gray'); }
  function countdown(v) {
    if (v.status === 'Closed') return chip('Closed', 'c-gray');
    var d = daysUntil(v.lastDate);
    if (d < 0) return chip('Expired', 'c-red');
    if (d === 0) return chip('Last date today', 'c-red');
    if (d <= 3) return chip(d + (d === 1 ? ' day left' : ' days left'), 'c-amber');
    return chip(d + ' days left', 'c-navy');
  }
  function toast(msg, err) { document.querySelectorAll('.hx-toast').forEach(function (x) { x.remove(); }); var t = document.createElement('div'); t.className = 'hx-toast' + (err ? ' err' : ''); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function head(kicker, actions) { return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">' + esc(kicker) + '</p><p class="hx-title">All companies</p></div><div class="hx-actions">' + (actions || '') + '</div></div>'; }
  function tabs(list, cur, act) { return '<div class="hx-tabs">' + list.map(function (t) { return '<button class="hx-tab' + (t[0] === cur ? ' on' : '') + '" data-act="' + act + '" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>'; }
  function sideNav(title, list, cur, act) { return '<aside class="hx-side"><label class="hx-side-q">' + IC.search + '<input placeholder="Search here" data-inp="sideq"></label><div class="hx-side-g"><p class="hx-side-t"><svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3h8L5 8z" fill="currentColor"/></svg>' + esc(title) + '</p>' + list.map(function (t) { return '<button class="' + (t[0] === cur ? 'on' : '') + '" data-act="' + act + '" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div></aside>'; }
  function empty(msg) { return '<div class="hx-empty"><i>&#128193;</i>' + esc(msg) + '</div>'; }
  function opts(list, val, ph) { return (ph != null ? '<option value="">' + esc(ph) + '</option>' : '') + list.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(val == null ? '' : val) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
  function field(label, html, req, help) {
    var errKey = label; var tail = '<span class="hx-err" data-err="' + esc(errKey) + '"></span>';
    var usd = /\(USD\)/.test(label); if (usd) label = label.replace(/\s*\(USD\)/, '');
    var file = /hx-filein/.test(html); if (file) label = 'Upload ' + (/^[A-Z][a-z]/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label);
    var lab = esc(label) + (req ? '*' : '');
    var suf = usd ? '<span class="hx-suffix">USD</span>' : '';
    var simple = /^<(input|select|textarea) class="hx-(input|select|ta)( hx-filein)?"/.test(html) && !/type="(checkbox|radio)"/.test(html);
    if (simple) {
      if (/^<select/.test(html)) {
        if (/<option value="">[^<]*<\/option>/.test(html)) html = html.replace(/<option value="">[^<]*<\/option>/, '<option value="">' + lab + '</option>');
        return '<div class="hx-field hx-fl"><div class="hx-flw hx-sel">' + html + '<label>' + lab + '</label></div>' + tail + '</div>';
      }
      html = html.replace(/ placeholder="[^"]*"/, '').replace(/^<(input|textarea) /, '<$1 placeholder=" " ');
      return '<div class="hx-field hx-fl"><div class="hx-flw' + (/^<textarea/.test(html) ? ' hx-tx' : '') + (usd ? ' hx-usd' : '') + '">' + html + '<label>' + lab + '</label>' + suf + '</div>' + tail + '</div>';
    }
    return '<div class="hx-field"><label>' + esc(label) + (req ? ' <span class="req">*</span>' : '') + '</label>' + html + (help ? '<span class="hx-help">' + esc(help) + '</span>' : '') + tail + '</div>';
  }
  /* an amount with its currency at the end of the field, and the currency select that changes it. Amounts are never converted */
  function payField(label, name, val, cur, req, extra) { return field(label + ' (USD)', inp(name, val, 'number', extra || 'min="0" step="0.01"'), req).replace('data-err="' + esc(label + ' (USD)') + '"', 'data-err="' + esc(label) + '"').replace('<span class="hx-suffix">USD</span>', '<span class="hx-suffix" data-cur>' + esc(cur || 'USD') + '</span>'); }
  function curField(name, cur, label) { return field(label || 'Salary currency', sel(name, window.HX_CURRENCIES, cur || 'USD', null, 'data-curs'), true); }
  document.addEventListener('change', function (e) { var t = e.target; if (t && t.matches && t.matches('select[data-curs]')) (t.closest('.hx-modal,.hx-drawer') || document).querySelectorAll('.hx-suffix[data-cur]').forEach(function (n) { n.textContent = t.value; }); }, true);
  /* salary currency of a candidate (current, expected) and of the offer */
  window.HXCUR = { /* what the candidate earns today can be in another currency than the salary here */ cur: function (c) { return (c && c.curCur) || (c && c.salCur) || 'USD'; }, curs: ['USD', 'INR'], cand: function (c) { return (c && c.salCur) || 'USD'; }, offer: function (c) { var o = c && (DB.offers || []).find(function (x) { return x.cand === c.id; }); return (o && o.currency) || (c && c.offCur) || window.HXCUR.cand(c); } };
  /* the stage kept in the records as Selected is called Offer Accepted on every page */
  function lbl(t) { return t === 'Selected' ? 'Offer Accepted' : t; }
  function relabel(h) { return String(h).replace(/(>|· )(\s*)Selected(?=\s*[<(])/g, '$1$2Offer Accepted').replace(/(data-tp=")Selected"/g, '$1Offer Accepted"'); }
  function inp(name, val, type, extra) { return '<input class="hx-input" name="' + name + '" type="' + (type || 'text') + '" value="' + esc(val == null ? '' : val) + '" ' + (extra || '') + '>'; }
  function sel(name, list, val, ph, extra) { return '<select class="hx-select" name="' + name + '" ' + (extra || '') + '>' + opts(list, val, ph) + '</select>'; }
  function ta(name, val) { return '<textarea class="hx-ta" name="' + name + '">' + esc(val || '') + '</textarea>'; }
  function fileInp(name, val) { return '<input class="hx-input hx-filein" name="' + name + '" value="' + esc(val || '') + '" readonly data-act="pickfile">'; }
  function formData(scope) { var o = {}; scope.querySelectorAll('[name]').forEach(function (el) { o[el.name] = el.type === 'checkbox' ? el.checked : el.value; }); return o; }
  function setErr(scope, label, msg) { var e = scope.querySelector('[data-err="' + label + '"]'); if (e) e.textContent = msg || ''; }
  function clearErr(scope) { scope.querySelectorAll('.hx-err').forEach(function (e) { e.textContent = ''; }); }

  // Onboarding uses the SLINE Sales look
  function slc() { return ROUTE === 'onboarding' ? ' hx-sl' : ''; }

  // overlay helpers
  var OV = null;
  /* a form opened from a details page opens over it. BACK is the page behind: Cancel uncovers it again, and after a
     save the same record is opened afresh, whatever the form itself opens or closes. */
  var BACK = null, INMOK = false;
  function isPage(o) { return !!o && o.classList.contains('sl-page'); }
  function pageOf(o) {
    var d = o.querySelector('.sl-dir button.on[data-act][data-id]'), f = o.querySelector('.hx-drawer-f [data-id],.sl-ph [data-id]'), t = o.querySelector('.rec-tabs button.on,.sl-in .hx-dtab.on');
    return { el: o, rec: o.dataset.rec || '', act: d && d.dataset.act, id: d ? d.dataset.id : '', cid: f ? f.dataset.id : '', tab: t ? tabName(t) : '', n: SAVES };
  }
  function tabName(t) { return t.textContent.replace(/\s*\(\d+\)\s*$/, '').trim(); }
  function reopen(b) {
    var V = { AST: 'astView', TRN: 'trnView', MNT: 'mntView', AUD: 'audView', EXP: 'expView', REC: 'recView', INT: 'intView', CAN: 'candView', VAC: 'vacView' };
    var id = /-\d/.test(b.rec) ? b.rec : b.id || b.cid, a = b.rec === 'OFFER' ? 'offerOpen' : /-\d/.test(b.rec) ? V[id.slice(0, 3)] : b.act || V[id.slice(0, 3)]; if (b.rec === 'OFFER') id = b.cid || b.id;
    if (!id || !ACTIONS[a]) return; var x = document.createElement('button'); x.dataset.id = id; ACTIONS[a](x, { stopPropagation: function () {}, preventDefault: function () {}, target: x });
    if (b.tab) setTimeout(function () { var t = OV && [].slice.call(OV.querySelectorAll('.rec-tabs button,.sl-in .hx-dtab')).find(function (y) { return tabName(y) === b.tab; }); if (t && !t.classList.contains('on')) t.click(); }, 80);
  }
  function settle() {
    var b = BACK; if (!b || !b.due) return; b.due = false;
    if (OV && OV !== b.el && !isPage(OV) && !(window.SLIsDetail && window.SLIsDetail(OV.querySelector('.hx-drawer')))) return; /* one form led to another */
    BACK = null;
    if (b.n !== SAVES || !document.contains(b.el)) { b.el.remove(); return reopen(b); }
    if (OV) b.el.remove(); else OV = b.el;
  }
  function due() { if (BACK && !BACK.due) { BACK.due = true; Promise.resolve().then(settle); } }
  function closeAll() { if (BACK) { BACK.el.remove(); BACK = null; } if (OV) { OV.remove(); OV = null; } }
  function closeOverlay() {
    if (!OV) return;
    if (!BACK && INMOK && isPage(OV) && !/^(delete|remove)/i.test(MD ? (MD.querySelector('h3') || {}).textContent || '' : '')) { BACK = pageOf(OV); BACK.n = -1; } /* saved from a popup on the page */
    OV.remove(); OV = null; due();
  }
  function drawer(title, sub, body, foot, tabsHtml) {
    var prev = OV; OV = document.createElement('div'); OV.className = 'hx-overlay hx' + slc();
    OV.style.cssText = 'gap:0;font-size:14px';
    OV.innerHTML = '<div class="hx-drawer' + (tabsHtml ? ' wide' : '') + '"><div class="hx-drawer-h"><div class="hx-dh-t"><p class="hx-dtitle">' + title + '</p>' + (tabsHtml && sub ? '<p class="hx-dsub">' + esc(sub) + '</p>' : '') + '</div>' + '<button class="hx-x" data-act="close" aria-label="Close">&times;</button>' + '</div>' + (tabsHtml || '') + '<div class="hx-drawer-b">' + relabel(body) + '</div>' + (foot ? '<div class="hx-drawer-f">' + foot + '</div>' : '') + '</div>';
    OV.addEventListener('click', onClick); OV.addEventListener('change', onChange); OV.addEventListener('input', onInput);
    OV.addEventListener('mousedown', function (e) { if (e.target === OV) closeOverlay(); });
    var det = !!(window.SLIsDetail && window.SLIsDetail(OV.querySelector('.hx-drawer')));
    if (prev && isPage(prev) && !det) BACK = pageOf(prev); else if (prev) prev.remove();
    if (det) due();
    document.body.appendChild(OV);
    enhance(OV);
    return OV;
  }
  var MD = null;
  function modal(title, body, foot) {
    closeModal();
    /* a popup that is only read closes with the cross on top; the buttons at the bottom are for actions */
    var x = '', f = String(foot || '').replace(/<button[^>]*data-act="mclose"[^>]*>\s*Close\s*<\/button>/, function () { x = '<button type="button" class="hx-x" data-act="mclose" aria-label="Close">&times;</button>'; return ''; }); foot = f;
    MD = document.createElement('div'); MD.className = 'hx-modal-wrap hx' + slc(); MD.style.cssText = 'gap:0';
    MD.innerHTML = '<div class="hx-modal"><div class="hx-mh"><h3>' + esc(title) + '</h3>' + x + '</div>' + relabel(body) + '<div class="hx-mf">' + foot + '</div></div>';
    MD.addEventListener('click', onClick); MD.addEventListener('change', onChange); MD.addEventListener('input', onInput);
    document.body.appendChild(MD);
    enhance(MD);
    return MD;
  }
  function closeModal() { if (MD) { MD.remove(); MD = null; } }
  function confirmBox(title, text, okLabel, fn, danger) {
    modal(title, '<p class="hx-help">' + esc(text) + '</p>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn ' + (danger ? 'danger' : 'pri') + '" data-act="mok">' + esc(okLabel) + '</button>');
    UI.mok = fn;
  }
  var MENU = null;
  function closeMenu() { if (MENU) { MENU.remove(); MENU = null; } }
  function menu(anchor, items) {
    closeMenu();
    MENU = document.createElement('div'); MENU.className = 'hx-menu hx'; MENU.style.cssText = 'gap:0';
    MENU.innerHTML = items.map(function (it, i) { return '<button data-i="' + i + '" class="' + (it.danger ? 'danger' : '') + '">' + esc(it.label) + '</button>'; }).join('');
    var r = anchor.getBoundingClientRect();
    MENU.style.top = Math.min(r.bottom + 6, window.innerHeight - 40 * items.length - 20) + 'px';
    MENU.style.left = Math.max(8, r.right - 190) + 'px';
    MENU.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var it = items[+b.dataset.i]; closeMenu(); it.fn(); });
    document.body.appendChild(MENU);
  }
  document.addEventListener('mousedown', function (e) { if (MENU && !MENU.contains(e.target)) closeMenu(); }, true);


  // ---------- custom dropdown (same look as the app's select menu) ----------
  var DDM = null;
  function closeDD() { if (DDM) { DDM.menu.remove(); DDM.wrap.classList.remove('open'); DDM = null; } }
  function ddText(sel) { var o = sel.options[sel.selectedIndex]; return o && o.value !== '' ? o.textContent : ''; }
  function openDD(btn, sel, wrap, includeEmpty, scope) {
    if (DDM && DDM.sel === sel) { closeDD(); return; }
    closeDD();
    var r = btn.getBoundingClientRect(), menu = document.createElement('div'); menu.className = 'hx-ddm hx';
    var clr = sel.hasAttribute('data-clr'); /* the chosen option can be clicked again to clear it */
    var items = Array.prototype.filter.call(sel.options, function (o) { return includeEmpty || o.value !== ''; });
    menu.innerHTML = items.length ? items.map(function (o) { return '<button type="button" data-v="' + esc(o.value) + '" class="' + (o.selected ? 'on' : '') + '"' + (o.selected && clr ? ' title="Click to clear"' : '') + '>' + (o.selected && clr ? '<svg style="float:right;margin-top:2px" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-label="Clear"><path d="M6 6l12 12M18 6 6 18"/></svg>' : '') + esc(o.textContent) + '</button>'; }).join('') : '<p class="hx-help" style="padding:10px 16px">No options</p>';
    var h = Math.min(280, items.length * 40 + 12), below = window.innerHeight - r.bottom > h + 12;
    menu.style.cssText = 'position:fixed;left:' + r.left + 'px;min-width:' + r.width + 'px;' + (below ? 'top:' + (r.bottom + 6) : 'top:' + Math.max(8, r.top - h - 6)) + 'px;z-index:120';
    menu.addEventListener('mousedown', function (ev) { ev.stopPropagation(); });
    menu.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-v]'); if (!b) return; sel.value = clr && sel.value === b.dataset.v ? '' : b.dataset.v; closeDD(); btn.textContent = includeEmpty ? sel.options[sel.selectedIndex].textContent : ddText(sel); sel.dispatchEvent(new Event('change', { bubbles: true })); if (scope && scope !== ROOT) refreshDD(scope); });
    document.body.appendChild(menu); if (includeEmpty && r.left + menu.offsetWidth > window.innerWidth - 24) menu.style.left = Math.max(8, r.right - menu.offsetWidth) + 'px'; wrap.classList.add('open'); DDM = { menu: menu, wrap: wrap, sel: sel };
  }
  /* a filter keeps its width whatever is chosen: that of its "All ..." option, else of its longest option */
  function keepWidth(btn, sel) {
    var o = [].slice.call(sel.options), now = btn.textContent, w = 0; if (!o.length || !btn.getClientRects().length) return; btn.title = now;
    (o[0].value === '' ? [o[0]] : o).forEach(function (x) { btn.textContent = x.textContent; w = Math.max(w, btn.getBoundingClientRect().width); }); btn.textContent = now; if (w) btn.style.setProperty('width', Math.ceil(w) + 'px', 'important');
  }
  function enhance(scope) {
    if (!scope) return;
    scope.querySelectorAll('.hx-sel > select.hx-select').forEach(function (sel) {
      var wrap = sel.parentNode, btn = wrap.querySelector('.hx-dd');
      if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hx-dd'; wrap.insertBefore(btn, sel.nextSibling); btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openDD(btn, sel, wrap, false, scope); }); }
      btn.textContent = ddText(sel);
    });
    scope.querySelectorAll('.hx-toolbar select.hx-select, .hx-sec-h select.hx-select, .py-tb select.hx-select').forEach(function (sel) {
      if (sel.parentNode.classList.contains('hx-tsel')) return;
      var wrap = document.createElement('span'); wrap.className = 'hx-tsel'; sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel);
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hx-tdd'; btn.textContent = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : ''; wrap.appendChild(btn);
      btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openDD(btn, sel, wrap, true, scope); });
      keepWidth(btn, sel);
    });
  }
  function refreshDD(scope) { scope.querySelectorAll('.hx-sel').forEach(function (w) { var s = w.querySelector('select'), b = w.querySelector('.hx-dd'); if (s && b) b.textContent = ddText(s); }); }
  document.addEventListener('mousedown', function () { closeDD(); });
  document.addEventListener('scroll', function () { closeDD(); }, true);
  // ---------- event handling ----------
  var ACTIONS = {};
  function onClick(e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var host = e.currentTarget; if (host && host.classList && host.classList.contains('hx-host') && ROOT !== host) ROOT = host;
    var a = b.dataset.act;
    if (a === 'close') return closeOverlay();
    if (a === 'mclose') return closeModal();
    if (a === 'mok') { var f = UI.mok, r; INMOK = true; try { r = f ? f() : false; } finally { INMOK = false; } if (r !== false) closeModal(); return; }
    if (a === 'pickfile') { var inpEl = b.tagName === 'INPUT' ? b : b.parentNode.querySelector('input'); window.HXFILES.pick(inpEl); return; }
    if (ACTIONS[a]) { e.preventDefault(); ACTIONS[a](b, e); }
    if (OV) enhance(OV); if (MD) enhance(MD);
  }
  var CHANGES = {}, INPUTS = {};
  INPUTS.sideq = function (t) { var q = norm(t.value); ROOT.querySelectorAll('.hx-side-g button').forEach(function (b) { b.style.display = !q || norm(b.textContent).indexOf(q) >= 0 ? '' : 'none'; }); };
  function onChange(e) { var t = e.target; var k = t.dataset && t.dataset.chg; if (k && CHANGES[k]) CHANGES[k](t, e); if (OV) enhance(OV); if (MD) enhance(MD); }
  function onInput(e) { var t = e.target; var k = t.dataset && t.dataset.inp; if (k && INPUTS[k]) INPUTS[k](t, e); }

  function render() {
    if (!ROOT || !document.contains(ROOT)) { var hosts = document.querySelectorAll('.hx-host'); if (hosts.length) ROOT = hosts[hosts.length - 1]; }
    if (!ROOT) return;
    try { renderInner(); } catch (e) { console.error('[HRMSX]', e); ROOT.innerHTML = '<div class="hx"><div class="hx-empty">This section ran into an error: ' + esc(e && e.message) + '</div></div>'; }
  }
  /* set to false to bring the dashboard back */
  var DASH_OFF = true;
  function dashOff() { return '<div class="dm" role="status"><span class="dm-r"><i><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:scaleX(-1)"><path d="M14.7 6.3a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940l-3.760 3.760z"/></svg></i></span><span class="dm-p"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l1.500 4"/></svg>Under maintenance</span><h2>Dashboard</h2><p>Dashboard is under maintenance and will be available soon.</p><span class="dm-d" aria-hidden="true"><u></u><u></u><u></u></span><small>We\'re polishing this experience \u2014 check back soon.</small></div>'; }
  function renderInner() {
    refreshAll();
    var html = '';
    if (ROUTE === 'recruitment') html = renderRecruitment();
    else if (ROUTE === 'onboarding') html = renderOnboarding();
    else if (ROUTE === 'dashboard') html = DASH_OFF ? dashOff() : renderDashboard();
    else if (ROUTE === 'assets') html = renderAssets();
    else if (ROUTE === 'adminExpenses') html = renderExpenses();
    else if (ROUTE === 'settings') html = renderSettings();
    else if (window.HXPAGES && window.HXPAGES[ROUTE]) html = window.HXPAGES[ROUTE]();
    else html = renderPlaceholder();
    ROOT.innerHTML = '<div class="hx' + slc() + '">' + relabel(html) + '</div>';
    afterRender();
  }
  var AFTER = [];
  function afterRender() { var a = AFTER; AFTER = []; a.forEach(function (f) { f(); }); enhance(ROOT); }
  function rerender() { save(); render(); }

  function subFromHash() { var h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'); return h[1] || ''; }
  function setSub(s) { var base = location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[0]; history.replaceState(null, '', '#/' + base + (s ? '/' + s : '')); }

  // ---------- placeholder ----------
  var NAMES = { dashboard: 'Dashboard', assets: 'Asset Management', adminExpenses: 'Admin Expenses', settings: 'HRMS Masters' };
  function renderPlaceholder() {
    return head(NAMES[ROUTE] || ROUTE) + '<div class="hx-body"><section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">' + esc(NAMES[ROUTE] || ROUTE) + '</p></div><div class="hx-sec-b">' + empty('This section is being built in the next stage. Recruitment and Onboarding are ready to try.') + '<div class="hx-row" style="justify-content:center"><button class="hx-btn pri" data-act="goto" data-v="recruitment">Open Recruitment</button><button class="hx-btn" data-act="goto" data-v="onboarding">Open Onboarding</button></div></div></section></div>';
  }
  ACTIONS.goto = function (b) { location.hash = '#/' + b.dataset.v; };

  // =====================================================================
  // RECRUITMENT
  // =====================================================================
  var R = { tab: 'dashboard', vq: '', vstatus: '', cq: '', cstatus: '', cvac: '', unlinked: false, iq: '' };
  function renderRecruitment() {
    var sub = subFromHash(); if (['dashboard', 'vacancies', 'candidates', 'interviews', 'offers'].indexOf(sub) >= 0) R.tab = sub;
    var act = R.tab === 'vacancies' ? '<button class="hx-btn pri" data-act="vacNew">+ New vacancy</button>' : R.tab === 'candidates' ? '<button class="hx-btn pri" data-act="candNew">+ Add candidate</button>' : R.tab === 'interviews' ? '<button class="hx-btn pri" data-act="intNew">+ Schedule interview</button>' : '';
    var body = R.tab === 'dashboard' ? recDash() : R.tab === 'vacancies' ? vacList() : R.tab === 'candidates' ? candList() : R.tab === 'interviews' ? intList() : offerList();
    return head('Recruitment', act) + '<div class="hx-body">' + sideNav('Recruitment', [['dashboard', 'Hiring dashboard'], ['vacancies', 'Vacancies'], ['candidates', 'Candidates'], ['interviews', 'Interviews'], ['offers', 'Decision and offer']], R.tab, 'rtab') + body + '</div>';
  }
  ACTIONS.rtab = function (b) { R.tab = b.dataset.v; setSub(R.tab); render(); };

  function recDash() {
    if (window.HXREC) return window.HXREC.dash();
    var C = DB.candidates, I = DB.interviews;
    var k = [
      ['Open vacancies', DB.vacancies.filter(function (v) { return v.status === 'Open'; }).length, 'vacancies', 'Open'],
      ['Candidates', C.length, 'candidates', ''],
      ['Interviews scheduled', I.filter(function (i) { return i.status === 'Scheduled'; }).length, 'interviews', ''],
      ['Interviews completed', I.filter(function (i) { return i.status === 'Completed'; }).length, 'interviews', ''],
      ['Selected', C.filter(function (c) { return c.status === 'Selected'; }).length, 'candidates', 'Selected'],
      ['Rejected', C.filter(function (c) { return c.status === 'Rejected'; }).length, 'candidates', 'Rejected'],
      ['On hold', C.filter(function (c) { return c.status === 'On hold'; }).length, 'candidates', 'On hold'],
      ['CVs received', C.filter(function (c) { return c.cvStatus === 'Received'; }).length, 'candidates', ''],
      ['CVs pending', C.filter(function (c) { return c.cvStatus === 'Pending'; }).length, 'candidates', ''],
      ['Actual joiners', DB.cases.filter(function (x) { return x.stage === 'Joined'; }).length, 'onboarding', '']
    ];
    var deadlines = DB.vacancies.filter(function (v) { var d = daysUntil(v.lastDate); return v.status !== 'Closed' && v.status !== 'Filled' && d <= 3; }).sort(function (a, b) { return parse(a.lastDate) - parse(b.lastDate); });
    var tasks = [];
    DB.vacancies.forEach(function (v) { (v.custom || []).forEach(function (r) { tasks.push({ v: v, r: r }); }); });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Hiring dashboard</p><span class="hx-help">Every number opens its filtered list</span></div><div class="hx-sec-b"><div class="hx-kpis">' +
      k.map(function (x) { return '<div class="hx-kpi" data-act="kpi" data-tab="' + x[2] + '" data-st="' + x[3] + '"><b>' + x[1] + '</b><span>' + esc(x[0]) + '</span></div>'; }).join('') +
      '</div><div class="hx-grid2" style="margin-top:16px"><div><p class="hx-sub">Vacancy deadlines</p>' + (deadlines.length ? '<div class="hx-list">' + deadlines.map(function (v) { return '<div class="hx-li" style="cursor:pointer" data-act="vacView" data-id="' + v.id + '"><div><b>' + esc(v.name) + '</b><div class="hx-help">' + esc(v.owner) + ' · ' + fmt(v.lastDate) + '</div></div>' + countdown(v) + '</div>'; }).join('') + '</div>' : '<p class="hx-help">No vacancy closes in the next 3 days.</p>') +
      '</div><div><p class="hx-sub">My reminders</p>' + (tasks.length ? '<div class="hx-list">' + tasks.map(function (t) { return '<div class="hx-li" style="cursor:pointer" data-act="vacView" data-id="' + t.v.id + '"><div><b>' + esc(t.r.note) + '</b><div class="hx-help">' + esc(t.v.name) + '</div></div>' + chip(fmt(t.r.date), daysUntil(t.r.date) <= 0 ? 'c-red' : 'c-navy') + '</div>'; }).join('') + '</div>' : '<p class="hx-help">No reminders set.</p>') + '</div></div></div></section>';
  }
  ACTIONS.kpi = function (b) { var t = b.dataset.tab; if (t === 'onboarding') { location.hash = '#/onboarding'; return; } R.tab = t; if (t === 'vacancies') R.vstatus = b.dataset.st; if (t === 'candidates') R.cstatus = b.dataset.st; setSub(t); render(); };

  // ----- vacancies -----
  function vacList() {
    var list = DB.vacancies.filter(function (v) { return !v.deleted && (!window.HXCO || window.HXCO.ok(v.company)) && (!R.vstatus || v.status === R.vstatus) && (!R.vq || norm(v.name + v.company + v.dept).indexOf(norm(R.vq)) >= 0); });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Vacancies</p><span class="hx-help">' + list.length + ' shown</span></div><div class="hx-sec-b"><div class="hx-toolbar"><input class="hx-input" placeholder="Search vacancies" value="' + esc(R.vq) + '" data-inp="vq">' + '<select class="hx-select" data-chg="vstatus">' + opts(['Draft', 'Open', 'On hold', 'Filled', 'Expired', 'Closed'], R.vstatus, 'All statuses') + '</select>' + (window.HXCO ? window.HXCO.sel() : '') + '</div>' +
      (list.length ? '<table class="hx-table"><thead><tr><th>Vacancy ID</th><th>Vacancy name</th><th>Company</th><th>Department</th><th>Openings</th><th>Candidates</th><th>Last date</th><th>Owner</th><th>Status</th><th></th></tr></thead><tbody>' + list.map(function (v) {
        return '<tr class="click" data-act="vacView" data-id="' + v.id + '"><td>' + v.id + '</td><td><b>' + esc(v.name) + '</b></td><td>' + esc(v.company) + '</td><td>' + esc(v.dept) + '</td><td>' + filled(v) + ' / ' + v.openings + '</td><td>' + linkedCount(v) + '</td><td>' + fmt(v.lastDate) + '<div style="margin-top:4px">' + countdown(v) + '</div></td><td>' + esc(v.owner) + '</td><td>' + st(v.status) + '</td><td><button class="hx-dots" data-act="vacMenu" data-id="' + v.id + '" aria-label="Actions">&middot;&middot;&middot;</button></td></tr>';
      }).join('') + '</tbody></table>' : empty('No vacancies match these filters.')) + '</div></section>';
  }
  INPUTS.vq = function (t) { R.vq = t.value; var pos = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="vq"]'); n.focus(); n.setSelectionRange(pos, pos); };
  CHANGES.vstatus = function (t) { R.vstatus = t.value; render(); };
  ACTIONS.vacMenu = function (b, e) {
    e.stopPropagation(); var v = vac(b.dataset.id);
    var items = [{ label: 'View', fn: function () { vacView(v.id); } }];
    if (v.status !== 'Closed') items.push({ label: 'Edit', fn: function () { vacForm(v); } });
    if (v.status === 'Closed') items.push({ label: 'Reopen', fn: function () { v.status = 'Open'; refreshVacancy(v); audit('Reopened ' + v.id); rerender(); toast('Vacancy reopened'); } });
    if (v.status !== 'Closed') items.push({ label: 'Close', fn: function () { confirmBox('Close vacancy?', 'Closing keeps the history of linked candidates. A closed vacancy is read-only until reopened.', 'Close vacancy', function () { v.status = 'Closed'; audit('Closed ' + v.id); rerender(); toast('Vacancy closed'); }); } });
    if (v.status !== 'Closed') items.push(v.status === 'On hold' ? { label: 'Resume', fn: function () { v.status = 'Open'; refreshVacancy(v); audit('Resumed ' + v.id); rerender(); } } : { label: 'Put on hold', fn: function () { v.status = 'On hold'; audit('Put on hold ' + v.id); rerender(); toast('Vacancy is on hold. New candidates cannot be linked.'); } });
    items.push({ label: 'Delete', danger: true, fn: function () { vacDelete(v); } });
    menu(b, items);
  };
  function vacDelete(v) {
    var n = linkedCount(v);
    if (n > 0) { modal('Delete not allowed', '<p class="hx-help">' + n + ' candidates are linked to this vacancy. Close it instead of deleting.</p>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Close vacancy</button>'); UI.mok = function () { v.status = 'Closed'; audit('Closed ' + v.id); rerender(); toast('Vacancy closed'); }; return; }
    confirmBox('Delete vacancy?', 'This vacancy has no linked candidates. It will be removed from the list and kept in the audit log.', 'Delete', function () { v.deleted = true; audit('Deleted (soft) ' + v.id); rerender(); toast('Vacancy deleted'); }, true);
  }
  ACTIONS.vacNew = function () { vacForm(null); };
  function vacForm(v, prefill, onSaved) {
    if (window.HXREC) return window.HXREC.form(v, prefill, onSaved);
    var isNew = !v; var x = v || Object.assign({ name: '', desc: '', openings: 1, company: '', site: '', dept: '', position: '', grade: '', owner: 'Sanya Patel (HR)', lastDate: '', targetJoin: '', reminders: [{ days: 7, to: 'Owner + HR' }, { days: 3, to: 'Owner + HR' }, { days: 1, to: 'Owner + HR' }], attachments: [] }, prefill || {});
    var body = '<div class="hx-grid2">' + field('Vacancy name', inp('name', x.name), true) + field('Sub-Department', inp('position', x.position), true) + '</div>' +
      field('Description', ta('desc', x.desc), true, 'JD, responsibilities, requirements') +
      '<div class="hx-grid3">' + field('Hiring company', sel('company', M.companies, x.company, 'Select', 'data-chg="vcompany"'), true) + field('Site / Plant', sel('site', M.sites[x.company] || [], x.site, x.company ? 'Select' : 'Select company first'), true) + field('Department', sel('dept', M.departments, x.dept, 'Select'), true) + '</div>' +
      '<div class="hx-grid3">' + field('No. of openings', inp('openings', x.openings, 'number', 'min="1"'), true, isNew ? '' : 'Filled: ' + filled(x)) + field('Grade', sel('grade', M.grades, x.grade, 'None')) + field('Vacancy owner', sel('owner', M.users, x.owner, 'Select'), true, 'Receives the reminders') + '</div>' +
      '<div class="hx-grid2">' + field('Last date (closing date)', inp('lastDate', x.lastDate, 'date'), true, 'The timer runs from this date') + field('Target joining date', inp('targetJoin', x.targetJoin, 'date'), false, 'Must be after the last date') + '</div>' +
      field('Attachments', fileInp('attach', (x.attachments || []).join(', ')), false, 'JD PDF, approval note') +
      '<p class="hx-sub">Reminders</p><div class="hx-list" id="hx-rem">' + (x.reminders || []).map(remRow).join('') + '</div><div><button type="button" class="hx-btn sm" data-act="remAdd">+ Add reminder</button></div>';
    drawer(isNew ? 'New vacancy' : 'Edit ' + esc(x.name), isNew ? 'Recruitment' : x.id, body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="vacSave">' + (isNew ? 'Create vacancy' : 'Save changes') + '</button>');
    UI.vacEditing = v; UI.vacSaved = onSaved;
  }
  function remRow(r) { return '<div class="hx-li"><div class="hx-row"><input class="hx-input" style="width:80px" type="number" min="0" data-rem="days" value="' + esc(r.days) + '"><span class="hx-help">days before, notify</span><select class="hx-select" style="width:auto" data-rem="to">' + opts(['Owner + HR', 'Owner', 'HR'], r.to) + '</select></div><button type="button" class="hx-btn sm ghost" data-act="remDel">Remove</button></div>'; }
  ACTIONS.remAdd = function () { OV.querySelector('#hx-rem').insertAdjacentHTML('beforeend', remRow({ days: 1, to: 'Owner + HR' })); };
  ACTIONS.remDel = function (b) { b.closest('.hx-li').remove(); };
  CHANGES.vcompany = function (t) { var s = OV.querySelector('[name="site"]'); s.innerHTML = opts(M.sites[t.value] || [], '', 'Select'); };
  ACTIONS.vacSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true; var v = UI.vacEditing;
    function need(k, l) { if (!String(f[k] || '').trim()) { setErr(OV, l, 'Required'); ok = false; } }
    need('name', 'Vacancy name'); need('position', 'Sub-Department'); need('desc', 'Description'); need('company', 'Hiring company'); need('site', 'Site / Plant'); need('dept', 'Department'); need('owner', 'Vacancy owner'); need('lastDate', 'Last date (closing date)');
    var op = parseInt(f.openings, 10); if (!(op >= 1)) { setErr(OV, 'No. of openings', 'Enter at least 1'); ok = false; }
    if (v && op < filled(v)) { setErr(OV, 'No. of openings', filled(v) + ' candidates are already in Offer Accepted, openings cannot be less than ' + filled(v)); ok = false; }
    if (f.lastDate && daysUntil(f.lastDate) < 0 && (!v || f.lastDate !== v.lastDate)) { setErr(OV, 'Last date (closing date)', 'The last date cannot be in the past'); ok = false; }
    if (f.targetJoin && f.lastDate && parse(f.targetJoin) <= parse(f.lastDate)) { setErr(OV, 'Target joining date', 'Must be after the last date'); ok = false; }
    if (!ok) return;
    var rems = []; OV.querySelectorAll('#hx-rem .hx-li').forEach(function (li) { rems.push({ days: +li.querySelector('[data-rem="days"]').value || 0, to: li.querySelector('[data-rem="to"]').value }); });
    function apply() {
      var t = v || { id: next('VAC'), status: 'Open', custom: [], created: iso(today()) };
      Object.assign(t, { name: f.name.trim(), desc: f.desc, openings: op, company: f.company, site: f.site, dept: f.dept, position: f.position, grade: f.grade, owner: f.owner, lastDate: f.lastDate, targetJoin: f.targetJoin, reminders: rems, attachments: f.attach ? f.attach.split(', ') : [] });
      if (!v) DB.vacancies.unshift(t);
      if (t.status === 'Expired' && daysUntil(t.lastDate) >= 0) t.status = 'Open';
      refreshVacancy(t);
      audit((v ? 'Edited ' : 'Created ') + t.id);
      closeOverlay(); rerender(); toast(v ? 'Vacancy saved' : 'Vacancy created');
      if (UI.vacSaved) { var cb = UI.vacSaved; UI.vacSaved = null; cb(t); }
    }
    if (v && linkedCount(v) > 0 && (f.company !== v.company || f.site !== v.site || f.dept !== v.dept)) {
      confirmBox('Change company, site or department?', 'Data of ' + linkedCount(v) + ' linked candidates will also change.', 'Save anyway', function () { apply(); });
      return;
    }
    apply();
  };
  ACTIONS.vacView = function (b) { vacView(b.dataset.id); };
  function vacView(id) {
    if (window.HXREC) return window.HXREC.view(id);
    var v = vac(id); refreshVacancy(v);
    var cands = DB.candidates.filter(function (c) { return c.vacancy === v.id; });
    var expiredPrompt = v.status === 'Expired' ? '<div class="hx-li" style="background:#FEE2E2;border-color:#fecaca"><div><b>The last date has passed and openings are not filled.</b><div class="hx-help">Extend the last date or close the vacancy.</div></div><div class="hx-row"><button class="hx-btn sm" data-act="vacExtend" data-id="' + v.id + '">Extend last date</button><button class="hx-btn sm danger" data-act="vacCloseNow" data-id="' + v.id + '">Close vacancy</button></div></div>' : '';
    var body = expiredPrompt + '<div class="hx-row">' + st(v.status) + countdown(v) + '</div><div class="hx-kv"><div><span>Company</span><b>' + esc(v.company) + '</b></div><div><span>Site / Plant</span><b>' + esc(v.site) + '</b></div><div><span>Department</span><b>' + esc(v.dept) + '</b></div><div><span>Sub-Department</span><b>' + esc(v.position) + '</b></div><div><span>Grade</span><b>' + esc(v.grade || '-') + '</b></div><div><span>Owner</span><b>' + esc(v.owner) + '</b></div><div><span>Openings</span><b>' + filled(v) + ' / ' + v.openings + '</b></div><div><span>Last date</span><b>' + fmt(v.lastDate) + '</b></div><div><span>Target joining</span><b>' + fmt(v.targetJoin) + '</b></div></div>' +
      '<p class="hx-sub">Description</p><p>' + esc(v.desc) + '</p>' + (v.attachments && v.attachments.length ? '<p class="hx-help">Attachments: ' + esc(v.attachments.join(', ')) + '</p>' : '') +
      '<p class="hx-sub">Reminders</p><p class="hx-help">' + ((v.reminders || []).map(function (r) { return r.days + ' days before (' + r.to + ')'; }).join(', ') || 'None') + '</p>' +
      '<div class="hx-row" style="justify-content:space-between"><p class="hx-sub">Remind me</p><button class="hx-btn sm" data-act="remindMe" data-id="' + v.id + '">+ Remind me</button></div>' + ((v.custom || []).length ? '<div class="hx-list">' + v.custom.map(function (r, i) { return '<div class="hx-li"><div><b>' + esc(r.note) + '</b><div class="hx-help">' + fmt(r.date) + '</div></div><button class="hx-btn sm ghost" data-act="remindDel" data-id="' + v.id + '" data-i="' + i + '">Remove</button></div>'; }).join('') + '</div>' : '<p class="hx-help">No custom reminders.</p>') +
      '<p class="hx-sub">Linked candidates (' + cands.length + ')</p>' + (cands.length ? '<div class="hx-list">' + cands.map(function (c) { return '<div class="hx-li" style="cursor:pointer" data-act="candView" data-id="' + c.id + '"><div><b>' + esc(cname(c)) + '</b><div class="hx-help">' + c.id + ' · ' + esc(c.stage) + '</div></div>' + st(c.status) + '</div>'; }).join('') + '</div>' : '<p class="hx-help">No candidates linked yet.</p>');
    drawer(esc(v.name), v.id, body, v.status !== 'Closed' ? '<button class="hx-btn" data-act="vacEditFrom" data-id="' + v.id + '">Edit</button>' : '<button class="hx-btn" data-act="vacReopen" data-id="' + v.id + '">Reopen</button>');
  }
  ACTIONS.vacEditFrom = function (b) { vacForm(vac(b.dataset.id)); };
  ACTIONS.vacReopen = function (b) { var v = vac(b.dataset.id); v.status = 'Open'; refreshVacancy(v); audit('Reopened ' + v.id); save(); render(); vacView(v.id); toast('Vacancy reopened'); };
  ACTIONS.vacExtend = function (b) { var v = vac(b.dataset.id); modal('Extend last date', field('New last date', inp('nd', addDays(14), 'date'), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Extend</button>'); UI.mok = function () { var d = MD.querySelector('[name="nd"]').value; if (!d || daysUntil(d) < 0) { setErr(MD, 'New last date', 'Choose today or a later date'); return false; } v.lastDate = d; v.status = 'Open'; refreshVacancy(v); audit('Extended last date ' + v.id); save(); render(); vacView(v.id); toast('Last date extended'); }; };
  ACTIONS.vacCloseNow = function (b) { var v = vac(b.dataset.id); v.status = 'Closed'; audit('Closed ' + v.id); save(); render(); vacView(v.id); toast('Vacancy closed'); };
  ACTIONS.remindMe = function (b) { var v = vac(b.dataset.id); modal('Remind me', field('Date', inp('rd', addDays(1), 'date'), true) + field('Note', inp('rn', '', 'text', 'placeholder="Follow up with agency for CVs"'), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Add reminder</button>'); UI.mok = function () { var d = MD.querySelector('[name="rd"]').value, n = MD.querySelector('[name="rn"]').value.trim(); clearErr(MD); if (!d) { setErr(MD, 'Date', 'Required'); return false; } if (!n) { setErr(MD, 'Note', 'Required'); return false; } v.custom = v.custom || []; v.custom.push({ date: d, note: n }); save(); render(); vacView(v.id); toast('Reminder added'); }; };
  ACTIONS.remindDel = function (b) { var v = vac(b.dataset.id); v.custom.splice(+b.dataset.i, 1); save(); render(); vacView(v.id); };

  // ----- candidates -----
  function candList() {
    if (window.HXREC && window.HXREC.candList) return window.HXREC.candList(R, CAND_FLOW);
    var list = DB.candidates.filter(function (c) { return (!R.cstatus || c.status === R.cstatus) && (!R.cvac || c.vacancy === R.cvac) && (!R.unlinked || !c.vacancy) && (!R.cq || norm(cname(c) + c.id + c.phone + c.email).indexOf(norm(R.cq)) >= 0); });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Candidates</p><span class="hx-help">' + list.length + ' shown</span></div><div class="hx-sec-b"><div class="hx-toolbar"><input class="hx-input" placeholder="Search name, ref, phone" value="' + esc(R.cq) + '" data-inp="cq"><select class="hx-select" data-chg="cstatus">' + opts(Object.keys(CAND_FLOW), R.cstatus, 'All statuses') + '</select><select class="hx-select" data-chg="cvac">' + opts(DB.vacancies.filter(function (v) { return !v.deleted; }).map(function (v) { return [v.id, v.name]; }), R.cvac, 'All vacancies') + '</select><label class="hx-check"><input type="checkbox" data-chg="unlinked"' + (R.unlinked ? ' checked' : '') + '> Unlinked candidates (talent pool)</label></div>' +
      (list.length ? '<table class="hx-table"><thead><tr><th>Candidate ID</th><th>Employee ID</th><th>Candidate</th><th>Vacancy</th><th>Stage</th><th>CV</th><th>Experience</th><th>Source</th><th>Status</th><th>Status date</th><th></th></tr></thead><tbody>' + list.map(function (c) {
        var v = vac(c.vacancy);
        return '<tr class="click" data-act="candView" data-id="' + c.id + '"><td>' + c.id + '</td><td>' + esc(c.empId || '-') + '</td><td><b>' + esc(cname(c)) + '</b></td><td>' + (v ? esc(v.name) : chip('Unlinked', 'c-gray')) + '</td><td>' + esc(c.stage) + '</td><td>' + st(c.cvStatus) + '</td><td>' + esc(c.exp || 0) + ' yrs</td><td>' + esc(c.source || '-') + '</td><td>' + st(c.status) + '</td><td>' + fmt(c.statusDate) + '</td><td><button class="hx-dots" data-act="candMenu" data-id="' + c.id + '" aria-label="Actions">&middot;&middot;&middot;</button></td></tr>';
      }).join('') + '</tbody></table>' : empty('No candidates match these filters.')) + '</div></section>';
  }
  INPUTS.cq = function (t) { R.cq = t.value; var pos = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="cq"]'); n.focus(); n.setSelectionRange(pos, pos); };
  CHANGES.cstatus = function (t) { R.cstatus = t.value; render(); };
  CHANGES.cvac = function (t) { R.cvac = t.value; render(); };
  CHANGES.unlinked = function (t) { R.unlinked = t.checked; render(); };

  var CAND_ACT = { 'Shortlisted': 'Shortlist', 'Selected': 'Mark as Offer Accepted', 'Rejected': 'Reject', 'On hold': 'Put on hold', 'Backed off': 'Mark as backed off' };
  ACTIONS.candMenu = function (b, e) {
    e.stopPropagation(); var c = cand(b.dataset.id), cs = caseOf(c.id);
    var items = [{ label: 'View', fn: function () { candView(c.id); } }, { label: 'Edit', fn: function () { candForm(c); } }];
    if (['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0) items.push({ label: 'Schedule interview', fn: function () { intForm(null, c.id); } });
    (CAND_FLOW[c.status] || []).forEach(function (n) { items.push({ label: CAND_ACT[n] || 'Move to ' + n, fn: function () { ACTIONS.candStatus({ dataset: { id: c.id, v: n } }); } }); });
    if (cs) items.push({ label: 'Open onboarding case', fn: function () { ACTIONS.openCaseFromCand({ dataset: { id: cs.id } }); } });
    items.push({ label: 'Delete', danger: true, fn: function () { candDelete(c); } });
    menu(b, items);
  };
  ACTIONS.candStMenu = function (b, e) {
    e.stopPropagation(); var c = cand(b.dataset.id);
    menu(b, (CAND_FLOW[c.status] || []).map(function (n) { return { label: CAND_ACT[n] || 'Move to ' + n, fn: function () { ACTIONS.candStatus({ dataset: { id: c.id, v: n } }); } }; }));
  };
  function candDelete(c) {
    if (caseOf(c.id) || c.status === 'Selected' || c.status === 'Rejected' || c.status === 'Backed off') { modal('Delete not allowed', '<p class="hx-help">' + (caseOf(c.id) || c.status === 'Selected' ? 'This candidate is in Offer Accepted or has an onboarding case, so the record must stay.' : 'This candidate is ' + esc(c.status) + '. The record is needed to check if the same person applies again.') + '</p>', '<button class="hx-btn" data-act="mclose">Close</button>'); return; }
    confirmBox('Delete candidate?', cname(c) + ' (' + c.id + ') and their interviews will be removed from the lists. The deletion is noted in the audit log.', 'Delete', function () {
      DB.deletedCandidates = (DB.deletedCandidates || []).concat({ candidate: c, interviews: DB.interviews.filter(function (i) { return i.cand === c.id; }), date: iso(today()) });
      DB.interviews = DB.interviews.filter(function (i) { return i.cand !== c.id; });
      DB.candidates = DB.candidates.filter(function (x) { return x.id !== c.id; });
      audit('Deleted (soft) ' + c.id); rerender(); toast('Candidate deleted');
    }, true);
  }
  ACTIONS.candNew = function () { candForm(null); };
  function candForm(c) {
    if (window.HXREC && window.HXREC.candForm) return window.HXREC.candForm(c);
    UI.candSaved = null;
    var isNew = !c; var x = c || { first: '', last: '', dob: '', vacancy: '', cv: '', cvStatus: 'Pending', phone: '', email: '', education: '', exp: '', relExp: '', source: '', notice: '', curSal: '', expSal: '', offSal: '', remarks: '' };
    var openVacs = DB.vacancies.filter(function (v) { return !v.deleted && v.status !== 'Closed' && (v.status !== 'On hold' || v.id === x.vacancy); }).map(function (v) { return [v.id, v.name + ' (' + v.status + ')']; });
    var body = '<div class="hx-grid3">' + field('First name', inp('first', x.first), true) + field('Last name', inp('last', x.last), true) + field('Date of birth', inp('dob', x.dob, 'date'), true) + '</div>' +
      '<div class="hx-grid2">' + field('Vacancy', sel('vacancy', openVacs, x.vacancy, 'No vacancy (talent pool)'), false, 'On hold vacancies cannot get new candidates') + field('Source', sel('source', M.sources, x.source, 'Select')) + '</div>' +
      '<div class="hx-grid2">' + field('CV', fileInp('cv', x.cv)) + field('CV status', sel('cvStatus', ['Received', 'Pending'], x.cvStatus), true) + '</div>' +
      '<div class="hx-grid2">' + field('Phone', inp('phone', x.phone, 'tel', 'placeholder="+231 77 000 0000"'), true) + field('Email', inp('email', x.email, 'email', 'placeholder="name@company.com"'), true) + '</div>' +
      field('Education', ta('education', x.education)) +
      '<div class="hx-grid3">' + field('Total experience (years)', inp('exp', x.exp, 'number')) + field('Relevant experience (years)', inp('relExp', x.relExp, 'number')) + field('Notice period (days)', inp('notice', x.notice, 'number')) + '</div>' +
      '<p class="hx-sub">Salary <span class="hx-tag">Restricted view</span></p><div class="hx-grid3">' + field('Current salary (USD)', inp('curSal', x.curSal, 'number')) + field('Expected salary (USD)', inp('expSal', x.expSal, 'number')) + field('Offered salary (USD)', inp('offSal', x.offSal, 'number')) + '</div>' +
      field('Remarks', ta('remarks', x.remarks));
    drawer(isNew ? 'Add candidate' : 'Edit ' + esc(cname(x)), isNew ? 'Recruitment' : x.id, body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="candSave">' + (isNew ? 'Save candidate' : 'Save changes') + '</button>');
    UI.candEditing = c;
  }
  ACTIONS.candSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true; var c = UI.candEditing;
    function need(k, l) { if (!String(f[k] || '').trim()) { setErr(OV, l, 'Required'); ok = false; } }
    need('first', 'First name'); need('dob', 'Date of birth'); need('phone', 'Phone'); need('email', 'Email'); need('cvStatus', 'CV status');
    if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) { setErr(OV, 'Email', 'Enter a valid email'); ok = false; }
    if (!ok) return;
    function commit(existing, newApplication) {
      var t = existing || c;
      if (!t) { t = { id: next('CAN'), stage: 'Screening', status: 'New', reason: '', statusDate: iso(today()), history: [], empId: '' }; DB.candidates.unshift(t); t.history.push({ date: iso(today()), text: 'Candidate added' }); }
      if (newApplication) { t.history.push({ date: iso(today()), text: 'New application created on the same profile (previous: ' + t.status + ')' }); t.status = 'New'; t.stage = 'Screening'; t.reason = ''; t.statusDate = iso(today()); }
      Object.assign(t, { company: (vac(f.vacancy) || {}).company || f.company || t.company || '', first: f.first.trim(), middle: f.middle == null ? t.middle || '' : f.middle.trim(), last: f.last.trim(), dob: f.dob, nationality: f.nationality == null ? t.nationality || '' : f.nationality, vacancy: f.vacancy || null, cv: f.cv, cvStatus: f.cvStatus, phone: f.phone, email: f.email, education: f.education, exp: f.exp, relExp: f.relExp, source: f.source, referral: /^referr?al$/i.test(f.source || '') ? (f.referral == null ? t.referral || '' : f.referral.trim()) : '', agency: /^agency$/i.test(f.source || '') ? (f.agency == null ? t.agency || '' : f.agency.trim()) : '', portal: /^job portal$/i.test(f.source || '') ? (f.portal == null ? t.portal || '' : f.portal.trim()) : '', notice: f.notice, curSal: f.curSal, expSal: f.expSal, offSal: f.offSal, salCur: f.salCur || t.salCur || 'USD', curCur: f.curCur || t.curCur || '', remarks: f.remarks });
      R.unlinked = !t.vacancy;
      audit((c ? 'Edited ' : 'Saved ') + t.id); closeOverlay(); closeModal(); rerender(); toast(c ? 'Candidate saved' : 'Candidate added');
      if (UI.candSaved) { var cb = UI.candSaved; UI.candSaved = null; cb(t); }
    }
    if (c) return commit();
    // duplicate check: First name + DOB
    var m = DB.candidates.find(function (x) { return norm(x.first) === norm(f.first) && x.dob === f.dob; });
    if (!m) return commit();
    var mv = vac(m.vacancy);
    var info = '<div class="hx-li"><div><b>' + esc(cname(m)) + '</b> · ' + m.id + '<div class="hx-help">' + esc(m.phone) + ' · ' + esc(m.email) + '</div><div class="hx-help">Previous vacancy: ' + esc(mv ? mv.name : 'None') + ' · Status: ' + esc(m.status) + '</div></div></div>';
    var diff = '<button class="hx-btn ghost" data-act="dupDifferent">This is a different person</button>';
    UI.dupCommit = commit; UI.dupMatch = m;
    if (m.status === 'Rejected') {
      var until = addMonths(m.statusDate, M.reapplyMonths);
      if (daysUntil(until) > 0) {
        modal('Candidate was rejected recently', '<p class="hx-help">This candidate was rejected on ' + fmtDMY(m.statusDate) + '. They can be added again after ' + fmtDMY(until) + '.</p>' + info, diff + '<button class="hx-btn" data-act="dupViewOld">View old profile</button>');
      } else {
        modal('An old record was found', '<p class="hx-help">Create a new application on this profile? The old history stays visible below.</p>' + info, diff + '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Yes, new application</button>');
        UI.mok = function () { commit(m, true); return false; };
      }
    } else if (m.status === 'Backed off') {
      modal('Candidate backed off earlier', '<p class="hx-help">This person backed off earlier. You can continue; the old history stays on the same profile.</p>' + info, '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Continue</button>');
      UI.mok = function () { commit(m, true); return false; };
    } else {
      modal('Candidate already active', '<p class="hx-help">This candidate is already ' + esc(m.status) + (mv ? ' for the "' + esc(mv.name) + '" vacancy' : ' in the talent pool') + '.</p>' + info, diff + '<button class="hx-btn pri" data-act="dupViewOld">Open profile</button>');
    }
  };
  ACTIONS.dupViewOld = function () { var m = UI.dupMatch; closeModal(); candView(m.id); };
  ACTIONS.dupDifferent = function () {
    var body = MD.querySelector('.hx-modal');
    if (body.querySelector('[name="dreason"]')) return;
    body.insertAdjacentHTML('beforeend', field('Reason', inp('dreason', '', 'text', 'placeholder="Different phone and previous employer"'), true) + '<div class="hx-row" style="justify-content:flex-end"><button class="hx-btn pri" data-act="dupGo">Continue as new person</button></div>');
  };
  ACTIONS.dupGo = function () { var r = MD.querySelector('[name="dreason"]').value.trim(); if (!r) { setErr(MD, 'Reason', 'Add a reason'); return; } audit('Marked as different person from ' + UI.dupMatch.id + ': ' + r); UI.dupCommit(); };

  ACTIONS.candView = function (b) { candView(b.dataset.id); };
  function candView(id) {
    if (window.HXREC && window.HXREC.candPage) return window.HXREC.candPage(id);
    var c = cand(id), v = vac(c.vacancy), cs = caseOf(c.id);
    var nexts = CAND_FLOW[c.status] || [];
    var ints = DB.interviews.filter(function (i) { return i.cand === c.id; });
    var body = '<div class="hx-row">' + st(c.status) + (c.reason ? chip(c.reason, 'c-gray') : '') + (c.empId ? chip(c.empId, 'c-navy') : '') + chip('Stage: ' + c.stage, 'c-navy') + '</div>' +
      (nexts.length ? '' : '<p class="hx-help">' + (c.status === 'Rejected' ? 'The same person can apply again as a new entry after ' + M.reapplyMonths + ' months.' : c.status === 'Backed off' ? 'Can be added again (with a warning).' : '') + '</p>') +
      (cs && !window.HXREC ? '<div class="hx-li"><div><b>Onboarding case ' + cs.id + '</b><div class="hx-help">Stage: ' + esc(cs.exception || cs.stage) + '</div></div><button class="hx-btn sm" data-act="openCaseFromCand" data-id="' + cs.id + '">Open case</button></div>' : '') +
      '<div class="hx-kv"><div><span>Vacancy</span><b>' + esc(v ? v.name : 'Unlinked') + '</b></div><div><span>Date of birth</span><b>' + fmtDMY(c.dob) + '</b></div><div><span>Phone</span><b>' + esc(c.phone) + '</b></div><div><span>Email</span><b>' + esc(c.email) + '</b></div><div><span>CV</span><b>' + esc(c.cv || '-') + ' · ' + esc(c.cvStatus) + '</b></div><div><span>Source</span><b>' + esc(c.source || '-') + '</b></div><div><span>Experience</span><b>' + esc(c.exp || 0) + ' yrs (' + esc(c.relExp || 0) + ' relevant)</b></div><div><span>Notice period</span><b>' + esc(c.notice || '-') + ' days</b></div><div><span>Expected / Offered</span><b>' + money(c.expSal, window.HXCUR.cand(c)) + ' / ' + money(c.offSal, window.HXCUR.offer(c)) + '</b></div></div>' +
      '<p class="hx-sub">Interviews</p>' + (window.HXREC && window.HXREC.intRows ? window.HXREC.intRows(ints) : ints.length ? '<div class="hx-list">' + ints.map(function (i) { return '<div class="hx-li"><div><b>' + esc(i.round) + '</b><div class="hx-help">' + esc(i.panel.join(', ')) + ' · ' + fmt(i.at) + '</div></div>' + st(i.status) + (i.feedback.length ? chip(i.feedback[0].rec, i.feedback[0].rec === 'Recommend' ? 'c-green' : i.feedback[0].rec === 'Hold' ? 'c-amber' : 'c-red') : '') + '</div>'; }).join('') + '</div>' : '<p class="hx-help">No interviews yet.</p>') +
      '<p class="hx-sub">History</p><div class="hx-list">' + (c.history || []).slice().reverse().map(function (h) { return '<div class="hx-li"><span>' + esc(h.text) + '</span><span class="hx-help">' + fmt(h.date) + '</span></div>'; }).join('') + '</div>';
    drawer(esc(cname(c)), c.id, body, '<button class="hx-btn pri" data-act="intNewFor" data-id="' + c.id + '">Schedule interview</button>');
  }
  ACTIONS.candEdit = function (b) { candForm(cand(b.dataset.id)); };
  ACTIONS.openCaseFromCand = function (b) { closeOverlay(); location.hash = '#/onboarding'; setTimeout(function () { caseView(b.dataset.id); }, 50); };
  ACTIONS.candStatus = function (b) {
    var c = cand(b.dataset.id), to = b.dataset.v;
    if (to === 'Selected') return selectFlow(c);
    if (['Rejected', 'On hold', 'Backed off'].indexOf(to) >= 0) {
      modal('Mark as ' + to, field('Status reason', sel('sr', M.statusReasons, '', 'Select'), true) + field('Details', inp('srt', '')), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn ' + (to === 'Rejected' ? 'danger' : 'pri') + '" data-act="mok">Mark as ' + esc(to) + '</button>');
      UI.mok = function () { var r = MD.querySelector('[name="sr"]').value, t = MD.querySelector('[name="srt"]').value.trim(); if (!r) { setErr(MD, 'Status reason', 'Choose a reason'); return false; } setStatus(c, to, r + (t ? ': ' + t : '')); };
      return;
    }
    setStatus(c, to, '');
  };
  function setStatus(c, to, reason) {
    var was = c.status; c.status = to; c.reason = reason; c.statusDate = iso(today());
    if (to === 'Shortlisted' && c.stage === 'Screening') c.stage = 'HR';
    if (to === 'Shortlisted' && !c.empId) { c.empId = next('EMP'); c.history.push({ date: iso(today()), text: 'Employee ID ' + c.empId + ' created' }); }
    c.history.push({ date: iso(today()), text: 'Status ' + was + ' → ' + to + (reason ? ' (' + reason + ')' : '') });
    if (to === 'Backed off' && was === 'Selected') {
      var cs = caseOf(c.id);
      if (cs && cs.stage !== 'Joined') { cs.exception = 'Declined'; cs.history.push({ date: iso(today()), text: 'Candidate backed off → Declined' }); }
      var v = vac(c.vacancy); if (v) refreshVacancy(v);
    }
    audit('Candidate ' + c.id + ' ' + was + ' → ' + to);
    save(); render(); if (OV) candView(c.id); toast('Status changed to ' + to);
  }
  function selectFlow(c) {
    var v = vac(c.vacancy);
    if (!v || v.status === 'Closed') return linkVacancyPopup(c);
    if (filled(v) >= v.openings) { modal('Openings are full', '<p class="hx-help">Openings are full – increase openings or choose another vacancy.</p>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn" data-act="mok">Choose another vacancy</button>'); UI.mok = function () { closeModal(); linkVacancyPopup(c); return false; }; return; }
    confirmBox('Move ' + cname(c) + ' to Offer Accepted?', 'An onboarding case will open in Docs pending.', 'Confirm', function () { doSelect(c, v); });
  }
  function linkVacancyPopup(c) {
    if (window.HXREC && window.HXREC.askVacancy) return window.HXREC.askVacancy(c);
    var list = DB.vacancies.filter(function (v) { return !v.deleted && (v.status === 'Open' || v.status === 'Filled'); });
    var dept = (vac(c.vacancy) || {}).dept;
    list.sort(function (a, b) { return (b.dept === dept) - (a.dept === dept); });
    modal('Which vacancy should this candidate be linked to?', '<input class="hx-input" placeholder="Search vacancies" data-inp="lvq"><div class="hx-list" id="hx-lv">' + list.map(function (v) { var left = v.openings - filled(v); return '<label class="hx-li" data-name="' + esc(norm(v.name + v.company + v.dept)) + '" style="cursor:pointer"><div class="hx-row"><input type="radio" name="lv" value="' + v.id + '"><div><b>' + esc(v.name) + '</b><div class="hx-help">' + esc(v.company) + ' · ' + esc(v.dept) + ' · Last date ' + fmt(v.lastDate) + '</div></div></div>' + chip(left + ' left', left > 0 ? 'c-green' : 'c-red') + '</label>'; }).join('') + '</div><span class="hx-err" data-err="lv"></span>',
      '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn" data-act="lvNew">Create new vacancy</button><button class="hx-btn pri" data-act="mok">Link and Select</button>');
    UI.lvCand = c;
    UI.mok = function () { var r = MD.querySelector('[name="lv"]:checked'); if (!r) { setErr(MD, 'lv', 'Choose a vacancy'); return false; } var v = vac(r.value); if (filled(v) >= v.openings) { setErr(MD, 'lv', 'Openings are full – increase openings or choose another vacancy'); return false; } c.vacancy = v.id; closeModal(); doSelect(c, v); return false; };
  }
  INPUTS.lvq = function (t) { var q = norm(t.value); MD.querySelectorAll('#hx-lv label').forEach(function (l) { l.style.display = l.dataset.name.indexOf(q) >= 0 ? '' : 'none'; }); };
  ACTIONS.lvNew = function () { var c = UI.lvCand; var pv = vac(c.vacancy) || {}; closeModal(); vacForm(null, { name: (pv.position || 'New role'), position: pv.position || '', dept: pv.dept || '', company: pv.company || '', site: pv.site || '' }, function (v) { c.selLink = c.vacancy ? '' : v.id; c.vacancy = v.id; doSelect(c, v); }); };
  function doSelect(c, v) {
    var was = c.status;
    c.status = 'Selected'; c.reason = ''; c.statusDate = iso(today()); c.stage = 'Final'; R.unlinked = false;
    if (!c.empId) c.empId = next('EMP');
    c.history.push({ date: iso(today()), text: 'Status ' + was + ' → Selected. Employee ID ' + c.empId });
    var cs = caseOf(c.id);
    if (!cs) {
      cs = newCase(c, v);
      DB.cases.push(cs);
    } else if (cs.exception) { cs.exception = ''; cs.history.push({ date: iso(today()), text: 'Case reactivated' }); }
    refreshVacancy(v);
    audit('Selected ' + c.id + ' for ' + v.id + ', case ' + cs.id);
    save(); render(); closeOverlay(); toast(cname(c) + ' moved to Offer Accepted. Onboarding case ' + cs.id + ' opened.');
  }
  function checklistFor(v, owner) {
    var tpl = (DB.masters && DB.masters.checklists) || [];
    var t = tpl.find(function (x) { return norm(x.role) !== 'all roles' && norm([v.name, v.position].join(' ')).indexOf(norm(x.role).replace(/s$/, '')) >= 0; }) || tpl.find(function (x) { return norm(x.role) === 'all roles'; }) || { tasks: ['Collect passport copy', 'Medical fitness', 'Police clearance', 'Sign contract', 'Work permit application', 'Book joining ticket'] };
    return t.tasks.map(function (task, i) { var o = /permit|police/i.test(task) ? 'Ruth Doe (Permits)' : /ticket|travel/i.test(task) ? 'Tom Paye (Travel)' : owner; return { task: task, owner: o, due: addDays(3 + i * 3), status: 'Pending', verified: '', note: '' }; });
  }
  function newCase(c, v) {
    var owner = v.owner || 'Sanya Patel (HR)';
    return { id: next('ONB'), cand: c.id, stage: 'Docs pending', owner: owner, target: v.targetJoin || addDays(30), exception: '', created: iso(today()),
      checklist: checklistFor(v, owner),
      docs: DOC_TYPES.map(function (t) { return { type: t, file: '', no: '', issue: '', expiry: '', status: 'Pending', later: t === 'References' }; }),
      contract: { start: '', term: '', salary: c.offSal || '', currency: window.HXCUR.offer(c), allowances: [], benefits: [], paid: '', unpaid: '', probation: '', empSigned: '', coSigned: '', copy: '' },
      visa: { invite: '', inviteFile: '', ref: '', status: 'Not started', itinerary: '', invoice: '', legs: [], agent: '', family: [], pickup: '', drop: '', room: '' },
      expenses: [], arrival: { at: '', pickup: false, manager: '', site: v.site || '', room: '', joinDate: '', joinForm: '', bank: { name: '', acc: '', branch: '' }, emergency: { name: '', rel: '', phone: '' }, signoffs: [] },
      excLog: [], history: [{ date: iso(today()), text: 'Case opened from Recruitment (Offer Accepted)' }] };
  }

  // ----- interviews -----
  function intList() {
    if (window.HXREC && window.HXREC.intList) return window.HXREC.intList();
    var list = DB.interviews.slice().sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Interview schedule</p></div><div class="hx-sec-b">' + (list.length ? '<table class="hx-table"><thead><tr><th>Candidate</th><th>Round</th><th>Panel</th><th>Date and time</th><th>Mode / Location</th><th>Status</th><th>Recommendation</th><th></th></tr></thead><tbody>' + list.map(function (i) {
      var c = cand(i.cand); var fb = i.feedback[0];
      return '<tr class="click" data-act="intView" data-id="' + i.id + '"><td><b>' + esc(cname(c)) + '</b><div class="hx-help">' + esc((vac(c && c.vacancy) || {}).name || 'Unlinked') + '</div></td><td>' + esc(i.round) + '</td><td>' + esc(i.panel.join(', ')) + '</td><td>' + fmt(i.at) + ' ' + esc(String(i.at).slice(11, 16)) + '</td><td>' + esc(i.mode + (i.loc ? ' · ' + i.loc : '')) + '</td><td>' + st(i.status) + '</td><td>' + (fb ? chip(fb.rec, fb.rec === 'Recommend' ? 'c-green' : fb.rec === 'Hold' ? 'c-amber' : 'c-red') : '-') + '</td><td><button class="hx-dots" data-act="intMenu" data-id="' + i.id + '" aria-label="Actions">&middot;&middot;&middot;</button></td></tr>';
    }).join('') + '</tbody></table>' : empty('No interviews scheduled yet.')) + '</div></section>';
  }
  function intOf(id) { return DB.interviews.find(function (x) { return x.id === id; }); }
  ACTIONS.intView = function (b) { var i = intOf(b.dataset.id); if (window.HXREC && window.HXREC.interview) window.HXREC.interview(i); else candView(i.cand); };
  ACTIONS.intRes = function (b) { intForm(intOf(b.dataset.id)); };
  ACTIONS.intFb = function (b) { feedbackForm(intOf(b.dataset.id)); };
  ACTIONS.intMenu = function (b, e) {
    e.stopPropagation(); var i = DB.interviews.find(function (x) { return x.id === b.dataset.id; });
    var items = [{ label: 'View', fn: function () { ACTIONS.intView({ dataset: { id: i.id } }); } }];
    if (i.status === 'Scheduled' || i.status === 'Rescheduled') { items.push({ label: 'Give feedback', fn: function () { feedbackForm(i); } }); items.push({ label: 'Reschedule', fn: function () { intForm(i); } }); items.push({ label: 'Mark as Non-Applicable', fn: function () { window.HXREC.intNa(i); } }); items.push({ label: 'Cancel interview', danger: true, fn: function () { i.status = 'Cancelled'; audit('Cancelled ' + i.id); rerender(); toast('Interview cancelled'); } }); }
    if (i.feedback.length) items.push({ label: 'View feedback', fn: function () { feedbackView(i); } });
    menu(b, items);
  };
  ACTIONS.intNew = function () { intForm(null); };
  ACTIONS.intNewFor = function (b) { intForm(null, b.dataset.id); };
  function intForm(i, candId) {
    if (window.HXREC && window.HXREC.intForm) return window.HXREC.intForm(i, candId);
    var x = i || { cand: candId || '', round: 'Screening', panel: [], at: '', mode: 'In person', loc: '' };
    var cands = DB.candidates.filter(function (c) { return ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0 || c.id === x.cand; }).map(function (c) { return [c.id, cname(c) + ' (' + c.id + ')']; });
    var body = field('Candidate', sel('cand', cands, x.cand, 'Select'), true) + '<div class="hx-grid2">' + field('Round', sel('round', M.rounds, x.round), true) + field('Date and time', inp('at', x.at, 'datetime-local'), true) + '</div>' +
      field('Interviewer / Panel', '<div class="hx-list">' + M.users.map(function (u) { return '<label class="hx-check"><input type="checkbox" data-panel value="' + esc(u) + '"' + (x.panel.indexOf(u) >= 0 ? ' checked' : '') + '> ' + esc(u) + '</label>'; }).join('') + '</div>', true, 'They receive the feedback task') +
      '<div class="hx-grid2">' + field('Mode', sel('mode', ['In person', 'Video', 'Phone'], x.mode)) + field('Location / link', inp('loc', x.loc)) + '</div>';
    drawer(i ? 'Reschedule interview' : 'Schedule interview', 'Recruitment', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="intSave">' + (i ? 'Reschedule' : 'Schedule') + '</button>');
    UI.intEditing = i;
  }
  ACTIONS.intSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true;
    var panel = Array.prototype.map.call(OV.querySelectorAll('[data-panel]:checked'), function (x) { return x.value; });
    if (!f.cand) { setErr(OV, 'Candidate', 'Required'); ok = false; }
    if (!f.at) { setErr(OV, 'Date and time', 'Required'); ok = false; }
    if (!panel.length) { setErr(OV, 'Interviewer / Panel', 'Choose at least one interviewer'); ok = false; }
    if (!ok) return;
    var i = UI.intEditing;
    if (i) { Object.assign(i, { round: f.round, at: f.at, panel: panel, mode: f.mode, loc: f.loc, status: 'Rescheduled' }); audit('Rescheduled ' + i.id); }
    else { i = { id: next('INT'), cand: f.cand, round: f.round, panel: panel, at: f.at, mode: f.mode, loc: f.loc, status: 'Scheduled', feedback: [] }; DB.interviews.push(i); var c = cand(f.cand); c.stage = f.round; c.history.push({ date: iso(today()), text: f.round + ' interview scheduled' }); audit('Scheduled ' + i.id); }
    closeOverlay(); rerender(); toast('Interview ' + (UI.intEditing ? 'rescheduled' : 'scheduled'));
  };
  var CRIT = ['Technical knowledge', 'Relevant experience', 'Communication', 'Problem solving', 'Leadership / team management', 'Attitude / confidence'];
  function feedbackForm(i) {
    if (window.HXREC && window.HXREC.fbForm) return window.HXREC.fbForm(i);
    var c = cand(i.cand), v = vac(c.vacancy) || {};
    var body = '<div class="hx-kv"><div><span>Candidate</span><b>' + esc(cname(c)) + '</b></div><div><span>Sub-Department</span><b>' + esc(v.position || '-') + '</b></div><div><span>Department</span><b>' + esc(v.dept || '-') + '</b></div><div><span>Date</span><b>' + fmt(i.at) + '</b></div><div><span>Interviewer</span><b>' + esc(i.panel[0]) + '</b></div><div><span>Experience</span><b>' + esc(c.exp || 0) + ' yrs</b></div></div>' +
      CRIT.map(function (k, n) { return field(k, '<div class="hx-rate" data-rate="' + n + '">' + [1, 2, 3, 4, 5].map(function (s) { return '<button type="button" data-act="rate" data-v="' + s + '">' + s + '</button>'; }).join('') + '</div>', true); }).join('') +
      field('Remarks', ta('remarks', ''), true) + '<div class="hx-grid2">' + field('Expected salary (USD)', inp('expSal', c.expSal, 'number')) + field('Notice period (days)', inp('notice', c.notice, 'number')) + '</div>' +
      '<div class="hx-grid2">' + field('Recommendation', sel('rec', ['Recommend', 'Hold', 'Not recommend'], '', 'Select'), true) + field('Attachment', fileInp('att', '')) + '</div>' + field('Type your full name', inp('sign', ''), true) +
      '<div class="hx-field"><label class="hx-check"><input type="checkbox" name="att_ok"> I confirm this feedback is my own assessment</label><span class="hx-err" data-err="Attestation"></span></div>';
    drawer('Interview feedback', i.round + ' round', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="fbSave">Submit feedback</button>');
    UI.fbInt = i; UI.rates = [0, 0, 0, 0, 0, 0];
  }
  ACTIONS.rate = function (b) { var g = b.parentNode; var n = +g.dataset.rate; UI.rates[n] = +b.dataset.v; g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', +x.dataset.v <= +b.dataset.v); }); };
  ACTIONS.fbSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true;
    CRIT.forEach(function (k, n) { if (!UI.rates[n]) { setErr(OV, k, 'Give a rating'); ok = false; } });
    if (!f.remarks.trim()) { setErr(OV, 'Remarks', 'Required'); ok = false; }
    if (!f.rec) { setErr(OV, 'Recommendation', 'Required'); ok = false; }
    if (!f.att_ok || !f.sign.trim()) { setErr(OV, 'Attestation', 'Tick the box and type your name'); ok = false; }
    if (!ok) return;
    var i = UI.fbInt; i.feedback.push({ by: i.panel[0], r: UI.rates.slice(), remarks: f.remarks, rec: f.rec, expSal: f.expSal, notice: f.notice, sign: f.sign, date: iso(today()), file: f.att }); i.status = 'Completed';
    var c = cand(i.cand); c.history.push({ date: iso(today()), text: i.round + ' feedback: ' + f.rec });
    audit('Feedback on ' + i.id); closeOverlay(); rerender(); toast('Feedback submitted');
  };
  function feedbackView(i) {
    if (window.HXREC && window.HXREC.feedback) return window.HXREC.feedback(i);
    var fb = i.feedback[0]; var avg = fb.r.reduce(function (a, b) { return a + b; }, 0) / fb.r.length;
    drawer('Feedback – ' + esc(cname(cand(i.cand))), i.round + ' round', '<div class="hx-row">' + chip(fb.rec, fb.rec === 'Recommend' ? 'c-green' : fb.rec === 'Hold' ? 'c-amber' : 'c-red') + chip('Average ' + avg.toFixed(1) + ' / 5', 'c-navy') + '</div><div class="hx-list">' + CRIT.map(function (k, n) { return '<div class="hx-li"><span>' + esc(k) + '</span><b>' + fb.r[n] + ' / 5</b></div>'; }).join('') + '</div><p class="hx-sub">Remarks</p><p>' + esc(fb.remarks) + '</p><p class="hx-help">Signed by ' + esc(fb.sign) + ' on ' + fmt(fb.date) + '</p>');
  }

  // ----- decision & offer -----
  function offerOf(cid) { return DB.offers.find(function (o) { return o.cand === cid; }); }
  function offerList() {
    if (window.HXREC && window.HXREC.offerList) return window.HXREC.offerList();
    var list = DB.candidates.filter(function (c) { return c.status === 'Shortlisted' || c.status === 'On hold' || c.status === 'Selected' || offerOf(c.id); });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Decision and offer</p><span class="hx-help">Approval chain: HR review → Technical panel → Final management</span></div><div class="hx-sec-b">' + (list.length ? '<table class="hx-table"><thead><tr><th>Candidate</th><th>Vacancy</th><th>Candidate status</th><th>Next approver</th><th>Approved salary</th><th>Offer status</th><th></th></tr></thead><tbody>' + list.map(function (c) {
      var o = offerOf(c.id); var nx = o ? o.chain.find(function (s) { return !s.done; }) : null;
      return '<tr class="click" data-act="offerOpen" data-id="' + c.id + '"><td><b>' + esc(cname(c)) + '</b><div class="hx-help">' + c.id + '</div></td><td>' + esc((vac(c.vacancy) || {}).name || 'Unlinked') + '</td><td>' + st(c.status) + '</td><td>' + (o ? (nx ? esc(nx.step + ' · ' + nx.by) : chip('All approved', 'c-green')) : chip('Not started', 'c-gray')) + '</td><td>' + (o ? money(o.salary) : '-') + '</td><td>' + (o && o.status ? st(o.status) : '-') + '</td><td><button class="hx-btn sm">Open</button></td></tr>';
    }).join('') + '</tbody></table>' : empty('No candidates are ready for a decision yet.')) + '</div></section>';
  }
  ACTIONS.offerOpen = function (b) {
    var c = cand(b.dataset.id); var o = offerOf(c.id);
    if (!o) { o = { cand: c.id, chain: [{ step: 'HR review', by: 'Sanya Patel (HR)', done: false, comment: '' }, { step: 'Technical panel', by: 'Neha Gupta (Tech panel)', done: false, comment: '' }, { step: 'Final management', by: 'Abhinav Sir (Mgmt)', done: false, comment: '' }], salary: c.expSal || '', issued: '', notes: '', status: '', approvalFile: '' }; DB.offers.push(o); save(); }
    offerView(c, o);
  };
  function offerView(c, o) {
    var nx = o.chain.find(function (s) { return !s.done; });
    var body = '<div class="hx-steps">' + o.chain.map(function (s) { return chip((s.done ? '✓ ' : '') + s.step, s.done ? 'c-green' : s === nx ? 'c-amber' : 'c-gray'); }).join('<span class="hx-help">→</span>') + '</div>' +
      (nx ? '<div class="hx-li"><div><b>Next approver: ' + esc(nx.by) + '</b><div class="hx-help">' + esc(nx.step) + '</div></div></div>' + field('Decision comment', inp('dc', '')) + '<div class="hx-row"><button class="hx-btn pri sm" data-act="offerApprove">Approve step</button><button class="hx-btn sm danger" data-act="offerReject">Reject</button></div>' : '<p class="hx-help">All approvals are done.</p>') +
      '<div class="hx-list">' + o.chain.filter(function (s) { return s.done; }).map(function (s) { return '<div class="hx-li"><span>' + esc(s.step) + ' · ' + esc(s.by) + '</span><span class="hx-help">' + esc(s.comment || '') + '</span></div>'; }).join('') + '</div>' +
      field('Signed offline approval', fileInp('approvalFile', o.approvalFile)) +
      '<div class="hx-grid3">' + field('Approved salary (USD)', inp('salary', o.salary, 'number')) + field('Offer issued date', inp('issued', o.issued, 'date')) + field('Offer status', sel('status', ['Issued', 'Negotiating', 'Accepted', 'Declined'], o.status, 'Not issued')) + '</div>' + field('Negotiation notes', ta('notes', o.notes)) +
      '<p class="hx-help">Interview status, recommendation, candidate status, offer and actual joining are tracked as five separate fields.</p>';
    drawer('Decision and offer – ' + esc(cname(c)), c.id + ' · ' + lbl(c.status), body, (c.status !== 'Selected' && !nx ? '<button class="hx-btn" data-act="offerToSelect" data-id="' + c.id + '">Move to Offer Accepted</button>' : '') + '<button class="hx-btn pri" data-act="offerSave">Save offer</button>');
    UI.offer = o; UI.offerCand = c;
  }
  ACTIONS.offerApprove = function () { var o = UI.offer, nx = o.chain.find(function (s) { return !s.done; }); nx.done = true; nx.comment = OV.querySelector('[name="dc"]').value; audit('Offer step approved: ' + nx.step + ' for ' + o.cand); save(); render(); offerView(UI.offerCand, o); toast(nx.step + ' approved'); };
  ACTIONS.offerReject = function () { var c = UI.offerCand; closeOverlay(); candView(c.id); toast('Use "Rejected" in the candidate status to close this case'); };
  ACTIONS.offerSave = function () { var f = formData(OV.querySelector('.hx-drawer-b')); var o = UI.offer; o.salary = f.salary; o.issued = f.issued; o.status = f.status; o.notes = f.notes; o.approvalFile = f.approvalFile; var c = UI.offerCand; if (f.salary) c.offSal = f.salary; audit('Offer saved for ' + o.cand); closeOverlay(); rerender(); toast('Offer saved'); };
  ACTIONS.offerToSelect = function (b) { var c = cand(b.dataset.id); if (!isPage(OV)) closeOverlay(); selectFlow(c); };

  // =====================================================================
  // ONBOARDING (kanban)
  // =====================================================================
  var O = { q: '', company: '', owner: '', overdue: false, exc: false };
  function caseCand(cs) { return cand(cs.cand) || {}; }
  function caseVac(cs) { return vac(caseCand(cs).vacancy) || {}; }
  function overdueTasks(cs) { return cs.checklist.filter(function (t) { return t.status !== 'Verified' && t.status !== 'Received' && t.status !== 'Non-Applicable' && daysUntil(t.due) < 0; }).length; }
  function caseAlerts(cs) {
    var a = [];
    var od = overdueTasks(cs); if (od) a.push(chip(od + (od === 1 ? ' task overdue' : ' tasks overdue'), 'c-red'));
    if (cs.stage === 'Visa in process' && cs.visa.status !== 'Approved') a.push(chip('Visa ' + cs.visa.status.toLowerCase(), 'c-amber'));
    if (cs.stage === 'Ticketed' && cs.visa.legs[0]) { var d = daysUntil(cs.visa.legs[0].dep); if (d >= 0 && d <= 7) a.push(chip('Departs in ' + d + (d === 1 ? ' day' : ' days'), d <= 1 ? 'c-red' : 'c-amber')); }
    return a.join(' ');
  }
  var OCOL = { q: {}, open: {}, closed: {} };
  function renderOnboarding() {
    var all = DB.cases;
    var cols = STAGES.map(function (st) { return { id: st, items: all.filter(function (x) { return !x.exception && x.stage === st; }) }; });
    cols.push({ id: 'Exceptions', items: all.filter(function (x) { return x.exception && !x.closed; }), exc: true });
    AFTER.push(bindDrag);
    return '<div class="hx-kbh"><p class="hx-kbh-k">HRMS</p><p class="hx-kbh-t">Onboarding</p></div><div class="hx-kb" id="hx-kb">' + cols.map(kcol).join('') + '</div>';
  }
  function kcol(col) {
    var q = norm(OCOL.q[col.id] || ''), collapsed = false;
    var items = col.items.filter(function (cs) { var c = caseCand(cs), v = caseVac(cs); return !q || norm(cname(c) + (v.position || '') + (v.dept || '')).indexOf(q) >= 0; });
    var head = '<div class="hx-kh"><span class="hx-kh-t">' + esc(col.id) + '</span><span class="hx-kh-n">' + col.items.length + '</span><span class="hx-kh-s"></span>' +
      (OCOL.open[col.id] ? '<div class="hx-kh-o' + (OCOL.just === col.id ? ' in' : '') + '">' + IC.search + '<input class="hx-kh-q" data-inp="colq" data-col="' + esc(col.id) + '" value="' + esc(OCOL.q[col.id] || '') + '" placeholder="Search ' + esc(col.id) + '" aria-label="Search ' + esc(col.id) + '"><button type="button" class="hx-kh-b" data-act="colSearch" data-col="' + esc(col.id) + '" aria-label="Close search" title="Close search">' + IC.x + '</button></div>' : '') +
      '<button class="hx-kh-b" data-act="colSearch" data-col="' + esc(col.id) + '" aria-label="Search ' + esc(col.id) + '">' + IC.search + '</button>' + (STAGE_PROPS[col.id] ? '<button class="hx-kh-b" data-act="colMenu" data-col="' + esc(col.id) + '" aria-label="' + esc(col.id) + ' actions">' + IC.dots + '</button>' : '') + '</div>';
    return '<div class="hx-kc' + (collapsed ? ' collapsed' : '') + '" data-stage="' + esc(col.id) + '"' + (col.exc ? '' : ' data-drop="1"') + '>' + head + (collapsed ? '' : '<div class="hx-kc-b">' + (items.length ? items.map(card).join('') : '<p class="hx-kc-empty">No cases</p>') + '</div>') + '</div>';
  }
  var IC = {
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    dots: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
    chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    cal: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
    doc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M10 11h5M10 14h5M10 17h3"/></svg>',
    x: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ok: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>'
  };
  function caseStamp(cs) { var h = cs.history[cs.history.length - 1] || {}; var d = parse(h.date || cs.created); var n = cs.id.charCodeAt(cs.id.length - 1) % 12; var hh = 9 + n % 9, mm = (n * 7) % 60; return fmt(iso(d)) + ', ' + String(hh > 12 ? hh - 12 : hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ' ' + (hh >= 12 ? 'PM' : 'AM'); }
  function statusTag(cs) {
    var c = caseCand(cs);
    if (cs.exception) return ['red', cs.exception];
    var od = overdueTasks(cs);
    if (cs.stage === 'Joined') return ['green', c.empId || 'Joined'];
    if (cs.stage === 'Docs pending') { var need = cs.docs.filter(function (d) { return d.status !== 'Non-Applicable'; }), ok = need.filter(function (d) { return d.status === 'Verified' || d.later; }).length; return od ? ['red', od + ' overdue'] : ['amber', ok + ' of ' + need.length + ' docs']; }
    if (cs.stage === 'Visa in process') return [cs.visa.status === 'Approved' ? 'green' : 'amber', 'Visa ' + cs.visa.status.toLowerCase()];
    if (cs.stage === 'Ticketed' && cs.visa.legs[0]) return ['amber', 'Departs ' + fmt(cs.visa.legs[0].dep).slice(0, 6)];
    if (cs.stage === 'Arrived') return od ? ['red', od + ' overdue'] : ['green', cs.arrival.at ? 'Arrived ' + fmt(cs.arrival.at).slice(0, 6) : 'Arrived'];
    if (od) return ['red', od + ' overdue'];
    return ['amber', 'Joins ' + fmt(cs.target).slice(0, 6)];
  }
  function card(cs) {
    var c = caseCand(cs), v = caseVac(cs), stt = statusTag(cs);
    var top = cs.exception || cs.stage === 'Joined' ? '<span class="hx-kt ' + (cs.exception ? 'red' : 'green') + '">' + esc(cs.exception || 'Joined') + '</span>' :
      '';
    var people = [cs.owner].concat(cs.checklist.map(function (t) { return t.owner; })).filter(function (x, i, arr) { return arr.indexOf(x) === i; }).slice(0, 3);
    return '<div class="hx-kcard' + (cs.exception ? ' muted' : '') + '" draggable="' + (cs.exception || cs.stage === 'Joined' ? 'false' : 'true') + '" data-case="' + cs.id + '" data-act="caseOpen" data-id="' + cs.id + '">' +
      '<div class="hx-kcard-top"><span class="hx-kdate">' + caseStamp(cs) + '</span>' + top + '</div>' +
      '<div class="hx-kwho"><span class="hx-kav">' + initials(cname(c)) + '</span><span><span class="hx-kname">' + esc(cname(c)) + '</span><span class="hx-krole">' + esc(v.position || '-') + '</span></span></div>' +
      '<div class="hx-ktags"><span class="hx-kt gray">' + esc(v.dept || '-') + '</span><span class="hx-kt blue">' + esc((v.site || '').split(' ')[0] || 'Site') + '</span><span class="hx-kt ' + stt[0] + '">' + esc(stt[1]) + '</span></div>' +
      (window.HXONB && window.HXONB.foot ? window.HXONB.foot(cs) + '</div>' : '<div class="hx-kfoot"><span class="hx-kavs">' + people.map(function (p) { return '<span class="hx-kav sm" title="' + esc(p) + '">' + initials(p.replace(/\s*\(.*\)/, '')) + '</span>'; }).join('') + '</span><span class="hx-kicons"><button data-act="cardTab" data-id="' + cs.id + '" data-v="arrival" aria-label="Joining date">' + IC.cal + '</button><button data-act="cardTab" data-id="' + cs.id + '" data-v="docs" aria-label="Documents">' + IC.doc + '</button></span></div></div>');
  }
  /* the box slides back before the board is drawn again */
  function khOut(b, fn) { var o = b.closest('.hx-kh-o'); if (!o) return fn(); o.classList.remove('in'); o.classList.add('out'); setTimeout(fn, 160); }
  ACTIONS.colSearch = function (b) {
    var k = b.dataset.col; function foc(s) { var n = ROOT.querySelector(s + '[data-col="' + k + '"]'); if (n) n.focus({ preventScroll: true }); }
    khOut(b, function () { OCOL.open[k] = !b.closest('.hx-kh-o'); if (!OCOL.open[k]) OCOL.q[k] = ''; OCOL.just = OCOL.open[k] ? k : ''; render(); OCOL.just = ''; foc(OCOL.open[k] ? '[data-inp="colq"]' : '[data-act="colSearch"]'); });
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && e.target.matches && e.target.matches('.hx-kh-q')) { e.stopPropagation(); e.target.parentNode.querySelector('.hx-kh-b').click(); } }, true);
  INPUTS.colq = function (t) { var k = t.dataset.col; OCOL.q[k] = t.value; var pos = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="colq"][data-col="' + k + '"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
  ACTIONS.cardOk = function (b, e) { e.stopPropagation(); var cs = DB.cases.find(function (x) { return x.id === b.dataset.id; }); var nx = STAGES[STAGES.indexOf(cs.stage) + 1]; if (nx) moveCase(cs, nx); };
  ACTIONS.cardX = function (b, e) { e.stopPropagation(); UI.caseId = b.dataset.id; ACTIONS.excMark({ dataset: { v: 'Declined' } }); };
  ACTIONS.cardTab = function (b, e) { e.stopPropagation(); caseView(b.dataset.id, b.dataset.v); };
  INPUTS.oq = function (t) { O.q = t.value; var pos = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="oq"]'); n.focus(); n.setSelectionRange(pos, pos); };
  CHANGES.ocompany = function (t) { O.company = t.value; render(); };
  CHANGES.oowner = function (t) { O.owner = t.value; render(); };
  CHANGES.ooverdue = function (t) { O.overdue = t.checked; render(); };
  ACTIONS.oexc = function () { O.exc = !O.exc; render(); };

  var DRAG = null;
  function bindDrag() {
    var kb = ROOT.querySelector('#hx-kb'); if (!kb) return;
    kb.addEventListener('dragstart', function (e) { var c = e.target.closest('.hx-kcard'); if (!c) return; DRAG = c.dataset.case; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', DRAG); } catch (x) {} });
    kb.addEventListener('dragend', function (e) { var c = e.target.closest('.hx-kcard'); if (c) c.classList.remove('drag'); kb.querySelectorAll('.drop').forEach(function (x) { x.classList.remove('drop'); }); });
    kb.addEventListener('dragover', function (e) { var col = e.target.closest('[data-drop]'); if (!col || !DRAG) return; e.preventDefault(); kb.querySelectorAll('.drop').forEach(function (x) { if (x !== col) x.classList.remove('drop'); }); col.classList.add('drop'); });
    kb.addEventListener('drop', function (e) { var col = e.target.closest('[data-drop]'); if (!col || !DRAG) return; e.preventDefault(); var id = DRAG; DRAG = null; col.classList.remove('drop'); moveCase(DB.cases.find(function (x) { return x.id === id; }), col.dataset.stage); });
  }

  // stage gates
  function gate(cs, to) {
    var miss = [];
    var c = caseCand(cs);
    if (STAGES.indexOf(to) >= STAGES.indexOf('Docs verified')) {
      cs.docs.forEach(function (d) { if (d.status !== 'Verified' && d.status !== 'Non-Applicable' && !d.later) miss.push(d.type + ' not verified'); });
    }
    if (STAGES.indexOf(to) >= STAGES.indexOf('Contract signed')) {
      var k = cs.contract;
      if (!k.term) miss.push('Contract term'); if (!k.salary) miss.push('Salary'); if (k.paid === '' || k.paid == null) miss.push('Paid leave days'); if (k.unpaid === '' || k.unpaid == null) miss.push('Unpaid leave days'); if (!k.empSigned) miss.push('Employee signed on'); if (!k.coSigned) miss.push('Company signed on'); if (!k.copy) miss.push('Signed copy');
    }
    if (STAGES.indexOf(to) >= STAGES.indexOf('Visa in process')) {
      if (!cs.visa.ref) miss.push('Visa / work permit application ref'); if (cs.visa.status === 'Not started') miss.push('Visa status must be Applied or Approved'); if (cs.visa.status === 'Rejected') miss.push('Visa was rejected');
    }
    if (STAGES.indexOf(to) >= STAGES.indexOf('Ticketed')) {
      if (cs.visa.status !== 'Approved') miss.push('Visa approved'); if (!cs.visa.legs.length) miss.push('At least one flight leg'); if (!cs.visa.itinerary) miss.push('Itinerary');
    }
    if (STAGES.indexOf(to) >= STAGES.indexOf('Arrived')) {
      if (!cs.arrival.at) miss.push('Actual arrival');
    }
    if (to === 'Joined') {
      var a = cs.arrival;
      if (!a.manager) miss.push('Reporting manager'); if (!a.site) miss.push('Site / Plant'); if (!a.joinDate) miss.push('Joining date'); if (!a.joinForm) miss.push('Joining form'); if (!a.bank.name || !a.bank.acc) miss.push('Bank details'); if (!a.emergency.name || !a.emergency.phone) miss.push('Emergency contact');
    }
    return miss;
  }
  function moveCase(cs, to) {
    if (!cs || cs.stage === to) return;
    if (cs.exception) { toast('This case is in Exceptions. Reopen it first.', true); return; }
    if (cs.stage === 'Joined') { toast('A joined case cannot move back', true); return; }
    /* any stage can be opened at any time; the form of that stage saves on its own */
    if (STAGES.indexOf(to) > STAGES.indexOf(cs.stage)) stageForm(cs, to, true);
    else confirmBox('Move back to ' + to + '?', 'The case goes back from ' + cs.stage + ' to ' + to + '. Data already entered stays.', 'Move back', function () { if (cs.stages && cs.stages[to] === 'Completed') cs.stages[to] = 'In Progress'; doMove(cs, to); });
  }
  function tabFor(m) { if (/verified|Passport|Medical|Police|Yellow|Photograph|Education|Employment|References/.test(m)) return 'docs'; if (/Contract|Salary|leave|signed|Signed/.test(m)) return 'contract'; if (/Visa|flight|Itinerary/i.test(m)) return 'visa'; return 'arrival'; }
  function doMove(cs, to) { var was = cs.stage; cs.stage = to; cs.history.push({ date: iso(today()), text: 'Stage ' + was + ' → ' + to }); audit('Case ' + cs.id + ' ' + was + ' → ' + to); save(); render(); if (OV && UI.caseId === cs.id) caseView(cs.id, UI.caseTab); toast('Moved to ' + to); }
  function confirmJoined(cs) {
    var miss = gate(cs, 'Joined');
    var appr = cs.docs.filter(function (d) { return d.later && d.status !== 'Verified'; }).map(function (d) { return d.type + ' (can follow after arrival)'; });
    var stagesOk = cs.stage === 'Arrived';
    if (!stagesOk) miss.unshift('Case must be in Arrived (now ' + cs.stage + ')');
    modal('Confirm Joined – joining gate', (miss.length ? '<p class="hx-help"><b>Missing items</b></p><ul class="hx-gate">' + miss.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '<p class="hx-help">All required items are complete.</p>') + (appr.length ? '<p class="hx-help"><b>Approved exceptions</b></p><ul class="hx-gate">' + appr.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') + '<p class="hx-help">Ticketed, Arrived and Employed are tracked as three separate states.</p>',
      '<button class="hx-btn" data-act="mclose">Cancel</button>' + (miss.length ? '' : '<button class="hx-btn pri" data-act="mok">Confirm Joined</button>'));
    UI.mok = function () { var c = caseCand(cs); doMove(cs, 'Joined'); c.history.push({ date: iso(today()), text: 'Joined. Employee ' + c.empId + ' is Active' }); save(); toast(cname(c) + ' joined as ' + c.empId); };
  }

  // ----- stage property forms: same as SLINE Sales "Change to <stage>" — fill the stage's set properties, then the card moves -----
  function users() { return M.users; }
  function roomList2() { return roomOpts(); }
  function allSites() { return window.HXTREE.sites(); }
  function P(cs, st) { cs.props = cs.props || {}; cs.props[st] = cs.props[st] || {}; return cs.props[st]; }
  function leg0(cs) { if (!cs.visa.legs[0]) cs.visa.legs[0] = { from: '', to: '', no: '', dep: '', arr: '' }; return cs.visa.legs[0]; }
  function F(k, label, type, req, get, set, opts) { return { k: k, label: label, type: type, req: req, get: get, set: set, opts: opts }; }
  var STAGE_PROPS = {
    'Docs verified': { sub: 'Upload and verify every required document', docs: true, fields: [
      F('verBy', 'Verified by', 'select', true, function (cs) { return P(cs, 'Docs verified').verBy || ''; }, function (cs, v) { P(cs, 'Docs verified').verBy = v; }, users),
      F('verOn', 'Verified on', 'date', true, function (cs) { return P(cs, 'Docs verified').verOn || iso(today()); }, function (cs, v) { P(cs, 'Docs verified').verOn = v; })
    ] },
    'Contract signed': { sub: 'Contract terms, salary and both signatures', fields: [
      F('term', 'Contract term (months)', 'number', true, function (cs) { return cs.contract.term; }, function (cs, v) { cs.contract.term = v; }),
      F('salary', 'Salary (USD)', 'number', true, function (cs) { return cs.contract.salary; }, function (cs, v) { cs.contract.salary = v; }),
      F('probation', 'Probation (months)', 'number', false, function (cs) { return cs.contract.probation; }, function (cs, v) { cs.contract.probation = v; }),
      F('paid', 'Paid leave days', 'number', true, function (cs) { return cs.contract.paid; }, function (cs, v) { cs.contract.paid = v; }),
      F('unpaid', 'Unpaid leave days', 'number', true, function (cs) { return cs.contract.unpaid; }, function (cs, v) { cs.contract.unpaid = v; }),
      F('empSigned', 'Employee signed on', 'date', true, function (cs) { return cs.contract.empSigned; }, function (cs, v) { cs.contract.empSigned = v; }),
      F('coSigned', 'Company signed on', 'date', true, function (cs) { return cs.contract.coSigned; }, function (cs, v) { cs.contract.coSigned = v; }),
      F('copy', 'Signed copy', 'file', true, function (cs) { return cs.contract.copy; }, function (cs, v) { cs.contract.copy = v; })
    ] },
    'Visa in process': { sub: 'Visa / work permit application', fields: [
      F('ref', 'Application ref', 'text', true, function (cs) { return cs.visa.ref; }, function (cs, v) { cs.visa.ref = v; }),
      F('status', 'Visa status', 'select', true, function (cs) { return cs.visa.status === 'Not started' ? '' : cs.visa.status; }, function (cs, v) { cs.visa.status = v; }, function () { return ['Applied', 'Approved']; }),
      F('appliedOn', 'Applied on', 'date', true, function (cs) { return P(cs, 'Visa in process').appliedOn || ''; }, function (cs, v) { P(cs, 'Visa in process').appliedOn = v; }),
      F('invite', 'Invitation letter ref', 'text', false, function (cs) { return cs.visa.invite; }, function (cs, v) { cs.visa.invite = v; }),
      F('inviteFile', 'Invitation letter', 'file', false, function (cs) { return cs.visa.inviteFile; }, function (cs, v) { cs.visa.inviteFile = v; })
    ] },
    'Ticketed': { sub: 'Visa approved, flight booked and itinerary attached', fields: [
      F('vstatus', 'Visa status', 'select', true, function (cs) { return cs.visa.status === 'Approved' ? 'Approved' : ''; }, function (cs, v) { cs.visa.status = v; }, function () { return ['Approved']; }),
      F('itinerary', 'Itinerary', 'file', true, function (cs) { return cs.visa.itinerary; }, function (cs, v) { cs.visa.itinerary = v; }),
      F('from', 'From', 'text', true, function (cs) { return (cs.visa.legs[0] || {}).from; }, function (cs, v) { leg0(cs).from = v; }),
      F('to', 'To', 'text', true, function (cs) { return (cs.visa.legs[0] || {}).to; }, function (cs, v) { leg0(cs).to = v; }),
      F('no', 'Flight no.', 'text', true, function (cs) { return (cs.visa.legs[0] || {}).no; }, function (cs, v) { leg0(cs).no = v; }),
      F('agent', 'Travel agent', 'text', false, function (cs) { return cs.visa.agent; }, function (cs, v) { cs.visa.agent = v; }),
      F('dep', 'Departure (local time)', 'datetime-local', true, function (cs) { return (cs.visa.legs[0] || {}).dep; }, function (cs, v) { leg0(cs).dep = v; }),
      F('arr', 'Arrival (local time)', 'datetime-local', true, function (cs) { return (cs.visa.legs[0] || {}).arr; }, function (cs, v) { leg0(cs).arr = v; })
    ] },
    'Arrived': { sub: 'Arrival, pickup and room', fields: [
      F('at', 'Actual arrival', 'datetime-local', true, function (cs) { return cs.arrival.at; }, function (cs, v) { cs.arrival.at = v; }),
      F('room', 'Room assigned', 'select', false, function (cs) { return cs.arrival.room || cs.visa.room; }, function (cs, v) { cs.arrival.room = v; }, roomList2),
      F('driver', 'Pickup driver', 'text', false, function (cs) { return cs.visa.pickup; }, function (cs, v) { cs.visa.pickup = v; }),
      F('pickup', 'Pickup done', 'check', true, function (cs) { return cs.arrival.pickup; }, function (cs, v) { cs.arrival.pickup = !!v; })
    ] },
    'Joined': { sub: 'Joining gate: manager, joining form, bank and emergency contact', fields: [
      F('manager', 'Reporting manager', 'select', true, function (cs) { return cs.arrival.manager; }, function (cs, v) { cs.arrival.manager = v; }, function () { return ['Kofi Mensah', 'Rajesh Iyer', 'Helen Tarr', 'Joseph Boakai']; }),
      F('site', 'Site / Plant', 'select', true, function (cs) { return cs.arrival.site; }, function (cs, v) { cs.arrival.site = v; }, allSites),
      F('joinDate', 'Joining date', 'date', true, function (cs) { return cs.arrival.joinDate; }, function (cs, v) { cs.arrival.joinDate = v; }),
      F('joinForm', 'Joining form', 'file', true, function (cs) { return cs.arrival.joinForm; }, function (cs, v) { cs.arrival.joinForm = v; }),
      F('bankName', 'Bank name', 'text', true, function (cs) { return cs.arrival.bank.name; }, function (cs, v) { cs.arrival.bank.name = v; }),
      F('bankAcc', 'Account no.', 'text', true, function (cs) { return cs.arrival.bank.acc; }, function (cs, v) { cs.arrival.bank.acc = v; }),
      F('emName', 'Emergency contact', 'text', true, function (cs) { return cs.arrival.emergency.name; }, function (cs, v) { cs.arrival.emergency.name = v; }),
      F('emPhone', 'Emergency phone', 'text', true, function (cs) { return cs.arrival.emergency.phone; }, function (cs, v) { cs.arrival.emergency.phone = v; })
    ] }
  };
  function spControl(f, v) {
    if (f.type === 'select') return sel(f.k, f.opts(), v, 'Select');
    if (f.type === 'file') return fileInp(f.k, v);
    if (f.type === 'check') return '<label class="hx-check"><input type="checkbox" name="' + f.k + '"' + (v ? ' checked' : '') + '> ' + esc(f.label) + '</label>';
    if (f.type === 'textarea') return ta(f.k, v);
    return inp(f.k, v, f.type);
  }
  function spShow(f, v) { if (f.type === 'check') return v ? 'Yes' : '-'; if (!v && v !== 0) return '-'; if (f.type === 'date') return fmt(v); if (f.type === 'datetime-local') return fmt(v) + ' ' + String(v).slice(11, 16); return String(v); }
  function spDone(cs, st) { var d = STAGE_PROPS[st]; if (!d) return true; return !spMissing(cs, st, null).length; }
  function spMissing(cs, st, f) {
    var d = STAGE_PROPS[st], miss = [];
    cfgFields(st).forEach(function (x) { var v = f ? f[x.k] : x.get(cs); if (x.req && (x.type === 'check' ? !v : !String(v == null ? '' : v).trim())) miss.push(x.label); });
    if (d.docs) cs.docs.forEach(function (dd, i) { var fl = f ? f['docf' + i] : dd.file, s = f ? f['docs' + i] : dd.status; if (!dd.later && (!fl || s !== 'Verified')) miss.push(dd.type); });
    if (st === 'Ticketed') { var dep = f ? f.dep : (cs.visa.legs[0] || {}).dep, arr = f ? f.arr : (cs.visa.legs[0] || {}).arr; if (dep && arr && arr <= dep) miss.push('Arrival must be after departure'); }
    return miss;
  }
  function stageForm(cs, to, move) {
    if (window.HXONB) return window.HXONB.stageForm(cs, to, move);
    var d = STAGE_PROPS[to]; if (!d) return doMove(cs, to);
    var c = caseCand(cs), flds = cfgFields(to);
    var docs = d.docs ? '<div class="hx-sp-docs">' + cs.docs.map(function (dd, i) { return '<div class="hx-sp-doc"><div class="hx-sp-dn"><b>' + esc(dd.type) + '</b>' + (dd.later ? '<span class="hx-kt gray">Can follow after arrival</span>' : '') + '<span class="hx-err" data-err="doc' + i + '"></span></div>' + '<div class="hx-flw hx-sp-file">' + fileInp('docf' + i, dd.file).replace(' readonly', ' readonly placeholder="Upload file"') + '</div><div class="hx-field hx-fl"><div class="hx-flw hx-sel">' + sel('docs' + i, ['Pending', 'Received', 'Verified'], dd.status) + '<label>Status</label></div></div></div>'; }).join('') + '</div>' : '';
    var appr = to === 'Joined' ? cs.docs.filter(function (x) { return x.later && x.status !== 'Verified'; }).map(function (x) { return x.type; }) : [];
    var body = '<p class="hx-sp-sub">' + esc(cname(c)) + ' · ' + esc(d.sub) + '</p>' + docs +
      '<div class="hx-grid2">' + flds.map(function (f) { if (f.type === 'file') return '<div class="hx-field hx-fl"><div class="hx-flw">' + fileInp(f.k, f.get(cs)).replace(' readonly', ' readonly placeholder=" "') + '<label>' + esc(f.label) + (f.req ? '*' : '') + '</label></div><span class="hx-err" data-err="' + esc(f.label) + '"></span></div>';
      return f.type === 'check' || f.type === 'textarea' ? '<div class="hx-field' + (f.type === 'check' ? ' hx-sp-check' : '') + '" style="grid-column:1/-1">' + (f.type === 'textarea' ? '<label>' + esc(f.label) + (f.req ? ' *' : '') + '</label>' : '') + spControl(f, f.get(cs)) + '<span class="hx-err" data-err="' + esc(f.label) + '"></span></div>' : field(f.label, spControl(f, f.get(cs)), f.req); }).join('') + '</div>' +
      (appr.length ? '<p class="hx-help">Approved exceptions: ' + esc(appr.join(', ')) + ' (can follow after arrival)</p>' : '') +
      '<div class="hx-sp-gate" hidden></div>';
    modal('Change to ' + to, body, '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Change</button>');
    MD.querySelector('.hx-modal').classList.add('hx-sp');
    UI.mok = function () {
      var f = formData(MD.querySelector('.hx-modal')); clearErr(MD);
      var miss = spMissing(cs, to, f);
      flds.forEach(function (x) { if (miss.indexOf(x.label) >= 0) setErr(MD, x.label, x.label + ' is required.'); });
      if (d.docs) cs.docs.forEach(function (dd, i) { if (miss.indexOf(dd.type) >= 0) setErr(MD, 'doc' + i, f['docf' + i] ? 'Set status to Verified' : 'Upload the file and verify'); });
      if (miss.indexOf('Arrival must be after departure') >= 0) setErr(MD, 'Arrival (local time)', 'Arrival must be after departure.');
      // keep what was typed, even if the move is blocked
      flds.forEach(function (x) { x.set(cs, x.type === 'check' ? !!f[x.k] : f[x.k]); });
      if (d.docs) cs.docs.forEach(function (dd, i) { dd.file = f['docf' + i]; dd.status = f['docs' + i] === 'Verified' && !dd.file ? 'Received' : f['docs' + i]; });
      save();
      if (miss.length) { toast('Fill the ' + to + ' properties to move the card', true); return false; }
      var g = gate(cs, to);
      if (g.length) { var box = MD.querySelector('.hx-sp-gate'); box.hidden = false; box.innerHTML = '<b>Earlier stages are not complete</b><ul class="hx-gate">' + g.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>'; return false; }
      var snap = {}; flds.forEach(function (x) { snap[x.label] = spShow(x, x.get(cs)); }); P(cs, to).values = snap; P(cs, to).at = iso(today()); P(cs, to).by = 'Sanya Patel (HR)';
      closeModal(); doMove(cs, to);
      if (to === 'Joined') { c.history.push({ date: iso(today()), text: 'Joined. Employee ' + c.empId + ' is Active' }); save(); toast(cname(c) + ' joined as ' + c.empId); }
      return false;
    };
  }
  function propsTab(cs) {
    var cur = STAGES.indexOf(cs.stage);
    return STAGES.slice(1).map(function (st) {
      var i = STAGES.indexOf(st), d = STAGE_PROPS[st], snap = (cs.props || {})[st] || {};
      var state = cs.exception ? 'Locked' : i <= cur ? 'Done' : i === cur + 1 ? 'Next' : 'Locked';
      var chipC = state === 'Done' ? 'green' : state === 'Next' ? 'amber' : 'gray';
      var kv = '<div class="hx-kv">' + cfgFields(st).map(function (f) { return '<div><span>' + esc(f.label) + (f.req ? ' *' : '') + '</span><b>' + esc(spShow(f, f.get(cs))) + '</b></div>'; }).join('') + (d.docs ? '<div><span>Documents verified</span><b>' + cs.docs.filter(function (x) { return x.status === 'Verified'; }).length + ' of ' + cs.docs.length + '</b></div>' : '') + '</div>';
      return '<section class="hx-sp-card"><div class="hx-sp-h"><div><p class="hx-cp-pt">' + esc(st) + ' <span class="hx-kt ' + chipC + '">' + (state === 'Done' ? 'Completed' : state === 'Next' ? 'Next stage' : 'Locked') + '</span></p><p class="hx-cp-ps">' + esc(d.sub) + (snap.at ? ' · filled ' + fmt(snap.at) + ' by ' + esc(snap.by) : '') + '</p></div>' + (state === 'Next' ? '<button class="hx-btn pri sm" data-act="spOpen" data-v="' + esc(st) + '">Change to ' + esc(st) + '</button>' : '') + '</div>' + kv + '</section>';
    }).join('');
  }
  // ----- Set properties (column ⋯ menu, same as SLINE Sales): choose the fields each stage's "Change to" form asks for -----
  var SPB_TYPES = [['text', 'Text'], ['textarea', 'Text Area'], ['phone', 'Phone'], ['dropdown', 'Dropdown'], ['checkbox', 'Checkbox'], ['date', 'Date'], ['time', 'Time'], ['file', 'File'], ['number', 'Number']];
  var SPB_KIND = { select: 'dropdown', check: 'checkbox', 'datetime-local': 'date', multi: 'dropdown' };
  function spbType(t) { return SPB_KIND[t] || t; }
  function spbTypeLabel(t) { if (t === 'legs') return 'Flights, more than one'; if (t === 'family') return 'Travelers, more than one'; return (SPB_TYPES.find(function (x) { return x[0] === spbType(t); }) || [0, t])[1]; }
  function cfgOf(st) { DB.stageProps = DB.stageProps || {}; if (!DB.stageProps[st]) DB.stageProps[st] = STAGE_PROPS[st].fields.map(function (f) { return { k: f.k, label: f.label, type: f.type, req: f.req, builtin: true }; }); return DB.stageProps[st]; }
  function cfgFields(st) {
    var base = STAGE_PROPS[st]; if (!base) return [];
    return cfgOf(st).map(function (e) {
      var b = e.builtin && base.fields.find(function (f) { return f.k === e.k; });
      if (b) return F(b.k, e.label, b.type, e.req, b.get, b.set, b.opts);
      var t = e.type === 'dropdown' ? 'select' : e.type === 'checkbox' ? 'check' : e.type === 'phone' ? 'tel' : e.type;
      return F(e.k, e.label, t, e.req, function (cs) { return (P(cs, st).custom || {})[e.k]; }, function (cs, v) { var p = P(cs, st); p.custom = p.custom || {}; p.custom[e.k] = v; }, function () { return e.opts || []; });
    });
  }
  ACTIONS.colMenu = function (b, e) { e.stopPropagation(); var st = b.dataset.col; menu(b, [{ label: 'Set properties (' + cfgOf(st).length + ')', fn: function () { spbOpen(st); } }]); };
  function spbOpen(st) { UI.spb = { st: st, fields: JSON.parse(JSON.stringify(cfgOf(st))), sel: 0 }; spbDraw(); }
  function spbDraw() {
    var s = UI.spb, cur = s.fields[s.sel];
    var pal = '<div class="hx-spb-pal"><p class="hx-spb-h">Field Setting</p>' + SPB_TYPES.map(function (t) { return '<button type="button" data-act="spbAdd" data-v="' + t[0] + '"><span>+</span>' + t[1] + '</button>'; }).join('') + '</div>';
    var list = '<div class="hx-spb-list"><p class="hx-spb-h">Form fields (' + s.fields.length + ')</p>' + (s.fields.length ? s.fields.map(function (f, i) { return '<div class="hx-spb-row' + (i === s.sel ? ' on' : '') + '" data-act="spbSel" data-i="' + i + '"><div class="hx-spb-rt"><b data-lbl="' + i + '">' + esc(f.label || 'Untitled') + (f.req ? ' *' : '') + '</b><span>' + esc(spbTypeLabel(f.type)) + (f.builtin ? ' · used by the stage gate' : '') + '</span></div><div class="hx-spb-ra"><button type="button" data-act="spbMv" data-i="' + i + '" data-d="-1" aria-label="Move up">&#8593;</button><button type="button" data-act="spbMv" data-i="' + i + '" data-d="1" aria-label="Move down">&#8595;</button><button type="button" data-act="spbDel" data-i="' + i + '" aria-label="Remove">&times;</button></div></div>'; }).join('') : '<p class="hx-help" style="padding:24px;text-align:center">No fields. Pick a field type on the left.</p>') + '</div>';
    var conf = '<div class="hx-spb-conf"><p class="hx-spb-h">Field properties</p>' + (cur ? field('Label', '<input class="hx-input" name="spbLabel" data-inp="spbLabel" value="' + esc(cur.label) + '">', true) + '<label class="hx-check"><input type="checkbox" data-chg="spbReq"' + (cur.req ? ' checked' : '') + '> Required</label>' + (spbType(cur.type) === 'dropdown' && !cur.builtin ? field('Options (one per line)', '<textarea class="hx-ta" data-inp="spbOpts">' + esc((cur.opts || []).join('\n')) + '</textarea>') : '') + '<p class="hx-help">Type: ' + esc(spbTypeLabel(cur.type)) + '</p>' : '<p class="hx-help">Select a field to set it up.</p>') + '</div>';
    var body = '<p class="hx-spb-ctx"><span>Stage</span><b>' + esc(s.st) + '</b></p><p class="hx-spb-info">When a case moves into this stage, the person moving it must fill these fields. Pick a field on the left, then set it up on the right.</p><div class="hx-spb">' + pal + list + conf + '</div>' + (s.st === 'Docs verified' ? '<p class="hx-help">Docs verified also asks for every required document to be uploaded and verified.</p>' : '');
    modal('Set Properties', body, '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    MD.querySelector('.hx-modal').classList.add('hx-spbm');
    UI.mok = function () { var bad = s.fields.filter(function (f) { return !String(f.label || '').trim(); }); if (bad.length) { toast('Every field needs a label', true); return false; } DB.stageProps[s.st] = s.fields; audit('Set properties: ' + s.st); save(); render(); toast('Properties saved for ' + s.st); };
  }
  ACTIONS.spbAdd = function (b) { var s = UI.spb, t = b.dataset.v, lb = (SPB_TYPES.find(function (x) { return x[0] === t; }) || [0, 'Field'])[1]; s.fields.push({ k: uid('cf'), label: lb, type: t, req: false, opts: t === 'dropdown' ? ['Option 1', 'Option 2'] : undefined }); s.sel = s.fields.length - 1; spbDraw(); };
  ACTIONS.spbSel = function (b) { if (UI.spb.sel === +b.dataset.i) return; UI.spb.sel = +b.dataset.i; spbDraw(); };
  ACTIONS.spbMv = function (b, e) { e.stopPropagation(); var s = UI.spb, i = +b.dataset.i, j = i + +b.dataset.d; if (j < 0 || j >= s.fields.length) return; var t = s.fields[i]; s.fields[i] = s.fields[j]; s.fields[j] = t; s.sel = j; spbDraw(); };
  ACTIONS.spbDel = function (b, e) { e.stopPropagation(); var s = UI.spb; s.fields.splice(+b.dataset.i, 1); s.sel = Math.min(s.sel, s.fields.length - 1); spbDraw(); };
  INPUTS.spbLabel = function (t) { var s = UI.spb, f = s.fields[s.sel]; f.label = t.value; var l = MD.querySelector('[data-lbl="' + s.sel + '"]'); if (l) l.textContent = (t.value || 'Untitled') + (f.req ? ' *' : ''); };
  INPUTS.spbOpts = function (t) { UI.spb.fields[UI.spb.sel].opts = t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
  CHANGES.spbReq = function (t) { var s = UI.spb; s.fields[s.sel].req = t.checked; spbDraw(); };
  ACTIONS.spOpen = function (b) { var cs = curCase(); stageForm(cs, b.dataset.v); };

  // ----- case drawer -----
  var CASE_TABS = [['checklist', 'Checklist'], ['props', 'Stage properties'], ['docs', 'Documents'], ['contract', 'Contract'], ['visa', 'Visa & Booking'], ['expenses', 'Expenses'], ['arrival', 'Arrival & Joining'], ['exceptions', 'Exceptions'], ['history', 'History']];
  ACTIONS.caseOpen = function (b) { if (DRAG) return; caseView(b.dataset.id); };
  function caseView(id, tab) {
    var cs = DB.cases.find(function (x) { return x.id === id; }); if (!cs) return;
    UI.caseId = id; UI.caseTab = tab || UI.caseTab || 'checklist'; if (UI.caseIdPrev !== id) { UI.caseTab = tab || 'checklist'; UI.caseIdPrev = id; }
    var c = caseCand(cs), v = caseVac(cs);
    var headKV = '<div class="hx-kv"><div><span>Candidate ref</span><b>' + c.id + '</b></div><div><span>Employee ID</span><b>' + esc(c.empId || '-') + '</b></div><div><span>Sub-Department</span><b>' + esc(v.position || '-') + '</b></div><div><span>Company</span><b>' + esc(v.company || '-') + '</b></div><div><span>Site</span><b>' + esc(v.site || '-') + '</b></div><div><span>Department</span><b>' + esc(v.dept || '-') + '</b></div><div><span>Case owner</span><b>' + esc(cs.owner) + '</b></div><div><span>Stage</span><b>' + esc(cs.exception || cs.stage) + '</b></div><div><span>Target joining</span><b>' + fmt(cs.target) + '</b></div></div>';
    var stageBar = '<div class="hx-steps">' + STAGES.map(function (s) { var i = STAGES.indexOf(s), cur = STAGES.indexOf(cs.stage); return chip(s, cs.exception ? 'c-gray' : i < cur ? 'c-green' : i === cur ? 'c-navy' : 'c-gray'); }).join('') + '</div>';
    var nextStage = STAGES[STAGES.indexOf(cs.stage) + 1];
    var actions = cs.exception ? '' : (nextStage && nextStage !== 'Joined' ? '<button class="hx-btn" data-act="caseNext">Change to ' + esc(nextStage) + '</button>' : '') + (cs.stage !== 'Joined' ? '<button class="hx-btn pri" data-act="caseJoin">Confirm Joined</button>' : '');
    var tabsHtml = '<div class="hx-dtabs">' + CASE_TABS.map(function (t) { return '<button class="hx-dtab' + (t[0] === UI.caseTab ? ' on' : '') + '" data-act="caseTab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var tabLabel = (CASE_TABS.find(function (t) { return t[0] === UI.caseTab; }) || [0, ''])[1];
    var stepsCp = '<div class="hx-steps">' + STAGES.map(function (s) { var i = STAGES.indexOf(s), cur = STAGES.indexOf(cs.stage); return '<span class="hx-cp-step' + (cs.exception ? '' : i < cur ? ' done' : i === cur ? ' cur' : '') + '">' + esc(s) + '</span>'; }).join('') + '</div>';
    var stt = statusTag(cs);
    var prof = '<section class="hx-cp-prof"><div class="hx-cp-ban"><span class="hx-cp-av">' + initials(cname(c)) + '</span><div style="min-width:0"><p class="hx-cp-name">' + esc(cname(c)) + ' <span class="hx-kt ' + (cs.exception ? 'red' : 'blue') + '">' + esc(cs.exception || cs.stage) + '</span><span class="hx-kt ' + stt[0] + '">' + esc(stt[1]) + '</span></p><p class="hx-cp-sub">' + esc((v.position || '-') + ' · ' + (v.site || '-') + ' · ' + cs.id) + '</p></div></div><div class="hx-cp-pb">' + stepsCp + '<p class="hx-cp-pt">Case details</p>' + headKV + '</div></section>';
    var SUBS = { props: 'Fill each stage form to move the card forward', checklist: 'Tasks to finish before joining', docs: 'Upload and verify each document', contract: 'Terms, salary and signatures', visa: 'Visa, flights, room and pickup', expenses: 'Money spent on this case', arrival: 'Arrival, joining form, bank and emergency contact', exceptions: 'Declined, no-show or cancelled cases', history: 'Everything that happened on this case' };
    var secHead = '<div class="hx-cp-ph"><p class="hx-cp-pt">' + esc(tabLabel) + '</p><p class="hx-cp-ps">' + esc(SUBS[UI.caseTab] || '') + '</p></div>';
    var body = (UI.caseTab === 'checklist' ? prof : '') + '<section class="hx-cp-panel">' + secHead + caseTabBody(cs, UI.caseTab) + '</section>';
    drawer(esc(cname(c)), cs.id + ' · Onboarding case', body, actions + '<button class="hx-btn" data-act="caseOrientation">Orientation schedule</button>', tabsHtml);
    casePage(c, tabLabel);
  }
  // the case opens as a full page (same layout as the SLINE Sales lead page): breadcrumb, left menu, content
  function placeCasePage() { if (!OV || !ROOT || !OV.classList.contains('hx-cp')) return; var r = ROOT.getBoundingClientRect(); OV.style.top = r.top + 'px'; OV.style.left = r.left + 'px'; OV.style.width = r.width + 'px'; OV.style.height = r.height + 'px'; }
  function casePage(c, tabLabel) {
    if (!OV || !ROOT) return;
    OV.classList.add('hx-cp'); placeCasePage();
    var dr = OV.querySelector('.hx-drawer'), h = dr.querySelector('.hx-drawer-h'), tb = dr.querySelector('.hx-dtabs'), ft = dr.querySelector('.hx-drawer-f');
    h.innerHTML = '<div style="min-width:0"><p class="hx-cp-k">Onboarding / ' + esc(tabLabel) + '</p><div class="hx-cp-tr"><p class="hx-cp-t">' + esc(CTX.company || 'Liberia HRMS') + '</p><nav class="hx-cp-bc"><button type="button" data-act="close">Onboarding</button><span>›</span><b>' + esc(cname(c)) + '</b></nav></div></div>';
    if (ft) h.appendChild(ft);
    var nav = document.createElement('aside'); nav.className = 'hx-cp-nav';
    nav.innerHTML = '<label class="hx-cp-search">' + IC.search + '<input placeholder="Search here"></label><div class="hx-cp-group"><div class="hx-cp-gt"><svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3h8L5 8z" fill="currentColor"/></svg>' + esc(cname(c)) + '</div></div>';
    if (tb) nav.querySelector('.hx-cp-group').appendChild(tb);
    nav.querySelector('input').addEventListener('input', function (e) { var q = norm(e.target.value); if (tb) tb.querySelectorAll('.hx-dtab').forEach(function (b) { b.style.display = !q || norm(b.textContent).indexOf(q) >= 0 ? '' : 'none'; }); });
    dr.insertBefore(nav, dr.querySelector('.hx-drawer-b'));
  }
  window.addEventListener('resize', placeCasePage);
  ACTIONS.caseTab = function (b) { UI.caseTab = b.dataset.v; caseView(UI.caseId, UI.caseTab); };
  ACTIONS.caseNext = function () { var cs = curCase(); moveCase(cs, STAGES[STAGES.indexOf(cs.stage) + 1]); };
  ACTIONS.caseJoin = function () { var cs = curCase(); if (cs.stage !== 'Arrived') { toast('Confirm Joined opens once the case is in Arrived (now ' + cs.stage + ')', true); UI.caseTab = 'props'; caseView(cs.id, 'props'); return; } stageForm(cs, 'Joined'); };
  function curCase() { return DB.cases.find(function (x) { return x.id === UI.caseId; }); }
  ACTIONS.caseOrientation = function () {
    var cs = curCase(), c = caseCand(cs), v = caseVac(cs);
    var w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to print the schedule', true); return; }
    var d0 = cs.arrival.joinDate || cs.target;
    var rows = [['Day 1', 'Welcome, HR induction, ID card, safety briefing'], ['Day 1', 'Department introduction with reporting manager'], ['Day 2', 'Site tour and PPE issue'], ['Day 2', 'IT setup and policies'], ['Day 3', 'On-the-job training; departmental sign-offs']];
    w.document.write('<html><head><title>Orientation – ' + esc(cname(c)) + '</title><style>body{font-family:Montserrat,Arial;padding:32px;color:#3d3d3d}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:8px;text-align:left}</style></head><body><h2>Orientation schedule</h2><p>' + esc(cname(c)) + ' · ' + esc(c.empId) + ' · ' + esc(v.position || '') + ' · ' + esc(v.site || '') + '<br>Starting ' + fmt(d0) + '</p><table><tr><th>Day</th><th>Activity</th><th>Signed by</th></tr>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td></td></tr>'; }).join('') + '</table><script>print()<\/script></body></html>');
    w.document.close();
  };
  function roomOpts() { var r = (DB.assets || []).filter(function (a) { return a.type === 'Unit / Room' && a.status !== 'Disposed'; }).map(function (a) { return [a.address.split('unit ').pop() || a.tag, a.tag + ' · ' + a.desc]; }); ['B-12'].forEach(function (k) { if (!r.some(function (x) { return x[0] === k; })) r.push([k, k]); }); return r; }
  function caseTabBody(cs, t) {
    var ro = !!cs.exception || cs.stage === 'Joined';
    if (t === 'props') return propsTab(cs);
    if (t === 'checklist') {
      return '<div class="hx-row"><span class="hx-tag" style="margin:0">Template: Liberia · ' + esc(caseVac(cs).dept || 'General') + '</span></div><table class="hx-table"><thead><tr><th>Task</th><th>Owner</th><th>Due date</th><th>Status</th><th>Verified on</th><th>Note</th></tr></thead><tbody>' + cs.checklist.map(function (k, i) {
        var od = k.status !== 'Verified' && k.status !== 'Received' && daysUntil(k.due) < 0;
        return '<tr><td><b>' + esc(k.task) + '</b>' + (od ? ' ' + chip('Overdue', 'c-red') : '') + '</td><td>' + sel('', M.users, k.owner, null, 'data-chg="ck" data-i="' + i + '" data-k="owner"') + '</td><td><input class="hx-input" type="date" value="' + esc(k.due) + '" data-chg="ck" data-i="' + i + '" data-k="due"></td><td>' + sel('', ['Pending', 'Received', 'Verified', 'Returned'], k.status, null, 'data-chg="ck" data-i="' + i + '" data-k="status"') + '</td><td><input class="hx-input" type="date" value="' + esc(k.verified) + '" data-chg="ck" data-i="' + i + '" data-k="verified"></td><td><input class="hx-input" value="' + esc(k.note) + '" data-chg="ck" data-i="' + i + '" data-k="note"></td></tr>';
      }).join('') + '</tbody></table>';
    }
    if (t === 'docs') {
      return '<table class="hx-table"><thead><tr><th>Document</th><th>File</th><th>Document no.</th><th>Issue date</th><th>Expiry date</th><th>Status</th><th>Can follow after arrival</th></tr></thead><tbody>' + cs.docs.map(function (d, i) {
        return '<tr><td><b>' + esc(d.type) + '</b></td><td><div class="hx-row" style="flex-wrap:nowrap"><span class="hx-help">' + esc(d.file || 'None') + '</span><button class="hx-btn sm" data-act="docUpload" data-i="' + i + '">Upload</button></div></td><td><input class="hx-input" style="width:120px" value="' + esc(d.no) + '" data-chg="doc" data-i="' + i + '" data-k="no"></td><td><input class="hx-input" type="date" value="' + esc(d.issue) + '" data-chg="doc" data-i="' + i + '" data-k="issue"></td><td><input class="hx-input" type="date" value="' + esc(d.expiry) + '" data-chg="doc" data-i="' + i + '" data-k="expiry"></td><td>' + sel('', ['Pending', 'Received', 'Verified', 'Returned'], d.status, null, 'data-chg="doc" data-i="' + i + '" data-k="status"') + '</td><td style="text-align:center"><input type="checkbox" data-chg="doc" data-i="' + i + '" data-k="later"' + (d.later ? ' checked' : '') + '></td></tr>';
      }).join('') + '</tbody></table><p class="hx-help">A document marked "Can follow after arrival" does not block Docs verified; it shows as an approved exception at the joining gate.</p>';
    }
    if (t === 'contract') {
      var k = cs.contract;
      return '<div class="hx-grid3">' + field('Contract term (months)', inp('term', k.term, 'number'), true) + field('Probation period (months)', inp('probation', k.probation, 'number')) + '</div>' +
        '<div class="hx-grid3">' + field('Salary (USD) – restricted', inp('salary', k.salary, 'number'), true) + field('Paid leave days', inp('paid', k.paid, 'number'), true) + field('Unpaid leave days', inp('unpaid', k.unpaid, 'number'), true) + '</div>' +
        field('Benefits', '<div class="hx-row">' + ['Housing', 'Medical', 'Travel', 'Mobile', 'Meals'].map(function (bn) { return '<label class="hx-check"><input type="checkbox" data-ben value="' + bn + '"' + (k.benefits.indexOf(bn) >= 0 ? ' checked' : '') + '> ' + bn + '</label>'; }).join('') + '</div>', false, 'Linked to the Loans & Benefits route') +
        '<div class="hx-grid3">' + field('Employee signed on', inp('empSigned', k.empSigned, 'date'), true) + field('Company signed on', inp('coSigned', k.coSigned, 'date'), true) + field('Signed copy', fileInp('copy', k.copy), true) + '</div>' +
        (ro ? '' : '<div class="hx-row" style="justify-content:flex-end"><button class="hx-btn pri" data-act="contractSave">Save contract</button></div>');
    }
    if (t === 'visa') {
      var vz = cs.visa;
      return '<div class="hx-grid2">' + field('Invitation letter ref', inp('invite', vz.invite)) + field('Invitation letter', fileInp('inviteFile', vz.inviteFile)) + '</div>' +
        '<div class="hx-grid2">' + field('Visa / work permit application ref', inp('ref', vz.ref), true) + field('Visa status', sel('status', ['Not started', 'Applied', 'Approved', 'Rejected'], vz.status), true) + '</div>' +
        '<div class="hx-grid2">' + field('Itinerary', fileInp('itinerary', vz.itinerary), true) + field('Invoice', fileInp('invoice', vz.invoice)) + '</div>' +
        '<p class="hx-sub">Flight legs <span class="hx-tag">Local times</span></p><div class="hx-list" id="hx-legs">' + vz.legs.map(legRow).join('') + '</div><div><button class="hx-btn sm" data-act="legAdd">+ Add flight leg</button></div>' +
        '<div class="hx-grid2">' + field('Travel agent and contact', inp('agent', vz.agent)) + field('Room assigned', sel('room', roomOpts(), vz.room, 'From Asset Management')) + '</div>' +
        '<div class="hx-grid2">' + field('Pickup driver', inp('pickup', vz.pickup)) + field('Drop driver', inp('drop', vz.drop)) + '</div>' +
        '<p class="hx-sub">Family travelers</p><div class="hx-list" id="hx-fam">' + vz.family.map(famRow).join('') + '</div><div><button class="hx-btn sm" data-act="famAdd">+ Add traveler</button></div>' +
        '<p class="hx-help">Travel alerts: 7, 3 and 1 days before departure; 3 and 1 days before arrival, plus a same-day check (timings in Settings).</p>' +
        (ro ? '' : '<div class="hx-row" style="justify-content:flex-end"><button class="hx-btn pri" data-act="visaSave">Save visa and booking</button></div>');
    }
    if (t === 'expenses') {
      var tot = 0, net = 0; cs.expenses.forEach(function (e) { tot += +e.amount || 0; net += (+e.amount || 0) - (+e.refund || 0); });
      return '<div class="hx-row" style="justify-content:space-between"><div class="hx-row">' + chip('Total ' + money(tot), 'c-navy') + chip('Net outstanding ' + money(net), 'c-amber') + '</div>' + (ro && !cs.exception ? '' : '<button class="hx-btn sm pri" data-act="expAdd">+ Add expense</button>') + '</div>' +
        (cs.expenses.length ? '<table class="hx-table"><thead><tr><th>Type</th><th>Amount</th><th>Paid by</th><th>Receipt</th><th>Approval</th><th>Refund / credit</th><th>Net</th></tr></thead><tbody>' + cs.expenses.map(function (e) { return '<tr><td><b>' + esc(e.type) + '</b><div class="hx-help">' + esc(e.id) + (e.revisedOf ? ' · revised' : '') + '</div></td><td>' + money(e.amount, e.currency) + '</td><td>' + esc(e.paidBy) + '</td><td>' + esc(e.receipt || '-') + '</td><td>' + st(e.approval) + '</td><td>' + money(e.refund || 0, e.currency) + '</td><td>' + money((+e.amount || 0) - (+e.refund || 0), e.currency) + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No expenses recorded.')) + '<p class="hx-help">These rows also appear in Admin Expenses (same record).</p>';
    }
    if (t === 'arrival') {
      var a = cs.arrival;
      return '<div class="hx-grid3">' + field('Actual arrival', inp('at', a.at, 'datetime-local'), true) + field('Pickup done', '<label class="hx-check"><input type="checkbox" name="pickup"' + (a.pickup ? ' checked' : '') + '> Pickup completed</label>', true) + field('Room assigned', sel('room', roomOpts(), a.room || cs.visa.room, 'Select')) + '</div>' +
        '<div class="hx-grid3">' + field('Reporting manager', sel('manager', ['Kofi Mensah', 'Rajesh Iyer', 'Helen Tarr', 'Joseph Boakai'], a.manager, 'Select'), true) + field('Site / Plant', sel('site', allSites(), a.site, 'Select'), true) + field('Joining date', inp('joinDate', a.joinDate, 'date'), true) + '</div>' +
        field('Joining form', fileInp('joinForm', a.joinForm), true) +
        '<p class="hx-sub">Bank details <span class="hx-tag">Restricted · masked in general views</span></p><div class="hx-grid3">' + field('Bank name', inp('bankName', a.bank.name), true) + field('Account no.', inp('bankAcc', a.bank.acc), true) + field('Branch', inp('bankBranch', a.bank.branch)) + '</div>' +
        '<p class="hx-sub">Emergency contact</p><div class="hx-grid3">' + field('Name', inp('emName', a.emergency.name), true) + field('Relation', inp('emRel', a.emergency.rel)) + field('Phone', inp('emPhone', a.emergency.phone), true) + '</div>' +
        field('Departmental sign-offs', fileInp('signoffs', (a.signoffs || []).join(', ')), false, 'Signed copies after orientation') +
        (cs.exception ? '' : '<div class="hx-row" style="justify-content:flex-end"><button class="hx-btn pri" data-act="arrSave">Save arrival and joining</button></div>');
    }
    if (t === 'exceptions') {
      var spent = cs.expenses.reduce(function (s, e) { return s + (+e.amount || 0) - (+e.refund || 0); }, 0);
      return '<div class="hx-li"><div><b>' + (spent > 0 ? 'Spend incurred' : 'No spend') + '</b><div class="hx-help">' + (spent > 0 ? money(spent) + ' net spent on this case' : 'Nothing has been spent on this case yet') + '</div></div>' + chip(cs.exception || 'No exception', cs.exception ? 'c-red' : 'c-gray') + '</div>' +
        (cs.exception ? '<div class="hx-row"><button class="hx-btn" data-act="excRebook">Rebook</button><button class="hx-btn" data-act="excRefund">Record refund / credit</button><button class="hx-btn" data-act="excRecovery">Propose recovery</button><button class="hx-btn" data-act="excReopen">Reopen case</button><button class="hx-btn pri" data-act="excClose">Close</button></div>' : (cs.stage === 'Joined' ? '<p class="hx-help">This case is complete.</p>' : '<p class="hx-help">Use these when the candidate declines or does not show up.</p><div class="hx-row"><button class="hx-btn danger" data-act="excMark" data-v="Declined">Declined</button><button class="hx-btn danger" data-act="excMark" data-v="No-show">No-show</button><button class="hx-btn danger" data-act="excMark" data-v="Cancelled">Cancelled</button></div>')) +
        '<p class="hx-sub">Exception log</p>' + (cs.excLog.length ? '<div class="hx-list">' + cs.excLog.map(function (l) { return '<div class="hx-li"><span>' + esc(l.text) + '</span><span class="hx-help">' + fmt(l.date) + '</span></div>'; }).join('') + '</div>' : '<p class="hx-help">Nothing recorded.</p>');
    }
    return '<div class="hx-list">' + cs.history.slice().reverse().map(function (h) { return '<div class="hx-li"><span>' + esc(h.text) + '</span><span class="hx-help">' + fmt(h.date) + '</span></div>'; }).join('') + '</div>';
  }
  CHANGES.ck = function (t) { var cs = curCase(); var k = cs.checklist[+t.dataset.i]; k[t.dataset.k] = t.value; if (t.dataset.k === 'status') k.verified = t.value === 'Verified' ? iso(today()) : ''; save(); render(); caseView(cs.id, 'checklist'); };
  CHANGES.doc = function (t) { var cs = curCase(); var d = cs.docs[+t.dataset.i]; d[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.k === 'status' && t.value === 'Verified' && !d.file) { d.status = 'Received'; toast('Upload the file before verifying', true); } save(); render(); caseView(cs.id, 'docs'); };
  ACTIONS.docUpload = function (b) { var cs = curCase(); var p = document.createElement('input'); p.type = 'file'; p.onchange = function () { if (!p.files[0]) return; var d = cs.docs[+b.dataset.i]; d.file = p.files[0].name; if (d.status === 'Pending') d.status = 'Received'; save(); render(); caseView(cs.id, 'docs'); toast('File attached'); }; p.click(); };
  ACTIONS.contractSave = function () {
    var cs = curCase(); var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true;
    [['term', 'Contract term (months)'], ['salary', 'Salary (USD) – restricted'], ['paid', 'Paid leave days'], ['unpaid', 'Unpaid leave days'], ['empSigned', 'Employee signed on'], ['coSigned', 'Company signed on'], ['copy', 'Signed copy']].forEach(function (p) { if (!String(f[p[0]] || '').trim()) { setErr(OV, p[1], 'Required'); ok = false; } });
    var ben = Array.prototype.map.call(OV.querySelectorAll('[data-ben]:checked'), function (x) { return x.value; });
    Object.assign(cs.contract, { term: f.term, salary: f.salary, paid: f.paid, unpaid: f.unpaid, probation: f.probation, empSigned: f.empSigned, coSigned: f.coSigned, copy: f.copy, benefits: ben });
    save(); render(); caseView(cs.id, 'contract');
    toast(ok ? 'Contract saved' : 'Saved as draft. Fill the required fields to move to Contract signed.', !ok);
  };
  function legRow(l) { l = l || {}; return '<div class="hx-li" data-leg><div class="hx-grid3" style="flex:1;grid-template-columns:repeat(5,1fr)"><input class="hx-input" placeholder="From" data-l="from" value="' + esc(l.from) + '"><input class="hx-input" placeholder="To" data-l="to" value="' + esc(l.to) + '"><input class="hx-input" placeholder="Flight no." data-l="no" value="' + esc(l.no) + '"><input class="hx-input" type="datetime-local" data-l="dep" value="' + esc(l.dep) + '" title="Departure (local time)"><input class="hx-input" type="datetime-local" data-l="arr" value="' + esc(l.arr) + '" title="Arrival (local time)"></div><button class="hx-btn sm ghost" data-act="rowDel">Remove</button></div>'; }
  function famRow(p) { p = p || {}; return '<div class="hx-li" data-fam><div class="hx-grid3" style="flex:1"><input class="hx-input" placeholder="Name" data-p="name" value="' + esc(p.name) + '"><input class="hx-input" placeholder="Relation" data-p="rel" value="' + esc(p.rel) + '"><input class="hx-input" placeholder="Passport no." data-p="passport" value="' + esc(p.passport) + '"></div><button class="hx-btn sm ghost" data-act="rowDel">Remove</button></div>'; }
  ACTIONS.legAdd = function () { OV.querySelector('#hx-legs').insertAdjacentHTML('beforeend', legRow()); };
  ACTIONS.famAdd = function () { OV.querySelector('#hx-fam').insertAdjacentHTML('beforeend', famRow()); };
  ACTIONS.rowDel = function (b) { b.closest('.hx-li').remove(); };
  ACTIONS.visaSave = function () {
    var cs = curCase(); var f = formData(OV.querySelector('.hx-drawer-b'));
    var legs = []; OV.querySelectorAll('[data-leg]').forEach(function (r) { var l = {}; r.querySelectorAll('[data-l]').forEach(function (x) { l[x.dataset.l] = x.value; }); if (l.from || l.to || l.no) legs.push(l); });
    var fam = []; OV.querySelectorAll('[data-fam]').forEach(function (r) { var p = {}; r.querySelectorAll('[data-p]').forEach(function (x) { p[x.dataset.p] = x.value; }); if (p.name) fam.push(p); });
    var bad = legs.some(function (l) { return !l.from || !l.to || !l.no || !l.dep || !l.arr || l.arr <= l.dep; });
    if (bad) { toast('Each flight leg needs From, To, Flight no., departure and a later arrival', true); return; }
    Object.assign(cs.visa, { invite: f.invite, inviteFile: f.inviteFile, ref: f.ref, status: f.status, itinerary: f.itinerary, invoice: f.invoice, legs: legs, agent: f.agent, room: f.room, pickup: f.pickup, drop: f.drop, family: fam });
    if (f.room && !cs.arrival.room) cs.arrival.room = f.room;
    audit('Visa and booking saved ' + cs.id); save(); render(); caseView(cs.id, 'visa'); toast('Visa and booking saved');
  };
  ACTIONS.expAdd = function () {
    modal('Add expense', '<div class="hx-grid2">' + field('Expense type', sel('type', ['Visa', 'Ticket', 'Housing', 'Other'], '', 'Select'), true) + field('Paid by', sel('paidBy', ['Company', 'Employee'], 'Company'), true) + '</div><div class="hx-grid2">' + field('Amount', inp('amount', '', 'number'), true) + field('Currency', sel('currency', ['USD', 'INR'], 'USD')) + '</div>' + field('Receipt', fileInp('receipt', ''), true) + field('Refund / credit', inp('refund', '0', 'number')), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Add expense</button>');
    UI.mok = function () { var f = formData(MD.querySelector('.hx-modal')); clearErr(MD); var ok = true; if (!f.type) { setErr(MD, 'Expense type', 'Required'); ok = false; } if (!(+f.amount > 0)) { setErr(MD, 'Amount', 'Enter an amount'); ok = false; } if (!f.receipt) { setErr(MD, 'Receipt', 'Upload the receipt'); ok = false; } if (+f.refund > +f.amount) { setErr(MD, 'Refund / credit', 'Cannot exceed the amount'); ok = false; } if (!ok) return false; var cs = curCase(); cs.expenses.push({ id: next('EXP'), type: f.type, amount: +f.amount, currency: f.currency, paidBy: f.paidBy, receipt: f.receipt, approval: 'Pending', refund: +f.refund || 0 }); save(); render(); caseView(cs.id, 'expenses'); toast('Expense added'); };
  };
  ACTIONS.arrSave = function () {
    var cs = curCase(); var f = formData(OV.querySelector('.hx-drawer-b'));
    Object.assign(cs.arrival, { at: f.at, pickup: !!f.pickup, room: f.room, manager: f.manager, site: f.site, joinDate: f.joinDate, joinForm: f.joinForm, bank: { name: f.bankName, acc: f.bankAcc, branch: f.bankBranch }, emergency: { name: f.emName, rel: f.emRel, phone: f.emPhone }, signoffs: f.signoffs ? f.signoffs.split(', ') : [] });
    audit('Arrival saved ' + cs.id); save(); render(); caseView(cs.id, 'arrival'); toast('Arrival and joining saved');
  };
  ACTIONS.excMark = function (b) {
    var cs = curCase(), to = b.dataset.v;
    confirmBox('Mark as ' + to + '?', 'The card leaves the board and moves to Exceptions. Costs and refunds can be recorded there.', 'Mark as ' + to, function () {
      cs.exception = to; cs.excLog.push({ date: iso(today()), text: 'Marked ' + to + ' from ' + cs.stage }); cs.history.push({ date: iso(today()), text: 'Exception: ' + to });
      var c = caseCand(cs); if (to === 'Declined' && c.status === 'Selected') { c.status = 'Backed off'; c.reason = 'Declined during onboarding'; c.statusDate = iso(today()); c.history.push({ date: iso(today()), text: 'Backed off during onboarding' }); }
      audit('Case ' + cs.id + ' ' + to); save(); render(); caseView(cs.id, 'exceptions');
    }, true);
  };
  ACTIONS.excRebook = function () {
    var cs = curCase(); var orig = cs.expenses.filter(function (e) { return e.type === 'Ticket'; }).pop();
    modal('Rebook ticket', '<p class="hx-help">The original ticket and cost are kept; the revised ticket is added as a new row.</p>' + field('Revised ticket cost (USD)', inp('cost', '', 'number'), true) + field('Ticket / itinerary', fileInp('file', ''), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save rebooking</button>');
    UI.mok = function () { var f = formData(MD.querySelector('.hx-modal')); if (!(+f.cost > 0) || !f.file) { toast('Enter the cost and upload the ticket', true); return false; } cs.expenses.push({ id: next('EXP'), type: 'Ticket', amount: +f.cost, currency: 'USD', paidBy: 'Company', receipt: f.file, approval: 'Pending', refund: 0, revisedOf: orig ? orig.id : '' }); cs.excLog.push({ date: iso(today()), text: 'Rebooked ticket ' + money(f.cost) + (orig ? ' (original ' + orig.id + ' kept)' : '') }); save(); render(); caseView(cs.id, 'exceptions'); };
  };
  ACTIONS.excRefund = function () {
    var cs = curCase();
    if (!cs.expenses.length) { toast('There is no expense to refund', true); return; }
    modal('Record refund / credit', field('Expense', sel('e', cs.expenses.map(function (e) { return [e.id, e.type + ' · ' + money(e.amount)]; }), ''), true) + field('Refund / credit amount', inp('amt', '', 'number'), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Record</button>');
    UI.mok = function () { var f = formData(MD.querySelector('.hx-modal')); var e = cs.expenses.find(function (x) { return x.id === f.e; }); if (!(+f.amt > 0) || (+e.refund || 0) + +f.amt > +e.amount) { toast('Refund must be more than 0 and not exceed the amount', true); return false; } e.refund = (+e.refund || 0) + +f.amt; cs.excLog.push({ date: iso(today()), text: 'Refund / credit ' + money(f.amt) + ' on ' + e.id }); save(); render(); caseView(cs.id, 'exceptions'); };
  };
  ACTIONS.excRecovery = function () {
    var cs = curCase(); var spent = cs.expenses.reduce(function (s, e) { return s + (+e.amount || 0) - (+e.refund || 0); }, 0);
    modal('Propose recovery', '<p class="hx-help">The proposal goes to the Approvals Inbox for Finance approval.</p>' + field('Amount (USD)', inp('amt', spent, 'number'), true) + field('Reason', inp('r', ''), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Send for approval</button>');
    UI.mok = function () { var f = formData(MD.querySelector('.hx-modal')); if (!(+f.amt > 0) || !f.r.trim()) { toast('Enter an amount and reason', true); return false; } cs.excLog.push({ date: iso(today()), text: 'Recovery ' + money(f.amt) + ' proposed (' + f.r + ') – pending Finance approval' }); save(); render(); caseView(cs.id, 'exceptions'); toast('Sent for Finance approval'); };
  };
  ACTIONS.excReopen = function () { var cs = curCase(); cs.excLog.push({ date: iso(today()), text: 'Reopened from ' + cs.exception }); cs.exception = ''; save(); render(); caseView(cs.id, 'exceptions'); toast('Case back on the board'); };
  ACTIONS.excClose = function () { var cs = curCase(); cs.excLog.push({ date: iso(today()), text: 'Exception closed' }); cs.closed = true; save(); render(); closeOverlay(); toast('Exception closed'); };

  // =====================================================================
  // STAGE 2 DATA: masters, employees, assets, expenses, dashboard samples
  // =====================================================================
  function seed2() {
    var emps = [
      ['EMP-0101', 'Kofi Mensah', 'Liberia Steel Works', 'Monrovia Plant', 'Engineering', 'Plant Manager'],
      ['EMP-0102', 'Rajesh Iyer', 'Liberia Steel Works', 'Monrovia Plant', 'Maintenance', 'Maintenance Head'],
      ['EMP-0103', 'Helen Tarr', 'Buchanan Logistics', 'Buchanan Port', 'Operations', 'Port Supervisor'],
      ['EMP-0104', 'Joseph Boakai', 'Gbarnga Agro', 'Gbarnga Site', 'Operations', 'Site Manager'],
      ['EMP-0105', 'Arjun Nair', 'Liberia Steel Works', 'Bushrod Island Yard', 'Logistics', 'Driver'],
      ['EMP-0106', 'Esther Kollie', 'Buchanan Logistics', 'Buchanan Warehouse', 'Finance', 'Accounts Officer'],
      ['EMP-0107', 'Manoj Patil', 'Liberia Steel Works', 'Monrovia Plant', 'Quality', 'QA Engineer'],
      ['EMP-0108', 'Patience Dolo', 'Gbarnga Agro', 'Totota Farm', 'Administration', 'Admin Officer'],
      ['EMP-0109', 'Suresh Reddy', 'Liberia Steel Works', 'Monrovia Plant', 'Engineering', 'Welder'],
      ['EMP-0110', 'Abraham Flomo', 'Buchanan Logistics', 'Buchanan Port', 'Logistics', 'Driver'],
      ['EMP-0111', 'Kavita Joshi', 'Liberia Steel Works', 'Monrovia Plant', 'Human Resources', 'HR Officer'],
      ['EMP-0112', 'Moses Sando', 'Gbarnga Agro', 'Gbarnga Site', 'Maintenance', 'Electrician']
    ].map(function (e) { return { id: e[0], name: e[1], company: e[2], site: e[3], dept: e[4], designation: e[5], status: 'Active' }; });
    function A(tag, cat, type, desc, company, site, cost, status, extra) { return Object.assign({ tag: tag, category: cat, type: type, desc: desc, serial: cat === 'Movable' ? 'SN-' + tag.slice(-4) : '', reg: '', address: '', capacity: '', date: addDays(-400), cost: cost, company: company, site: site, location: site, condition: 'Good', status: status, shareable: false, interval: '', unit: 'days', lastService: '', history: [{ date: addDays(-400), text: 'Asset registered' }] }, extra || {}); }
    var assets = [
      A('AST-0001', 'Movable', 'Laptop', 'Dell Latitude 5440', 'Liberia Steel Works', 'Monrovia Plant', 1100, 'Issued'),
      A('AST-0002', 'Movable', 'Vehicle', 'Toyota Hilux pickup', 'Liberia Steel Works', 'Bushrod Island Yard', 32000, 'Issued', { reg: 'LB-4471', shareable: true, interval: 5000, unit: 'km', lastService: addDays(-80) }),
      A('AST-0003', 'Movable', 'Phone', 'Samsung A54', 'Buchanan Logistics', 'Buchanan Port', 420, 'In stock'),
      A('AST-0004', 'Movable', 'Equipment', 'Diesel generator 25 kVA', 'Gbarnga Agro', 'Gbarnga Site', 9800, 'Under maintenance', { interval: 90, unit: 'days', lastService: addDays(-95) }),
      A('AST-0005', 'Immovable', 'Unit / Room', 'Staff block B, room 12', 'Gbarnga Agro', 'Gbarnga Site', 6000, 'Occupied', { address: 'Staff block B, unit B-12', capacity: 3, shareable: true }),
      A('AST-0006', 'Immovable', 'Unit / Room', 'Staff block A, room 4', 'Liberia Steel Works', 'Monrovia Plant', 6000, 'Vacant', { address: 'Staff block A, unit A-04', capacity: 2, shareable: true }),
      A('AST-0007', 'Immovable', 'Fixed installation (AC, generator)', 'Split AC – admin office', 'Liberia Steel Works', 'Monrovia Plant', 900, 'Occupied', { address: 'Admin block, floor 1', interval: 120, unit: 'days', lastService: addDays(-110) }),
      A('AST-0008', 'Movable', 'Tools', 'Welding set', 'Liberia Steel Works', 'Monrovia Plant', 1500, 'Issued')
    ];
    var issues = [
      { id: 'TRN-0001', asset: 'AST-0001', tx: 'Issue', custodians: [{ emp: 'EMP-0107', from: addDays(-200), to: '', share: 100 }], primary: 'EMP-0107', split: 'Equal', condition: 'Good', accessories: 'Charger, bag', ack: true, ackDate: addDays(-200), active: true },
      { id: 'TRN-0002', asset: 'AST-0002', tx: 'Issue', custodians: [{ emp: 'EMP-0105', from: addDays(-120), to: '', share: 50 }, { emp: 'EMP-0110', from: addDays(-120), to: '', share: 50 }], primary: 'EMP-0105', split: 'Equal', condition: 'Good', accessories: 'Spare wheel, jack', ack: true, ackDate: addDays(-120), active: true },
      { id: 'TRN-0003', asset: 'AST-0005', tx: 'Issue', custodians: [{ emp: 'EMP-0104', from: addDays(-300), to: '', share: 34 }, { emp: 'EMP-0112', from: addDays(-150), to: '', share: 33 }, { emp: 'EMP-0108', from: addDays(-90), to: '', share: 33 }], primary: 'EMP-0104', split: 'Equal', condition: 'Good', accessories: '3 beds, 1 wardrobe', ack: true, ackDate: addDays(-90), active: true },
      { id: 'TRN-0004', asset: 'AST-0008', tx: 'Issue', custodians: [{ emp: 'EMP-0109', from: addDays(-60), to: '', share: 100 }], primary: 'EMP-0109', split: 'Equal', condition: 'Good', accessories: 'Helmet, gloves', ack: true, ackDate: addDays(-60), active: true },
      { id: 'TRN-0005', asset: 'AST-0007', tx: 'Issue', custodians: [{ emp: 'EMP-0111', from: addDays(-100), to: '', share: 100 }], primary: 'EMP-0111', split: 'Equal', condition: 'Good', accessories: 'Remote', ack: true, ackDate: addDays(-100), active: true }
    ];
    var maint = [
      { id: 'MNT-0001', asset: 'AST-0004', type: 'Scheduled service', by: 'EMP-0112', date: addDays(-6), problem: 'Due 90-day service, oil change and filters', photos: '', priority: 'Medium', vendor: 'PowerGen Liberia', est: 450, act: '', invoice: '', start: addDays(-4), end: '', bearer: 'Company', recovery: '', nextService: '', status: 'In progress', prevStatus: 'In stock', history: [{ date: addDays(-6), text: 'Requested' }, { date: addDays(-5), text: 'Approved' }, { date: addDays(-4), text: 'In progress' }] },
      { id: 'MNT-0002', asset: 'AST-0002', type: 'Damage repair', by: 'EMP-0105', date: addDays(-2), problem: 'Rear bumper damaged while reversing', photos: 'bumper.jpg', priority: 'High', vendor: 'Monrovia Auto Works', est: 600, act: '', invoice: '', start: '', end: '', bearer: 'Shared employees', recovery: 'Payroll deduction', nextService: '', status: 'Requested', prevStatus: 'Issued', history: [{ date: addDays(-2), text: 'Requested' }] },
      { id: 'MNT-0003', asset: 'AST-0007', type: 'Inspection', by: 'EMP-0111', date: addDays(-40), problem: 'Cooling check', photos: '', priority: 'Low', vendor: 'CoolAir', est: 80, act: 75, invoice: 'coolair_inv.pdf', start: addDays(-39), end: addDays(-39), bearer: 'Company', recovery: '', nextService: addDays(80), status: 'Closed', prevStatus: 'Occupied', history: [{ date: addDays(-40), text: 'Requested' }, { date: addDays(-39), text: 'Closed' }] }
    ];
    var expenses = [
      { id: 'EXP-0101', who: 'EMP-0103', linked: 'Leave · Home leave', type: 'Ticket', amount: 1150, currency: 'USD', covered: 'Company', receipt: 'ticket_helen.pdf', refund: 0, approval: 'Approved', date: addDays(-20) },
      { id: 'EXP-0102', who: 'EMP-0105', linked: 'Asset · AST-0002', type: 'Mobile', amount: 85, currency: 'USD', covered: 'Employee', receipt: 'bill_oct.pdf', refund: 0, approval: 'Pending', date: addDays(-5) },
      { id: 'EXP-0103', who: 'EMP-0102', linked: '', type: 'Medical', amount: 320, currency: 'USD', covered: 'Company', receipt: 'clinic.pdf', refund: 0, approval: 'Approved', date: addDays(-12) },
      { id: 'EXP-0104', who: 'EMP-0104', linked: 'Return exception', type: 'Ticket', amount: 640, currency: 'USD', covered: 'Split', receipt: 'rebook.pdf', refund: 120, approval: 'Pending', date: addDays(-3) },
      { id: 'EXP-0105', who: 'EMP-0108', linked: '', type: 'Housing', amount: 300, currency: 'USD', covered: 'Company', receipt: 'rent_nov.pdf', refund: 0, approval: 'Rejected', date: addDays(-25) }
    ];
    var recov = [
      { id: 'REC-0001', who: 'EMP-0105', amount: 85, reason: 'Personal mobile usage above limit', source: 'EXP-0102', approvedBy: '', method: 'Payroll deduction', status: 'Pending' },
      { id: 'REC-0002', who: 'EMP-0104', amount: 260, reason: 'Employee share of rebooked ticket', source: 'EXP-0104', approvedBy: 'Abhinav Sir (Mgmt)', method: 'Final settlement', status: 'Approved' }
    ];
    var docs = [
      ['EMP-0101', 'Kofi Mensah', 'Passport', 25], ['EMP-0102', 'Rajesh Iyer', 'Work permit', 12], ['EMP-0102', 'Anita Iyer (spouse)', 'Residence permit', 48], ['EMP-0107', 'Manoj Patil', 'Visa', -4], ['EMP-0109', 'Suresh Reddy', 'Work permit', 70], ['EMP-0111', 'Kavita Joshi', 'Passport', 88], ['EMP-0103', 'Helen Tarr', 'Contract', 33], ['EMP-0105', 'Arjun Nair', 'Entry stamp', 5]
    ].map(function (d) { var e = emps.find(function (x) { return x.id === d[0]; }); return { emp: d[0], holder: d[1], type: d[2], expiry: addDays(d[3]), company: e.company, owner: 'Ruth Doe (Permits)' }; });
    var reviews = [
      { emp: 'EMP-0101', cycle: 'Annual 2026', op: 'Abhinav Sir (Mgmt)', fn: 'Rajesh Iyer', due: addDays(-3), status: 'Overdue' },
      { emp: 'EMP-0107', cycle: 'Annual 2026', op: 'Kofi Mensah', fn: 'Rajesh Iyer', due: addDays(10), status: 'Pending' },
      { emp: 'EMP-0109', cycle: 'Annual 2026', op: 'Kofi Mensah', fn: 'Manoj Patil', due: addDays(6), status: 'Pending' },
      { emp: 'EMP-0103', cycle: 'Annual 2026', op: 'Abhinav Sir (Mgmt)', fn: 'Helen Tarr', due: addDays(-1), status: 'Awaiting approval' }
    ];
    var lifecycle = [
      { emp: 'EMP-0110', type: 'Exit', sub: 'Resignation', status: 'Serving notice', lwd: addDays(18) },
      { emp: 'EMP-0108', type: 'Exit', sub: 'Contract end', status: 'Clearance pending', lwd: addDays(4) },
      { emp: 'EMP-0106', type: 'Transfer', sub: 'Buchanan Logistics → Liberia Steel Works', status: 'Loan decision pending', lwd: addDays(12) },
      { emp: 'EMP-0095', type: 'Rehire', sub: 'Former welder', status: 'Awaiting approval', lwd: '' }
    ];
    var leaves = [
      { emp: 'EMP-0103', type: 'Home leave', from: addDays(-5), to: addDays(25), state: 'Departed' },
      { emp: 'EMP-0112', type: 'Sick', from: addDays(0), to: addDays(2), state: 'Approved' },
      { emp: 'EMP-0104', type: 'Home leave', from: addDays(-40), to: addDays(-2), state: 'Overdue' }
    ];
    var homeDue = [{ emp: 'EMP-0109', days: 28 }, { emp: 'EMP-0102', days: 44 }, { emp: 'EMP-0107', days: 59 }];
    var masters = {
      recruitment: { rounds: M.rounds.slice(), sources: M.sources.slice(), reapplyMonths: 6, reminderDays: '7, 3, 1', reminderTo: 'Owner + HR', attachTypes: 'pdf, doc, docx, jpg, png', attachSizeMb: 10, statusLabels: Object.keys(CAND_FLOW).join(', ') },
      checklists: [
        { id: 'CHK-1', country: 'Liberia', role: 'All roles', tasks: ['Collect passport copy', 'Medical fitness', 'Police clearance', 'Sign contract', 'Work permit application', 'Book joining ticket'], docs: DOC_TYPES.slice() },
        { id: 'CHK-2', country: 'Liberia', role: 'Drivers', tasks: ['Collect passport copy', 'Driving licence check', 'Medical fitness', 'Sign contract', 'Book joining ticket'], docs: ['Passport', 'Medical', 'Photograph', 'Employment'] }
      ],
      alerts: { travelBefore: '7, 3, 1', arrivalBefore: '3, 1', sameDay: true, homeLeave: '60, 45, 30', expiry: '30, 60, 90', recipients: 'Owner, HR, Travel team' },
      approvals: [
        { type: 'Candidate selection', chain: 'HR review → Technical panel → Final management', limit: '' },
        { type: 'Leave', chain: 'Reporting manager → HR', limit: '' },
        { type: 'Expense', chain: 'HR → Finance', limit: 'Up to USD 1,000 by HR; above by Finance' },
        { type: 'Maintenance', chain: 'Assets team → Management', limit: 'Up to USD 500 by Assets team' },
        { type: 'Recovery', chain: 'HR → Finance', limit: '' },
        { type: 'Family / grade change', chain: 'HR → Management', limit: '' }
      ],
      grades: { grades: M.grades.slice(), designations: ['Site Engineer', 'Accountant', 'Mechanic', 'Electrical Engineer', 'HR Assistant', 'Driver', 'Welder'], cycle: 'Annual (Jan–Dec)', scale: '1–5', weighting: '50% operational / 50% functional', reviewers: 'Operational + functional manager' },
      leave: { types: [['Annual', 'Paid'], ['Home leave', 'Paid'], ['Sick', 'Paid'], ['Unpaid', 'Unpaid'], ['Compassionate', 'Paid']], codes: 'P, A, L, WO, H', weeklyOff: 'Sunday', entitlement: 'From contract (paid and unpaid days)' },
      payroll: { earnings: 'Basic, Transport, Overtime, Leave encashment', deductions: 'Income tax, NASSCORP, Union dues, Loan, Advance, Asset recovery, Mobile', rate: 'INR 92.90 per USD', cycle: 'Quarterly (monthly calculation)', tally: 'Employee ledger by Employee ID' },
      assets: { types: { Movable: ['Laptop', 'Phone', 'Vehicle', 'Furniture', 'Bed', 'Tools', 'Equipment'], Immovable: ['Building', 'Unit / Room', 'Fixed installation (AC, generator)', 'Land'] }, conditions: ['New', 'Good', 'Fair', 'Damaged'], approvalLimit: 500, overrunPct: 20, replacePct: 60, depreciation: 'Finance book value', sharedDamage: 'Equal split; HR can override with reason and approval' },
      masking: [['Bank account', true, 'Finance & Payroll'], ['Passport number', true, 'HR & Admin, Permits team'], ['Salary', true, 'Finance & Payroll, Management']]
    };
    return { employees: emps, assets: assets, issues: issues, maint: maint, expenses: expenses, recov: recov, compliance: docs, reviews: reviews, lifecycle: lifecycle, leaves: leaves, homeDue: homeDue, masters: masters, seq2: { AST: 8, TRN: 5, MNT: 3, REC: 2, EXPA: 105 } };
  }
  function applyMasters() {
    var m = DB.masters; if (!m) return;
    /* once per browser: Direct is no longer a source, Selected by management is */
    if (!DB.src2) { DB.src2 = 1; var sl = m.recruitment.sources.filter(function (x) { return !/^direct$/i.test(x) && !/^selected by management$/i.test(x); }); sl.push('Selected by management'); m.recruitment.sources = sl; (DB.candidates || []).forEach(function (c) { if (c.source === 'Direct') c.source = 'Walk-in'; }); setTimeout(save, 0); }
    M.reapplyMonths = +m.recruitment.reapplyMonths || 6;
    M.rounds = m.recruitment.rounds; M.sources = m.recruitment.sources; M.grades = m.grades.grades;
  }
  function emp(id) { return DB.employees.find(function (e) { return e.id === id; }); }
  function ename(id) { var e = emp(id); return e ? e.name : id; }
  function empOpts() { return DB.employees.map(function (e) { return [e.id, e.name + ' (' + e.id + ')']; }); }
  function asset(tag) { return DB.assets.find(function (a) { return a.tag === tag; }); }
  function nextA(p) { DB.seq[p] = (DB.seq[p] || 0) + 1; return (p === 'EXPA' ? 'EXP' : p) + '-' + String(DB.seq[p]).padStart(4, '0'); }

  // =====================================================================
  // DASHBOARD
  // =====================================================================
  var D = { role: 'HR & Admin', company: '', period: 'This month', view: '' };
  var ROLES = ['HR & Admin', 'Management', 'Finance & Payroll', 'Travel, Permits & Assets', 'Group Management'];
  var WIDGET_ROLES = {
    tasks: ROLES, hiring: ['HR & Admin', 'Management', 'Group Management'], deadlines: ['HR & Admin'], pipeline: ['HR & Admin', 'Travel, Permits & Assets'], travel: ['HR & Admin', 'Travel, Permits & Assets'],
    expiry: ['HR & Admin', 'Travel, Permits & Assets'], leave: ['HR & Admin', 'Management'], reviews: ['HR & Admin', 'Management'], lifecycle: ['HR & Admin', 'Management', 'Finance & Payroll'], payroll: ['Finance & Payroll'], assets: ['Travel, Permits & Assets', 'HR & Admin'], headcount: ['Group Management', 'Management']
  };
  function show(w) { return WIDGET_ROLES[w].indexOf(D.role) >= 0; }
  function byCo(list, f) { return D.company ? list.filter(function (x) { return f(x) === D.company; }) : list; }
  function renderDashboard() {
    var sub = subFromHash(); D.view = ['expiry', 'reviews', 'lifecycle'].indexOf(sub) >= 0 ? sub : '';
    var filters = '<div class="hx-toolbar" style="margin:0"><select class="hx-select" data-chg="drole">' + opts(ROLES, D.role) + '</select><select class="hx-select" data-chg="dco">' + opts(M.companies, D.company, 'All companies') + '</select><select class="hx-select" data-chg="dper">' + opts(['This month', 'This quarter', 'Last 3 months', 'This year'], D.period) + '</select></div>';
    if (D.view) return head('Dashboard', filters) + '<div class="hx-body">' + dashList(D.view) + '</div>';
    return head('Dashboard', filters) + '<div class="hx-body"><section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Overview for ' + esc(D.role) + '</p><span class="hx-help">Every number opens its list</span></div><div class="hx-sec-b"><div class="hx-grid2">' + dashWidgets() + '</div></div></section></div>';
  }
  CHANGES.drole = function (t) { D.role = t.value; render(); };
  CHANGES.dco = function (t) { D.company = t.value; render(); };
  CHANGES.dper = function (t) { D.period = t.value; render(); };
  function widget(title, body, link) { return '<div style="border:1px solid #e8ecf6;border-radius:24px;padding:14px 16px;display:flex;flex-direction:column;gap:10px"><div class="hx-row" style="justify-content:space-between"><p class="hx-sub" style="margin:0">' + esc(title) + '</p>' + (link || '') + '</div>' + body + '</div>'; }
  function mini(items) { return '<div class="hx-kpis" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">' + items.map(function (x) { return '<div class="hx-kpi" data-act="go" data-v="' + x[2] + '"><b style="font-size:22px">' + x[1] + '</b><span>' + esc(x[0]) + '</span></div>'; }).join('') + '</div>'; }
  ACTIONS.go = function (b) { location.hash = '#/' + b.dataset.v; };
  function dashWidgets() {
    var out = [];
    var vacs = byCo(DB.vacancies.filter(function (v) { return !v.deleted; }), function (v) { return v.company; });
    var cands = DB.candidates.filter(function (c) { var v = vac(c.vacancy); return !D.company || (v && v.company === D.company); });
    var cases = DB.cases.filter(function (cs) { return !D.company || caseVac(cs).company === D.company; });
    if (show('tasks')) {
      var t = [];
      DB.offers.forEach(function (o) { var nx = o.chain.find(function (s) { return !s.done; }); if (nx) t.push(['Offer approval: ' + cname(cand(o.cand)), nx.step, 'recruitment/offers']); });
      DB.expenses.filter(function (e) { return e.approval === 'Pending'; }).forEach(function (e) { t.push(['Expense ' + e.id + ' · ' + money(e.amount), ename(e.who), 'admin-expenses']); });
      DB.maint.filter(function (m) { return m.status === 'Requested'; }).forEach(function (m) { t.push(['Maintenance ' + m.id, (asset(m.asset) || {}).desc || '', 'assets/maintenance']); });
      DB.vacancies.forEach(function (v) { (v.custom || []).forEach(function (r) { if (daysUntil(r.date) <= 0) t.push(['Reminder: ' + r.note, v.name, 'recruitment/vacancies']); }); });
      out.push(widget('My tasks and pending approvals (' + t.length + ')', t.length ? '<div class="hx-list">' + t.slice(0, 7).map(function (x) { return '<div class="hx-li" style="cursor:pointer" data-act="go" data-v="' + x[2] + '"><div><b>' + esc(x[0]) + '</b><div class="hx-help">' + esc(x[1]) + '</div></div><span class="hx-help">Open</span></div>'; }).join('') + '</div>' : '<p class="hx-help">Nothing waiting on you.</p>'));
    }
    if (show('hiring')) out.push(widget('Hiring', mini([['Open vacancies', vacs.filter(function (v) { return v.status === 'Open'; }).length, 'recruitment/vacancies'], ['Candidates', cands.length, 'recruitment/candidates'], ['Interviews scheduled', DB.interviews.filter(function (i) { return i.status === 'Scheduled'; }).length, 'recruitment/interviews'], ['Interviews done', DB.interviews.filter(function (i) { return i.status === 'Completed'; }).length, 'recruitment/interviews'], ['Selected', cands.filter(function (c) { return c.status === 'Selected'; }).length, 'recruitment/candidates'], ['Rejected', cands.filter(function (c) { return c.status === 'Rejected'; }).length, 'recruitment/candidates'], ['On hold', cands.filter(function (c) { return c.status === 'On hold'; }).length, 'recruitment/candidates'], ['CVs pending', cands.filter(function (c) { return c.cvStatus === 'Pending'; }).length, 'recruitment/candidates'], ['Actual joiners', cases.filter(function (x) { return x.stage === 'Joined'; }).length, 'onboarding']])));
    if (show('deadlines')) { var dl = vacs.filter(function (v) { return ['Open', 'Expired', 'On hold'].indexOf(v.status) >= 0 && daysUntil(v.lastDate) <= 3; }); out.push(widget('Vacancy deadlines', dl.length ? '<div class="hx-list">' + dl.map(function (v) { return '<div class="hx-li" style="cursor:pointer" data-act="go" data-v="recruitment/vacancies"><div><b>' + esc(v.name) + '</b><div class="hx-help">' + esc(v.owner) + '</div></div>' + countdown(v) + '</div>'; }).join('') + '</div>' : '<p class="hx-help">No vacancy closes in the next 3 days.</p>')); }
    if (show('pipeline')) out.push(widget('Onboarding pipeline', '<div class="hx-list">' + STAGES.map(function (s) { var n = cases.filter(function (x) { return x.stage === s && !x.exception; }).length, max = Math.max(1, cases.length); return '<div class="hx-row" style="cursor:pointer;flex-wrap:nowrap" data-act="go" data-v="onboarding"><span style="width:120px;font-size:12px;font-weight:500">' + esc(s) + '</span><div style="flex:1;background:#f4f6fb;border-radius:999px;height:10px"><div style="width:' + Math.round(n / max * 100) + '%;background:#253555;height:10px;border-radius:999px"></div></div><b style="width:24px;text-align:right">' + n + '</b></div>'; }).join('') + '</div><p class="hx-help">Exceptions: ' + cases.filter(function (x) { return x.exception; }).length + '</p>'));
    if (show('travel')) {
      var trips = []; cases.forEach(function (cs) { (cs.visa.legs || []).forEach(function (l) { var d = daysUntil(l.dep); if (d >= -1 && d <= 7) trips.push({ who: cname(caseCand(cs)), l: l, d: d, ok: cs.stage === 'Ticketed' || cs.stage === 'Arrived' }); }); });
      DB.leaves.filter(function (l) { return l.type === 'Home leave'; }).forEach(function (l) { var d = daysUntil(l.to); if (d >= 0 && d <= 7) trips.push({ who: ename(l.emp), l: { no: 'Return', dep: l.to, from: 'Home leave', to: 'Site' }, d: d, ok: true }); });
      out.push(widget('Upcoming travel (next 7 days)', trips.length ? '<div class="hx-list">' + trips.map(function (t) { return '<div class="hx-li" style="cursor:pointer" data-act="go" data-v="onboarding"><div><b>' + esc(t.who) + '</b><div class="hx-help">' + esc(t.l.no + ' · ' + t.l.from + ' → ' + t.l.to) + '</div></div>' + chip(t.d <= 0 ? 'Today' : 'In ' + t.d + (t.d === 1 ? ' day' : ' days'), t.d <= 1 ? 'c-red' : 'c-amber') + '</div>'; }).join('') + '</div>' : '<p class="hx-help">No departures or arrivals in the next 7 days.</p>'));
    }
    if (show('expiry')) { var ex = byCo(DB.compliance, function (d) { return d.company; }); var b = function (lo, hi) { return ex.filter(function (d) { var n = daysUntil(d.expiry); return n >= lo && n <= hi; }).length; }; out.push(widget('Document expiry', mini([['Expired', ex.filter(function (d) { return daysUntil(d.expiry) < 0; }).length, 'dashboard/expiry'], ['In 30 days', b(0, 30), 'dashboard/expiry'], ['In 60 days', b(31, 60), 'dashboard/expiry'], ['In 90 days', b(61, 90), 'dashboard/expiry']]))); }
    if (show('leave')) out.push(widget('Leave and home leave', mini([['On leave today', DB.leaves.filter(function (l) { return daysUntil(l.from) <= 0 && daysUntil(l.to) >= 0; }).length, 'attendance'], ['Home leave due (60 days)', DB.homeDue.length, 'attendance'], ['Overdue returns', DB.leaves.filter(function (l) { return l.state === 'Overdue'; }).length, 'attendance']]) + '<div class="hx-list">' + DB.homeDue.map(function (h) { return '<div class="hx-li"><span>' + esc(ename(h.emp)) + '</span>' + chip('Home leave due in ' + h.days + ' days', h.days <= 30 ? 'c-red' : h.days <= 45 ? 'c-amber' : 'c-navy') + '</div>'; }).join('') + '</div>'));
    if (show('reviews')) out.push(widget('Performance reviews', mini([['Pending', DB.reviews.filter(function (r) { return r.status === 'Pending'; }).length, 'dashboard/reviews'], ['Overdue', DB.reviews.filter(function (r) { return r.status === 'Overdue'; }).length, 'dashboard/reviews'], ['Awaiting approval', DB.reviews.filter(function (r) { return r.status === 'Awaiting approval'; }).length, 'dashboard/reviews']])));
    if (show('lifecycle')) out.push(widget('Exits and transfers', mini([['Serving notice', DB.lifecycle.filter(function (l) { return l.status === 'Serving notice'; }).length, 'dashboard/lifecycle'], ['Clearance pending', DB.lifecycle.filter(function (l) { return l.status === 'Clearance pending'; }).length, 'dashboard/lifecycle'], ['Transfers pending', DB.lifecycle.filter(function (l) { return l.type === 'Transfer'; }).length, 'dashboard/lifecycle'], ['Rehire requests', DB.lifecycle.filter(function (l) { return l.type === 'Rehire'; }).length, 'dashboard/lifecycle']])));
    if (show('payroll')) out.push(widget('Payroll status', '<div class="hx-kv"><div><span>Current period</span><b>' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][today().getMonth()] + ' ' + today().getFullYear() + '</b></div><div><span>Exceptions</span><b>3</b></div><div><span>Lock state</span><b>Submitted</b></div></div><div class="hx-row"><button class="hx-btn sm" data-act="go" data-v="payroll">Open payroll</button></div>'));
    if (show('assets')) { var A = byCo(DB.assets, function (a) { return a.company; }); out.push(widget('Assets', mini([['Issued / occupied', A.filter(function (a) { return a.status === 'Issued' || a.status === 'Occupied'; }).length, 'assets/register'], ['Under maintenance', A.filter(function (a) { return a.status === 'Under maintenance'; }).length, 'assets/maintenance'], ['Service due', A.filter(function (a) { return serviceDue(a) !== null && serviceDue(a) <= 14; }).length, 'assets/maintenance']]))); }
    if (show('headcount')) { var hc = {}; DB.employees.forEach(function (e) { hc[e.company] = (hc[e.company] || 0) + 1; }); var joined = DB.cases.filter(function (x) { return x.stage === 'Joined'; }).length; out.push(widget('Headcount', '<div class="hx-list">' + Object.keys(hc).map(function (k) { return '<div class="hx-li" style="cursor:pointer" data-act="go" data-v="employees"><span>' + esc(k) + '</span><b>' + hc[k] + '</b></div>'; }).join('') + '</div><p class="hx-help">Joiners this period: ' + joined + ' · Exits: ' + DB.lifecycle.filter(function (l) { return l.type === 'Exit'; }).length + '</p>')); }
    return out.join('');
  }
  var DL = { type: '', window: '', status: '', cycle: '', ctype: '' };
  function dashList(v) {
    var back = '<button class="hx-btn sm" data-act="go" data-v="dashboard">← Dashboard</button>';
    if (v === 'expiry') {
      var list = byCo(DB.compliance, function (d) { return d.company; }).filter(function (d) { var n = daysUntil(d.expiry); if (DL.type && d.type !== DL.type) return false; if (DL.window === 'Expired') return n < 0; if (DL.window) return n >= 0 && n <= +DL.window; return true; }).sort(function (a, b) { return a.expiry < b.expiry ? -1 : 1; });
      return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Document expiry</p>' + back + '</div><div class="hx-sec-b"><div class="hx-toolbar"><select class="hx-select" data-chg="dltype">' + opts(['Passport', 'Visa', 'Entry stamp', 'Residence permit', 'Work permit', 'Contract'], DL.type, 'All document types') + '</select><select class="hx-select" data-chg="dlwin">' + opts([['30', 'Within 30 days'], ['60', 'Within 60 days'], ['90', 'Within 90 days'], ['Expired', 'Expired']], DL.window, 'Any window') + '</select></div>' + (list.length ? '<table class="hx-table"><thead><tr><th>Employee ID</th><th>Employee</th><th>Holder</th><th>Document</th><th>Company</th><th>Expiry</th><th>Status</th><th>Owner</th></tr></thead><tbody>' + list.map(function (d) { var n = daysUntil(d.expiry); return '<tr class="click" data-act="go" data-v="employees"><td>' + d.emp + '</td><td><b>' + esc(ename(d.emp)) + '</b></td><td>' + esc(d.holder) + '</td><td>' + esc(d.type) + '</td><td>' + esc(d.company) + '</td><td>' + fmt(d.expiry) + '</td><td>' + (n < 0 ? chip('Expired', 'c-red') : n <= 30 ? chip('Expiring soon', 'c-amber') : chip('Valid', 'c-green')) + '</td><td>' + esc(d.owner) + '</td></tr>'; }).join('') + '</tbody></table><p class="hx-help">Clicking a row opens the employee; the renewal is done in their Documents & Permits tab.</p>' : empty('No documents in this window.')) + '</div></section>';
    }
    if (v === 'reviews') {
      var r = DB.reviews.filter(function (x) { return !DL.status || x.status === DL.status; });
      return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Performance reviews</p>' + back + '</div><div class="hx-sec-b"><div class="hx-toolbar"><select class="hx-select" data-chg="dlst">' + opts(['Pending', 'Overdue', 'Awaiting approval'], DL.status, 'All statuses') + '</select></div><table class="hx-table"><thead><tr><th>Employee ID</th><th>Employee</th><th>Cycle</th><th>Operational reviewer</th><th>Functional reviewer</th><th>Due</th><th>Status</th></tr></thead><tbody>' + r.map(function (x) { return '<tr class="click" data-act="go" data-v="employees"><td>' + x.emp + '</td><td><b>' + esc(ename(x.emp)) + '</b></td><td>' + esc(x.cycle) + '</td><td>' + esc(x.op) + '</td><td>' + esc(x.fn) + '</td><td>' + fmt(x.due) + '</td><td>' + chip(x.status, x.status === 'Overdue' ? 'c-red' : x.status === 'Pending' ? 'c-amber' : 'c-blue') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    }
    var l = DB.lifecycle.filter(function (x) { return !DL.ctype || x.type === DL.ctype; });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Exit, transfer and rehire cases</p>' + back + '</div><div class="hx-sec-b"><div class="hx-toolbar"><select class="hx-select" data-chg="dlct">' + opts(['Exit', 'Transfer', 'Rehire'], DL.ctype, 'All case types') + '</select></div><table class="hx-table"><thead><tr><th>Employee ID</th><th>Employee</th><th>Case type</th><th>Detail</th><th>Status</th><th>Last working day</th></tr></thead><tbody>' + l.map(function (x) { return '<tr class="click" data-act="go" data-v="employees"><td>' + x.emp + '</td><td><b>' + esc(ename(x.emp)) + '</b></td><td>' + esc(x.type) + '</td><td>' + esc(x.sub) + '</td><td>' + chip(x.status, 'c-amber') + '</td><td>' + fmt(x.lwd) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  }
  CHANGES.dltype = function (t) { DL.type = t.value; render(); };
  CHANGES.dlwin = function (t) { DL.window = t.value; render(); };
  CHANGES.dlst = function (t) { DL.status = t.value; render(); };
  CHANGES.dlct = function (t) { DL.ctype = t.value; render(); };

  // =====================================================================
  // ASSET MANAGEMENT
  // =====================================================================
  var AS = { tab: 'register', cat: '', status: '', q: '', mtab: 'Open' };
  function serviceDue(a) { if (!a.interval || a.unit !== 'days') return a.interval && a.unit === 'km' ? 30 : null; var last = a.lastService || a.date; var due = parse(last); due.setDate(due.getDate() + +a.interval); return Math.round((due - today()) / 864e5); }
  function activeIssue(tag) { return DB.issues.find(function (i) { return i.asset === tag && i.active; }); }
  function custodiansOf(tag) { var i = activeIssue(tag); return i ? i.custodians.filter(function (c) { return !c.to; }) : []; }
  function renderAssets() {
    if (window.HXAST) return window.HXAST.render();
    var sub = subFromHash(); if (['register', 'issue-return', 'accommodation', 'maintenance', 'audit'].indexOf(sub) >= 0) AS.tab = sub;
    autoSchedule();
    var act = AS.tab === 'register' ? '<button class="hx-btn pri" data-act="astNew">+ Add asset</button>' : AS.tab === 'issue-return' ? '<button class="hx-btn pri" data-act="trnNew">+ Issue / return</button>' : AS.tab === 'maintenance' ? '<button class="hx-btn pri" data-act="mntNew">+ Maintenance request</button>' : AS.tab === 'audit' ? '<button class="hx-btn pri" data-act="audNew">+ Asset audit</button>' : AS.tab === 'accommodation' ? '<button class="hx-btn pri" data-act="astNewRoom">+ Add room / unit</button>' : '';
    var body = AS.tab === 'register' ? astList() : AS.tab === 'issue-return' ? trnList() : AS.tab === 'accommodation' ? roomList() : AS.tab === 'maintenance' ? mntList() : audList();
    return head('Asset Management', act) + '<div class="hx-body">' + sideNav('Asset Management', [['register', 'Asset register'], ['issue-return', 'Issue and return'], ['accommodation', 'Accommodation'], ['maintenance', 'Maintenance'], ['audit', 'Asset audit']], AS.tab, 'atab') + body + '</div>';
  }
  ACTIONS.atab = function (b) { AS.tab = b.dataset.v; setSub(AS.tab); render(); };
  function autoSchedule() {
    DB.assets.forEach(function (a) {
      if (!a.interval || a.status === 'Disposed') return; var d = serviceDue(a); if (d === null || d > 7) return;
      if (DB.maint.some(function (m) { return m.asset === a.tag && ['Requested', 'Approved', 'In progress'].indexOf(m.status) >= 0; })) return;
      DB.maint.push({ id: nextA('MNT'), asset: a.tag, type: 'Scheduled service', by: 'System', date: iso(today()), problem: 'Automatic: service interval of ' + a.interval + ' ' + a.unit + ' reached', photos: '', priority: 'Medium', vendor: '', est: '', act: '', invoice: '', start: '', end: '', bearer: 'Company', recovery: '', nextService: '', status: 'Requested', prevStatus: a.status, auto: true, history: [{ date: iso(today()), text: 'Created automatically from service interval' }] });
      save();
    });
  }
  function astList() {
    var list = DB.assets.filter(function (a) { return (!AS.cat || a.category === AS.cat) && (!AS.status || a.status === AS.status) && (!AS.q || norm(a.tag + a.desc + a.type).indexOf(norm(AS.q)) >= 0); });
    var mov = DB.assets.filter(function (a) { return a.category === 'Movable'; }).length;
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Asset register</p><div class="hx-row">' + chip('Movable ' + mov, 'c-navy') + chip('Immovable ' + (DB.assets.length - mov), 'c-purple') + '</div></div><div class="hx-sec-b"><div class="hx-toolbar"><input class="hx-input" placeholder="Search tag, description" value="' + esc(AS.q) + '" data-inp="aq"><select class="hx-select" data-chg="acat">' + opts(['Movable', 'Immovable'], AS.cat, 'All categories') + '</select><select class="hx-select" data-chg="ast">' + opts(['In stock', 'Issued', 'Vacant', 'Occupied', 'Under maintenance', 'Transferred', 'Disposed'], AS.status, 'All statuses') + '</select></div>' +
      (list.length ? '<table class="hx-table"><thead><tr><th>Asset tag</th><th>Category</th><th>Type</th><th>Description</th><th>Company / Site</th><th>Custodian(s)</th><th>Condition</th><th>Status</th><th>Next service</th></tr></thead><tbody>' + list.map(function (a) { var cu = custodiansOf(a.tag); var sd = serviceDue(a); return '<tr class="click" data-act="astView" data-id="' + a.tag + '"><td><b>' + a.tag + '</b></td><td>' + chip(a.category, a.category === 'Movable' ? 'c-navy' : 'c-purple') + '</td><td>' + esc(a.type) + '</td><td>' + esc(a.desc) + (a.shareable ? ' ' + chip('Shareable', 'c-blue') : '') + '</td><td>' + esc(a.company) + '<div class="hx-help">' + esc(a.site) + '</div></td><td>' + (cu.length ? esc(cu.map(function (c) { return ename(c.emp); }).join(', ')) : '-') + '</td><td>' + esc(a.condition) + '</td><td>' + chip(a.status, a.status === 'Under maintenance' ? 'c-amber' : a.status === 'Disposed' ? 'c-gray' : a.status === 'In stock' || a.status === 'Vacant' ? 'c-green' : 'c-blue') + '</td><td>' + (sd === null ? '-' : a.unit === 'km' ? 'Every ' + a.interval + ' km' : chip(sd < 0 ? 'Overdue ' + -sd + 'd' : 'In ' + sd + 'd', sd <= 7 ? 'c-red' : 'c-navy')) + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No assets match these filters.')) + '</div></section>';
  }
  INPUTS.aq = function (t) { AS.q = t.value; var pos = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="aq"]'); n.focus(); n.setSelectionRange(pos, pos); };
  CHANGES.acat = function (t) { AS.cat = t.value; render(); };
  CHANGES.ast = function (t) { AS.status = t.value; render(); };
  ACTIONS.astNew = function () { astForm(null); };
  ACTIONS.astNewRoom = function () { astForm(null, { category: 'Immovable', type: 'Unit / Room', shareable: true }); };
  function astForm(a, pre) {
    var x = a || Object.assign({ tag: '', category: 'Movable', type: '', desc: '', serial: '', reg: '', address: '', capacity: '', date: iso(today()), cost: '', company: '', site: '', location: '', condition: 'New', status: '', shareable: false, interval: '', unit: 'days' }, pre || {});
    var types = DB.masters.assets.types[x.category];
    var statuses = x.category === 'Movable' ? ['In stock', 'Issued', 'Under maintenance', 'Transferred', 'Disposed'] : ['Vacant', 'Occupied', 'Under maintenance', 'Disposed'];
    var body = '<div class="hx-grid3">' + field('Asset tag', inp('tag', x.tag || 'Auto', 'text', a ? 'readonly' : 'placeholder="Auto"'), true, 'Unique') + field('Asset category', sel('category', ['Movable', 'Immovable'], x.category, null, 'data-chg="acatf"'), true) + field('Asset type', sel('type', types, x.type, 'Select'), true) + '</div>' +
      field('Description / model', inp('desc', x.desc)) +
      (x.category === 'Movable' ? '<div class="hx-grid2">' + field('Serial no.', inp('serial', x.serial)) + field('Registration no. (vehicles)', inp('reg', x.reg)) + '</div>' : '<div class="hx-grid2">' + field('Address / building + unit no.', inp('address', x.address), true) + field('Capacity (people)', inp('capacity', x.capacity, 'number')) + '</div>') +
      '<div class="hx-grid3">' + field('Purchase / acquisition date', inp('date', x.date, 'date'), true) + field('Purchase cost (USD)', inp('cost', x.cost, 'number'), true) + field('Condition', sel('condition', DB.masters.assets.conditions, x.condition), true) + '</div>' +
      '<div class="hx-grid3">' + field('Company', sel('company', M.companies, x.company, 'Select', 'data-chg="acof"'), true) + field('Site', sel('site', M.sites[x.company] || [], x.site, 'Select'), true) + field('Location', inp('location', x.location)) + '</div>' +
      '<div class="hx-grid3">' + field('Status', sel('status', statuses, x.status || statuses[0]), true) + field('Service interval', inp('interval', x.interval, 'number')) + field('Interval unit', sel('unit', ['days', 'km'], x.unit)) + '</div>' +
      field('Shareable', '<label class="hx-check"><input type="checkbox" name="shareable"' + (x.shareable ? ' checked' : '') + '> Can be issued / allocated to 2 or more employees at once</label>');
    drawer(a ? 'Edit ' + a.tag : 'Add asset', 'Asset Management', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="astSave">' + (a ? 'Save changes' : 'Add asset') + '</button>');
    UI.astEditing = a; UI.astDraft = x;
  }
  CHANGES.acatf = function (t) { var f = formData(OV.querySelector('.hx-drawer-b')); f.category = t.value; f.type = ''; f.status = ''; f.shareable = !!f.shareable; astForm(UI.astEditing, Object.assign({}, UI.astDraft, f)); };
  CHANGES.acof = function (t) { OV.querySelector('[name="site"]').innerHTML = opts(M.sites[t.value] || [], '', 'Select'); };
  ACTIONS.astSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true; var a = UI.astEditing;
    [['type', 'Asset type'], ['date', 'Purchase / acquisition date'], ['cost', 'Purchase cost (USD)'], ['company', 'Company'], ['site', 'Site']].forEach(function (p) { if (!String(f[p[0]] || '').trim()) { setErr(OV, p[1], 'Required'); ok = false; } });
    if (f.category === 'Immovable' && !String(f.address || '').trim()) { setErr(OV, 'Address / building + unit no.', 'Required for immovable assets'); ok = false; }
    if (!ok) return;
    if (a && a.status === 'Under maintenance' && f.status !== 'Under maintenance' && DB.maint.some(function (m) { return m.asset === a.tag && m.status === 'In progress'; })) { setErr(OV, 'Status', 'Close the open maintenance request first'); return; }
    var t = a || { tag: nextA('AST'), history: [{ date: iso(today()), text: 'Asset registered' }], lastService: '' };
    Object.assign(t, { category: f.category, type: f.type, desc: f.desc, serial: f.serial || '', reg: f.reg || '', address: f.address || '', capacity: f.capacity || '', date: f.date, cost: +f.cost, company: f.company, site: f.site, location: f.location, condition: f.condition, status: f.status, shareable: !!f.shareable, interval: f.interval, unit: f.unit });
    if (a) t.history.push({ date: iso(today()), text: 'Edited' }); else DB.assets.unshift(t);
    audit((a ? 'Edited ' : 'Added ') + t.tag); closeOverlay(); rerender(); toast(a ? 'Asset saved' : 'Asset added');
  };
  ACTIONS.astView = function (b) { astView(b.dataset.id); };
  function astView(tag) {
    var a = asset(tag); var cu = custodiansOf(tag); var ms = DB.maint.filter(function (m) { return m.asset === tag; });
    var mcost = ms.reduce(function (s, m) { return s + (+m.act || 0); }, 0);
    var body = '<div class="hx-row">' + chip(a.category, a.category === 'Movable' ? 'c-navy' : 'c-purple') + chip(a.status, 'c-blue') + (a.shareable ? chip('Shareable', 'c-blue') : '') + '</div><div class="hx-kv"><div><span>Type</span><b>' + esc(a.type) + '</b></div><div><span>Company</span><b>' + esc(a.company) + '</b></div><div><span>Site</span><b>' + esc(a.site) + '</b></div><div><span>Original cost</span><b>' + money(a.cost) + '</b></div><div><span>Total maintenance cost</span><b>' + money(mcost) + '</b></div><div><span>Replacement cost</span><b>' + money(Math.round(a.cost * 1.1)) + '</b></div>' + (a.category === 'Movable' ? '<div><span>Serial no.</span><b>' + esc(a.serial || '-') + '</b></div><div><span>Registration</span><b>' + esc(a.reg || '-') + '</b></div>' : '<div><span>Address</span><b>' + esc(a.address) + '</b></div><div><span>Capacity</span><b>' + esc(a.capacity || '-') + '</b></div>') + '<div><span>Condition</span><b>' + esc(a.condition) + '</b></div></div>' +
      (mcost > a.cost * DB.masters.assets.replacePct / 100 ? '<div class="hx-li" style="background:#FFF4E5;border-color:#fde68a"><b>Maintenance cost is over ' + DB.masters.assets.replacePct + '% of the purchase cost. Replace or dispose this asset?</b></div>' : '') +
      '<p class="hx-sub">Current ' + (a.category === 'Movable' ? 'custodians' : 'occupants') + '</p>' + (cu.length ? '<div class="hx-list">' + cu.map(function (c) { var i = activeIssue(tag); return '<div class="hx-li"><span>' + esc(ename(c.emp)) + (i.primary === c.emp ? ' ' + chip('Primary', 'c-navy') : '') + '</span><span class="hx-help">Since ' + fmt(c.from) + ' · share ' + c.share + '%</span></div>'; }).join('') + '</div>' : '<p class="hx-help">Not issued.</p>') +
      '<p class="hx-sub">Maintenance</p>' + (ms.length ? '<div class="hx-list">' + ms.map(function (m) { return '<div class="hx-li" style="cursor:pointer" data-act="mntView" data-id="' + m.id + '"><span>' + esc(m.id + ' · ' + m.type) + '</span>' + chip(m.status, mntColor(m.status)) + '</div>'; }).join('') + '</div>' : '<p class="hx-help">No maintenance yet.</p>') +
      '<p class="hx-sub">History</p><div class="hx-list">' + a.history.slice().reverse().map(function (h) { return '<div class="hx-li"><span>' + esc(h.text) + '</span><span class="hx-help">' + fmt(h.date) + '</span></div>'; }).join('') + '</div>';
    var acts = '';
    if (a.status !== 'Disposed') {
      acts += '<button class="hx-btn" data-act="astEditFrom" data-id="' + tag + '">Edit</button>';
      acts += '<button class="hx-btn" data-act="mntNewFor" data-id="' + tag + '">Maintenance request</button>';
      if (cu.length) acts += '<button class="hx-btn" data-act="trnReturn" data-id="' + tag + '">' + (a.category === 'Movable' ? 'Return' : 'Vacate') + '</button>';
      else acts += '<button class="hx-btn pri" data-act="trnNewFor" data-id="' + tag + '">' + (a.category === 'Movable' ? 'Issue' : 'Allocate') + '</button>';
      if (!cu.length) acts += '<button class="hx-btn danger" data-act="astDispose" data-id="' + tag + '">Dispose</button>';
    }
    drawer(esc(a.desc || a.type), a.tag, body, acts);
  }
  ACTIONS.astEditFrom = function (b) { astForm(asset(b.dataset.id)); };
  ACTIONS.astDispose = function (b) { var a = asset(b.dataset.id); confirmBox('Dispose ' + a.tag + '?', 'A disposed asset cannot be issued or selected for maintenance.', 'Dispose', function () { a.status = 'Disposed'; a.history.push({ date: iso(today()), text: 'Disposed' }); audit('Disposed ' + a.tag); save(); render(); astView(a.tag); }, true); };

  // ----- issue / return -----
  function trnList() {
    var list = DB.issues.slice().reverse();
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Issue and return</p><span class="hx-help">Movable assets are issued / returned; immovable assets are allocated / vacated</span></div><div class="hx-sec-b">' + (list.length ? '<table class="hx-table"><thead><tr><th>Transaction</th><th>Asset</th><th>Custodian(s)</th><th>Primary</th><th>Split</th><th>Condition</th><th>Acknowledged</th><th>State</th></tr></thead><tbody>' + list.map(function (i) { var a = asset(i.asset) || {}; return '<tr class="click" data-act="astView" data-id="' + i.asset + '"><td><b>' + i.id + '</b><div class="hx-help">' + esc(i.tx) + '</div></td><td>' + esc(i.asset + ' · ' + (a.desc || '')) + '</td><td>' + esc(i.custodians.map(function (c) { return ename(c.emp) + (c.to ? ' (left ' + fmt(c.to) + ')' : ''); }).join(', ')) + '</td><td>' + esc(ename(i.primary)) + '</td><td>' + esc(i.split) + '</td><td>' + esc(i.condition) + '</td><td>' + (i.ack ? chip(fmt(i.ackDate), 'c-green') : chip('Pending', 'c-amber')) + '</td><td>' + (i.active ? chip('Active', 'c-blue') : chip('Closed', 'c-gray')) + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No transactions yet.')) + '</div></section>';
  }
  ACTIONS.trnNew = function () { trnForm(''); };
  ACTIONS.trnNewFor = function (b) { trnForm(b.dataset.id); };
  function trnForm(tag) {
    var free = DB.assets.filter(function (a) { return ['In stock', 'Vacant'].indexOf(a.status) >= 0 || (a.shareable && a.status !== 'Under maintenance' && a.status !== 'Disposed'); }).map(function (a) { return [a.tag, a.tag + ' · ' + a.desc + ' (' + a.status + ')']; });
    var body = field('Asset', sel('asset', free, tag, 'Select', 'data-chg="trnAsset"'), true, 'Assets under maintenance or disposed cannot be issued') +
      field('Custodian(s)', '<div class="hx-list" style="max-height:200px;overflow:auto">' + DB.employees.map(function (e) { return '<label class="hx-check"><input type="checkbox" data-cust value="' + e.id + '" data-chg="trnCust"> ' + esc(e.name) + ' <span class="hx-help">' + esc(e.designation) + '</span></label>'; }).join('') + '</div>', true, 'Choose 2 or more for a shared asset') +
      '<div id="hx-share"></div>' +
      '<div class="hx-grid3">' + field('Assignment from', inp('from', iso(today()), 'date'), true) + field('Assignment to', inp('to', '', 'date')) + field('Condition at handover', sel('condition', DB.masters.assets.conditions, 'Good'), true) + '</div>' +
      field('Accessories', inp('accessories', '', 'text', 'placeholder="Charger, bag"')) + field('Photos', fileInp('photos', '')) +
      field('Employee acknowledgement', '<label class="hx-check"><input type="checkbox" name="ack"> The employee acknowledged receipt</label>', true);
    drawer('Issue / allocate asset', 'Asset Management', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="trnSave">Save</button>');
    AFTER_OV();
  }
  function AFTER_OV() { CHANGES.trnCust(); }
  CHANGES.trnAsset = function () { CHANGES.trnCust(); };
  CHANGES.trnCust = function () {
    if (!OV) return; var box = OV.querySelector('#hx-share'); if (!box) return;
    var ids = Array.prototype.map.call(OV.querySelectorAll('[data-cust]:checked'), function (x) { return x.value; });
    if (ids.length < 2) { box.innerHTML = ''; return; }
    var prevSplit = (OV.querySelector('[name="split"]') || {}).value || 'Equal';
    box.innerHTML = '<p class="hx-sub">Shared asset</p><div class="hx-grid2">' + field('Primary custodian', sel('primary', ids.map(function (i) { return [i, ename(i)]; }), ids[0]), true, 'Responsible for return / handover') + field('Split method', sel('split', ['Equal', 'Custom %', 'By days (pro-rata)'], prevSplit, null, 'data-chg="trnCust"'), true) + '</div>' +
      (prevSplit === 'Custom %' ? '<div class="hx-list">' + ids.map(function (i) { return '<div class="hx-li"><span>' + esc(ename(i)) + '</span><input class="hx-input" style="width:90px" type="number" data-pct="' + i + '" value="' + Math.floor(100 / ids.length) + '"></div>'; }).join('') + '</div><span class="hx-err" data-err="pct"></span>' : '<p class="hx-help">' + (prevSplit === 'Equal' ? 'Each gets ' + Math.floor(100 / ids.length) + '%; any remainder goes to the primary custodian.' : 'Costs are split by days each person shared the asset.') + '</p>');
  };
  ACTIONS.trnSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true;
    var ids = Array.prototype.map.call(OV.querySelectorAll('[data-cust]:checked'), function (x) { return x.value; });
    var a = asset(f.asset);
    if (!a) { setErr(OV, 'Asset', 'Required'); ok = false; }
    if (!ids.length) { setErr(OV, 'Custodian(s)', 'Choose at least one employee'); ok = false; }
    if (!f.from) { setErr(OV, 'Assignment from', 'Required'); ok = false; }
    if (!f.ack) { setErr(OV, 'Employee acknowledgement', 'Required'); ok = false; }
    if (a && a.status === 'Under maintenance') { setErr(OV, 'Asset', 'An asset under maintenance cannot be issued'); ok = false; }
    if (a && ids.length > 1 && !a.shareable) { setErr(OV, 'Custodian(s)', 'This asset is not shareable. Turn Shareable on in the asset first.'); ok = false; }
    var existing = a ? activeIssue(a.tag) : null; var already = existing ? existing.custodians.filter(function (c) { return !c.to; }).length : 0;
    if (a && a.capacity && ids.length + already > +a.capacity) { setErr(OV, 'Custodian(s)', 'Room capacity is ' + a.capacity + '; ' + already + ' already allocated'); ok = false; }
    var shares = {};
    if (ids.length > 1) {
      if (f.split === 'Custom %') { var tot = 0; ids.forEach(function (i) { var v = +OV.querySelector('[data-pct="' + i + '"]').value || 0; shares[i] = v; tot += v; }); if (tot !== 100) { setErr(OV, 'pct', 'Shares must total 100% (now ' + tot + '%)'); ok = false; } }
      else { var base = Math.floor(100 / ids.length), rem = 100 - base * ids.length; ids.forEach(function (i) { shares[i] = base + (i === (f.primary || ids[0]) ? rem : 0); }); }
    } else shares[ids[0]] = 100;
    if (!ok) return;
    var custs = ids.map(function (i) { return { emp: i, from: f.from, to: f.to || '', share: shares[i] }; });
    if (existing && a.shareable) { existing.custodians = existing.custodians.concat(custs); rebalance(existing); }
    else DB.issues.push({ id: nextA('TRN'), asset: a.tag, tx: 'Issue', custodians: custs, primary: f.primary || ids[0], split: ids.length > 1 ? f.split : 'Equal', condition: f.condition, accessories: f.accessories, photos: f.photos, ack: true, ackDate: iso(today()), active: true });
    a.status = a.category === 'Movable' ? 'Issued' : 'Occupied';
    a.history.push({ date: iso(today()), text: (a.category === 'Movable' ? 'Issued to ' : 'Allocated to ') + ids.map(ename).join(', ') });
    audit('Issued ' + a.tag); closeOverlay(); rerender(); toast(a.category === 'Movable' ? 'Asset issued' : 'Asset allocated');
  };
  function rebalance(i) { var act = i.custodians.filter(function (c) { return !c.to; }); if (i.split === 'Custom %') return; var base = Math.floor(100 / act.length), rem = 100 - base * act.length; act.forEach(function (c) { c.share = base + (c.emp === i.primary ? rem : 0); }); if (act.length === 1) { i.primary = act[0].emp; act[0].share = 100; } }
  ACTIONS.trnReturn = function (b) {
    var a = asset(b.dataset.id), i = activeIssue(a.tag); var act = i.custodians.filter(function (c) { return !c.to; });
    modal((a.category === 'Movable' ? 'Return ' : 'Vacate ') + a.tag, field('Who is ' + (a.category === 'Movable' ? 'returning' : 'leaving') + '?', '<div class="hx-list">' + act.map(function (c) { return '<label class="hx-check"><input type="checkbox" data-ret value="' + c.emp + '" checked> ' + esc(ename(c.emp)) + (i.primary === c.emp ? ' (primary)' : '') + '</label>'; }).join('') + '</div>', true) + field('Condition at return', sel('cond', DB.masters.assets.conditions, 'Good'), true) + (act.length > 2 ? field('New primary custodian (if the primary leaves)', sel('np', act.map(function (c) { return [c.emp, ename(c.emp)]; }), '', 'Keep current')) : ''), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Confirm</button>');
    UI.mok = function () {
      var ids = Array.prototype.map.call(MD.querySelectorAll('[data-ret]:checked'), function (x) { return x.value; }); if (!ids.length) { toast('Choose at least one person', true); return false; }
      var cond = MD.querySelector('[name="cond"]').value; var np = (MD.querySelector('[name="np"]') || {}).value;
      var remaining = act.filter(function (c) { return ids.indexOf(c.emp) < 0; });
      if (ids.indexOf(i.primary) >= 0 && remaining.length > 1 && !np) { toast('Choose a new primary custodian', true); return false; }
      i.custodians.forEach(function (c) { if (ids.indexOf(c.emp) >= 0 && !c.to) c.to = iso(today()); });
      if (!remaining.length) { i.active = false; a.status = a.category === 'Movable' ? 'In stock' : 'Vacant'; }
      else { if (ids.indexOf(i.primary) >= 0) i.primary = np || remaining[0].emp; rebalance(i); }
      a.condition = cond; a.history.push({ date: iso(today()), text: (a.category === 'Movable' ? 'Returned by ' : 'Vacated by ') + ids.map(ename).join(', ') + ' (' + cond + ')' });
      if (cond === 'Damaged') toast('Marked damaged. Raise a maintenance or audit if a recovery is needed.');
      audit('Return ' + a.tag); save(); render(); astView(a.tag);
    };
  };

  // ----- accommodation -----
  function roomList() {
    var rooms = DB.assets.filter(function (a) { return a.type === 'Unit / Room' || a.type === 'Building'; });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Accommodation</p><span class="hx-help">Rooms are immovable assets linked to several occupants</span></div><div class="hx-sec-b">' + (rooms.length ? '<table class="hx-table"><thead><tr><th>Unit</th><th>Building / address</th><th>Site</th><th>Capacity</th><th>Occupants</th><th>Free beds</th><th>Status</th></tr></thead><tbody>' + rooms.map(function (a) { var cu = custodiansOf(a.tag); var free = (+a.capacity || 0) - cu.length; return '<tr class="click" data-act="astView" data-id="' + a.tag + '"><td><b>' + esc(a.tag) + '</b><div class="hx-help">' + esc(a.desc) + '</div></td><td>' + esc(a.address) + '</td><td>' + esc(a.site) + '</td><td>' + esc(a.capacity || '-') + '</td><td>' + (cu.length ? esc(cu.map(function (c) { return ename(c.emp) + ' (from ' + fmt(c.from) + ')'; }).join(', ')) : '-') + '</td><td>' + chip(String(free), free > 0 ? 'c-green' : 'c-red') + '</td><td>' + esc(a.status) + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No rooms yet.')) + '<p class="hx-help">Building valuation stays in Property Management, not here.</p></div></section>';
  }

  // ----- maintenance -----
  function mntColor(s) { return { Requested: 'c-amber', Approved: 'c-blue', 'In progress': 'c-purple', Completed: 'c-green', Closed: 'c-gray', Rejected: 'c-red' }[s] || 'c-gray'; }
  function mntList() {
    var t = AS.mtab;
    var list = DB.maint.filter(function (m) { var a = asset(m.asset) || {}; if (t === 'Open') return ['Requested', 'Approved', 'In progress'].indexOf(m.status) >= 0; if (t === 'Scheduled') return m.type === 'Scheduled service' && m.status !== 'Closed'; return m.status === 'Completed' || m.status === 'Closed' || m.status === 'Rejected'; });
    var due = DB.assets.filter(function (a) { var d = serviceDue(a); return d !== null && a.unit === 'days' && d <= 30 && a.status !== 'Disposed'; });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Maintenance</p>' + tabs([['Open', 'Open requests'], ['Scheduled', 'Scheduled (due soon)'], ['Completed', 'Completed']], t, 'mtab') + '</div><div class="hx-sec-b">' +
      (t === 'Scheduled' && due.length ? '<div class="hx-list" style="margin-bottom:12px">' + due.map(function (a) { var d = serviceDue(a); return '<div class="hx-li"><span>' + esc(a.tag + ' · ' + a.desc) + '</span>' + chip(d < 0 ? 'Overdue ' + -d + ' days' : 'Due in ' + d + ' days', d <= 7 ? 'c-red' : 'c-amber') + '</div>'; }).join('') + '</div>' : '') +
      (list.length ? '<table class="hx-table"><thead><tr><th>Request</th><th>Asset</th><th>Request type</th><th>Reported by</th><th>Priority</th><th>Vendor</th><th>Status</th><th>Actual cost</th><th>Cost bearer</th><th>Next service</th></tr></thead><tbody>' + list.map(function (m) { var a = asset(m.asset) || {}; return '<tr class="click" data-act="mntView" data-id="' + m.id + '"><td><b>' + m.id + '</b>' + (m.auto ? '<div class="hx-help">Automatic</div>' : '') + '</td><td>' + esc(m.asset) + '<div class="hx-help">' + esc(a.category + ' · ' + a.type) + '</div></td><td>' + esc(m.type) + '</td><td>' + esc(m.by === 'System' ? 'System' : ename(m.by)) + '</td><td>' + chip(m.priority, m.priority === 'High' ? 'c-red' : m.priority === 'Medium' ? 'c-amber' : 'c-gray') + '</td><td>' + esc(m.vendor || '-') + '</td><td>' + chip(m.status, mntColor(m.status)) + '</td><td>' + money(m.act) + '</td><td>' + esc(m.bearer) + '</td><td>' + fmt(m.nextService) + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No requests here.')) + '</div></section>';
  }
  ACTIONS.mtab = function (b) { AS.mtab = b.dataset.v; render(); };
  ACTIONS.mntNew = function () { mntForm(null); };
  ACTIONS.mntNewFor = function (b) { mntForm(null, b.dataset.id); };
  function mntForm(m, tag) {
    var x = m || { asset: tag || '', type: '', by: '', date: iso(today()), problem: '', photos: '', priority: 'Medium', vendor: '', est: '', bearer: 'Company', recovery: '' };
    var list = DB.assets.filter(function (a) { return a.status !== 'Disposed'; }).map(function (a) { return [a.tag, a.tag + ' · ' + a.desc]; });
    var body = '<div class="hx-grid2">' + field('Asset / Unit', sel('asset', list, x.asset, 'Select', 'data-chg="mntAsset"'), true, 'Disposed assets cannot be selected') + field('Request type', sel('type', ['Breakdown repair', 'Scheduled service', 'Inspection', 'Damage repair', 'Replacement'], x.type, 'Select'), true) + '</div>' +
      '<div class="hx-grid3">' + field('Reported by', sel('by', empOpts(), x.by, 'Select'), true) + field('Reported date', inp('date', x.date, 'date'), true) + field('Priority', sel('priority', ['Low', 'Medium', 'High'], x.priority), true) + '</div>' +
      field('Problem description', ta('problem', x.problem), true) + field('Photos', fileInp('photos', x.photos), false, 'Required for damage cases') +
      '<div class="hx-grid2">' + field('Vendor', inp('vendor', x.vendor)) + field('Estimated cost (USD)', inp('est', x.est, 'number'), false, 'Approval is based on this') + '</div>' +
      '<div class="hx-grid2">' + field('Cost bearer', sel('bearer', ['Company', 'Employee', 'Shared employees'], x.bearer, null, 'data-chg="mntAsset"'), true) + field('Recovery method', sel('recovery', ['Payroll deduction', 'Final settlement', 'Cash'], x.recovery, 'Select'), false, 'Required when the employee bears the cost') + '</div><div id="hx-split"></div>';
    drawer('Maintenance request', 'Asset Management', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="mntSave">Submit request</button>');
    CHANGES.mntAsset();
  }
  CHANGES.mntAsset = function () {
    if (!OV) return; var box = OV.querySelector('#hx-split'); if (!box) return;
    var tag = OV.querySelector('[name="asset"]').value, bearer = OV.querySelector('[name="bearer"]').value, est = +OV.querySelector('[name="est"]').value || 0;
    var cu = custodiansOf(tag);
    if (bearer !== 'Shared employees') { box.innerHTML = ''; return; }
    if (cu.length < 2) { box.innerHTML = '<p class="hx-err">This asset is not shared by 2 or more employees today.</p>'; return; }
    box.innerHTML = '<p class="hx-sub">Split preview</p><div class="hx-list">' + cu.map(function (c) { return '<div class="hx-li"><span>' + esc(ename(c.emp)) + '</span><b>' + c.share + '% · ' + money(Math.round(est * c.share) / 100) + '</b></div>'; }).join('') + '</div>';
  };
  ACTIONS.mntSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true;
    [['asset', 'Asset / Unit'], ['type', 'Request type'], ['by', 'Reported by'], ['date', 'Reported date'], ['problem', 'Problem description']].forEach(function (p) { if (!String(f[p[0]] || '').trim()) { setErr(OV, p[1], 'Required'); ok = false; } });
    if (f.type === 'Damage repair' && !f.photos) { setErr(OV, 'Photos', 'Photos are required for damage cases'); ok = false; }
    if (f.bearer !== 'Company' && !f.recovery) { setErr(OV, 'Recovery method', 'Required'); ok = false; }
    if (f.bearer === 'Shared employees' && custodiansOf(f.asset).length < 2) { setErr(OV, 'Cost bearer', 'The asset is not shared today'); ok = false; }
    if (!ok) return;
    var a = asset(f.asset);
    var m = { id: nextA('MNT'), asset: f.asset, type: f.type, by: f.by, date: f.date, problem: f.problem, photos: f.photos, priority: f.priority, vendor: f.vendor, est: f.est, act: '', invoice: '', start: '', end: '', bearer: f.bearer, recovery: f.recovery, nextService: '', status: 'Requested', prevStatus: a.status, history: [{ date: iso(today()), text: 'Requested' }] };
    if (f.bearer === 'Shared employees') m.splitSnapshot = custodiansOf(f.asset).map(function (c) { return { emp: c.emp, share: c.share }; });
    DB.maint.push(m); audit('Maintenance ' + m.id); closeOverlay(); rerender(); toast('Request ' + m.id + ' submitted');
  };
  ACTIONS.mntView = function (b) { mntView(b.dataset.id); };
  function mntView(id) {
    var m = DB.maint.find(function (x) { return x.id === id; }); var a = asset(m.asset);
    var lim = DB.masters.assets.approvalLimit;
    var body = '<div class="hx-row">' + chip(m.status, mntColor(m.status)) + chip(m.priority + ' priority', 'c-navy') + '</div><div class="hx-kv"><div><span>Asset</span><b>' + esc(a.tag + ' · ' + a.desc) + '</b></div><div><span>Request type</span><b>' + esc(m.type) + '</b></div><div><span>Reported</span><b>' + esc(m.by === 'System' ? 'System' : ename(m.by)) + ' · ' + fmt(m.date) + '</b></div><div><span>Vendor</span><b>' + esc(m.vendor || '-') + '</b></div><div><span>Estimate</span><b>' + money(m.est) + '</b></div><div><span>Actual</span><b>' + money(m.act) + '</b></div><div><span>Cost bearer</span><b>' + esc(m.bearer) + '</b></div><div><span>Recovery</span><b>' + esc(m.recovery || '-') + '</b></div><div><span>Approver</span><b>' + (+m.est > lim ? 'Management' : 'Assets team') + '</b></div></div><p>' + esc(m.problem) + '</p>' +
      (m.splitSnapshot ? '<p class="hx-sub">Split (sharing on ' + fmt(m.date) + ')</p><div class="hx-list">' + m.splitSnapshot.map(function (s) { return '<div class="hx-li"><span>' + esc(ename(s.emp)) + '</span><b>' + s.share + '%' + (m.act ? ' · ' + money(Math.round(m.act * s.share) / 100) : '') + '</b></div>'; }).join('') + '</div>' : '') +
      (m.status === 'In progress' ? '<p class="hx-sub">Complete the work</p><div class="hx-grid3">' + field('Actual cost (USD)', inp('act', m.act, 'number'), true) + field('Invoice / receipt', fileInp('invoice', m.invoice), true) + field('Work end', inp('end', iso(today()), 'date')) + '</div>' + field('Next service date', inp('next', a.interval && a.unit === 'days' ? addDays(+a.interval) : '', 'date'), false, a.interval ? 'Suggested from the service interval' : '') : '') +
      '<p class="hx-sub">History</p><div class="hx-list">' + m.history.slice().reverse().map(function (h) { return '<div class="hx-li"><span>' + esc(h.text) + '</span><span class="hx-help">' + fmt(h.date) + '</span></div>'; }).join('') + '</div>';
    var acts = m.status === 'Requested' ? '<button class="hx-btn danger" data-act="mntStep" data-v="Rejected">Reject</button><button class="hx-btn pri" data-act="mntStep" data-v="Approved">Approve</button>' : m.status === 'Approved' ? '<button class="hx-btn pri" data-act="mntStep" data-v="In progress">Start work</button>' : m.status === 'In progress' ? '<button class="hx-btn pri" data-act="mntStep" data-v="Completed">Mark completed</button>' : m.status === 'Completed' ? '<button class="hx-btn pri" data-act="mntStep" data-v="Closed">Close</button>' : '';
    drawer(m.id + ' · ' + esc(m.type), 'Maintenance', body, acts);
    UI.mnt = m;
  }
  ACTIONS.mntStep = function (b) {
    var m = UI.mnt, to = b.dataset.v, a = asset(m.asset);
    if (to === 'Approved' && m.reapproval) { m.reapproval = false; }
    if (to === 'In progress') { m.prevStatus = a.status; a.status = 'Under maintenance'; m.start = iso(today()); a.history.push({ date: iso(today()), text: 'Under maintenance (' + m.id + ')' }); }
    if (to === 'Rejected') { a.status = m.prevStatus || a.status; }
    if (to === 'Completed') {
      var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV);
      if (!(+f.act > 0)) { setErr(OV, 'Actual cost (USD)', 'Required'); return; } if (!f.invoice) { setErr(OV, 'Invoice / receipt', 'Required'); return; }
      m.act = +f.act; m.invoice = f.invoice; m.end = f.end; m.nextService = f.next;
      var over = DB.masters.assets.overrunPct;
      if (+m.est > 0 && m.act > m.est * (1 + over / 100) && !m.reapproved) { m.status = 'Requested'; m.reapproval = true; m.reapproved = true; m.history.push({ date: iso(today()), text: 'Actual cost is more than ' + over + '% over the estimate – sent for re-approval' }); save(); render(); mntView(m.id); toast('Over the estimate by more than ' + over + '%. Sent for re-approval.', true); return; }
      a.status = m.prevStatus === 'Under maintenance' ? (a.category === 'Movable' ? 'In stock' : 'Vacant') : (m.prevStatus || a.status); if (custodiansOf(a.tag).length) a.status = a.category === 'Movable' ? 'Issued' : 'Occupied'; else if (a.status === 'Under maintenance') a.status = a.category === 'Movable' ? 'In stock' : 'Vacant';
      if (m.type === 'Scheduled service' || m.type === 'Inspection') a.lastService = m.end || iso(today());
      a.history.push({ date: iso(today()), text: 'Maintenance completed (' + money(m.act) + ')' });
    }
    if (to === 'Closed') {
      DB.expenses.push({ id: nextA('EXPA'), who: m.by === 'System' ? (custodiansOf(a.tag)[0] || {}).emp || 'EMP-0102' : m.by, linked: 'Asset · ' + a.tag + ' · ' + m.id, type: 'Asset maintenance', amount: +m.act, currency: 'USD', covered: m.bearer === 'Company' ? 'Company' : m.bearer === 'Employee' ? 'Employee' : 'Split', receipt: m.invoice, refund: 0, approval: 'Approved', date: iso(today()) });
      if (m.bearer !== 'Company') {
        var parts = m.bearer === 'Employee' ? [{ emp: m.by, share: 100 }] : (m.splitSnapshot || []);
        parts.forEach(function (p) { DB.recov.push({ id: nextA('REC'), who: p.emp, amount: Math.round(m.act * p.share) / 100, reason: 'Maintenance ' + m.id + ' (' + p.share + '%)', source: m.id, approvedBy: '', method: m.recovery || 'Payroll deduction', status: 'Pending' }); });
      }
    }
    m.status = to; m.history.push({ date: iso(today()), text: to });
    audit('Maintenance ' + m.id + ' → ' + to); save(); render(); mntView(m.id); toast('Request ' + to.toLowerCase());
  };

  // ----- audit -----
  function audList() {
    var list = DB.audits || [];
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Asset audit</p><span class="hx-help">At handover or exit</span></div><div class="hx-sec-b">' + (list.length ? '<table class="hx-table"><thead><tr><th>Audit</th><th>Employee</th><th>Assets checked</th><th>Missing / damaged</th><th>Proposed recovery</th><th>Approved recovery</th><th>Status</th></tr></thead><tbody>' + list.map(function (x) { var bad = x.items.filter(function (i) { return i.found !== 'OK'; }).length; return '<tr><td><b>' + x.id + '</b><div class="hx-help">' + fmt(x.date) + '</div></td><td>' + esc(ename(x.emp)) + '</td><td>' + x.items.length + '</td><td>' + bad + '</td><td>' + money(x.proposed) + '</td><td>' + (x.status === 'Approved' ? money(x.approved) : '-') + '</td><td>' + (x.status === 'Approved' ? chip('Approved', 'c-green') : '<button class="hx-btn sm pri" data-act="audApprove" data-id="' + x.id + '">Approve</button>') + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No audits yet.')) + '</div></section>';
  }
  ACTIONS.audNew = function () {
    var body = field('Employee / exit case', sel('emp', empOpts(), '', 'Select', 'data-chg="audEmp"'), true) + '<div id="hx-aud"></div>' + field('Evidence', fileInp('evidence', '')) + field('Proposed recovery (USD)', inp('proposed', '', 'number'), false, 'For shared assets the split rule applies (pending client confirmation)');
    drawer('Asset audit', 'Asset Management', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="audSave">Save audit</button>');
  };
  CHANGES.audEmp = function (t) {
    var items = DB.issues.filter(function (i) { return i.active && i.custodians.some(function (c) { return c.emp === t.value && !c.to; }); });
    OV.querySelector('#hx-aud').innerHTML = items.length ? '<p class="hx-sub">Assets issued to this employee</p><div class="hx-list">' + items.map(function (i) { var a = asset(i.asset); return '<div class="hx-li"><span>' + esc(a.tag + ' · ' + a.desc) + (i.custodians.length > 1 ? ' ' + chip('Shared', 'c-blue') : '') + '</span><select class="hx-select" style="width:auto" data-found="' + a.tag + '">' + opts(['OK', 'Missing', 'Damaged'], 'OK') + '</select></div>'; }).join('') + '</div>' : '<p class="hx-help">No assets are issued to this employee.</p>';
  };
  ACTIONS.audSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); if (!f.emp) { setErr(OV, 'Employee / exit case', 'Required'); return; }
    var items = Array.prototype.map.call(OV.querySelectorAll('[data-found]'), function (s) { return { tag: s.dataset.found, found: s.value }; });
    DB.audits = DB.audits || []; DB.audits.unshift({ id: 'AUD-' + String(DB.audits.length + 1).padStart(4, '0'), emp: f.emp, date: iso(today()), items: items, evidence: f.evidence, proposed: +f.proposed || 0, approved: 0, status: 'Pending' });
    items.forEach(function (i) { if (i.found !== 'OK') { var a = asset(i.tag); a.condition = i.found === 'Damaged' ? 'Damaged' : a.condition; a.history.push({ date: iso(today()), text: 'Audit: ' + i.found }); } });
    audit('Asset audit for ' + f.emp); closeOverlay(); rerender(); toast('Audit saved');
  };
  ACTIONS.audApprove = function (b) {
    var x = DB.audits.find(function (y) { return y.id === b.dataset.id; });
    modal('Approve recovery', field('Approved recovery (USD)', inp('amt', x.proposed, 'number'), true, 'Separate from Finance book value') + field('Recovery method', sel('m', ['Payroll deduction', 'Final settlement', 'Cash'], 'Final settlement'), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Approve</button>');
    UI.mok = function () { var amt = +MD.querySelector('[name="amt"]').value || 0; x.approved = amt; x.status = 'Approved'; if (amt > 0) DB.recov.push({ id: nextA('REC'), who: x.emp, amount: amt, reason: 'Asset audit ' + x.id, source: x.id, approvedBy: 'Abhinav Sir (Mgmt)', method: MD.querySelector('[name="m"]').value, status: 'Approved' }); audit('Approved audit ' + x.id); rerender(); toast('Recovery approved'); };
  };

  // =====================================================================
  // ADMIN EXPENSES
  // =====================================================================
  var EX = { tab: 'list', type: '', covered: '', status: '', company: '' };
  function allExpenses() {
    var rows = DB.expenses.map(function (e) { var em = emp(e.who); return Object.assign({ src: 'admin', whoName: em ? em.name : e.who, company: em ? em.company : '' }, e); });
    DB.cases.forEach(function (cs) { var c = caseCand(cs), v = caseVac(cs); cs.expenses.forEach(function (e) { rows.push({ src: 'case', caseId: cs.id, id: e.id, who: c.id, whoName: cname(c) + ' (candidate)', company: v.company || '', linked: 'Onboarding case · ' + cs.id, type: e.type, amount: e.amount, currency: e.currency, covered: e.paidBy, receipt: e.receipt, refund: e.refund || 0, approval: e.approval, date: cs.created }); }); });
    return rows;
  }
  function renderExpenses() {
    if (subFromHash()) setSub(''); EX.tab = 'list';
    return head('Admin Expenses', '<button class="hx-btn pri" data-act="expNew">+ New expense</button>') + '<div class="hx-body">' + expList() + '</div>';
  }
  ACTIONS.etab = function (b) { setSub(b.dataset.v === 'list' ? '' : b.dataset.v); render(); };
  function expList() {
    if (window.HXAST) return window.HXAST.expenses(allExpenses(), EX);
    var rows = allExpenses().filter(function (e) { return (!EX.type || e.type === EX.type) && (!EX.covered || e.covered === EX.covered) && (!EX.status || e.approval === EX.status) && (!EX.company || e.company === EX.company); });
    var tot = 0, net = 0, pend = 0; rows.forEach(function (e) { tot += +e.amount || 0; net += (+e.amount || 0) - (+e.refund || 0); if (e.approval === 'Pending') pend++; });
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Expenses</p><div class="hx-row">' + chip('Total ' + money(tot), 'c-navy') + chip('Net outstanding ' + money(net), 'c-amber') + chip(pend + ' pending approval', 'c-blue') + '</div></div><div class="hx-sec-b"><div class="hx-toolbar"><select class="hx-select" data-chg="exco">' + opts(M.companies, EX.company, 'All companies') + '</select><select class="hx-select" data-chg="extype">' + opts(['Visa', 'Ticket', 'Housing', 'Medical', 'Asset maintenance', 'Mobile', 'Other'], EX.type, 'All types') + '</select><select class="hx-select" data-chg="excov">' + opts(['Company', 'Employee', 'Split'], EX.covered, 'Paid by: any') + '</select><select class="hx-select" data-chg="exst">' + opts(['Pending', 'Approved', 'Rejected'], EX.status, 'All statuses') + '</select></div>' +
      (rows.length ? '<table class="hx-table"><thead><tr><th>Expense</th><th>Employee / candidate</th><th>Linked record</th><th>Type</th><th>Amount</th><th>Covered by</th><th>Refund / credit</th><th>Net outstanding</th><th>Approval</th><th></th></tr></thead><tbody>' + rows.map(function (e) { return '<tr><td><b>' + esc(e.id) + '</b><div class="hx-help">' + fmt(e.date) + '</div></td><td>' + esc(e.whoName) + '<div class="hx-help">' + esc(e.company) + '</div></td><td>' + (e.src === 'case' ? '<button class="hx-btn sm ghost" data-act="expCase" data-id="' + e.caseId + '">' + esc(e.linked) + '</button>' : esc(e.linked || '-')) + '</td><td>' + esc(e.type) + '</td><td>' + money(e.amount, e.currency) + '</td><td>' + esc(e.covered) + '</td><td>' + money(e.refund || 0, e.currency) + '</td><td>' + money((+e.amount || 0) - (+e.refund || 0), e.currency) + '</td><td>' + st(e.approval) + '</td><td>' + (e.approval === 'Pending' ? '<button class="hx-dots" data-act="expMenu" data-id="' + e.id + '" data-src="' + e.src + '" data-case="' + (e.caseId || '') + '" aria-label="Actions">&middot;&middot;&middot;</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No expenses match these filters.')) + '<p class="hx-help">Expenses from onboarding cases are the same records shown in the case Expenses tab.</p></div></section>';
  }
  CHANGES.exco = function (t) { EX.company = t.value; render(); };
  CHANGES.extype = function (t) { EX.type = t.value; render(); };
  CHANGES.excov = function (t) { EX.covered = t.value; render(); };
  CHANGES.exst = function (t) { EX.status = t.value; render(); };
  ACTIONS.expCase = function (b) { location.hash = '#/onboarding'; setTimeout(function () { caseView(b.dataset.id, 'expenses'); }, 60); };
  ACTIONS.expMenu = function (b, e) {
    e.stopPropagation(); var id = b.dataset.id, src = b.dataset.src;
    function rec() { if (src === 'case') { var cs = DB.cases.find(function (x) { return x.id === b.dataset.case; }); return cs.expenses.find(function (x) { return x.id === id; }); } return DB.expenses.find(function (x) { return x.id === id; }); }
    menu(b, [{ label: 'Approve', fn: function () { var r = rec(); r.approval = 'Approved'; if ((r.covered || r.paidBy) === 'Employee' && src === 'admin' && !DB.recov.some(function (x) { return x.source === r.id; })) DB.recov.push({ id: nextA('REC'), who: r.who, amount: (+r.amount || 0) - (+r.refund || 0), reason: r.type + ' borne by employee', source: r.id, approvedBy: '', method: 'Payroll deduction', status: 'Pending' }); audit('Approved expense ' + id); rerender(); toast('Expense approved'); } }, { label: 'Reject', danger: true, fn: function () { rec().approval = 'Rejected'; audit('Rejected expense ' + id); rerender(); toast('Expense rejected'); } }]);
  };
  ACTIONS.expNew = function () {
    var body = '<div class="hx-grid2">' + field('Employee / candidate', sel('who', empOpts().concat(DB.candidates.filter(function (c) { return c.status === 'Selected'; }).map(function (c) { return [c.id, cname(c) + ' (candidate)']; })), '', 'Select'), true) + field('Linked record', sel('linked', ['Leave', 'Return exception', 'Asset', 'Exit case'].concat(DB.cases.map(function (c) { return 'Onboarding case · ' + c.id; })), '', 'None')) + '</div>' +
      '<div class="hx-grid3">' + field('Expense type', sel('type', ['Visa', 'Ticket', 'Housing', 'Medical', 'Asset maintenance', 'Mobile', 'Other'], '', 'Select'), true) + field('Amount', inp('amount', '', 'number', 'data-inp="expNet"'), true) + field('Currency', sel('currency', ['USD', 'INR'], 'USD')) + '</div>' +
      '<div class="hx-grid3">' + field('Covered by', sel('covered', ['Company', 'Employee', 'Split'], 'Company'), true) + field('Refund / credit', inp('refund', '0', 'number', 'data-inp="expNet"')) + field('Net outstanding', '<input class="hx-input" id="hx-net" readonly value="0">') + '</div>' + field('Receipt / invoice', fileInp('receipt', ''), true);
    drawer('New expense', 'Admin Expenses', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="expSave">Save expense</button>');
  };
  INPUTS.expNet = function () { var a = +OV.querySelector('[name="amount"]').value || 0, r = +OV.querySelector('[name="refund"]').value || 0; OV.querySelector('#hx-net').value = (a - r).toLocaleString('en-US'); };
  ACTIONS.expSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); var ok = true;
    if (!f.who) { setErr(OV, 'Employee / candidate', 'Required'); ok = false; } if (!f.type) { setErr(OV, 'Expense type', 'Required'); ok = false; } if (!(+f.amount > 0)) { setErr(OV, 'Amount', 'Enter an amount'); ok = false; } if (!f.receipt) { setErr(OV, 'Receipt / invoice', 'Upload the receipt'); ok = false; } if (+f.refund > +f.amount) { setErr(OV, 'Refund / credit', 'Cannot exceed the amount'); ok = false; }
    if (!ok) return;
    var m = /Onboarding case · (ONB-\d+)/.exec(f.linked || '');
    if (m) { var cs = DB.cases.find(function (x) { return x.id === m[1]; }); cs.expenses.push({ id: next('EXP'), type: ['Visa', 'Ticket', 'Housing'].indexOf(f.type) >= 0 ? f.type : 'Other', amount: +f.amount, currency: f.currency, paidBy: f.covered === 'Employee' ? 'Employee' : 'Company', receipt: f.receipt, approval: 'Pending', refund: +f.refund || 0 }); }
    else DB.expenses.push({ id: nextA('EXPA'), who: f.who, linked: f.linked, type: f.type, amount: +f.amount, currency: f.currency, covered: f.covered, receipt: f.receipt, refund: +f.refund || 0, approval: 'Pending', date: iso(today()) });
    audit('New expense'); closeOverlay(); rerender(); toast('Expense saved');
  };
  function recList() {
    if (window.HXAST) return window.HXAST.recoveries();
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Recoveries</p><span class="hx-help">Approved amounts go to Payroll or the employee’s exit settlement</span></div><div class="hx-sec-b">' + (DB.recov.length ? '<table class="hx-table"><thead><tr><th>Recovery</th><th>Employee</th><th>Amount</th><th>Reason</th><th>Source</th><th>Method</th><th>Approved by</th><th>Status</th><th></th></tr></thead><tbody>' + DB.recov.slice().reverse().map(function (r) { return '<tr><td><b>' + r.id + '</b></td><td>' + esc(ename(r.who)) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.reason) + '</td><td>' + esc(r.source || '-') + '</td><td>' + esc(r.method) + '</td><td>' + esc(r.approvedBy || '-') + '</td><td>' + chip(r.status === 'Approved' ? (r.method === 'Payroll deduction' ? 'Approved → Payroll' : r.method === 'Final settlement' ? 'Approved → Exit settlement' : 'Approved → Cash') : r.status, r.status === 'Approved' ? 'c-green' : r.status === 'Rejected' ? 'c-red' : 'c-amber') + '</td><td>' + (r.status === 'Pending' ? '<div class="hx-row" style="flex-wrap:nowrap"><button class="hx-btn sm pri" data-act="recSet" data-id="' + r.id + '" data-v="Approved">Approve</button><button class="hx-btn sm danger" data-act="recSet" data-id="' + r.id + '" data-v="Rejected">Reject</button></div>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No recoveries yet.')) + '<p class="hx-help">No deduction happens without approval. Employee-borne costs are visible to the employee.</p></div></section>';
  }
  ACTIONS.recSet = function (b) { var r = DB.recov.find(function (x) { return x.id === b.dataset.id; }); r.status = b.dataset.v; if (r.status === 'Approved') r.approvedBy = 'Abhinav Sir (Mgmt)'; audit('Recovery ' + r.id + ' ' + r.status); rerender(); toast('Recovery ' + r.status.toLowerCase()); };
  ACTIONS.recNew = function () {
    modal('New recovery', field('Employee', sel('who', empOpts(), '', 'Select'), true) + field('Amount (USD)', inp('amt', '', 'number'), true) + field('Reason', inp('r', ''), true) + field('Recovery method', sel('m', ['Payroll deduction', 'Final settlement', 'Cash'], 'Payroll deduction'), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Send for approval</button>');
    UI.mok = function () { var f = formData(MD.querySelector('.hx-modal')); clearErr(MD); if (!f.who || !(+f.amt > 0) || !f.r.trim()) { toast('Fill employee, amount and reason', true); return false; } DB.recov.push({ id: nextA('REC'), who: f.who, amount: +f.amt, reason: f.r, source: '', approvedBy: '', method: f.m, status: 'Pending' }); rerender(); toast('Recovery sent for approval'); };
  };

  // =====================================================================
  // SETTINGS → HRMS MASTERS
  // =====================================================================
  var SET_TITLES = { 'hx-recruitment': 'Recruitment', 'hx-checklists': 'Onboarding Checklists', 'hx-alerts': 'Alerts and Reminders', 'hx-approvals': 'Approval Chains', 'hx-grades': 'Grades and Review Cycles', 'hx-leave': 'Leave Types and Codes', 'hx-payroll': 'Payroll Masters', 'hx-assets': 'Asset Masters', 'hx-masking': 'Field Masking', 'hx-audit': 'Audit Log' };
  function listEditor(key, items, label) { return field(label, '<div class="hx-list" data-list="' + key + '">' + items.map(function (v) { return '<div class="hx-li"><input class="hx-input" data-item value="' + esc(v) + '"><button class="hx-btn sm ghost" data-act="liDel">Remove</button></div>'; }).join('') + '</div><div><button class="hx-btn sm" data-act="liAdd" data-k="' + key + '">+ Add</button></div>'); }
  ACTIONS.liAdd = function (b) { var box = ROOT.querySelector('[data-list="' + b.dataset.k + '"]'); box.insertAdjacentHTML('beforeend', '<div class="hx-li"><input class="hx-input" data-item value=""><button class="hx-btn sm ghost" data-act="liDel">Remove</button></div>'); box.lastElementChild.querySelector('input').focus(); };
  ACTIONS.liDel = function (b) { b.closest('.hx-li').remove(); };
  function readList(key) { var out = []; ROOT.querySelectorAll('[data-list="' + key + '"] [data-item]').forEach(function (i) { if (i.value.trim()) out.push(i.value.trim()); }); return out; }
  function renderSettings() {
    var id = CTX.sub || 'hx-recruitment'; var m = DB.masters; var body = '';
    if (id === 'hx-orgchart' && window.HXORG) return window.HXORG.html();
    var saveBtn = '<div class="hx-row" style="justify-content:flex-end"><button class="hx-btn pri" data-act="setSave" data-id="' + id + '">Save</button></div>';
    if (id === 'hx-recruitment') { var r = m.recruitment; body = '<div class="hx-grid2">' + listEditor('rounds', r.rounds, 'Interview rounds') + listEditor('sources', r.sources, 'Candidate sources') + '</div><div class="hx-grid3">' + field('Candidate re-apply gap (months)', inp('reapplyMonths', r.reapplyMonths, 'number'), true, 'Default 6 months') + field('Vacancy reminder days', inp('reminderDays', r.reminderDays), false, 'Comma separated') + field('Reminder recipients', sel('reminderTo', ['Owner + HR', 'Owner', 'HR'], r.reminderTo)) + '</div><div class="hx-grid3">' + field('Allowed attachment types', inp('attachTypes', r.attachTypes)) + field('Max attachment size (MB)', inp('attachSizeMb', r.attachSizeMb, 'number')) + field('Status labels', inp('statusLabels', r.statusLabels, 'text', 'readonly'), false, 'Fixed by the candidate status flow') + '</div>' + field('Tracker import mapping', fileInp('mapping', r.mapping || ''), false, 'Excel column mapping for the existing recruitment tracker') + saveBtn; }
    else if (id === 'hx-checklists') { body = m.checklists.map(function (c, i) { return '<div style="border:1px solid #e8ecf6;border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:10px"><div class="hx-grid2">' + field('Country', inp('c' + i + 'country', c.country)) + field('Role', inp('c' + i + 'role', c.role)) + '</div><div class="hx-grid2">' + listEditor('tasks' + i, c.tasks, 'Tasks') + listEditor('docs' + i, c.docs, 'Required documents') + '</div></div>'; }).join('') + '<div class="hx-row" style="justify-content:space-between"><button class="hx-btn" data-act="chkAdd">+ Add template</button><button class="hx-btn pri" data-act="setSave" data-id="' + id + '">Save</button></div>'; }
    else if (id === 'hx-alerts') { var a = m.alerts; body = '<div class="hx-grid2">' + field('Departure reminders (days before)', inp('travelBefore', a.travelBefore)) + field('Arrival reminders (days before)', inp('arrivalBefore', a.arrivalBefore)) + '</div>' + field('Same-day check', '<label class="hx-check"><input type="checkbox" name="sameDay"' + (a.sameDay ? ' checked' : '') + '> Check travel on the day</label>') + '<div class="hx-grid2">' + field('Home-leave reminders (days before)', inp('homeLeave', a.homeLeave)) + field('Document expiry windows (days)', inp('expiry', a.expiry)) + '</div>' + field('Reminder recipients', inp('recipients', a.recipients)) + saveBtn; }
    else if (id === 'hx-approvals') { body = '<table class="hx-table"><thead><tr><th>Request type</th><th>Approval chain</th><th>Approval limits</th></tr></thead><tbody>' + m.approvals.map(function (x, i) { return '<tr><td><b>' + esc(x.type) + '</b></td><td><input class="hx-input" name="chain' + i + '" value="' + esc(x.chain) + '"></td><td><input class="hx-input" name="limit' + i + '" value="' + esc(x.limit) + '"></td></tr>'; }).join('') + '</tbody></table>' + saveBtn; }
    else if (id === 'hx-grades') { var g = m.grades; body = '<div class="hx-grid2">' + listEditor('grades', g.grades, 'Job grades') + listEditor('designations', g.designations, 'Designations') + '</div><p class="hx-sub">Performance review cycle</p><div class="hx-grid2">' + field('Cycle / period', inp('cycle', g.cycle)) + field('Rating scale', inp('scale', g.scale), false, 'Pending client confirmation') + field('Weighting', inp('weighting', g.weighting), false, 'Pending client confirmation') + field('Reviewers', inp('reviewers', g.reviewers)) + '</div><p class="hx-help">Grade-based defaults are added once the client shares the rules.</p>' + saveBtn; }
    else if (id === 'hx-leave') { var l = m.leave; body = '<div class="sl-rp-top"><p class="hx-sub">Leave types</p><button type="button" class="sl-add" data-act="ltAdd" aria-label="Add leave type" title="Add leave type"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><table class="hx-table"><thead><tr><th>Leave type</th><th>Paid / unpaid</th></tr></thead><tbody>' + l.types.map(function (t, i) { return '<tr><td><input class="hx-input" name="lt' + i + '" value="' + esc(t[0]) + '"></td><td>' + sel('lp' + i, ['Paid', 'Unpaid'], t[1]) + '</td></tr>'; }).join('') + '</tbody></table><div class="hx-grid3">' + field('Attendance codes', inp('codes', l.codes)) + field('Weekly off', inp('weeklyOff', l.weeklyOff)) + field('Contract entitlement rule', inp('entitlement', l.entitlement)) + '</div><p class="hx-help">Holidays stay in the existing Holidays section of each employment category.</p>' + saveBtn; }
    else if (id === 'hx-payroll') { var p = m.payroll; body = field('Earning heads', inp('earnings', p.earnings)) + field('Deduction heads', inp('deductions', p.deductions)) + '<div class="hx-grid3">' + field('Exchange rate', inp('rate', p.rate)) + field('Payment cycle', sel('cycle', ['Quarterly (monthly calculation)', 'Monthly'], p.cycle)) + field('Tally mapping', inp('tally', p.tally)) + '</div>' + saveBtn; }
    else if (id === 'hx-assets') { var s = m.assets; body = '<div class="hx-grid2">' + listEditor('movable', s.types.Movable, 'Movable asset types') + listEditor('immovable', s.types.Immovable, 'Immovable asset types') + '</div>' + listEditor('conditions', s.conditions, 'Conditions') + '<div class="hx-grid3">' + field('Maintenance approval limit (USD)', inp('approvalLimit', s.approvalLimit, 'number'), false, 'Above this, Management approves') + field('Re-approval when actual exceeds estimate by (%)', inp('overrunPct', s.overrunPct, 'number')) + field('Suggest replace when maintenance exceeds (% of cost)', inp('replacePct', s.replacePct, 'number')) + '</div><div class="hx-grid2">' + field('Depreciation source', inp('depreciation', s.depreciation)) + field('Shared damage rule', inp('sharedDamage', s.sharedDamage)) + '</div>' + saveBtn; }
    else if (id === 'hx-masking') { body = '<table class="hx-table"><thead><tr><th>Field</th><th>Masked in general views</th><th>Visible in full to</th></tr></thead><tbody>' + m.masking.map(function (x, i) { return '<tr><td><b>' + esc(x[0]) + '</b></td><td><input type="checkbox" name="mk' + i + '"' + (x[1] ? ' checked' : '') + '></td><td><input class="hx-input" name="mv' + i + '" value="' + esc(x[2]) + '"></td></tr>'; }).join('') + '</tbody></table><p class="hx-help">Roles and permissions themselves stay in the existing Roles & Permissions section.</p>' + saveBtn; }
    else { body = DB.audit.length ? '<table class="hx-table"><thead><tr><th>When</th><th>Who</th><th>What changed</th></tr></thead><tbody>' + DB.audit.slice(0, 200).map(function (a) { return '<tr><td>' + esc(a.at.slice(0, 16).replace('T', ' ')) + '</td><td>' + esc(a.by) + '</td><td>' + esc(a.what) + '</td></tr>'; }).join('') + '</tbody></table>' : empty('No changes recorded yet.'); }
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">' + esc(SET_TITLES[id] || 'HRMS Masters') + '</p>' + chip('HRMS Masters', 'c-navy') + '</div><div class="hx-sec-b" style="display:flex;flex-direction:column;gap:14px">' + body + '</div></section>';
  }
  ACTIONS.chkAdd = function () { DB.masters.checklists.push({ id: 'CHK-' + (DB.masters.checklists.length + 1), country: 'Liberia', role: 'New role', tasks: ['Collect passport copy'], docs: ['Passport'] }); rerender(); };
  ACTIONS.ltAdd = function () { DB.masters.leave.types.push(['New leave type', 'Paid']); rerender(); };
  ACTIONS.setSave = function (b) {
    var id = b.dataset.id, m = DB.masters, f = formData(ROOT);
    if (id === 'hx-recruitment') { if (!(+f.reapplyMonths >= 0)) { toast('Enter the re-apply gap in months', true); return; } Object.assign(m.recruitment, { rounds: readList('rounds'), sources: readList('sources'), reapplyMonths: +f.reapplyMonths, reminderDays: f.reminderDays, reminderTo: f.reminderTo, attachTypes: f.attachTypes, attachSizeMb: +f.attachSizeMb, mapping: f.mapping }); }
    if (id === 'hx-checklists') m.checklists.forEach(function (c, i) { c.country = f['c' + i + 'country']; c.role = f['c' + i + 'role']; c.tasks = readList('tasks' + i); c.docs = readList('docs' + i); });
    if (id === 'hx-alerts') Object.assign(m.alerts, { travelBefore: f.travelBefore, arrivalBefore: f.arrivalBefore, sameDay: !!f.sameDay, homeLeave: f.homeLeave, expiry: f.expiry, recipients: f.recipients });
    if (id === 'hx-approvals') m.approvals.forEach(function (x, i) { x.chain = f['chain' + i]; x.limit = f['limit' + i]; });
    if (id === 'hx-grades') Object.assign(m.grades, { grades: readList('grades'), designations: readList('designations'), cycle: f.cycle, scale: f.scale, weighting: f.weighting, reviewers: f.reviewers });
    if (id === 'hx-leave') { m.leave.types = m.leave.types.map(function (t, i) { return [f['lt' + i], f['lp' + i]]; }).filter(function (t) { return t[0]; }); Object.assign(m.leave, { codes: f.codes, weeklyOff: f.weeklyOff, entitlement: f.entitlement }); }
    if (id === 'hx-payroll') Object.assign(m.payroll, { earnings: f.earnings, deductions: f.deductions, rate: f.rate, cycle: f.cycle, tally: f.tally });
    if (id === 'hx-assets') Object.assign(m.assets, { types: { Movable: readList('movable'), Immovable: readList('immovable') }, conditions: readList('conditions'), approvalLimit: +f.approvalLimit, overrunPct: +f.overrunPct, replacePct: +f.replacePct, depreciation: f.depreciation, sharedDamage: f.sharedDamage });
    if (id === 'hx-masking') m.masking.forEach(function (x, i) { x[1] = !!f['mk' + i]; x[2] = f['mv' + i]; });
    applyMasters(); audit('Settings saved: ' + (SET_TITLES[id] || id)); rerender(); toast('Settings saved');
  };


  (function(){ var old = document.getElementById('hx-nav'); if (old) old.remove(); })();

  // ---------- put the new routes inside the existing bottom dock ----------
  var DOCK_ITEMS = [
    ['recruitment', 'Recruitment', 'M15 19c0-2.8-2.7-5-6-5s-6 2.2-6 5M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM19 8v6M16 11h6', 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 19.5c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5Z', '', 'M19 8v6M16 11h6'],
    ['onboarding', 'Onboarding', 'M5.5 4.3h13a1.2 1.2 0 0 1 1.2 1.2v13a1.2 1.2 0 0 1-1.2 1.2h-13a1.2 1.2 0 0 1-1.2-1.2v-13a1.2 1.2 0 0 1 1.2-1.2ZM7.8 8.3h.4v7.9h-.4zM11.8 8.3h.4v2.7h-.4zM15.8 8.3h.4v5.9h-.4z', 'M5.2 3.9h13.6a1.3 1.3 0 0 1 1.3 1.3v13.6a1.3 1.3 0 0 1-1.3 1.3H5.2a1.3 1.3 0 0 1-1.3-1.3V5.2a1.3 1.3 0 0 1 1.3-1.3Z', 'M7.7 8.1h.6v7.9h-.6zM11.7 8.1h.6v2.9h-.6zM15.7 8.1h.6v5.9h-.6z', ''],
    ['assets', 'Asset Management', 'M3 7l9-4 9 4-9 4-9-4ZM3 7v10l9 4 9-4V7M12 11v10', 'M3 7l9-4 9 4v10l-9 4-9-4Z', 'M3 7l9 4 9-4M12 11v10', ''],
    ['admin-expenses', 'Admin Expenses', 'M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6M9 16h3', 'M6 3h12v18l-3-2-3 2-3-2-3 2Z', 'M9 8h6M9 12h6M9 16h3', '']
  ];
  function labelOf(b) { return ((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '') + ' ' + (b.textContent || '')).toLowerCase(); }
  var TIP = null;
  function hideTip() { if (TIP) { TIP.remove(); TIP = null; } }
  function showTip(b, text) { hideTip(); TIP = document.createElement('div'); TIP.className = 'hx-tip'; TIP.textContent = text; document.body.appendChild(TIP); var r = b.getBoundingClientRect(), w = TIP.offsetWidth; TIP.style.left = Math.max(8, r.left + r.width / 2 - w / 2) + 'px'; TIP.style.top = (r.top - TIP.offsetHeight - 10) + 'px'; }
  function syncDock() {
    try {
      var root = document.querySelector('[aria-label="Primary navigation"]'); if (!root) return;
      var cur = location.hash.replace(/^#\/?/, '').split('/')[0];
      if (!root.querySelector('[data-hx-item]')) {
        var btns = Array.prototype.slice.call(root.querySelectorAll('button'));
        if (btns.length < 2) return;
        var settings = btns.find(function (b) { return labelOf(b).indexOf('setting') >= 0; }) || btns[btns.length - 1];
        var container = settings.parentElement; while (container && container !== root.parentElement && !container.contains(btns[0])) container = container.parentElement; if (!container) return;
        var item = settings; while (item.parentElement !== container) item = item.parentElement;
        var dashBtn = btns.find(function (b) { return labelOf(b).indexOf('dashboard') >= 0; }) || btns[0];
        var dashItem = dashBtn; while (dashItem.parentElement !== container) dashItem = dashItem.parentElement;
        var before = dashItem.nextElementSibling || item;
        var tplBtn = btns.find(function (b) { return labelOf(b).indexOf('payroll') >= 0 && cur !== 'payroll'; }) || btns.find(function (b) { return labelOf(b).indexOf('employee') >= 0; }) || btns[1];
        var tpl = tplBtn; while (tpl.parentElement !== container) tpl = tpl.parentElement;
        DOCK_ITEMS.forEach(function (d) {
          var el = tpl.cloneNode(true); el.setAttribute('data-hx-item', d[0]); el.removeAttribute('id');
          el.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
          var b = el.tagName === 'BUTTON' ? el : el.querySelector('button');
          b.setAttribute('aria-label', d[1]); b.removeAttribute('title'); b.removeAttribute('aria-current'); b.removeAttribute('aria-pressed'); b.removeAttribute('aria-selected'); b.removeAttribute('data-state');
          var svg = b.querySelector('svg'); var ns = 'http://www.w3.org/2000/svg';
          function mk(cls) { var v = document.createElementNS(ns, 'svg'); v.setAttribute('width', '24'); v.setAttribute('height', '24'); v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('fill', 'none'); v.setAttribute('stroke-linecap', 'round'); v.setAttribute('stroke-linejoin', 'round'); v.setAttribute('class', cls); v.setAttribute('data-hx-svg', '1'); return v; }
          function pth(v, dd, cls) { if (!dd) return; var q = document.createElementNS(ns, 'path'); q.setAttribute('d', dd); q.setAttribute('class', cls); v.appendChild(q); }
          var mine = document.createElement('span'); mine.className = 'hx-ico'; mine.setAttribute('data-hx-svg', '1');
          var o = mk('hx-ico-o'); pth(o, d[2], 'hx-line'); var fl = mk('hx-ico-f'); pth(fl, d[3], 'hx-fillp'); pth(fl, d[4], 'hx-cut'); pth(fl, d[5], 'hx-line');
          mine.appendChild(o); mine.appendChild(fl);
          if (svg) svg.replaceWith(mine); else b.appendChild(mine);
          Array.prototype.forEach.call(b.childNodes, function (n) { if (n.nodeType === 3) n.textContent = ''; });
          el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); hideTip(); location.hash = '#/' + d[0]; }, true);
          el.addEventListener('mouseenter', function () { showTip(b, d[1]); }); el.addEventListener('mouseleave', hideTip);
          container.insertBefore(el, before);
        });
      }
      root.querySelectorAll('[data-hx-item] svg:not([data-hx-svg])').forEach(function (x) { x.remove(); }); root.querySelectorAll('[data-hx-item]').forEach(function (el) { if (!el.querySelector('.hx-ico')) el.remove(); });
      root.querySelectorAll('[data-hx-item]').forEach(function (el) { var b = el.tagName === 'BUTTON' ? el : el.querySelector('button'); b.classList.toggle('hx-on', el.getAttribute('data-hx-item') === cur); });
    } catch (e) { console.error('[HRMSX dock]', e); }
  }
  window.addEventListener('hashchange', function () { setTimeout(syncDock, 50); });
  setInterval(syncDock, 700);
  window.__HXK = { khOut: khOut, lbl: lbl, relabel: relabel, payField: payField, curField: curField, candDelete: candDelete, doSelect: doSelect, selectFlow: selectFlow, menu: menu, closeModal: closeModal, gate: gate, doMove: doMove, roomOpts: roomOpts, CHANGES: CHANGES, M: M, vac: vac, cand: cand, filled: filled, linkedCount: linkedCount, countdown: countdown, st: st, inp: inp, sel: sel, opts: opts, fileInp: fileInp, formData: formData, clearErr: clearErr, enhance: enhance, refreshVacancy: refreshVacancy, audit: audit, next: next, confirmBox: confirmBox, get OV() { return OV; }, get MD() { return MD; }, get ROOT() { return ROOT; }, get ROUTE() { return ROUTE; }, get CTX() { return CTX; }, get DRAG() { return DRAG; }, get DB() { return DB; }, get UI() { return UI; }, get AFTER() { return AFTER; }, STAGES: STAGES, IC: IC, STAGE_PROPS: STAGE_PROPS, ACTIONS: ACTIONS, INPUTS: INPUTS, subFromHash: subFromHash, bindDrag: bindDrag, kcol: kcol, closeOverlay: closeOverlay, render: render, caseCand: caseCand, caseVac: caseVac, statusTag: statusTag, esc: esc, norm: norm, cname: cname, initials: initials, fmt: fmt, daysUntil: daysUntil, money: money, cfgFields: cfgFields, spShow: spShow, caseTabBody: caseTabBody, drawer: drawer, curCase: curCase, iso: iso, today: today, save: save, toast: toast, moveCase: moveCase, modal: modal, field: field, ta: ta, setErr: setErr, set: function (n, f) { if (n === 'renderOnboarding') renderOnboarding = f; else if (n === 'caseView') caseView = f; } };
  // ---------- public API ----------
  load();
  window.HRMSX = {
    mount: function (el, route, ctx) {
      if (ROOT && ROOT !== el) { ROOT.removeEventListener('click', onClick); ROOT.removeEventListener('change', onChange); ROOT.removeEventListener('input', onInput); }
      ROOT = el; ROUTE = route; CTX = ctx || {};
      el.removeEventListener('click', onClick); el.removeEventListener('change', onChange); el.removeEventListener('input', onInput);
      el.addEventListener('click', onClick); el.addEventListener('change', onChange); el.addEventListener('input', onInput);
      render();
    },
    unmount: function (el) { if (ROOT === el) { if (!(window.HXHOP && window.HXHOP())) { closeAll(); closeModal(); } closeMenu(); ROOT = null; } },
    reset: function () { DB = seed(); ensure(); save(); render(); }
  };
  window.addEventListener('hashchange', function () { if (OV && OV.classList.contains('hx-cp')) closeOverlay(); if (ROOT) render(); });
})();
