/* Floating bar for lists with tick boxes: how many rows are ticked, and what can be done with them.
   It works on the lists of the app (Employees, Payroll, Settlement, Medical, Loan & Advance) by reading their tick boxes,
   and on Salary Increment & Performance through window.HXPAY.sel. An action for one record is off while more are ticked. */
(function () {
  'use strict';
  var K = window.__HXK, api = function () { return window.HRMS_API; }; if (!K) { console.error('[Selection bar] core not loaded'); return; }
  var esc = K.esc, BAR = null, SIG = '', ACT = [], BUSY = false;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function txt(n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  var P = {
    eye: 'M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4', move: 'M4 8h15l-4-4M20 16H5l4 4', pause: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM10 9v6M14 9v6',
    end: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 20c.500-3.500 3.500-5 7-5 1 0 2 .1 2.800.4M16 16l5 5M21 16l-5 5', bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', out: 'M12 15V4M8 8l4-4 4 4M5 14v5h14v-5', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20c.600-3.500 3.500-5 7-5s6.400 1.500 7 5',
    play: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM10.500 9v6l4.500-3-4.500-3Z', undo: 'M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H8',
    slip: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6', pay: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', up: 'M12 16V5M8 9l4-4 4 4M4 19h16', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', done: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8.500 12.200l2.400 2.400 4.600-4.900', star: 'm12 4 2.500 5.100 5.500.8-4 3.900.9 5.500-4.900-2.600-4.900 2.600.9-5.500-4-3.900 5.500-.8L12 4Z', rise: 'M4 17l6-6 4 4 6-8M15 7h5v5', more: 'M12 5.500v.01M12 12v.01M12 18.500v.01', off: 'M4 6h16v14H4zM4 10h16M9 13l6 5M15 13l-6 5'
  };
  function ic(k) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (k === 'more' ? 3 : 1.7) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[k] + '"/></svg>'; }

  /* ---------- the ticked rows of the list on screen ---------- */
  function boxes() { return qa(document, 'main input[type="checkbox"][aria-label]').filter(function (x) { return !x.closest('.hx') && x.getAttribute('role') !== 'switch' && x.closest('label') && x.closest('label').offsetWidth; }); }
  function rowId(el) {
    var k = Object.keys(el).find(function (x) { return /^__reactFiber/.test(x); }), f = el[k], n = 0, m = /([0-9a-f]{8}-[0-9a-f-]{27})/i;
    for (; f && n++ < 60; f = f.return) { var r = f.key && m.exec(f.key); if (r) return r[1]; } return '';
  }
  function read() {
    var b = boxes(); if (b.length < 2) return null; var head = b[0], rows = b.slice(1), on = [];
    if (!/ all |^Clear|^Select settlements/.test(head.getAttribute('aria-label'))) return null;
    rows.forEach(function (x, i) { if (x.checked) on.push({ box: x, i: i, id: rowId(x) }); });
    return { head: head, rows: rows, on: on, n: on.length };
  }
  /* lists of the added pages: Salary Increment & Performance and Quarterly Payroll */
  function own() { return (window.HXPAY && window.HXPAY.sel && window.HXPAY.sel()) || (window.HXPAYQ && window.HXPAYQ.sel && window.HXPAYQ.sel()) || null; }
  function clear() {
    var p = own(); if (p) return p.clear();
    var s = read(); if (!s) return; s.head.click();
    setTimeout(function () { var a = read(); if (a && a.n) a.on.forEach(function (r) { r.box.click(); }); }, 60);
  }
  function mainBtns() { return qa(document, 'main button').filter(function (x) { return x.offsetWidth && !x.closest('.hx'); }); }
  function named(re) { return mainBtns().find(function (x) { return re.test((x.getAttribute('aria-label') || txt(x)).trim()); }); }
  function rowBtns() { return mainBtns().filter(function (x) { return /^Actions\b/.test(x.getAttribute('aria-label') || ''); }); }

  /* one record: the action of its own row menu is used, so its form is the same as before */
  function viaMenu(label) {
    return function (s) {
      var i = s.on[0].i, all = s.rows.length; clear();
      wait(160).then(function () { var l = rowBtns(), b = l.length === all ? l[i] : null; if (!b) throw 0; b.click(); return wait(140); }).then(function () {
        if (!label) return;
        var it = qa(document, 'button,[role="menuitem"]').find(function (x) { return x.offsetWidth && !x.closest('main,header,.sel-bar') && txt(x) === label; });
        if (it && !it.disabled) return it.click(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); K.toast(label + ' is not available for this row', true);
      }).catch(function () { K.toast('Open this from the row menu', true); });
    };
  }
  function press(re) { return function () { var b = named(re); if (b && !b.disabled) b.click(); else K.toast('This is not available for the ticked rows', true); }; }

  /* ---------- export: the ticked rows as they are in the list ---------- */
  function cells(root) { return qa(root, '[class*="border-color-pr"]').filter(function (x) { return x.offsetWidth && !q(x, '[class*="border-color-pr"]'); }); }
  function rowsText(s) {
    var c = s.head; while (c.parentElement && !(c.contains(s.rows[s.rows.length - 1]) && /auto|scroll/.test(getComputedStyle(c).overflowY))) c = c.parentElement; if (c === document.documentElement) c = q(document, 'main');
    var was = [c.scrollTop, c.scrollLeft]; c.scrollTop = 0; c.scrollLeft = 0;
    function mid(el) { var r = el.getBoundingClientRect(); return r.top + r.height / 2; }
    var all = cells(c).map(function (x) { var r = x.getBoundingClientRect(); return { x: Math.round(r.left), m: r.top + r.height / 2, t: txt(x) }; }), hm = mid(s.head.closest('label'));
    function at(m) { return all.filter(function (y) { return Math.abs(y.m - m) < 8; }); }
    var H = at(hm).filter(function (h) { return h.t && !/^(view.*|actions?|status date)$/i.test(h.t); }).sort(function (a, b) { return a.x - b.x; });
    var out = [H.map(function (h) { return h.t; })].concat(s.on.map(function (r) { var l = at(mid(r.box.closest('label'))); return H.map(function (h) { var y = l.find(function (z) { return Math.abs(z.x - h.x) < 3; }); return !y || /^View /.test(y.t) ? '' : y.t; }); }));
    c.scrollTop = was[0]; c.scrollLeft = was[1]; return out;
  }
  function csv(rows, name) {
    var t = rows.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); if (/^[=+@]|^-(?=.)(?!\d)/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var u = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })), a = document.createElement('a'); a.href = u; a.download = name + '-' + K.iso(K.today()) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
    K.toast(pl(rows.length - 1, 'row') + ' exported');
  }
  function out(rows, name) { if (window.HXEXP) window.HXEXP.open(rows, name); else csv(rows, name); }
  function exp(name) { return function (s) { if (window.HXEXP) window.HXEXP.list(); else csv(rowsText(s), name); }; }
  window.HXSELX = { read: read, text: rowsText, csv: csv };

  /* ---------- the same change for many records: one form, then one request each, and a list of those that failed ---------- */
  function names(s) { var t = rowsText(s), i = Math.max(0, t[0].findIndex(function (h) { return /name|^date$/i.test(h) && !/^date/i.test(h); })); return s.on.map(function (r, k) { return { id: r.id, name: t[k + 1][i] || 'Row ' + (r.i + 1) }; }); }
  function many(l, ask, word, md) {
    var bad = [], b = md && q(md, '[data-act="mok"]'), n = 0; BUSY = true;
    return l.reduce(function (p, x) {
      return p.then(function () { n++; if (b) { b.disabled = true; b.textContent = n + ' of ' + l.length; } return ask(x); }).catch(function (e) { var r = e && e.response && e.response.data; bad.push([x.name, (r && r.message) || (e && e.message) || 'Could not be saved']); });
    }, Promise.resolve()).then(function () {
      BUSY = false; if (md && K.MD === md) K.closeModal(); clear(); if (window.HXEMP) window.HXEMP.refresh(); var ok = l.length - bad.length;
      if (!bad.length) return K.toast(ok + ' ' + word);
      K.modal(ok ? ok + ' ' + word + ', ' + bad.length + ' not' : 'Nothing was changed', '<div class="sel-bad">' + bad.map(function (x) { return '<div><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></div>'; }).join('') + '</div>', '<button class="hx-btn" data-act="mclose">Close</button>');
    });
  }
  function form(title, l, body, btn, check, ask, word) {
    var m = l.length > 6 ? 5 : 6;
    K.modal(title, '<div class="sel-who">' + l.slice(0, m).map(function (x) { return '<span>' + esc(x.name) + '</span>'; }).join('') + (l.length > m ? '<span>+ ' + (l.length - m) + ' more</span>' : '') + '</div>' + body, '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + btn + '</button>');
    var md = K.MD; q(md, '.hx-modal').classList.add('apx-m'); K.enhance(md);
    K.UI.mok = function () { if (BUSY) return false; K.clearErr(md); var f = K.formData(q(md, '.hx-modal')), e = check(f); if (e.length) { e.forEach(function (x) { K.setErr(md, x[0], x[1]); }); return false; } many(l, function (x) { return ask(x, f); }, word, md); return false; };
    return md;
  }
  function need(f, l) { return l.filter(function (x) { return !String(f[x[0]] || '').trim(); }).map(function (x) { return [x[1], 'Required']; }); }
  var G = '<div class="hx-grid2">', U = encodeURIComponent;
  function suspend(s) {
    form('Suspend ' + s.n + ' employees', names(s), G + K.field('Start date', K.inp('a', K.iso(K.today()), 'date'), true) + K.field('End date', K.inp('b', '', 'date'), true) + '</div>' + K.field('Reason', K.ta('r', ''), true), 'Suspend',
      function (f) { var e = need(f, [['a', 'Start date'], ['b', 'End date'], ['r', 'Reason']]); if (f.a && f.b && f.b < f.a) e.push(['End date', 'Must be after the start date']); return e; },
      function (x, f) { return api().post('employees/' + U(x.id) + '/suspensions', { startsOn: f.a, endsOn: f.b, reason: f.r.trim() }); }, 'suspended');
  }
  function terminate(s) {
    form('Terminate ' + s.n + ' employees', names(s), K.field('Effective from', K.inp('a', K.iso(K.today()), 'date'), true) + K.field('Reason', K.ta('r', ''), true), 'Terminate',
      function (f) { return need(f, [['a', 'Effective from'], ['r', 'Reason']]); },
      function (x, f) { return api().post('employees/' + U(x.id) + '/terminate', { effectiveFrom: f.a, reason: f.r.trim() }); }, 'terminated');
  }
  function transfer(s) {
    var cos = window.HXALL.companies();
    form('Transfer ' + s.n + ' employees', names(s), K.field('New company', K.sel('c', cos.map(function (c) { return [c.id, c.name]; }), '', 'Select'), true) + G + K.field('Transfer as', K.sel('k', [['employee', 'Employee'], ['contractual', 'Contractual']], 'employee'), true) + K.field('Tentative date', K.inp('a', K.iso(K.today()), 'date'), true) + '</div>', 'Send request',
      function (f) { return need(f, [['c', 'New company'], ['a', 'Tentative date']]); },
      function (x, f) { return api().post('transfers', { personId: x.id, destinationCompanyId: f.c, tentativeOn: f.a, targetCategory: f.k }); }, 'transfer requests sent');
  }
  function remove(s) {
    var l = names(s); K.confirmBox('Remove ' + s.n + ' employees?', 'They will be taken off the employee lists. Payroll, medical and loan records stay as they are, and you can bring them back from Removed Employees.', 'Remove', function () { clear(); setTimeout(function () { window.HXEMP.removeMany(l.map(function (x) { return x.id; })); }, 80); }, true);
  }
  function medDel(s) {
    var l = names(s); K.confirmBox('Remove ' + pl(s.n, 'medical record') + '?', 'The records are deleted. This cannot be undone.', 'Remove', function () { many(l, function (x) { return api().del('medical/employees/' + U(x.id)); }, 'removed'); }, true);
  }
  function loanClose(s) {
    var md = form('Close ' + s.n + ' loans', names(s), K.field('Reason for closing', K.sel('w', [['fully_paid', 'Fully paid'], ['waiver', 'Amount waived']], 'fully_paid'), true) + '<div data-w="fully_paid">' + K.field('Remaining amount collected by', K.sel('c', [['cash', 'Cash'], ['payroll', 'Payroll']], 'cash'), true) + '</div><div data-w="waiver" hidden>' + K.field('Waiver reason', K.ta('r', ''), true) + '</div>', 'Close loans',
      function (f) { return f.w === 'waiver' ? need(f, [['r', 'Waiver reason']]) : []; },
      function (x, f) { return api().post('loans/requests/' + U(x.id) + '/close', f.w === 'waiver' ? { settlement: 'waiver', waiverReason: f.r.trim() } : { settlement: 'fully_paid', collection: f.c }); }, 'closed');
    md.addEventListener('change', function (e) { if (e.target.name === 'w') qa(md, '[data-w]').forEach(function (d) { d.hidden = d.dataset.w !== e.target.value; }); });
  }

  /* ---------- which actions belong to which list ---------- */
  function one(k, t, label) { return { ic: k, t: t, one: true, fn: viaMenu(label === undefined ? t : label) }; }
  function both(k, t, single, bulk, red) { return { ic: k, t: t, red: red, fn: function (s) { (s.n === 1 ? single : bulk)(s); } }; }
  function tab(l) { var b = mainBtns().filter(function (x) { return l.indexOf(txt(x)) >= 0; }), c = b.map(function (x) { return getComputedStyle(x).color; }), i = c.findIndex(function (x) { return c.filter(function (y) { return y === x; }).length === 1; }); return b[i] ? txt(b[i]) : l[0]; }
  function kind(s) {
    var h = location.hash, lb = s.head.getAttribute('aria-label') || '';
    if (/^#\/employees\/?(\?|$)/.test(h)) {
      var it = q(document, '[data-navigation-menu-section-id="all"] [data-navigation-menu-item-row][data-selected="true"]'), n = txt(it) || 'Employees';
      if (n === 'Employees') return ['employee', [{ ic: 'eye', t: 'View', one: true, fn: function (s) { location.hash = '#/employees/' + s.on[0].id; } }, both('move', 'Transfer', viaMenu('Transfer'), transfer), both('pause', 'Suspend', viaMenu('Suspend'), suspend), both('end', 'Terminate', viaMenu('Terminate'), terminate), { ic: 'out', t: 'Export', fn: exp('employees') }, both('bin', 'Remove', viaMenu('Remove employee'), remove, true)]];
      return ['employee', [{ ic: 'eye', t: 'View', one: true, fn: function (s) { location.hash = '#/employees/' + s.on[0].id; } }, rowBtns().length ? one('more', 'More actions', '') : null, { ic: 'out', t: 'Export', fn: exp(n.toLowerCase().replace(/\W+/g, '-')) }].filter(Boolean)];
    }
    if (/^#\/payroll\/?(\?|$)/.test(h)) {
      if (/settlement/.test(lb)) { var a = tab(['Pending', 'Locked', 'Paid']), M = { Pending: ['lock', 'Lock', /^Lock$/], Locked: ['pay', 'Pay', /^Pay$/] }[a], b0 = M && mainBtns().filter(function (x) { return M[2].test(txt(x)); }).pop(), four = !!b0; return ['settlement', [one('eye', 'View details', 'View Details'), one('user', 'View profile', 'View Profile'), one('up', 'Upload document', 'Upload Document'), { ic: 'out', t: 'Export', fn: exp('settlements') }].concat(four ? [{ ic: M[0], t: M[1], fn: function () { var b = mainBtns().filter(function (x) { return M[2].test(txt(x)); }).pop(); if (b && !b.disabled) b.click(); else K.toast('This is not available for the ticked rows', true); } }] : [])]; }
      return ['employee', [one('eye', 'View details', 'View Details'), one('user', 'View profile', 'View Profile'), one('slip', 'Download payslip', 'Download Payslip'), { ic: 'out', t: 'Export payroll', fn: press(/^Export payroll/) }].concat(named(/^Pay$/) ? [{ ic: 'pay', t: 'Pay', fn: press(/^Pay$/) }] : [])];
    }
    if (/^#\/medical/.test(h)) return ['record', [one('eye', 'View details', 'View Details'), one('edit', 'Edit'), { ic: 'out', t: 'Export', fn: exp('medical-records') }, both('bin', 'Remove', viaMenu('Remove'), medDel, true)]];
    if (/^#\/(loan-benefit|loans)/.test(h)) {
      if (/department/.test(lb)) return ['department', [{ ic: 'out', t: 'Export', fn: exp('loan-departments') }]]; if (/batch/.test(lb)) return ['batch', [{ ic: 'out', t: 'Export', fn: exp('loan-batches') }]];
      var act = tab(['Active Loans', 'Requests', 'History']) === 'Active Loans';
      return ['loan', [one('eye', 'View details', 'View Details')].concat(act ? [one('cal', 'View EMI')] : [], [one('edit', 'Edit details', 'Edit Details'), { ic: 'out', t: 'Export', fn: exp('loans') }], act ? [both('off', 'Close loan', viaMenu('Close Loan'), loanClose, true)] : [])];
    }
    return ['row', (rowBtns().length === s.rows.length ? [one('more', 'More actions', '')] : []).concat([{ ic: 'out', t: 'Export', fn: exp('list') }])];
  }

  /* ---------- the bar ---------- */
  function draw() {
    var s = null, k = null, p = own();
    if (p) { s = p; k = p.acts ? ['employee', p.acts] : ['employee', [{ ic: 'user', t: 'View profile', one: true, fn: p.view }, { ic: 'star', t: 'Performance review', fn: p.rev }, { ic: 'rise', t: 'Salary increment', fn: p.hike }, { ic: 'out', t: 'Export', fn: function () { out(p.rows(), 'salaries'); } }].concat(p.wait ? [{ ic: 'bin', t: 'Delete scheduled increment', red: true, fn: p.drop }] : [])]; }
    else { s = read(); if (s && s.n) k = kind(s); }
    if (!s || !s.n || !k) { if (BAR) { BAR.remove(); BAR = null; SIG = ''; } return; }
    ACT = k[1]; var nav = q(document, '[aria-label="Primary navigation"]'), r = nav && nav.getBoundingClientRect(), bt = r && r.height ? innerHeight - r.top + 10 : 24, sig = JSON.stringify([s.n, k[0], bt, ACT.map(function (a) { return a.t; })]);
    if (sig === SIG && BAR && document.contains(BAR)) return; SIG = sig;
    if (!BAR || !document.contains(BAR)) { BAR = document.createElement('div'); BAR.className = 'hx sel-bar'; BAR.setAttribute('role', 'toolbar'); BAR.setAttribute('aria-label', 'Actions for the selected rows'); BAR.addEventListener('mousedown', function (e) { e.stopPropagation(); }); BAR.addEventListener('click', click); document.body.appendChild(BAR); }
    var f = document.activeElement && BAR.contains(document.activeElement) && document.activeElement.dataset.k; BAR.style.bottom = bt + 'px';
    BAR.innerHTML = '<div class="sel-n"><button type="button" data-k="x" aria-label="Clear selection" title="Clear selection"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 6h8"/></svg></button><span aria-live="polite">' + pl(s.n, k[0]).replace('batchs', 'batches') + ' selected</span></div><div class="sel-a">' +
      ACT.map(function (a, i) { var no = a.one && s.n > 1; return '<button type="button" data-k="' + i + '" class="' + (a.red ? 'red' : '') + '" aria-label="' + a.t + '" data-tip="' + a.t + (no ? ': select one only' : '') + '"' + (no ? ' aria-disabled="true"' : '') + '>' + ic(a.ic) + '</button>'; }).join('') + '</div>';
    if (f) { var b = q(BAR, '[data-k="' + f + '"]'); if (b) b.focus(); }
  }
  function click(e) {
    var b = e.target.closest('[data-k]'); if (!b || BUSY || b.getAttribute('aria-disabled')) return; if (b.dataset.k === 'x') return clear();
    var p = own(), s = p || read(), a = ACT[+b.dataset.k]; if (s && s.n && a) try { a.fn(s); } catch (x) { console.error('[Selection bar]', x); K.toast('This could not be opened', true); }
  }
  var T = 0; function soon() { if (!T) T = setTimeout(function () { T = 0; try { draw(); } catch (e) { console.error('[Selection bar]', e); } }, 70); }
  document.addEventListener('change', soon, true); window.addEventListener('hashchange', soon); window.addEventListener('resize', soon);
  new MutationObserver(function (l) { if (l.some(function (m) { return !BAR || !BAR.contains(m.target); })) soon(); }).observe(document.body, { childList: true, subtree: true });
})();
