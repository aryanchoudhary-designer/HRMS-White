/* Recruitment: hiring dashboard, vacancy form and vacancy details. Uses the add-on core through window.__HXK. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K || !K.vac) { console.error('[Recruitment] core not loaded'); return; }
  var esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, fmt = K.fmt, A = K.ACTIONS, C = K.CHANGES;
  var ADD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var BIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>';
  function live(v) { return !v.deleted; }

  /* ---------- companies, sites, departments and positions from the app's own Settings ---------- */
  var KEY = 'hx-org-v1', ORG; try { ORG = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} ORG = ORG || { companies: [], lists: {} };
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(ORG)); } catch (e) {} }
  function api() { return window.HRMS_API; }
  function norm(l) { return (l || []).map(function (x) { return { id: x.id || x.companyId, name: String(x.name || x.companyName || '').trim() }; }).filter(function (x) { return x.id && x.name; }); }
  async function pages(path, key) {
    var out = [], cur = '';
    for (var i = 0; i < 20; i++) { var r = await api().get(path + (path.indexOf('?') < 0 ? '?' : '&') + 'limit=25' + (cur ? '&cursor=' + encodeURIComponent(cur) : '')); out = out.concat(norm(r && r[key])); cur = r && r.hasMore && r.nextCursor; if (!cur) break; }
    return out;
  }
  async function companies() { ORG.companies = norm(await api().companies()); keep(); return ORG.companies; }
  /* The API answers for the company open in the top bar. Lists seen earlier for other companies are reused. */
  async function list(company, key, path, name) {
    if (company === api().companyId()) { ORG.lists[key] = await pages(path, name); keep(); }
    return ORG.lists[key] || null;
  }
  function byName(l, n) { return (l || []).find(function (x) { return x.name === n; }); }

  /* ---------- one company choice for every list of the add-on ---------- */
  var CO = window.HXCO = { v: '',
    list: function () { var D = K.DB, l = K.M.companies.concat(ORG.companies.map(function (c) { return c.name; }), D.vacancies.map(function (v) { return v.deleted ? '' : v.company; }), (D.assets || []).map(function (a) { return a.company; }), (D.employees || []).map(function (e) { return e.company; })); if (!ORG.companies.length && !CO.asked && api() && api().companies) { CO.asked = 1; companies().catch(function () {}); } return l.filter(function (x, i) { return x && l.indexOf(x) === i; }).sort(); },
    sel: function () { return '<select class="hx-select" data-chg="hxco" aria-label="Company">' + K.opts(CO.list(), CO.v, 'All companies') + '</select>'; },
    ok: function (n) { return !CO.v || n === CO.v; },
    cand: function (c) { return !CO.v || coOf(c) === CO.v; } };
  function coOf(c) { return ((K.vac((c || {}).vacancy) || {}).company) || (c || {}).company || ''; }
  C.hxco = function (t) { CO.v = t.value; K.render(); };

  /* ---------- vacancy form ---------- */
  var F = null;
  function remRow(r) { return '<div class="sl-rp-r" data-rem-row><div class="sl-rp-h"><span class="sl-rp-t">Reminder</span><button type="button" class="sl-bin" data-act="recRemDel" aria-label="Delete reminder">' + BIN + '</button></div><div class="sl-rp-g">' + field('Days before last date', inp('remDays', r.days, 'number', 'min="0"'), true) + field('Notify', sel('remTo', ['Owner + HR', 'Owner', 'HR'], r.to), true) + '</div></div>'; }
  function form(v, prefill, onSaved) {
    var x = v || Object.assign({ name: '', desc: '', openings: 1, company: '', site: '', dept: '', position: '', grade: '', owner: 'Sanya Patel (HR)', lastDate: '', targetJoin: '', reminders: [{ days: 7, to: 'Owner + HR' }, { days: 3, to: 'Owner + HR' }, { days: 1, to: 'Owner + HR' }], attachments: [] }, prefill || {});
    function one(n) { return x[n] ? [x[n]] : []; }
    var today = K.iso(K.today());
    var body = field('Vacancy name', inp('name', x.name), true) +
      '<div class="hx-grid2">' + field('Hiring company', sel('company', one('company'), x.company, 'Select', 'data-chg="recCompany"'), true) + field('Site / Plant', sel('site', one('site'), x.site, 'Select', 'data-chg="recSite"'), true) + '</div>' +
      '<div class="hx-grid2">' + field('Department', sel('dept', one('dept'), x.dept, 'Select', 'data-chg="recDept"'), true) + field('Position / Designation', sel('position', one('position'), x.position, 'Select'), true) + '</div>' +
      '<p class="hx-help" id="rec-org" role="status" hidden></p>' +
      field('Description', K.ta('desc', x.desc), true) +
      '<div class="hx-grid2">' + field('No. of openings', inp('openings', x.openings, 'number', 'min="1"'), true) + field('Grade', sel('grade', K.M.grades, x.grade, 'None')) + '</div>' +
      field('Vacancy owner', sel('owner', K.M.users, x.owner, 'Select'), true) +
      '<div class="hx-grid2">' + field('Last date (closing date)', inp('lastDate', x.lastDate, 'date', v ? '' : 'min="' + today + '"'), true) + field('Target joining date', inp('targetJoin', x.targetJoin, 'date', 'min="' + today + '"')) + '</div>' +
      field('Attachments', K.fileInp('attach', (x.attachments || []).join(', '))) +
      '<div class="sl-rp-top"><p class="hx-sub">Reminders</p><button type="button" class="sl-add" data-act="recRemAdd" aria-label="Add reminder">' + ADD + '</button></div><div class="sl-rp" id="rec-rem">' + (x.reminders || []).map(remRow).join('') + '</div>';
    K.drawer(v ? 'Edit ' + esc(x.name) : 'New vacancy', '', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="vacSave">' + (v ? 'Save changes' : 'Create vacancy') + '</button>');
    F = { v: v, x: x, saved: onSaved, ov: K.OV, comp: [], seq: 0 };
    start(F);
  }
  function el(n) { return F.ov.querySelector('[name="' + n + '"]'); }
  function msg(t) { var m = F.ov.querySelector('#rec-org'); if (m) { m.textContent = t || ''; m.hidden = !t; } }
  function fill(n, names, val) { var s = el(n); if (!s) return; if (val && names.indexOf(val) < 0) names = [val].concat(names); s.innerHTML = K.opts(names, val, s.options[0] && s.options[0].value === '' ? s.options[0].textContent : 'Select'); K.enhance(F.ov); }
  function names(l) { return (l || []).map(function (x) { return x.name; }); }
  function alive(f, n) { return F === f && f.seq === n && document.contains(f.ov); }
  async function start(f) {
    var x = f.x;
    if (!api()) { fill('company', K.M.companies, x.company); fill('site', K.M.sites[x.company] || [], x.site); fill('dept', K.M.departments, x.dept); return; }
    msg('Loading companies…');
    try { f.comp = await companies(); } catch (e) { f.comp = ORG.companies; }
    if (F !== f || !document.contains(f.ov)) return;
    var cur = f.comp.find(function (c) { return c.id === api().companyId(); });
    var val = el('company').value || (!f.v && !x.company && cur ? cur.name : '');
    fill('company', names(f.comp), val); msg(f.comp.length ? '' : 'Could not load companies. Close the form and try again.');
    if (val) await sites(val, x.site, x.dept, x.position);
  }
  async function sites(company, site, dept, pos) {
    var f = F, n = ++f.seq, c = byName(f.comp, company); f.cid = c && c.id;
    fill('site', [], site || ''); fill('dept', [], dept || ''); fill('position', [], pos || ''); if (!c) return;
    msg('Loading sites…');
    try {
      f.sites = await list(c.id, 's:' + c.id, 'org/branches', 'branches'); if (!alive(f, n)) return;
      if (!f.sites) { msg('To load the sites of ' + company + ', open Employees once and pick this company there. The sites then show here.'); return; }
      msg(f.sites.length ? '' : 'No site is added for ' + company + ' in Settings.');
      if (!site && f.sites.length === 1) site = f.sites[0].name;
      fill('site', names(f.sites), site || ''); if (site) await depts(site, dept, pos);
    } catch (e) { if (alive(f, n)) msg('Could not load sites. ' + ((e && e.message) || '')); }
  }
  async function depts(site, dept, pos) {
    var f = F, n = ++f.seq, s = byName(f.sites, site); f.sid = s && s.id;
    fill('dept', [], dept || ''); fill('position', [], pos || ''); if (!s) return;
    msg('Loading departments…');
    try {
      f.depts = await list(f.cid, 'd:' + s.id, 'org/departments?branchId=' + encodeURIComponent(s.id), 'departments'); if (!alive(f, n)) return;
      msg(f.depts && f.depts.length ? '' : 'No department is added for ' + site + ' in Settings.');
      fill('dept', names(f.depts), dept || ''); if (dept) await positions(dept, pos);
    } catch (e) { if (alive(f, n)) msg('Could not load departments. ' + ((e && e.message) || '')); }
  }
  async function positions(dept, pos) {
    var f = F, n = ++f.seq, d = byName(f.depts, dept); fill('position', [], pos || ''); if (!d) return;
    msg('Loading positions…');
    try {
      var l = await list(f.cid, 'p:' + d.id, 'org/positions?branchId=' + encodeURIComponent(f.sid) + '&departmentId=' + encodeURIComponent(d.id), 'positions'); if (!alive(f, n)) return;
      msg(l && l.length ? '' : 'No position is added for ' + dept + ' in Settings.'); fill('position', names(l), pos || '');
    } catch (e) { if (alive(f, n)) msg('Could not load positions. ' + ((e && e.message) || '')); }
  }
  C.recCompany = function (t) { if (api()) sites(t.value); else fill('site', K.M.sites[t.value] || [], ''); };
  C.recSite = function (t) { if (api()) depts(t.value); };
  C.recDept = function (t) { if (api()) positions(t.value); };
  A.recRemAdd = function () { F.ov.querySelector('#rec-rem').insertAdjacentHTML('beforeend', remRow({ days: 1, to: 'Owner + HR' })); };
  A.recRemDel = function (b) { b.closest('.sl-rp-r').remove(); };
  A.vacSave = function () {
    var ov = K.OV, v = F.v, f = K.formData(ov.querySelector('.hx-drawer-b')), ok = true; K.clearErr(ov);
    function bad(l, m) { K.setErr(ov, l, m); ok = false; }
    [['name', 'Vacancy name'], ['company', 'Hiring company'], ['site', 'Site / Plant'], ['dept', 'Department'], ['position', 'Position / Designation'], ['desc', 'Description'], ['owner', 'Vacancy owner'], ['lastDate', 'Last date (closing date)']].forEach(function (p) { if (!String(f[p[0]] || '').trim()) bad(p[1], 'Required'); });
    var op = parseInt(f.openings, 10); if (!(op >= 1)) bad('No. of openings', 'Enter at least 1');
    if (v && op < K.filled(v)) bad('No. of openings', K.filled(v) + ' candidates are already selected');
    if (f.lastDate && K.daysUntil(f.lastDate) < 0 && (!v || f.lastDate !== v.lastDate)) bad('Last date (closing date)', 'The last date cannot be in the past');
    if (f.targetJoin && f.lastDate && f.targetJoin <= f.lastDate) bad('Target joining date', 'Must be after the last date');
    if (!ok) { var e = Array.prototype.find.call(ov.querySelectorAll('.hx-err'), function (x) { return x.textContent; }); if (e) e.parentNode.scrollIntoView({ block: 'center' }); return; }
    var rem = Array.prototype.map.call(ov.querySelectorAll('[data-rem-row]'), function (r) { return { days: +r.querySelector('[name="remDays"]').value || 0, to: r.querySelector('[name="remTo"]').value }; });
    var saved = F.saved;
    function apply() {
      var t = v || { id: K.next('VAC'), status: 'Open', custom: [], created: K.iso(K.today()) };
      Object.assign(t, { name: f.name.trim(), desc: f.desc, openings: op, company: f.company, site: f.site, dept: f.dept, position: f.position, grade: f.grade, owner: f.owner, lastDate: f.lastDate, targetJoin: f.targetJoin, reminders: rem, attachments: f.attach ? f.attach.split(', ') : [] });
      if (!v) K.DB.vacancies.unshift(t);
      if (t.status === 'Expired' && K.daysUntil(t.lastDate) >= 0) t.status = 'Open';
      K.refreshVacancy(t); K.audit((v ? 'Edited ' : 'Created ') + t.id); K.closeOverlay(); K.save(); K.render(); K.toast(v ? 'Vacancy saved' : 'Vacancy created');
      if (saved) saved(t);
    }
    var n = v ? K.linkedCount(v) : 0;
    if (n && (f.company !== v.company || f.site !== v.site || f.dept !== v.dept)) K.confirmBox('Change company, site or department?', 'Data of ' + n + ' linked candidates will also change.', 'Save anyway', apply); else apply();
  };

  /* ---------- vacancy details: one main card and one side card ---------- */
  function canLink(v) { return ['Open', 'Filled', 'Expired'].indexOf(v.status) >= 0; }
  function view(id) {
    var v = K.vac(id); K.refreshVacancy(v);
    var D = K.DB, cands = D.candidates.filter(function (c) { return c.vacancy === v.id; }), ids = cands.map(function (c) { return c.id; }), ints = D.interviews.filter(function (i) { return ids.indexOf(i.cand) >= 0; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; }), left = Math.max(0, v.openings - K.filled(v));
    function n(f) { return cands.filter(f).length; } function met(c) { return ints.some(function (i) { return i.cand === c.id && i.status === 'Completed'; }); } function has(c, l) { return l.indexOf(c.status) >= 0; }
    var pipe = [['Applied', function () { return true; }], ['Shortlisted', function (c) { return has(c, ['Shortlisted', 'On hold', 'Selected', 'Backed off']) || met(c); }], ['Interviewed', function (c) { return c.status === 'Selected' || met(c); }], ['Selected', function (c) { return c.status === 'Selected'; }], ['Joined', function (c) { return D.cases.some(function (x) { return x.cand === c.id && x.stage === 'Joined' && !x.exception; }); }]].map(function (x) { var l = cands.filter(x[1]); return [x[0], l.length, l]; });
    function t(l, b) { return '<div><span>' + l + '</span><b>' + esc(b || '-') + '</b></div>'; }
    function btn(a, l) { return '<button type="button" class="hx-btn" data-act="' + a + '" data-id="' + v.id + '">' + l + '</button>'; }
    function none(h, p) { return '<div class="rec-emp"><b>' + h + '</b><span>' + p + '</span></div>'; }
    var alert = v.status === 'Expired' ? '<div class="hx-li" style="background:#FEE2E2;border-color:#fecaca"><div><b>The last date has passed and openings are not filled.</b><div class="hx-help">Extend the last date or close the vacancy.</div></div><div class="hx-row">' + '<button class="hx-btn sm" data-act="vacExtend" data-id="' + v.id + '">Extend last date</button><button class="hx-btn sm" data-act="vacCloseNow" data-id="' + v.id + '">Close vacancy</button></div></div>' : '';
    var rem = (v.reminders || []).map(function (r) { var p = String(v.lastDate).split('-'); return { d: K.iso(new Date(+p[0], p[1] - 1, +p[2] - r.days)), t: r.days + (+r.days === 1 ? ' day' : ' days') + ' before the last date', s: 'To ' + r.to }; }).concat((v.custom || []).map(function (r, i) { return { d: r.date, t: r.note, s: 'Added by you', i: i }; })).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var made = false, act = (D.audit || []).filter(function (a) { return new RegExp(v.id + '(?!\\d)').test(a.what) && !/^Selected/.test(a.what); }).map(function (a) { var c = /^Created/.test(a.what); made = made || c; return { d: K.iso(new Date(a.at)), at: new Date(a.at), t: c ? 'Vacancy created' : /^Edited/.test(a.what) ? 'Details edited' : /^Linked/.test(a.what) ? 'Candidate linked' : a.what.replace(' ' + v.id, ''), by: a.by }; }).concat(made || !v.created ? [] : [{ d: v.created, t: 'Vacancy created', by: v.owner }], cands.reduce(function (o, c) { return o.concat((c.history || []).filter(function (h) { return /added|→/.test(h.text); }).map(function (h) { return { d: h.date, t: /added/.test(h.text) ? 'Candidate added' : 'Candidate ' + h.text.replace(/^Status .*→ /, '').replace(/[. (].*$/, '').toLowerCase(), sub: K.cname(c), by: K.cname(c) }; })); }, []));
    act = act.map(function (a, n) { a.n = n; return a; }).sort(function (a, b) { return a.d !== b.d ? (a.d < b.d ? 1 : -1) : a.at && b.at ? b.at - a.at : a.n - b.n; }).slice(0, 40);
    function clock(d) { return d ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''; }
    if (VT.id !== v.id) VT = { id: v.id, t: 'details' };
    var docs = (v.attachments || []).map(function (a, i) { return { f: a, k: 'Vacancy file', w: v.name, i: i }; }).concat(cands.filter(function (c) { return c.cv; }).map(function (c) { return { f: c.cv, k: 'CV', w: K.cname(c), c: c.id }; }));
    var TB = [['details', 'Details'], ['docs', 'Documents', docs.length], ['rem', 'Reminders', rem.length]];
    function head(h, r) { return '<div class="rec-th"><h3>' + h + '</h3>' + (r || '') + '</div>'; }
    var pen = v.status === 'Closed' ? '' : '<button type="button" class="cpx-pen" data-act="vacEditFrom" data-id="' + v.id + '" aria-label="Edit vacancy" title="Edit vacancy"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg></button>';
    var html = VT.t === 'details' ? head('Vacancy details', pen) + '<div class="hx-kv">' + t('Openings filled', K.filled(v) + ' of ' + v.openings + (left ? ' (' + left + ' left)' : '')) + t('Vacancy owner', v.owner) + t('Company', v.company) + t('Site / Plant', v.site) + t('Department', v.dept) + t('Position', v.position) + t('Grade', v.grade || 'Not set') + t('Created date', fmt(v.created)) + t('Last date', fmt(v.lastDate)) + t('Target joining', v.targetJoin ? fmt(v.targetJoin) : 'Not set') + '</div>' +
        '<div class="rec-box"><span>Description</span><p>' + esc(v.desc || 'No description added.') + '</p>' + ((v.attachments || []).length ? '<div class="hx-row">' + v.attachments.map(function (a) { return '<span class="hx-chip c-blue">' + esc(a) + '</span>'; }).join('') + '</div>' : '') + '</div>'
      : VT.t === 'docs' ? head('Documents', v.status === 'Closed' ? '' : btn('vacDoc', '+ Upload file')) + (docs.length ? '<div class="rec-docs">' + docs.map(function (x) { return '<div><i>' + CLIP + '</i><span><b title="' + esc(x.f) + '">' + esc(x.f) + '</b>' + esc(x.k + ' · ' + x.w) + '</span>' + (x.c ? '<button type="button" class="hx-btn sm" data-act="vacGo" data-k="cand" data-id="' + x.c + '">Open</button>' : v.status === 'Closed' ? '' : '<button type="button" class="sl-bin" data-act="vacDocDel" data-id="' + v.id + '" data-i="' + x.i + '" aria-label="Delete ' + esc(x.f) + '">' + BIN + '</button>') + '</div>'; }).join('') + '</div>' : none('No documents yet', 'Upload the job description, or add candidates with a CV.'))
      : head('Reminders', v.status === 'Closed' ? '' : '<button type="button" class="sl-add" data-act="remindMe" data-id="' + v.id + '" aria-label="Add reminder">' + ADD + '</button>') + (rem.length ? '<div class="rec-rem">' + rem.map(function (r) { var d = K.daysUntil(r.d); return '<div class="' + (d < 0 ? 'past' : '') + '"><i><b>' + fmt(r.d).slice(0, 2) + '</b>' + fmt(r.d).slice(3, 6) + '</i><span><b>' + esc(r.t) + '</b>' + esc(r.s) + '</span><em>' + (d < 0 ? 'Passed' : d === 0 ? 'Today' : 'In ' + d + (d === 1 ? ' day' : ' days')) + '</em>' + (r.i == null ? '' : '<button type="button" class="sl-bin" data-act="remindDel" data-id="' + v.id + '" data-i="' + r.i + '" aria-label="Delete reminder">' + BIN + '</button>') + '</div>'; }).join('') + '</div>' : none('No reminders yet', 'Use + to add one.'));
    var next = ints.filter(function (i) { return /cheduled/.test(i.status) && K.daysUntil(i.at) >= 0; }).reverse(), top = Math.max(1, cands.length);
    var best = cands.filter(function (c) { return !has(c, ['Rejected', 'Backed off']); }).map(function (c) { var r = [], q = ints.filter(function (i) { return i.cand === c.id; }); q.forEach(function (i) { (i.feedback || []).forEach(function (f) { r = r.concat(f.r); }); }); return { c: c, r: r.length ? r.reduce(function (x, y) { return x + y; }, 0) / r.length : 0 }; }).sort(function (x, y) { return y.r - x.r; }).slice(0, 8);
    function ago(d) { return d === 0 ? 'Today' : d > 0 ? 'In ' + d + (d === 1 ? ' day' : ' days') : -d + (d === -1 ? ' day' : ' days') + ' ago'; }
    function tab(x, l) { return '<button type="button" data-act="vacAll" data-id="' + v.id + '" data-v="' + x + '">' + l + '</button>'; }
    var low = '<div class="rec-low">' +
      '<section><div class="rec-lh"><h3>Hiring progress</h3>' + tab('cands', 'View all') + '</div><div class="rec-pg">' + pipe.map(function (x, i) { var p = Math.round(x[1] / top * 100); return '<button type="button" class="s' + i + '" data-act="vacAll" data-id="' + v.id + '" data-v="cands" data-f="' + x[0] + '" data-tp="' + esc(x[0]) + '" data-ts="' + x[1] + ' of ' + cands.length + (cands.length ? ' candidates (' + p + '%)' : ' candidates') + '" data-tn="' + esc(x[2].slice(0, 5).map(K.cname).join('|') + (x[2].length > 5 ? '|and ' + (x[2].length - 5) + ' more' : '')) + '"><span>' + x[0] + '</span><i><u style="width:' + (x[1] / top * 100) + '%"></u></i><b>' + x[1] + '<small>' + (cands.length ? p + '%' : '') + '</small></b></button>'; }).join('') + '</div></section>' +
      '<section><div class="rec-lh"><h3>Upcoming interviews</h3>' + (next.length ? tab('ints', 'View all') : '') + '</div>' + (next.length ? '<div class="rec-next">' + next.slice(0, 6).map(function (i) { return '<button type="button" data-act="vacGo" data-k="int" data-id="' + i.id + '"><i><b>' + fmt(i.at).slice(0, 2) + '</b>' + fmt(i.at).slice(3, 6) + '</i><span><b>' + esc(K.cname(K.cand(i.cand))) + '</b>' + esc([i.round, String(i.at).slice(11, 16), i.mode].filter(Boolean).join(' · ')) + '</span><em>' + ago(K.daysUntil(i.at)) + '</em></button>'; }).join('') + '</div>' : '<div class="rec-none2"><p>No interview is scheduled.</p>' + (n(function (c) { return has(c, ['New', 'Shortlisted', 'On hold']); }) ? '<button type="button" class="hx-btn" data-act="vacInt" data-id="' + v.id + '">Schedule interview</button>' : canLink(v) ? btn('vacAddCand', '+ Add candidate') : '') + '</div>') + '</section>' +
      '<section class="rec-open"><div class="rec-lh"><h3>Top candidates</h3>' + (best.length ? tab('best', 'View all') : '') + '</div>' + (best.length ? '<div class="rec-next">' + best.map(function (x) { var c = x.c; return '<button type="button" data-act="vacGo" data-k="cand" data-id="' + c.id + '"><i class="av">' + esc(K.cname(c).split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()) + '</i><span><b>' + esc(K.cname(c)) + '</b>' + esc([(c.exp || 0) + ' yrs', c.source, c.status].filter(Boolean).join(' · ')) + '</span><em>' + (x.r ? '★ ' + x.r.toFixed(1) : 'Not rated') + '</em></button>'; }).join('') + '</div>' : '<div class="rec-none2"><p>Candidates with the best interview rating show here.</p></div>') + '</section></div>';
    var body = alert + '<div class="hx-row">' + K.st(v.status) + (['Expired', 'Closed'].indexOf(v.status) >= 0 ? '' : K.countdown(v)) + '</div><div class="rec-tabs"><div class="hx-dtabs" role="tablist">' + TB.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x[0] === VT.t) + '" class="hx-dtab' + (x[0] === VT.t ? ' on' : '') + '" data-act="vacTab" data-id="' + v.id + '" data-v="' + x[0] + '">' + x[1] + (x[2] ? ' (' + x[2] + ')' : '') + '</button>'; }).join('') + '</div>' + html + '</div>' +
      low + '<p class="hx-sub">History</p><div class="hx-list">' + act.map(function (a) { return '<div class="hx-li" data-sub="' + esc(a.sub || clock(a.at)) + '" data-by="' + esc(a.by || '') + '"><span>' + esc(a.t) + '</span><span>' + fmt(a.d) + '</span></div>'; }).join('') + '</div>';
    var ft = v.status === 'Closed' ? btn('vacReopen', 'Reopen') : v.status === 'On hold' ? btn('vacResume', 'Resume') : canLink(v) ? btn('vacLink', 'Link existing') + btn('vacAddCand', '+ Add candidate').replace('hx-btn', 'hx-btn pri') : ''; K.drawer(esc(v.name), v.id, body, ft || '<span hidden data-id="' + v.id + '"></span>');
    K.OV.dataset.rec = v.id;
  }
  var VT = { id: '', t: 'details' };
  var CLIP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7zM10 11h5M10 15h5"/></svg>';
  A.vacDoc = function (b) { var v = K.vac(b.dataset.id), f = document.createElement('input'); f.type = 'file'; f.multiple = true; f.onchange = function () { if (!f.files.length) return; v.attachments = (v.attachments || []).concat([].map.call(f.files, function (x) { return x.name; })); K.save(); view(v.id); K.toast('File added'); }; f.click(); };
  A.vacDocDel = function (b) { var v = K.vac(b.dataset.id), i = +b.dataset.i; K.confirmBox('Delete this file?', v.attachments[i] + ' will be removed from the vacancy.', 'Delete', function () { v.attachments.splice(i, 1); K.save(); view(v.id); }); };
  A.vacInt = function (b) { var id = b.dataset.id; A.intNew(); var s = K.OV.querySelector('[name="cand"]'); if (!s) return; [].slice.call(s.options).forEach(function (o) { if (o.value && (K.cand(o.value) || {}).vacancy !== id) o.remove(); }); if (s.options.length === 2) s.value = s.options[1].value; K.enhance(K.OV); };
  /* "View all": the whole list in a popup. A row opens the record on its own route (Candidates or Interviews). */
  var VA = null;
  function goTo(k, id) { K.closeModal(); K.closeOverlay(); A.rtab({ dataset: { v: k === 'int' ? 'interviews' : 'candidates' } }); (k === 'int' ? A.intView : A.candView)({ dataset: { id: id } }); }
  A.vacGo = function (b) { goTo(b.dataset.k, b.dataset.id); };
  function rate(c) { var r = []; K.DB.interviews.forEach(function (i) { if (i.cand === c.id) (i.feedback || []).forEach(function (f) { r = r.concat(f.r); }); }); return r.length ? r.reduce(function (x, y) { return x + y; }, 0) / r.length : 0; }
  function vaList() {
    var D = K.DB, q = VA.q, l = D.candidates.filter(function (c) { return c.vacancy === VA.id; }), done = {}, ids = {}; l.forEach(function (c) { ids[c.id] = 1; }); D.interviews.forEach(function (i) { if (i.status === 'Completed') done[i.cand] = 1; });
    if (VA.k === 'ints') {
      var up = function (i) { return /cheduled/.test(i.status) && K.daysUntil(i.at) >= 0; }, F = { All: function () { return true; }, Upcoming: up, Completed: function (i) { return i.status === 'Completed'; }, Cancelled: function (i) { return i.status === 'Cancelled'; } };
      return { f: F, l: D.interviews.filter(function (i) { return ids[i.cand]; }).sort(function (a, b) { return up(a) !== up(b) ? (up(a) ? -1 : 1) : (a.at < b.at ? -1 : 1) * (up(a) ? 1 : -1); }), row: function (i) { var c = K.cand(i.cand); return { t: [i.id, c.id, K.cname(c), i.round, i.panel.join(' ')], h: '<button type="button" data-act="vacGo" data-k="int" data-id="' + i.id + '"><i><b>' + fmt(i.at).slice(0, 2) + '</b>' + fmt(i.at).slice(3, 6) + '</i><span><b>' + esc(K.cname(c)) + '</b>' + esc([i.round, String(i.at).slice(11, 16), i.mode, i.panel.join(', ')].filter(Boolean).join(' · ')) + '</span>' + K.st(i.status) + '</button>' }; } };
    }
    var G = { All: function () { return true; }, Shortlisted: function (c) { return ['Shortlisted', 'On hold', 'Selected', 'Backed off'].indexOf(c.status) >= 0 || done[c.id]; }, Interviewed: function (c) { return c.status === 'Selected' || done[c.id]; }, Selected: function (c) { return c.status === 'Selected'; }, Joined: function (c) { return D.cases.some(function (x) { return x.cand === c.id && x.stage === 'Joined' && !x.exception; }); } };
    if (VA.k === 'best') l = l.filter(function (c) { return ['Rejected', 'Backed off'].indexOf(c.status) < 0; }).sort(function (a, b) { return rate(b) - rate(a); });
    return { f: VA.k === 'best' ? null : G, l: l, row: function (c) { var r = rate(c); return { t: [c.id, K.cname(c), c.source, c.status], h: '<button type="button" data-act="vacGo" data-k="cand" data-id="' + c.id + '"><i class="av">' + esc(K.cname(c).split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()) + '</i><span><b>' + esc(K.cname(c)) + '</b>' + esc([c.id, (c.exp || 0) + ' yrs', c.source].filter(Boolean).join(' · ')) + '</span><em>' + (r ? '★ ' + r.toFixed(1) : 'Not rated') + '</em>' + K.st(c.status) + '</button>' }; } };
  }
  function vaDraw() {
    var x = vaList(), rows = x.l.filter(function (r) { return !x.f || x.f[VA.f](r); }).map(x.row).filter(function (r) { return has(VA.q, r.t); }), m = K.MD;
    m.querySelector('.sl-pk-t').innerHTML = x.f ? Object.keys(x.f).map(function (k) { return '<button type="button" data-act="vaF" data-v="' + k + '" class="' + (k === VA.f ? 'on' : '') + '">' + k + ' (' + x.l.filter(x.f[k]).length + ')</button>'; }).join('') : '';
    m.querySelector('.rec-next').innerHTML = rows.length ? rows.map(function (r) { return r.h; }).join('') : '<p class="cpx-none">Nothing to show here.</p>';
  }
  A.vaF = function (b) { VA.f = b.dataset.v; vaDraw(); };
  K.INPUTS.vaQ = function (t) { VA.q = t.value; vaDraw(); };
  A.vacAll = function (b) {
    var k = b.dataset.v, f = b.dataset.f || 'All'; VA = { id: b.dataset.id, k: k, f: f === 'Applied' ? 'All' : f, q: '' };
    K.modal({ ints: 'Interviews', best: 'Top candidates' }[k] || 'Candidates', '<label class="sl-pk-q"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4"/></svg><input type="text" placeholder="Search name or ID" data-inp="vaQ"></label><div class="sl-pk-t"></div><div class="rec-next"></div>', '<button class="hx-btn" data-act="mclose">Close</button>');
    K.MD.querySelector('.hx-modal').classList.add('rec-va'); vaDraw();
  };
  var TP = null;
  function tipOff() { if (TP) { TP.remove(); TP = null; } }
  function tipOn(e) {
    var b = e.target.closest && e.target.closest('[data-tp]'); tipOff(); if (!b) return; var n = b.dataset.tn ? b.dataset.tn.split('|') : [];
    TP = document.createElement('div'); TP.className = 'rec-tip'; TP.setAttribute('role', 'tooltip'); TP.innerHTML = '<b>' + esc(b.dataset.tp) + '</b><span>' + esc(b.dataset.ts) + '</span>' + n.map(function (x) { return '<small>' + esc(x) + '</small>'; }).join(''); document.body.appendChild(TP);
    var r = (b.querySelector('i') || b).getBoundingClientRect(); TP.style.left = Math.max(8, Math.min(innerWidth - TP.offsetWidth - 8, r.left + r.width / 2 - TP.offsetWidth / 2)) + 'px'; TP.style.top = Math.max(8, r.top - TP.offsetHeight - 8) + 'px';
  }
  document.addEventListener('mouseover', tipOn); document.addEventListener('focusin', tipOn); document.addEventListener('click', tipOff, true);
  A.vacTab = function (b) { VT.t = b.dataset.v; view(b.dataset.id); };
  A.vacResume = function (b) { var v = K.vac(b.dataset.id); v.status = 'Open'; K.refreshVacancy(v); K.audit('Resumed ' + v.id); K.save(); K.render(); view(v.id); K.toast('Vacancy resumed'); };
  A.vacAddCand = function (b) { var id = b.dataset.id, v = K.vac(id); A.candNew(); var co = K.OV.querySelector('[name="company"]'); co.value = v.company; csFill(v.company, id); K.UI.candSaved = function () { view(id); }; };
  A.vacLink = function (b) {
    var v = K.vac(b.dataset.id), l = K.DB.candidates.filter(function (c) { return !c.vacancy && ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0; }); if (!l.length) return K.toast('No candidate is free in the talent pool', true);
    window.SLPeople.open({ title: 'Link candidates', ph: 'Search candidates', unit: 'Candidates', picked: [], people: l.map(function (c) { return { id: c.id, name: K.cname(c), sub: c.id + ' · ' + (c.exp || 0) + ' yrs', tag: c.status }; }), done: function (ids) { ids.forEach(function (i) { var c = K.cand(i); c.vacancy = v.id; c.history.push({ date: K.iso(K.today()), text: 'Linked to ' + v.name }); }); K.refreshVacancy(v); K.audit('Linked ' + ids.join(', ') + ' to ' + v.id); K.save(); K.render(); view(v.id); K.toast(ids.length + (ids.length === 1 ? ' candidate linked' : ' candidates linked')); } });
  };

  /* ---------- hiring dashboard ---------- */
  function go(tab, st) { return ' data-act="kpi" data-tab="' + tab + '" data-st="' + (st || '') + '"'; }
  function bar(label, n, max, act, note) { var w = max ? Math.max(n ? 2 : 0, n / max * 100) : 0; return '<' + (act ? 'button type="button"' + act : 'div') + ' class="rec-bar" title="' + esc(label + ': ' + n + (note ? ' (' + note + ')' : '')) + '"><span class="rec-bl">' + esc(label) + '</span><span class="rec-bt"><i style="width:' + w + '%"></i></span><b>' + n + '</b></' + (act ? 'button' : 'div') + '>'; }
  function box(cls, title, sub, html) { return '<section class="rec-card ' + cls + '"><div class="rec-ch"><h3>' + title + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + html + '</section>'; }
  function none(t) { return '<p class="rec-none">' + t + '</p>'; }
  function dash() {
    var DB = K.DB, cs = DB.candidates.filter(CO.cand), ints = DB.interviews.filter(function (i) { return CO.cand(K.cand(i.cand)); }), vs = DB.vacancies.filter(function (v) { return live(v) && CO.ok(v.company); }), cases = DB.cases.filter(function (x) { return CO.cand(K.cand(x.cand)); });
    function st(s) { return cs.filter(function (c) { return c.status === s; }).length; }
    var openV = vs.filter(function (v) { return v.status === 'Open' || v.status === 'Expired'; }), seats = openV.reduce(function (s, v) { return s + Math.max(0, v.openings - K.filled(v)); }, 0);
    var next = ints.filter(function (i) { return (i.status === 'Scheduled' || i.status === 'Rescheduled') && K.daysUntil(i.at) >= 0; }).sort(function (a, b) { return a.at < b.at ? -1 : 1; });
    var met = {}; ints.forEach(function (i) { if (i.status === 'Completed') met[i.cand] = 1; });
    var joinedN = cases.filter(function (x) { return x.stage === 'Joined'; }).length;
    var k = [['Seats to fill', seats, 'vacancies', 'Open'], ['New candidates', st('New'), 'candidates', 'New'], ['Upcoming interviews', next.length, 'interviews', ''], ['Selected', st('Selected'), 'candidates', 'Selected'], ['Joined', joinedN, 'onboarding', '']];
    var sel = cs.filter(function (c) { return c.status === 'Selected'; }).length;
    var shortN = cs.filter(function (c) { return ['Shortlisted', 'On hold', 'Selected', 'Backed off'].indexOf(c.status) >= 0 || met[c.id]; }).length;
    var inter = cs.filter(function (c) { return c.status === 'Selected' || met[c.id]; }).length;
    var fun = [['Applied', cs.length, go('candidates')], ['Shortlisted', shortN, go('candidates')], ['Interviewed', inter, go('interviews')], ['Selected', sel, go('candidates', 'Selected')], ['Joined', joinedN, go('onboarding')]];
    var total = cs.length, COL = { New: '#5b8ad0', Shortlisted: '#345995', 'On hold': '#d97706', Selected: '#15803d', Rejected: '#c2410c', 'Backed off': '#8a94a6' }, stats = Object.keys(COL).map(function (s) { return [s, st(s)]; });
    var src = {}; cs.forEach(function (c) { var s = c.source || 'Not set'; src[s] = src[s] || [0, 0]; src[s][0]++; if (c.status === 'Selected') src[s][1]++; });
    var srcs = Object.keys(src).map(function (s) { return [s, src[s][0], src[s][1]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6), xm = srcs.length ? srcs[0][1] : 0;
    var rows = vs.filter(function (v) { return v.status !== 'Closed' && v.status !== 'Draft'; }).sort(function (a, b) { var x = a.openings - K.filled(a), y = b.openings - K.filled(b); return (y > 0) - (x > 0) || (a.lastDate < b.lastDate ? -1 : 1); });
    function ini(n) { return esc(String(n).split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
    function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
    /* what needs a decision now */
    var todo = [];
    openV.forEach(function (v) { var left = v.openings - K.filled(v), d = K.daysUntil(v.lastDate); if (left <= 0) return; if (d < 0) todo.push([0, 'red', v.name, 'Last date passed, ' + pl(left, 'seat') + ' still open', 'vacView', v.id]); else if (d <= 3) todo.push([2, 'amb', v.name, (d === 0 ? 'Closes today' : 'Closes in ' + pl(d, 'day')) + ', ' + pl(left, 'seat') + ' open', 'vacView', v.id]); });
    ints.forEach(function (i) { if (/cheduled/.test(i.status) && new Date(i.at) < new Date()) todo.push([1, 'red', K.cname(K.cand(i.cand)), i.round + ' interview is over, feedback is missing', 'intView', i.id]); });
    DB.offers.forEach(function (o) { var n = o.chain.find(function (s) { return !s.done; }), c = K.cand(o.cand); if (n && c && CO.cand(c) && !( ['Rejected', 'Backed off'].indexOf(c.status) >= 0) && jr(c).p === 2) todo.push([3, 'blu', K.cname(c), apl(n.step) + ' is pending with ' + short(n.by), 'offerOpen', c.id]); });
    vs.forEach(function (v) { (v.custom || []).forEach(function (r) { if (K.daysUntil(r.date) <= 0) todo.push([4, 'blu', r.note, 'Reminder for ' + v.name, 'vacView', v.id]); }); });
    todo.sort(function (a, b) { return a[0] - b[0]; });
    /* the funnel: one band, its height is the share of all candidates */
    var W = 100, H = 100, hs = fun.map(function (f) { return total ? Math.max(f[1] ? 4 : 1.4, f[1] / total * 84) : 1.4; }), RAMP = ['#9db9e0', '#7298cf', '#4a76b5', '#345995', '#22406f'];
    var svg = '<svg viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden="true">' + fun.map(function (f, n) { var x = n * W, a = hs[n] / 2, b = (hs[n + 1] == null ? hs[n] : hs[n + 1]) / 2, m = x + 52, e = x + 100, c = H / 2; return '<path d="M' + x + ' ' + (c - a) + 'H' + m + 'C' + (m + 26) + ' ' + (c - a) + ' ' + (e - 26) + ' ' + (c - b) + ' ' + e + ' ' + (c - b) + 'V' + (c + b) + 'C' + (e - 26) + ' ' + (c + b) + ' ' + (m + 26) + ' ' + (c + a) + ' ' + m + ' ' + (c + a) + 'H' + x + 'Z" fill="' + RAMP[n] + '"/>'; }).join('') + '</svg>';
    var funnel = '<div class="rd-fun">' + svg + '<div>' + fun.map(function (f, n) { var pr = n ? fun[n - 1][1] : 0, p = pr ? Math.round(f[1] / pr * 100) : 0; return '<button type="button"' + f[2] + ' data-tp="' + f[0] + '" data-ts="' + pl(f[1], 'candidate') + (total ? ', ' + Math.round(f[1] / total * 100) + '% of applied' : '') + '"><span>' + f[0] + '</span><b>' + f[1] + '</b><em>' + (n ? (pr ? p + '% of ' + fun[n - 1][0].toLowerCase() : '-') : 'All candidates') + '</em></button>'; }).join('') + '</div></div>';
    /* status ring */
    var R0 = 42, CI = 2 * Math.PI * R0, at = 0, ring = total ? stats.map(function (s) { if (!s[1]) return ''; var len = s[1] / total * CI, one = len === CI, o = '<circle cx="50" cy="50" r="' + R0 + '" fill="none" stroke="' + COL[s[0]] + '" stroke-width="13" stroke-dasharray="' + Math.max(1, len - (one ? 0 : 1.6)) + ' ' + CI + '" stroke-dashoffset="' + -at + '"/>'; at += len; return o; }).join('') : '';
    var donut = '<div class="rd-do"><div><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="' + R0 + '" fill="none" stroke="#e8ecf6" stroke-width="13"/><g transform="rotate(-90 50 50)">' + ring + '</g></svg><p><b>' + total + '</b><span>candidates</span></p></div><ul>' + stats.map(function (s) { return '<li><button type="button"' + go('candidates', s[0]) + '><i style="background:' + COL[s[0]] + '"></i><span>' + s[0] + '</span><b>' + s[1] + '</b></button></li>'; }).join('') + '</ul></div>';
    var IC = { seat: '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>', add: '<path d="M15 19c0-2.8-2.7-5-6-5s-6 2.200-6 5M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM19 8v6M16 11h6"/>', cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', ok: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12l3 3 5-6"/>', bag: '<path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16"/>' };
    var wk = next.filter(function (i) { return K.daysUntil(i.at) <= 7; }).length, seatAll = rows.reduce(function (s, v) { return s + +v.openings; }, 0), kp = [['seat', 'Seats to fill', seats, 'of ' + seatAll + ' in ' + pl(rows.length, 'active vacanc').replace(/vacanc$/, 'vacancy').replace(/vacancs$/, 'vacancies'), go('vacancies', 'Open')], ['add', 'New candidates', st('New'), 'waiting for screening', go('candidates', 'New')], ['cal', 'Upcoming interviews', next.length, wk + ' in the next 7 days', go('interviews')], ['ok', 'Selected', sel, total ? Math.round(sel / total * 100) + '% of all candidates' : 'no candidates yet', go('candidates', 'Selected')], ['bag', 'Joined', joinedN, cases.filter(function (x) { return x.stage !== 'Joined' && !x.exception; }).length + ' in onboarding', go('onboarding')]];
    function card(cls, t, sub, html, more) { return '<section class="rd-c ' + cls + '"><header><div><h3>' + t + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (more || '') + '</header>' + html + '</section>'; }
    function all(tab, l) { return '<button type="button" class="as-lnk"' + go(tab) + '>' + (l || 'View all') + '</button>'; }
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Hiring dashboard</p>' + CO.sel() + '</div><div class="hx-sec-b rd">' +
      '<div class="rd-k">' + kp.map(function (x) { return '<button type="button"' + x[4] + '><i><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[x[0]] + '</svg></i><span>' + x[1] + '</span><b>' + x[2] + '</b><small>' + x[3] + '</small></button>'; }).join('') + '</div>' +
      card('w8', 'Hiring funnel', 'How many candidates reached each stage', funnel) +
      card('w4', 'Needs your attention', todo.length ? pl(todo.length, 'item') + ' waiting' : '', todo.length ? '<div class="rd-l">' + todo.slice(0, 12).map(function (x) { return '<button type="button" data-act="' + x[4] + '" data-id="' + x[5] + '"><i class="dot ' + x[1] + '"></i><span><b>' + esc(x[2]) + '</b>' + esc(x[3]) + '</span></button>'; }).join('') + '</div>' : '<div class="rec-none2"><p>Nothing is waiting. All good.</p></div>') +
      card('w4', 'Candidates by status', '', donut) +
      card('w4', 'Upcoming interviews', '', next.length ? '<div class="rd-l">' + next.slice(0, 8).map(function (i) { var d = K.daysUntil(i.at); return '<button type="button" data-act="intView" data-id="' + i.id + '"><i class="day"><b>' + fmt(i.at).slice(0, 2) + '</b>' + fmt(i.at).slice(3, 6) + '</i><span><b>' + esc(K.cname(K.cand(i.cand))) + '</b>' + esc([i.round, String(i.at).slice(11, 16), i.panel[0]].filter(Boolean).join(' · ')) + '</span><em>' + (d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : 'In ' + d + ' days') + '</em></button>'; }).join('') + '</div>' : '<div class="rec-none2"><p>No interview is scheduled.</p></div>', all('interviews')) +
      card('w4', 'Where candidates come from', 'Selected are shown in the dark part', srcs.length ? '<div class="rd-s">' + srcs.map(function (s) { return '<div data-tp="' + esc(s[0]) + '" data-ts="' + s[2] + ' selected of ' + s[1] + '"><p><span>' + esc(s[0]) + '</span><b>' + s[1] + '</b></p><i><u style="width:' + s[1] / xm * 100 + '%"></u><u class="d" style="width:' + s[2] / xm * 100 + '%"></u></i></div>'; }).join('') + '</div>' : '<div class="rec-none2"><p>No candidates yet.</p></div>') +
      card('w12', 'Openings by vacancy', 'Vacancies with empty seats come first', rows.length ? '<div class="rd-v">' + rows.map(function (v) { var n = K.filled(v), c = K.linkedCount(v), p = Math.min(100, n / v.openings * 100); return '<button type="button" data-act="vacView" data-id="' + v.id + '"><span><b>' + esc(v.name) + '</b>' + esc([v.company, v.site].filter(Boolean).join(' · ')) + '</span><span class="n"><b>' + c + '</b>' + (c === 1 ? 'candidate' : 'candidates') + '</span><span class="p"><i><u style="width:' + p + '%"></u></i><b>' + n + ' of ' + v.openings + '</b></span><span class="t">' + K.st(v.status) + (v.status === 'Expired' ? '' : K.countdown(v)) + '</span></button>'; }).join('') + '</div>' : '<div class="rec-none2"><p>No active vacancy.</p></div>', all('vacancies')) +
      '</div></section>';
  }
  /* interview feedback: score on top, one bar per point, then remarks and details */
  var CRIT = ['Technical knowledge', 'Relevant experience', 'Communication', 'Problem solving', 'Leadership / team management', 'Attitude / confidence'];
  function fbHtml(i) {
    var c = K.cand(i.cand) || {}, v = K.vac(c.vacancy) || {}, n = K.cname(c);
    return i.feedback.map(function (f) {
      var avg = f.r.reduce(function (s, x) { return s + x; }, 0) / f.r.length, tone = f.rec === 'Recommend' ? 'c-green' : f.rec === 'Hold' ? 'c-amber' : 'c-red';
      var info = [['Expected salary', f.expSal ? 'USD ' + Number(f.expSal).toLocaleString('en-US') : ''], ['Notice period', f.notice ? f.notice + ' days' : ''], ['Attachment', f.file || '']].filter(function (x) { return x[1]; });
      return '<div class="fb"><div class="fb-top"><div class="fb-sc"><b>' + avg.toFixed(1) + '</b><span>out of 5</span></div><div class="fb-who"><b>' + K.esc(n) + '</b><span>' + K.esc([v.position, i.round + ' round'].filter(Boolean).join(' · ')) + '</span><span class="hx-chip ' + tone + '">' + K.esc(f.rec) + '</span></div></div>' +
        '<div class="fb-rows">' + CRIT.map(function (k, x) { var s = f.r[x] || 0; return '<div><span>' + K.esc(k) + '</span><i role="img" aria-label="' + s + ' out of 5">' + [1, 2, 3, 4, 5].map(function (z) { return '<u' + (z <= s ? ' class="on"' : '') + '></u>'; }).join('') + '</i><b>' + s + '</b></div>'; }).join('') + '</div>' +
        '<div class="fb-rem"><span>Remarks</span><p>' + K.esc(f.remarks) + '</p></div>' + (info.length ? '<div class="fb-info">' + info.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + K.esc(x[1]) + '</b></div>'; }).join('') + '</div>' : '') +
        '<p class="fb-sign">Signed by ' + K.esc(f.sign) + ' on ' + K.fmt(f.date) + '</p></div>';
    }).join('');
  }
  /* give feedback: interview, ratings, then salary and decision */
  var FF = null, FS = ['Interview', 'Ratings', 'Decision'], WORD = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  function fbForm(i) {
    var c = K.cand(i.cand) || {}, v = K.vac(c.vacancy) || {}, tm = String(i.at).slice(11, 16), G = '<div class="hx-grid2">';
    var kv = [['Candidate', K.cname(c)], ['Candidate ID', c.id], ['Position', v.position], ['Department', v.dept], ['Round', i.round], ['Date and time', fmt(i.at) + (tm ? ', ' + tm : '')], ['Interviewer', i.panel.join(', ')], ['Experience', (c.exp || 0) + ' years']];
    var st = ['<div class="hx-kv">' + kv.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div>',
      '<div class="ff-avg"><b>-</b><span>Average rating<small>Rate every point from 1 to 5</small></span></div><div class="ff-r">' + CRIT.map(function (k, n) { return '<div data-r="' + n + '"><p><b>' + esc(k) + '</b><small>Not rated</small></p><span role="radiogroup" aria-label="' + esc(k) + '">' + [1, 2, 3, 4, 5].map(function (s) { return '<button type="button" role="radio" aria-checked="false" data-act="ffRate" data-v="' + s + '" title="' + WORD[s] + '">' + s + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div>',
      G + field('Expected salary (USD)', inp('expSal', c.expSal, 'number')) + field('Notice period (days)', inp('notice', c.notice, 'number')) + '</div>' + field('Recommendation', sel('rec', ['Recommend', 'Hold', 'Not recommend'], '', 'Select'), true) + field('Remarks', K.ta('remarks', ''), true) + field('Attachment', K.fileInp('att', '')) + field('Type your full name', inp('sign', ''), true) + '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="att_ok"> I confirm this feedback is my own assessment</label><span class="hx-err" data-err="Attestation"></span></div>'];
    K.drawer('Interview feedback', '', '<ol class="sl-steps">' + FS.map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>' + st.map(function (h, n) { return '<div class="rec-st" data-st="' + n + '">' + h + '</div>'; }).join(''), '<button class="hx-btn" data-act="ffBack">Cancel</button><button class="hx-btn pri" data-act="ffNext">Next</button>');
    FF = { ov: K.OV, i: i, n: 0, r: [0, 0, 0, 0, 0, 0] }; ffStep(0);
  }
  function ffStep(n) {
    FF.n = n; var o = FF.ov; o.querySelectorAll('.rec-st').forEach(function (d) { d.hidden = +d.dataset.st !== n; }); o.querySelectorAll('.sl-steps li').forEach(function (l, x) { l.className = x < n ? 'done' : x === n ? 'on' : ''; if (x === n) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    o.querySelector('[data-act="ffBack"]').textContent = n ? 'Back' : 'Cancel'; o.querySelector('[data-act="ffNext"]').textContent = n < 2 ? 'Next' : 'Submit'; o.querySelector('.hx-drawer-b').scrollTop = 0;
  }
  A.ffBack = function () { if (FF.n) ffStep(FF.n - 1); else K.closeOverlay(); };
  A.ffRate = function (b) {
    var w = b.closest('[data-r]'), v = +b.dataset.v; FF.r[+w.dataset.r] = v; w.classList.remove('bad'); w.querySelector('small').textContent = WORD[v];
    w.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', +x.dataset.v <= v); x.setAttribute('aria-checked', String(+x.dataset.v === v)); });
    var d = FF.r.filter(Boolean), a = FF.ov.querySelector('.ff-avg'); a.querySelector('b').textContent = (d.reduce(function (s, x) { return s + x; }, 0) / d.length).toFixed(1); a.querySelector('small').textContent = d.length + ' of ' + CRIT.length + ' points rated';
  };
  A.ffNext = function () {
    var o = FF.ov, f = K.formData(o.querySelector('.hx-drawer-b')), ok = true; K.clearErr(o); function bad(l, m) { K.setErr(o, l, m); ok = false; }
    if (FF.n === 1) FF.r.forEach(function (v, n) { if (v) return; var w = o.querySelector('[data-r="' + n + '"]'); w.classList.add('bad'); w.querySelector('small').textContent = 'Give a rating'; ok = false; });
    if (FF.n === 2) { if (!f.rec) bad('Recommendation', 'Required'); if (!f.remarks.trim()) bad('Remarks', 'Required'); if (!f.sign.trim()) bad('Type your full name', 'Required'); if (!f.att_ok) bad('Attestation', 'Please confirm'); }
    if (!ok) return; if (FF.n < 2) return ffStep(FF.n + 1);
    var i = FF.i, c = K.cand(i.cand), day = K.iso(K.today()); i.feedback.push({ by: i.panel[0], r: FF.r.slice(), remarks: f.remarks.trim(), rec: f.rec, expSal: f.expSal, notice: f.notice, sign: f.sign.trim(), date: day, file: f.att }); i.status = 'Completed';
    if (c) c.history.push({ date: day, text: i.round + ' feedback: ' + f.rec }); K.audit('Feedback on ' + i.id); K.closeOverlay(); K.save(); K.render(); interview(i); K.toast('Feedback submitted');
  };
  function feedback(i) {
    K.drawer('Interview feedback', '', fbHtml(i), '<button class="hx-btn" data-act="close">Close</button>');
  }

  /* interview details page */
  /* cards used by the candidate, interview and offer pages */
  function ago(d) { return d === 0 ? 'Today' : d > 0 ? 'In ' + d + (d === 1 ? ' day' : ' days') : -d + (d === -1 ? ' day' : ' days') + ' ago'; }
  function ini(n) { return esc(n.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
  function btn(a, l, id, k) { return '<button type="button" class="hx-btn' + (k ? ' ' + k : '') + '" data-act="' + a + '" data-id="' + id + '">' + l + '</button>'; }
  function mineOf(c) { return K.DB.interviews.filter(function (x) { return x.cand === c.id; }).sort(function (a, b) { return a.at < b.at ? -1 : 1; }); }
  function cards3(c, v, i, open) {
    var D = K.DB, mine = mineOf(c), can = ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0; i = i || { id: '' };
    /* all rounds of this candidate */
    var rounds = '<section><div class="rec-lh"><h3>Interview rounds</h3>' + (can && !mine.some(function (x) { return /cheduled/.test(x.status); }) ? '<button type="button" data-act="intNewFor" data-id="' + c.id + '">+ Next round</button>' : '') + '</div><div class="rec-next">' + mine.map(function (x) { var f = (x.feedback || [])[0], me = x.id === i.id; return '<button type="button" data-act="vacGo" data-k="int" data-id="' + x.id + '"' + (me ? ' class="me" aria-current="true"' : '') + '><i><b>' + fmt(x.at).slice(0, 2) + '</b>' + fmt(x.at).slice(3, 6) + '</i><span><b>' + esc(x.round) + '</b>' + esc(x.status + (x.panel[0] ? ' · ' + x.panel[0] : '')) + '</span><em>' + (f ? '★ ' + (f.r.reduce(function (a, b) { return a + b; }, 0) / f.r.length).toFixed(1) : /cheduled/.test(x.status) ? ago(K.daysUntil(x.at)) : '') + '</em></button>'; }).join('') + '</div></section>';
    /* average of each point over all rounds with feedback */
    var all = mine.reduce(function (o, x) { return o.concat((x.feedback || []).map(function (f) { return { r: f.r, n: x.round }; })); }, []);
    var score = '<section><div class="rec-lh"><h3>Rating so far</h3>' + (all.length ? '<em>★ ' + rate(c).toFixed(1) + ' / 5</em>' : '') + '</div>' + (all.length ? '<div class="rec-pg rt">' + CRIT.map(function (k, n) { var a = all.reduce(function (o, f) { return o + (f.r[n] || 0); }, 0) / all.length; return '<button type="button" data-tp="' + esc(k) + '" data-ts="' + a.toFixed(1) + ' out of 5" data-tn="' + esc(all.map(function (f) { return f.n + ': ' + (f.r[n] || 0); }).join('|')) + '"><span>' + esc(k.split(' / ')[0]) + '</span><i class="seg">' + [0, 1, 2, 3, 4].map(function (z) { return '<s><u style="width:' + Math.max(0, Math.min(1, a - z)) * 100 + '%"></u></s>'; }).join('') + '</i><b>' + a.toFixed(1) + '</b></button>'; }).join('') + '</div>' : '<div class="rec-none2"><p>Ratings show here after the first feedback.</p>' + (open ? btn('intFb', 'Give feedback', i.id) : '') + '</div>') + '</section>';
    /* others in the running for the same vacancy */
    var oth = v ? D.candidates.filter(function (x) { return x.vacancy === v.id && x.id !== c.id && ['Rejected', 'Backed off'].indexOf(x.status) < 0; }).sort(function (a, b) { return rate(b) - rate(a); }) : [];
    var others = hd('Others for this vacancy', oth.length ? '<button type="button" class="hx-btn sm" data-act="vacAll" data-id="' + v.id + '" data-v="best">Compare all</button>' : '') + (oth.length ? '<div class="rec-next oth">' + oth.map(function (x) { var r = rate(x); return '<button type="button" data-act="vacGo" data-k="cand" data-id="' + x.id + '"><i class="av">' + ini(K.cname(x)) + '</i><span><b>' + esc(K.cname(x)) + '</b>' + esc([x.id, (x.exp || 0) + ' yrs', x.source].filter(Boolean).join(' · ')) + '</span><em>' + (r ? '★ ' + r.toFixed(1) : 'Not rated') + '</em>' + K.st(x.status) + '</button>'; }).join('') + '</div>' : '<div class="rec-emp"><b>' + (v ? 'No other candidate' : 'Not linked to a vacancy') + '</b><span>' + (v ? 'Nobody else is in the running for this vacancy.' : 'Link a vacancy to see who else applied for it.') + '</span></div>');
    return [mine.length ? rounds : '<section><div class="rec-lh"><h3>Interview rounds</h3></div><div class="rec-none2"><p>No interview has been scheduled yet.</p></div></section>', score, others, oth.length];
  }
  function actOf(c, mine) {
    var D = K.DB;
    /* activity: this candidate's history, plus reschedule and cancel from the audit log */
    var act = (c.history || []).map(function (h, n) { return { d: h.date, n: n, t: h.text.replace(/^Status .*→ /, 'Status changed to ').replace(/ \(.*\)$/, '').replace(/\. Employee ID.*/, ''), sub: K.cname(c), by: K.cname(c) }; });
    (D.audit || []).forEach(function (a) { var m = /^(Rescheduled|Cancelled) (INT-\d+)$/.exec(a.what), x = m && mine.find(function (y) { return y.id === m[2]; }); if (x) act.push({ d: K.iso(new Date(a.at)), n: 1e3, t: x.round + ' interview ' + m[1].toLowerCase(), sub: new Date(a.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), by: a.by }); });
    mine.forEach(function (x) { (x.feedback || []).forEach(function (f) { if (!act.some(function (a) { return a.t.indexOf(x.round + ' feedback') === 0; })) act.push({ d: f.date, n: 900, t: x.round + ' feedback: ' + f.rec, sub: f.sign || f.by, by: f.sign || f.by }); }); });
    act.sort(function (a, b) { return a.d !== b.d ? (a.d < b.d ? 1 : -1) : b.n - a.n; });
    return act;
  }
  function actList(act) { return '<p class="hx-sub">History</p><div class="hx-list">' + act.map(function (a) { return '<div class="hx-li" data-sub="' + esc(a.sub || '') + '" data-by="' + esc(a.by || '') + '"><span>' + esc(a.t) + '</span><span>' + fmt(a.d) + '</span></div>'; }).join('') + '</div>'; }

  /* ---------- the hiring journey: one path for every candidate, with the current step and what to do next ---------- */
  var PHN = ['Applied', 'Interviews', 'Approval', 'Offer', 'Selected', 'Onboarding'], APL = { 'HR review': 'HR approval', 'Technical panel': 'Technical approval', 'Final management': 'Management approval' }, SEL = '';
  function apl(x) { return APL[x] || x; }
  function short(n) { return String(n || '').replace(/\s*\(.*$/, ''); }
  function nextRound(c) { var l = K.M.rounds || [], done = mineOf(c).filter(function (i) { return i.status !== 'Cancelled'; }).map(function (i) { return l.indexOf(i.round); }), m = Math.max.apply(null, done.concat(-1)); return l[m + 1] || ''; }
  function jr(c) {
    var o = offOf(c.id), mine = mineOf(c).filter(function (i) { return i.status !== 'Cancelled'; }), op = mine.find(function (i) { return /cheduled/.test(i.status); }), dn = mine.filter(function (i) { return i.status === 'Completed'; }), last = dn[dn.length - 1], cs = K.DB.cases.find(function (x) { return x.cand === c.id; });
    var anyA = !!(o && o.chain.some(function (x) { return x.done; })), allA = !!(o && o.chain.every(function (x) { return x.done; })), na = o ? nextOf(o) : { step: 'HR review', by: 'Sanya Patel (HR)' }, acc = !!(o && o.status === 'Accepted'), seld = c.status === 'Selected', join = !!(cs && cs.stage === 'Joined' && !cs.exception), stop = ['Rejected', 'Backed off'].indexOf(c.status) >= 0;
    var p = join ? 6 : seld ? 5 : allA && acc ? 4 : allA ? 3 : anyA || c.intDone ? 2 : mine.length || c.status !== 'New' ? 1 : 0; if (stop) p = allA ? 3 : anyA || c.intDone ? 2 : mine.length ? 1 : 0;
    var done = [p > 0, p > 1 && dn.length > 0, allA, acc, seld || join, join], now = '', nx = '', acts = [], w = K.cname(c), nr = nextRound(c);
    if (stop) { now = c.status + (c.reason ? ': ' + c.reason : ''); nx = 'The process has stopped here.'; }
    else if (p === 0) { now = 'CV review by HR'; nx = 'Shortlist the candidate, or schedule the first interview.'; acts = [['jrShort', 'Shortlist']]; }
    else if (p === 1) {
      if (op) { var late = new Date(op.at) < new Date(); now = op.round + ' interview ' + (late ? 'is over, feedback is missing' : 'on ' + time(op) + ' with ' + op.panel.map(short).join(', ')); nx = late ? 'Give feedback to move ahead.' : 'Feedback comes after the interview.'; acts = late ? [['intFb', 'Give feedback', op.id]] : []; }
      else if (last) { var f = last.feedback[0]; now = last.round + ' interview done' + (f ? ', ' + { Recommend: 'recommended', Hold: 'on hold', 'Not recommend': 'not recommended' }[f.rec] : ''); nx = nr ? 'Take the ' + nr + ' round, or send for approval if interviews are over.' : 'All rounds are over. Send for approval.'; acts = [['jrAppr', 'Send for approval']]; if (nr) acts.unshift(['intNewFor', 'Schedule ' + nr]); }
      else { now = 'Shortlisted, no interview yet'; nx = 'Schedule the ' + (nr || 'first') + ' round.'; acts = [['intNewFor', 'Schedule interview']]; }
    }
    else if (p === 2) { now = 'Waiting for ' + apl(na.step) + ' by ' + short(na.by); var r = (o ? o.chain : mk0()).filter(function (x) { return !x.done; }); nx = r[1] ? 'Then ' + apl(r[1].step) + ' by ' + short(r[1].by) + '.' : 'This is the last approval. The offer comes next.'; acts = [['offerApprove', 'Approve']]; }
    else if (p === 3) { now = !o.status ? 'Approved, offer not issued yet' : o.status === 'Declined' ? 'The candidate declined the offer' : 'Offer ' + o.status.toLowerCase() + ', waiting for the candidate'; nx = !o.status ? 'Add the salary and issue the offer.' : 'Update the offer when the candidate replies.'; acts = [['offerEdit', o.status ? 'Update offer' : 'Issue offer']]; }
    else if (p === 4) { now = 'Offer accepted'; nx = 'Mark as selected to open the onboarding case.'; acts = [['offerToSelect', 'Mark as selected']]; }
    else if (p === 5) { now = cs ? cs.exception ? 'Onboarding stopped: ' + cs.exception : 'Onboarding: ' + cs.stage : 'Selected'; nx = cs ? 'Documents, visa, ticket and arrival are handled in Onboarding.' : ''; acts = cs ? [['openCaseFromCand', 'Open onboarding', cs.id]] : []; }
    else { now = w + ' has joined as an employee'; nx = c.empId ? 'Employee ID ' + c.empId : ''; }
    return { p: p, done: done, stop: stop, now: now, nx: nx, acts: acts, mine: mine, o: o, cs: cs, na: na, nr: nr };
  }
  function mk0() { return [['HR review', 'Sanya Patel (HR)'], ['Technical panel', 'Neha Gupta (Tech panel)'], ['Final management', 'Abhinav Sir (Mgmt)']].map(function (x) { return { step: x[0], by: x[1], done: false }; }); }
  var TICK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  function cls(j, n) { return j.stop && n === j.p ? 'stop' : j.done[n] ? 'done' : n === j.p ? 'now' : n < j.p ? 'skip' : ''; }
  /* small version for the lists */
  function stepOf(c) { var j = jr(c); return j.stop ? 'Stopped' : j.p === 2 ? apl(j.na.step) : j.p === 3 ? (j.o.status ? 'Candidate reply' : 'Issue offer') : j.p === 4 ? 'Mark as selected' : j.p === 5 ? 'Onboarding' : j.p > 5 ? 'Done' : 'Interviews'; }
  function jrMini(c) { var j = jr(c), n = Math.min(j.p, 5); return '<span class="jm" title="' + esc(PHN[n] + ': ' + j.now) + '"><span>' + PHN.map(function (x, k) { return '<i class="' + cls(j, k) + '"></i>'; }).join('') + '</span><b>' + (j.stop ? 'Stopped at ' + PHN[n].toLowerCase() : j.p > 5 ? 'Joined' : PHN[n] + (j.p === 5 && j.cs ? ' · ' + (j.cs.exception || j.cs.stage) : j.p === 1 && j.mine.length ? ' · ' + j.mine[j.mine.length - 1].round : j.p === 2 ? ' · ' + apl(j.na.step).replace(' approval', '') : '')) + '</b></span>'; }
  function jrBar(c, page) {
    var j = jr(c), at = Math.min(j.p, 5), o = j.o, chain = o ? o.chain : mk0(), subs = ['', '', '', '', '', ''];
    function it(k, t, x, a) { return '<' + (a ? 'button type="button"' + a : 'span') + ' class="ji ' + k + '"><i>' + (k === 'done' ? TICK : '') + '</i><b>' + esc(t) + '</b>' + (x ? '<small>' + esc(x) + '</small>' : '') + '</' + (a ? 'button' : 'span') + '>'; }
    subs[0] = it(j.p > 0 ? 'done' : 'now', 'CV review', c.cv || 'No CV yet');
    subs[1] = j.mine.map(function (i, n) { var f = i.feedback[0]; return it(i.status === 'Completed' ? 'done' : 'now', (n + 1) + '. ' + i.round, f ? '★ ' + (f.r.reduce(function (a, b) { return a + b; }, 0) / f.r.length).toFixed(1) : fmt(i.at).slice(0, 6), ' data-act="vacGo" data-k="int" data-id="' + i.id + '"'); }).join('') + (at === 1 && !j.stop && j.nr ? it('', (j.mine.length + 1) + '. ' + j.nr, 'not scheduled') : '') || it('', 'No interview was taken', '');
    subs[2] = chain.map(function (x, n) { return it(x.done ? 'done' : at === 2 && x.step === j.na.step ? 'now' : '', (n + 1) + '. ' + apl(x.step), short(x.by)); }).join('');
    subs[3] = it(o && o.status ? 'done' : at === 3 ? 'now' : '', '1. Issued', o && o.issued ? fmt(o.issued).slice(0, 6) : '') + it(o && o.status === 'Accepted' ? 'done' : o && o.status ? 'now' : '', '2. ' + (o && o.status === 'Declined' ? 'Declined' : 'Accepted'), o && o.salary ? K.money(o.salary) : '');
    subs[4] = it(j.done[4] ? 'done' : at === 4 ? 'now' : '', 'Employee ID', c.empId || 'after shortlisting') + it(j.cs ? 'done' : '', 'Onboarding case', j.cs ? j.cs.id : 'opens on selection');
    subs[5] = K.STAGES.map(function (x) { var a = j.cs ? K.STAGES.indexOf(j.cs.stage) : -1, n = K.STAGES.indexOf(x); return it(n < a || x === 'Joined' && a === n ? 'done' : n === a ? 'now' : '', x, ''); }).join('');
    var sh = at === 4 || at === 5 ? j.cs ? 5 : 4 : at, ac = j.acts.filter(function (a) { return !(page === 'cand' && a[0] === 'intNewFor') && !(page === 'offer' && ['offerApprove', 'offerEdit', 'offerToSelect'].indexOf(a[0]) >= 0) && !(page === 'int' && a[0] === 'intFb'); }).slice(-1);
    return '<section><div class="rec-lh"><h3>Hiring progress</h3>' + (ac.length ? btn(ac[0][0], esc(ac[0][1]), ac[0][2] || c.id).replace('hx-btn', 'hx-btn sm jr-go') : '') + '</div><div class="sl-jr mini"><div class="jr-t"><ol>' + PHN.map(function (x, n) { return '<li class="' + cls(j, n) + (n === sh ? ' see' : '') + '"><button type="button" data-act="jrSee" data-v="' + n + '"' + (n === at ? ' aria-current="step"' : '') + ' title="' + x + '" aria-label="' + x + '"><i>' + (j.done[n] ? TICK : n + 1) + '</i><span>' + (x === 'Interviews' ? 'Interview' : x === 'Onboarding' ? 'Onboard' : x) + '</span></button></li>'; }).join('') + '</ol></div><div class="jr-b"><div class="jr-n' + (j.stop ? ' stop' : '') + '"><small>' + (j.stop ? 'Stopped' : j.p > 5 ? 'Finished' : 'Now') + '</small><b>' + esc(j.now) + '</b><span>' + esc(j.nx) + '</span></div><div class="jr-s">' + subs.map(function (h, n) { return '<div' + (n === sh ? '' : ' hidden') + '>' + h + '</div>'; }).join('') + '</div>' + '</div></div></section>';
  }
  A.jrSee = function (b) { var r = b.closest('.sl-jr'), n = +b.dataset.v; r.querySelectorAll('li').forEach(function (l, i) { l.classList.toggle('see', i === n); }); r.querySelectorAll('.jr-s>div').forEach(function (d, i) { d.hidden = i !== n; }); };
  function redraw(c) { var r = K.OV && K.OV.dataset.rec; K.save(); K.render(); if (r === 'OFFER') offerView(c); else if (/^INT/.test(r || '')) interview(K.DB.interviews.find(function (x) { return x.id === r; })); else if (r) candPage(c.id); }
  A.jrShort = function (b) { A.candStatus({ dataset: { id: b.dataset.id, v: 'Shortlisted' } }); };
  A.jrAppr = function (b) { var c = K.cand(b.dataset.id); K.confirmBox('Send ' + K.cname(c) + ' for approval?', 'Interviews will be marked as finished. HR, technical and management then approve one by one.', 'Send', function () { if (c.status === 'New') oldSt({ dataset: { id: c.id, v: 'Shortlisted' } }); c.intDone = true; mk(c); c.history.push({ date: K.iso(K.today()), text: 'Interviews finished, sent for approval' }); K.audit('Sent for approval ' + c.id); K.save(); K.closeOverlay(); K.render(); A.rtab({ dataset: { v: 'offers' } }); offerView(c); K.toast('Sent for approval'); }); };

  /* ---------- candidate details in the vacancy layout ---------- */
  var CT = { id: '', t: 'details' };
  A.candTab = function (b) { CT.t = b.dataset.v; candPage(b.dataset.id); };
  A.candPen = function (b) { candForm(K.cand(b.dataset.id)); };
  function tabsOf(act, id, cur, l) { return '<div class="hx-dtabs" role="tablist">' + l.map(function (x) { var on = x[0] === cur; return '<button type="button" role="tab" aria-selected="' + on + '" class="hx-dtab' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + id + '" data-v="' + x[0] + '">' + x[1] + (x[2] ? ' (' + x[2] + ')' : '') + '</button>'; }).join('') + '</div>'; }
  function hd(h, r) { return '<div class="rec-th"><h3>' + h + '</h3>' + (r || '') + '</div>'; }
  function kvs(l) { return '<div class="hx-kv">' + l.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div>'; }
  function candPage(id) {
    var c = K.cand(id); if (!c) return; if (CT.id !== id) CT = { id: id, t: 'details' }; var v = K.vac(c.vacancy), mine = mineOf(c), L = cards3(c, v, null, false);
    var pen = '<button type="button" class="cpx-pen" data-act="candPen" data-id="' + id + '" aria-label="Edit candidate" title="Edit candidate"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg></button>';
    var docs = (c.cv ? [[c.cv, 'CV · ' + c.cvStatus]] : []).concat(mine.reduce(function (o, x) { return o.concat((x.feedback || []).filter(function (f) { return f.file; }).map(function (f) { return [f.file, 'Feedback · ' + x.round]; })); }, []), offOf(id) && offOf(id).approvalFile ? [[offOf(id).approvalFile, 'Signed approval']] : []);
    var usd = function (n) { return n ? K.money(n) : ''; };
    var html = CT.t === 'details' ? hd('Candidate details', pen) + kvs([['Company', coOf(c)], ['Vacancy', v ? v.name : 'Unlinked'], ['Date of birth', c.dob ? fmt(c.dob) : ''], ['Phone', c.phone], ['Email', c.email], ['Source', c.source], ['Total experience', (c.exp || 0) + ' years'], ['Relevant experience', (c.relExp || 0) + ' years'], ['Notice period', c.notice ? c.notice + ' days' : ''], ['Employee ID', c.empId]]) + (c.education || c.remarks ? '<div class="rec-box">' + (c.education ? '<span>Education</span><p>' + esc(c.education) + '</p>' : '') + (c.remarks ? '<span>Remarks</span><p>' + esc(c.remarks) + '</p>' : '') + '</div>' : '')
      : CT.t === 'ints' ? hd('Interviews') + intRows(mine) : CT.t === 'pay' ? hd('Salary', pen) + kvs([['Current salary', usd(c.curSal)], ['Expected salary', usd(c.expSal)], ['Offered salary', usd(c.offSal)], ['Offer status', (offOf(id) || {}).status || 'Not issued']])
      : CT.t === 'oth' ? L[2] : hd('Documents') + (docs.length ? '<div class="rec-docs">' + docs.map(function (x) { return '<div><i>' + CLIP + '</i><span><b title="' + esc(x[0]) + '">' + esc(x[0]) + '</b>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' : '<div class="rec-emp"><b>No documents yet</b><span>The CV and feedback files show here.</span></div>');
    K.drawer(esc(K.cname(c)), c.id, '<div class="hx-row">' + K.st(c.status) + (c.reason ? chip(c.reason, 'c-gray') : '') + '</div><div class="rec-tabs">' + tabsOf('candTab', id, CT.t, [['details', 'Details'], ['ints', 'Interviews', mine.length], ['pay', 'Salary'], ['docs', 'Documents', docs.length], ['oth', 'Others for this vacancy', L[3]]]) + html + '</div><div class="rec-low">' + L[0] + L[1] + jrBar(c, 'cand') + '</div>' + actList(actOf(c, mine)),
      ['Rejected', 'Backed off', 'Selected'].indexOf(c.status) >= 0 ? '' : btn('intNewFor', 'Schedule interview', id, 'pri')); K.OV.dataset.rec = id;
  }

  /* ---------- schedule interview: company, then the vacancy and the candidate of that company ---------- */
  var SI = null;
  function intForm(i, candId) {
    var x = i || { cand: candId || '', round: '', panel: [], at: '', mode: 'In person', loc: '' }, c = K.cand(x.cand), fix = !!(i || c), G = '<div class="hx-grid2">';
    K.drawer(i ? 'Reschedule interview' : 'Schedule interview', '', (fix ? '' : G + field('Company', sel('sico', [], '', 'Select', 'data-chg="siCo"'), true) + field('Vacancy', sel('siva', [], '', 'All vacancies', 'data-chg="siVa"')) + '</div>') + '<input type="hidden" name="cand" value="' + esc(x.cand) + '"><div class="hx-field sl-ppl" id="si-who"></div><div id="si-card"></div>' +
      G + field('Round', sel('round', K.M.rounds, x.round || (c && nextRound(c)) || K.M.rounds[0]), true) + field('Date and time', inp('at', x.at, 'datetime-local'), true) + '</div>' + field('Interviewer / Panel', '<div class="hx-list">' + K.M.users.map(function (u) { return '<label class="hx-check"><input type="checkbox" data-panel value="' + esc(u) + '"' + (x.panel.indexOf(u) >= 0 ? ' checked' : '') + '> ' + esc(u) + '</label>'; }).join('') + '</div>', true) + G + field('Mode', sel('mode', ['In person', 'Video', 'Phone'], x.mode)) + field('Location / link', inp('loc', x.loc)) + '</div>',
      '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="intSave">' + (i ? 'Reschedule' : 'Schedule') + '</button>');
    K.UI.intEditing = i; SI = { ov: K.OV, fix: fix, co: CO.v, va: '' }; siDraw();
  }
  function siPool() { return K.DB.candidates.filter(function (c) { return ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0; }); }
  function siDraw() {
    var o = SI.ov, id = o.querySelector('[name="cand"]').value, c = K.cand(id), q = function (n) { return o.querySelector(n); };
    if (!SI.fix) {
      var cs = CO.list(), none = siPool().some(function (x) { return !coOf(x); }); q('[name="sico"]').innerHTML = K.opts(cs.concat(none ? [['__none', 'No company yet']] : []), SI.co, 'Company*');
      q('[name="siva"]').innerHTML = K.opts(K.DB.vacancies.filter(function (v) { return live(v) && v.status !== 'Closed' && (!SI.co || v.company === SI.co); }).map(function (v) { return [v.id, v.name]; }), SI.va, 'Vacancy');
      q('#si-who').innerHTML = window.SLPeople.field('Candidate*', c ? [{ id: c.id, name: K.cname(c) }] : [], 'siAdd', 'siDrop') + '<span class="hx-err" data-err="Candidate"></span>';
    } else q('#si-who').remove && q('#si-who') && q('#si-who').remove();
    var card = q('#si-card'); if (!c) card.innerHTML = ''; else { var j = jr(c), v = K.vac(c.vacancy); card.innerHTML = '<div class="as-card si"><span class="av">' + ini(K.cname(c)) + '</span><span><b>' + esc(K.cname(c)) + '</b><small>' + esc([c.id, v ? v.name : 'Unlinked', coOf(c)].filter(Boolean).join(' · ')) + '</small><small>' + esc(j.mine.length ? 'Rounds so far: ' + j.mine.map(function (i) { return i.round + (i.status === 'Completed' ? ' (done)' : ''); }).join(', ') : 'This is the first round') + '</small></span>' + K.st(c.status) + '</div>'; }
    K.enhance(o);
  }
  function siPut(id) { var o = SI.ov, c = K.cand(id); o.querySelector('[name="cand"]').value = id || ''; if (c) { SI.co = coOf(c) || '__none'; SI.va = c.vacancy || ''; var r = nextRound(c); if (r) o.querySelector('[name="round"]').value = r; } siDraw(); }
  C.siCo = function (t) { SI.co = t.value; SI.va = ''; siPut(''); }; C.siVa = function (t) { SI.va = t.value; var c = K.cand(SI.ov.querySelector('[name="cand"]').value); if (c && SI.va && c.vacancy !== SI.va) return siPut(''); siDraw(); };
  A.siDrop = function () { siPut(''); };
  A.siAdd = function () {
    if (!SI.co) { K.setErr(SI.ov, 'Company', 'Choose the company first'); return; } K.clearErr(SI.ov);
    window.SLPeople.open({ title: 'Select candidate', ph: 'Search name or ID', unit: 'Candidates', single: true, picked: [SI.ov.querySelector('[name="cand"]').value].filter(Boolean), people: siPool().filter(function (c) { return (SI.co === '__none' ? !coOf(c) : coOf(c) === SI.co) && (!SI.va || c.vacancy === SI.va); }).map(function (c) { var j = jr(c); return { id: c.id, name: K.cname(c), sub: c.id + ' · ' + j.now, tag: (K.vac(c.vacancy) || {}).position || 'Unlinked' }; }), done: function (l) { siPut(l[0]); } });
  };

  /* interview details: same layout as the vacancy page */
  var IT = { id: '', t: 'details' };
  A.intTab = function (b) { IT.t = b.dataset.v; interview(K.DB.interviews.find(function (x) { return x.id === b.dataset.id; })); };
  function interview(i) {
    var D = K.DB, c = K.cand(i.cand) || {}, v = K.vac(c.vacancy), open = i.status === 'Scheduled' || i.status === 'Rescheduled', tm = String(i.at).slice(11, 16), days = K.daysUntil(i.at), fb = i.feedback || [], late = open && new Date(i.at) < new Date();
    if (IT.id !== i.id) IT = { id: i.id, t: 'details' };
    function t(l, b) { return '<div><span>' + l + '</span><b>' + esc(b || '-') + '</b></div>'; }
    function head(h, r) { return '<div class="rec-th"><h3>' + h + '</h3>' + (r || '') + '</div>'; }
    function none(h, p) { return '<div class="rec-emp"><b>' + h + '</b><span>' + p + '</span></div>'; }
    function btn(a, l, id, k) { return '<button type="button" class="hx-btn' + (k ? ' ' + k : '') + '" data-act="' + a + '" data-id="' + (id || i.id) + '">' + l + '</button>'; }
    function usd(n) { return n ? 'USD ' + Number(n).toLocaleString('en-US') : ''; }
    function ago(d) { return d === 0 ? 'Today' : d > 0 ? 'In ' + d + (d === 1 ? ' day' : ' days') : -d + (d === -1 ? ' day' : ' days') + ' ago'; }
    function ini(n) { return esc(n.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
    var mine = D.interviews.filter(function (x) { return x.cand === i.cand; }).sort(function (a, b) { return a.at < b.at ? -1 : 1; }), can = ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0;
    var docs = (c.cv ? [{ f: c.cv, k: 'CV', w: K.cname(c), g: 'cand', id: c.id }] : []).concat(mine.reduce(function (o, x) { return o.concat((x.feedback || []).filter(function (f) { return f.file; }).map(function (f) { return { f: f.file, k: 'Feedback attachment', w: x.round, g: 'int', id: x.id }; })); }, []), v ? (v.attachments || []).map(function (a) { return { f: a, k: 'Vacancy file', w: v.name, g: 'vac', id: v.id }; }) : []);
    var L3 = cards3(c, v, i, open);
    var TB = [['details', 'Details'], ['cand', 'Candidate'], ['fb', 'Feedback', fb.length], ['docs', 'Documents', docs.length], ['oth', 'Others for this vacancy', L3[3]]];
    var pen = open ? '<button type="button" class="cpx-pen" data-act="intRes" data-id="' + i.id + '" aria-label="Reschedule interview" title="Reschedule interview"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg></button>' : '';
    var html = IT.t === 'details' ? head('Interview details', pen) + '<div class="hx-kv">' + t('Round', i.round) + t('Date and time', fmt(i.at) + (tm ? ', ' + tm : '')) + t('Interviewer / Panel', i.panel.join(', ')) + t('Mode', i.mode) + t('Location / link', i.loc) + t('Vacancy', v ? v.name : 'Unlinked') + t('Position', v && v.position) + t('Vacancy owner', v && v.owner) + '</div>'
      : IT.t === 'cand' ? head('Candidate details') + '<div class="hx-kv">' + t('Candidate', K.cname(c)) + t('Candidate ID', c.id) + t('Status', c.status) + t('Source', c.source) + t('Total experience', (c.exp || 0) + ' years') + t('Relevant experience', (c.relExp || 0) + ' years') + t('Notice period', c.notice ? c.notice + ' days' : '') + t('Expected salary', usd(c.expSal)) + t('Phone', c.phone) + t('Email', c.email) + '</div>' + (c.education || c.remarks ? '<div class="rec-box">' + (c.education ? '<span>Education</span><p>' + esc(c.education) + '</p>' : '') + (c.remarks ? '<span>Remarks</span><p>' + esc(c.remarks) + '</p>' : '') + '</div>' : '')
      : IT.t === 'fb' ? (fb.length ? '<div class="rec-fb">' + fbHtml(i) + '</div>' : head('Feedback') + none(open ? 'No feedback yet' : 'No feedback was given', open ? 'Use Give feedback on top after the interview.' : 'This interview is ' + i.status.toLowerCase() + '.'))
      : IT.t === 'oth' ? L3[2] : head('Documents') + (docs.length ? '<div class="rec-docs">' + docs.map(function (x) { return '<div><i>' + CLIP + '</i><span><b title="' + esc(x.f) + '">' + esc(x.f) + '</b>' + esc(x.k + ' · ' + x.w) + '</span></div>'; }).join('') + '</div>' : none('No documents yet', 'The CV, feedback attachments and vacancy files show here.'));
    var rounds = L3[0], score = L3[1], act = actOf(c, mine);
    var body = '<div class="hx-row">' + K.st(i.status) + (open && !late ? chip(ago(days), 'c-navy') : '') + '</div><div class="rec-tabs"><div class="hx-dtabs" role="tablist">' + TB.map(function (x) { var on = x[0] === IT.t; return '<button type="button" role="tab" aria-selected="' + on + '" class="hx-dtab' + (on ? ' on' : '') + '" data-act="intTab" data-id="' + i.id + '" data-v="' + x[0] + '">' + x[1] + (x[2] ? ' (' + x[2] + ')' : '') + '</button>'; }).join('') + '</div>' + html + '</div>' +
      '<div class="rec-low">' + rounds + score + jrBar(c, 'int') + '</div>' + actList(act);
    K.drawer(esc(K.cname(c)), i.id, body, '<span hidden data-id="' + i.id + '"></span>' + btn('candView', 'Open candidate', c.id) + (open ? btn('intFb', 'Give feedback', '', 'pri') : ''));
    K.OV.dataset.rec = i.id;
  }

  /* ---------- interviews list ---------- */
  var IL = { q: '', st: '', rd: '', oq: '', os: '', oa: '' };
  function recChip(i) { var f = i.feedback && i.feedback[0]; return f ? chip(f.rec, f.rec === 'Recommend' ? 'c-green' : f.rec === 'Hold' ? 'c-amber' : 'c-red') : '-'; }
  function time(i) { var t = String(i.at).slice(11, 16); return fmt(i.at) + (t ? ', ' + t : ''); }
  function typed(k) { K.INPUTS['rl_' + k] = function (t) { IL[k] = t.value; var p = t.selectionStart; K.render(); var n = K.ROOT.querySelector('[data-inp="rl_' + k + '"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } }; }
  ['q', 'oq'].forEach(typed); ['st', 'rd', 'os', 'oa'].forEach(function (k) { C['rl_' + k] = function (t) { IL[k] = t.value; K.render(); }; });
  function pick(k, l, all) { return '<select class="hx-select" data-chg="rl_' + k + '">' + K.opts(l, IL[k], all) + '</select>'; }
  function has(q, a) { return !q || K.norm(a.join(' ')).indexOf(K.norm(q)) >= 0; }
  function dots(a, id) { return '<td><button class="hx-dots" data-act="' + a + '" data-id="' + id + '" aria-label="Actions">&middot;&middot;&middot;</button></td>'; }
  function intList() {
    var l = K.DB.interviews.filter(function (i) { var c = K.cand(i.cand) || {}, v = K.vac(c.vacancy) || {}; return CO.cand(c) && (!IL.st || i.status === IL.st) && (!IL.rd || i.round === IL.rd) && has(IL.q, [c.id, c.first, c.last, v.name, i.panel.join(' ')]); }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    return '<section class="hx-sec" data-list="Interview List"><div class="hx-sec-h"><p class="hx-sec-t">Interview schedule</p></div><div class="hx-sec-b"><div class="hx-toolbar"><input class="hx-input" placeholder="Search candidate, ID, panel" value="' + esc(IL.q) + '" data-inp="rl_q">' + pick('st', ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'], 'All statuses') + pick('rd', K.M.rounds || [], 'All rounds') + CO.sel() + '</div>' + (l.length ? '<table class="hx-table"><thead><tr><th>Candidate ID</th><th>Candidate</th><th>Vacancy</th><th>Round</th><th>Interviewer / Panel</th><th>Date and time</th><th>Mode</th><th>Location / link</th><th>Status</th><th>Recommendation</th><th></th></tr></thead><tbody>' + l.map(function (i) {
      var c = K.cand(i.cand) || {}; return '<tr class="click" data-act="intView" data-id="' + i.id + '"><td>' + c.id + '</td><td><b>' + esc(K.cname(c)) + '</b></td><td>' + esc((K.vac(c.vacancy) || {}).name || 'Unlinked') + '</td><td>' + esc(i.round) + '</td><td>' + esc(i.panel.join(', ')) + '</td><td>' + time(i) + '</td><td>' + esc(i.mode || '-') + '</td><td>' + esc(i.loc || '-') + '</td><td>' + K.st(i.status) + '</td><td>' + recChip(i) + '</td>' + dots('intMenu', i.id) + '</tr>';
    }).join('') + '</tbody></table>' : '<div class="hx-empty">No interviews here.</div>') + '</div></section>';
  }
  /* interviews of one candidate, on the candidate page */
  function intRows(l) {
    return l.length ? '<div class="sl-tbl"><table class="hx-table"><thead><tr><th>Interview ID</th><th>Round</th><th>Interviewer / Panel</th><th>Date and time</th><th>Mode</th><th>Location / link</th><th>Average rating</th><th>Recommendation</th><th>Status</th><th></th></tr></thead><tbody>' + l.map(function (i) { var f = i.feedback[0]; return '<tr class="click" data-act="intView" data-id="' + i.id + '"><td>' + i.id + '</td><td><b>' + esc(i.round) + '</b></td><td>' + esc(i.panel.join(', ')) + '</td><td>' + time(i) + '</td><td>' + esc(i.mode || '-') + '</td><td>' + esc(i.loc || '-') + '</td><td>' + (f ? (f.r.reduce(function (a, b) { return a + b; }, 0) / f.r.length).toFixed(1) + ' / 5' : '-') + '</td><td>' + recChip(i) + '</td><td>' + K.st(i.status) + '</td>' + dots('intMenu', i.id) + '</tr>'; }).join('') + '</tbody></table></div>' : '<p class="cpx-none">No interviews yet.</p>';
  }

  /* ---------- decision and offer ---------- */
  function offOf(id) { return K.DB.offers.find(function (o) { return o.cand === id; }); }
  function mk(c) { var o = offOf(c.id); if (!o) { o = { cand: c.id, chain: [['HR review', 'Sanya Patel (HR)'], ['Technical panel', 'Neha Gupta (Tech panel)'], ['Final management', 'Abhinav Sir (Mgmt)']].map(function (x) { return { step: x[0], by: x[1], done: false, comment: '' }; }), salary: '', issued: '', notes: '', status: '', approvalFile: '' }; K.DB.offers.push(o); K.save(); } return o; }
  function nextOf(o) { return o && o.chain.find(function (s) { return !s.done; }); }
  function appr(o) { return !o || !o.chain.some(function (s) { return s.done; }) ? 'Not started' : nextOf(o) ? 'In progress' : 'Approved'; }
  function ap(o) { var a = appr(o); return chip(a, a === 'Approved' ? 'c-green' : a === 'In progress' ? 'c-amber' : 'c-gray'); }
  function offerList() {
    var l = K.DB.candidates.filter(function (c) { return c.status === 'Selected' || jr(c).p >= 2; }).filter(function (c) { var o = offOf(c.id); return CO.cand(c) && (!IL.oa || appr(o) === IL.oa) && (!IL.os || (IL.os === 'Not issued' ? !(o && o.status) : o && o.status === IL.os)) && has(IL.oq, [c.id, c.first, c.last, (K.vac(c.vacancy) || {}).name]); });
    return '<section class="hx-sec" data-list="Offer List"><div class="hx-sec-h"><p class="hx-sec-t">Decision and offer</p></div><div class="hx-sec-b"><div class="hx-toolbar"><input class="hx-input" placeholder="Search candidate, ID, vacancy" value="' + esc(IL.oq) + '" data-inp="rl_oq">' + pick('oa', ['Not started', 'In progress', 'Approved'], 'All approvals') + pick('os', ['Not issued', 'Issued', 'Negotiating', 'Accepted', 'Declined'], 'All offer statuses') + CO.sel() + '</div>' + (l.length ? '<table class="hx-table"><thead><tr><th>Candidate ID</th><th>Employee ID</th><th>Candidate</th><th>Vacancy</th><th>Stage</th><th>Candidate status</th><th>Approved salary</th><th>Next step</th><th>Offer status</th><th></th></tr></thead><tbody>' + l.map(function (c) {
      var o = offOf(c.id), n = o ? nextOf(o) : { step: 'HR review', by: 'Sanya Patel (HR)' }; return '<tr class="click" data-act="offerOpen" data-id="' + c.id + '"><td>' + c.id + '</td><td>' + (c.empId || '-') + '</td><td><b>' + esc(K.cname(c)) + '</b></td><td>' + esc((K.vac(c.vacancy) || {}).name || 'Unlinked') + '</td><td>' + jrMini(c) + '</td><td>' + K.st(c.status) + '</td><td>' + (o && o.salary ? K.money(o.salary) : '-') + '</td><td>' + esc(stepOf(c)) + '</td><td>' + (o && o.status ? K.st(o.status) : '-') + '</td>' + dots('offerMenu', c.id) + '</tr>';
    }).join('') + '</tbody></table>' : '<div class="hx-empty">Nobody is here yet. When the interviews are over, use Send for approval on the candidate page.</div>') + '</div></section>';
  }
  function canSel(c, o) { return !nextOf(o) && ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0; }
  A.offerMenu = function (b, e) {
    e.stopPropagation(); var c = K.cand(b.dataset.id), o = mk(c), n = nextOf(o), it = [{ label: 'View', fn: function () { offerView(c); } }];
    if (n) it.push({ label: 'Give ' + apl(n.step), fn: function () { approve(c); } }); it.push({ label: 'Edit offer', fn: function () { offerForm(c); } }); if (canSel(c, o)) it.push({ label: 'Mark as selected', fn: function () { K.selectFlow(c); } });
    it.push({ label: 'Open candidate', fn: function () { A.candView({ dataset: { id: c.id } }); } }); K.menu(b, it);
  };
  A.offerOpen = function (b) { offerView(K.cand(b.dataset.id)); };
  var OT = { id: '', t: 'offer' };
  A.offTab = function (b) { OT.t = b.dataset.v; offerView(K.cand(b.dataset.id)); };
  function offerView(c) {
    var o = mk(c), v = K.vac(c.vacancy) || {}, n = nextOf(o), mine = mineOf(c), L = cards3(c, K.vac(c.vacancy), null, false); if (OT.id !== c.id) OT = { id: c.id, t: 'offer' };
    var html = OT.t === 'offer' ? hd('Offer details') + kvs([['Company', coOf(c)], ['Vacancy', v.name || 'Unlinked'], ['Department', v.dept], ['Expected salary', c.expSal ? K.money(c.expSal) : ''], ['Approved salary', o.salary ? K.money(o.salary) : ''], ['Offer status', o.status || 'Not issued'], ['Offer issued date', o.issued ? fmt(o.issued) : ''], ['Signed approval file', o.approvalFile]])
      : OT.t === 'oth' ? L[2] : OT.t === 'notes' ? hd('Negotiation notes') + (o.notes ? '<div class="rec-box"><p>' + esc(o.notes) + '</p></div>' : '<div class="rec-emp"><b>No notes yet</b><span>Add them with Edit offer.</span></div>')
      : hd('Interview results') + intRows(mine);
    var ap3 = '<section><div class="rec-lh"><h3>Approvals</h3><em>' + o.chain.filter(function (s) { return s.done; }).length + ' of ' + o.chain.length + ' done</em></div><div class="rec-next ap3">' + o.chain.map(function (s, k) { return '<div class="as-p ' + (s.done ? 'done' : s === n ? 'now' : '') + '"><i>' + (s.done ? TICK : k + 1) + '</i><span><b>' + esc(apl(s.step)) + '</b>' + esc(short(s.by) + (s.comment ? ' · ' + s.comment : '')) + '</span><em>' + (s.done ? (s.at ? fmt(s.at).slice(0, 6) : 'Approved') : s === n ? 'Waiting' : 'Later') + '</em></div>'; }).join('') + '</div></section>';
    K.drawer(esc(K.cname(c)), c.id, '<div class="hx-row">' + K.st(c.status) + '</div><div class="rec-tabs">' + tabsOf('offTab', c.id, OT.t, [['offer', 'Offer'], ['ints', 'Interview results', mine.length], ['notes', 'Notes'], ['oth', 'Others for this vacancy', L[3]]]) + html + '</div><div class="rec-low">' + ap3 + L[1] + jrBar(c, 'offer') + '</div>' + actList(actOf(c, mine)),
      btn('offerEdit', 'Edit offer', c.id) + (n ? btn('offerApprove', 'Approve', c.id, 'pri') : canSel(c, o) ? btn('offerToSelect', 'Mark as selected', c.id, 'pri') : ''));
    K.OV.dataset.rec = 'OFFER';
  }
  function back(c) { var on = K.OV && K.OV.dataset.rec === 'OFFER'; K.save(); K.render(); if (on) offerView(c); else if (K.OV && K.OV.dataset.rec) redraw(c); }
  function approve(c) {
    var o = mk(c), n = nextOf(o); if (!n) return; K.modal(apl(n.step), '<p class="cpx-sub">' + esc(K.cname(c)) + ' · ' + esc(n.by) + '</p>' + field('Comment', K.ta('dc', '')), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Approve</button>');
    var md = K.MD; K.UI.mok = function () { n.done = true; n.at = K.iso(K.today()); n.comment = md.querySelector('[name="dc"]').value.trim(); c.history.push({ date: n.at, text: apl(n.step) + ' given' }); K.audit('Offer step approved: ' + n.step + ' for ' + c.id); back(c); K.toast(apl(n.step) + ' done'); };
  }
  A.offerApprove = function (b) { approve(K.cand(b.dataset.id)); };
  A.offerEdit = function (b) { offerForm(K.cand(b.dataset.id)); };
  function offerForm(c) {
    var o = mk(c); K.modal('Edit offer', '<div class="hx-grid2">' + field('Approved salary (USD)', inp('salary', o.salary, 'number'), true) + field('Offer status', sel('status', ['Issued', 'Negotiating', 'Accepted', 'Declined'], o.status, 'Not issued')) + '</div><div class="hx-grid2">' + field('Offer issued date', inp('issued', o.issued, 'date')) + field('Signed approval', K.fileInp('approvalFile', o.approvalFile)) + '</div>' + field('Negotiation notes', K.ta('notes', o.notes)), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    var md = K.MD; K.UI.mok = function () { var f = K.formData(md.querySelector('.hx-modal')); K.clearErr(md); if (!(+f.salary > 0)) { K.setErr(md, 'Approved salary (USD)', 'Enter the salary'); return false; } if (f.status && !f.issued) { K.setErr(md, 'Offer issued date', 'Required once the offer is issued'); return false; } Object.assign(o, { salary: f.salary, issued: f.issued, status: f.status, notes: f.notes, approvalFile: f.approvalFile }); c.offSal = f.salary; K.audit('Offer saved for ' + c.id); back(c); K.toast('Offer saved'); };
  }

  /* ---------- candidate form in steps ---------- */
  var CS = ['Personal', 'CV and experience', 'Salary'], CN = [[['company', 'Company'], ['first', 'First name'], ['last', 'Last name'], ['dob', 'Date of birth'], ['phone', 'Phone'], ['email', 'Email']], [['cvStatus', 'CV status']], []], CF = null;
  function candForm(c) {
    K.UI.candSaved = null; var x = c || { first: '', last: '', dob: '', vacancy: '', cv: '', cvStatus: 'Pending', phone: '', email: '', education: '', exp: '', relExp: '', source: '', notice: '', curSal: '', expSal: '', offSal: '', remarks: '' }, G = '<div class="hx-grid2">';
    var co = coOf(x) || CO.v, sld = !!c && c.status === 'Selected', req = !c || sld, vs = csVac(co, x.vacancy, sld, req);
    var st = [field('Company', sel('company', CO.list(), co, 'Select', 'data-chg="csCo"'), true) + field('Vacancy', sel('vacancy', vs, x.vacancy, 'Select', 'data-chg="csVa"'), req) + '<p class="rec-none cs-n" id="cs-n" role="status" hidden></p>' + G + field('First name', inp('first', x.first), true) + field('Last name', inp('last', x.last), true) + '</div>' + G + field('Date of birth', inp('dob', x.dob, 'date'), true) + field('Phone', inp('phone', x.phone, 'tel'), true) + '</div>' + field('Email', inp('email', x.email, 'email'), true) + field('Education', K.ta('education', x.education)),
      field('Source', sel('source', K.M.sources || [], x.source, 'Select')) + G + field('CV', K.fileInp('cv', x.cv)) + field('CV status', sel('cvStatus', ['Received', 'Pending'], x.cvStatus), true) + '</div>' + G + field('Total experience', inp('exp', x.exp, 'number')) + field('Relevant experience', inp('relExp', x.relExp, 'number')) + '</div>' + field('Notice period (days)', inp('notice', x.notice, 'number')),
      G + field('Current salary (USD)', inp('curSal', x.curSal, 'number')) + field('Expected salary (USD)', inp('expSal', x.expSal, 'number')) + '</div>' + field('Offered salary (USD)', inp('offSal', x.offSal, 'number')) + field('Remarks', K.ta('remarks', x.remarks))];
    K.drawer(c ? 'Edit ' + esc(K.cname(c)) : 'Add candidate', '', '<ol class="sl-steps">' + CS.map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>' + st.map(function (h, i) { return '<div class="rec-st" data-st="' + i + '">' + h + '</div>'; }).join(''), '<button class="hx-btn" data-act="csBack">Cancel</button><button class="hx-btn pri" data-act="csNext">Next</button>');
    K.UI.candEditing = c; CF = { ov: K.OV, n: 0, c: c, sld: sld, req: req }; csNote(); step(0);
  }
  /* open vacancies of the company. A new candidate always needs one; a selected candidate must keep one that still has room */
  function csVac(co, cur, sld, req) {
    var l = K.DB.vacancies.filter(function (v) { return v.id === cur || (!v.deleted && v.status !== 'Closed' && v.status !== 'On hold' && (!co || v.company === co) && (!sld || K.filled(v) < v.openings)); }).map(function (v) { var n = v.openings - K.filled(v); return [v.id, v.name + ' (' + (v.status !== 'Open' ? v.status : n > 0 ? n + ' left' : 'Full') + ')']; });
    return req || !l.length ? l : l.concat([['none', 'No vacancy (talent pool)']]);
  }
  function csNote() { var o = CF.ov, n = o.querySelector('#cs-n'), co = o.querySelector('[name="company"]').value, no = !!co && !csVac(co, '', CF.sld, CF.req).length; n.hidden = !no; n.innerHTML = no ? 'No open vacancy in ' + esc(co) + '. ' + (CF.req ? '' : 'You can leave this empty, or ') + '<button type="button" class="rec-new" data-act="csNewVac">' + (CF.req ? 'Create vacancy' : 'create one now') + '</button>' : ''; }
  /* make a vacancy in the middle of another form: what was typed there is kept, and both Save and Back return to it */
  function detour(ov, company, reopen) {
    var keep = K.formData(ov.querySelector('.hx-drawer-b')), done = K.UI.candSaved;
    function go(v) { reopen(keep, v); K.UI.candSaved = done; }
    form(null, { company: company || '' }, function (v) { go(v); }); var b = K.OV.querySelector('.hx-drawer-f [data-act="close"]'); b.dataset.act = 'vfBack'; b.textContent = 'Back'; A.vfBack = function () { go(null); };
  }
  function refill(ov, f, skip) { Object.keys(f).forEach(function (k) { var e = ov.querySelector('[name="' + k + '"]'); if (e && skip.indexOf(k) < 0 && f[k] != null) e.value = f[k]; }); K.enhance(ov); }
  A.csNewVac = function () { var c = CF.c; detour(CF.ov, CF.ov.querySelector('[name="company"]').value, function (f, v) { candForm(c); refill(CF.ov, f, ['company', 'vacancy']); var co = v ? v.company : f.company; CF.ov.querySelector('[name="company"]').value = co; csFill(co, v ? v.id : ''); }); };
  function csFill(co, id) { var s = CF.ov.querySelector('[name="vacancy"]'); s.innerHTML = K.opts(csVac(co, id, CF.sld, CF.req), id, CF.req ? 'Vacancy*' : 'Vacancy'); csNote(); K.enhance(CF.ov); }
  C.csCo = function (t) { var id = CF.ov.querySelector('[name="vacancy"]').value, v = K.vac(id); csFill(t.value, v && v.company === t.value ? id : ''); };
  C.csVa = function (t) { var v = K.vac(t.value), c = CF.ov.querySelector('[name="company"]'); K.clearErr(CF.ov); if (v && c.value !== v.company) { c.value = v.company; csFill(v.company, v.id); } };
  function step(n) {
    CF.n = n; var o = CF.ov; o.querySelectorAll('.rec-st').forEach(function (d) { d.hidden = +d.dataset.st !== n; }); o.querySelectorAll('.sl-steps li').forEach(function (l, i) { l.className = i < n ? 'done' : i === n ? 'on' : ''; if (i === n) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    o.querySelector('[data-act="csBack"]').textContent = n ? 'Back' : 'Cancel'; o.querySelector('[data-act="csNext"]').textContent = n < 2 ? 'Next' : CF.c ? 'Save' : 'Create'; o.querySelector('.hx-drawer-b').scrollTop = 0;
  }
  function stepOk(n) {
    var f = K.formData(CF.ov.querySelector('.hx-drawer-b')), ok = true; K.clearErr(CF.ov);
    CN[n].forEach(function (p) { if (!String(f[p[0]] || '').trim()) { K.setErr(CF.ov, p[1], 'Required'); ok = false; } });
    if (!n && CF.req && !K.vac(f.vacancy)) { K.setErr(CF.ov, 'Vacancy', CF.sld ? 'A selected candidate needs a vacancy' : 'Choose a vacancy'); ok = false; }
    if (!n && f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) { K.setErr(CF.ov, 'Email', 'Enter a valid email'); ok = false; } if (!n && f.dob && f.dob >= K.iso(K.today())) { K.setErr(CF.ov, 'Date of birth', 'Must be a past date'); ok = false; } return ok;
  }
  A.csBack = function () { if (CF.n) step(CF.n - 1); else K.closeOverlay(); };
  A.csNext = function () { for (var i = 0; i <= CF.n; i++) if (!stepOk(i)) return step(i); if (CF.n < 2) step(CF.n + 1); else { var s = CF.ov.querySelector('[name="vacancy"]'); if (s.value === 'none') s.value = ''; A.candSave(); } };

  /* ---------- candidate status: any status can be chosen at any time ---------- */
  var ALLST = ['New', 'Shortlisted', 'On hold', 'Selected', 'Rejected', 'Backed off'], oldSt = A.candStatus;
  function caseFor(c) { return K.DB.cases.find(function (x) { return x.cand === c.id; }); }
  /* a case nobody has worked on yet can go away with the selection; one with files or costs is kept in Exceptions */
  function untouched(cs) { return cs.stage === 'Docs pending' && !(cs.expenses || []).length && !(cs.docs || []).some(function (d) { return d.file; }) && !(cs.contract || {}).copy; }
  function caseText(cs) { return 'The onboarding case ' + cs.id + (untouched(cs) ? ' is still empty, so it will be removed.' : ' will move to Exceptions, its files and costs stay saved.'); }
  /* the link was made only by the selection that is now undone */
  function freed(c) { return !!c.selLink && c.selLink === c.vacancy; }
  function unselect(c) {
    var cs = caseFor(c); if (cs && cs.stage === 'Joined') return K.toast(K.cname(c) + ' has already joined as an employee', true);
    var m = (c.history || []).map(function (h) { return /^Status (.+) → Selected/.exec(h.text); }).filter(Boolean).pop(), was = m && m[1] !== 'Selected' && ALLST.indexOf(m[1]) >= 0 && ['Rejected', 'Backed off'].indexOf(m[1]) < 0 ? m[1] : 'Shortlisted'; toStatus(c, was, true);
  }
  function toStatus(c, to, un) {
    var cs = caseFor(c), open = c.status === 'Selected' && cs && !cs.exception, b = { dataset: { id: c.id, v: to } };
    if (open && cs.stage === 'Joined') return K.toast(K.cname(c) + ' has already joined as an employee', true);
    function stopCase() { if (!open || to === 'Backed off') return; if (to !== 'Rejected' && untouched(cs)) { K.DB.cases.splice(K.DB.cases.indexOf(cs), 1); K.audit('Removed empty case ' + cs.id + ', selection undone'); var v = K.vac(c.vacancy); if (freed(c)) { c.vacancy = null; c.selLink = ''; c.history.push({ date: K.iso(K.today()), text: 'Vacancy link removed' }); } if (v) K.refreshVacancy(v); K.save(); K.render(); return; } cs.exception = 'Cancelled'; cs.excLog.push({ date: K.iso(K.today()), text: 'Cancelled, candidate moved to ' + to }); cs.history.push({ date: K.iso(K.today()), text: 'Candidate moved to ' + to + ', case cancelled' }); K.save(); K.render(); }
    if (['Rejected', 'On hold', 'Backed off'].indexOf(to) >= 0) {
      oldSt(b); if (!open) return; var m = K.UI.mok; K.MD.querySelector('.hx-mh').insertAdjacentHTML('afterend', '<p class="cpx-sub">' + (to === 'On hold' ? caseText(cs) : 'The onboarding case ' + cs.id + ' will move to Exceptions.') + '</p>'); K.UI.mok = function () { var r = m(); if (r !== false) stopCase(); return r; }; return;
    }
    if (un && !open) return K.confirmBox('Unselect ' + K.cname(c) + '?', 'The status will go back to ' + to + '.', 'Unselect', function () { oldSt(b); });
    if (to === 'Selected') return oldSt(b);
    if (open) return K.confirmBox(un ? 'Unselect ' + K.cname(c) + '?' : 'Move back to ' + to + '?', 'The status will go back to ' + to + '. ' + caseText(cs) + (freed(c) && untouched(cs) ? ' The candidate will be unlinked from the vacancy again.' : ''), un ? 'Unselect' : 'Change status', function () { oldSt(b); stopCase(); });
    if (c.status === 'Rejected' || c.status === 'Backed off') return K.confirmBox('Reopen this candidate?', K.cname(c) + ' is ' + c.status + (c.reason ? ' (' + c.reason + ')' : '') + '. The status will change to ' + to + '.', 'Change status', function () { oldSt(b); });
    oldSt(b);
  }
  /* ---------- candidates list: linked to a vacancy, or added without one ---------- */
  var CR = null;
  function chip(t, k) { return '<span class="hx-chip ' + k + '">' + esc(t) + '</span>'; }
  function candList(S, flow) {
    CR = S; var DB = K.DB, q = K.norm(S.cq);
    function hit(c, un) { return !c.vacancy === un && (!S.cstatus || c.status === S.cstatus) && CO.cand(c) && (un || !S.cvac || c.vacancy === S.cvac) && (!q || K.norm(K.cname(c) + c.id + (c.empId || '') + c.phone + c.email).indexOf(q) >= 0); }
    var L = [false, true].map(function (u) { return DB.candidates.filter(function (c) { return hit(c, u); }); }), un = !!S.unlinked, list = L[+un], n = L[+!un].length;
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Candidates</p><div class="hx-tabs" role="tablist">' + [['', 'Linked candidates'], ['1', 'Unlinked candidates']].map(function (t, i) { var on = +un === i; return '<button type="button" role="tab" aria-selected="' + on + '" class="hx-tab' + (on ? ' on' : '') + '" data-act="candLk" data-v="' + t[0] + '">' + t[1] + ' (' + L[i].length + ')</button>'; }).join('') + '</div></div><div class="hx-sec-b"><div class="hx-toolbar"><input class="hx-input" placeholder="Search name, ref, phone" value="' + esc(S.cq) + '" data-inp="cq"><select class="hx-select" data-chg="cstatus">' + K.opts(Object.keys(flow), S.cstatus, 'All statuses') + '</select>' + (un ? '' : '<select class="hx-select" data-chg="cvac">' + K.opts(DB.vacancies.filter(live).map(function (v) { return [v.id, v.name]; }), S.cvac, 'All vacancies') + '</select>') + CO.sel() + '</div>' +
      (list.length ? '<table class="hx-table"><thead><tr><th>Candidate ID</th><th>Employee ID</th><th>Candidate</th>' + '<th>' + (un ? 'Company' : 'Vacancy') + '</th><th>Stage</th><th>CV</th><th>Experience</th><th>Source</th><th>Status</th><th>Status date</th><th></th></tr></thead><tbody>' + list.map(function (c) {
        return '<tr class="click" data-act="candView" data-id="' + c.id + '"><td>' + c.id + '</td><td>' + esc(c.empId || '-') + '</td><td><b>' + esc(K.cname(c)) + '</b></td>' + '<td>' + esc((un ? c.company : (K.vac(c.vacancy) || {}).name) || '-') + '</td><td>' + jrMini(c) + '</td><td>' + K.st(c.cvStatus) + '</td><td>' + esc(c.exp || 0) + ' yrs</td><td>' + esc(c.source || '-') + '</td><td>' + K.st(c.status) + '</td><td>' + fmt(c.statusDate) + '</td><td><button class="hx-dots" data-act="candMenu" data-id="' + c.id + '" aria-label="Actions"></button></td></tr>';
      }).join('') + '</tbody></table>' : '<div class="hx-empty">' + (n ? 'No match here. ' + n + (n === 1 ? ' match' : ' matches') + ' in ' + (un ? 'Linked' : 'Unlinked') + ' candidates.' : S.cq || S.cstatus ? 'No candidates match these filters.' : un ? 'Every candidate is linked to a vacancy.' : 'No candidates yet.') + '</div>') + '</div></section>';
  }
  A.candLk = function (b) { CR.unlinked = !!b.dataset.v; K.render(); };
  /* asked when a candidate without an open vacancy is selected */
  function askVacancy(c) {
    var old = K.vac(c.vacancy), dept = (old || {}).dept, l = K.DB.vacancies.filter(function (v) { return live(v) && (v.status === 'Open' || v.status === 'Filled'); }).map(function (v) { return { v: v, n: v.openings - K.filled(v) }; });
    l.sort(function (a, b) { return (b.n > 0) - (a.n > 0) || (b.v.company === c.company) - (a.v.company === c.company) || (b.v.dept === dept) - (a.v.dept === dept); });
    K.modal('Which vacancy is ' + esc(K.cname(c)) + ' selected for?', '<p class="cpx-sub">' + (old ? 'The vacancy ' + esc(old.name) + ' is closed or full. Choose another one.' : 'This candidate is not linked to any vacancy.') + '</p>' + (l.length ? '<input class="hx-input" placeholder="Search vacancies" aria-label="Search vacancies" data-inp="lvq"><button type="button" class="rec-new" data-act="lvNew">+ Create a new vacancy</button><div class="hx-list rec-lv" id="hx-lv">' + l.map(function (x) {
      var v = x.v; return '<label class="hx-li' + (x.n > 0 ? '' : ' full') + '" data-name="' + esc(K.norm(v.name + v.company + v.dept)) + '"><input type="radio" name="lv" value="' + v.id + '"' + (x.n > 0 ? '' : ' disabled') + '><span class="rec-lvt"><b>' + esc(v.name) + '</b><small>' + esc([v.company, v.dept].filter(Boolean).join(' · ')) + '</small></span>' + chip(x.n > 0 ? x.n + ' left' : 'Full', x.n > 0 ? 'c-green' : 'c-gray') + '</label>';
    }).join('') + '</div>' : '<p class="rec-none">No open vacancy right now. Create a new one.</p>') + '<span class="hx-err" data-err="lv"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button>' + (l.length ? '<button class="hx-btn pri" data-act="mok">Select</button>' : '<button class="hx-btn pri" data-act="lvNew">New vacancy</button>'));
    K.UI.lvCand = c; K.UI.mok = function () { var r = K.MD.querySelector('[name="lv"]:checked'); if (!r) { K.setErr(K.MD, 'lv', 'Choose a vacancy'); return false; } var v = K.vac(r.value); c.selLink = old ? '' : v.id; c.vacancy = v.id; c.history.push({ date: K.iso(K.today()), text: 'Linked to ' + v.name }); K.closeModal(); K.doSelect(c, v); return false; };
  }
  A.candStatus = function (b) { toStatus(K.cand(b.dataset.id), b.dataset.v); };
  function stItems(c) { return ALLST.map(function (n) { return { label: n, now: n === c.status, fn: function () { if (n !== c.status) toStatus(c, n); } }; }); }
  A.candStMenu = function (b, e) { e.stopPropagation(); var c = K.cand(b.dataset.id); K.menu(b, (c.status === 'Selected' ? [{ label: 'Unselect', fn: function () { unselect(c); } }] : []).concat(stItems(c).filter(function (x) { return !x.now; }))); };
  var RT = '<svg class="sm-a" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  function subMenu(label, list) {
    var m = [].slice.call(document.querySelectorAll('.hx-menu')).pop(), b = m && [].find.call(m.querySelectorAll('button'), function (x) { return x.textContent.trim() === label; }); if (!b) return;
    var s = document.createElement('div'); s.className = 'sm-sub'; s.hidden = true; s.setAttribute('role', 'menu'); s.innerHTML = list.map(function (x, i) { return '<button type="button" data-s="' + i + '"' + (x.now ? ' class="now" aria-current="true" disabled' : '') + '>' + esc(x.label) + '</button>'; }).join(''); m.appendChild(s); b.insertAdjacentHTML('beforeend', RT); b.setAttribute('aria-haspopup', 'menu'); b.classList.add('sm-p');
    function show() { s.hidden = false; b.setAttribute('aria-expanded', 'true'); var r = b.getBoundingClientRect(), w = s.offsetWidth, h = s.offsetHeight; s.style.left = (r.right + w + 12 < innerWidth ? r.right + 6 : r.left - w - 6) + 'px'; s.style.top = Math.max(8, Math.min(r.top - 8, innerHeight - h - 8)) + 'px'; }
    function hide() { s.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    b.addEventListener('click', function (e) { e.stopPropagation(); show(); }); b.addEventListener('focus', show); s.addEventListener('click', function (e) { e.stopPropagation(); var x = e.target.closest('[data-s]'); if (!x || x.disabled) return; document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); list[+x.dataset.s].fn(); });
    m.addEventListener('mouseover', function (e) { var t = e.target.closest('button'); if (!t) return; if (t === b) show(); else if (!s.contains(t)) hide(); });
  }
  A.candMenu = function (b, e) {
    e.stopPropagation(); var c = K.cand(b.dataset.id), cs = caseFor(c), l = [{ label: 'View', fn: function () { A.candView({ dataset: { id: c.id } }); } }, { label: 'Edit', fn: function () { candForm(c); } }, { label: 'Change status', fn: function () {} }]; if (c.status === 'Selected') l.push({ label: 'Unselect', fn: function () { unselect(c); } });
    if (['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0) l.push({ label: 'Schedule interview', fn: function () { A.intNewFor({ dataset: { id: c.id } }); } });
    if (cs) l.push({ label: 'Open onboarding case', fn: function () { A.openCaseFromCand({ dataset: { id: cs.id } }); } }); l.push({ label: 'Delete', danger: true, fn: function () { K.candDelete(c); } });
    K.menu(b, l); subMenu('Change status', stItems(c));
  };

  /* sample candidates and interviews, once, for vacancies that had none (this copy of the app runs on sample data) */
  function samples() {
    var D = K.DB; if (D.vacSamples) return; D.vacSamples = 1;
    var F = ['Emmanuel', 'Blessing', 'Kwame', 'Sunita', 'Patrick', 'Aminata', 'Rohit', 'Martha', 'Daniel', 'Priscilla', 'Imran', 'Hawa', 'George', 'Nisha', 'Prince'], L = ['Tarpeh', 'Cooper', 'Asante', 'Verma', 'Zayzay', 'Bah', 'Kulkarni', 'Dennis', 'Massaquoi', 'Wleh', 'Qureshi', 'Konneh', 'Freeman', 'Pillai', 'Suah'], n = 0, t0 = K.today();
    function day(x) { var d = new Date(t0); d.setDate(d.getDate() + x); return K.iso(d); }
    D.vacancies.forEach(function (v) {
      if (v.deleted || v.status === 'Closed' || v.status === 'Draft' || n > 10 || D.candidates.some(function (c) { return c.vacancy === v.id; })) return;
      var d0 = v.created && v.created > day(-3) ? v.created : day(-3), mk1 = function (st, stage, exp, src, sal) {
        var f = F[n % 15], l = L[n % 15], c = { id: K.next('CAN'), first: f, last: l, dob: (1986 + n) + '-0' + (1 + n % 9) + '-1' + n % 9, vacancy: v.id, cv: f + '_' + l + '_CV.pdf', cvStatus: 'Received', phone: '+231 77 000 0' + (100 + n), email: (f + '.' + l).toLowerCase() + '@example.com', education: 'Diploma', exp: exp, relExp: Math.max(1, exp - 2), source: src, notice: 30, curSal: sal - 200, expSal: sal, offSal: '', remarks: '', stage: stage, status: st, reason: st === 'Rejected' ? 'Skills gap' : '', statusDate: K.iso(t0), history: [{ date: d0, text: 'Candidate added' }].concat(st === 'New' ? [] : [{ date: K.iso(t0), text: 'Status New → ' + st }]), empId: '' }; n++; D.candidates.push(c); return c; };
      var a = mk1('Shortlisted', 'Technical', 7, 'Agency', 1300), b = mk1('Shortlisted', 'HR', 5, 'Referral', 1150), c = mk1('Shortlisted', 'HR', 4, 'Job portal', 1050); mk1('New', 'Screening', 3, 'Direct', 950); mk1('Rejected', 'Screening', 1, 'Walk-in', 800);
      function int(x, round, at, who, mode, loc, r, rec) { D.interviews.push({ id: K.next('INT'), cand: x.id, round: round, panel: [who], at: at, mode: mode, loc: loc, status: r ? 'Completed' : 'Scheduled', feedback: r ? [{ by: who, r: r, remarks: 'Good practical knowledge, answered clearly.', rec: rec, expSal: x.expSal, notice: 30, sign: who.replace(/ \(.*/, ''), date: at.slice(0, 10) }] : [] }); }
      var U = K.M.users; int(a, 'HR', d0 + 'T10:00', U[0], 'In person', 'Head office', [5, 4, 4, 5, 4, 5], 'Recommend'); int(b, 'Screening', d0 + 'T11:00', U[1] || U[0], 'Phone', '', [4, 4, 4, 3, 3, 4], 'Recommend'); int(a, 'Technical', day(1) + 'T11:30', U[5] || U[0], 'Video', 'Teams', null); int(b, 'HR', day(2) + 'T10:30', U[0], 'In person', 'Head office', null); int(c, 'HR', day(3) + 'T15:00', U[1] || U[0], 'Video', 'Teams', null);
      D.offers.push({ cand: a.id, chain: [{ step: 'HR review', by: 'Sanya Patel (HR)', done: true, comment: 'Good fit', at: K.iso(t0) }, { step: 'Technical panel', by: 'Neha Gupta (Tech panel)', done: false, comment: '' }, { step: 'Final management', by: 'Abhinav Sir (Mgmt)', done: false, comment: '' }], salary: 1250, issued: '', notes: '', status: '', approvalFile: '' });
      if (!(v.attachments || []).length) v.attachments = ['Job_description.pdf'];
    });
    K.save();
  }
  try { samples(); } catch (e) { console.error('[Recruitment] samples', e); }
  /* the employee ID is given as soon as a candidate is shortlisted */
  (function () { var n = 0; K.DB.candidates.slice().reverse().forEach(function (c) { if (c.status === 'Shortlisted' && !c.empId) { c.empId = K.next('EMP'); (c.history = c.history || []).push({ date: K.iso(K.today()), text: 'Employee ID ' + c.empId + ' created' }); n++; } }); if (n) K.save(); })();

  window.HXREC = { detour: detour, refill: refill, candPage: candPage, intForm: intForm, fbForm: fbForm, candList: candList, askVacancy: askVacancy, candForm: candForm, intList: intList, intRows: intRows, offerList: offerList, interview: interview, feedback: feedback, dash: dash, form: form, view: view };
})();
