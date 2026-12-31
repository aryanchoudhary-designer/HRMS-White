/* 1. Home Leave (Employee Profile): dates, tickets both ways, the actual return, and the contract that may end meanwhile (DB.homeLv).
   2. Alerts: the bell in the top bar lists what needs attention: returns from home leave, contract reminders, reviews, exits.
   3. Position change for a promotion, used by both salary increment forms. */
(function () {
  'use strict';
  var K = window.__HXK, X = window.HXASTX, PF = window.HXPERFX; if (!K || !X) { console.error('[Home leave] core not loaded'); return; }
  var A = K.ACTIONS, C = K.CHANGES, esc = K.esc, field = K.field, inp = K.inp, sel = K.sel;
  function q(r, s) { return r ? r.querySelector(s) : null; } function now() { return K.iso(K.today()); } function fmt(d) { return d ? K.fmt(String(d).slice(0, 10)) : '-'; }
  function chip(t, k) { return '<span class="hx-chip ' + k + '">' + esc(t) + '</span>'; } function num(s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5; } function gap(d) { return num(d) - num(now()); }
  function api() { return window.HRMS_API; } function d10(v) { return v ? String(v).slice(0, 10) : ''; }
  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>', WARN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 3 19.500h18L12 4ZM12 10v4M12 17v.01"/></svg>';
  function pid() { var m = /^#\/employees\/([0-9a-f-]{36})/i.exec(location.hash); return m ? m[1].toLowerCase() : ''; }
  function all() { return K.DB.homeLv = K.DB.homeLv || []; } function rec(id) { return all().find(function (x) { return x.id === id; }); }
  function person(p) { return (K.DB.employees || []).find(function (e) { return e.pid === p; }) || {}; }
  function state(x) { return x.back ? ['Returned', 'c-green'] : x.from > now() ? ['Planned', 'c-gray'] : (x.ret || x.to) < now() ? ['Return overdue', 'c-red'] : ['On home leave', 'c-blue']; }
  /* the contract ends before the employee is back */
  function ends(x) { return x.ends && !x.renewed && x.ends <= (x.back || x.ret || x.to); }

  var CT = {};
  function contract(p) { return api().get('employees/contracts/' + p).then(function (r) { CT[p] = r; var c = (r.contracts || []).slice().sort(function (a, b) { return a.startsOn < b.startsOn ? 1 : -1; })[0], ch = false; if (c) all().forEach(function (x) { if (x.pid === p && x.ends !== d10(c.endsOn)) { x.ends = d10(c.endsOn); ch = true; } }); if (ch) K.save(); return r; }); }
  function panel() {
    var p = pid(), l = all().filter(function (x) { return x.pid === p; }).sort(function (a, b) { return a.from < b.from ? 1 : -1; }), w = l.find(function (x) { return ends(x) && (!x.back || gap(x.back) > -60); });
    if (p && !CT[p] && api()) { CT[p] = 1; contract(p).then(function () { redraw(); }, function () { CT[p] = 0; }); }
    return '<section class="hx-sec hl-in"><div class="hx-toolbar hl-tb"></div><div class="hl-b epa">' +
      (w ? '<div class="hl-w">' + WARN + '<p><b>' + (w.ends < now() ? 'The contract ended on ' : 'The contract ends on ') + fmt(w.ends) + '</b><span>' + (w.back ? 'The employee is back since ' + fmt(w.back) + '. Renew the contract.' : 'This is before the return on ' + fmt(w.ret || w.to) + '. Renew it, so the employee can start again.') + '</span></p><button type="button" class="hx-btn pri" data-act="hlRenew">Renew contract</button></div>' : '') +
      (l.length ? '<div class="sl-tbl epa-t"><table class="hx-table" data-sl="1"><thead><tr>' + ['Leave dates', 'Outbound ticket', 'Return ticket', 'Returned on', 'Status', 'Approval', 'File', 'Actions'].map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + l.map(function (x) { var s = state(x); return '<tr><td><b>' + (x.from.slice(0, 4) === x.to.slice(0, 4) ? fmt(x.from).replace(/ \d{4}$/, '') : fmt(x.from)) + ' – ' + fmt(x.to) + '</b></td><td>' + fmt(x.out) + '</td><td>' + fmt(x.ret) + '</td><td>' + fmt(x.back) + '</td><td>' + chip(s[0], s[1]) + '</td><td>' + chip('Approval needed', 'c-amber') + '</td><td><span>' + esc(x.files || '-') + '</span></td><td class="epa-c"><button type="button" class="epa-i" data-act="hlMenu" data-id="' + x.id + '" aria-label="Actions for home leave from ' + fmt(x.from) + '">' + DOTS + '</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="epa-n"><b>No home leave yet</b><span>Add the leave dates and tickets, so HR is told when the employee returns.</span></div>') + '</div></section>';
  }
  function form(x) {
    var p = pid(); if (!p) return; var o = x || {}, G = '<div class="hx-grid2">';
    K.modal(x ? 'Edit home leave' : 'Add home leave', '<div class="cpx-fb"><div class="hx-row">' + chip('Approval needed', 'c-amber') + '</div>' + G + field('Leave from', inp('from', o.from || '', 'date'), true) + field('Leave to', inp('to', o.to || '', 'date'), true) + '</div>' + G + field('Outbound ticket date', inp('out', o.out || '', 'date')) + field('Return ticket date', inp('ret', o.ret || '', 'date')) + '</div>' + field('Leave request or tickets', K.fileInp('files', o.files || '')) + field('Reason', K.ta('why', o.why || '')) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + (x ? 'Save' : 'Add') + '</button>');
    var md = K.MD; q(md, '.hx-modal').classList.add('cpx-form'); K.enhance(md);
    K.UI.mok = function () {
      K.clearErr(md); var f = {}, ok = true, bad = function (k, t) { K.setErr(md, k, t); ok = false; }; ['from', 'to', 'out', 'ret', 'files', 'why'].forEach(function (n) { f[n] = q(md, '[name="' + n + '"]').value.trim(); });
      if (!f.from) bad('Leave from', 'Required'); if (!f.to) bad('Leave to', 'Required'); else if (f.from && f.to < f.from) bad('Leave to', 'Has to be after the first day'); if (f.out && f.ret && f.ret < f.out) bad('Return ticket date', 'Has to be after the outbound ticket');
      if (ok && all().some(function (y) { return y !== x && y.pid === p && f.from <= (y.back || y.to) && f.to >= y.from; })) bad('Leave from', 'There is already a home leave in these dates'); if (!ok) return false;
      var e = person(p), r = x || { id: 'HL-' + String(K.DB.hlSeq = (K.DB.hlSeq || 0) + 1).padStart(4, '0'), pid: p, back: '' }; Object.assign(r, f, { name: e.name || (X.who() || {}).name || '', emp: e.id || '', company: e.company || '' }); if (!x) { all().push(r); if (window.HXHOME.set) window.HXHOME.set(true); } K.audit((x ? 'Edited' : 'Added') + ' home leave of ' + (r.name || p)); K.save(); CT[p] = 0; K.toast(x ? 'Home leave saved' : 'Home leave added'); redraw(); bell();
    };
  }
  function back(x) {
    K.modal(x.back ? 'Edit return' : 'Record return', '<div class="cpx-fb"><div class="epa-w"><div><b>Home leave</b><span>' + fmt(x.from) + ' – ' + fmt(x.to) + '</span></div><div class="r"><span>Return ticket</span><b>' + fmt(x.ret) + '</b></div></div>' + field('Returned on', inp('back', x.back || now(), 'date', 'max="' + now() + '" min="' + x.from + '"'), true) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>'); var md = K.MD; q(md, '.hx-modal').classList.add('cpx-form'); K.enhance(md);
    K.UI.mok = function () { K.clearErr(md); var v = q(md, '[name="back"]').value; if (!v) { K.setErr(md, 'Returned on', 'Required'); return false; } if (v > now()) { K.setErr(md, 'Returned on', 'Cannot be in the future'); return false; } if (v < x.from) { K.setErr(md, 'Returned on', 'Cannot be before the leave'); return false; } x.back = v; K.audit('Returned from home leave: ' + x.name); K.save(); K.toast('Return saved'); redraw(); bell(); if (ends(x)) setTimeout(function () { ask(x); }, 0); };
  }
  function ask(x) { K.modal('Renew the contract', '<div class="cpx-fb"><p class="hx-help">' + esc(x.name || 'The employee') + ' is back from home leave, and the contract ' + (x.ends < now() ? 'ended' : 'ends') + ' on ' + fmt(x.ends) + '.</p></div>', '<button class="hx-btn" data-act="mclose">Later</button><button class="hx-btn pri" data-act="mok">Renew contract</button>'); K.UI.mok = function () { setTimeout(renew, 0); }; }
  function renew() { var p = pid(); contract(p).then(function (r) { window.HXCTR.add(p, r.contracts, r.canRenew, function () { CT[p] = 0; redraw(); }); }, function (e) { K.toast((e && e.message) || 'The contract could not be read. Try again.', true); }); }
  A.hlNew = function () { form(null); }; A.hlRenew = renew;
  A.hlMenu = function (b, e) { if (e) e.stopPropagation(); var x = rec(b.dataset.id); if (!x) return; K.menu(b, (x.from <= now() ? [{ label: x.back ? 'Edit return' : 'Record return', fn: function () { back(x); } }] : []).concat([{ label: 'Edit', fn: function () { form(x); } }, { label: 'Delete', danger: true, fn: function () { K.confirmBox('Delete home leave?', fmt(x.from) + ' – ' + fmt(x.to) + ' will be removed.', 'Delete', function () { K.DB.homeLv = all().filter(function (y) { return y !== x; }); K.save(); K.toast('Home leave deleted'); redraw(); bell(); }, true); } }])); };
  /* the list is a part of Leaves: the app gives the place (mount) and the tab (set); want: open it on this tab */
  var WANT = 0, HOST = null;
  function redraw() { if (window.HXHOME.set) window.HXHOME.set(); if (HOST && document.contains(HOST)) HOST.innerHTML = panel(); }
  function mount(el) {
    if (HOST === el && el.__p === pid()) return; HOST = el; el.__p = pid(); el.innerHTML = panel();
    if (!el.__on) { el.__on = 1; el.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) A[b.dataset.act](b, e); }); }
  }
  function open() {
    if (document.querySelector('.hl-seg') && window.HXHOME.set) { window.HXHOME.set(true); return true; }
    var r = [].find.call(document.querySelectorAll('main [data-navigation-menu-item-row]'), function (x) { return x.textContent.trim() === 'Leaves' && x.getClientRects().length; }); if (!r) return false; WANT = Date.now(); (r.querySelector('span') || r).click(); return true;
  }
  window.HXHOME = { set: null, mount: mount, open: open, add: function () { form(null); }, count: function (p) { p = String(p || '').toLowerCase(); return all().filter(function (x) { return x.pid === p; }).length; }, start: function () { var y = Date.now() - WANT < 5000; WANT = 0; return y; } };

  /* ---------- calendar: the return and the next review, on their day ---------- */
  function reviews() { var o = [], m = PF ? PF.all() : {}; Object.keys(m).forEach(function (id) { var l = (m[id].reviews || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }), v = l[l.length - 1], e; if (v && v.nextOn && (e = person(id)).id) o.push({ pid: id, e: e, on: v.nextOn, v: v }); }); return o; }
  function item(k, id, d, title, e) { return { id: 'ALR:' + k + ':' + id + ':' + d, kind: 'reminder', title: title, date: d, time: '09:00', type: 'Employee', who: e.id || '', company: e.company || '', members: [], repeat: 'Never', done: !!(K.DB.alrDone || {})['ALR:' + k + ':' + id + ':' + d] }; }
  function items() { return all().filter(function (x) { return !x.back; }).map(function (x) { return item('hl', x.id, x.ret || x.to, x.name + ' · returns from home leave' + (ends(x) ? ', contract ended ' + fmt(x.ends) : ''), { id: x.emp, company: x.company }); }).concat(reviews().map(function (r) { return item('rv', r.pid, r.on, r.e.name + ' · performance review due', r.e); })); }
  window.HXALR = { items: items, done: function (id) { (K.DB.alrDone = K.DB.alrDone || {})[id] = 1; K.save(); bell(); } };

  /* ---------- the bell ---------- */
  function days(d) { var n = gap(d); return n < 0 ? -n + (n === -1 ? ' day' : ' days') + ' ago' : n === 0 ? 'Today' : 'In ' + n + (n === 1 ? ' day' : ' days'); }
  function alerts() {
    var o = [], dn = K.DB.alrDone || {};
    all().forEach(function (x) { var d = x.ret || x.to; if (!x.back && gap(d) <= 7) o.push({ t: x.name + (gap(d) < 0 ? ' has not returned from home leave' : ' returns from home leave'), s: fmt(d) + ' · ' + days(d), d: d, pid: x.pid, tab: 'homelv', bad: gap(d) < 0 }); if (ends(x) && (!x.back || gap(x.back) > -60)) o.push({ t: 'Renew the contract of ' + x.name, s: (x.ends < now() ? 'Ended ' : 'Ends ') + fmt(x.ends) + (x.back ? ' · back since ' + fmt(x.back) : ' · before the return'), d: x.ends, pid: x.pid, tab: 'homelv', bad: 1 }); });
    if (window.HXCTR) window.HXCTR.items().forEach(function (i) { if (!i.done && gap(i.date) <= 0) o.push({ t: i.title, s: 'Reminder of ' + fmt(i.date), d: i.date, pid: i.src.pid }); });
    reviews().forEach(function (r) { if (gap(r.on) <= 7 && !dn['ALR:rv:' + r.pid + ':' + r.on]) o.push({ t: 'Performance review of ' + r.e.name, s: fmt(r.on) + ' · ' + days(r.on), d: r.on, pid: r.pid, bad: gap(r.on) < 0 }); });
    var ex = window.HXEXIT && window.HXEXIT.rows(); if (ex) ex.forEach(function (x) { var n = x.status !== 'paid' && window.HXEXIT.held(x).length; if (n) o.push({ t: 'Exit clearance of ' + x.employeeName, s: n + (n === 1 ? ' asset' : ' assets') + ' still with the employee', d: x.lastWorkingDay, go: '#/payroll-dashboard/exit', bad: 1 }); });
    return o.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
  }
  var POP = null;
  function btn() { return document.querySelector('button[aria-label^="Notifications"]:not(.hx *)'); }
  function bell() { var b = btn(); if (b) b.toggleAttribute('data-hx-alr', alerts().length > 0); }
  function shut() { if (POP) { POP.remove(); POP = null; } }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[aria-label^="Notifications"]'); if (!b || b.closest('.hx')) { if (POP && !POP.contains(e.target)) shut(); return; }
    e.preventDefault(); e.stopPropagation(); if (POP) return shut(); var l = alerts(), r = b.getBoundingClientRect(); POP = document.createElement('div'); POP.className = 'hx hl-pop'; POP.setAttribute('role', 'dialog'); POP.setAttribute('aria-label', 'Notifications');
    POP.innerHTML = '<p class="hl-t">Notifications' + (l.length ? ' <b>' + l.length + '</b>' : '') + '</p>' + (l.length ? '<div class="hl-l">' + l.map(function (x, i) { return '<button type="button" data-i="' + i + '"' + (x.bad ? ' class="bad"' : '') + '><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></button>'; }).join('') + '</div>' : '<p class="hl-n">Nothing needs attention now.</p>');
    POP.style.top = r.bottom + 8 + 'px'; POP.style.right = Math.max(8, innerWidth - r.right) + 'px'; document.body.appendChild(POP);
    POP.addEventListener('click', function (v) { var y = v.target.closest('[data-i]'); if (!y) return; var x = l[+y.dataset.i]; shut(); location.hash = x.go || '#/employees/' + x.pid; if (x.tab) { var n = 0, t = setInterval(function () { if (++n > 40 || pid() === x.pid && window.HXHOME.open()) clearInterval(t); }, 250); } });
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); }); window.addEventListener('hashchange', shut); setInterval(bell, 3000);

  /* ---------- promotion: the new place in the organization ---------- */
  function norm(s) { return String(s || '').trim().toLowerCase(); }
  window.HXPROMO = {
    /* box is filled while the reason is Promotion; read() gives the change, or nothing */
    bind: function (box, reason, person) {
      var E = null, D = null, id = '';
      function deps() { var c = (window.HXTREE.raw() || []).find(function (x) { return norm(x.name) === norm(E.companyName); }), s = c && c.sites.find(function (x) { return x.id === E.branchId || norm(x.name) === norm(E.branchName); }); D = D || c; return s ? s.departments : []; }
      function draw(dep, pos) { var l = deps(), d = l.find(function (x) { return x.id === dep; }); box.innerHTML = '<p class="hx-help pm-n">Now: ' + esc([E.departmentName, E.positionName].filter(Boolean).join(' · ')) + '</p><div class="hx-grid2">' + field('New department', sel('pmDep', l.map(function (x) { return [x.id, x.name]; }), dep, 'Select')) + field('New sub-department', sel('pmPos', (d ? d.positions : []).map(function (x) { return [x.id, x.name]; }), pos, 'Select')) + '</div>'; K.enhance(box.closest('.hx-modal-wrap')); }
      function show() {
        var p = person(), on = reason.value === 'Promotion' && !!p; box.hidden = !on; if (!on) return; if (E && id === p) return; id = p; E = null; box.innerHTML = '<p class="hx-help">Loading the current position…</p>';
        Promise.all([api().get('employees/employment-details/' + p), window.HXTREE.ready ? 1 : window.HXTREE.load()]).then(function (r) { if (id !== p) return; E = r[0]; draw(E.departmentId, E.positionId); }, function () { box.innerHTML = '<p class="hx-help">The position could not be read. Change it in Employment Details.</p>'; });
      }
      reason.addEventListener('change', show); box.addEventListener('change', function (e) { if (e.target.name === 'pmDep') draw(e.target.value, ''); }); show();
      return { show: show, read: function () { if (box.hidden || !E) return null; var d = q(box, '[name="pmDep"]'), p = q(box, '[name="pmPos"]'); if (!d || d.value === E.departmentId && p.value === E.positionId) return null; return { pid: id, dep: d.value, pos: p.value, text: [d, p].map(function (s) { return s.options[s.selectedIndex].text; }).join(' · '), was: [E.departmentName, E.positionName].filter(Boolean).join(' · '), co: D && D.id }; } };
    },
    save: function (c, eff) { return api().patch('employees/employment-details/' + c.pid + (c.co ? '?hxco=' + c.co : ''), { departmentId: c.dep, positionId: c.pos, effectiveFrom: eff }).then(function () { K.toast('Position changed to ' + c.text + (eff > now() ? ' from ' + fmt(eff) : '')); }, function (e) { K.toast('The position was not changed: ' + ((e && e.message) || 'try again in Employment Details'), true); }); }
  };
})();
