/* Employee Profile, two things that belong to one employee's papers:
   1. Contract Details: a contract can be added at any time, and reminders can be set before a contract ends.
   2. Letters: every letter of the employee, by name and with its file. The list is the history.
   Reminders are kept by contract (DB.ctrRem), letters in DB.letters. The calendar shows the reminders. */
(function () {
  'use strict';
  var K = window.__HXK, X = window.HXASTX; if (!K || !X) { console.error('[Employee papers] core not loaded'); return; }
  var A = K.ACTIONS, esc = K.esc, field = K.field, inp = K.inp, sel = K.sel;
  function now() { return K.iso(K.today()); }
  function d10(v) { return v ? String(v).slice(0, 10) : ''; }
  function fmt(v) { return v ? K.fmt(d10(v)) : ''; }
  function num(s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5; }
  function minus(s, n) { return new Date((num(s) - n) * 864e5).toISOString().slice(0, 10); }
  function q(r, s) { return r ? r.querySelector(s) : null; } function qa(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  function say(e, t) { return (e && e.message) || t; }
  var P = 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5', BIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P + '"/></svg>';
  var ADD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>';

  /* ---------- reminders of a contract ---------- */
  function all() { return K.DB.ctrRem = K.DB.ctrRem || {}; }
  function when(r, x) { return x.ends && r.days != null ? minus(x.ends, r.days) : r.date || ''; }
  function rowHtml(r, ends) {
    return '<div class="sl-rp-r" data-ctr-row' + (r.old ? ' data-old="' + r.old + '"' : '') + '><div class="sl-rp-h"><span class="sl-rp-t">Reminder</span><button type="button" class="sl-bin" data-act="ctrRemDel" aria-label="Delete reminder">' + BIN + '</button></div>' +
      (ends ? '<div class="sl-rp-g">' + field('Days before end date', inp('crDays', r.days, 'number', 'min="1" step="1"'), true) + field('Reminder date', '<input class="hx-input" name="crOn" disabled value="' + esc(r.days > 0 ? fmt(minus(ends, r.days)) : '-') + '">') + '</div>' : field('Reminder date', inp('crDate', r.date, 'date', 'min="' + now() + '"'), true)) + '</div>';
  }
  /* the block of a form: any number of reminders, counted from the end date, or on a date when there is none */
  function block(box, rows, ends) {
    var S = { ends: ends || '' };
    function draw(l) {
      box.innerHTML = '<div class="sl-rp-top"><p class="hx-sub">' + (S.ends ? 'Reminders before the contract ends' : 'Reminders') + '</p><button type="button" class="sl-add" data-act="ctrRemAdd" aria-label="Add reminder" title="Add reminder">' + ADD + '</button></div><div class="sl-rp">' + l.map(function (r) { return rowHtml(r, S.ends); }).join('') + '</div>' + (l.length ? '' : '<p class="ux-none">None yet. Use + to add one.</p>') + '<span class="hx-err" data-err="ctr-rem"></span>'; K.enhance(K.MD);
    }
    S.read = function () { return qa(box, '[data-ctr-row]').map(function (r) { var n = q(r, '[name="crDays"]'), t = q(r, '[name="crDate"]'), o = r.dataset.old || ''; return n ? { days: n.value === '' ? null : +n.value, old: o } : { date: t.value, old: o }; }); };
    S.setEnds = function (v) {
      if (v === S.ends) return; var l = S.read(), was = S.ends; S.ends = v;
      draw(l.map(function (r) { if (was && v) return r; var on = was ? (r.days > 0 ? minus(was, r.days) : '') : r.date; return v ? { days: on && num(v) > num(on) ? num(v) - num(on) : null } : { date: on >= now() ? on : '' }; }));
    };
    A.ctrRemAdd = function () { var l = S.read(), used = l.map(function (r) { return r.days; }), left = S.ends ? num(S.ends) - num(now()) : 0, n = [30, 15, 7, 1].find(function (x) { return used.indexOf(x) < 0 && x <= left; }); l.push(S.ends ? { days: n || null } : { date: '' }); draw(l); };
    A.ctrRemDel = function (b) { var i = qa(box, '[data-ctr-row]').indexOf(b.closest('[data-ctr-row]')), l = S.read(); l.splice(i, 1); draw(l); };
    box.addEventListener('input', function (e) { if (e.target.name !== 'crDays') return; var o = q(e.target.closest('[data-ctr-row]'), '[name="crOn"]'), n = +e.target.value; o.value = n > 0 && n % 1 === 0 && n < 9999 ? fmt(minus(S.ends, n)) : '-'; });
    S.check = function () {
      var l = S.read(), bad = '', seen = {};
      l.forEach(function (r) {
        if (bad) return; if (S.ends && !(r.days > 0 && r.days % 1 === 0 && r.days < 9999)) return bad = 'Enter the days of every reminder, or delete the empty one.'; if (!S.ends && !r.date) return bad = 'Choose the date of every reminder, or delete the empty one.';
        var on = when(r, S); if (seen[on]) return bad = 'Two reminders are on ' + fmt(on) + '. Change or delete one.'; seen[on] = 1; if (on < now() && on !== r.old) bad = 'The reminder date ' + fmt(on) + ' has already passed.';
      });
      if (bad) { K.setErr(K.MD, 'ctr-rem', bad); return null; } return l.map(function (r) { return S.ends ? { days: r.days } : { date: r.date }; }).sort(function (a, b) { return when(a, S) < when(b, S) ? -1 : 1; });
    };
    draw(rows || []); return S;
  }
  function person(pid) { return (K.DB.employees || []).find(function (e) { return e.pid === pid; }) || {}; }
  function keep(pid, c, rows) {
    var m = all(), o = m[c.id] || {}; if (!rows.length) delete m[c.id];
    else m[c.id] = { pid: pid, name: person(pid).name || (X.who() || {}).name || '', emp: person(pid).id || '', company: c.companyName || '', ends: d10(c.endsOn), rows: rows, done: (o.done || []).filter(function (d) { return rows.some(function (r) { return when(r, { ends: d10(c.endsOn) }) === d; }); }) };
    K.save();
  }
  /* called when the contracts are shown: old contracts lose their reminders, a changed end date moves them. Gives back what the page shows */
  function sync(pid, list) {
    var m = all(), l = list.slice().sort(function (a, b) { return a.startsOn < b.startsOn ? 1 : -1; }), c = l[0], ch = false; if (!c) return null; var on = String(c.status || '').toLowerCase() === 'active';
    l.forEach(function (x) { if (m[x.id] && (x !== c || String(x.status).toLowerCase() === 'closed')) { delete m[x.id]; ch = true; } });
    var r = m[c.id]; if (r && r.ends !== d10(c.endsOn)) { r.ends = d10(c.endsOn); ch = true; } if (ch) K.save(); if (!on) return null;
    var t = now(), left = r ? r.rows.map(function (x) { return when(x, r); }).filter(function (d) { return d >= t; }).sort() : [];
    return { id: c.id, c: c, text: left.length ? fmt(left[0]) + (left.length > 1 ? ' +' + (left.length - 1) : '') : 'Not set' };
  }
  function card(c, st) { return '<div class="epa-w"><div><b>' + esc(c.companyName || '-') + '</b><span>' + esc([c.employeeCode, c.branchName].filter(Boolean).join(' · ')) + '</span></div>' + (st ? '<div class="r"><b>' + esc(st) + '</b></div>' : '') + '</div><dl class="epa-kv"><div><dt>Start date</dt><dd>' + fmt(c.startsOn) + '</dd></div><div><dt>End date</dt><dd>' + (fmt(c.endsOn) || 'No end date') + '</dd></div></dl>'; }
  function rem(pid, c, done) {
    var r = all()[c.id], ends = d10(c.endsOn);
    K.modal('Contract reminders', '<div class="cpx-fb">' + card(c) + '<div id="ctr-rem"></div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>'); K.MD.querySelector('.hx-modal').classList.add('cpx-form');
    var B = block(q(K.MD, '#ctr-rem'), r ? r.rows.map(function (x) { var on = when(x, r); return ends ? { days: x.days != null ? x.days : Math.max(num(ends) - num(on), 0) || null, old: on } : { date: x.date, old: on }; }) : [], ends);
    K.UI.mok = function () { K.clearErr(K.MD); var l = B.check(); if (!l) return false; keep(pid, c, l); K.audit('Set ' + l.length + ' contract reminders of ' + (person(pid).name || c.employeeCode)); K.save(); K.toast(l.length ? 'Reminders saved' : 'Reminders removed'); if (done) done(); K.render(); };
  }

  /* ---------- add a contract ---------- */
  function add(pid, list, can, done) {
    var today = now(), l = (list || []).slice().sort(function (a, b) { return a.startsOn < b.startsOn ? 1 : -1; }), c = l[0], st = c && String(c.status || '').toLowerCase(), go = function () { form(pid, c, done); };
    if (can && (!c || (c.endsOn && d10(c.endsOn) < today))) return go(); var next = c && d10(c.startsOn) > today, box = c ? card(c, st === 'closed' ? 'Terminated' : next ? 'Starts later' : 'Active') : '';
    if (!can) return K.modal('Contract cannot be added', '<div class="cpx-fb">' + box + '<p class="hx-help">' + (st === 'closed' ? 'This employee was terminated. A new contract needs a running employment.' : 'This employee was transferred. Add the contract in the company where the employee works now.') + '</p></div>', '<button class="hx-btn pri" data-act="mclose">Close</button>');
    K.modal(next ? 'A contract is already planned' : 'A contract is already running', '<div class="cpx-fb">' + box + '<p class="hx-help">' + (next ? 'The new contract has to start after this one. ' : '') + 'You can still add a new contract. This one ends by itself the day before the new one starts, and stays in Contract History.</p></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Add new contract</button>');
    K.UI.mok = function () { setTimeout(go, 0); };
  }
  function form(pid, cur, done) {
    var CATS = [], F = { cat: cur ? cur.workerCategoryId : '', on: '', end: '', shift: '' }, SH = [], load = 0, first = cur ? minus(d10(cur.startsOn), -1) : now(); F.on = first > now() ? first : now(); function co(u) { return cur && cur.companyId ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'hxco=' + cur.companyId : u; }
    K.modal('Add contract', '<div class="cpx-fb"><div class="cpx-g" id="ctr-f"></div><div id="ctr-rem"></div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Add contract</button>'); var md = K.MD, B; q(md, '.hx-modal').classList.add('cpx-form');
    function need() { var x = CATS.find(function (y) { return y.id === F.cat; }); return !!x && x.name.trim().toLowerCase() === 'contractual'; }
    function draw() {
      q(md, '#ctr-f').innerHTML = field('Employee Category', sel('cat', CATS.map(function (x) { return [x.id, x.name]; }), F.cat, CATS.length ? 'Select' : 'Loading'), true) + field('Shift', sel('shift', SH.map(function (x) { return [x.id, x.name]; }), F.shift, load ? 'Loading' : SH.length || !F.cat || !F.on ? 'Select' : 'No shift published on this date'), true) + field('Start date', inp('on', F.on, 'date', 'min="' + first + '"'), true) + field('End date', inp('end', F.end, 'date', 'min="' + (F.on ? minus(F.on, -1) : first) + '"'), need()); K.enhance(md);
    }
    function shifts() {
      if (!F.cat || !F.on) { SH = []; F.shift = ''; return draw(); } var n = ++load, k = F.cat + F.on; draw();
      window.HRMS_API.get(co('shifts/published?' + new URLSearchParams({ workerCategoryId: F.cat, date: F.on }))).then(function (x) { return Array.isArray(x) ? x : []; }, function () { return []; }).then(function (x) { if (k !== F.cat + F.on || !document.contains(q(md, '#ctr-f'))) return; load = 0; SH = x; if (!SH.some(function (y) { return y.id === F.shift; })) F.shift = SH.length === 1 ? SH[0].id : ''; draw(); });
    }
    q(md, '#ctr-f').addEventListener('change', function (e) { var n = e.target.name; if (!(n in F) || F[n] === e.target.value) return; F[n] = e.target.value; if (n === 'on' && F.end && F.end <= F.on) F.end = ''; if (n === 'cat' || n === 'on') setTimeout(shifts, 0); if (n === 'on' || n === 'end') B.setEnds(F.end); });
    B = block(q(md, '#ctr-rem'), [], ''); draw();
    window.HRMS_API.get(co('org/worker-categories?limit=25')).then(function (x) { if (!document.contains(q(md, '#ctr-f'))) return; CATS = x.workerCategories || []; if (!CATS.some(function (y) { return y.id === F.cat; })) F.cat = ''; shifts(); }, function (e) { K.toast(say(e, 'The categories could not be loaded. Try again.'), true); });
    var busy = false; K.UI.mok = function () {
      if (busy) return false; K.clearErr(md); var ok = true; function bad(k, t) { K.setErr(md, k, t); ok = false; }
      if (!F.cat) bad('Employee Category', 'Required'); if (!F.shift) bad('Shift', 'Required'); if (!F.on) bad('Start date', 'Required'); else if (F.on < first) bad('Start date', 'Has to be after ' + fmt(minus(first, 1))); if (!F.end && need()) bad('End date', 'Required'); else if (F.end && F.end <= F.on) bad('End date', 'Has to be after the start date'); var rows = B.check(); if (!rows || !ok) return false;
      var b = q(md, '[data-act="mok"]'); busy = b.disabled = true;
      window.HRMS_API.post(co('employees/contracts/' + pid), Object.assign({ workerCategoryId: F.cat, startsOn: F.on, shiftId: F.shift }, F.end ? { endsOn: F.end } : {})).then(function (x) {
        var n = (x.contracts || []).slice().sort(function (a, z) { return a.startsOn < z.startsOn ? 1 : -1; })[0]; if (cur) delete all()[cur.id]; if (n) keep(pid, n, rows); K.closeModal(); K.toast('Contract added'); if (done) done(); K.render();
      }, function (e) { busy = b.disabled = false; K.toast(say(e, 'The contract could not be added. Try again.'), true); }); return false;
    };
  }
  /* the calendar shows every reminder on its day */
  function items() {
    var m = all(), o = []; Object.keys(m).forEach(function (id) { var x = m[id]; x.rows.forEach(function (r) { var d = when(r, x); if (d) o.push({ id: 'CTR:' + id + ':' + d, src: x, kind: 'reminder', title: (x.name ? x.name + ' · ' : '') + (x.ends ? 'Contract ends on ' + fmt(x.ends) : 'Contract reminder'), date: d, time: '09:00', type: 'Employee', who: x.emp, company: x.company, members: [], repeat: 'Never', done: x.done.indexOf(d) >= 0 }); }); }); return o;
  }
  function tick(id) { var p = id.split(':'), x = all()[p[1]]; if (x && x.done.indexOf(p[2]) < 0) { x.done.push(p[2]); K.save(); } }
  window.HXCTR = { sync: sync, add: add, rem: rem, items: items, done: tick };

  /* ---------- Letters ---------- */
  function pid() { var m = /^#\/employees\/([0-9a-f-]{36})/i.exec(location.hash); return m ? m[1].toLowerCase() : ''; }
  function letters() { return K.DB.letters = K.DB.letters || []; }
  function letter(id) { return letters().find(function (x) { return x.id === id; }); }
  function panel() {
    var l = letters().filter(function (x) { return x.pid === pid(); }).reverse();
    return '<div class="hx-sec-h pf-h"><p class="hx-sec-t">Letters</p><div class="pf-acts"><button type="button" class="hx-btn pri" data-act="letNew">+ Add letter</button></div></div><div class="hx-sec-b as-ep pf-b epa">' + (l.length ?
      '<div class="sl-tbl epa-t"><table class="hx-table" data-sl="1"><thead><tr><th>Letter name</th><th>File</th><th>Added on</th><th>Actions</th></tr></thead><tbody>' + l.map(function (x) { return '<tr><td><b>' + esc(x.name) + '</b></td><td><span>' + esc(x.file) + '</span></td><td>' + fmt(x.on) + '</td><td class="epa-c"><button type="button" class="epa-i" data-act="letMenu" data-id="' + x.id + '" aria-label="Actions for ' + esc(x.name) + '">' + DOTS + '</button></td></tr>'; }).join('') + '</tbody></table></div>' :
      '<div class="epa-n"><b>No letters yet</b><span>Letters added for this employee show here.</span></div>') + '</div>';
  }
  function letForm(x) {
    var me = pid(); if (!me) return;
    K.modal(x ? 'Edit letter' : 'Add letter', '<div class="cpx-fb">' + field('Letter name', inp('lname', x ? x.name : '', 'text', 'maxlength="120"'), true) + field('Letter', K.fileInp('lfile', x ? x.file : ''), true) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + (x ? 'Save' : 'Add letter') + '</button>'); var md = K.MD; q(md, '.hx-modal').classList.add('cpx-form'); K.enhance(md);
    K.UI.mok = function () {
      K.clearErr(md); var n = q(md, '[name="lname"]').value.trim(), f = q(md, '[name="lfile"]').value.trim(); if (!n) K.setErr(md, 'Letter name', 'Required'); if (!f) K.setErr(md, 'Letter', 'Required'); if (!n || !f) return false;
      if (x) { x.name = n; x.file = f; } else { K.DB.letSeq = (K.DB.letSeq || 0) + 1; letters().push({ id: 'LET-' + String(K.DB.letSeq).padStart(4, '0'), pid: me, name: n, file: f, on: now() }); }
      K.audit((x ? 'Edited letter ' : 'Added letter ') + n + ' of ' + (person(me).name || me)); K.save(); K.toast(x ? 'Letter saved' : 'Letter added'); X.redraw();
    };
  }
  A.letNew = function () { letForm(null); };
  A.letMenu = function (b, e) {
    if (e) e.stopPropagation(); var x = letter(b.dataset.id); if (!x) return; var f = window.HXFILES.split(x.file);
    K.menu(b, [{ label: 'View', fn: function () { if (f.length === 1) window.HXFILES.view(f[0]); else { var a = q(b.closest('tr'), '.hxf-a'); if (a) a.click(); } } }, { label: 'Download', fn: function () { f.forEach(function (n) { window.HXFILES.download(n); }); } }, { label: 'Edit', fn: function () { letForm(x); } }, { label: 'Delete', fn: function () { K.confirmBox('Delete letter?', x.name + ' will be removed from the letters of this employee.', 'Delete', function () { K.DB.letters = letters().filter(function (y) { return y !== x; }); K.audit('Deleted letter ' + x.name); K.save(); K.toast('Letter deleted'); X.redraw(); }, true); } }]);
  };
  window.HXLET = { panel: panel };
})();
