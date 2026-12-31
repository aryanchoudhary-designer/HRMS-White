/* The people of the add-on pages (assets, expenses, reviews, calendar, contact book) are the employees of the app itself.
   people(): on every start the employee list is read from the app and kept in step with DB.employees (id = Employee ID, pid = person).
   seed(): once, the old sample people are swapped for real employees and sample records are added, so no page starts empty. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) return; var DB = K.DB;
  function day(n) { var d = K.today(); d.setDate(d.getDate() + n); return K.iso(d); }
  function num(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function pick(l, h) { return l[h % l.length]; }
  function nid(p, pre) { DB.seq[p] = (DB.seq[p] || 0) + 1; return (pre || p) + '-' + String(DB.seq[p]).padStart(4, '0'); }
  function toEmp(p) {
    var sub = p.sub || p.position || ''; return { id: p.code, pid: p.id, name: [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' '), company: p.company, site: p.site && p.site !== 'Default' ? p.site : '', dept: p.department || '', designation: sub, sub: sub, status: 'Active', phone: p.phone ? '+' + String(p.phone).replace(/^\+/, '') : '', email: p.email || '', doj: p.since };
  }
  function people(l) {
    var by = {}, ch = false, cos = {}; DB.employees.forEach(function (e) { by[e.id] = e; }); l.forEach(function (p) { cos[p.company] = 1; });
    l.forEach(function (p) { if (!p.code) return; var n = toEmp(p), e = by[n.id]; if (!e) { DB.employees.push(n); by[n.id] = n; ch = true; } else { n.status = 'Active'; Object.keys(n).forEach(function (k) { if (n[k] && e[k] !== n[k]) { e[k] = n[k]; ch = true; } }); } by[n.id]._in = 1; });
    DB.employees.forEach(function (e) { if (e.pid && !e._in && cos[e.company] && e.status !== 'Exited') { e.status = 'Exited'; ch = true; } delete e._in; }); return ch;
  }

  var OLD = [['EMP-0101', 'Administration'], ['EMP-0102', 'Maintenance'], ['EMP-0103', 'Operations'], ['EMP-0104', 'Administration'], ['EMP-0105', 'Transport'], ['EMP-0106', 'Administration'], ['EMP-0107', 'Operations'], ['EMP-0108', 'Administration'], ['EMP-0109', 'Maintenance'], ['EMP-0110', 'Transport'], ['EMP-0111', 'Administration'], ['EMP-0112', 'Maintenance']];
  /* people who shared an asset stay in one company */
  var GROUP = [['EMP-0105', 'EMP-0110'], ['EMP-0104', 'EMP-0112', 'EMP-0108']];
  function swap(R) {
    if (!DB.employees.some(function (e) { return e.id === 'EMP-0101'; })) return {}; var used = {}, map = {}, nm = {}, co = {}, cos = R.map(function (e) { return e.company; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    OLD.forEach(function (o, i) {
      var g = GROUP.findIndex(function (x) { return x.indexOf(o[0]) >= 0; }), want = g >= 0 ? co[g] || (co[g] = cos[g % cos.length]) : cos[i % cos.length], ok = function (c, s) { return R.find(function (e) { return !used[e.id] && (!c || e.company === c) && (!s || e.sub === s) && e.doj < '2026-01-01'; }); }, e = ok(want, o[1]) || ok(want) || ok('', o[1]) || ok();
      if (!e) return; used[e.id] = 1; map[o[0]] = e; var was = DB.employees.find(function (x) { return x.id === o[0]; }); if (was) nm[was.name] = e.name;
    });
    DB.employees = DB.employees.filter(function (e) { return !map[e.id]; });
    ['issues', 'maint', 'expenses', 'recov', 'compliance', 'reviews', 'lifecycle', 'leaves', 'homeDue', 'cal', 'audits', 'fac'].forEach(function (k) {
      if (!DB[k]) return; var s = JSON.stringify(DB[k]).replace(/EMP-01(0[1-9]|1[0-2])(?!\d)/g, function (x) { return map[x] ? map[x].id : x; }); if (k === 'compliance' || k === 'reviews') Object.keys(nm).forEach(function (n) { s = s.split('"' + n).join('"' + nm[n]); }); DB[k] = JSON.parse(s);
    });
    (DB.compliance || []).forEach(function (d) { var e = R.find(function (x) { return x.id === d.emp; }); if (e) d.company = e.company; });
    DB.issues.forEach(function (i) { var a = DB.assets.find(function (x) { return x.tag === i.asset; }), e = R.find(function (x) { return x.id === i.primary; }); if (a && e && i.active) { a.company = e.company; a.site = a.location = e.site || 'Head office'; } });
    return map;
  }

  var KIT = { Administration: [['Laptop', 'Lenovo ThinkPad E14', 850], ['Laptop', 'HP ProBook 440', 780], ['Phone', 'Samsung Galaxy A15', 190]], Transport: [['Phone', 'Nokia G22', 150], ['Tools', 'Driver tool kit', 120], ['Equipment', 'GPS tracker', 95]], Maintenance: [['Tools', 'Bosch drill set', 210], ['Tools', 'Electrician tool kit', 160], ['Equipment', 'Digital multimeter', 85]], Operations: [['Equipment', 'Two-way radio', 130], ['Equipment', 'Safety kit: helmet, boots, vest', 75], ['Tools', 'Hand tool set', 90]], Stores: [['Equipment', 'Barcode scanner', 160], ['Phone', 'Nokia G22', 150], ['Equipment', 'Hand pallet truck', 320]], Housekeeping: [['Equipment', 'Floor cleaning machine', 280], ['Equipment', 'Vacuum cleaner', 140], ['Equipment', 'Cleaning trolley', 90]] };
  var EXP = [['Medical', 'Clinic visit', 40], ['Mobile', 'Mobile recharge', 15], ['Transport', 'Local travel to site', 25], ['Food & refreshments', 'Meals on site duty', 18], ['Accommodation', 'Room for site visit', 60], ['Travel', 'Travel to Buchanan', 45]];
  function assets(R) {
    var has = {}; DB.issues.forEach(function (i) { if (i.active) i.custodians.forEach(function (c) { if (!c.to) has[c.emp] = 1; }); });
    R.forEach(function (e) {
      if (has[e.id]) return; var h = num(e.id), k = pick(KIT[e.sub] || KIT.Operations, h), got = [day(-30 - h % 300), e.doj || ''].sort().pop(), buy = day(-420 - h % 200), site = e.site || 'Head office', tag = nid('AST'), id = nid('TRN');
      DB.assets.push({ tag: tag, category: 'Movable', type: k[0], desc: k[1], serial: 'SN-' + String(100000 + h % 899999), reg: '', address: '', capacity: '', date: buy, cost: k[2], company: e.company, site: site, location: site, condition: h % 9 ? 'Good' : 'Fair', status: 'Issued', shareable: false, interval: '', unit: 'days', lastService: '', history: [{ date: buy, text: 'Asset registered' }, { date: got, text: 'Issued to ' + e.name }] });
      DB.issues.push({ id: id, asset: tag, tx: 'Issue', custodians: [{ emp: e.id, from: got, to: '', share: 100 }], primary: e.id, split: 'Equal', condition: 'Good', accessories: '', ack: true, ackDate: got, active: true });
    });
  }
  function expenses(R) {
    var has = {}; DB.expenses.forEach(function (x) { has[x.who] = 1; });
    R.forEach(function (e) {
      if (has[e.id]) return; var h = num(e.id + 'x'), k = pick(EXP, h), amt = k[2] + h % 20, cov = pick(['Company', 'Company', 'Split', 'Employee'], h >>> 3), id = nid('EXPA', 'EXP'), at = day(-4 - h % 80); if (e.doj && at < e.doj) at = day(-1);
      DB.expenses.push({ id: id, forT: 'Employee', who: e.id, company: e.company, name: k[1], type: k[0], amount: amt, currency: 'USD', pay: 'Cash', covered: cov, receipt: 'Receipt.pdf', refund: 0, rcType: '', rcWho: '', rcOn: '', approval: h % 11 ? 'Approved' : 'Pending', date: at, note: '' });
      if (cov !== 'Company') DB.recov.push({ id: nid('REC'), who: e.id, amount: cov === 'Split' ? Math.round(amt / 2) : amt, reason: 'Employee share of ' + k[1].charAt(0).toLowerCase() + k[1].slice(1), source: id, approvedBy: h % 11 ? 'Abhinav Sir (Mgmt)' : '', method: 'Payroll deduction', status: h % 11 ? 'Approved' : 'Pending' });
    });
    var cs = R.map(function (e) { return e.company; }).filter(function (x, i, a) { return a.indexOf(x) === i; }); function put(o, n) { DB.expenses.push(Object.assign({ id: nid('EXPA', 'EXP'), who: '', company: cs[n % cs.length], currency: 'USD', pay: 'Card', covered: 'Company', receipt: 'Receipt.pdf', refund: 0, rcType: '', rcWho: '', rcOn: '', approval: 'Approved', date: day(-3 - n * 6), note: '' }, o)); }
    if (!DB.expenses.some(function (x) { return x.forT === 'External'; })) [['Vikas Mehta', 'Client', 'Mehta Steel Traders', 'Hospitality', 'Lunch with client', 95], ['Dr. Anita Rao', 'Visitor', 'SafeWork Audits', 'Accommodation', 'Hotel for safety audit', 240], ['Samuel Tokpa', 'Business associate', 'Monrovia Auto Works', 'Transport', 'Pickup from airport', 45]].forEach(function (x, n) { put({ forT: 'External', whoName: x[0], type: x[3], name: x[4], amount: x[5], person: { name: x[0], type: x[1], org: x[2], phone: '', purpose: x[4] } }, n); });
    if (!DB.expenses.some(function (x) { return x.forT === 'Management'; })) [['Rakesh Sethi', 'Director', 'Flight ticket', 'Monrovia to Accra', 620, 'Business'], ['Sunita Sethi', 'CEO', 'Hotel', 'Hotel during plant visit', 380, 'Business'], ['Rakesh Sethi', 'Director', 'Phone & internet', 'Phone bill', 70, 'Personal']].forEach(function (x, n) { put({ forT: 'Management', whoName: x[0], type: x[2], name: x[3], amount: x[4], covered: x[5] === 'Personal' ? x[1] : 'Company', approvedBy: x[0], person: { name: x[0], type: x[1], use: x[5], purpose: x[3], by: 'Company' } }, n); });
  }
  /* a few assets in stock for every company, given back earlier by its employees, so there is something to assign */
  function stock() {
    DB.demoStock = 1; var R = DB.employees.filter(function (e) { return e.pid && e.status === 'Active' && e.doj < '2026-01-01'; }), by = {}; R.forEach(function (e) { (by[e.company] = by[e.company] || []).push(e); });
    Object.keys(by).forEach(function (c) {
      [['Laptop', 'Dell Latitude 3440', 720], ['Phone', 'Samsung Galaxy A25', 230], ['Equipment', 'Two-way radio', 130], ['Tools', 'Hand tool set', 90]].forEach(function (k, n) {
        var e = by[c][n * 3 % by[c].length], h = num(c + n), tag = nid('AST'), site = e.site || 'Head office', from = day(-260 - n * 10), to = day(-40 - n * 6), buy = day(-500 - n * 9);
        DB.assets.push({ tag: tag, category: 'Movable', type: k[0], desc: k[1], serial: 'SN-' + String(100000 + h % 899999), reg: '', address: '', capacity: '', date: buy, cost: k[2], company: c, site: site, location: site, condition: 'Good', status: 'In stock', shareable: false, interval: '', unit: 'days', lastService: '', history: [{ date: buy, text: 'Asset registered' }, { date: from, text: 'Issued to ' + e.name }, { date: to, text: 'Returned by ' + e.name + ' (Good)' }] });
        DB.issues.push({ id: nid('TRN'), asset: tag, tx: 'Issue', custodians: [{ emp: e.id, from: from, to: to, share: 100, retCond: 'Good' }], primary: e.id, split: 'Equal', condition: 'Good', accessories: '', ack: true, ackDate: from, active: false });
      });
    });
  }
  function audits(R) {
    DB.audits = DB.audits || []; if (DB.audits.length) return; var by = {}; R.forEach(function (e) { by[e.id] = e; });
    DB.issues.filter(function (i) { return i.active && by[i.primary]; }).filter(function (x, n) { return n % 37 === 5; }).slice(0, 10).forEach(function (i, n) {
      var a = DB.assets.find(function (x) { return x.tag === i.asset; }), bad = n % 4 === 1, at = day(-3 - n * 5), id = nid('AUD'), nm = by[i.primary].name, no = a.condition === 'Good' ? 'Fair' : 'Damaged', st = bad ? 'Discrepancy' : 'Verified', by2 = 'Sanya Patel (HR)';
      DB.audits.push({ id: id, applied: false, v: 2, tag: a.tag, company: a.company, date: at, type: 'Routine', by: by2, found: 'Yes', locM: 'same', aloc: '', custM: 'same', acust: '', cond: bad ? no : a.condition, change: bad ? 'More wear than on the record' : '', what: '', lastSeen: '', details: bad ? 'Needs a service soon' : '', notes: '', photos: '', remarks: '', proposed: 0, rows: [{ k: 'Physically available', rec: 'Yes', got: 'Yes', ok: true }, { k: 'Location', rec: a.location, got: a.location, ok: true }, { k: 'Assigned employee', rec: nm, got: nm, ok: true }, { k: 'Condition', rec: a.condition, got: bad ? no : a.condition, ok: !bad }], diffs: bad ? ['Condition'] : [], status: st, history: [{ date: at, text: 'Audit completed: ' + st + (bad ? ' (Condition)' : '') + ' by ' + by2 }] });
      a.history.push({ date: at, text: 'Audit ' + id + ': ' + st });
    });
  }
  function reviews(R, l) {
    var PF = window.HXPERFX; if (!PF) return; var bas = {}, U = (K.M && K.M.users) || ['Sanya Patel (HR)'], ST = PF.all(); l.forEach(function (p) { bas[p.id] = p; });
    R.forEach(function (e) {
      var p = bas[e.pid]; if (!p) return; var was = ST[e.pid]; if (was && (was.reviews.length || was.hikes.length)) return; var r = PF.rec(e.pid), h = num(e.id + 'r'), b = +p.basic || 0, old = e.doj < '2026-01-01', mark = PF.crit.map(function (c, i) { return 3 + ((h >>> (i * 2)) % 3); }), sc = Math.round(mark.reduce(function (a, x) { return a + x; }, 0) / mark.length * 100) / 100;
      r.orient = { start: e.doj, manager: (window.HXMORE ? window.HXMORE.get(e.pid).rm1n : '') || '', venue: e.site || 'Head office', rows: ((DB.masters || {}).orientation || PF.plan || []).map(function (x, i) { return { day: x[0], what: x[1], time: x[2] || pick(['09:00', '10:30', '12:00', '14:00'], i), by: i % 2 ? 'Reporting manager' : 'Sanya Patel (HR)' }; }) }; if (!r.orient.rows.length) delete r.orient.rows;
      r.reviews.push({ id: 'REV-001', type: old ? 'Annual' : 'Probation', reviewer: pick(U, h), from: old ? '2025-04-01' > e.doj ? '2025-04-01' : e.doj : e.doj, to: old ? '2026-03-31' : [K.iso(new Date(new Date(e.doj).getTime() + 90 * 864e5)), day(-1)].sort()[0], goals: 'Meet the monthly targets of the department', r: mark, score: sc, good: 'Reliable and works well with the team', improve: 'Keep daily records up to date', next: 'Train one new team member', rec: sc >= 3.5 ? 'Increment' : 'Continue', date: old ? '2026-03-25' : day(-1), hike: null });
      if (b) { r.now = b; r.ccy = p.currency || 'USD'; r.base = b; if (old) { var from = Math.round(b / (1 + pick([5, 6, 8, 10], h) / 100)), pct = Math.round((b - from) / from * 1000) / 10; r.base = from; r.hikes.push({ date: '2026-03-28', eff: '2026-04-01', from: from, to: b, pct: pct, amt: b - from, type: 'pct', reason: 'Annual increment', review: 'REV-001', by: pick(U, h), paid: true, wait: false }); r.reviews[0].hike = { pct: pct, amt: b - from }; } }
    });
    PF.keep();
  }
  function board() {
    var src = DB.cases.find(function (c) { return c.id === 'ONB-0007' && c.stage === 'Arrived' && !c.exception; }), sc = src && DB.candidates.find(function (c) { return c.id === src.cand; }); if (!sc) return;
    function add(first, last, stage, exc) {
      var c = JSON.parse(JSON.stringify(sc)), cs = JSON.parse(JSON.stringify(src)); c.id = nid('CAN'); c.first = first; c.last = last; c.cv = first + '_' + last + '_CV.pdf'; c.phone = '+231 77 ' + (200000 + num(first) % 700000); c.email = (first + '.' + last).toLowerCase() + '@mail.com'; c.empId = exc ? '' : nid('EMP'); DB.candidates.push(c);
      cs.id = nid('ONB'); cs.cand = c.id; cs.stage = stage; cs.created = day(-45); cs.stSeen = stage; cs.stages = null; delete cs.stages; (cs.expenses || []).forEach(function (x) { x.id = nid('EXP'); }); (cs.docs || []).forEach(function (d) { if (/Weah/.test(d.file)) d.file = d.file.replace(/\w*Weah/, 'Itinerary_' + last); });
      if (exc) { cs.exception = exc; cs.excLog = [{ date: day(-6), text: 'Marked ' + exc + ' from ' + stage }]; cs.history.push({ date: day(-6), text: 'Exception: ' + exc }); } else { cs.target = day(-10); cs.contract.start = day(-9); cs.arrival.at = day(-12); cs.arrival.joinDate = day(-9); cs.history.push({ date: day(-9), text: 'Joined' }); }
      DB.cases.push(cs);
    }
    if (!DB.cases.some(function (c) { return c.stage === 'Joined'; })) add('Alphonso', 'Gaye', 'Joined'); if (!DB.cases.some(function (c) { return c.exception; })) add('Marcus', 'Tarpeh', 'Visa in process', 'Cancelled');
  }
  function calendar(R) {
    var D = DB.cal; if (!D || !D.items || !R.length) return; var m = K.iso(K.today()).slice(0, 8), h = R.find(function (e) { return e.sub === 'Administration'; }) || R[0], who = function (n) { return R[n * 31 % R.length].id; };
    [['meeting', 'Department heads meeting', '02', '10:00', '11:00'], ['reminder', 'Submit overtime sheets', '04', '16:00'], ['task', 'Renew vehicle insurance', '07', '09:30'], ['meeting', 'Safety training', '09', '14:00', '15:30'], ['reminder', 'Contract renewal check', '11', '11:00'], ['meeting', 'Payroll review', '15', '15:00', '16:00'], ['task', 'Medical camp planning', '18', '10:00'], ['reminder', 'Collect leave plans', '22', '12:00']].forEach(function (x, n) {
      D.seq = (D.seq || 0) + 1; var o = { id: 'EV-' + String(D.seq).padStart(4, '0'), kind: x[0], title: x[1], date: m + x[2], time: x[3], who: who(n + 1), members: [h.id], repeat: 'Never', until: '' };
      if (x[0] === 'meeting') Object.assign(o, { endTime: x[4], with: 'Employee', mode: 'In person', tz: 'Africa/Monrovia', agenda: '', link: '', loc: 'Monrovia office, board room', early: ['15 Minutes Before'] }); else if (x[0] === 'reminder') Object.assign(o, { type: 'Employee', snooze: 'No', snoozeInt: '' }); else Object.assign(o, { type: 'Employee', noteTitle: 'Follow-up', desc: '', due: m + String(+x[2] + 3).padStart(2, '0'), dueTime: '17:00', startRem: [], dueRem: [], files: [], done: m + x[2] < day(-5) });
      D.items.push(o);
    });
  }
  function seed(l) {
    var R = DB.employees.filter(function (e) { return e.pid && e.status === 'Active'; }); if (R.length < 12) return false;
    DB.demoV = 1; DB.demoPid = K.iso(K.today()); swap(R); assets(R); expenses(R); audits(R); reviews(R, l); board(); if (window.HXCX && window.HXCALDATA) window.HXCALDATA(); calendar(R); return true;
  }
  var N = 0;
  function go() {
    var api = window.HRMS_API; if (!api || !api.get || !api.companyId || !api.companyId()) { if (N++ < 600) setTimeout(go, 1000); return; }
    api.get('payroll/overview').then(function (x) {
      DB = K.DB; var l = (x && x.people) || [], ch = people(l); if (DB.demoV !== 1 && l.length) ch = seed(l) || ch; if (DB.demoV === 1 && !DB.demoStock) { stock(); ch = true; } if (ch) { K.save(); if (!K.OV && !K.MD) K.render(); }
    }).catch(function (e) { console.warn('[People] the employee list could not be read', e); if (N++ < 20) setTimeout(go, 15000); });
  }
  go();
})();
