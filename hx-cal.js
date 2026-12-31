/* Calendar (#/calendar): month and timeline views, meetings, reminders and task notes, the same flows as Sline Sales,
   in the HRMS look. Interviews from Recruitment show on it too. Also shared helpers (window.HXCX) used by the
   Contact book, the two dock items, and the page hook (window.HXPAGES) that hx.js renders for these routes. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) { console.error('[Calendar] core not loaded'); return; }
  var A = K.ACTIONS, I = K.INPUTS, esc = K.esc;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  var PAGES = window.HXPAGES = window.HXPAGES || {}; window.HXCALDATA = CD;

  /* ---------- shared helpers ---------- */
  var SV = function (d, w) { return '<svg width="' + (w || 16) + '" height="' + (w || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var IC = {
    plus: SV('M12 5v14M5 12h14'), filter: SV('M4 5h16l-6 7.5V19l-4 1.5v-8Z'), left: SV('M15 6l-6 6 6 6'), right: SV('M9 6l6 6-6 6'),
    month: SV('M4 5h16v15H4zM4 10h16M9 5v15M15 5v15'), list: SV('M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01'),
    meet: SV('M4 6h16v13H4zM8 3v4M16 3v4M4 10h16M9 14l2 2 4-4'), bell: SV('M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15ZM10 20.5a2 2 0 0 0 4 0'),
    note: SV('M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5'), inter: SV('M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16 8h6M16 12h6M18 16h4'),
    edit: SV('M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4'), del: SV('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6'),
    clip: SV('M20 11.5 12.5 19a5 5 0 0 1-7-7L13 4.5a3.3 3.3 0 0 1 4.7 4.7l-7.4 7.4a1.7 1.7 0 0 1-2.4-2.4L14.5 8'),
    clock: SV('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'), cal: SV('M4 6h16v14H4zM8 3v4M16 3v4M4 10h16'),
    x: SV('M6 6l12 12M18 6 6 18'), search: SV('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4'), link: SV('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'),
    pin: SV('M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'), up: SV('M12 16V4M7 9l5-5 5 5M5 20h14'),
    down: SV('M12 4v12M7 11l5 5 5-5M5 20h14'), heart: SV('M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z'),
    sort: SV('M4 7h16M7 12h10M10 17h4'), map: SV('M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Z M9 4v13.5M15 6.5V20'),
    dots: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="19" r="1.7" fill="currentColor"/></svg>',
    expand: SV('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), phone: SV('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z'),
    mail: SV('M3 6h18v12H3zM3 7l9 6 9-6'), share: SV('M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6v1'), eye: SV('M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'),
    callp: SV('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2ZM15 3h6v6M21 3l-6 6'),
    book: SV('M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM4 17h15M9 3v14')
  };
  function today() { return K.iso(K.today()); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addD(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return isoOf(d); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function dShort(s) { var d = parse(s); return pad(d.getDate()) + ' ' + MON[d.getMonth()]; }
  function t12(t) { if (!t) return ''; var p = t.split(':'), h = +p[0], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return pad(h) + ':' + p[1] + ' ' + ap; }
  function ini(n) { return K.initials ? K.initials(n) : String(n || '?').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
  function av(n, cls) { return '<span class="cx-av ' + (cls || '') + '" title="' + esc(n) + '">' + esc(ini(n)) + '</span>'; }
  function me() { return (K.ME && K.ME.name) || 'Sanya Patel (HR)'; }
  function co() { return (K.CTX && K.CTX.company) || ''; }
  function coOk(c) { return !c || !co() || c === co(); }
  /* people the calendar and contact book can link to */
  function emps() { return (K.DB.employees || []).filter(function (e) { return e.status !== 'Exited'; }).map(function (e) { return { id: e.id, name: e.name, sub: e.designation || e.dept || '', company: e.company }; }); }
  function cands() { return (K.DB.candidates || []).filter(function (c) { return !c.deleted; }).map(function (c) { return { id: c.id, name: K.cname ? K.cname(c) : [c.first, c.middle, c.last].filter(Boolean).join(' '), sub: c.status || '', company: ((K.vac && K.vac(c.vacancy)) || {}).company || '' }; }); }
  function contacts() { return window.HXCB ? window.HXCB.people() : []; }
  function poolOf(kind) { return kind === 'Candidate' ? cands() : kind === 'Contact' ? contacts() : emps(); }
  function person(id) { var all = emps().concat(cands(), contacts()); return all.find(function (p) { return p.id === id; }); }
  function pname(id) { var p = person(id); return p ? p.name : id || ''; }

  /* a form in the app's own modal: normal width, Submit only when everything needed is filled */
  function val(md, n) { var e = q(md, '[name="' + n + '"]'); return e ? String(e.value || '').trim() : ''; }
  function form(title, body, ready, save, okLabel) {
    K.modal(esc(title), '<div class="cpx-fb cx-fb2">' + body + '<span class="hx-err" data-err="cx"></span></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + esc(okLabel || 'Add') + '</button>');
    var md = K.MD, m = q(md, '.hx-modal'); m.classList.add('apx-m', 'cx-m', 'cpx-form'); m.dataset.ux2 = '1';
    function chk() { var r = ready(md), b = q(md, '[data-act="mok"]'); if (b) { b.disabled = r !== true; b.title = r === true ? '' : r; } }
    md.addEventListener('input', chk); md.addEventListener('change', function () { setTimeout(chk, 0); }); md.addEventListener('cx-pick', chk);
    K.UI.mok = function () { K.clearErr(md); var r = ready(md); if (r !== true) { K.setErr(md, 'cx', r); return false; } return save(md); };
    md.cxChk = chk; K.enhance(m); bindPickers(md); chk(); return md;
  }
  function G(a, b) { return '<div class="hx-grid2">' + a + b + '</div>'; }
  function F(label, html, req) { return K.field(label, html, req); }
  function sec(t, act) { return '<div class="cx-gh"><b>' + esc(t) + '</b>' + (act ? '<button type="button" class="cx-gadd" data-cx-add="' + act + '" aria-label="Add ' + esc(t) + '">' + IC.plus + '</button>' : '') + '</div>'; }

  /* people picker: a field with chips and a + button, a search list under it. multi keeps several */
  function picker(name, label, kind, vals, multi, req, dis) {
    vals = (vals || []).filter(Boolean);
    return '<div class="cx-pick' + (dis ? ' dis' : '') + '" data-pick="' + name + '" data-kind="' + esc(kind) + '" data-multi="' + (multi ? 1 : 0) + '">' +
      '<input type="hidden" name="' + name + '" value="' + esc(vals.join(',')) + '"><div class="cx-pk-b"><span class="cx-pk-l">' + esc(label) + (req ? '*' : '') + '</span><span class="cx-pk-c"></span></div>' +
      '<button type="button" class="cx-pk-add" aria-label="Choose ' + esc(label) + '"' + (dis ? ' disabled' : '') + '>' + IC.plus + '</button></div><span class="hx-err" data-err="' + name + '"></span>';
  }
  function drawChips(pk) {
    var v = q(pk, 'input').value, ids = v ? v.split(',') : [], c = q(pk, '.cx-pk-c'), multi = pk.dataset.multi === '1', dis = pk.classList.contains('dis');
    pk.classList.toggle('has', ids.length > 0);
    c.innerHTML = ids.map(function (id) { var n = pname(id); return '<span class="cx-pc">' + av(n, 'xs') + esc(n) + (dis ? '' : '<button type="button" data-x="' + esc(id) + '" aria-label="Remove ' + esc(n) + '">' + IC.x + '</button>') + '</span>'; }).join('');
    if (!multi && ids.length) c.classList.add('one'); else c.classList.remove('one');
  }
  function bindPickers(md) {
    qa(md, '.cx-pick[data-pick]').forEach(function (pk) {
      if (pk.dataset.bound) { drawChips(pk); return; } pk.dataset.bound = '1'; drawChips(pk);
      pk.addEventListener('click', function (e) {
        var x = e.target.closest('[data-x]');
        if (x) { e.stopPropagation(); var inp = q(pk, 'input'), l = inp.value.split(',').filter(function (i) { return i && i !== x.dataset.x; }); inp.value = l.join(','); drawChips(pk); md.dispatchEvent(new Event('cx-pick')); return; }
        if (pk.classList.contains('dis')) return; openPick(pk, md);
      });
    });
  }
  function openPick(pk, md) {
    closePop(); var multi = pk.dataset.multi === '1', inp = q(pk, 'input'), pool = poolOf(pk.dataset.kind), Q = '';
    var p = document.createElement('div'); p.className = 'cx-pkp'; pk.after(p); POP = p;
    function sel() { return inp.value ? inp.value.split(',') : []; }
    function draw() {
      var nq = K.norm(Q), l = pool.filter(function (x) { return !nq || K.norm(x.name + ' ' + x.id + ' ' + x.sub).indexOf(nq) >= 0; }), s = sel();
      p.innerHTML = '<label class="cx-srch">' + IC.search + '<input placeholder="Search ' + esc(pk.dataset.kind.toLowerCase()) + 's" value="' + esc(Q) + '"></label><div class="cx-pkl">' +
        (l.length ? l.map(function (x) { var on = s.indexOf(x.id) >= 0; return '<button type="button" class="cx-pki' + (on ? ' on' : '') + '" data-id="' + esc(x.id) + '"><i class="cx-rd"></i>' + av(x.name, 'xs') + '<span>' + esc(x.name) + '</span>' + (x.sub ? '<em class="hx-chip c-navy">' + esc(x.sub) + '</em>' : '') + '</button>'; }).join('') : '<p class="cx-none">No match</p>') + '</div>';
      var si = q(p, 'input'); si.addEventListener('input', function () { Q = si.value; var pos = si.selectionStart; draw(); var n = q(p, 'input'); n.focus(); n.setSelectionRange(pos, pos); });
    }
    p.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    p.addEventListener('click', function (e) {
      var b = e.target.closest('.cx-pki'); if (!b) return; var s = sel(), id = b.dataset.id;
      if (multi) { s = s.indexOf(id) >= 0 ? s.filter(function (i) { return i !== id; }) : s.concat(id); } else s = [id];
      inp.value = s.join(','); drawChips(pk); md.dispatchEvent(new Event('cx-pick'));
      if (multi) draw(); else closePop();
    });
    draw(); setTimeout(function () { var i = q(p, 'input'); if (i) i.focus(); }, 0);
  }

  /* popovers anchored to an element, outside the page */
  var POP = null;
  function closePop() { if (POP) { POP.remove(); POP = null; } }
  document.addEventListener('mousedown', function (e) { if (POP && !POP.contains(e.target) && !e.target.closest('.cx-pick')) closePop(); }, true);
  window.addEventListener('hashchange', closePop);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && POP && !K.MD) closePop(); });
  function pop(anchor, html, cls, align) {
    closePop(); var p = document.createElement('div'); p.className = 'hx cx-pop ' + (cls || ''); p.innerHTML = html; document.body.appendChild(p); POP = p;
    p.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) { e.preventDefault(); A[b.dataset.act](b, e); } });
    p.addEventListener('input', function (e) { var t = e.target.closest('[data-inp]'); if (t && I[t.dataset.inp]) I[t.dataset.inp](t, e); });
    place(p, anchor, align); return p;
  }
  function place(p, anchor, align) {
    var r = anchor.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, vw = innerWidth, vh = innerHeight, x, y;
    if (align === 'side') { x = r.right + 8; if (x + w > vw - 8) x = r.left - w - 8; y = Math.min(Math.max(8, r.top - 20), vh - h - 8); }
    else { x = align === 'left' ? r.left : r.right - w; y = r.bottom + 8; if (y + h > vh - 8) y = Math.max(8, r.top - h - 8); }
    p.style.left = Math.max(8, Math.min(x, vw - w - 8)) + 'px'; p.style.top = y + 'px';
  }
  function head(kicker, actions) { return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">' + esc(kicker) + '</p><p class="hx-title">' + esc(co() || 'All companies') + '</p></div><div class="hx-actions cx-acts">' + actions + '</div></div>'; }
  function refocus(name, pos) { var n = K.ROOT && q(K.ROOT, '[data-inp="' + name + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }

  window.HXCX = { IC: IC, q: q, qa: qa, form: form, val: val, G: G, F: F, sec: sec, picker: picker, bindPickers: bindPickers, pop: pop, closePop: closePop, place: place, head: head, av: av, ini: ini, me: me, co: co, coOk: coOk, emps: emps, cands: cands, person: person, pname: pname, today: today, refocus: refocus, dShort: dShort, t12: t12, parse: parse, isoOf: isoOf, addD: addD, MON: MON };

  /* ---------- calendar data ---------- */
  var REM = ['At the time', '5 Minutes Before', '10 Minutes Before', '15 Minutes Before', '30 Minutes Before', '1 Hour Before', '1 Day Before'];
  var REP = ['Never', 'Daily', 'Weekly', 'Monthly'], TZ = ['Africa/Monrovia', 'Asia/Calcutta', 'Europe/London', 'Africa/Lagos', 'Asia/Dubai', 'America/New_York'];
  var NOTES = ['General note', 'Follow-up', 'Documents', 'Onboarding', 'Payroll', 'Leave'];
  function CD() {
    var D = K.DB; if (D.cal) return D.cal;
    var t = today(), e1 = (emps()[0] || {}).id, e2 = (emps()[1] || {}).id, e3 = (emps()[2] || {}).id, c1 = (cands()[0] || {}).id, mine = (emps().find(function (e) { return /HR/.test(e.sub); }) || emps()[0] || {}).id;
    D.cal = { seq: 8, items: [
      { id: 'EV-0001', kind: 'meeting', title: 'Monthly HR review', date: t, time: '15:00', endTime: '16:00', with: 'Employee', who: e1, mode: 'In person', tz: 'Africa/Monrovia', agenda: 'Headcount, open vacancies and leave balance.', members: [mine, e2].filter(Boolean), link: '', loc: 'Monrovia office, board room', repeat: 'Monthly', until: '', early: ['15 Minutes Before'] },
      { id: 'EV-0002', kind: 'reminder', title: 'Send payroll inputs to finance', date: t, time: '17:30', type: 'Employee', who: e2, members: [mine].filter(Boolean), repeat: 'Never', until: '', snooze: 'Yes', snoozeInt: '10 Minutes' },
      { id: 'EV-0003', kind: 'task', title: 'Collect passport copy', noteTitle: 'Documents', desc: 'Needed for the work permit renewal.', type: 'Employee', who: e3, members: [mine].filter(Boolean), date: addD(t, -2), time: '10:00', due: addD(t, 2), dueTime: '17:00', startRem: ['5 Minutes Before'], dueRem: ['1 Day Before'], files: [] },
      { id: 'EV-0004', kind: 'meeting', title: 'Offer discussion', date: addD(t, 1), time: '11:00', endTime: '11:30', with: 'Candidate', who: c1, mode: 'Online', tz: 'Africa/Monrovia', agenda: 'Salary and joining date.', members: [mine].filter(Boolean), link: 'https://meet.example.com/offer', loc: '', repeat: 'Never', until: '', early: ['10 Minutes Before'] },
      { id: 'EV-0005', kind: 'task', title: 'Medical check-up booking', noteTitle: 'Onboarding', desc: '', type: 'Candidate', who: c1, members: [mine].filter(Boolean), date: addD(t, -6), time: '09:00', due: addD(t, -1), dueTime: '18:00', startRem: [], dueRem: [], files: [], done: true },
      { id: 'EV-0006', kind: 'reminder', title: 'Work permit expires soon', date: addD(t, 5), time: '09:30', type: 'Employee', who: e1, members: [mine].filter(Boolean), repeat: 'Never', until: '', snooze: 'No', snoozeInt: '' },
      { id: 'EV-0007', kind: 'meeting', title: 'Weekly site safety briefing', date: addD(t, -7), time: '08:30', endTime: '09:00', with: 'Employee', who: e3, mode: 'In person', tz: 'Africa/Monrovia', agenda: '', members: [mine, e1].filter(Boolean), link: '', loc: 'Site office', repeat: 'Weekly', until: addD(t, 28), early: [] }] };
    K.save(); return D.cal;
  }
  function nid() { var c = CD(); c.seq = (c.seq || 0) + 1; return 'EV-' + pad4(c.seq); }
  function pad4(n) { return String(n).padStart(4, '0'); }
  function ev(id) { return CD().items.find(function (x) { return x.id === id; }); }
  function occurs(e, d, start) {
    var base = start || e.date; if (!base || d < base) return false;
    var r = e.repeat || 'Never'; if (r === 'Never') return d === base; if (e.until && d > e.until) return false;
    if (r === 'Daily') return true; var a = parse(base), b = parse(d);
    if (r === 'Weekly') return a.getDay() === b.getDay(); if (r === 'Monthly') return a.getDate() === b.getDate(); return false;
  }
  /* reminders set on contracts (Employee Profile, Contract Details) */
  function ctrs() { return (window.HXCTR ? window.HXCTR.items() : []).concat(window.HXALR ? window.HXALR.items() : []); }
  function interviews() {
    return (K.DB.interviews || []).filter(function (i) { return i.at && i.status !== 'Cancelled'; }).map(function (i) {
      var c = K.cand ? K.cand(i.cand) : null; return { id: 'INT:' + i.id, src: i, kind: 'interview', title: i.round + ' interview · ' + (c ? K.cname(c) : i.cand), date: i.at.slice(0, 10), time: i.at.slice(11, 16), who: i.cand, with: 'Candidate', members: [], done: i.status === 'Completed', mode: i.mode, loc: i.loc };
    });
  }
  var S = { view: 'month', y: 0, m: 0, f: { members: [], meet: [], rem: [], task: [] } };
  function passF(e) {
    var f = S.f;
    if (f.members.length && !(e.members || []).some(function (m) { return f.members.indexOf(m) >= 0; }) && f.members.indexOf(e.who) < 0) return false;
    var any = f.meet.length || f.rem.length || f.task.length; if (!any) return true;
    if (e.kind === 'meeting' || e.kind === 'interview') return f.meet.indexOf(e.with) >= 0 || (e.kind === 'interview' && f.meet.indexOf('Interview') >= 0);
    if (e.kind === 'reminder') return f.rem.indexOf(e.type) >= 0; if (e.kind === 'task') return f.task.indexOf(e.type) >= 0; return true;
  }
  /* what shows on one day: entries {e, due} */
  function dayItems(d) {
    var out = [];
    CD().items.concat(interviews(), ctrs()).forEach(function (e) {
      if (!coOk(e.company) || !passF(e)) return;
      if (e.kind === 'task') { if (e.date === d) out.push({ e: e }); if (e.due && e.due === d && e.due !== e.date) out.push({ e: e, due: true }); if (e.due === e.date && e.date === d) out[out.length - 1].due = true; return; }
      if (occurs(e, d)) out.push({ e: e });
    });
    return out.sort(function (a, b) { var ta = a.due ? a.e.dueTime : a.e.time, tb = b.due ? b.e.dueTime : b.e.time; return (ta || '') < (tb || '') ? -1 : 1; });
  }
  function tone(it) { var e = it.e; if (it.due) return 'due'; if (e.kind === 'interview') return 'int'; if (e.kind === 'meeting') return e.with === 'Candidate' ? 'mc' : e.with === 'Contact' ? 'mk' : 'me'; if (e.kind === 'reminder') return 'rem'; return 'task'; }
  function icon(e) { return e.kind === 'reminder' ? IC.bell : e.kind === 'task' ? IC.note : e.kind === 'interview' ? IC.inter : IC.meet; }
  function left(it, d) {
    if (it.e.kind !== 'reminder' || it.e.done || d !== today()) return '';
    var now = new Date(), p = (it.e.time || '00:00').split(':'), at = new Date(); at.setHours(+p[0], +p[1], 0, 0); var m = Math.round((at - now) / 60000); if (m <= 0 || m > 1440) return '';
    return '<span class="cx-left" title="Time remaining">' + IC.clock + pad(Math.floor(m / 60)) + ':' + pad(m % 60) + '</span>';
  }
  function pill(it, d, iconOnly) {
    var e = it.e, t = (it.due ? 'Due: ' : '') + e.title;
    return '<button type="button" class="cx-pill t-' + tone(it) + (e.done ? ' done' : '') + (iconOnly ? ' ico' : '') + '" data-act="calOpen" data-id="' + esc(e.id) + '" data-d="' + d + '"' + (it.due ? ' data-due="1"' : '') + ' title="' + esc(t + (e.time ? ' · ' + t12(it.due ? e.dueTime : e.time) : '')) + '">' + icon(e) + (iconOnly ? '' : '<span>' + esc(t) + '</span>') + '</button>' + (iconOnly ? '' : left(it, d));
  }
  function ym() { if (!S.y) { var d = parse(today()); S.y = d.getFullYear(); S.m = d.getMonth(); } }
  function monthGrid() {
    ym(); var first = new Date(S.y, S.m, 1), start = new Date(first); start.setDate(1 - first.getDay());
    var last = new Date(S.y, S.m + 1, 0), cells = Math.ceil((first.getDay() + last.getDate()) / 7) * 7, td = today(), h = '';
    for (var i = 0; i < cells; i++) {
      var dt = new Date(start); dt.setDate(start.getDate() + i); var d = isoOf(dt), inM = dt.getMonth() === S.m, items = inM || dt.getDate() <= 7 ? dayItems(d) : [], past = d < td;
      var num = dt.getDate() === 1 ? pad(1) + ' ' + MON[dt.getMonth()] : pad(dt.getDate());
      h += '<div class="cx-cell' + (inM ? '' : ' out') + (past ? ' past' : '') + (d === td ? ' now' : '') + '" role="gridcell" data-d="' + d + '">' +
        '<div class="cx-ch"><span class="cx-dn">' + num + '</span>' + (!past ? '<button type="button" class="cx-addd" data-act="calAddDay" data-d="' + d + '" aria-label="Add to ' + dShort(d) + '" title="Add to ' + dShort(d) + '">' + IC.plus + '</button>' : '') + '</div>' +
        (!inM && dt.getDate() > 7 ? '' : '<div class="cx-pills">' + items.slice(0, 2).map(function (it) { return '<div class="cx-pr">' + pill(it, d) + '</div>'; }).join('') + (items.length > 2 ? '<button type="button" class="cx-more" data-act="calMore" data-d="' + d + '">+' + (items.length - 2) + ' more</button>' : '') + '</div>') + '</div>';
    }
    return '<div class="cx-wk">' + WD.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div><div class="cx-grid" role="grid">' + h + '</div>';
  }
  function timeline() {
    ym(); var n = new Date(S.y, S.m + 1, 0).getDate(), td = today(), weeks = [], w = 0;
    for (var s = 1; s <= n; s += 7) weeks.push([s, Math.min(s + 6, n)]);
    return '<div class="cx-tl">' + weeks.map(function (r) {
      w++; var cols = ''; for (var dd = r[0]; dd <= r[1]; dd++) {
        var d = S.y + '-' + pad(S.m + 1) + '-' + pad(dd), dt = parse(d), its = dayItems(d), past = d < td;
        cols += '<div class="cx-tc' + (d === td ? ' now' : '') + (past ? ' past' : '') + '" data-d="' + d + '"><div class="cx-tch"><span>' + WD[dt.getDay()].slice(0, 3) + '</span><b>' + pad(dd) + '</b>' + (!past ? '<button type="button" class="cx-addd" data-act="calAddDay" data-d="' + d + '" aria-label="Add to ' + dShort(d) + '">' + IC.plus + '</button>' : '') + '</div><div class="cx-tcb">' + its.map(function (it) { return pill(it, d, true); }).join('') + '</div></div>';
      }
      return '<div class="cx-tw"><div class="cx-twh"><span>' + dShort(S.y + '-' + pad(S.m + 1) + '-' + pad(r[0])) + ' – ' + dShort(S.y + '-' + pad(S.m + 1) + '-' + pad(r[1])) + '</span><b>W' + pad(w) + '</b></div><div class="cx-twc">' + cols + '</div></div>';
    }).join('') + '</div>';
  }
  function fCount() { var f = S.f; return f.members.length + f.meet.length + f.rem.length + f.task.length; }
  PAGES.calendar = function () {
    ym(); var n = fCount();
    var acts = '<button type="button" class="cx-rb' + (n ? ' on' : '') + '" data-act="calFilter" aria-label="Filter calendar" title="Filter">' + IC.filter + (n ? '<i>' + n + '</i>' : '') + '</button>' +
      '<div class="cx-seg" role="group" aria-label="Calendar view"><button type="button" class="' + (S.view === 'month' ? 'on' : '') + '" data-act="calView" data-v="month" aria-pressed="' + (S.view === 'month') + '" title="Month view">' + IC.month + '</button><button type="button" class="' + (S.view === 'tl' ? 'on' : '') + '" data-act="calView" data-v="tl" aria-pressed="' + (S.view === 'tl') + '" title="Timeline view">' + IC.list + '</button></div>' +
      '<div class="cx-nav"><button type="button" data-act="calNav" data-v="-1" aria-label="Previous month">' + IC.left + '</button><b>' + MON[S.m] + ' ' + S.y + '</b><button type="button" data-act="calNav" data-v="1" aria-label="Next month">' + IC.right + '</button></div>' +
      '<button type="button" class="hx-btn pri cx-create" data-act="calCreate">' + IC.plus + 'Create</button>';
    return head('Calendar', acts) + '<section class="hx-sec cx-cal">' + (S.view === 'tl' ? timeline() : monthGrid()) + '</section>';
  };
  A.calView = function (b) { S.view = b.dataset.v; K.render(); };
  A.calNav = function (b) { ym(); S.m += +b.dataset.v; if (S.m < 0) { S.m = 11; S.y--; } if (S.m > 11) { S.m = 0; S.y++; } K.render(); };
  function createMenu(anchor, d) { K.menu(anchor, [{ label: 'Add Meeting', fn: function () { meetForm(null, d); } }, { label: 'Add Reminder', fn: function () { remForm(null, d); } }, { label: 'Add Task Note', fn: function () { taskForm(null, d); } }]); }
  A.calCreate = function (b, e) { if (e) e.stopPropagation(); createMenu(b, null); };
  A.calAddDay = function (b, e) { if (e) e.stopPropagation(); createMenu(b, b.dataset.d); };
  A.calMore = function (b, e) {
    if (e) e.stopPropagation(); var d = b.dataset.d, its = dayItems(d);
    pop(b, '<div class="cx-ph"><b>' + WD[parse(d).getDay()] + ', ' + dShort(d) + '</b><button type="button" class="cx-ib" data-act="calPopX" aria-label="Close">' + IC.x + '</button></div><div class="cx-ml">' + its.map(function (it) { return '<div class="cx-mlr">' + pill(it, d) + '<span class="cx-mt">' + t12(it.due ? it.e.dueTime : it.e.time) + '</span></div>'; }).join('') + '</div>', 'cx-mp', 'left');
  };
  A.calPopX = function () { closePop(); };

  /* ---------- event detail popover ---------- */
  A.calOpen = function (b, e) {
    if (e) e.stopPropagation(); var id = b.dataset.id, x = /^INT:/.test(id) ? interviews().find(function (i) { return i.id === id; }) : /^(CTR|ALR):/.test(id) ? ctrs().find(function (i) { return i.id === id; }) : ev(id); if (!x) return;
    var anchor = b; if (POP && POP.contains(b)) { var cell = K.ROOT && q(K.ROOT, '[data-d="' + b.dataset.d + '"]'); anchor = cell || b; }
    var ro = function (l, v) { return v ? '<div class="cx-ro"><span>' + esc(l) + '</span><p>' + esc(v) + '</p></div>' : ''; };
    var who = x.who ? '<span class="cx-who">' + av(pname(x.who), 'xs') + esc(pname(x.who)) + '</span>' : '<span class="cx-who">' + esc(x.type || 'Personal') + '</span>';
    var tools = x.kind === 'interview' || /^(CTR|ALR):/.test(x.id) ? '' : '<button type="button" class="cx-ib" data-act="calEdit" data-id="' + x.id + '" aria-label="Edit" title="Edit">' + IC.edit + '</button><button type="button" class="cx-ib red" data-act="calDel" data-id="' + x.id + '" aria-label="Delete" title="Delete">' + IC.del + '</button>';
    var body = '';
    if (x.kind === 'task') body = ro('Note title', x.noteTitle) + ro('Task title', x.title) + ro('Description', x.desc || '—');
    else if (x.kind === 'reminder') body = ro('Reminder title', x.title) + ro('Repeat', x.repeat !== 'Never' ? x.repeat + (x.until ? ' until ' + K.fmt(x.until) : '') : '') + ro('Snooze', x.snooze === 'Yes' ? 'Every ' + x.snoozeInt : '');
    else if (x.kind === 'interview') body = ro('Interview', x.title) + ro('Mode', x.mode) + ro('Location / link', x.loc) + ro('Panel', (x.src.panel || []).join(', '));
    else body = ro('Meeting title', x.title) + ro('Agenda', x.agenda || '—') + (x.link ? '<div class="cx-ro"><span>Meeting link</span><p><a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + esc(x.link) + '</a></p></div>' : ro('Location', x.loc)) + ro('Repeat', x.repeat !== 'Never' ? x.repeat + (x.until ? ' until ' + K.fmt(x.until) : '') : '');
    var st = x.time ? '<span class="cx-dc b">' + IC.cal + dShort(x.kind === 'task' ? x.date : (b.dataset.d || x.date)) + ', ' + t12(x.time) + '</span>' : '';
    var en = x.kind === 'task' ? '<span class="cx-dc r">' + IC.cal + dShort(x.due) + ', ' + t12(x.dueTime) + '</span>' : x.endTime ? '<span class="cx-dc r">' + IC.clock + t12(x.endTime) + '</span>' : '';
    var rems = (x.early || []).concat(x.startRem || [], x.dueRem || []), mem = (x.members || []).slice(0, 3).map(function (m) { return av(pname(m), 'sm'); }).join('');
    var foot = '<div class="cx-pf"><div class="cx-pfl">' + (mem ? '<span class="cx-stack">' + mem + '</span>' : '') + st + en +
      (x.kind === 'task' ? '<span class="cx-fi' + ((x.files || []).length ? '' : ' off') + '" title="' + ((x.files || []).length ? esc(x.files.join(', ')) : 'No attachments') + '">' + IC.clip + '</span>' : '') +
      (rems.length || x.snooze === 'Yes' ? '<span class="cx-fi on" title="Reminders are set: ' + esc(rems.join(', ')) + '">' + IC.bell + '</span>' : '') + '</div>' +
      (x.kind === 'interview' ? '<button type="button" class="hx-btn pri" data-act="calGoRec">Open</button>' : x.kind === 'meeting' ? (x.link && !x.done ? '<a class="hx-btn pri" href="' + esc(x.link) + '" target="_blank" rel="noopener">Join</a>' : '') : '<button type="button" class="hx-btn pri" data-act="calDone" data-id="' + x.id + '"' + (x.done ? ' disabled' : '') + '>' + (x.done ? 'Done' : 'Mark done') + '</button>') + '</div>';
    pop(anchor, '<div class="cx-ph">' + who + '<div class="cx-pt">' + tools + '</div></div><div class="cx-pb">' + body + '</div>' + foot, 'cx-ep', 'side');
  };
  A.calGoRec = function () { closePop(); location.hash = '#/recruitment'; };
  A.calDone = function (b) { if (/^(CTR|ALR):/.test(b.dataset.id)) { (/^CTR/.test(b.dataset.id) ? window.HXCTR : window.HXALR).done(b.dataset.id); closePop(); K.render(); K.toast('Reminder marked done'); return; } var x = ev(b.dataset.id); if (!x) return; x.done = true; K.audit && K.audit('Calendar: done ' + x.id); K.save(); closePop(); K.render(); K.toast(x.kind === 'task' ? 'Task note marked done' : 'Reminder marked done'); };
  A.calEdit = function (b) { var x = ev(b.dataset.id); closePop(); if (!x) return; if (x.kind === 'meeting') meetForm(x); else if (x.kind === 'reminder') remForm(x); else taskForm(x); };
  A.calDel = function (b) {
    var x = ev(b.dataset.id); closePop(); if (!x) return;
    var label = x.kind === 'meeting' ? 'meeting' : x.kind === 'reminder' ? 'reminder' : 'task note';
    K.confirmBox('Delete ' + label + '?', '"' + x.title + '" will be removed from the calendar' + (x.repeat && x.repeat !== 'Never' ? ', with all its repeats' : '') + '.', 'Delete', function () { var c = CD(); c.items = c.items.filter(function (i) { return i.id !== x.id; }); K.save(); K.render(); K.toast('Deleted'); }, true);
  };

  /* ---------- filter ---------- */
  var FT = null;
  A.calFilter = function (b, e) {
    if (e) e.stopPropagation(); FT = { cat: 'members', q: '', f: JSON.parse(JSON.stringify(S.f)) }; drawFilter(b);
  };
  function drawFilter(anchor) {
    var cats = [['members', 'Members', IC.inter], ['meet', 'Meeting', IC.meet], ['rem', 'Reminder', IC.bell], ['task', 'Task Note', IC.note]], c = FT.cat;
    var opts = c === 'members' ? emps().filter(function (x) { return !FT.q || K.norm(x.name + ' ' + x.sub).indexOf(K.norm(FT.q)) >= 0; }).map(function (x) { return [x.id, x.name, x.sub]; })
      : c === 'meet' ? [['Employee', 'Employee'], ['Candidate', 'Candidate'], ['Contact', 'Contact'], ['Interview', 'Interview']] : [['Employee', 'Employee'], ['Candidate', 'Candidate'], ['Contact', 'Contact'], [c === 'rem' ? 'Personal' : 'General', c === 'rem' ? 'Personal' : 'General']];
    var lab = { members: 'Members', meet: 'Meeting', rem: 'Reminder', task: 'Task Note' }, cur = FT.f[c], all = FT.f.members.length + FT.f.meet.length + FT.f.rem.length + FT.f.task.length;
    var html = '<div class="cx-ph"><b>Filter</b><button type="button" class="cx-lk" data-act="calFClr" data-v="all"' + (all ? '' : ' disabled') + '>Clear all</button></div><div class="cx-fb"><nav>' +
      cats.map(function (k) { var n = FT.f[k[0]].length; return '<button type="button" class="' + (k[0] === c ? 'on' : '') + '" data-act="calFCat" data-v="' + k[0] + '">' + k[2] + '<span>' + k[1] + '</span>' + (n ? '<i>' + n + '</i>' : IC.right) + '</button>'; }).join('') +
      '</nav><div class="cx-fo">' + (c === 'members' ? '<div class="cx-fs"><label class="cx-srch">' + IC.search + '<input placeholder="Search members" data-inp="calFQ" value="' + esc(FT.q) + '"></label><button type="button" class="cx-lk" data-act="calFClr" data-v="members"' + (cur.length ? '' : ' disabled') + '>Clear Members</button></div>' : '<div class="cx-fs r"><button type="button" class="cx-lk" data-act="calFClr" data-v="' + c + '"' + (cur.length ? '' : ' disabled') + '>Clear ' + lab[c] + '</button></div>') +
      '<div class="cx-fl">' + opts.map(function (o) { var on = cur.indexOf(o[0]) >= 0; return '<button type="button" class="cx-fi2' + (on ? ' on' : '') + '" data-act="calFTog" data-v="' + esc(o[0]) + '"><i class="cx-rd"></i>' + (c === 'members' ? av(o[1], 'xs') : '') + '<span>' + esc(o[1]) + '</span>' + (o[2] ? '<em class="hx-chip c-navy">' + esc(o[2]) + '</em>' : '') + '</button>'; }).join('') + (opts.length ? '' : '<p class="cx-none">No match</p>') + '</div></div></div>' +
      '<div class="cx-pfb"><button type="button" class="hx-btn" data-act="calPopX">Cancel</button><button type="button" class="hx-btn pri" data-act="calFApply"' + (JSON.stringify(FT.f) === JSON.stringify(S.f) ? ' disabled' : '') + '>Apply</button></div>';
    var keep = POP && POP.classList.contains('cx-fp'); if (keep) { POP.innerHTML = html; return; }
    pop(anchor, html, 'cx-fp', 'left');
  }
  A.calFCat = function (b) { FT.cat = b.dataset.v; FT.q = ''; drawFilter(); };
  A.calFTog = function (b) { var l = FT.f[FT.cat], v = b.dataset.v, i = l.indexOf(v); if (i >= 0) l.splice(i, 1); else l.push(v); drawFilter(); };
  A.calFClr = function (b) { if (b.dataset.v === 'all') FT.f = { members: [], meet: [], rem: [], task: [] }; else FT.f[b.dataset.v] = []; drawFilter(); };
  A.calFApply = function () { S.f = FT.f; closePop(); K.render(); };
  I.calFQ = function (t) { FT.q = t.value; var p = t.selectionStart; drawFilter(); var n = POP && q(POP, '[data-inp="calFQ"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } };

  /* ---------- forms ---------- */
  function remRows(name, list, label) {
    var l = list && list.length ? list : [REM[1]];
    return '<div class="cx-rows" data-rows="' + name + '">' + l.map(function (v) { return remRow(name, v, label); }).join('') + '</div>';
  }
  function remRow(name, v, label) { return '<div class="cx-row">' + F(label || 'Reminder', K.sel(name, REM, v || '', 'Select')) + '<button type="button" class="cx-rx" data-cx-del aria-label="Remove">' + IC.del + '</button></div>'; }
  function rowsVal(md, name) { return qa(md, '[data-rows="' + name + '"] [name="' + name + '"]').map(function (s) { return s.value; }).filter(Boolean); }
  function wireRows(md) {
    md.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cx-add]'); if (a) { var box = q(md, '[data-rows="' + a.dataset.cxAdd + '"]'); if (box) { var w = document.createElement('div'); w.innerHTML = remRow(a.dataset.cxAdd, '', box.dataset.label || (a.dataset.cxAdd === 'early' ? 'Reminder' : 'Remind')); box.appendChild(w.firstElementChild); K.enhance(box); md.cxChk && md.cxChk(); } return; }
      var d = e.target.closest('[data-cx-del]'); if (d) { d.closest('.cx-row').remove(); md.cxChk && md.cxChk(); }
    });
  }
  function repeatRow(x) { return G(F('Repeat Interval', K.sel('rep', REP, x ? x.repeat : 'Never')), F('Until', K.inp('until', x ? x.until : '', 'date'))); }
  function wireRepeat(md) { var r = q(md, '[name="rep"]'), u = q(md, '[name="until"]'); function s() { var off = r.value === 'Never'; u.disabled = off; if (off) u.value = ''; u.closest('.hx-field').classList.toggle('cx-dis', off); } r.addEventListener('change', s); s(); }
  function linkPicker(kindName, pickName, md, labelPre) {
    var k = q(md, '[name="' + kindName + '"]'), box = q(md, '#cx-lp');
    function draw(keep) {
      var kind = k.value, cur = keep ? val(md, pickName) : '';
      if (kind === 'Personal' || kind === 'General' || !kind) { box.innerHTML = ''; md.cxChk && md.cxChk(); return; }
      box.innerHTML = picker(pickName, (labelPre || '') + kind, kind, cur ? [cur] : [], false, true); bindPickers(md); md.cxChk && md.cxChk();
    }
    k.addEventListener('change', function () { draw(false); }); draw(true);
  }
  function meStart() { var m = emps().find(function (e) { return /HR/.test(e.sub); }) || emps()[0]; return m ? [m.id] : []; }
  function timeOk(md, d, t) { if (!d || !t) return true; return (d + 'T' + t) >= (today() + 'T' + new Date().toTimeString().slice(0, 5)) || d > today(); }

  function meetForm(x, d) {
    var md = form(x ? 'Edit Meeting' : 'Add Meeting',
      F('Meeting Title', K.inp('title', x ? x.title : ''), true) +
      G(F('Date', K.inp('date', x ? x.date : (d || today()), 'date', 'min="' + today() + '"'), true), F('Start Time', K.inp('time', x ? x.time : '', 'time'), true)) +
      G(F('End Date', K.inp('endDate', x ? x.date : (d || today()), 'date', 'disabled')), F('End Time', K.inp('endTime', x ? x.endTime : '', 'time'), true)) +
      G(F('Meeting With', K.sel('with', ['Employee', 'Candidate', 'Contact'], x ? x.with : 'Employee'), true), F('Meeting Mode', K.sel('mode', ['Online', 'In person'], x ? x.mode : 'Online'), true)) +
      F('Time Zone', K.sel('tz', TZ, x ? x.tz : 'Africa/Monrovia')) + F('Agenda', K.ta('agenda', x ? x.agenda : '')) +
      '<div id="cx-lp"><input type="hidden" name="who" value="' + esc(x ? x.who : '') + '"></div>' + picker('members', 'Members', 'Employee', x ? x.members : meStart(), true, true) +
      '<div id="cx-ml"></div>' + repeatRow(x) + sec('Early Reminder', 'early') + remRows('early', x ? x.early : [], 'Reminder'),
      function (md) {
        if (!val(md, 'title')) return 'Enter the meeting title'; if (!val(md, 'date')) return 'Choose the date'; if (!val(md, 'time')) return 'Choose the start time';
        if (!x && !timeOk(md, val(md, 'date'), val(md, 'time'))) return 'The start time has already passed';
        if (!val(md, 'endTime')) return 'Choose the end time'; if (val(md, 'endTime') <= val(md, 'time')) return 'The end time must be after the start time';
        if (!val(md, 'who')) return 'Choose the ' + val(md, 'with').toLowerCase(); if (!val(md, 'members')) return 'Add at least one member';
        if (val(md, 'rep') !== 'Never' && val(md, 'until') && val(md, 'until') < val(md, 'date')) return 'The until date must be after the meeting date'; return true;
      },
      function (md) {
        var y = x || { id: nid(), kind: 'meeting', company: co() };
        Object.assign(y, { title: val(md, 'title'), date: val(md, 'date'), time: val(md, 'time'), endTime: val(md, 'endTime'), with: val(md, 'with'), who: val(md, 'who'), mode: val(md, 'mode'), tz: val(md, 'tz'), agenda: val(md, 'agenda'), members: val(md, 'members').split(',').filter(Boolean), link: val(md, 'link'), loc: val(md, 'loc'), repeat: val(md, 'rep'), until: val(md, 'until'), early: rowsVal(md, 'early') });
        if (!x) CD().items.push(y); done(y, x, 'Meeting');
      }, x ? 'Save' : 'Add');
    var date = q(md, '[name="date"]'), end = q(md, '[name="endDate"]'), st = q(md, '[name="time"]'), et = q(md, '[name="endTime"]');
    date.addEventListener('change', function () { end.value = date.value; K.enhance(md); });
    function ets() { et.disabled = !st.value; et.closest('.hx-field').classList.toggle('cx-dis', !st.value); if (st.value && (!et.value || et.value <= st.value)) { var p = st.value.split(':'), h = +p[0] + 1; et.value = h > 23 ? '23:59' : pad(h) + ':' + p[1]; } }
    st.addEventListener('change', ets); ets(); end.closest('.hx-field').classList.add('cx-dis');
    var mode = q(md, '[name="mode"]'), ml = q(md, '#cx-ml');
    function mdraw() { var on = mode.value === 'Online', cur = on ? (x && x.link) || '' : (x && x.loc) || ''; ml.innerHTML = on ? F('Meeting Link', K.inp('link', cur, 'url', 'placeholder="https://"')) : F('Location', K.inp('loc', cur)); K.enhance(ml); }
    mode.addEventListener('change', mdraw); mdraw();
    linkPicker('with', 'who', md); wireRepeat(md); wireRows(md);
  }
  function remForm(x, d) {
    var md = form(x ? 'Edit Reminder' : 'Add Reminder',
      G(F('Date', K.inp('date', x ? x.date : (d || today()), 'date', 'min="' + today() + '"'), true), F('Time', K.inp('time', x ? x.time : '', 'time'), true)) +
      F('Reminder Title', K.ta('title', x ? x.title : ''), true) + F('Reminder Type', K.sel('type', ['Employee', 'Candidate', 'Contact', 'Personal'], x ? x.type : 'Employee'), true) +
      '<div id="cx-lp"><input type="hidden" name="who" value="' + esc(x ? x.who : '') + '"></div>' + picker('members', 'Members', 'Employee', x ? x.members : meStart(), true, true) +
      repeatRow(x) + G(F('Enable Snooze', K.sel('snooze', ['No', 'Yes'], x ? x.snooze : 'No')), F('Snooze Interval', K.sel('snoozeInt', ['5 Minutes', '10 Minutes', '15 Minutes', '30 Minutes', '1 Hour'], x ? x.snoozeInt : '', 'Select'))),
      function (md) {
        if (!val(md, 'date')) return 'Choose the date'; if (!val(md, 'time')) return 'Choose the time'; if (!x && !timeOk(md, val(md, 'date'), val(md, 'time'))) return 'This time has already passed';
        if (!val(md, 'title')) return 'Enter the reminder title'; if (val(md, 'type') !== 'Personal' && !val(md, 'who')) return 'Choose the ' + val(md, 'type').toLowerCase();
        if (!val(md, 'members')) return 'Add at least one member'; if (val(md, 'snooze') === 'Yes' && !val(md, 'snoozeInt')) return 'Choose the snooze interval'; return true;
      },
      function (md) {
        var y = x || { id: nid(), kind: 'reminder', company: co() }, t = val(md, 'type');
        Object.assign(y, { title: val(md, 'title'), date: val(md, 'date'), time: val(md, 'time'), type: t, who: t === 'Personal' ? '' : val(md, 'who'), members: val(md, 'members').split(',').filter(Boolean), repeat: val(md, 'rep'), until: val(md, 'until'), snooze: val(md, 'snooze'), snoozeInt: val(md, 'snooze') === 'Yes' ? val(md, 'snoozeInt') : '' });
        if (!x) CD().items.push(y); done(y, x, 'Reminder');
      }, x ? 'Save' : 'Add');
    var sn = q(md, '[name="snooze"]'), si = q(md, '[name="snoozeInt"]');
    function s() { var off = sn.value !== 'Yes'; si.disabled = off; if (off) si.value = ''; si.closest('.hx-field').classList.toggle('cx-dis', off); }
    sn.addEventListener('change', s); s(); linkPicker('type', 'who', md, ''); wireRepeat(md);
  }
  function taskForm(x, d) {
    var md = form(x ? 'Edit Task Note' : 'Add Task Note',
      F('Task Type', K.sel('type', ['Employee', 'Candidate', 'Contact', 'General'], x ? x.type : 'Employee'), true) + '<div id="cx-lp"><input type="hidden" name="who" value="' + esc(x ? x.who : '') + '"></div>' +
      F('Note Title', K.sel('noteTitle', NOTES, x ? x.noteTitle : '', 'Select'), true) + F('Task Title', K.inp('title', x ? x.title : ''), true) + F('Description', K.ta('desc', x ? x.desc : '')) +
      picker('members', 'Members', 'Employee', x ? x.members : meStart(), true, true) +
      G(F('Start Date', K.inp('date', x ? x.date : (d || today()), 'date'), true), F('Start Time', K.inp('time', x ? x.time : '', 'time'), true)) +
      G(F('Due Date', K.inp('due', x ? x.due : '', 'date'), true), F('Due Time', K.inp('dueTime', x ? x.dueTime : '', 'time'), true)) +
      sec('Start Reminders', 'startRem') + remRows('startRem', x ? x.startRem : [], 'Remind') + sec('Due Reminders', 'dueRem') + remRows('dueRem', x ? x.dueRem : [], 'Remind') +
      F('Attachment', K.fileInp('files', x ? (x.files || []).join(', ') : '')) + '<p class="cx-hint">Images, audio, PDF, DWG or video · up to 10 files</p>',
      function (md) {
        if (val(md, 'type') !== 'General' && !val(md, 'who')) return 'Choose the ' + val(md, 'type').toLowerCase(); if (!val(md, 'noteTitle')) return 'Choose the note title';
        if (!val(md, 'title')) return 'Enter the task title'; if (!val(md, 'members')) return 'Add at least one member';
        if (!val(md, 'date') || !val(md, 'time')) return 'Choose the start date and time'; if (!val(md, 'due') || !val(md, 'dueTime')) return 'Choose the due date and time';
        if ((val(md, 'due') + val(md, 'dueTime')) <= (val(md, 'date') + val(md, 'time'))) return 'The due time must be after the start time'; return true;
      },
      function (md) {
        var y = x || { id: nid(), kind: 'task', company: co() }, t = val(md, 'type');
        Object.assign(y, { type: t, who: t === 'General' ? '' : val(md, 'who'), noteTitle: val(md, 'noteTitle'), title: val(md, 'title'), desc: val(md, 'desc'), members: val(md, 'members').split(',').filter(Boolean), date: val(md, 'date'), time: val(md, 'time'), due: val(md, 'due'), dueTime: val(md, 'dueTime'), startRem: rowsVal(md, 'startRem'), dueRem: rowsVal(md, 'dueRem'), files: val(md, 'files') ? val(md, 'files').split(/,\s*/) : [] });
        if (!x) CD().items.push(y); done(y, x, 'Task note');
      }, x ? 'Save' : 'Add');
    var sd = q(md, '[name="date"]'), dd = q(md, '[name="due"]'); function mn() { dd.min = sd.value; } sd.addEventListener('change', mn); mn();
    linkPicker('type', 'who', md); wireRows(md);
  }
  function done(y, x, what) {
    K.audit && K.audit('Calendar: ' + (x ? 'edited ' : 'added ') + what.toLowerCase() + ' ' + y.id); K.save();
    var d = parse(y.date); S.y = d.getFullYear(); S.m = d.getMonth(); K.render(); K.toast(what + (x ? ' saved' : ' added'));
  }

  /* ---------- the dock: Calendar and Contact book after Admin Expenses ---------- */
  var DOCK = [['calendar', 'Calendar', 'M4 6h16v14H4zM8 3v4M16 3v4M4 10h16M8 14h2M14 14h2M8 17h2', 'M4 6h16v14H4Z', 'M4 10h16M8 3v4M16 3v4', ''],
    ['contact-book', 'Contact book', 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM3 7h3M3 12h3M3 17h3M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9 16c.5-1.6 1.6-2.5 3-2.5s2.5.9 3 2.5', 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z', 'M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9 16c.5-1.6 1.6-2.5 3-2.5s2.5.9 3 2.5', 'M3 7h3M3 12h3M3 17h3']];
  DOCK.push(['increments', 'Salary Increment & Performance', 'M4 19h16M6 15l4-4 3 3 6-7M14 7h5v5', '', '', 'M4 19h16M6 15l4-4 3 3 6-7M14 7h5v5', 'payroll']);
  var TIP = null;
  function dock() {
    try {
      var root = document.querySelector('[aria-label="Primary navigation"]'); if (!root) return;
      var tpl = root.querySelector('[data-hx-item="admin-expenses"]'); if (!tpl) return;
      var cur = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0], after = tpl;
      DOCK.forEach(function (d) {
        if (d[6]) { after = [].find.call(root.querySelectorAll('button'), function (b) { return /payroll/i.test(b.getAttribute('aria-label') || b.title || ''); }) || after; while (after && after.parentElement !== tpl.parentElement && after.parentElement) after = after.parentElement; }
        var el = root.querySelector('[data-hx-item="' + d[0] + '"]');
        if (!el) {
          el = tpl.cloneNode(true); el.setAttribute('data-hx-item', d[0]);
          var b = el.tagName === 'BUTTON' ? el : el.querySelector('button'); b.setAttribute('aria-label', d[1]); b.classList.remove('hx-on');
          var o = q(el, '.hx-ico-o'), f = q(el, '.hx-ico-f'), ns = 'http://www.w3.org/2000/svg';
          function pth(v, dd, cls) { if (!dd) return; var p = document.createElementNS(ns, 'path'); p.setAttribute('d', dd); p.setAttribute('class', cls); v.appendChild(p); }
          if (o) { o.innerHTML = ''; pth(o, d[2], 'hx-line'); } if (f) { f.innerHTML = ''; pth(f, d[3], 'hx-fillp'); pth(f, d[4], 'hx-cut'); pth(f, d[5], 'hx-line'); }
          el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); hideTip(); location.hash = '#/' + d[0]; }, true);
          el.addEventListener('mouseenter', function () { hideTip(); TIP = document.createElement('div'); TIP.className = 'hx-tip'; TIP.textContent = d[1]; document.body.appendChild(TIP); var r = b.getBoundingClientRect(); TIP.style.left = Math.max(8, r.left + r.width / 2 - TIP.offsetWidth / 2) + 'px'; TIP.style.top = (r.top - TIP.offsetHeight - 10) + 'px'; });
          el.addEventListener('mouseleave', hideTip);
        }
        if (el.previousElementSibling !== after) after.after(el);
        after = el; var bb = el.tagName === 'BUTTON' ? el : el.querySelector('button'); if (bb) bb.classList.toggle('hx-on', d[0] === cur); if (d[6]) { var pb = [].find.call(root.querySelectorAll('button'), function (x) { return /payroll/i.test(x.getAttribute('aria-label') || x.title || ''); }); if (pb) pb.classList.toggle('py-on', cur === 'payroll-dashboard'); }
      });
    } catch (e) { console.error('[Calendar dock]', e); }
  }
  function hideTip() { if (TIP) { TIP.remove(); TIP = null; } }
  setInterval(dock, 700); window.addEventListener('hashchange', function () { setTimeout(dock, 60); hideTip(); });
  if (/^#\/(calendar|contact-book)/.test(location.hash) && K.ROOT) setTimeout(K.render, 0);
})();
