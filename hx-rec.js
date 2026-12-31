/* Recruitment: hiring dashboard, vacancy form and vacancy details. Uses the add-on core through window.__HXK. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K || !K.vac) { console.error('[Recruitment] core not loaded'); return; }
  var esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, fmt = K.fmt, A = K.ACTIONS, C = K.CHANGES;
  var ADD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var BIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>';
  function live(v) { return !v.deleted; }

  var T0 = window.HXTREE; /* companies, sites, departments, sub-departments and positions: always the organization chart */

  /* ---------- one company choice for every list of the add-on ---------- */
  var CO = window.HXCO = { v: '',
    list: function () { var D = K.DB, l = T0.cos().concat(D.vacancies.map(function (v) { return v.deleted ? '' : v.company; }), (D.assets || []).map(function (a) { return a.company; }), (D.employees || []).map(function (e) { return e.company; })); return l.filter(function (x, i) { return x && l.indexOf(x) === i; }).sort(); },
    sel: function () { return '<select class="hx-select" data-chg="hxco" aria-label="Company">' + K.opts(CO.list(), CO.v, 'All companies') + '</select>'; },
    ok: function (n) { return !CO.v || n === CO.v; },
    cand: function (c) { return !CO.v || coOf(c) === CO.v; } };
  function coOf(c) { return ((K.vac((c || {}).vacancy) || {}).company) || (c || {}).company || ''; }
  C.hxco = function (t) { CO.v = t.value; K.render(); };

  /* ---------- vacancy form ---------- */
  var F = null;
  function remRow(r) { return '<div class="sl-rp-r" data-rem-row><div class="sl-rp-h"><span class="sl-rp-t">Reminder</span><button type="button" class="sl-bin" data-act="recRemDel" aria-label="Delete reminder">' + BIN + '</button></div><div class="sl-rp-g">' + field('Days before last date', inp('remDays', r.days, 'number', 'min="0"'), true) + field('Notify', sel('remTo', ['Owner + HR', 'Owner', 'HR'], r.to), true) + '</div></div>'; }
  var GRADES = ['Executive', 'Manager', 'General Manager'];
  function ctyOf(co) { return T0.ctyOf(co); }
  /* the currency is chosen first; the budget beside it shows the chosen one at its end */
  function budField(x) { var c = x.budgetCur || 'USD', l = ['USD', 'INR']; if (l.indexOf(c) < 0) l.push(c); return '<div class="hx-grid2">' + field('Currency', sel('budgetCur', l, c, null, 'data-curs')) + K.payField('Budget', 'budget', x.budget, c) + '</div>'; }
  function form(v, prefill, onSaved) {
    var x = v || Object.assign({ name: '', desc: '', openings: 1, company: '', site: '', dept: '', sub: '', position: '', grade: '', owner: 'Sanya Patel (HR)', lastDate: '', targetJoin: '', reminders: [{ days: 7, to: 'Owner + HR' }, { days: 3, to: 'Owner + HR' }, { days: 1, to: 'Owner + HR' }], attachments: [] }, prefill || {});
    function one(n) { return x[n] ? [x[n]] : []; }
    var today = K.iso(K.today());
    x.country = x.country || (x.company ? ctyOf(x.company) : '');
    var gr = GRADES.concat(x.grade && GRADES.indexOf(x.grade) < 0 ? [x.grade] : []);
    var body = field('Vacancy name', inp('name', x.name), true).replace('<div class="hx-field', '<div style="grid-column:1/-1" class="hx-field') +
      '<div class="hx-grid2">' + field('Country', sel('country', x.country ? [x.country] : [], x.country, 'Select', 'data-chg="recCountry"'), true) + field('Hiring company', sel('company', one('company'), x.company, 'Select', 'data-chg="recCompany"'), true) + '</div>' +
      field('Site / Plant', sel('site', one('site'), x.site, 'Select', 'data-chg="recSite"'), true) +
      '<div class="hx-grid2">' + field('Department', sel('dept', one('dept'), x.dept, 'Select', 'data-chg="recDept"'), true) + field('Sub-Department', sel('sub', one('sub'), x.sub, 'Select', 'data-chg="recSub"'), true) + '</div>' +
      field('Grade', sel('grade', gr, x.grade, 'None')) + budField(x) +
      '<p class="hx-help" id="rec-org" role="status" hidden></p>' +
      '<div class="hx-grid2">' + field('No. of openings', inp('openings', x.openings, 'number', 'min="1"'), true) + field('Vacancy owner', sel('owner', K.M.users, x.owner, 'Select'), true) + '</div>' +
      field('Description', K.ta('desc', x.desc), true) +
      field('Last date (closing date)', inp('lastDate', x.lastDate, 'date', v ? '' : 'min="' + today + '"'), true) +
      field('Attachments', K.fileInp('attach', (x.attachments || []).join(', '))) +
      '<div class="sl-rp-top"><p class="hx-sub">Reminders</p><button type="button" class="sl-add" data-act="recRemAdd" aria-label="Add reminder">' + ADD + '</button></div><div class="sl-rp" id="rec-rem">' + (x.reminders || []).map(remRow).join('') + '</div>';
    K.drawer(v ? 'Edit ' + esc(x.name) : 'New vacancy', '', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="vacSave">' + (v ? 'Save changes' : 'Create vacancy') + '</button>');
    F = { v: v, x: x, saved: onSaved, ov: K.OV };
    fills(x); if (!T0.ready) T0.load().then(function () { if (F && document.contains(F.ov)) fills(vals()); }, function () { msg('Could not load the organization chart. Close the form and try again.'); });
  }
  function el(n) { return F.ov.querySelector('[name="' + n + '"]'); }
  function msg(t) { var m = F.ov.querySelector('#rec-org'); if (m) { m.textContent = t || ''; m.hidden = !t; } }
  function fill(n, names, val) { var s = el(n); if (!s) return; if (val && names.indexOf(val) < 0) names = [val].concat(names); s.innerHTML = K.opts(names, val, s.options[0] && s.options[0].value === '' ? s.options[0].textContent : 'Select'); K.enhance(F.ov); }
  function vals() { var o = {}; ['country', 'company', 'site', 'dept', 'sub'].forEach(function (n) { o[n] = el(n) ? el(n).value : ''; }); return o; }
  /* each list holds what the organization chart has under the choice above it; a level with one choice is chosen by itself */
  function fills(o) {
    var cs = T0.ctys(), one = function (l, v) { return v || (l.length === 1 ? l[0] : ''); }, cty = one(cs, o.country), l;
    fill('country', cs, cty); l = cty ? T0.cos(cty) : []; var co = o.company || '';
    fill('company', l, co); l = co ? T0.sites(co) : []; var si = co ? one(l, o.site) : '';
    fill('site', l, si); l = si ? T0.depts(co, si) : []; var de = si ? o.dept || '' : '';
    fill('dept', l, de); l = de ? T0.subs(co, si, de) : []; var su = de ? one(l, o.sub) : '';
    fill('sub', l, su); el('sub').disabled = !l.length; K.enhance(F.ov);
    msg(cty && !T0.cos(cty).length ? 'No company is added for this country in the organization chart.' : co && !T0.sites(co).length ? 'No site is added for ' + co + ' in the organization chart.' : si && !T0.depts(co, si).length ? 'No department is added for ' + si + ' in the organization chart.' : de && !l.length ? 'No sub-department is added for ' + de + ' in the organization chart.' : '');
  }
  var DOWN = ['country', 'company', 'site', 'dept', 'sub'];
  function moved(n) { var o = vals(); DOWN.slice(DOWN.indexOf(n) + 1).forEach(function (k) { o[k] = ''; }); fills(o); }
  C.recCountry = function () { moved('country'); }; C.recCompany = function () { moved('company'); }; C.recSite = function () { moved('site'); }; C.recDept = function () { moved('dept'); }; C.recSub = function () { moved('sub'); };
  A.recRemAdd = function () { F.ov.querySelector('#rec-rem').insertAdjacentHTML('beforeend', remRow({ days: 1, to: 'Owner + HR' })); };
  A.recRemDel = function (b) { b.closest('.sl-rp-r').remove(); };
  A.vacSave = function () {
    var ov = K.OV, v = F.v, f = K.formData(ov.querySelector('.hx-drawer-b')), ok = true; K.clearErr(ov);
    function bad(l, m) { K.setErr(ov, l, m); ok = false; }
    [['name', 'Vacancy name'], ['country', 'Country'], ['company', 'Hiring company'], ['site', 'Site / Plant'], ['dept', 'Department'], ['sub', 'Sub-Department'], ['desc', 'Description'], ['owner', 'Vacancy owner'], ['lastDate', 'Last date (closing date)']].forEach(function (p) { if (!String(f[p[0]] || '').trim()) bad(p[1], 'Required'); });
    var op = parseInt(f.openings, 10); if (!(op >= 1)) bad('No. of openings', 'Enter at least 1');
    if (v && op < K.filled(v)) bad('No. of openings', K.filled(v) + ' candidates are already in Offer Accepted');
    if (f.budget && !(+f.budget >= 0)) bad('Budget', 'Enter a valid amount');
    if (f.lastDate && K.daysUntil(f.lastDate) < 0 && (!v || f.lastDate !== v.lastDate)) bad('Last date (closing date)', 'The last date cannot be in the past');
    if (!ok) { var e = Array.prototype.find.call(ov.querySelectorAll('.hx-err'), function (x) { return x.textContent; }); if (e) e.parentNode.scrollIntoView({ block: 'center' }); return; }
    var rem = Array.prototype.map.call(ov.querySelectorAll('[data-rem-row]'), function (r) { return { days: +r.querySelector('[name="remDays"]').value || 0, to: r.querySelector('[name="remTo"]').value }; });
    var saved = F.saved;
    function apply() {
      var t = v || { id: K.next('VAC'), status: 'Open', custom: [], created: K.iso(K.today()) };
      Object.assign(t, { name: f.name.trim(), desc: f.desc, openings: op, company: f.company, site: f.site, dept: f.dept, sub: f.sub, position: f.sub, grade: f.grade, budget: f.budget ? +f.budget : '', budgetCur: f.budgetCur || 'USD', owner: f.owner, lastDate: f.lastDate, country: f.country, reminders: rem, attachments: f.attach ? f.attach.split(', ') : [] });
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
    var pipe = [['Applied', function () { return true; }], ['Shortlisted', function (c) { return has(c, ['Shortlisted', 'On hold', 'Selected', 'Backed off']) || met(c); }], ['Interviewed', function (c) { return (c.status === 'Selected' && !c.intSkip) || met(c); }], ['Selected', function (c) { return c.status === 'Selected'; }], ['Joined', function (c) { return D.cases.some(function (x) { return x.cand === c.id && x.stage === 'Joined' && !x.exception; }); }]].map(function (x) { var l = cands.filter(x[1]); return [x[0], l.length, l]; });
    function t(l, b) { return '<div><span>' + l + '</span><b>' + esc(b || '-') + '</b></div>'; }
    function btn(a, l) { return '<button type="button" class="hx-btn" data-act="' + a + '" data-id="' + v.id + '">' + l + '</button>'; }
    function none(h, p) { return '<div class="rec-emp"><b>' + h + '</b><span>' + p + '</span></div>'; }
    var alert = v.status === 'Expired' ? '<div class="hx-li" style="background:#FEE2E2;border-color:#fecaca"><div><b>The last date has passed and openings are not filled.</b><div class="hx-help">Extend the last date or close the vacancy.</div></div><div class="hx-row">' + '<button class="hx-btn sm" data-act="vacExtend" data-id="' + v.id + '">Extend last date</button><button class="hx-btn sm" data-act="vacCloseNow" data-id="' + v.id + '">Close vacancy</button></div></div>' : '';
    var rem = (v.reminders || []).map(function (r) { var p = String(v.lastDate).split('-'); return { d: K.iso(new Date(+p[0], p[1] - 1, +p[2] - r.days)), t: r.days + (+r.days === 1 ? ' day' : ' days') + ' before the last date', s: 'To ' + r.to }; }).concat((v.custom || []).map(function (r, i) { return { d: r.date, t: r.note, s: 'Added by you', i: i }; })).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var made = false, act = (D.audit || []).filter(function (a) { return new RegExp(v.id + '(?!\\d)').test(a.what) && !/^Selected/.test(a.what); }).map(function (a) { var c = /^Created/.test(a.what); made = made || c; return { d: K.iso(new Date(a.at)), at: new Date(a.at), t: c ? 'Vacancy created' : /^Edited/.test(a.what) ? 'Details edited' : /^Linked/.test(a.what) ? 'Candidate linked' : a.what.replace(' ' + v.id, ''), by: a.by }; }).concat(made || !v.created ? [] : [{ d: v.created, t: 'Vacancy created', by: v.owner }], cands.reduce(function (o, c) { return o.concat((c.history || []).filter(function (h) { return /added|→/.test(h.text); }).map(function (h) { return { d: h.date, t: /added/.test(h.text) ? 'Candidate added' : 'Candidate ' + h.text.replace(/^Status .*→ /, '').replace(/[. (].*$/, '').toLowerCase(), sub: K.cname(c), by: K.cname(c) }; })); }, []));
    act = act.map(function (a, n) { a.n = n; return a; }).sort(function (a, b) { return a.d !== b.d ? (a.d < b.d ? 1 : -1) : a.at && b.at ? b.at - a.at : a.n - b.n; }).slice(0, 40);
    function clock(d) { return d ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''; }
    if (VT.id !== v.id) VT = { id: v.id, t: 'details' };
    var docs = docsOf(v.attachments, 'Vacancy file', v.status === 'Closed' ? '' : 'va', v.id).concat(cands.reduce(function (o, c) { return o.concat(docsOf(c.cv, 'CV · ' + K.cname(c), 'cv', c.id)); }, []));
    var TB = [['details', 'Details'], ['docs', 'Documents', docs.length], ['rem', 'Reminders', rem.length]];
    function head(h, r) { return '<div class="rec-th"><h3>' + h + '</h3>' + (r || '') + '</div>'; }
    var pen = v.status === 'Closed' ? '' : '<button type="button" class="cpx-pen" data-act="vacEditFrom" data-id="' + v.id + '" aria-label="Edit vacancy" title="Edit vacancy"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg></button>';
    var html = VT.t === 'details' ? head('Vacancy details', pen) + '<div class="hx-kv">' + t('Openings filled', K.filled(v) + ' of ' + v.openings + (left ? ' (' + left + ' left)' : '')) + t('Vacancy owner', v.owner) + t('Company', v.company) + t('Site / Plant', v.site) + t('Department', v.dept) + t('Sub-Department', v.sub || T0.subOf(v.company, v.site, v.dept, v.position)) + t('Grade', v.grade || 'Not set') + t('Budget', v.budget ? K.money(v.budget, v.budgetCur) : 'Not set') + t('Created date', fmt(v.created)) + t('Last date', fmt(v.lastDate)) + t('Country', v.country || (v.company ? ctyOf(v.company) : '')) + '</div>' +
        '<div class="rec-box"><span>Description</span><p>' + esc(v.desc || 'No description added.') + '</p>' + ((v.attachments || []).length ? '<div class="hx-row">' + v.attachments.map(function (a) { return '<span class="hx-chip c-blue">' + esc(a) + '</span>'; }).join('') + '</div>' : '') + '</div>'
      : VT.t === 'docs' ? head('Documents', v.status === 'Closed' ? '' : btn('vacDoc', '+ Add document')) + (docs.length ? docRows(docs) : none('No documents yet', 'Upload the job description, or add candidates with a CV.'))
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
  /* one place for the documents of recruitment: what a document belongs to, how it is read and written */
  function slot(k, id) {
    var o, t; if (k === 'cv' || k === 'files') { o = K.cand(id); return o && { t: k === 'cv' ? 'CV' : 'Other documents', get: function () { return k === 'cv' ? o.cv : (o.files || []).join(', '); }, set: function (l, w) { if (k === 'cv') { o.cv = l.join(', '); o.cvStatus = l.length ? 'Received' : 'Pending'; } else o.files = l; o.history.push({ date: K.iso(K.today()), text: (k === 'cv' ? 'CV: ' : 'Documents: ') + w }); K.audit((k === 'cv' ? 'CV of ' : 'Documents of ') + id + ': ' + w); } }; }
    if (k === 'fb') { o = K.DB.interviews.find(function (x) { return x.id === id; }); t = o && o.feedback[0]; return t && { t: o.round + ' feedback attachment', get: function () { return t.file; }, set: function (l, w) { t.file = l.join(', '); K.audit('Feedback attachment of ' + id + ': ' + w); } }; }
    if (k === 'ap') { o = offOf(id); return o && { t: 'Signed approval', get: function () { return o.approvalFile; }, set: function (l, w) { o.approvalFile = l.join(', '); K.audit('Signed approval of ' + id + ': ' + w); } }; }
    if (k !== 'va') return window.HXSLOT && window.HXSLOT(k, id);
    o = K.vac(id); return o && { t: 'Vacancy files', get: function () { return (o.attachments || []).join(', '); }, set: function (l, w) { o.attachments = l; K.audit(id + ' files: ' + w); } };
  }
  /* documents on a detail page: the same tiles as the details, with a menu for View and Remove */
  function docRows(l) { return '<div class="rec-docs dt">' + l.map(function (x) { return '<div><i>' + CLIP + '</i><span>' + esc(x.k) + '<b title="' + esc(x.f) + '">' + esc(x.f) + '</b></span><button type="button" class="dt-m" data-act="docMenu" data-s="' + (x.s || '') + '" data-id="' + esc(x.id) + '" data-f="' + esc(x.f) + '" aria-label="Actions for ' + esc(x.f) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></button></div>'; }).join('') + '</div>'; }
  function docsOf(v, k, s, id) { return window.HXFILES.split(v).map(function (f) { return { f: f, k: k, s: s, id: id }; }); }
  function again(x) { if (x && x.again) { K.save(); K.render(); return x.again(); } var o = K.OV, id = o && o.dataset.rec; K.save(); K.render(); if (/^INT/.test(id || '')) interview(K.DB.interviews.find(function (x) { return x.id === id; })); else if (/^CAN/.test(id || '')) candPage(id); else if (/^VAC/.test(id || '')) view(id); }
  A.docMenu = function (b, e) {
    if (e) e.stopPropagation(); var f = b.dataset.f, x = b.dataset.s && slot(b.dataset.s, b.dataset.id);
    K.menu(b, [{ label: 'View', fn: function () { window.HXFILES.view(f); } }].concat(x ? [{ label: 'Remove', danger: true, fn: function () {
      K.confirmBox('Remove this document?', f + ' will be removed from this record.', 'Remove', function () { var l = window.HXFILES.split(x.get()), n = l.indexOf(f); if (n >= 0) l.splice(n, 1); x.set(l, 'Removed ' + f); setTimeout(function () { again(x); K.toast('Document removed'); }, 0); }, true);
    } }] : []));
  };
  A.docNew = function (b) {
    var x = slot(b.dataset.s, b.dataset.id); if (!x) return;
    K.modal('Add document', field('Document', K.fileInp('newDoc', ''), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Add</button>'); var md = K.MD;
    K.UI.mok = function () {
      var n = window.HXFILES.split(md.querySelector('[name="newDoc"]').value); K.clearErr(md); if (!n.length) { K.setErr(md, 'Document', 'Choose a file'); return false; }
      x.set(window.HXFILES.split(x.get()).concat(n), 'Added ' + n.join(', ')); setTimeout(function () { again(x); K.toast(n.length > 1 ? n.length + ' documents added' : 'Document added'); }, 0);
    };
  };
  A.vacDoc = function (b) { A.docNew({ dataset: { s: 'va', id: b.dataset.id } }); };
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
    var G = { All: function () { return true; }, Shortlisted: function (c) { return ['Shortlisted', 'On hold', 'Selected', 'Backed off'].indexOf(c.status) >= 0 || done[c.id]; }, Interviewed: function (c) { return (c.status === 'Selected' && !c.intSkip) || done[c.id]; }, Selected: function (c) { return c.status === 'Selected'; }, Joined: function (c) { return D.cases.some(function (x) { return x.cand === c.id && x.stage === 'Joined' && !x.exception; }); } };
    if (VA.k === 'best') l = l.filter(function (c) { return ['Rejected', 'Backed off'].indexOf(c.status) < 0; }).sort(function (a, b) { return rate(b) - rate(a); });
    return { f: VA.k === 'best' ? null : G, l: l, row: function (c) { var r = rate(c); return { t: [c.id, K.cname(c), c.source, c.status], h: '<button type="button" data-act="vacGo" data-k="cand" data-id="' + c.id + '"><i class="av">' + esc(K.cname(c).split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()) + '</i><span><b>' + esc(K.cname(c)) + '</b>' + esc([c.id, (c.exp || 0) + ' yrs', c.source].filter(Boolean).join(' · ')) + '</span><em>' + (r ? '★ ' + r.toFixed(1) : 'Not rated') + '</em>' + K.st(c.status) + '</button>' }; } };
  }
  function vaDraw() {
    var x = vaList(), rows = x.l.filter(function (r) { return !x.f || x.f[VA.f](r); }).map(x.row).filter(function (r) { return has(VA.q, r.t); }), m = K.MD;
    m.querySelector('.sl-pk-t').innerHTML = x.f ? Object.keys(x.f).map(function (k) { return '<button type="button" data-act="vaF" data-v="' + k + '" class="' + (k === VA.f ? 'on' : '') + '">' + K.lbl(k) + ' (' + x.l.filter(x.f[k]).length + ')</button>'; }).join('') : '';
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
    var inter = cs.filter(function (c) { return (c.status === 'Selected' && !c.intSkip) || met[c.id]; }).length;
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
    var funnel = '<div class="rd-fun">' + svg + '<div>' + fun.map(function (f, n) { var pr = n ? fun[n - 1][1] : 0, p = pr ? Math.round(f[1] / pr * 100) : 0; return '<button type="button"' + f[2] + ' data-tp="' + f[0] + '" data-ts="' + pl(f[1], 'candidate') + (total ? ', ' + Math.round(f[1] / total * 100) + '% of applied' : '') + '"><span>' + f[0] + '</span><b>' + f[1] + '</b><em>' + (n ? (pr ? p + '% of ' + K.lbl(fun[n - 1][0]).toLowerCase() : '-') : 'All candidates') + '</em></button>'; }).join('') + '</div></div>';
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
      card('w4', 'Where candidates come from', 'Offer Accepted is the dark part', srcs.length ? '<div class="rd-s">' + srcs.map(function (s) { return '<div data-tp="' + esc(s[0]) + '" data-ts="' + s[2] + ' of ' + s[1] + ' in Offer Accepted' + '"><p><span>' + esc(s[0]) + '</span><b>' + s[1] + '</b></p><i><u style="width:' + s[1] / xm * 100 + '%"></u><u class="d" style="width:' + s[2] / xm * 100 + '%"></u></i></div>'; }).join('') + '</div>' : '<div class="rec-none2"><p>No candidates yet.</p></div>') +
      card('w12', 'Openings by vacancy', 'Vacancies with empty seats come first', rows.length ? '<div class="rd-v">' + rows.map(function (v) { var n = K.filled(v), c = K.linkedCount(v), p = Math.min(100, n / v.openings * 100); return '<button type="button" data-act="vacView" data-id="' + v.id + '"><span><b>' + esc(v.name) + '</b>' + esc([v.company, v.site].filter(Boolean).join(' · ')) + '</span><span class="n"><b>' + c + '</b>' + (c === 1 ? 'candidate' : 'candidates') + '</span><span class="p"><i><u style="width:' + p + '%"></u></i><b>' + n + ' of ' + v.openings + '</b></span><span class="t">' + K.st(v.status) + (v.status === 'Expired' ? '' : K.countdown(v)) + '</span></button>'; }).join('') + '</div>' : '<div class="rec-none2"><p>No active vacancy.</p></div>', all('vacancies')) +
      '</div></section>';
  }
  /* interview feedback: score on top, one bar per point, then remarks and details */
  var CRIT = ['Technical knowledge', 'Relevant experience', 'Communication', 'Problem solving', 'Leadership / team management', 'Attitude / confidence'];
  function fbHtml(i, lite) {
    var c = K.cand(i.cand) || {}, v = K.vac(c.vacancy) || {}, n = K.cname(c);
    return i.feedback.map(function (f) {
      var avg = f.r.reduce(function (s, x) { return s + x; }, 0) / f.r.length, tone = f.rec === 'Recommend' ? 'c-green' : f.rec === 'Hold' ? 'c-amber' : 'c-red';
      var info = [['Expected salary', f.expSal ? K.money(f.expSal, f.cur || window.HXCUR.cand(c)) : ''], ['Notice period', f.notice ? f.notice + ' days' : ''], ['Attachment', f.file || '']].filter(function (x) { return x[1]; });
      return '<div class="fb"><div class="fb-top"><div class="fb-sc"><b>' + avg.toFixed(1) + '</b><span>out of 5</span></div><div class="fb-who"><b>' + (lite ? 'Overall rating' : K.esc(n)) + '</b><span>' + (lite ? 'Average of ' + f.r.length + ' points' : K.esc([v.position, i.round + ' round'].filter(Boolean).join(' · '))) + '</span><span class="hx-chip ' + tone + '">' + K.esc(f.rec) + '</span></div></div>' +
        '<div class="fb-rows">' + CRIT.map(function (k, x) { var s = f.r[x] || 0; return '<div><span>' + K.esc(k) + '</span><i role="img" aria-label="' + s + ' out of 5">' + [1, 2, 3, 4, 5].map(function (z) { return '<u' + (z <= s ? ' class="on"' : '') + '></u>'; }).join('') + '</i><b>' + s + '</b></div>'; }).join('') + '</div>' +
        '<div class="fb-rem"><span>Remarks</span><p>' + K.esc(f.remarks) + '</p></div>' + (info.length ? '<div class="fb-info">' + info.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + K.esc(x[1]) + '</b></div>'; }).join('') + '</div>' : '') +
        '<p class="fb-sign">Signed by ' + K.esc(f.sign) + ' on ' + K.fmt(f.date) + '</p></div>';
    }).join('');
  }
  /* give feedback: interview, ratings, then salary and decision */
  var FF = null, FS = ['Interview', 'Ratings', 'Decision'], WORD = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  function fbOf(c) { return mineOf(c).filter(function (i) { return (i.feedback || []).length; }); }
  function fbForm(i, edit) { overPage(function () { fbForm0(i, edit); }); }
  function fbForm0(i, edit) {
    var c = K.cand(i.cand) || {}, v = K.vac(c.vacancy) || {}, tm = String(i.at).slice(11, 16), G = '<div class="hx-grid2">';
    var kv = [['Candidate', K.cname(c)], ['Candidate ID', c.id], ['Department', v.dept], ['Sub-Department', v.position], ['Round', i.round], ['Date and time', fmt(i.at) + (tm ? ', ' + tm : '')], ['Interviewer', i.panel.join(', ')], ['Experience', (c.exp || 0) + ' years']];
    var st = ['<div class="hx-kv">' + kv.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div>',
      '<div class="ff-avg"><b>-</b><span>Average rating<small>Rate every point from 1 to 5</small></span></div><div class="ff-r">' + CRIT.map(function (k, n) { return '<div data-r="' + n + '"><p><b>' + esc(k) + '</b><small>Not rated</small></p><span role="radiogroup" aria-label="' + esc(k) + '">' + [1, 2, 3, 4, 5].map(function (s) { return '<button type="button" role="radio" aria-checked="false" data-act="ffRate" data-v="' + s + '" title="' + WORD[s] + '">' + s + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div>',
      G + K.payField('Expected salary', 'expSal', c.expSal, window.HXCUR.cand(c)) + field('Notice period (days)', inp('notice', c.notice, 'number')) + '</div>' + field('Recommendation', sel('rec', ['Recommend', 'Hold', 'Not recommend'], '', 'Select'), true) + field('Remarks', K.ta('remarks', ''), true) + field('Attachment', K.fileInp('att', '')) + '<p class="hx-sub">Feedback given by</p>' + G + field('Department', sel('fdept', ffDepts(), '', 'All departments', 'data-chg="ffDept"')) + field('Sub-Department', sel('fpos', ffPos(''), '', 'All sub-departments', 'data-chg="ffPos"')) + '</div><div id="ff-emp"></div>' + '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="att_ok"> I confirm this feedback is my own assessment</label><span class="hx-err" data-err="Attestation"></span></div>'];
    K.drawer('Interview feedback', '', '<ol class="sl-steps">' + FS.map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>' + st.map(function (h, n) { return '<div class="rec-st" data-st="' + n + '">' + h + '</div>'; }).join(''), '<button class="hx-btn" data-act="ffBack">Cancel</button><button class="hx-btn pri" data-act="ffNext">Next</button>');
    FF = { ov: K.OV, i: i, n: 0, r: [0, 0, 0, 0, 0, 0], edit: !!(edit && i.feedback[0]), emps: [] }; if (FF.edit) { var e0 = i.feedback[0]; FF.emps = e0.signBy ? e0.signBy.map(function (x) { return x.id; }) : String(e0.sign || '').split(/,\s*/).map(function (n) { var m = ffAll().find(function (e) { return e.name === n.trim(); }); return m && m.id; }).filter(Boolean); } ffEmp(); ffStep(0);
    if (FF.edit) { var e = i.feedback[0], o = FF.ov; K.OV.querySelector('.hx-dtitle').textContent = 'Edit feedback'; e.r.forEach(function (v, n) { var b = o.querySelector('[data-r="' + n + '"] [data-v="' + v + '"]'); if (b) A.ffRate(b); }); [['rec', e.rec], ['remarks', e.remarks], ['expSal', e.expSal], ['notice', e.notice], ['att', e.file]].forEach(function (x) { var el = o.querySelector('[name="' + x[0] + '"]'); if (el && x[1] != null) el.value = x[1]; }); o.querySelector('[name="att_ok"]').checked = true; K.enhance(o); }
  }
  /* who gave the feedback: employees from the employee master, narrowed by department and position, several allowed */
  function ffAll() { var ids = {}; return (K.DB.employees || []).filter(function (e) { if (!e || ids[e.id] || e.status === 'Exited') return false; ids[e.id] = 1; return true; }); }
  function uq(l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }).sort(); }
  function ffDepts() { return uq(ffAll().map(function (e) { return e.dept; })); }
  function ffPos(d) { return uq(ffAll().filter(function (e) { return !d || e.dept === d; }).map(function (e) { return e.designation; })); }
  function ffChosen() { var a = ffAll(); return FF.emps.map(function (id) { return a.find(function (e) { return e.id === id; }) || { id: id, name: id }; }); }
  function ffEmp() { var b = FF.ov.querySelector('#ff-emp'); if (!b) return; b.innerHTML = window.SLPeople.field('Select employees*', ffChosen().map(function (e) { return { id: e.id, name: e.name }; }), 'ffEmpAdd', 'ffEmpDrop') + '<span class="hx-err" data-err="Select employees"></span>'; }
  A.ffEmpDrop = function (b) { FF.emps = FF.emps.filter(function (x) { return x !== b.dataset.id; }); ffEmp(); };
  A.ffEmpAdd = function () {
    var o = FF.ov, d = o.querySelector('[name="fdept"]').value, p = o.querySelector('[name="fpos"]').value;
    window.SLPeople.open({ title: 'Select employees', ph: 'Search name or ID', unit: 'Employees', single: false, picked: FF.emps.slice(), people: ffAll().filter(function (e) { return (!d || e.dept === d) && (!p || e.designation === p); }).map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.dept, e.company].filter(Boolean).join(', '), tag: e.designation || 'No sub-department' }; }), done: function (l) { var keep = FF.emps.filter(function (id) { var e = ffAll().find(function (x) { return x.id === id; }); return e && !((!d || e.dept === d) && (!p || e.designation === p)); }); FF.emps = keep.concat(l.filter(function (x) { return keep.indexOf(x) < 0; })); K.clearErr(o); ffEmp(); } });
  };
  C.ffDept = function (t) { var s = FF.ov.querySelector('[name="fpos"]'), cur = s.value, l = ffPos(t.value); s.innerHTML = K.opts(l, l.indexOf(cur) >= 0 ? cur : '', 'All sub-departments'); K.enhance(FF.ov); };
  C.ffPos = function () {};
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
    if (FF.n === 2) { if (!f.rec) bad('Recommendation', 'Required'); if (!f.remarks.trim()) bad('Remarks', 'Required'); if (!FF.emps.length) bad('Select employees', 'Choose at least one employee'); if (!f.att_ok) bad('Attestation', 'Please confirm'); }
    if (!ok) return; if (FF.n < 2) return ffStep(FF.n + 1);
    var i = FF.i, c = K.cand(i.cand), day = K.iso(K.today()), nf = { by: i.panel[0], r: FF.r.slice(), remarks: f.remarks.trim(), rec: f.rec, expSal: f.expSal, cur: window.HXCUR.cand(c), notice: f.notice, signBy: ffChosen().map(function (e) { return { id: e.id, name: e.name, dept: e.dept, designation: e.designation }; }), sign: ffChosen().map(function (e) { return e.name; }).join(', '), date: FF.edit ? i.feedback[0].date : day, file: f.att };
    if (FF.edit) { nf.edited = day; i.feedback[0] = nf; } else { i.feedback.push(nf); i.status = 'Completed'; }
    if (c) c.history.push({ date: day, text: i.round + (FF.edit ? ' feedback edited: ' : ' feedback: ') + f.rec }); K.audit((FF.edit ? 'Edited feedback on ' : 'Feedback on ') + i.id); var ed = FF.edit; K.closeOverlay(); K.save(); K.render(); interview(i); K.toast(ed ? 'Feedback updated' : 'Feedback submitted');
  };
  function feedback(i) {
    K.drawer('Interview feedback', '', fbHtml(i), '');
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
    var rounds = '<section><div class="rec-lh"><h3>Interview rounds</h3>' + (can ? '<button type="button" data-act="intNewFor" data-id="' + c.id + '">+ Add rounds</button>' : '') + '</div><div class="rec-next">' + mine.map(function (x) { var f = (x.feedback || [])[0], me = x.id === i.id; return '<div class="ir-row">' + '<button type="button" data-act="irInfo" data-id="' + x.id + '"' + (me ? ' class="me" aria-current="true"' : '') + ' title="View interview details">'+'<i><b>' + fmt(x.at).slice(0, 2) + '</b>' + fmt(x.at).slice(3, 6) + '</i><span><b>' + esc(x.round) + '</b>' + esc(x.status + (x.panel[0] ? ' · ' + x.panel[0] : '')) + '</span><em>' + (f ? '★ ' + (f.r.reduce(function (a, b) { return a + b; }, 0) / f.r.length).toFixed(1) : /cheduled/.test(x.status) ? ago(K.daysUntil(x.at)) : '') + '</em></button><button type="button" class="ir-dots" data-act="irMenu" data-id="' + x.id + '" aria-label="Actions for the ' + esc(x.round) + ' round" title="Actions">' + DOTS3 + '</button></div>'; }).join('') + '</div></section>';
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
    var act = (c.history || []).map(function (h, n) { return { d: h.date, n: n, t: h.text.replace(/^Status .*→ /, 'Status changed to ').replace(/\bSelected\b/, 'Offer Accepted').replace(/ \(.*\)$/, '').replace(/\. Employee ID.*/, ''), sub: K.cname(c), by: K.cname(c) }; });
    (D.audit || []).forEach(function (a) { var m = /^(Rescheduled|Cancelled) (INT-\d+)$/.exec(a.what), x = m && mine.find(function (y) { return y.id === m[2]; }); if (x) act.push({ d: K.iso(new Date(a.at)), n: 1e3, t: x.round + ' interview ' + m[1].toLowerCase(), sub: new Date(a.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), by: a.by }); });
    mine.forEach(function (x) { (x.feedback || []).forEach(function (f) { if (!act.some(function (a) { return a.t.indexOf(x.round + ' feedback') === 0; })) act.push({ d: f.date, n: 900, t: x.round + ' feedback: ' + f.rec, sub: f.sign || f.by, by: f.sign || f.by }); }); });
    act.sort(function (a, b) { return a.d !== b.d ? (a.d < b.d ? 1 : -1) : b.n - a.n; });
    return act;
  }
  function actList(act) { return '<p class="hx-sub">History</p><div class="hx-list">' + act.map(function (a) { return '<div class="hx-li" data-sub="' + esc(a.sub || '') + '" data-by="' + esc(a.by || '') + '"><span>' + esc(a.t) + '</span><span>' + fmt(a.d) + '</span></div>'; }).join('') + '</div>'; }

  /* ---------- the hiring journey: one path for every candidate, with the current step and what to do next ---------- */
  var PHN = ['Applied', 'Interviews', 'Approval', 'Offer', 'Offer Accepted', 'Onboarding'], APL = { 'HR review': 'HR approval', 'Technical panel': 'Technical approval', 'Final management': 'Management approval' }, SEL = '';
  function apl(x) { return APL[x] || x; }
  function short(n) { return String(n || '').replace(/\s*\(.*$/, ''); }
  function nextRound(c) { var l = newRounds(), done = mineOf(c).filter(function (i) { return i.status !== 'Cancelled'; }).map(function (i) { return l.indexOf(i.round); }), m = Math.max.apply(null, done.concat(-1)); return l[m + 1] || ''; }
  function jr(c) {
    var o = offOf(c.id), mine = mineOf(c).filter(function (i) { return i.status !== 'Cancelled'; }), ops = mine.filter(function (i) { return /cheduled/.test(i.status); }), op = ops[0], dn = mine.filter(function (i) { return i.status === 'Completed'; }), last = dn[dn.length - 1], cs = K.DB.cases.find(function (x) { return x.cand === c.id; });
    var anyA = !!(o && o.chain.some(function (x) { return x.done; })), allA = !!(o && o.chain.every(function (x) { return x.done; })), na = o ? nextOf(o) : { step: 'HR review', by: 'Sanya Patel (HR)' }, acc = !!(o && o.status === 'Accepted'), seld = c.status === 'Selected', join = !!(cs && cs.stage === 'Joined' && !cs.exception), stop = ['Rejected', 'Backed off'].indexOf(c.status) >= 0;
    var p = join ? 6 : seld ? 5 : allA && acc ? 4 : allA ? 3 : anyA || c.intDone ? 2 : mine.length || c.status !== 'New' ? 1 : 0; if (stop) p = allA ? 3 : anyA || c.intDone ? 2 : mine.length ? 1 : 0;
    var done = [p > 0, p > 1 && dn.length > 0, allA, acc, seld || join, join], now = '', nx = '', acts = [], w = K.cname(c), nr = nextRound(c);
    if (stop) { now = c.status + (c.reason ? ': ' + c.reason : ''); nx = 'The process has stopped here.'; }
    /* only for a candidate whose source is Selected by management and whose details were not entered yet */
    else if (p < 2 && !mine.length && isMg(c.source) && mgOk(c)) { now = 'Selected by management, details are missing'; nx = 'Enter the reason, the salary and whether the offer is accepted.'; acts = [['mgSel', 'Enter details']]; }
    else if (p === 0) { now = 'CV review by HR'; nx = 'Shortlist the candidate, or schedule the first interview.'; acts = [['jrShort', 'Shortlist']]; }
    else if (p === 1) {
      if (op) { var late = new Date(op.at) < new Date(); now = op.round + ' interview ' + (late ? 'is over, feedback is missing' : 'on ' + time(op) + ' with ' + op.panel.map(short).join(', ')) + (ops.length > 1 ? '. ' + (ops.length - 1) + (ops.length === 2 ? ' more round is' : ' more rounds are') + ' scheduled' : ''); nx = late ? 'Give feedback to move ahead.' : 'Feedback comes after the interview.'; acts = late ? [['intFb', 'Give feedback', op.id]] : nr ? [['intNewFor', 'Schedule more rounds']] : []; }
      else if (last) { var f = last.feedback[0]; now = last.round + ' interview done' + (f ? ', ' + { Recommend: 'recommended', Hold: 'on hold', 'Not recommend': 'not recommended' }[f.rec] : ''); nx = nr ? 'Take the ' + nr + ' round, or send for approval if interviews are over.' : 'All rounds are over. Send for approval.'; acts = [['jrAppr', 'Send for approval']]; if (nr) acts.unshift(['intNewFor', 'Schedule ' + nr]); }
      else { now = 'Shortlisted, no interview yet'; nx = 'Schedule the ' + (nr || 'first') + ' round.'; acts = [['intSkip', 'Skip interview'], ['intNewFor', 'Schedule interview']]; }
    }
    else if (p === 2) { now = 'Waiting for ' + apl(na.step) + ' by ' + short(na.by); var r = (o ? o.chain : mk0()).filter(function (x) { return !x.done; }); nx = r[1] ? 'Then ' + apl(r[1].step) + ' by ' + short(r[1].by) + '.' : 'This is the last approval. The offer comes next.'; acts = [['offerApprove', 'Approve']]; if (c.intSkip && !anyA) { now = 'Interview skipped, send for approval'; nx = 'HR, technical and management approve one after another.'; acts = [['jrAppr', 'Send for approval']]; } }
    else if (p === 3) { now = !o.status ? (c.mgmt ? 'Selected by management, waiting for the candidate' : 'Approved, offer not issued yet') : o.status === 'Declined' ? 'The candidate declined the offer' : 'Offer ' + o.status.toLowerCase() + ', waiting for the candidate'; nx = !o.status ? (c.mgmt ? 'Move to Offer Accepted when the candidate accepts.' : 'Add the salary and issue the offer.') : 'Update the offer when the candidate replies.'; acts = [['offerEdit', o.status ? 'Update offer' : 'Issue offer']]; }
    else if (p === 4) { now = 'The candidate accepted the offer'; nx = 'Move to Offer Accepted to open the onboarding case.'; acts = [['offerToSelect', 'Move to Offer Accepted']]; }
    else if (p === 5) { now = cs ? cs.exception ? 'Onboarding stopped: ' + cs.exception : 'Onboarding: ' + cs.stage : 'Offer Accepted'; nx = cs ? 'Documents, visa, ticket and arrival are handled in Onboarding.' : ''; acts = cs ? [['openCaseFromCand', 'Open onboarding', cs.id]] : []; }
    else { now = w + ' has joined as an employee'; nx = c.empId ? 'Employee ID ' + c.empId : ''; }
    if (o && o.apWait && !stop && (p === 2 || p === 3)) { if (allA) { now = 'All approved, not submitted yet'; nx = 'Press Submit in Send for approval to move on.'; } acts = [['jrAppr', allA ? 'Submit approval' : 'Continue approval']]; }
    return { p: p, done: done, stop: stop, now: now, nx: nx, acts: acts, mine: mine, o: o, cs: cs, na: na, nr: nr };
  }
  function mk0() { return [['HR review', 'Sanya Patel (HR)'], ['Technical panel', 'Neha Gupta (Tech panel)'], ['Final management', 'Abhinav Sir (Mgmt)']].map(function (x) { return { step: x[0], by: x[1], done: false }; }); }
  var TICK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  function cls(j, n) { return j.stop && n === j.p ? 'stop' : j.done[n] ? 'done' : n === j.p ? 'now' : n < j.p ? 'skip' : ''; }
  /* small version for the lists */
  function stepOf(c) { var j = jr(c); return j.stop ? 'Not Hired' : j.p === 2 ? apl(j.na.step) : j.p === 3 ? (j.o.status ? 'Candidate reply' : 'Issue offer') : j.p === 4 ? 'Move to Offer Accepted' : j.p === 5 ? 'Onboarding' : j.p > 5 ? 'Done' : 'Interviews'; }
  function fbOk(c) { return !!c.intSkip || !!c.mgmt || mineOf(c).some(function (i) { return i.status === 'Completed' && i.feedback && i.feedback.length; }); }
  function ring(k, f, main, sub, t, tip) {
    var R = 11, L = 2 * Math.PI * R;
    return '<span class="jm ' + (t || '') + '" title="' + esc(tip || '') + '"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="' + R + '" fill="none" stroke="var(--sl-line)" stroke-width="3"/>' + (f ? '<circle cx="15" cy="15" r="' + R + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (L * f).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 15 15)"/>' : '') + '<text x="15" y="18.500" text-anchor="middle">' + k + '</text></svg><span class="jm-t"><b>' + esc(main) + '</b><small>' + esc(sub) + '</small></span></span>';
  }
  function jrMini(c) {
    var j = jr(c), n = Math.min(j.p, 5), joined = j.p > 5;
    var main = joined ? 'Joined' : j.stop ? 'Not Hired' : PHN[n], sub = joined ? 'Hiring complete' : j.stop ? 'At ' + PHN[n].toLowerCase() : j.p === 5 && j.cs ? (j.cs.exception || j.cs.stage) : j.p === 1 && j.mine.length ? j.mine[j.mine.length - 1].round + ' round' : j.p === 2 ? apl(j.na.step) : j.p === 3 ? (j.o && j.o.status ? 'Offer ' + String(j.o.status).toLowerCase() : 'Offer to issue') : j.p === 4 ? 'Offer accepted' : j.p === 0 ? (c.cv ? 'CV received' : 'New candidate') : 'In progress';
    return ring(joined ? 6 : n + 1, joined ? 1 : n / 6, main, sub, joined ? 'ok' : j.stop ? 'bad' : '', 'Step ' + (joined ? 6 : n + 1) + ' of 6: ' + j.now);
  }
  /* approval chain in a row: which approval is next and how many are done */
  function apMini(c) {
    var o = offOf(c.id); if (!o) return '-'; var ch = o.chain, d = ch.filter(function (x) { return x.done; }).length, n = nextOf(o);
    if (!n) return ring(ch.length, 1, 'All approved', d + ' of ' + ch.length + ' done', 'ok', 'All approvals given');
    return ring(d + 1, d / ch.length, apl(n.step), short(n.by) + ' · ' + d + ' of ' + ch.length + ' done', '', ch.map(function (x) { return apl(x.step) + (x.status === 'Non-Applicable' ? ': not applicable' : x.done ? ': done' : x === n ? ': waiting' : ': pending'); }).join(' · '));
  }

  /* hiring progress: the six steps top to bottom, each with one plain line; the current step says what to do and has the button */
  function jrBar(c, page) {
    var j = jr(c), at = Math.min(j.p, 5), o = j.o, chain = o ? o.chain : mk0(), dn = j.mine.filter(function (i) { return i.status === 'Completed'; });
    var avg = rate(c), ac = j.acts.filter(function (a) { return !(page === 'offer' && ['offerApprove', 'offerEdit', 'offerToSelect'].indexOf(a[0]) >= 0) && !(page === 'int' && a[0] === 'intFb'); });
    var line = [
      c.cv ? 'CV ' + String(c.cvStatus || 'received').toLowerCase() : 'Added to the vacancy',
      dn.length ? dn.length + (dn.length === 1 ? ' round done' : ' rounds done') + (avg ? ' · ★ ' + avg.toFixed(1) : '') : 'No interview yet',
      chain.every(function (x) { return x.done; }) ? (c.mgmt ? 'Selected by management · ' + c.mgmt.by : 'HR, technical and management approved') : chain.filter(function (x) { return x.done; }).length + ' of 3 approvals · HR → Technical → Management',
      o && o.status ? 'Offer ' + o.status.toLowerCase() + (o.salary ? ' · ' + K.money(o.salary, window.HXCUR.offer(c)) : '') : 'Comes after all 3 approvals',
      c.status === 'Selected' ? 'Employee ID ' + (c.empId || '-') : 'Comes after the offer is accepted',
      j.cs ? (j.cs.exception ? 'Stopped: ' + j.cs.exception : j.cs.stage) + ' · ' + j.cs.id : 'Starts after Offer Accepted'
    ];
    var rows = PHN.map(function (x, n) {
      var k = cls(j, n), cur = n === at && j.p <= 5;
      return '<li class="' + k + (cur ? ' cur' : '') + '"' + (cur ? ' aria-current="step"' : '') + '><i>' + (k === 'done' ? TICK : n + 1) + '</i><div><b>' + x + (cur && !j.stop ? ' <em>Now</em>' : '') + '</b><span>' + esc(cur ? j.now : k === 'skip' ? (n === 1 ? (c.intSkip ? 'Skipped: ' + c.intSkip.reason : 'No interview on record') : 'No record for this step') : line[n]) + '</span>' + (n === 1 && c.intSkip && !j.stop && !chain.some(function (y) { return y.done; }) ? '<div class="jv-un">' + btn('intUnskip', 'Undo skip', c.id).replace('hx-btn', 'hx-btn sm') + '</div>' : '') + (n === 2 && c.mgmt && mgCan(c) ? '<div class="jv-un" style="margin:6px 0 4px">' + btn('mgUndo', 'Undo selection', c.id).replace('hx-btn', 'hx-btn sm') + '</div>' : '') +
        (cur && (j.nx || ac.length) ? '<div class="jv-do">' + (j.nx ? '<p>' + esc(j.nx) + '</p>' : '') + (ac.length ? '<div>' + ac.slice(-3).map(function (a, m, l) { return btn(a[0], esc(a[1]), a[2] || c.id, m === l.length - 1 ? 'pri' : '').replace('hx-btn', 'hx-btn sm'); }).join('') + '</div>' : '') + '</div>' : '') + '</div></li>';
    }).join('');
    [60, 300].forEach(function (t) { setTimeout(function () { document.querySelectorAll('ol.jv').forEach(function (o) { var l = o.querySelector('li.cur'); if (l) o.scrollTop = Math.max(0, l.offsetTop - o.offsetTop - 34); }); }, t); });
    return '<section class="jv-card"><div class="rec-lh"><h3>Hiring progress</h3><em>' + (j.stop ? 'Not Hired' : j.p > 5 ? 'Joined' : 'Step ' + (at + 1) + ' of 6') + '</em></div><div class="jv-bar"><u style="width:' + Math.round(Math.min(j.p, 6) / 6 * 100) + '%"></u></div><ol class="jv">' + rows + '</ol></section>';
  }

  A.jrSee = function (b) { var r = b.closest('.sl-jr'), n = +b.dataset.v; r.querySelectorAll('li').forEach(function (l, i) { l.classList.toggle('see', i === n); }); r.querySelectorAll('.jr-s>div').forEach(function (d, i) { d.hidden = i !== n; }); };
  function redraw(c) { var r = K.OV && K.OV.dataset.rec; K.save(); K.render(); if (r === 'OFFER') offerView(c); else if (/^INT/.test(r || '')) interview(K.DB.interviews.find(function (x) { return x.id === r; })); else if (r) candPage(c.id); }
  A.jrShort = function (b) { A.candStatus({ dataset: { id: b.dataset.id, v: 'Shortlisted' } }); };
  function sendAppr(c, open) { if (c.status === 'New') oldSt({ dataset: { id: c.id, v: 'Shortlisted' } }); c.intDone = true; var o = mk(c); o.apHist = o.apHist || []; o.apHist.push({ at: new Date().toISOString(), by: who(), text: 'Sent for approval' }); c.history.push({ date: K.iso(K.today()), text: c.intSkip ? 'Sent for approval without an interview' : 'Interviews finished, sent for approval' }); K.audit('Sent for approval ' + c.id); K.save(); K.closeOverlay(); K.render(); if (open) { A.rtab({ dataset: { v: 'offers' } }); offerView(c); } K.toast('Sent for approval'); }
  /* chosen by management without rounds: no interview and no HR or technical approval. With the offer accepted the candidate goes to
     Offer Accepted and onboarding, otherwise to Approval until they accept. It can be undone while nobody has worked on the onboarding case */
  function mgOk(c) { var o = offOf(c.id); return ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0 && !c.mgmt && !(o && o.chain.every(function (x) { return x.done; })); }
  function mgCan(c) { var cs = K.DB.cases.find(function (x) { return x.cand === c.id; }); return !cs || (!cs.exception && untouched(cs)); }
  function room(v) { return v && !v.deleted && v.status !== 'Closed' && v.status !== 'On hold' && K.filled(v) < +v.openings; }
  A.mgSel = function (b) {
    var c = K.cand(b.dataset.id); if (!c || !mgOk(c)) return; var v0 = K.vac(c.vacancy), okV = room(v0), day = K.iso(K.today()), G = '<div class="hx-grid2">';
    var open = mineOf(c).filter(function (i) { return /cheduled/.test(i.status); }), cur = window.HXCUR.offer(c);
    var vs = okV ? [] : K.DB.vacancies.filter(room).sort(function (x, y) { return (y.company === coOf(c)) - (x.company === coOf(c)); }).map(function (v) { return [v.id, v.name + ' · ' + v.company + ' (' + (v.openings - K.filled(v)) + ' left)']; });
    K.modal('Select by management', '<div class="ap-who"><div><b>' + esc(K.cname(c)) + '</b><span>' + esc(c.id + ' · ' + (v0 ? v0.name : 'Unlinked')) + '</span></div></div>' + (open.length ? '<p class="hx-help">' + (open.length === 1 ? 'The scheduled interview' : open.length + ' scheduled interviews') + ' will be cancelled.</p>' : '') +
      (okV ? '' : field('Vacancy', sel('mgVac', vs, '', 'Select'), true) + '<p class="hx-help">' + (v0 ? 'The vacancy of this candidate is closed or full. Choose another one.' : 'This candidate is not linked to a vacancy.') + '</p>') +
      G + field('Selected by', inp('mgBy', short(K.M.users.find(function (u) { return /\(Mgmt\)/.test(u); }) || 'Abhinav Sir'), 'text', 'readonly'), true) + field('Date', inp('mgDt', day, 'date', 'max="' + day + '"'), true) + '</div>' +
      field('Reason', K.ta('mgWhy', ''), true) + G + K.curField('mgCur', cur, 'Currency') + K.payField('Offered salary', 'mgSal', c.offSal || '', cur, true) + '</div>' + field('Approval document', K.fileInp('mgFile', '')) + field('Has the candidate accepted the offer?', sel('mgAcc', ['Yes', 'No'], '', 'Select'), true) + '<p class="hx-help" id="mg-to" role="status" hidden></p>',
      '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Submit</button>');
    var md = K.MD, m = md.querySelector('.hx-modal'), g = function (n) { var e = md.querySelector('[name="' + n + '"]'); return e ? e.value.trim() : ''; }; m.classList.add('apx-m'); if (window.HXFILES.chips) window.HXFILES.chips(m);
    ['input', 'change'].forEach(function (t) { md.addEventListener(t, function (e) { var f = e.target.closest('.hx-field'), x = f && f.querySelector('.hx-err'); if (x) x.textContent = ''; }); });
    md.addEventListener('change', function (e) { if (e.target.name !== 'mgAcc') return; var h = md.querySelector('#mg-to'); h.hidden = !e.target.value; h.textContent = e.target.value === 'Yes' ? 'Goes to Offer Accepted, and an onboarding case opens in Docs pending.' : 'Waits in Approval. Move the card to Offer Accepted when the candidate accepts.'; });
    K.UI.mok = function () {
      K.clearErr(md); var ok = true, bad = function (l, t) { K.setErr(md, l, t); ok = false; }, yes = g('mgAcc') === 'Yes', v = okV ? v0 : K.vac(g('mgVac')), by = short(g('mgBy')), dt = g('mgDt'), why = g('mgWhy');
      if (!v) bad('Vacancy', 'Choose a vacancy'); if (!by) bad('Selected by', 'Enter who selected the candidate'); if (!dt || dt > day) bad('Date', dt ? 'The date cannot be in the future' : 'Required'); if (!why) bad('Reason', 'Write the reason'); if (!g('mgAcc')) bad('Has the candidate accepted the offer?', 'Choose Yes or No'); if (!(+g('mgSal') > 0)) bad('Offered salary', 'Enter the offered salary');
      if (!ok) { var e = [].find.call(md.querySelectorAll('.hx-err'), function (x) { return x.textContent; }); if (e) e.parentNode.scrollIntoView({ block: 'center' }); return false; }
      var had = offOf(c.id), o = mk(c), page = K.OV && K.OV.dataset.rec === c.id;
      c.mgmt = { by: by, date: dt, reason: why, prev: { offer: had ? JSON.parse(JSON.stringify(had)) : null, status: c.status, reason: c.reason, vacancy: c.vacancy, offSal: c.offSal, offCur: c.offCur, empId: c.empId, intDone: c.intDone, intSkip: c.intSkip, ints: open.map(function (i) { return [i.id, i.status]; }) } };
      open.forEach(function (i) { i.status = 'Cancelled'; }); c.vacancy = v.id; c.company = v.company; c.intDone = true; if (!mineOf(c).some(function (i) { return i.status === 'Completed'; })) c.intSkip = { reason: 'Selected by management', by: by, date: dt };
      o.chain.forEach(function (x, n) { var last = n === o.chain.length - 1; if (!last && x.done) return; x.done = true; x.at = dt; x.setBy = who(); if (last) { x.by = by + ' (Mgmt)'; x.status = 'Approved'; x.comment = why; x.file = g('mgFile'); } else { x.status = 'Non-Applicable'; x.comment = 'Selected by management'; } });
      o.apWait = false; o.inOffer = true; o.salary = g('mgSal'); o.currency = g('mgCur'); (o.apHist = o.apHist || []).push({ at: new Date().toISOString(), by: who(), text: 'Selected by management: ' + by + ' (' + why + ')' }); if (o.salary) c.offSal = o.salary; c.offCur = o.currency;
      (c.history = c.history || []).push({ date: day, text: 'Selected by management, ' + by + ': ' + why }); K.audit('Selected by management: ' + c.id);
      if (yes) { o.status = 'Accepted'; o.issued = o.issued || dt; o.accepted = dt; } else if (c.status !== 'Shortlisted') { c.status = 'Shortlisted'; c.reason = ''; c.statusDate = day; }
      setTimeout(function () { if (yes) { K.doSelect(c, v); if (page) candPage(c.id); } else { redraw(c); K.toast(K.cname(c) + ' is selected by management. Waiting in Approval.'); } }, 0);
    };
  };
  A.mgUndo = function (b) {
    var c = K.cand(b.dataset.id), p = c && c.mgmt && c.mgmt.prev; if (!p) return; if (!mgCan(c)) return K.toast('Onboarding has already started, so the selection cannot be undone', true);
    var cs = K.DB.cases.find(function (x) { return x.cand === c.id; }), page = K.OV && K.OV.dataset.rec === c.id;
    K.confirmBox('Undo the selection of ' + K.cname(c) + '?', 'The candidate goes back to ' + K.lbl(p.status) + (cs ? ', and the empty onboarding case ' + cs.id + ' is removed.' : '.'), 'Undo selection', function () {
      var D = K.DB, v = K.vac(c.vacancy), at = D.offers.findIndex(function (x) { return x.cand === c.id; }); if (cs) D.cases.splice(D.cases.indexOf(cs), 1); if (at >= 0) { if (p.offer) D.offers[at] = p.offer; else D.offers.splice(at, 1); }
      ['status', 'reason', 'vacancy', 'offSal', 'offCur', 'empId', 'intDone', 'intSkip'].forEach(function (k) { c[k] = p[k]; }); (p.ints || []).forEach(function (x) { var i = D.interviews.find(function (y) { return y.id === x[0]; }); if (i) i.status = x[1]; });
      c.mgmt = null; c.statusDate = K.iso(K.today()); c.history.push({ date: c.statusDate, text: 'Selection by management undone' }); if (v) K.refreshVacancy(v); K.audit('Selection by management undone: ' + c.id); K.save(); K.render(); setTimeout(function () { if (page) candPage(c.id); }, 0); K.toast('Selection undone');
    });
  };
  /* interviews skipped with a reason: the candidate goes on to approval. It can be undone until someone has approved */
  /* the same moment as the button in Hiring progress: shortlisted, no interview yet, nobody has approved */
  function canSkip(c) { return !c.intSkip && jr(c).acts.some(function (a) { return a[0] === 'intSkip'; }); }
  A.intSkip = function (b) {
    var c = K.cand(b.dataset.id); if (!c || mineOf(c).some(function (i) { return i.status !== 'Cancelled'; })) return;
    K.modal('Skip interview', '<div class="ap-who"><div><b>' + esc(K.cname(c)) + '</b><span>' + esc(c.id + ' · ' + ((K.vac(c.vacancy) || {}).name || 'Unlinked')) + '</span></div><div class="ap-to"><span>Moving to</span><b>Approval</b></div></div><p class="hx-help">The candidate goes to approval without an interview or a rating. All 3 approvals are still needed.</p>' + field('Reason', K.ta('skipWhy', ''), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Skip interview</button>');
    var md = K.MD; md.querySelector('.hx-modal').classList.add('apx-m');
    K.UI.mok = function () {
      var t = md.querySelector('[name="skipWhy"]').value.trim(); K.clearErr(md); if (!t) { K.setErr(md, 'Reason', 'Write the reason'); return false; }
      var d = K.iso(K.today()); c.intSkip = { reason: t, by: who(), date: d }; c.intDone = true; (c.history = c.history || []).push({ date: d, text: 'Interview skipped by ' + short(who()) + ': ' + t });
      K.audit('Interview skipped for ' + c.id); setTimeout(function () { redraw(c); }, 0); K.toast('Interview skipped. Send for approval next.');
    };
  };
  A.intUnskip = function (b) {
    var c = K.cand(b.dataset.id), o = c && offOf(c.id); if (!c || !c.intSkip) return;
    if (o && o.chain.some(function (x) { return x.done; })) return K.toast('An approval is already given, so the skip cannot be undone', true);
    c.intSkip = null; c.intDone = false; if (o) o.apWait = false; (c.history = c.history || []).push({ date: K.iso(K.today()), text: 'Interview skip undone' });
    K.audit('Interview skip undone for ' + c.id); redraw(c); K.toast('The candidate is back in Interviews');
  };
  A.jrAppr = function (b) { apCheck(K.cand(b.dataset.id), 'send', true); };

  /* ---------- candidate details in the vacancy layout ---------- */
  var CT = { id: '', t: 'details' };
  A.candTab = function (b) { CT.t = b.dataset.v; candPage(b.dataset.id); };
  A.candPen = function (b) { candForm(K.cand(b.dataset.id)); };
  function tabsOf(act, id, cur, l) { return '<div class="hx-dtabs" role="tablist">' + l.map(function (x) { var on = x[0] === cur; return '<button type="button" role="tab" aria-selected="' + on + '" class="hx-dtab' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + id + '" data-v="' + x[0] + '">' + x[1] + (x[2] ? ' (' + x[2] + ')' : '') + '</button>'; }).join('') + '</div>'; }
  function hd(h, r) { return '<div class="rec-th"><h3>' + h + '</h3>' + (r || '') + '</div>'; }
  function kvs(l) { return '<div class="hx-kv">' + l.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div>'; }
  function candPage(id) {
    var c = K.cand(id); if (!c) return; if (CT.id !== id) CT = { id: id, t: 'details' }; if (CT.t === 'pay' || CT.t === 'notes') CT.t = 'offer'; if (CT.t === 'ints') CT.t = 'details'; var v = K.vac(c.vacancy), mine = mineOf(c), L = cards3(c, v, null, false);
    var pen = '<button type="button" class="cpx-pen" data-act="candPen" data-id="' + id + '" aria-label="Edit candidate" title="Edit candidate"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg></button>';
    var docs = docsOf(c.cv, 'CV · ' + c.cvStatus, 'cv', id).concat(docsOf(c.files, 'Other document', 'files', id), mine.reduce(function (o, x) { return o.concat(docsOf(((x.feedback || [])[0] || {}).file, 'Feedback · ' + x.round, 'fb', x.id)); }, []), docsOf((offOf(id) || {}).approvalFile, 'Signed approval', 'ap', id), ((offOf(id) || {}).chain || []).reduce(function (o, x) { return o.concat(docsOf(x.file, apl(x.step), '', id)); }, []));
    var usd = function (n) { return n ? K.money(n, window.HXCUR.cand(c)) : ''; }, OF = offOf(id), CH = OF ? OF.chain : mk0(), NX = OF && nextOf(OF), stopd = ['Rejected', 'Backed off', 'Selected'].indexOf(c.status) >= 0;
    var html = CT.t === 'details' ? hd('Candidate details', pen) + kvs([['Company', coOf(c)], ['Vacancy', v ? v.name : 'Unlinked'], ['Date of birth', c.dob ? fmt(c.dob) : ''], ['Nationality', c.nationality], ['Phone', c.phone], ['Email', c.email], ['Source', c.source]].concat(srcName(c) ? [srcName(c)] : [], [['Total experience', (c.exp || 0) + ' years'], ['Relevant experience', (c.relExp || 0) + ' years'], ['Notice period', c.notice ? c.notice + ' days' : ''], ['Employee ID', c.empId]])) + (c.education || c.remarks ? '<div class="rec-box">' + (c.education ? '<span>Education</span><p>' + esc(c.education) + '</p>' : '') + (c.remarks ? '<span>Remarks</span><p>' + esc(c.remarks) + '</p>' : '') + '</div>' : '')
      : CT.t === 'ints' ? hd('Interviews') + intRows(mine) : CT.t === 'pay' ? hd('Salary', pen) + kvs([['Current salary', K.money(c.curSal, window.HXCUR.cur(c))], ['Expected salary', usd(c.expSal)], ['Offered salary', c.offSal ? K.money(c.offSal, window.HXCUR.offer(c)) : ''], ['Offer status', (offOf(id) || {}).status || 'Not issued']])
      : CT.t === 'fb' ? hd('Feedback') + (fbOf(c).length ? fbOf(c).map(function (i, n) { var f = i.feedback[0] || {}; return '<div class="rec-fbg"><div class="fbg-h"><i>' + (n + 1) + '</i><div><b>' + esc(i.round) + ' round</b><span>' + esc(fmt(i.at) + ' · by ' + (f.by || i.panel.map(short).join(', '))) + '</span></div>' + (f.rec ? chip(f.rec, f.rec === 'Recommend' ? 'c-green' : f.rec === 'Hold' ? 'c-amber' : 'c-red') : '') + '<button type="button" class="hx-btn sm" data-act="intFbEdit" data-id="' + i.id + '">Edit</button></div><div class="rec-fb">' + fbHtml(i, 1) + '</div></div>'; }).join('') : '<div class="rec-emp"><b>No feedback yet</b><span>Feedback from every interview round shows here.</span></div>') : CT.t === 'offer' ? hd('Salary and offer', pen) + (OF ? '' : '<p class="hx-help">The offer is filled in once all approvals are given.</p>') + kvs([['Current salary', K.money(c.curSal, window.HXCUR.cur(c))], ['Expected salary', usd(c.expSal)], ['Approved salary', OF && OF.salary ? K.money(OF.salary, window.HXCUR.offer(c)) : ''], ['Offer status', (OF || {}).status || 'Not issued'], ['Offer issued date', OF && OF.issued ? fmt(OF.issued) : ''], ['Signed approval file', (OF || {}).approvalFile]]) + '<div class="rec-box"><span>Negotiation notes</span><p>' + (OF && OF.notes ? esc(OF.notes) : 'No notes yet.') + '</p></div>'
      : CT.t === 'appr' ? hd('Approvals', '<em class="rec-cnt">' + CH.filter(function (x) { return x.done; }).length + ' of ' + CH.length + ' done</em>' + (OF ? '<button type="button" class="hx-btn sm" data-act="apCheck" data-id="' + id + '">Checklist</button>' : '')) + (OF ? '' : '<p class="hx-help">Approvals start after the candidate is sent for approval.</p>') + '<div class="rec-next ap3">' + CH.map(function (x, k) { return '<div class="as-p ' + (x.done ? 'done' : OF && x === NX ? 'now' : '') + '"><i>' + (x.done ? TICK : k + 1) + '</i><span><b>' + esc(apl(x.step)) + '</b>' + esc(short(x.by) + (x.comment ? ' · ' + x.comment : '')) + '</span><em>' + (x.status === 'Non-Applicable' ? 'Non-Applicable' : x.done ? (x.at ? fmt(x.at).slice(0, 6) : 'Approved') : OF && x === NX ? 'Waiting' : OF ? 'Later' : 'Not started') + '</em></div>'; }).join('') + '</div>'
      : CT.t === 'notes' ? hd('Negotiation notes') + (OF && OF.notes ? '<div class="rec-box"><p>' + esc(OF.notes) + '</p></div>' : '<div class="rec-emp"><b>No notes yet</b><span>' + (OF ? 'Add them with Edit offer.' : 'Notes are added with the offer.') + '</span></div>')
      : hd('Documents', '<button type="button" class="hx-btn sm" data-act="docNew" data-s="files" data-id="' + id + '">+ Add document</button>') + (docs.length ? docRows(docs) : '<div class="rec-emp"><b>No documents yet</b><span>The CV and feedback files show here.</span></div>');
    K.drawer(esc(K.cname(c)), c.id, '<div class="hx-row">' + K.st(c.status) + (c.mgmt ? chip('Selected by management', 'c-navy') : '') + (c.reason ? chip(c.reason, 'c-gray') : '') + '</div><div class="rec-tabs">' + tabsOf('candTab', id, CT.t, [['details', 'Details'], ['fb', 'Feedback', fbOf(c).length], ['docs', 'Documents', docs.length], ['offer', 'Offer'], ['appr', 'Approvals', OF ? CH.filter(function (x) { return x.done; }).length + '/' + CH.length : '']]) + html + '</div><div class="rec-low">' + L[0] + L[1] + jrBar(c, 'cand') + '</div>' + actList(actOf(c, mine)),
      (OF ? btn('offerEdit', 'Edit offer', id) : '') + (NX ? btn('offerApprove', 'Approve', id, 'pri') : OF && canSel(c, OF) ? btn('offerToSelect', 'Move to Offer Accepted', id, 'pri') : stopd ? '' : btn('intNewFor', 'Schedule interview', id, 'pri'))); K.OV.dataset.rec = id;
  }

  /* ---------- schedule interview: company, then the vacancy and the candidate of that company ---------- */
  var SI = null;
  function openInts(id) { return K.DB.interviews.filter(function (x) { return x.cand === id && /cheduled/.test(x.status); }); }
  function intForm(i, candId) {
    overPage(function () { intForm0(i, candId); });
  }
  function intBy(id) { return K.DB.interviews.find(function (x) { return x.id === id; }); }
  A.intResB = function (b) { K.closeModal(); intForm(intBy(b.dataset.id)); };
  A.intCancelB = function (b) { var x = intBy(b.dataset.id), c = K.cand(x.cand); K.closeModal(); K.confirmBox('Cancel the ' + x.round + ' interview?', K.cname(c) + "'s interview on " + time(x) + ' will be cancelled. The other rounds stay as they are.', 'Cancel interview', function () { x.status = 'Cancelled'; c.history.push({ date: K.iso(K.today()), text: x.round + ' interview cancelled' }); K.audit('Cancelled ' + x.id); redraw(c); K.toast('Interview cancelled'); }, true); };
  A.intFbEdit = function (b) { fbForm(intBy(b.dataset.id || (K.OV && K.OV.dataset.rec)), true); };
  /* forms opened from a details page open over it: the page stays behind and comes back after Cancel and after saving */
  function overPage(open) { open(); } /* hx.js keeps the page behind every form */
  var oldIS = A.intSave;
  A.intSave = function (b) {
    var ov = K.OV, id = (ov.querySelector('[name="cand"]') || {}).value, ed = K.UI.intEditing; if (!ed) return manySave(); K.clearErr(ov);
    var rd = (ov.querySelector('[name="round"]') || {}).value, dd = ov.querySelector('[name="atd"]'), tt = ov.querySelector('[name="att"]'), ok = true;
    if (dd && tt) { if (!dd.value) { K.setErr(ov, 'Date', 'Choose the date'); ok = false; } if (!tt.value) { K.setErr(ov, 'Time', 'Choose the time'); ok = false; } ov.querySelector('[name="at"]').value = dd.value && tt.value ? dd.value + 'T' + tt.value : ''; }
    if (!rd) { K.setErr(ov, 'Round', 'Choose the round'); ok = false; }
    if (ok) openInts(id).forEach(function (x) { if (x.id === ed.id) return; if (x.round === rd) { K.setErr(ov, 'Round', 'The ' + rd + ' round is already scheduled on ' + time(x)); ok = false; } if (x.at === ov.querySelector('[name="at"]').value) { K.setErr(ov, 'Time', 'The ' + x.round + ' round is at the same time'); ok = false; } });
    if (!ok) return;
    oldIS(b);
  };
  /* new interviews: one candidate, any number of rounds. Every round is a record of its own, so each has its own status */
  function rdRow(c, x) {
    x = x || {}; var pn = x.panel || [];
    return '<div class="sl-rp-r si-rd" data-rd><div class="sl-rp-h"><span class="sl-rp-t">Interview</span><button type="button" class="sl-bin" data-act="siRowDel" aria-label="Remove round">' + BIN + '</button></div><div class="sl-rp-g">' + field('Round', sel('round', rdOpts(c), x.round || '', 'Select round', 'data-chg="siRd"'), true) + field('Mode', sel('mode', ['In person', 'Video', 'Phone'], x.mode || 'In person'), true) + field('Date', inp('atd', x.date || '', 'date'), true) + field('Time', sel('att', tmOpts(''), x.time || '', 'Select time'), true) +
      '<div class="cpx-w">' + field('Interviewer / Panel', '<div class="hx-list">' + K.M.users.map(function (u) { return '<label class="hx-check"><input type="checkbox" data-panel value="' + esc(u) + '"' + (pn.indexOf(u) >= 0 ? ' checked' : '') + '> ' + esc(u) + '</label>'; }).join('') + '</div>', true) + '</div><div class="cpx-w">' + field('Location / link', inp('loc', x.loc || '')) + '</div></div></div>';
  }
  function manyRows() { return [].slice.call(SI.ov.querySelectorAll('[data-rd]')); }
  function siBtn() { var n = manyRows().length, b = SI.ov.querySelector('[data-act="intSave"]'); if (b) b.textContent = n > 1 ? 'Schedule ' + n + ' rounds' : 'Schedule'; manyRows().forEach(function (r) { r.querySelector('.sl-bin').hidden = n < 2; }); }
  /* the next round that is neither held, scheduled nor already in the form */
  function freeRd(c) { var used = manyRows().map(function (r) { return r.querySelector('[name="round"]').value; }).concat(c ? mineOf(c).filter(function (i) { return i.status !== 'Cancelled'; }).map(function (i) { return i.round; }) : []); return newRounds().find(function (r) { return used.indexOf(r) < 0; }) || ''; }
  A.siRow = function () { var c = K.cand(SI.ov.querySelector('[name="cand"]').value), b = SI.ov.querySelector('#si-rd'); b.insertAdjacentHTML('beforeend', rdRow(c, { round: c ? freeRd(c) : '' })); K.enhance(SI.ov); siBtn(); rdLock(); setTimeout(rdLock, 0); b.lastElementChild.scrollIntoView({ block: 'nearest' }); };
  A.siRowDel = function (b) { b.closest('[data-rd]').remove(); siBtn(); };
  function manySave(go) {
    var ov = K.OV, id = ov.querySelector('[name="cand"]').value, c = K.cand(id), ok = true, day = K.iso(K.today()); K.clearErr(ov);
    if (!c) { K.setErr(ov, 'Candidate', 'Choose the candidate'); ok = false; }
    var l = manyRows().map(function (r) { function v(n) { return r.querySelector('[name="' + n + '"]').value; } return { row: r, round: v('round'), date: v('atd'), time: v('att'), mode: v('mode'), loc: v('loc').trim(), panel: [].map.call(r.querySelectorAll('[data-panel]:checked'), function (x) { return x.value; }) }; });
    var open = c ? openInts(id) : [];
    l.forEach(function (x, n) {
      function bad(k, m) { K.setErr(x.row, k, m); ok = false; } x.at = x.date && x.time ? x.date + 'T' + x.time : '';
      if (!x.round) bad('Round', 'Choose the round'); if (!x.date) bad('Date', 'Choose the date'); if (!x.time) bad('Time', 'Choose the time'); if (!x.panel.length) bad('Interviewer / Panel', 'Choose at least one interviewer');
      var was = open.find(function (i) { return i.round === x.round; }), clash = open.find(function (i) { return x.at && i.at === x.at; });
      if (x.round && l.some(function (y, m) { return m < n && y.round === x.round; })) bad('Round', 'This round is in the form twice'); else if (was) bad('Round', 'Already scheduled on ' + time(was));
      if (x.at && l.some(function (y, m) { return m < n && y.at === x.at; })) bad('Time', 'Another round is at the same time'); else if (clash) bad('Time', 'The ' + clash.round + ' round is at this time');
    });
    if (!ok) { var e = [].find.call(ov.querySelectorAll('.hx-err'), function (n) { return n.textContent; }); if (e) e.parentNode.scrollIntoView({ block: 'center' }); return; }
    /* an interviewer who is already busy at that time: HR decides */
    var busy = []; l.forEach(function (x) { K.DB.interviews.forEach(function (i) { if (i.at !== x.at || !/cheduled/.test(i.status)) return; (i.panel || []).forEach(function (u) { if (x.panel.indexOf(u) >= 0) busy.push(short(u) + ' already has the ' + i.round + ' interview of ' + K.cname(K.cand(i.cand)) + ' on ' + time(i)); }); }); });
    if (busy.length && !go) return K.confirmBox('Interviewer is busy', busy.join('. ') + '.', 'Schedule anyway', function () { manySave(true); });
    l.sort(function (a, b) { return a.at < b.at ? -1 : 1; }).forEach(function (x) { var i = { id: K.next('INT'), cand: id, round: x.round, panel: x.panel, at: x.at, mode: x.mode, loc: x.loc, status: 'Scheduled', feedback: [] }; K.DB.interviews.push(i); c.history.push({ date: day, text: x.round + ' interview scheduled' }); K.audit('Scheduled ' + i.id); });
    c.stage = l[0].round; K.closeOverlay(); K.save(); K.render(); K.toast(l.length > 1 ? l.length + ' interview rounds scheduled' : 'Interview scheduled');
  }
  function intMany(candId) {
    var c = K.cand(candId), fix = !!c, G = '<div class="hx-grid2">';
    K.drawer('Schedule interview', '', (fix ? '' : G + field('Company', sel('sico', [], '', 'Select', 'data-chg="siCo"'), true) + field('Vacancy', sel('siva', [], '', 'All vacancies', 'data-chg="siVa"')) + '</div>') + '<input type="hidden" name="cand" value="' + esc(candId || '') + '"><div class="hx-field sl-ppl" id="si-who"></div><div id="si-card"></div><div class="sl-rp-top"><p class="hx-sub">Interview rounds</p><button type="button" class="sl-add" data-act="siRow" aria-label="Add another round" title="Add another round">' + ADD + '</button></div><div class="si-rds" id="si-rd"></div>',
      '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="intSave">Schedule</button>');
    K.UI.intEditing = null; SI = { ov: K.OV, fix: fix, co: CO.v, va: '', many: true }; K.OV.querySelector('#si-rd').innerHTML = rdRow(c, { round: c ? freeRd(c) : '' }); siDraw(); siBtn(); rdLock(); setTimeout(rdLock, 0);
  }
  /* a round that is not needed for this candidate */
  function intNa(i) { var c = K.cand(i.cand); K.confirmBox('Mark the ' + i.round + ' round as Non-Applicable?', K.cname(c) + ' will not need this round. It is not counted as pending and does not stop the next steps.', 'Mark as Non-Applicable', function () { i.status = 'Non-Applicable'; c.history.push({ date: K.iso(K.today()), text: i.round + ' interview marked Non-Applicable' }); K.audit('Marked Non-Applicable ' + i.id); redraw(c); K.toast(i.round + ' round marked Non-Applicable'); }); }
  function intForm0(i, candId) {
    if (!i) return intMany(candId);
    var x = i || { cand: candId || '', round: '', panel: [], at: '', mode: 'In person', loc: '' }, c = K.cand(x.cand), fix = !!(i || c), G = '<div class="hx-grid2">';
    K.drawer(i ? 'Reschedule interview' : 'Schedule interview', '', (fix ? '' : G + field('Company', sel('sico', [], '', 'Select', 'data-chg="siCo"'), true) + field('Vacancy', sel('siva', [], '', 'All vacancies', 'data-chg="siVa"')) + '</div>') + '<input type="hidden" name="cand" value="' + esc(x.cand) + '"><div class="hx-field sl-ppl" id="si-who"></div><div id="si-card"></div>' +
      G + field('Round', sel('round', rdOpts(c, i), x.round || '', 'Select round', 'data-chg="siRd"' + (c ? '' : ' disabled')), true) + field('Date', inp('atd', String(x.at || '').slice(0, 10), 'date'), true) + '</div>' + G + field('Time', sel('att', tmOpts(String(x.at || '').slice(11, 16)), String(x.at || '').slice(11, 16), 'Select time'), true) + field('Mode', sel('mode', ['In person', 'Video', 'Phone'], x.mode)) + '</div><input type="hidden" name="at" value="' + esc(x.at || '') + '">' + field('Interviewer / Panel', '<div class="hx-list">' + K.M.users.map(function (u) { return '<label class="hx-check"><input type="checkbox" data-panel value="' + esc(u) + '"' + (x.panel.indexOf(u) >= 0 ? ' checked' : '') + '> ' + esc(u) + '</label>'; }).join('') + '</div>', true) + field('Location / link', inp('loc', x.loc)),
      '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="intSave">' + (i ? 'Reschedule' : 'Schedule') + '</button>');
    K.UI.intEditing = i; SI = { ov: K.OV, fix: fix, co: CO.v, va: '' }; siDraw(); rdLock(); setTimeout(rdLock, 0);
  }
  function tmOpts(cur) { var l = []; for (var m = 0; m < 1440; m += 15) l.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); if (cur && l.indexOf(cur) < 0) { l.push(cur); l.sort(); } return l.map(function (t) { var h = +t.slice(0, 2); return [t, (h % 12 || 12) + ':' + t.slice(3) + (h < 12 ? ' AM' : ' PM')]; }); }
  function siPool() { return K.DB.candidates.filter(function (c) { return ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0 && !finalDone(c); }); }
  function finalDone(c) { var l = newRounds(), fin = l[l.length - 1]; return !!fin && mineOf(c).some(function (x) { return x.round === fin && x.status === 'Completed'; }); }
  function rdLock() { var o = SI && SI.ov; if (!o) return; var on = !!o.querySelector('[name="cand"]').value; o.querySelectorAll('[name="round"]').forEach(function (rs) { rs.disabled = !on; var w = rs.closest('.hx-field'), dd = w && w.querySelector('.hx-dd'); if (dd) dd.disabled = !on; if (w) { w.classList.toggle('is-off', !on); w.title = on ? '' : 'Choose the candidate first'; } }); }
  /* rounds this candidate already finished, to mark them in the list and warn before repeating one */
  function doneRd(c, skip) { var o = {}; if (c) mineOf(c).forEach(function (x) { if (x.status === 'Completed' && (!skip || x.id !== skip.id)) o[x.round] = x; }); return o; }
  /* Screening is no longer offered for new interviews; an old interview keeps its round when it is edited */
  var NO_RD = ['Screening'];
  function newRounds(keep) { return (K.M.rounds || []).filter(function (r) { return NO_RD.indexOf(r) < 0 || r === keep; }); }
  function rdOpts(c, skip) { var d = doneRd(c, skip); return newRounds(skip && skip.round).map(function (r) { return [r, d[r] ? r + ' · done on ' + fmt(d[r].at) : r]; }); }
  C.siRd = function (t) {
    var o = SI.ov, c = K.cand(o.querySelector('[name="cand"]').value), d = doneRd(c, K.UI.intEditing)[t.value]; SI.rs = t; K.setErr(t.closest('[data-rd]') || o, 'Round', ''); if (!d) return;
    var f = (d.feedback || [])[0], av = f ? (f.r.reduce(function (a, b) { return a + b; }, 0) / f.r.length).toFixed(1) : '';
    K.modal('Round already done', '<p class="cpx-sub">' + esc(K.cname(c)) + ' already had the ' + esc(t.value) + ' round on ' + esc(time(d)) + (f ? ', rated ★ ' + av + ' (' + esc(f.rec) + ')' : '') + '.</p><p class="hx-help">Do you want to schedule the same round again?</p>', '<button class="hx-btn" data-act="siRdNo">Choose another round</button><button class="hx-btn pri" data-act="mok">Yes, schedule again</button>');
    K.UI.mok = function () {};
  };
  A.siRdNo = function () { K.closeModal(); var s = SI.rs; s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true })); K.enhance(SI.ov); var dd = s.parentNode.querySelector('.hx-dd'); if (dd) dd.textContent = 'Select round'; };
  function siDraw() {
    var o = SI.ov, id = o.querySelector('[name="cand"]').value, c = K.cand(id), q = function (n) { return o.querySelector(n); };
    if (!SI.fix) {
      var cs = CO.list(), none = siPool().some(function (x) { return !coOf(x); }); q('[name="sico"]').innerHTML = K.opts(cs.concat(none ? [['__none', 'No company yet']] : []), SI.co, 'Company*');
      q('[name="siva"]').innerHTML = K.opts(K.DB.vacancies.filter(function (v) { return live(v) && v.status !== 'Closed' && (!SI.co || v.company === SI.co); }).map(function (v) { return [v.id, v.name]; }), SI.va, 'Vacancy');
      q('#si-who').innerHTML = window.SLPeople.field('Candidate*', c ? [{ id: c.id, name: K.cname(c) }] : [], 'siAdd', 'siDrop') + '<span class="hx-err" data-err="Candidate"></span>';
    } else q('#si-who').remove && q('#si-who') && q('#si-who').remove();
    var card = q('#si-card'); if (!c) card.innerHTML = ''; else { var j = jr(c), v = K.vac(c.vacancy); card.innerHTML = '<div class="as-card si"><span class="av">' + ini(K.cname(c)) + '</span><span><b>' + esc(K.cname(c)) + '</b><small>' + esc([c.id, v ? v.name : 'Unlinked', coOf(c)].filter(Boolean).join(' · ')) + '</small><small>' + esc(j.mine.length ? 'Rounds so far: ' + j.mine.map(function (i) { return i.round + (i.status === 'Completed' ? ' (done)' : i.status === 'Non-Applicable' ? ' (not applicable)' : ' (' + fmt(i.at).slice(0, 6) + ')'); }).join(', ') : 'This is the first round') + '</small></span>' + K.st(c.status) + '</div>'; }
    K.enhance(o);
  }
  function siPut(id) { var o = SI.ov, c = K.cand(id); o.querySelector('[name="cand"]').value = id || ''; if (c) { SI.co = coOf(c) || '__none'; SI.va = c.vacancy || ''; } o.querySelectorAll('[name="round"]').forEach(function (rs) { rs.innerHTML = K.opts(rdOpts(c), '', 'Round*'); rs.value = ''; }); if (c) manyRows().forEach(function (w) { var rs = w.querySelector('[name="round"]'), n = freeRd(c); if (n) rs.value = n; }); siDraw(); rdLock(); setTimeout(rdLock, 0); }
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
    function usd(n) { return n ? K.money(n, window.HXCUR.cand(c)) : ''; }
    function ago(d) { return d === 0 ? 'Today' : d > 0 ? 'In ' + d + (d === 1 ? ' day' : ' days') : -d + (d === -1 ? ' day' : ' days') + ' ago'; }
    function ini(n) { return esc(n.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
    var mine = D.interviews.filter(function (x) { return x.cand === i.cand; }).sort(function (a, b) { return a.at < b.at ? -1 : 1; }), can = ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0;
    var docs = docsOf(c.cv, 'CV · ' + K.cname(c), 'cv', c.id).concat(docsOf(c.files, 'Other document', 'files', c.id), mine.reduce(function (o, x) { return o.concat(docsOf(((x.feedback || [])[0] || {}).file, 'Feedback · ' + x.round, 'fb', x.id)); }, []), v ? docsOf(v.attachments, 'Vacancy file · ' + v.name, 'va', v.id) : []);
    var L3 = cards3(c, v, i, open);
    var TB = [['details', 'Interview details'], ['cand', 'Candidate'], ['fb', 'Feedback', fb.length], ['docs', 'Documents', docs.length]];
    var pen = open ? '<button type="button" class="cpx-pen" data-act="intRes" data-id="' + i.id + '" aria-label="Reschedule interview" title="Reschedule interview"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg></button>' : '';
    var html = IT.t === 'details' ? head('Interview details', '<em class="rec-cnt">' + mine.length + (mine.length === 1 ? ' round' : ' rounds') + '</em>' + pen) + '<div class="ir-all">' + mine.map(function (x, n) { return [x, n]; }).sort(function (a, b) { return (b[0].id === i.id) - (a[0].id === i.id); }).map(function (p) { var x = p[0], n = p[1], me = x.id === i.id, xt = String(x.at).slice(11, 16), f = (x.feedback || [])[0]; return '<div class="ir-box' + (me ? ' me' : '') + '"' + (me ? ' aria-current="true"' : '') + '><div class="ir-bh"><i>' + (n + 1) + '</i><b>' + esc(x.round) + ' round</b>' + K.st(x.status) + (me ? chip('This interview', 'c-navy') : '') + (f ? '<em>★ ' + (f.r.reduce(function (a, b) { return a + b; }, 0) / f.r.length).toFixed(1) + '</em>' : '') + '</div><div class="hx-kv">' + t('Interview ID', x.id) + t('Date and time', fmt(x.at) + (xt ? ', ' + xt : '')) + t('Interviewer / Panel', x.panel.join(', ')) + t('Mode', x.mode) + t('Location / link', x.loc) + (f ? t('Recommendation', f.rec) : t('Feedback', /cheduled/.test(x.status) ? 'Not given yet' : '-')) + '</div></div>'; }).join('') + '</div><div class="hx-kv ir-vac">' + t('Vacancy', v ? v.name : 'Unlinked') + t('Sub-Department', v && v.position) + t('Vacancy owner', v && v.owner) + '</div>'
      : IT.t === 'cand' ? head('Candidate details') + '<div class="hx-kv">' + t('Candidate', K.cname(c)) + t('Candidate ID', c.id) + t('Status', c.status) + t('Source', c.source) + (srcName(c) ? t(srcName(c)[0], srcName(c)[1]) : '') + t('Total experience', (c.exp || 0) + ' years') + t('Relevant experience', (c.relExp || 0) + ' years') + t('Notice period', c.notice ? c.notice + ' days' : '') + t('Expected salary', usd(c.expSal)) + t('Phone', c.phone) + t('Email', c.email) + '</div>' + (c.education || c.remarks ? '<div class="rec-box">' + (c.education ? '<span>Education</span><p>' + esc(c.education) + '</p>' : '') + (c.remarks ? '<span>Remarks</span><p>' + esc(c.remarks) + '</p>' : '') + '</div>' : '')
      : IT.t === 'fb' ? (fb.length ? head(esc(i.round) + ' round feedback') + '<div class="rec-fb">' + fbHtml(i, 1) + '</div>' : head('Feedback') + none(open ? 'No feedback yet' : 'No feedback was given', open ? 'Use Give feedback on top after the interview.' : 'This interview is ' + i.status.toLowerCase() + '.'))
      : head('Documents', '<button type="button" class="hx-btn sm" data-act="docNew" data-s="files" data-id="' + c.id + '">+ Add document</button>') + (docs.length ? docRows(docs) : none('No documents yet', 'The CV, feedback attachments and vacancy files show here.'));
    var rounds = L3[0], score = L3[1], act = actOf(c, mine);
    var body = '<div class="hx-row">' + K.st(i.status) + (open && !late ? chip(ago(days), 'c-navy') : '') + '</div><div class="rec-tabs"><div class="hx-dtabs" role="tablist">' + TB.map(function (x) { var on = x[0] === IT.t; return '<button type="button" role="tab" aria-selected="' + on + '" class="hx-dtab' + (on ? ' on' : '') + '" data-act="intTab" data-id="' + i.id + '" data-v="' + x[0] + '">' + x[1] + (x[2] ? ' (' + x[2] + ')' : '') + '</button>'; }).join('') + '</div>' + html + '</div>' +
      '<div class="rec-low">' + rounds + score + jrBar(c, 'int') + '</div>' + actList(act);
    K.drawer(esc(K.cname(c)), i.id, body, '<span hidden data-id="' + i.id + '"></span>' + (fb.length ? btn('intFbEdit', 'Edit feedback') : '') + btn('intFb', 'Give feedback', '', 'pri').replace('<button', '<button' + (open && !fb.length ? '' : ' disabled title="' + (fb.length ? 'Feedback is already given for this round. Use Edit feedback.' : 'This interview is ' + i.status.toLowerCase() + '.') + '"')));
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
    var l = K.DB.interviews.filter(function (i) { var c = K.cand(i.cand) || {}, v = K.vac(c.vacancy) || {}; return CO.cand(c) && (!IL.st || i.status === IL.st) && (!IL.rd || i.round === IL.rd) && has(IL.q, [c.id, K.cname(c), v.name, i.panel.join(' ')]); }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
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
  /* Decision and offer: four stages in order. Every candidate sits in the stage they are in, with the one button for the next step */
  var OS = [['ready', 'Send for approval', 'Interviews are over. Send the candidate for approval to start the decision.'], ['appr', 'Approval', 'HR, technical and management approve one after another.'], ['offer', 'Offer', 'All approvals are done. Issue the offer and record the reply.'], ['sel', 'Offer Accepted', 'The candidate accepted the offer. Onboarding takes it from here.']];
  function osOf(c) { var j = jr(c); if (j.stop) return j.p >= 2 ? 'stop' : ''; if (j.p >= 5) return 'sel'; if (j.o && j.o.apWait) return 'ready'; if (j.p >= 3) return 'offer'; if (j.p === 2) return 'appr'; return j.p === 1 && j.acts.some(function (a) { return a[0] === 'jrAppr'; }) && j.mine.some(function (i) { return i.status === 'Completed'; }) ? 'ready' : ''; }
  A.rlOs = function (b) { IL.ot = b.dataset.v; K.render(); };
  function offerList() {
    var base = K.DB.candidates.filter(function (c) { return CO.cand(c) && osOf(c) && fbOk(c); }), cnt = {}; base.forEach(function (c) { var k = osOf(c); cnt[k] = (cnt[k] || 0) + 1; });
    if (!IL.ot || (!cnt[IL.ot] && IL.ot !== 'stop' && !IL.oset)) IL.ot = (OS.find(function (x) { return cnt[x[0]] && x[0] !== 'sel'; }) || OS.find(function (x) { return cnt[x[0]]; }) || OS[0])[0]; IL.oset = 1;
    var t = OS.find(function (x) { return x[0] === IL.ot; }) || ['stop', 'Not Hired', 'Rejected or backed off after the interviews.'];
    var l = base.filter(function (c) { var o = offOf(c.id); return osOf(c) === IL.ot && (!IL.os || (IL.os === 'Not issued' ? !(o && o.status) : o && o.status === IL.os)) && has(IL.oq, [c.id, K.cname(c), (K.vac(c.vacancy) || {}).name]); });
    var flow = '<nav class="os-flow" aria-label="Decision stages">' + OS.map(function (x, n) { return '<button type="button" data-act="rlOs" data-v="' + x[0] + '" class="' + (IL.ot === x[0] ? 'on' : '') + '"' + (IL.ot === x[0] ? ' aria-current="step"' : '') + '><i>' + (n + 1) + '</i><span>' + x[1] + '</span><b>' + (cnt[x[0]] || 0) + '</b></button>'; }).join('<span class="os-ar" aria-hidden="true">›</span>') + (cnt.stop ? '<button type="button" data-act="rlOs" data-v="stop" class="st' + (IL.ot === 'stop' ? ' on' : '') + '"><span>Stopped</span><b>' + cnt.stop + '</b></button>' : '') + '</nav><p class="os-why">' + esc(t[2]) + '</p>';
    return '<section class="hx-sec" data-list="Offer List"><div class="hx-sec-h"><p class="hx-sec-t">Decision and offer</p></div><div class="hx-sec-b">' + flow + '<div class="hx-toolbar"><input class="hx-input" placeholder="Search candidate, ID, vacancy" value="' + esc(IL.oq) + '" data-inp="rl_oq">' + (IL.ot === 'offer' ? pick('os', ['Not issued', 'Issued', 'Negotiating', 'Accepted', 'Declined'], 'All offer statuses') : '') + CO.sel() + '</div>' + (l.length ? '<table class="hx-table"><thead><tr><th>Candidate ID</th><th>Candidate</th><th>Vacancy</th><th>Rating</th><th>' + (IL.ot === 'appr' ? 'Approval stage' : IL.ot === 'sel' ? 'Onboarding' : 'Now') + '</th><th>Approved salary</th><th>Offer status</th><th></th></tr></thead><tbody>' + l.map(function (c) {
      var o = offOf(c.id), j = jr(c), a = j.acts.slice(-1)[0], r = rate(c); return '<tr class="click" data-act="offerOpen" data-id="' + c.id + '"><td>' + c.id + '</td><td><b>' + esc(K.cname(c)) + '</b></td><td>' + esc((K.vac(c.vacancy) || {}).name || 'Unlinked') + '</td><td>' + (r ? '★ ' + r.toFixed(1) : '-') + '</td><td>' + (IL.ot === 'appr' ? apMini(c) : esc(j.now)) + '</td><td>' + (o && o.salary ? K.money(o.salary, window.HXCUR.offer(c)) : '-') + '</td><td>' + (o && o.status ? K.st(o.status) : '-') + '</td>' + dots('offerMenu', c.id) + '</tr>';
    }).join('') + '</tbody></table>' : '<div class="hx-empty">' + ({ ready: 'Nobody is waiting to be sent. When a candidate\'s interviews are over, they show here with a Send for approval button.', appr: 'No candidate is waiting for approval.', offer: 'No approved candidate is waiting for an offer.', sel: 'No candidate has accepted an offer yet.' }[IL.ot] || 'Nobody here.') + '</div>') + '</div></section>';
  }

  function canSel(c, o) { return !nextOf(o) && ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0; }
  A.offerMenu = function (b, e) {
    e.stopPropagation(); var c = K.cand(b.dataset.id), o = mk(c), n = nextOf(o), it = [{ label: 'View', fn: function () { offerView(c); } }];
    if (n) it.push({ label: 'Give ' + apl(n.step), fn: function () { approve(c); } }); it.push({ label: 'Edit offer', fn: function () { offerForm(c); } }); if (canSel(c, o)) it.push({ label: 'Move to Offer Accepted', fn: function () { K.selectFlow(c); } });
    it.push({ label: 'Open candidate', fn: function () { A.candView({ dataset: { id: c.id } }); } }); K.menu(b, it);
  };
  A.offerOpen = function (b) { offerView(K.cand(b.dataset.id)); };
  var OT = { id: '', t: 'offer' };
  A.offTab = function (b) { OT.t = b.dataset.v; offerView(K.cand(b.dataset.id)); };
  function offerView(c) { var o = offOf(c.id); CT = { id: c.id, t: o && nextOf(o) ? 'appr' : 'offer' }; candPage(c.id); }
  function offerView0(c) {
    var o = mk(c), v = K.vac(c.vacancy) || {}, n = nextOf(o), mine = mineOf(c), L = cards3(c, K.vac(c.vacancy), null, false); if (OT.id !== c.id) OT = { id: c.id, t: 'offer' };
    var html = OT.t === 'offer' ? hd('Offer details') + kvs([['Company', coOf(c)], ['Vacancy', v.name || 'Unlinked'], ['Department', v.dept], ['Expected salary', c.expSal ? K.money(c.expSal, window.HXCUR.cand(c)) : ''], ['Approved salary', o.salary ? K.money(o.salary, window.HXCUR.offer(c)) : ''], ['Offer status', o.status || 'Not issued'], ['Offer issued date', o.issued ? fmt(o.issued) : ''], ['Signed approval file', o.approvalFile]])
      : OT.t === 'notes' ? hd('Negotiation notes') + (o.notes ? '<div class="rec-box"><p>' + esc(o.notes) + '</p></div>' : '<div class="rec-emp"><b>No notes yet</b><span>Add them with Edit offer.</span></div>')
      : hd('Interview results') + intRows(mine);
    var ap3 = '<section><div class="rec-lh"><h3>Approvals</h3><em>' + o.chain.filter(function (s) { return s.done; }).length + ' of ' + o.chain.length + ' done</em></div><div class="rec-next ap3">' + o.chain.map(function (s, k) { return '<div class="as-p ' + (s.done ? 'done' : s === n ? 'now' : '') + '"><i>' + (s.done ? TICK : k + 1) + '</i><span><b>' + esc(apl(s.step)) + '</b>' + esc(short(s.by) + (s.comment ? ' · ' + s.comment : '')) + '</span><em>' + (s.status === 'Non-Applicable' ? 'Non-Applicable' : s.done ? (s.at ? fmt(s.at).slice(0, 6) : 'Approved') : s === n ? 'Waiting' : 'Later') + '</em></div>'; }).join('') + '</div></section>';
    K.drawer(esc(K.cname(c)), c.id, '<div class="hx-row">' + K.st(c.status) + '</div><div class="rec-tabs">' + tabsOf('offTab', c.id, OT.t, [['offer', 'Offer'], ['ints', 'Interview results', mine.length], ['notes', 'Notes']]) + html + '</div><div class="rec-low">' + ap3 + L[1] + jrBar(c, 'offer') + '</div>' + actList(actOf(c, mine)),
      btn('offerEdit', 'Edit offer', c.id) + (n ? btn('offerApprove', 'Approve', c.id, 'pri') : canSel(c, o) ? btn('offerToSelect', 'Move to Offer Accepted', c.id, 'pri') : ''));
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
    var o = mk(c); K.modal('Edit offer', '<div class="hx-grid2">' + K.curField('cur', window.HXCUR.offer(c)) + K.payField('Approved salary', 'salary', o.salary, window.HXCUR.offer(c), true) + '</div><div class="hx-grid2">' + field('Offer status', sel('status', ['Issued', 'Negotiating', 'Accepted', 'Declined'], o.status, 'Not issued')) + field('Offer issued date', inp('issued', o.issued, 'date')) + '</div>' + field('Signed approval', K.fileInp('approvalFile', o.approvalFile)) + field('Negotiation notes', K.ta('notes', o.notes)), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    var md = K.MD; K.UI.mok = function () { var f = K.formData(md.querySelector('.hx-modal')); K.clearErr(md); if (!(+f.salary > 0)) { K.setErr(md, 'Approved salary', 'Enter the salary'); return false; } if (f.status && !f.issued) { K.setErr(md, 'Offer issued date', 'Required once the offer is issued'); return false; } Object.assign(o, { salary: f.salary, currency: f.cur, issued: f.issued, status: f.status, notes: f.notes, approvalFile: f.approvalFile }); c.offSal = f.salary; K.audit('Offer saved for ' + c.id); back(c); K.toast('Offer saved'); };
  }

  /* ---------- candidate form in steps ---------- */
  var CS = ['Personal', 'CV and experience', 'Salary'], CN = [[['company', 'Company'], ['first', 'First name'], ['dob', 'Date of birth'], ['phone', 'Phone'], ['email', 'Email']], [['cvStatus', 'CV status']], []], CF = null;
  /* a currency of its own beside one amount: the amount shows it at its end (the salary here has another one) */
  function ccField(n, v, lab) { return field(lab || 'Currency', inp(n, v || 'USD', 'text', 'maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" data-inp="csCc" data-chg="csCc"')); }
  function ccPay(lab, n, val, by, v) { return K.payField(lab, n, val, v || 'USD').replace(' data-cur>', ' data-cc="' + by + '">'); }
  /* the currency is typed: any code, kept in capitals; left empty it goes back to what it was */
  C.csCc = function (t, e) {
    var v = t.value.replace(/[\d\s]/g, '').toUpperCase(), at = t.selectionStart; if (!v && !(e && e.type === 'input')) v = t.defaultValue || 'USD'; if (v !== t.value) { t.value = v; if (document.activeElement === t) try { t.setSelectionRange(at, at); } catch (x) {} }
    var b = t.closest('.hx-drawer, .hx-modal') || document; b.querySelectorAll('.hx-suffix[data-cc="' + t.name + '"]').forEach(function (n) { n.textContent = t.value; });
  };
  K.INPUTS.csCc = function (t) { C.csCc(t, { type: 'input' }); };
  window.HXCC = { field: ccField, pay: ccPay };
  /* a referral, an agency and a job portal also ask for the name; Selected by management goes on without interviews (mgSel) */
  var SRC = [['referral', /^referr?al$/i, 'Referral name', 'Enter who referred the candidate'], ['agency', /^agency$/i, 'Agency name', 'Enter the name of the agency'], ['portal', /^job portal$/i, 'Job portal name', 'Enter the name of the job portal']];
  function srcOf(v) { v = String(v || '').trim(); return SRC.find(function (x) { return x[1].test(v); }); }
  function isMg(v) { return /^selected by management$/i.test(String(v || '').trim()); }
  function srcName(c) { var x = srcOf(c.source); return x ? [x[2], c[x[0]]] : null; }
  function srcFields(x) { var on = srcOf(x.source); return SRC.map(function (s) { return '<div data-src="' + s[0] + '" style="grid-column:1/-1"' + (on === s ? '' : ' hidden') + '>' + field(s[2], inp(s[0], x[s[0]] || '', 'text', 'maxlength="80"'), true) + '</div>'; }).join('') + '<p class="hx-help" data-src="mg" role="status" style="grid-column:1/-1"' + (isMg(x.source) && !x.mgmt ? '' : ' hidden') + '>No interview and no HR or technical approval. After saving, enter the selection details.</p>'; }
  function csRef() { var o = CF.ov, v = o.querySelector('[name="source"]').value, on = srcOf(v); o.querySelectorAll('[data-src]').forEach(function (d) { d.hidden = d.dataset.src === 'mg' ? !isMg(v) || !!(CF.c && CF.c.mgmt) : !on || d.dataset.src !== on[0]; }); }
  C.csSrc = function () { K.clearErr(CF.ov); csRef(); var i = CF.ov.querySelector('[data-src]:not([hidden]) input'); if (i && !i.value) i.focus(); };
  /* the same list as in Add Employee */
  function natSel(v) { var l = (window.HXNATIONS || []).slice(); if (v && l.indexOf(v) < 0) l.push(v); return sel('nationality', l, v || '', 'Select'); }
  window.HXCC.nat = natSel;
  function candForm(c) {
    K.UI.candSaved = null; var x = c || { first: '', last: '', dob: '', vacancy: '', cv: '', cvStatus: 'Pending', phone: '', email: '', education: '', exp: '', relExp: '', source: '', notice: '', curSal: '', expSal: '', offSal: '', remarks: '' }, G = '<div class="hx-grid2">';
    var co = coOf(x) || CO.v, sld = !!c && c.status === 'Selected', req = !c || sld, vs = csVac(co, x.vacancy, sld, req);
    var st = [field('Company', sel('company', CO.list(), co, 'Select', 'data-chg="csCo"'), true) + '<div class="cs-vr">' + field('Vacancy', sel('vacancy', vs, x.vacancy, 'Select', 'data-chg="csVa"'), req) + '<div class="cs-av" id="cs-av" role="status" aria-live="polite" hidden></div></div>' + '<p class="rec-none cs-n" id="cs-n" role="status" hidden></p>' + G + field('First name', inp('first', x.first), true) + field('Middle name', inp('middle', x.middle || '')) + '</div>' + G + field('Last name', inp('last', x.last)) + field('Date of birth', inp('dob', x.dob, 'date'), true) + '</div>' + G + field('Phone', inp('phone', x.phone, 'tel'), true) + field('Nationality', natSel(x.nationality)) + '</div>' + field('Email', inp('email', x.email, 'email'), true) + field('Education', K.ta('education', x.education)),
      field('Source', sel('source', K.M.sources || [], x.source, 'Select', 'data-chg="csSrc" data-clr')) + srcFields(x) + G + field('CV', K.fileInp('cv', x.cv)) + field('CV status', sel('cvStatus', ['Received', 'Pending'], x.cvStatus), true) + '</div>' + G + field('Total experience', inp('exp', x.exp, 'number')) + field('Relevant experience', inp('relExp', x.relExp, 'number')) + '</div>' + field('Notice period (days)', inp('notice', x.notice, 'number')),
      '<p class="hx-sub ux-sub">Current salary</p>' + G + ccField('curCur', window.HXCUR.cur(x)) + ccPay('Current salary', 'curSal', x.curSal, 'curCur', window.HXCUR.cur(x)) + '</div><p class="hx-sub ux-sub">Expected and offered salary</p>' + G + K.curField('salCur', x.salCur, 'Currency').replace(/Currency\*/g, 'Currency') + K.payField('Expected salary', 'expSal', x.expSal, x.salCur) + '</div>' + '<div style="grid-column:1/-1">' + K.payField('Offered salary', 'offSal', x.offSal, window.HXCUR.offer(x)).replace(' data-cur>', offOf(x.id) && offOf(x.id).currency ? '>' : ' data-cur>') + '</div>' + field('Remarks', K.ta('remarks', x.remarks))];
    K.drawer(c ? 'Edit ' + esc(K.cname(c)) : 'Add candidate', '', '<ol class="sl-steps">' + CS.map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>' + st.map(function (h, i) { return '<div class="rec-st" data-st="' + i + '">' + h + '</div>'; }).join(''), '<button class="hx-btn" data-act="csBack">Cancel</button><button class="hx-btn pri" data-act="csNext">Next</button>');
    K.UI.candEditing = c; CF = { ov: K.OV, n: 0, c: c, sld: sld, req: req }; csNote(); csAv(); step(0);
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
  A.csNewVac = function () { var c = CF.c; detour(CF.ov, CF.ov.querySelector('[name="company"]').value, function (f, v) { candForm(c); refill(CF.ov, f, ['company', 'vacancy']); csRef(); var co = v ? v.company : f.company; CF.ov.querySelector('[name="company"]').value = co; csFill(co, v ? v.id : ''); }); };
  function csFill(co, id) { var s = CF.ov.querySelector('[name="vacancy"]'); s.innerHTML = K.opts(csVac(co, id, CF.sld, CF.req), id, CF.req ? 'Vacancy*' : 'Vacancy'); csNote(); csAv(); K.enhance(CF.ov); }
  /* seats of the chosen vacancy: openings, selected candidates (rejected and backed off do not count) and what is left */
  function seats(v) { var n = +v.openings || 0, f = K.filled(v); return { n: n, f: f, l: Math.max(0, n - f) }; }
  function csAv() {
    var o = CF.ov, b = o.querySelector('#cs-av'); if (!b) return; var v = K.vac(o.querySelector('[name="vacancy"]').value);
    if (!v) { b.hidden = true; b.innerHTML = ''; return; }
    var x = seats(v); b.hidden = false; b.className = 'cs-av' + (x.l ? '' : ' full');
    b.innerHTML = '<div><b>' + x.n + '</b><span>Total openings</span></div><div><b>' + x.f + '</b><span>Filled</span></div><div><b>' + x.l + '</b><span>Remaining</span></div>';
  }
  C.csCo = function (t) { var id = CF.ov.querySelector('[name="vacancy"]').value, v = K.vac(id); csFill(t.value, v && v.company === t.value ? id : ''); };
  C.csVa = function (t) { var v = K.vac(t.value), c = CF.ov.querySelector('[name="company"]'); K.clearErr(CF.ov); if (v && c.value !== v.company) { c.value = v.company; csFill(v.company, v.id); } csAv(); if (v && !CF.c && !seats(v).l) K.setErr(CF.ov, 'Vacancy', 'No openings left in this vacancy'); };
  function step(n) {
    CF.n = n; var o = CF.ov; o.querySelectorAll('.rec-st').forEach(function (d) { d.hidden = +d.dataset.st !== n; }); o.querySelectorAll('.sl-steps li').forEach(function (l, i) { l.className = i < n ? 'done' : i === n ? 'on' : ''; if (i === n) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    o.querySelector('[data-act="csBack"]').textContent = n ? 'Back' : 'Cancel'; o.querySelector('[data-act="csNext"]').textContent = n < 2 ? 'Next' : CF.c ? 'Save' : 'Create'; o.querySelector('.hx-drawer-b').scrollTop = 0;
  }
  function stepOk(n) {
    var f = K.formData(CF.ov.querySelector('.hx-drawer-b')), ok = true; K.clearErr(CF.ov);
    CN[n].forEach(function (p) { if (!String(f[p[0]] || '').trim()) { K.setErr(CF.ov, p[1], 'Required'); ok = false; } });
    var sr = n === 1 && srcOf(f.source); /* an older record without the name can still be saved */ if (sr && !String(f[sr[0]] || '').trim() && !(CF.c && srcOf(CF.c.source) === sr && !CF.c[sr[0]])) { K.setErr(CF.ov, sr[2], sr[3]); ok = false; }
    if (!n && CF.req && !K.vac(f.vacancy)) { K.setErr(CF.ov, 'Vacancy', CF.sld ? 'A candidate in Offer Accepted needs a vacancy' : 'Choose a vacancy'); ok = false; }
    var vv = !n && K.vac(f.vacancy); if (vv && !seats(vv).l && (!CF.c || CF.c.vacancy !== vv.id)) { K.setErr(CF.ov, 'Vacancy', 'No openings left in this vacancy'); ok = false; }
    if (!n && f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) { K.setErr(CF.ov, 'Email', 'Enter a valid email'); ok = false; } if (!n && f.dob && f.dob >= K.iso(K.today())) { K.setErr(CF.ov, 'Date of birth', 'Must be a past date'); ok = false; } return ok;
  }
  A.csBack = function () { if (CF.n) step(CF.n - 1); else K.closeOverlay(); };
  A.csNext = function () { for (var i = 0; i <= CF.n; i++) if (!stepOk(i)) return step(i); if (CF.n < 2) step(CF.n + 1); else { var s = CF.ov.querySelector('[name="vacancy"]'); if (s.value === 'none') s.value = '';
    if (isMg(CF.ov.querySelector('[name="source"]').value)) { var pv = K.UI.candSaved; K.UI.candSaved = function (t) { if (pv) pv(t); if (t && mgOk(t)) setTimeout(function () { A.mgSel({ dataset: { id: t.id } }); }, 60); }; }
    A.candSave(); } };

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
    if (un && !open) return K.confirmBox('Undo Offer Accepted for ' + K.cname(c) + '?', 'The status will go back to ' + to + '.', 'Undo', function () { oldSt(b); });
    if (to === 'Selected' && !fbOk(c)) return needInt(c, 'moved to Offer Accepted');
    if (to === 'Selected') return oldSt(b);
    if (open) return K.confirmBox(un ? 'Undo Offer Accepted for ' + K.cname(c) + '?' : 'Move back to ' + to + '?', 'The status will go back to ' + to + '. ' + caseText(cs) + (freed(c) && untouched(cs) ? ' The candidate will be unlinked from the vacancy again.' : ''), un ? 'Undo' : 'Change status', function () { oldSt(b); stopCase(); });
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
    K.modal('Which vacancy is ' + esc(K.cname(c)) + ' hired for?', '<p class="cpx-sub">' + (old ? 'The vacancy ' + esc(old.name) + ' is closed or full. Choose another one.' : 'This candidate is not linked to any vacancy.') + '</p>' + (l.length ? '<input class="hx-input" placeholder="Search vacancies" aria-label="Search vacancies" data-inp="lvq"><button type="button" class="rec-new" data-act="lvNew">+ Create a new vacancy</button><div class="hx-list rec-lv" id="hx-lv">' + l.map(function (x) {
      var v = x.v; return '<label class="hx-li' + (x.n > 0 ? '' : ' full') + '" data-name="' + esc(K.norm(v.name + v.company + v.dept)) + '"><input type="radio" name="lv" value="' + v.id + '"' + (x.n > 0 ? '' : ' disabled') + '><span class="rec-lvt"><b>' + esc(v.name) + '</b><small>' + esc([v.company, v.dept].filter(Boolean).join(' · ')) + '</small></span>' + chip(x.n > 0 ? x.n + ' left' : 'Full', x.n > 0 ? 'c-green' : 'c-gray') + '</label>';
    }).join('') + '</div>' : '<p class="rec-none">No open vacancy right now. Create a new one.</p>') + '<span class="hx-err" data-err="lv"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button>' + (l.length ? '<button class="hx-btn pri" data-act="mok">Select</button>' : '<button class="hx-btn pri" data-act="lvNew">New vacancy</button>'));
    K.UI.lvCand = c; K.UI.mok = function () { var r = K.MD.querySelector('[name="lv"]:checked'); if (!r) { K.setErr(K.MD, 'lv', 'Choose a vacancy'); return false; } var v = K.vac(r.value); c.selLink = old ? '' : v.id; c.vacancy = v.id; c.history.push({ date: K.iso(K.today()), text: 'Linked to ' + v.name }); K.closeModal(); K.doSelect(c, v); return false; };
  }
  A.candStatus = function (b) { toStatus(K.cand(b.dataset.id), b.dataset.v); };
  function stItems(c) { return ALLST.filter(function (n) { return n !== 'New'; }).map(function (n) { return { label: K.lbl(n), now: n === c.status, fn: function () { if (n !== c.status) toStatus(c, n); } }; }); }
  A.candStMenu = function (b, e) { e.stopPropagation(); var c = K.cand(b.dataset.id); K.menu(b, (c.status === 'Selected' ? [{ label: 'Undo Offer Accepted', fn: function () { unselect(c); } }] : []).concat(stItems(c).filter(function (x) { return !x.now; }))); };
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
    e.stopPropagation(); var c = K.cand(b.dataset.id), cs = caseFor(c), l = [{ label: 'View', fn: function () { A.candView({ dataset: { id: c.id } }); } }, { label: 'Edit', fn: function () { candForm(c); } }, { label: 'Change status', fn: function () {} }];
    if (['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0) l.push({ label: 'Schedule interview', fn: function () { A.intNewFor({ dataset: { id: c.id } }); } }); if (canSkip(c)) l.push({ label: 'Skip interview', fn: function () { A.intSkip({ dataset: { id: c.id } }); } }); else if (c.intSkip && !c.mgmt && !((offOf(c.id) || { chain: [] }).chain.some(function (x) { return x.done; }))) l.push({ label: 'Undo skip', fn: function () { A.intUnskip({ dataset: { id: c.id } }); } }); if (isMg(c.source) && mgOk(c)) l.push({ label: 'Enter selection details', fn: function () { A.mgSel({ dataset: { id: c.id } }); } });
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
      var a = mk1('Shortlisted', 'Technical', 7, 'Agency', 1300), b = mk1('Shortlisted', 'HR', 5, 'Referral', 1150), c = mk1('Shortlisted', 'HR', 4, 'Job portal', 1050); mk1('New', 'Screening', 3, 'Walk-in', 950); mk1('Rejected', 'Screening', 1, 'Walk-in', 800);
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

  window.HXREC = { docRows: docRows, docsOf: docsOf, intNa: intNa, detour: detour, refill: refill, candPage: candPage, intForm: intForm, fbForm: fbForm, candList: candList, askVacancy: askVacancy, candForm: candForm, intList: intList, intRows: intRows, offerList: offerList, interview: interview, feedback: feedback, dash: dash, form: form, view: view };
  /* no approval, offer or selection without an interview that has feedback */
  function needInt(c, what) {
    var op = mineOf(c).find(function (i) { return /cheduled/.test(i.status); });
    K.modal('Interview needed first', '<p class="cpx-sub">' + esc(K.cname(c)) + ' can be ' + what + ' only after an interview is done and its feedback is given.' + (op ? ' The ' + esc(op.round) + ' interview is scheduled for ' + esc(time(op)) + '.' : ' No interview is done yet.') + '</p>', '<button class="hx-btn" data-act="mclose">Close</button><button class="hx-btn pri" data-act="mok">' + (op ? 'Open interview' : 'Schedule interview') + '</button>');
    K.UI.mok = function () { setTimeout(function () { if (op) interview(op); else A.intNewFor({ dataset: { id: c.id } }); }, 0); };
  }
  [['offerApprove', 'approved'], ['offerEdit', 'given an offer'], ['offerToSelect', 'moved to Offer Accepted'], ['jrAppr', 'sent for approval']].forEach(function (x) {
    var f = A[x[0]]; if (!f) return; A[x[0]] = function (b) { var c = K.cand(b.dataset.id); if (c && !fbOk(c)) return needInt(c, x[1]); return f.apply(this, arguments); };
  });
  /* interview rounds card: actions on each row */
  var DOTS3 = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="12" cy="19" r="1.800"/></svg>';
  function intInfo(x) {
    var c = K.cand(x.cand) || {}, v = K.vac(c.vacancy), f = (x.feedback || [])[0], tm = String(x.at).slice(11, 16), avg = f ? (f.r.reduce(function (a, b) { return a + b; }, 0) / f.r.length).toFixed(1) + ' / 5' : '';
    var rows = [['Interview ID', x.id], ['Round', x.round], ['Status', x.status], ['Date and time', fmt(x.at) + (tm ? ', ' + tm : '')], ['Interviewer / Panel', x.panel.join(', ')], ['Mode', x.mode], ['Location / link', x.loc], ['Vacancy', v ? v.name : 'Unlinked'], ['Rating', avg], ['Recommendation', f && f.rec]];
    var op = /cheduled/.test(x.status), late = op && new Date(x.at) < new Date();
    K.modal(x.round + ' round', '<p class="cpx-sub">' + esc(K.cname(c)) + ' · ' + esc(c.id) + '</p><div class="hx-kv ii-kv">' + rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1] || '-') + '</b></div>'; }).join('') + '</div>', '<button class="hx-btn" data-act="mclose">Close</button>' + (f ? '<button class="hx-btn pri" data-act="mok">View feedback</button>' : late ? '<button class="hx-btn pri" data-act="mok">Give feedback</button>' : op ? '<button class="hx-btn pri" data-act="mok">Reschedule</button>' : ''));
    K.UI.mok = function () { setTimeout(function () { if (f) fbView(x); else if (late) fbForm(x); else A.intResB({ dataset: { id: x.id } }); }, 0); };
  }
  function fbView(x) {
    var f = x.feedback[0] || {};
    K.modal(x.round + ' round feedback', '<p class="cpx-sub">' + esc(K.cname(K.cand(x.cand)) + ' · ' + fmt(x.at) + (f.by ? ' · by ' + f.by : '')) + '</p><div class="rec-fb">' + fbHtml(x, 1) + '</div>', '<button class="hx-btn" data-act="mclose">Close</button><button class="hx-btn pri" data-act="mok">Edit feedback</button>');
    K.UI.mok = function () { setTimeout(function () { A.intFbEdit({ dataset: { id: x.id } }); }, 0); };
  }
  A.irMenu = function (b, e) {
    if (e) e.stopPropagation(); var x = K.DB.interviews.find(function (y) { return y.id === b.dataset.id; }); if (!x) return;
    var fb = x.feedback && x.feedback.length, op = /cheduled/.test(x.status), it = [];
    if (fb) it.push({ label: 'View feedback', fn: function () { fbView(x); } }, { label: 'Edit feedback', fn: function () { A.intFbEdit({ dataset: { id: x.id } }); } });
    else if (op && new Date(x.at) < new Date()) it.push({ label: 'Give feedback', fn: function () { fbForm(x); } });
    it.unshift({ label: 'View interview details', fn: function () { intInfo(x); } });
    if (!/^INT/.test((K.OV && K.OV.dataset.rec) || '')) it.push({ label: 'Open interview page', fn: function () { interview(x); } });
    if (op) it.push({ label: 'Reschedule', fn: function () { A.intResB({ dataset: { id: x.id } }); } }, { label: 'Cancel interview', fn: function () { A.intCancelB({ dataset: { id: x.id } }); } });
    K.menu(b, it);
  };
  /* the interview menus elsewhere get the same quick views */
  (function () {
    var o = A.intMenu; if (!o) return;
    A.intMenu = function (b, e) {
      o.apply(this, arguments); var x = K.DB.interviews.find(function (y) { return y.id === b.dataset.id; }), ms = document.querySelectorAll('.hx-menu'), m = ms[ms.length - 1]; if (!x || !m) return;
      var ref = m.querySelector('button'); if (!ref) return;
      [['View interview details', function () { intInfo(x); }]].concat(x.feedback && x.feedback.length ? [['View feedback', function () { fbView(x); }]] : []).reverse().forEach(function (it) {
        var nb = ref.cloneNode(false); nb.textContent = it[0]; nb.removeAttribute('data-act'); nb.addEventListener('click', function (ev) { ev.stopPropagation(); m.remove(); it[1](); }, true); m.insertBefore(nb, m.firstChild);
      });
    };
  })();
  A.irInfo = function (b) { var x = K.DB.interviews.find(function (y) { return y.id === b.dataset.id; }); if (x) intInfo(x); };
  /* ---------- approval checklist: every approver with status, date and remarks; nothing moves on while one is pending ---------- */
  function who() { var u = K.ME || K.USER || {}; return u.name || (K.M.users || [])[0] || 'HR'; }
  function apSt(x) { return x.status === 'Non-Applicable' ? x.status : x.done ? 'Approved' : x.status === 'Rejected' ? 'Rejected' : 'Pending'; }
  function apRole(x) { var m = /\(([^)]+)\)/.exec(x.by || ''), r = { HR: 'Human Resources', 'Tech panel': 'Technical panel', Mgmt: 'Management' }; return m ? r[m[1]] || m[1] : apl(x.step); }
  function apSum(ch) { var a = 0, r = 0, na = 0; ch.forEach(function (x) { var t = apSt(x); if (t === 'Approved') a++; else if (t === 'Rejected') r++; else if (t === 'Non-Applicable') na++; }); return { t: ch.length - na, a: a, r: r, p: ch.length - na - a - r, na: na }; }
  function sumHtml(m) { return '<div class="ap-sum"><div><b>' + m.t + '</b><span>Total approvers</span></div><div class="ok"><b>' + m.a + '</b><span>Approved</span></div><div class="wait"><b>' + m.p + '</b><span>Pending</span></div><div class="no"><b>' + m.r + '</b><span>Rejected</span></div></div>'; }
  function apCheck(c, mode, open) {
    if (!c) return; var o = offOf(c.id), ch = o ? o.chain : mk0(), v = K.vac(c.vacancy) || {}, edit = mode === 'track' && !!o;
    var head = '<div class="ap-who"><div><b>' + esc(K.cname(c)) + '</b><span>' + esc(c.id + ' · ' + (v.name || 'Unlinked')) + '</span></div><div class="ap-to"><span>' + (mode === 'send' ? 'Moving to' : 'Stage') + '</span><b>Approval</b></div></div>';
    var rows = ch.map(function (x, n) {
      var st = apSt(x);
      return '<tr data-n="' + n + '"><td><b>' + esc(short(x.by)) + '</b></td><td>' + esc(apRole(x)) + '</td><td>' + (edit ? sel('aps_' + n, ['Pending', 'Approved', 'Rejected', 'Non-Applicable'], st, '', 'data-chg="apRow" aria-label="Status of ' + esc(short(x.by)) + '"') : K.st(st)) + '</td><td>' + (x.at ? fmt(x.at) : '-') + '</td><td>' + (edit ? inp('apr_' + n, x.comment || '', 'text', 'placeholder="Remarks" aria-label="Remarks of ' + esc(short(x.by)) + '"') : esc(x.comment || '-')) + '</td></tr>';
    }).join('');
    var hist = o && o.apHist && o.apHist.length ? '<details class="ap-h"><summary>Approval history (' + o.apHist.length + ')</summary><ul>' + o.apHist.slice().reverse().map(function (h) { return '<li><b>' + esc(h.text) + '</b><span>' + esc(h.by + ' · ' + fmt(String(h.at).slice(0, 10)) + (String(h.at).length > 10 ? ', ' + String(h.at).slice(11, 16) : '')) + '</span></li>'; }).join('') + '</ul></details>' : '';
    var note = mode === 'send' ? '<p class="hx-help">These people approve one after another. The offer can be made when all of them have approved. A step that is not needed can be marked Non-Applicable.</p>' : '<p class="hx-help">The offer stage opens only when every approver has approved. A rejection stops it until it is changed.</p>';
    K.modal(mode === 'send' ? 'Send for approval' : 'Approval checklist', head + '<div id="ap-sum">' + sumHtml(apSum(ch)) + '</div>' + note + '<div class="ap-tw"><table class="hx-table ap-t"><thead><tr><th>Approver</th><th>Department / Role</th><th>Status</th><th>Approval date</th><th>Remarks</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + hist + '<span class="hx-err" data-err="ap"></span>',
      '<button class="hx-btn" data-act="mclose">Cancel</button>' + (mode === 'send' ? '<button class="hx-btn pri" data-act="mok">Confirm and send</button>' : edit ? '<button class="hx-btn pri" data-act="mok">Save</button>' : ''));
    var md = K.MD; md.querySelector('.hx-modal').classList.add('ap-m');
    K.UI.mok = function () {
      if (mode === 'send') { sendAppr(c, open); return; }
      var day = K.iso(K.today()), changed = [], bad = false; K.clearErr(md);
      ch.forEach(function (x, n) {
        var st = md.querySelector('[name="aps_' + n + '"]').value, rm = md.querySelector('[name="apr_' + n + '"]').value.trim();
        if (st === 'Rejected' && !rm) { bad = true; }
        if (st !== apSt(x) || rm !== (x.comment || '')) changed.push([x, st, rm]);
      });
      if (bad) { K.setErr(md, 'ap', 'Write the reason in Remarks for every rejection.'); return false; }
      changed.forEach(function (y) { var x = y[0], st = y[1]; if (st !== apSt(x)) x.at = st === 'Pending' ? '' : day; x.done = st === 'Approved' || st === 'Non-Applicable'; x.status = st; x.comment = y[2]; x.setBy = who(); o.apHist = o.apHist || []; o.apHist.push({ at: new Date().toISOString(), by: who(), text: apl(x.step) + ': ' + st + (y[2] ? ' (' + y[2] + ')' : '') }); c.history.push({ date: day, text: apl(x.step) + ' ' + st.toLowerCase() + (st === 'Rejected' && y[2] ? ': ' + y[2] : '') }); });
      if (changed.length) { K.audit('Approval checklist updated for ' + c.id); back(c); var m = apSum(ch); K.toast(m.r ? 'Saved. ' + m.r + ' rejected' : m.p ? 'Saved. ' + m.p + ' approval' + (m.p > 1 ? 's' : '') + ' pending' : 'All approvals done'); }
    };
  }
  C.apRow = function () { var md = K.MD; if (!md) return; var l = [].map.call(md.querySelectorAll('.ap-t tbody tr'), function (r) { var st = r.querySelector('select').value; return { done: st === 'Approved' || st === 'Non-Applicable', status: st }; }); md.querySelector('#ap-sum').innerHTML = sumHtml(apSum(l)); };
  A.apCheck = function (b) { apCheck(K.cand(b.dataset.id), 'track'); };
  /* the approvals card on the candidate page and the menu of the board get the checklist */
  (function () {
    var om = A.offerMenu; A.offerMenu = function (b, e) { om(b, e); var c = K.cand(b.dataset.id), ms = document.querySelectorAll('.hx-menu'), m = ms[ms.length - 1]; if (!c || !m || !offOf(c.id)) return; var ref = m.querySelector('button'); if (!ref) return; var nb = ref.cloneNode(false); nb.className = ''; nb.textContent = 'Approval checklist'; nb.removeAttribute('data-act'); nb.addEventListener('click', function (ev) { ev.stopPropagation(); m.remove(); apCheck(c, 'track'); }, true); m.insertBefore(nb, ref.nextSibling); };
  })();

  /* ---------- Decision and offer board: drag a card to the next stage; a form confirms each move ---------- */
  var SK = { 'Send for approval': 'ready', 'Ready to send': 'ready', 'Approval': 'appr', 'Offer': 'offer', 'Selected': 'sel', 'Offer Accepted': 'sel', 'Not Hired': 'stop' };
  var MOVES = { ready: ['appr', 'stop'], appr: ['sel', 'stop'], offer: ['sel', 'stop'], sel: [], stop: [] };
  var DG = null;
  function colKey(col) { return col && SK[col.dataset.stage]; }
  function dndBoard(kb) {
    if (kb.dataset.dnd) return; kb.dataset.dnd = '1';
    [].forEach.call(kb.querySelectorAll('.ux-ocard'), function (c) { c.setAttribute('draggable', 'true'); c.setAttribute('aria-grabbed', 'false'); });
    if (!kb.querySelector('.hx-kc[data-stage="Not Hired"]')) kb.insertAdjacentHTML('beforeend', '<div class="hx-kc dz-only" data-stage="Not Hired"><div class="hx-kh"><span class="hx-kh-t">Not Hired</span></div><div class="hx-kc-b"><p class="hx-kc-empty">Drop here to reject or mark backed off</p></div></div>');
    kb.addEventListener('dragstart', function (e) {
      var card = e.target.closest && e.target.closest('.ux-ocard'); if (!card) return; var from = colKey(card.closest('.hx-kc'));
      DG = { id: card.dataset.id, from: from, card: card }; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', card.dataset.id); } catch (x) {}
      setTimeout(function () { card.classList.add('dragging'); card.setAttribute('aria-grabbed', 'true'); kb.classList.add('dnd-on'); [].forEach.call(kb.querySelectorAll('.hx-kc'), function (col) { var k = colKey(col); col.classList.toggle('dz-ok', MOVES[from].indexOf(k) >= 0); col.classList.toggle('dz-no', k !== from && MOVES[from].indexOf(k) < 0); }); }, 0);
    });
    kb.addEventListener('dragover', function (e) { if (!DG) return; var col = e.target.closest && e.target.closest('.hx-kc'); if (!col) return; var ok = MOVES[DG.from].indexOf(colKey(col)) >= 0; if (ok) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } [].forEach.call(kb.querySelectorAll('.dz-hov'), function (x) { if (x !== col) x.classList.remove('dz-hov'); }); col.classList.toggle('dz-hov', ok); });
    kb.addEventListener('dragleave', function (e) { var col = e.target.closest && e.target.closest('.hx-kc'); if (col && !col.contains(e.relatedTarget)) col.classList.remove('dz-hov'); });
    kb.addEventListener('drop', function (e) { if (!DG) return; var col = e.target.closest && e.target.closest('.hx-kc'), to = colKey(col); e.preventDefault(); var d = DG; end(kb); if (!to || to === d.from) return; if (MOVES[d.from].indexOf(to) < 0) { K.toast(d.from === 'sel' || d.from === 'stop' ? 'A ' + (d.from === 'sel' ? 'hired' : 'stopped') + ' candidate cannot be moved back here' : 'Move one stage at a time', true); return; } if (col) col.querySelector('.hx-kc-b') && col.querySelector('.hx-kc-b').prepend(d.card); move(K.cand(d.id), d.from, to); });
    kb.addEventListener('dragend', function () { end(kb); });
  }
  function end(kb) { DG = null; kb.classList.remove('dnd-on'); [].forEach.call(kb.querySelectorAll('.dragging'), function (x) { x.classList.remove('dragging'); x.setAttribute('aria-grabbed', 'false'); }); [].forEach.call(kb.querySelectorAll('.dz-ok,.dz-no,.dz-hov'), function (x) { x.classList.remove('dz-ok', 'dz-no', 'dz-hov'); }); }
  /* a cancelled move puts the card back where it was: the board is drawn again from the saved data */
  function undo() { setTimeout(function () { if (!K.MD) K.render(); }, 0); }
  function wrapCancel() { var md = K.MD; if (!md) return; var done = false, ok = K.UI.mok; K.UI.mok = function () { var r = ok && ok.apply(this, arguments); if (r !== false) done = true; return r; }; new MutationObserver(function (l, ob) { if (!document.contains(md)) { ob.disconnect(); if (!done) K.render(); } }).observe(document.body, { childList: true }); }
  function move(c, from, to) {
    if (!c) return undo();
    if (to === 'appr') { apCheck(c, 'send', false); return wrapCancel(); }
    if (to === 'offer') { var m = apSum(offOf(c.id) ? offOf(c.id).chain : mk0()); K.toast(m.r ? 'Rejected by ' + m.r + ' approver' + (m.r > 1 ? 's' : '') + '. Change it in the checklist first.' : m.p + ' approval' + (m.p > 1 ? 's are' : ' is') + ' still pending', true); apCheck(c, 'track'); return wrapCancel(); }
    var v = K.vac(c.vacancy) || {}, o = offOf(c.id), head = '<div class="ap-who"><div><b>' + esc(K.cname(c)) + '</b><span>' + esc(c.id + ' · ' + (v.name || 'Unlinked')) + '</span></div><div class="ap-to"><span>Moving to</span><b>' + (to === 'sel' ? 'Offer Accepted' : 'Not Hired') + '</b></div></div>';
    if (to === 'sel') {
      if (o && nextOf(o)) { K.toast('Approvals are still pending', true); return undo(); }
      K.modal('Move to Offer Accepted', head + '<p class="hx-help">Set the offer status to Accepted to move the candidate.</p><div class="hx-grid2">' + field('Offer status', sel('st', ['Issued', 'Negotiating', 'Accepted', 'Declined'], (o && o.status) || '', 'Not issued'), true) + K.payField('Approved salary', 'sal', (o && o.salary) || '', window.HXCUR.offer(c), true) + '</div>' + field('Offer issued date', inp('iss', (o && o.issued) || K.iso(K.today()), 'date'), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Confirm</button>');
      var md = K.MD; K.UI.mok = function () { var f = K.formData(md.querySelector('.hx-modal')), ok = true; K.clearErr(md); if (f.st !== 'Accepted') { K.setErr(md, 'Offer status', 'The offer status must be Accepted'); ok = false; } if (!(+f.sal > 0)) { K.setErr(md, 'Approved salary', 'Enter the salary'); ok = false; } if (!f.iss) { K.setErr(md, 'Offer issued date', 'Required'); ok = false; } if (!ok) return false; var oo = mk(c); Object.assign(oo, { status: 'Accepted', salary: f.sal, issued: f.iss }); c.offSal = f.sal; K.save(); setTimeout(function () { K.selectFlow(c); }, 0); };
      return wrapCancel();
    }
    K.modal('Stop this candidate', head + '<div class="hx-grid2">' + field('Status', sel('st', ['Rejected', 'Backed off'], '', 'Select'), true) + field('Date', inp('dt', K.iso(K.today()), 'date'), true) + '</div>' + field('Reason', K.ta('rs', ''), true), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Confirm</button>');
    var m2 = K.MD; K.UI.mok = function () { var f = K.formData(m2.querySelector('.hx-modal')), ok = true; K.clearErr(m2); if (!f.st) { K.setErr(m2, 'Status', 'Required'); ok = false; } if (!f.rs.trim()) { K.setErr(m2, 'Reason', 'Required'); ok = false; } if (!ok) return false; c.status = f.st; c.reason = f.rs.trim(); c.statusDate = f.dt; c.history.push({ date: f.dt, text: 'Status → ' + f.st + ': ' + c.reason }); K.audit(c.id + ' ' + f.st + ' from Decision and offer'); K.save(); K.render(); K.toast(K.cname(c) + ' ' + f.st.toLowerCase()); };
    wrapCancel();
  }
  new MutationObserver(function () { var kb = document.querySelector('.ux-okb:not([data-dnd])'); if (kb) dndBoard(kb); [].forEach.call(document.querySelectorAll('.ux-okb .hx-kc[data-stage="Ready to send"] .hx-kh-t'), function (t) { t.textContent = 'Send for approval'; t.parentNode.parentNode.dataset.stage = 'Send for approval'; }); }).observe(document.body, { childList: true, subtree: true });
})();
