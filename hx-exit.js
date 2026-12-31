/* Exit clearance (#/payroll-dashboard/exit): every employee who leaves for good, from the exit to the payment.
   Exit case > assets > clearance > settlement > payment. The exit cases are the settlements of the payroll; what was returned is kept in DB.exitClr.
   A settlement cannot be locked or paid while an asset is still with the employee. Leave is not an exit and never shows here. */
(function () {
  'use strict';
  var K = window.__HXK, X = window.HXASTX, PAGES = window.HXPAGES; if (!K || !X || !PAGES || !PAGES.payrollDash) { console.error('[Exit clearance] core not loaded'); return; }
  var A = K.ACTIONS, C = K.CHANGES, I = K.INPUTS, esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, prev = PAGES.payrollDash;
  function q(r, s) { return r ? r.querySelector(s) : null; } function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function now() { return K.iso(K.today()); } function fmt(d) { return d ? K.fmt(String(d).slice(0, 10)) : '-'; }
  function chip(t, k) { return '<span class="hx-chip ' + k + '">' + esc(t) + '</span>'; } function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var L = null, ERR = '', JOB = null, S = { st: '', s: '', max: 60 }, SET = { pending: ['Pending', 'c-amber'], locked: ['Locked', 'c-blue'], run: ['Locked', 'c-blue'], paid: ['Paid', 'c-green'] };

  function load() {
    if (JOB) return JOB; ERR = '';
    return JOB = window.HRMS_API.companies().then(function (cs) {
      var o = []; return (cs || []).filter(function (c) { return c && c.id && c.membershipStatus !== 'suspended'; }).reduce(function (p, c) { return ['pending', 'locked', 'paid'].reduce(function (p2, s) { return p2.then(function () { return more(c, s, '', o); }); }, p); }, Promise.resolve()).then(function () { return o; });
    }).then(function (o) { JOB = null; L = o.sort(function (a, b) { return a.lastWorkingDay < b.lastWorkingDay ? 1 : -1; }); return L; }, function (e) { JOB = null; ERR = (e && e.message) || 'The exit cases could not be read'; throw e; });
  }
  function more(c, s, cur, o) { return window.HRMS_API.get('payroll/final-settlements?status=' + s + '&limit=100' + (cur ? '&cursor=' + cur : '') + '&hxco=' + c.id).then(function (x) { (x.items || []).forEach(function (i) { i.company = c.name; i.companyId = c.id; o.push(i); }); if (x.nextCursor) return more(c, s, x.nextCursor, o); }); }
  function ids(x) { var l = [x.employeeCode]; (K.DB.employees || []).forEach(function (e) { if (e.pid === x.personId && l.indexOf(e.id) < 0) l.push(e.id); }); return l; }
  /* what is still with the employee */
  function held(x) { var l = ids(x), o = []; K.DB.issues.forEach(function (i) { X.live(i).forEach(function (c) { if (l.indexOf(c.emp) >= 0) o.push({ i: i, c: c, a: X.asset(i.asset) || { tag: i.asset } }); }); }); return o; }
  function clr(x) { return (K.DB.exitClr || {})[x.companyId + '|' + x.personId]; }
  function state(x) { return held(x).length ? 'pending' : clr(x) ? 'cleared' : 'none'; }
  var ST = { pending: ['Pending', 'c-amber'], cleared: ['Cleared', 'c-green'], none: ['No assets', 'c-gray'] };
  function open() { return K.ROUTE === 'payrollDash' && /^#\/payroll-dashboard\/exit/.test(location.hash); }
  function base() { var s = K.norm(S.s); return (L || []).filter(function (x) { return window.HXCO.ok(x.company) && (!s || K.norm(x.employeeName + ' ' + x.employeeCode).indexOf(s) >= 0); }); }
  function key(x) { return x.companyId + '|' + x.personId; } function find(k) { return (L || []).find(function (x) { return key(x) === k; }); }

  function list() {
    var all = base(), l = all.filter(function (x) { return !S.st || state(x) === S.st; }), n = function (s) { return all.filter(function (x) { return state(x) === s; }).length; };
    return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Exit Clearance</p></div><div class="hx-sec-b pq-b"><div class="pq-tb py-tb"><div class="as-seg" role="tablist" aria-label="Clearance">' + [['', 'All', all.length], ['pending', 'Pending', n('pending')], ['cleared', 'Cleared', n('cleared')], ['none', 'No assets', n('none')]].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === S.st) + '" class="' + (t[0] === S.st ? 'on' : '') + '" data-act="exSt" data-v="' + t[0] + '">' + t[1] + ' <b>' + t[2] + '</b></button>'; }).join('') + '</div><span class="pq-sp"></span><label class="py-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg><input placeholder="Search name or ID" aria-label="Search name or ID" data-inp="exS" value="' + esc(S.s) + '"></label>' + window.HXCO.sel() + '</div>' +
      (l.length ? '<div class="pq-w"><table class="hx-table ex-t" data-sl="1"><thead><tr>' + ['ID', 'Employee Name', 'Company', 'Last Working Day', 'Assets with employee', 'Clearance', 'Settlement', 'View'].map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + l.slice(0, S.max).map(function (x) {
        var h = held(x).length, s = ST[state(x)], t = SET[x.status] || [x.status, 'c-gray']; return '<tr class="click" data-act="exView" data-id="' + esc(key(x)) + '"><td>' + esc(x.employeeCode) + '</td><td><b>' + esc(x.employeeName) + '</b></td><td>' + esc(x.company) + '</td><td>' + fmt(x.lastWorkingDay) + '</td><td>' + (h ? pl(h, 'asset') : '-') + '</td><td>' + chip(s[0], s[1]) + '</td><td>' + chip(t[0], t[1]) + '</td><td class="epa-c"><button type="button" class="epa-i" data-act="exView" data-id="' + esc(key(x)) + '" aria-label="Open exit of ' + esc(x.employeeName) + '">' + DOTS + '</button></td></tr>';
      }).join('') + '</tbody></table>' + (l.length > S.max ? '<div class="pq-m"><button type="button" class="hx-btn" data-act="exMore">Show more (' + (l.length - S.max) + ' left)</button></div>' : '') + '</div>' : '<div class="epa-n"><b>No employee here</b><span>' + (S.s || S.st ? 'Change the search or the filter.' : 'Employees who are terminated or transferred show here from their last working day.') + '</span></div>') + '</div></section>';
  }
  PAGES.payrollDash = function () {
    if (!open()) return prev(); if (!L && !ERR && window.HRMS_API) load().then(redraw, redraw); else if (!window.HRMS_API) setTimeout(redraw, 300);
    return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">Salary &amp; Payroll</p><p class="hx-title">' + esc(window.HXCO.v || 'All companies') + '</p></div></div><div class="hx-body"><aside class="hx-side"><p class="hx-side-t">All Employees</p>' + [['dash', 'Dashboard'], ['list', 'Employees'], ['exit', 'Exit Clearance'], ['fnf', 'Full &amp; Final Settlement']].map(function (x) { return '<button class="' + (x[0] === 'exit' ? 'on' : '') + '" data-act="pyNav" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</aside>' +
      (L ? list() : '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">Exit Clearance</p></div><div class="hx-sec-b"><div class="epa-n" role="status">' + (ERR ? '<b>' + esc(ERR) + '</b><button type="button" class="hx-btn" data-act="exRetry">Try again</button>' : '<span>Loading exit cases…</span>') + '</div></div></section>') + '</div>';
  };
  function redraw() { if (open()) K.render(); }
  window.addEventListener('hashchange', function () { if (/^#\/payroll-dashboard\/exit/.test(location.hash)) { L = null; ERR = ''; redraw(); } });
  A.exRetry = function () { ERR = ''; K.render(); }; A.exSt = function (b) { S.st = b.dataset.v; S.max = 60; K.render(); }; A.exMore = function () { S.max += 100; K.render(); };
  I.exS = function (t) { S.s = t.value; S.max = 60; var at = t.selectionStart; K.render(); var n = q(K.ROOT, '[data-inp="exS"]'); if (n) { n.focus(); n.setSelectionRange(at, at); } };

  /* ---------- one exit ---------- */
  function steps(x) { var s = state(x), d = [1, s !== 'pending', s !== 'pending', x.status !== 'pending', x.status === 'paid'], cur = d.indexOf(false); return '<ol class="sl-steps ex-st">' + ['Exit case', 'Assets', 'Clearance', 'Settlement', 'Payment'].map(function (n, i) { return '<li class="' + (d[i] ? 'done' : i === cur ? 'on' : '') + '"><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>'; }
  function head(x) { return steps(x) + '<div class="epa-w"><div><b>' + esc(x.employeeName) + '</b><span>' + esc([x.employeeCode, x.position || x.departmentName].filter(Boolean).join(' · ')) + '</span></div><div class="r"><span>' + esc(x.company) + '</span><span>Last working day ' + fmt(x.lastWorkingDay) + '</span></div></div>'; }
  A.exView = function (b, e) { if (e) e.stopPropagation(); var x = find(b.dataset.id); if (x) view(x); };
  function view(x) {
    var h = held(x), c = clr(x), go = x.status !== 'paid' ? '<button class="hx-btn' + (h.length ? '' : ' pri') + '" data-act="exFnf">Open settlement</button>' : '';
    if (!h.length) {
      K.modal('Exit clearance', '<div class="cpx-fb">' + head(x) + (c ? '<div class="hx-row">' + chip('Cleared', 'c-green') + chip('Approval needed', 'c-amber') + '</div>' + c.items.map(function (i) { return '<div class="ex-a"><p><b>' + esc(i.name) + '</b><span>' + esc(i.tag) + '</span></p>' + '<dl class="epa-kv">' + [['Result', i.lost ? 'Lost' : 'Returned'], ['Date', fmt(i.on)], ['Condition', i.cond || '-'], ['Remark', i.note || '-']].map(function (k) { return '<div><dt>' + k[0] + '</dt><dd>' + esc(k[1]) + '</dd></div>'; }).join('') + '</dl>' + (i.files ? '<p class="ex-f">Evidence: <span>' + esc(i.files) + '</span></p>' : '') + '</div>'; }).join('') + '<p class="hx-help">Checked by ' + esc(c.by) + ' on ' + fmt(c.on) + '</p>' : '<p class="hx-help">No asset is with this employee, so the settlement can go on.</p>') + '</div>', '<button class="hx-btn" data-act="mclose">Close</button>' + go);
      q(K.MD, '.hx-modal').classList.add('cpx-form'); return;
    }
    K.modal('Exit clearance', '<div class="cpx-fb">' + head(x) + '<div class="hx-row">' + chip(pl(h.length, 'asset') + ' to check', 'c-amber') + chip('Approval needed', 'c-amber') + '</div>' + h.map(function (y, n) {
      return '<div class="ex-a" data-ex="' + n + '"><p><b>' + esc(y.a.desc || y.a.type || y.a.tag) + '</b><span>' + esc(y.a.tag) + ' · given on ' + fmt(y.c.from) + '</span></p><div class="hx-grid2">' + field('Result ' + (n + 1), sel('r' + n, [['ret', 'Returned'], ['lost', 'Lost'], ['no', 'Not returned yet']], 'ret', null, 'data-chg="exRes"'), true).replace('>Result ' + (n + 1), '>Result') + field('Date ' + (n + 1), inp('d' + n, now(), 'date', 'max="' + now() + '" min="' + y.c.from + '"'), true).replace('>Date ' + (n + 1), '>Date') + '</div><div class="hx-grid2" data-ret>' + field('Condition', sel('c' + n, ['Good', 'Fair', 'Damaged'], y.a.condition === 'Damaged' ? 'Damaged' : 'Good')) + field('Photo or evidence', K.fileInp('f' + n, '')) + '</div>' + field('Remark ' + (n + 1), inp('n' + n, '', 'text', 'maxlength="200"')).replace('>Remark ' + (n + 1), '>Remark') + '</div>';
    }).join('') + field('Checked by', sel('by', (K.M.users || []), (K.M.users || [])[0], 'Select'), true) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save clearance</button>');
    var md = K.MD; q(md, '.hx-modal').classList.add('cpx-form'); K.enhance(md);
    K.UI.mok = function () {
      K.clearErr(md); var ok = true, v = function (n) { var f = q(md, '[name="' + n + '"]'); return f ? String(f.value).trim() : ''; }, it = h.map(function (y, n) { return { y: y, r: v('r' + n), on: v('d' + n), cond: v('c' + n), files: v('f' + n), note: v('n' + n), n: n }; }), by = v('by');
      it.forEach(function (z) { if (z.r === 'no') return; if (!z.on) { K.setErr(md, 'Date ' + (z.n + 1), 'Required'); ok = false; } else if (z.on > now()) { K.setErr(md, 'Date ' + (z.n + 1), 'Cannot be in the future'); ok = false; } else if (z.on < z.y.c.from) { K.setErr(md, 'Date ' + (z.n + 1), 'Cannot be before the given date'); ok = false; } if (z.r === 'lost' && !z.note) { K.setErr(md, 'Remark ' + (z.n + 1), 'Write what happened'); ok = false; } });
      if (!by) { K.setErr(md, 'Checked by', 'Required'); ok = false; } var did = it.filter(function (z) { return z.r !== 'no'; }); if (ok && !did.length) { K.toast('Nothing is returned yet, so there is nothing to save', true); return false; } if (!ok) return false;
      var D = K.DB, k = key(x), was = (D.exitClr = D.exitClr || {})[k] || { items: [] };
      did.forEach(function (z) { X.giveBack(z.y.a.tag, z.y.c.emp, { on: z.on, cond: z.r === 'lost' ? 'Lost' : z.cond, files: z.files, note: z.note, lost: z.r === 'lost', by: by }); was.items.push({ tag: z.y.a.tag, name: z.y.a.desc || z.y.a.type || z.y.a.tag, on: z.on, cond: z.r === 'lost' ? '' : z.cond, files: z.files, note: z.note, lost: z.r === 'lost' }); });
      was.by = by; was.on = now(); D.exitClr[k] = was; var left = held(x).length; K.audit('Exit clearance of ' + x.employeeCode + ': ' + (left ? left + ' left' : 'complete')); K.save(); K.render(); K.toast(left ? 'Saved. ' + pl(left, 'asset') + ' still with the employee' : 'Clearance complete'); if (!left) setTimeout(function () { view(x); }, 0);
    };
  }
  C.exRes = function (t) { var a = t.closest('[data-ex]'), off = t.value !== 'ret'; q(a, '[data-ret]').hidden = off; };
  A.exFnf = function () { K.closeModal(); A.pyNav({ dataset: { v: 'fnf' } }); };

  /* Lock and Pay in Full & Final Settlement ask here first. Gives the message that stops it, or nothing */
  window.HXGATE = function (req) {
    var b; try { b = JSON.parse(typeof req.body === 'string' ? req.body : new TextDecoder().decode(req.body)); } catch (e) { return Promise.resolve(''); }
    var co = (req.headers || {})['x-hx-company'] || window.HRMS_API.companyId(), p = b.personIds || [];
    return load().then(function (l) {
      var bad = l.filter(function (x) { return x.status !== 'paid' && (b.isAllSelected ? x.companyId === co && p.indexOf(x.personId) < 0 : p.indexOf(x.personId) >= 0) && held(x).length; }); if (!bad.length) return '';
      setTimeout(function () { stop(bad); }, 60); return 'Exit clearance is not complete for ' + pl(bad.length, 'employee');
    }, function () { return ''; });
  };
  function stop(bad) {
    K.modal('Complete the clearance first', '<div class="cpx-fb"><p class="hx-help">Assets are still with ' + (bad.length === 1 ? 'this employee' : 'these employees') + '. Record the return before the settlement.</p>' + bad.slice(0, 6).map(function (x) { return '<div class="epa-w"><div><b>' + esc(x.employeeName) + '</b><span>' + esc(x.employeeCode) + '</span></div><div class="r"><b>' + pl(held(x).length, 'asset') + '</b><span>' + esc(x.company) + '</span></div></div>'; }).join('') + (bad.length > 6 ? '<p class="hx-help">and ' + (bad.length - 6) + ' more</p>' : '') + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Open exit clearance</button>');
    q(K.MD, '.hx-modal').classList.add('cpx-form'); K.UI.mok = function () { S.st = 'pending'; S.s = ''; location.hash = '#/payroll-dashboard/exit'; };
  }
  window.HXEXIT = { rows: function () { return L; }, held: held };
})();
