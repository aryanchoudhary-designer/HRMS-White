/* Quarterly payroll: three months are paid together. Employees list of Salary & Payroll (#/payroll-dashboard/employees),
   approval, payment and hold, salary slips as PDF, and the Salary & Payroll section of the employee profile.
   All amounts are worked out by the server (payroll/quarter ...). */
(function () {
  'use strict';
  var K = window.__HXK, PAGES = window.HXPAGES; if (!K || !PAGES || !PAGES.payrollDash) { console.error('[Quarterly payroll] core not loaded'); return; }
  var A = K.ACTIONS, C = K.CHANGES, I = K.INPUTS, esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, fmt = K.fmt, dash0 = PAGES.payrollDash;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var ST = { draft: ['Not approved', 'c-gray'], pending: ['Pending', 'c-amber'], paid: ['Paid', 'c-green'], hold: ['Hold', 'c-red'], nosalary: ['No salary', 'c-purple'], mixed: ['Mixed', 'c-blue'] }, PAYM = ['Bank transfer', 'Cash', 'Cheque', 'Orange Money'], CUR2 = ['USD', 'INR'];
  function api() { return window.HRMS_API; } function now() { return K.iso(K.today()); }
  function q(r, s) { return r ? r.querySelector(s) : null; } function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function n2(n) { return (Math.round((+n || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function m2(n, c) { return (c || 'USD') + ' ' + n2(n); }
  function pl(n, w) { return n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's'); }
  function chip(s) { var x = ST[s] || [s, 'c-gray']; return '<span class="hx-chip ' + x[1] + '">' + x[0] + '</span>'; }
  function qName(y, k) { return MON[k * 3 - 3] + ' – ' + MON[k * 3 - 1] + ' ' + y; }
  function users() { return (K.M && K.M.users) || ['Sanya Patel (HR)']; }
  function users0() { return users().find(function (u) { return /Mgmt/.test(u); }) || users()[0]; }
  /* totals of two currencies are never added */
  function tot(l, f) { var t = {}; l.forEach(function (x) { t[x.currency] = (t[x.currency] || 0) + (f(x) || 0); }); return Object.keys(t).sort(function (a) { return a === 'USD' ? -1 : 1; }).map(function (c) { return m2(t[c], c); }).join(' + ') || m2(0, S.cur); }
  var SV = function (d) { return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var GO = SV('M9 6l6 6-6 6'), BK = SV('M15 6l-6 6 6 6'), CALI = SV('M5 6h14v14H5zM5 10h14M9 4v4M15 4v4'), DN = SV('M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14'), PLUS = SV('M12 5v14M5 12h14'), BIN = SV('M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3'), DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="12" cy="19" r="1.700"/></svg>';

  /* ---------- the list ---------- */
  var T = K.today(), S = (function () { var y = T.getFullYear(), k = Math.floor(T.getMonth() / 3) + 1; if (T.getMonth() % 3 < 2) { k--; if (!k) { k = 4; y--; } } return { v: 'q', a: K.iso(new Date(T.getFullYear(), T.getMonth(), 1)), b: K.iso(T), m: Math.min(k * 3, y === T.getFullYear() ? T.getMonth() + 1 : 12), y: y, q: k, st: '', cur: '', dept: '', s: '', max: 60, pick: {} }; })(), R = null, ERR = '', BUSY = '';
  function load() {
    var k = S.y + '-' + S.q; if (BUSY === k) return; BUSY = k; ERR = '';
    (function go() { if (!api() || !api().get) return setTimeout(go, 150); api().get('payroll/quarter?y=' + S.y + '&q=' + S.q).then(function (x) { if (k !== S.y + '-' + S.q) return; R = x.rows; R.k = k; }, function (e) { ERR = (e && e.message) || 'The payroll could not be read'; }).then(function () { if (BUSY === k) BUSY = ''; if (open()) K.render(); }); })();
  }
  /* Custom dates: the days between two dates, over one or more quarters. Whole months are the same as in Monthly; a part of a month counts its own days */
  var RR = null, RB = '';
  function rng() { return S.v === 'r'; } function kk() { return rng() ? 'r' + S.a + S.b : S.y + '-' + S.q; } function cur() { return rng() ? RR : R; }
  function loadR() {
    var k = kk(), a = S.a, b = S.b, L = [], y = +a.slice(0, 4), n = Math.ceil(+a.slice(5, 7) / 3), ye = +b.slice(0, 4), ne = Math.ceil(+b.slice(5, 7) / 3); if (RB === k) return; RB = k; ERR = ''; while (y * 4 + n <= ye * 4 + ne) { L.push([y, n]); if (++n > 4) { n = 1; y++; } }
    (function go() {
      if (!api() || !api().get) return setTimeout(go, 150);
      L.reduce(function (p, z) { return p.then(function (o) { return api().get('payroll/quarter?y=' + z[0] + '&q=' + z[1]).then(function (f) { return api().get('payroll/quarter/clip?y=' + z[0] + '&q=' + z[1] + '&from=' + a + '&to=' + b).then(function (c) { return o.concat([[z, f.rows, c.rows]]); }); }); }); }, Promise.resolve([])).then(function (l) { if (k !== kk()) return; RR = join(l); RR.k = k; }, function (e) { ERR = (e && e.message) || 'The payroll could not be read'; }).then(function () { if (RB === k) RB = ''; if (open()) K.render(); });
    })();
  }
  function join(l) {
    var M = {}, o = [], F = ['total', 'allowance', 'gross', 'advance', 'mobile', 'loan', 'travel', 'other', 'ded', 'earlier', 'net'], r2 = function (n) { return Math.round(n * 100) / 100; };
    l.forEach(function (z) {
      var C2 = {}; z[2].forEach(function (c) { C2[key(c)] = c; });
      z[1].forEach(function (x) {
        var c = C2[key(x)], days = 0, w = null; x.months.forEach(function (m, i) {
          var p = c && c.months[i]; if (!m.days || m.settled || !p || !p.days) return; days += p.days; var f = Math.min(1, p.days / m.days), v = mv(x, m.m), g = f === 1 ? m : p; w = w || { basic: 0, cut: 0, off: 0 }; w.basic += g.basic; w.cut += g.cut; w.off += g.absent + g.unpaid;
          F.forEach(function (k) { if (k !== 'total' && k !== 'gross' && k !== 'ded' && k !== 'net') w[k] = (w[k] || 0) + v[k] * f; }); w.total = (w.total || 0) + g.net;
        });
        if (!w && x.status !== 'nosalary') return; w = w || { basic: 0, cut: 0, off: 0 }; var k = key(x), t = M[k + x.currency]; if (!t) { t = M[k + x.currency] = Object.assign({}, x, { mm: { settled: false, basic: 0, cut: 0, absent: 0, unpaid: 0 }, status: '' }); F.forEach(function (n) { t[n] = 0; }); o.push(t); }
        t.mm.basic += w.basic; t.mm.cut += w.cut; t.mm.absent += w.off; F.forEach(function (n) { t[n] += w[n] || 0; }); t.status = !t.status || t.status === x.status ? x.status : 'mixed';
      });
    });
    o.forEach(function (t) { t.mm.basic = r2(t.mm.basic); t.mm.cut = r2(t.mm.cut); F.forEach(function (n) { t[n] = r2(t[n]); }); t.gross = r2(t.total + t.allowance); t.ded = r2(t.advance + t.mobile + t.loan + t.travel + t.other); t.net = r2(t.gross - t.ded - t.earlier); }); return o;
  }
  function open() { return K.ROUTE === 'payrollDash' && /^#\/payroll-dashboard\/employees/.test(location.hash); }
  function base() { return (cur() || []).filter(function (x) { return window.HXCO.ok(x.company); }); }
  function rows() { var s = K.norm(S.s), b = base(); if (mon() && !rng()) b = b.filter(function (x) { var m = x.months[S.m - (S.q * 3 - 2)]; return x.status === 'nosalary' || m.days || m.settled; }).map(function (x) { return mv(x); }); return b.filter(function (x) { return (!S.cur || x.currency === S.cur) && (!S.dept || x.department === S.dept) && (!s || K.norm(x.name + ' ' + x.code).indexOf(s) >= 0); }); }
  /* Monthly view: one month out of the quarter. What is kept for the quarter as a whole (bills, travel, advance) is shared equally over its months, so the three months always add up to the quarter */
  function mon() { return S.v !== 'q'; }
  function part(t, w, i) { var s = w.reduce(function (a, b) { return a + b; }, 0), z = 0, last = -1, r = w.map(function (x, n) { if (!x) return 0; last = n; var v = Math.round(t * x / s * 100) / 100; z += v; return v; }); if (last >= 0) r[last] = Math.round((r[last] + t - z) * 100) / 100; return r[i] || 0; }
  function mv(x, mo) {
    var M = x.months, q0 = x.q * 3, i = (typeof mo === 'number' && mo >= q0 - 2 && mo <= q0 && rng() ? mo : S.m) - (q0 - 2), m = M[i], on = M.map(function (y) { return y.days && !y.settled ? 1 : 0; }), any = function (k) { return M.map(function (y) { return +y[k] || 0; }); }, sum = function (l) { return l.some(function (v) { return v > 0; }); }, r2 = function (n) { return Math.round(n * 100) / 100; }; if (!sum(on)) on = [1, 1, 1];
    var al = any('al'), ln = any('ln'), pe = any('pe'), o = Object.assign({}, x, { mm: m, total: m.net, allowance: part(x.allowance, sum(al) ? al : on.map(function (v, n) { return v && M[n].days || v; }), i), loan: part(x.loan, sum(ln) ? ln : on, i), earlier: part(x.earlier, sum(pe) ? pe : [1, 2, 3].map(function (n) { return (x.earlierMonths || []).indexOf(q0 - 3 + n) >= 0 ? 1 : 0; }), i) }); ['advance', 'mobile', 'travel', 'other'].forEach(function (k) { o[k] = part(x[k], on, i); });
    o.gross = r2(o.total + o.allowance); o.ded = r2(o.advance + o.mobile + o.loan + o.travel + o.other); o.net = r2(o.gross - o.ded - o.earlier); return o;
  }
  function shown() { return rows().filter(function (x) { return !S.st || x.status === S.st; }); }
  function key(x) { return x.id + '|' + x.company_id; }
  function row(k) { return (R || []).find(function (x) { return key(x) === k; }) || (P && P.d && P.d.quarters.find(function (x) { return x.y + '-' + x.q + '|' + key(x) === k; })); }
  function picked() { return shown().filter(function (x) { return S.pick[key(x)]; }); }
  function side() { return '<aside class="hx-side"><p class="hx-side-t">All Employees</p>' + [['dash', 'Dashboard'], ['list', 'Employees'], ['exit', 'Exit Clearance'], ['fnf', 'Full &amp; Final Settlement']].map(function (x) { return '<button class="' + (x[0] === 'list' ? 'on' : '') + '" data-act="pyNav" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</aside>'; }
  A.pyNav = function (b) { var v = b.dataset.v; if (v === 'fnf') { FNF = Date.now(); try { sessionStorage.setItem('hx-pay-go', 'fnf'); } catch (e) {} location.hash = '#/payroll'; } else location.hash = v === 'exit' ? '#/payroll-dashboard/exit' : v === 'list' ? '#/payroll-dashboard/employees' : '#/payroll-dashboard'; };

  function cols() { if (mon()) return ['ID', 'Employee Name', 'Department', 'Sub-Department', 'Basic Salary', 'Days Off', 'Absence Deduction', 'Allowances', 'Gross Salary', 'Advance Recovery', 'Mobile Bill', 'Loan EMI', 'Travel Expenses', 'Other Deductions', 'Total Deductions', 'Paid Earlier', 'Net Salary', 'Payment Mode', 'Payment Date', 'Reference No.']; var m = S.q * 3 - 3; return ['ID', 'Employee Name', 'Department', 'Sub-Department'].concat([0, 1, 2].map(function (i) { return MON[m + i] + ' Basic'; }), ['Total Basic', 'Allowances', 'Gross Salary', 'Advance Recovery', 'Mobile Bill', 'Loan EMI', 'Travel Expenses', 'Other Deductions', 'Total Deductions', 'Paid Earlier', 'Net Salary', 'Payment Mode', 'Payment Date', 'Reference No.']); }
  function vals(x, raw) { var f = raw ? function (n) { return (+n || 0).toFixed(2); } : function (n) { return m2(n, x.currency); }, no = x.status === 'nosalary'; return [x.code, x.name, x.department || '-', x.sub || '-'].concat(x.mm ? [x.mm.settled ? 'Final settlement' : f(x.mm.basic), String(x.mm.absent + x.mm.unpaid), f(x.mm.cut)] : x.months.map(function (m) { return m.settled ? 'Final settlement' : f(m.net); }).concat(f(x.total)), [x.allowance, x.gross, x.advance, x.mobile, x.loan, x.travel, x.other, x.ded, x.earlier, x.net].map(f), [x.method || '-', x.paidOn ? fmt(x.paidOn) : '-', x.reference || '-']).map(function (v, i) { return no && i > 3 ? '-' : v; }); }
  function list() {
    var all = rows(), l = shown(), P0 = picked(), cnt = function (s) { return all.filter(function (x) { return x.status === s; }).length; }, L = all.filter(function (x) { return x.status !== 'nosalary'; }), some = P0.length, every = l.length && some === l.length;
    var ds = base().map(function (x) { return x.department; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).sort(), hd = cols(), early = l.some(function (x) { return x.earlier; }), hide = early ? -1 : hd.indexOf('Paid Earlier');
    var kp = [['Gross salary', tot(L, function (x) { return x.gross; })], ['Total deductions', tot(L, function (x) { return x.ded; })], ['Net payable', tot(L, function (x) { return x.net; })], ['Paid', tot(L.filter(function (x) { return x.status === 'paid'; }), function (x) { return x.net; })], ['Still to pay', tot(L.filter(function (x) { return x.status !== 'paid'; }), function (x) { return x.net; })]];
    var body = l.slice(0, S.max).map(function (x) { var k = esc(key(x)), v = vals(x); return '<tr' + (S.pick[key(x)] ? ' class="on"' : '') + '><td class="ck"><input type="checkbox" data-chg="pqPick" data-id="' + k + '" aria-label="Select ' + esc(x.name) + '"' + (S.pick[key(x)] ? ' checked' : '') + '></td>' + v.map(function (c, i) { if (i === hide) return ''; var m = x.mm ? null : x.months[i - 4], d = m ? m.absent + m.unpaid : 0; return '<td' + (i > 3 && i < (x.mm ? 17 : 18) ? ' class="n' + (hd[i] === 'Net Salary' ? ' b' : '') + '"' : '') + (d && !m.settled ? ' data-pqt="' + esc(pl(d, 'day') + ' off|' + m2(m.basic, x.currency) + ' less ' + m2(m.cut, x.currency)) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') +
      '<td class="s1">' + chip(x.status) + '</td><td class="s2"><button type="button" class="epa-i" data-act="pqSlip" data-id="' + k + '" aria-label="Salary slip of ' + esc(x.name) + '"' + (x.status === 'nosalary' || rng() ? ' disabled' : '') + '>' + GO + '</button></td><td class="s3"><button type="button" class="epa-i" data-act="pqMenu" data-id="' + k + '" aria-label="Actions for ' + esc(x.name) + '">' + DOTS + '</button></td></tr>'; }).join('');
    return '<section class="hx-sec"><div class="hx-sec-h pf-h"><p class="hx-sec-t">' + (rng() ? 'Payroll by dates' : (mon() ? 'Monthly' : 'Quarterly') + ' Payroll') + (rng() ? ' <span class="hx-chip c-amber" title="Finance has to confirm these dates before a payment">Approval needed</span>' : '') + '</p><div class="pq-hr py-tb"><select class="hx-select" data-chg="pqCur" aria-label="Currency">' + K.opts(CUR2, S.cur, 'All currencies') + '</select>' + view() + (rng() ? '<button type="button" class="pq-dt" data-act="pqDates" aria-label="Change dates"><b>' + per() + '</b>' + CALI + '</button><div>' : '<div class="pq-q"><button type="button" data-act="pqStep" data-v="-1" aria-label="Previous ' + (mon() ? 'month' : 'quarter') + '">' + BK + '</button><b>' + per() + '</b><button type="button" data-act="pqStep" data-v="1" aria-label="Next ' + (mon() ? 'month' : 'quarter') + '"' + (last() ? ' disabled' : '') + '>' + GO + '</button>') + '</div></div></div><div class="hx-sec-b pq-b">' +
      '<div class="pf-k">' + kp.map(function (x) { return '<div><span>' + x[0] + '</span><b title="' + esc(x[1]) + '">' + esc(x[1]).replace(/([A-Z]{3}) (?=[\d-])/g, '$1&nbsp;') + '</b></div>'; }).join('') + '</div>' +
      '<div class="pq-tb py-tb"><div class="as-seg" role="tablist" aria-label="Status">' + [['', 'All', all.length]].concat(Object.keys(ST).filter(function (s) { return cnt(s) || s === S.st || s !== 'nosalary' && s !== 'mixed'; }).map(function (s) { return [s, ST[s][0], cnt(s)]; })).map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === S.st) + '" class="' + (t[0] === S.st ? 'on' : '') + '" data-act="pqSt" data-v="' + t[0] + '">' + t[1] + ' <b>' + t[2] + '</b></button>'; }).join('') + '</div><span class="pq-sp"></span><label class="py-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg><input placeholder="Search name or ID" aria-label="Search name or ID" data-inp="pqS" value="' + esc(S.s) + '"></label><select class="hx-select" data-chg="pqDept" aria-label="Department">' + K.opts(ds, S.dept, 'All departments') + '</select>' + window.HXCO.sel() + '</div>' +
      (l.length ? '<div class="pq-w"><table class="pq-t"><thead><tr><th class="ck"><input type="checkbox" data-chg="pqAll" aria-label="Select all"' + (every ? ' checked' : some ? ' class="some"' : '') + '></th>' + hd.map(function (h, i) { return i === hide ? '' : '<th>' + h + '</th>'; }).join('') + '<th class="s1">Status</th><th class="s2">Slip</th><th class="s3">Action</th></tr></thead><tbody>' + body + '</tbody></table>' + (l.length > S.max ? '<div class="pq-m"><button type="button" class="hx-btn" data-act="pqMore">Show more (' + (l.length - S.max) + ' left)</button></div>' : '') + '</div>' : '<div class="epa-n"><b>No employee here</b><span>' + (S.cur && !base().some(function (x) { return x.currency === S.cur; }) ? 'No employee has a salary in ' + S.cur + '. The currency is set in Edit Salary of the employee.' : S.s || S.dept || S.st || S.cur ? 'Change the search or the filters.' : 'Nobody was employed in ' + (rng() ? 'these dates.' : mon() ? 'this month.' : 'this quarter.')) + '</span></div>') + '</div></section>';
  }
  function per() { return rng() ? fmt(S.a) + ' – ' + fmt(S.b) : mon() ? FULL[S.m - 1] + ' ' + S.y : qName(S.y, S.q); }
  function view() { return '<select class="hx-select" data-chg="pqView" aria-label="View">' + [['m', 'Monthly'], ['q', 'Quarterly'], ['r', 'Custom dates']].map(function (x) { return '<option value="' + x[0] + '"' + (S.v === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; }
  C.pqView = function (t) { if (S.v === t.value) return; if (t.value === 'r') { K.render(); return dates(); } S.v = t.value;   if (S.v === 'm') S.m = Math.min(S.q * 3, S.y === T.getFullYear() ? T.getMonth() + 1 : 12); S.pick = {}; S.max = 60; K.render(); };
  /* Custom dates: chosen in a popup; Cancel keeps the view as it was */
  function dates() {
    form('Custom dates', '<div class="hx-grid2">' + field('From', inp('ra', S.a, 'date'), true) + field('To', inp('rb', S.b, 'date'), true) + '</div>', 'Apply', function (f, err) {
      if (!f.ra) err('From', 'Required'); if (!f.rb) err('To', 'Required'); else if (f.ra && f.rb < f.ra) err('To', 'Has to be after the first date'); else if (f.ra && Date.parse(f.rb) - Date.parse(f.ra) > 366 * 864e5) err('To', 'Choose at most one year');
      return function () { S.v = 'r'; S.a = f.ra; S.b = f.rb; S.pick = {}; S.max = 60; ERR = ''; K.render(); return Promise.resolve(); };
    });
  }
  A.pqDates = function () { dates(); };
  function last() { if (mon()) return S.y * 12 + S.m > T.getFullYear() * 12 + T.getMonth(); var k = Math.floor(T.getMonth() / 3) + 1; return S.y * 4 + S.q >= T.getFullYear() * 4 + k; }
  function of(l, s) { return l.filter(function (x) { return x.status === s; }); }
  /* the ticked employees, for the same floating bar as in Employees (hx-sel.js) */
  function selBar() {
    var Z = cur(); if (!open() || !Z || Z.k !== kk() || !q(K.ROOT, '.pq-t')) return null; var l = picked(); if (!l.length) return null; var y = !mon(), d = y && of(l, 'draft').length, p = y && of(l, 'pending').length, h = y && of(l, 'hold').length, a = [];
    function add(ic, t, n, v) { if (n) a.push({ ic: ic, t: t + (l.length > 1 ? ' (' + n + ')' : ''), fn: function () { act1(v, picked()); } }); }
    if (rng()) return { n: l.length, clear: A.pqClear, acts: [{ ic: 'out', t: 'Export', fn: function () { A.pqOut(); } }] };
    a.push({ ic: 'eye', t: 'View salary slip', one: true, fn: function () { slip(row(key(l[0]))); } }); add('done', 'Approve', d, 'approve'); add('pay', 'Pay', p, 'paid'); add('pause', 'Put on hold', p, 'hold'); add('play', 'Release', h, 'pending'); add('undo', 'Reopen', p + h, 'reopen');
    a.push({ ic: 'slip', t: 'Download salary slips', fn: function () { pdf(picked().map(function (x) { return row(key(x)); })); } }, { ic: 'out', t: 'Export', fn: function () { A.pqOut(); } }); return { n: l.length, clear: A.pqClear, acts: a };
  }
  function draw() { var w = q(K.ROOT, '.pq-w'), x = w ? [w.scrollLeft, w.scrollTop] : null; K.render(); w = q(K.ROOT, '.pq-w'); if (w && x) { w.scrollLeft = x[0]; w.scrollTop = x[1]; } }
  PAGES.payrollDash = function () {
    if (!open()) return dash0();
    var Z = cur(); if ((!Z || Z.k !== kk()) && !ERR) { if (rng()) loadR(); else load(); }
    var ok = Z && Z.k === kk(), A0 = ok ? rows() : [], d = of(A0, 'draft').length, p = of(A0, 'pending').length;
    var act = ok && !mon() ? (p ? '<button class="hx-btn' + (d ? '' : ' pri') + '" data-act="pqDo" data-v="paid" data-all="1">Pay</button>' : '') + (d ? '<button class="hx-btn pri" data-act="pqDo" data-v="approve" data-all="1">Approve payroll</button>' : '') : '';
    return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">Salary &amp; Payroll</p><p class="hx-title">' + esc(window.HXCO.v || 'All companies') + '</p></div><div class="hx-actions">' + act + '</div></div><div class="hx-body">' + side() +
      (ok ? list() : '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">' + (rng() ? 'Payroll by dates' : (mon() ? 'Monthly' : 'Quarterly') + ' Payroll') + '</p>' + (ERR ? '<div class="pq-hr py-tb">' + view() + '</div>' : '') + '</div><div class="hx-sec-b"><div class="epa-n" role="status">' + (ERR ? '<b>' + esc(ERR) + '</b><button type="button" class="hx-btn" data-act="pqRetry">Try again</button>' : '<span>Loading payroll…</span>') + '</div></div></section>') + '</div>';
  };
  /* days off of a month: shown while the pointer is on the amount */
  var TIP = null;
  document.addEventListener('pointerover', function (e) {
    var t = e.target.closest && e.target.closest('td[data-pqt]'); if (!t) { if (TIP) { TIP.remove(); TIP = null; } return; } if (TIP && TIP.at === t) return; if (TIP) TIP.remove();
    var v = t.dataset.pqt.split('|'), r = t.getBoundingClientRect(); TIP = document.createElement('div'); TIP.at = t; TIP.className = 'pq-tip'; TIP.setAttribute('role', 'tooltip'); TIP.innerHTML = '<b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span>'; document.body.appendChild(TIP);
    var w = TIP.offsetWidth, h = TIP.offsetHeight; TIP.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px'; TIP.style.top = (r.top - h - 6 < 8 ? r.bottom + 6 : r.top - h - 6) + 'px';
  });
  function noTip() { if (TIP) { TIP.remove(); TIP = null; } } document.addEventListener('scroll', noTip, true); window.addEventListener('hashchange', noTip); document.documentElement.addEventListener('pointerleave', noTip);
  A.pqRetry = function () { ERR = ''; K.render(); };
  A.pqStep = function (b) { if (mon()) { S.m += +b.dataset.v; if (S.m > 12) { S.m = 1; S.y++; } if (S.m < 1) { S.m = 12; S.y--; } S.q = Math.ceil(S.m / 3); } else S.q += +b.dataset.v; if (S.q > 4) { S.q = 1; S.y++; } if (S.q < 1) { S.q = 4; S.y--; } S.pick = {}; S.max = 60; ERR = ''; K.render(); };
  A.pqSt = function (b) { S.st = b.dataset.v; S.pick = {}; S.max = 60; K.render(); }; A.pqMore = function () { S.max += 100; draw(); }; A.pqClear = function () { S.pick = {}; draw(); };
  C.pqCur = function (t) { S.cur = t.value; S.pick = {}; S.max = 60; K.render(); };
  C.pqDept = function (t) { S.dept = t.value; S.pick = {}; S.max = 60; K.render(); };
  I.pqS = function (t) { S.s = t.value; S.pick = {}; S.max = 60; var at = t.selectionStart; K.render(); var n = q(K.ROOT, '[data-inp="pqS"]'); if (n) { n.focus(); n.setSelectionRange(at, at); } };
  C.pqPick = function (t) { if (t.checked) S.pick[t.dataset.id] = 1; else delete S.pick[t.dataset.id]; draw(); }; C.pqAll = function (t) { S.pick = {}; if (t.checked) shown().forEach(function (x) { S.pick[key(x)] = 1; }); draw(); };
  A.pqMenu = function (b, e) {
    e.stopPropagation(); if (rng() && open()) { var z = b.dataset.id.split('|'); return K.menu(b, [{ label: 'View employee', fn: function () { if (window.HXALL && HXALL.own) HXALL.own[z[0]] = z[1]; location.hash = '#/employees/' + z[0]; } }]); } var x = row(b.dataset.id); if (!x) return; var one = function (v) { return function () { act1(v, [x]); }; }, it = x.status === 'nosalary' ? [] : [{ label: 'View salary slip', fn: function () { slip(x); } }, { label: 'Download slip (PDF)', fn: function () { pdf([x]); } }];
    if (x.status === 'draft') it.push({ label: 'Edit deductions', fn: function () { dedForm(x.id, x.company_id, x.y, x.q); } }, { label: 'Approve', fn: one('approve'), qo: 1 });
    var ap = !(mon() && open()); if (!ap) it = it.filter(function (i) { return !i.qo; });
    if (ap && x.status === 'pending') it.push({ label: 'Mark as paid', fn: one('paid') }, { label: 'Put on hold', fn: one('hold') });
    if (ap && x.status === 'hold') it.push({ label: 'Release from hold', fn: one('pending') });
    if (ap && (x.status === 'pending' || x.status === 'hold')) it.push({ label: 'Reopen for correction', fn: one('reopen') });
    if (x.status === 'nosalary') it.push({ label: 'Add salary', fn: function () { person(x.id, x.company_id).then(function (d) { salForm(d); }, fail); } });
    if (!P || !P.el) it.push({ label: 'View employee', fn: function () { if (window.HXALL && HXALL.own) HXALL.own[x.id] = x.company_id; location.hash = '#/employees/' + x.id; } }); K.menu(b, it);
  };
  A.pqDo = function (b) { act1(b.dataset.v, b.dataset.all ? rows() : picked()); };
  function fail(e) { K.toast((e && e.message) || 'This could not be saved. Try again.', true); }
  function changed() { S.pick = {}; R = null; RR = null; if (open()) K.render(); if (P && P.el) pull(); }

  /* ---------- approve, pay, hold ---------- */
  function act1(v, l0, seen) {
    var from = { approve: ['draft'], paid: ['pending'], hold: ['pending'], pending: ['hold'], reopen: ['pending', 'hold'] }[v], l = l0.filter(function (x) { return from.indexOf(x.status) >= 0; }); if (!l.length) return;
    /* several employees: first the list, where some can be left out and which can be downloaded for the person who approves */
    if (!seen && l.length > 1 && (v === 'approve' || v === 'paid') && window.HXEXP) {
      var at = function (n) { return n.map(function (i) { return l[i]; }); }, ap = v === 'approve';
      return window.HXEXP.open([['ID', 'Employee Name', 'Company', 'Department', 'Gross Salary', 'Total Deductions', 'Net Salary']].concat(l.map(function (x) { return [x.code, x.name, x.company, x.department || '-', m2(x.gross, x.currency), m2(x.ded, x.currency), m2(x.net, x.currency)]; })), 'payroll', { title: ap ? 'Approve Payroll Preview' : 'Pay Payroll Preview', ok: ap ? 'Approve' : 'Pay', info: function (n) { return 'Net ' + tot(at(n), function (x) { return x.net; }); }, down: function (n) { window.HXSELX.csv(table(at(n)), (ap ? 'Payroll-for-approval-' : 'Payroll-to-pay-') + file(qName(l[0].y, l[0].q))); }, go: function (n) { act1(v, at(n), true); } });
    }
    var y = l[0].y, k = l[0].q, bad = v === 'approve' ? l.filter(function (x) { return x.net < 0; }) : [], G = '<div class="hx-grid2">';
    var sum = '<div class="epa-w"><div><b>' + (l.length === 1 ? esc(l[0].name) : pl(l.length, 'employee')) + '</b><span>' + qName(y, k) + '</span></div><div class="r"><span>Net salary</span><b>' + esc(tot(l, function (x) { return x.net; })) + '</b></div></div>';
    var F = { approve: ['Approve payroll', '<p class="hx-help">After approval the amounts are locked. A payroll that is not paid yet can be reopened.</p>' + field('Approved by', sel('by', users(), users0(), 'Select'), true) + (bad.length ? '<p class="hx-err">' + pl(bad.length, 'employee') + ' will be left out: the deductions are more than the salary.</p>' : ''), 'Approve'],
      paid: ['Record payment', G + field('Payment date', inp('on', now(), 'date', 'max="' + now() + '"'), true) + field('Payment method', sel('method', PAYM, 'Bank transfer', 'Select'), true) + '</div>' + field('Bank or transaction reference', inp('ref', '', 'text', 'maxlength="80"')), 'Mark as paid'],
      hold: ['Put on hold', field('Remark', K.ta('remark', ''), true), 'Hold'], pending: ['Release from hold', '<p class="hx-help">The payment goes back to Pending.</p>', 'Release'], reopen: ['Reopen for correction', '<p class="hx-help">The approval is removed, so the salary and deductions can be changed. It has to be approved again.</p>', 'Reopen'] }[v];
    var md = form(F[0], sum + F[1], F[2], function (f, err) {
      if (v === 'approve' && !f.by) return err('Approved by', 'Required'); if (v === 'hold' && !f.remark) return err('Remark', 'Write why the payment is on hold'); if (v === 'paid') { if (!f.on) err('Payment date', 'Required'); else if (f.on > now()) err('Payment date', 'Cannot be in the future'); if (!f.method) err('Payment method', 'Required'); if (f.method === 'Bank transfer' && !f.ref) err('Bank or transaction reference', 'Required for a bank transfer'); }
      return function () {
        var it = l.map(function (x) { return { personId: x.id, companyId: x.company_id }; }), b = { y: y, q: k, items: it }; if (v === 'approve') b.by = f.by; else if (v !== 'reopen') { b.status = v; if (v === 'paid') { b.method = f.method; b.paidOn = f.on; b.reference = f.ref; } if (v === 'hold') b.remark = f.remark; }
        return api().post('payroll/quarter/' + (v === 'approve' || v === 'reopen' ? v : 'status'), b).then(function (r) { K.audit('Payroll ' + qName(y, k) + ': ' + F[0].toLowerCase() + ', ' + pl(r.done, 'employee')); K.toast({ approve: 'Approved: ', paid: 'Paid: ', hold: 'On hold: ', pending: 'Released: ', reopen: 'Reopened: ' }[v] + pl(r.done, 'employee') + ((r.skipped || []).length ? '. Left out: ' + r.skipped.length : '')); changed(); });
      };
    }); return md;
  }
  /* a form in the app's own popup; check returns the call that saves, or nothing when a field is wrong */
  function form(title, body, ok, check) {
    K.modal(title, '<div class="cpx-fb">' + body + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + ok + '</button>'); var md = K.MD, busy = false; q(md, '.hx-modal').classList.add('cpx-form'); K.enhance(md);
    K.UI.mok = function () {
      if (busy) return false; K.clearErr(md); var f = {}, bad = false; qa(md, '.hx-modal [name]').forEach(function (i) { f[i.name] = i.type === 'checkbox' ? i.checked : String(i.value || '').trim(); });
      var go = check(f, function (l, t) { K.setErr(md, l, t); bad = true; }, md); if (bad || !go) { var e = qa(md, '.hx-err').find(function (x) { return x.textContent; }); if (e) e.scrollIntoView({ block: 'center' }); return false; }
      busy = true; var b = q(md, '[data-act="mok"]'); b.disabled = true; go().then(function () { if (K.MD === md) K.closeModal(); }, function (e) { busy = false; b.disabled = false; fail(e); }); return false;
    }; return md;
  }

  /* ---------- salary, advance and deductions of one employee ---------- */
  function person(id, co) { return api().get('payroll/quarter/person?personId=' + id + (co ? '&companyId=' + co : '')).then(function (d) { d.id = id; return d; }); }
  function rep(name, l, lab) { return '<div class="pq-r" data-rep="' + name + '"><div class="pq-rh"><p class="hx-sub">' + lab + '</p><button type="button" class="epa-i" data-act="pqAdd" data-v="' + name + '" aria-label="Add">' + PLUS + '</button></div><div class="pq-rl">' + l.map(function (x) { return line(name, x); }).join('') + '</div><span class="hx-err" data-err="' + name + '"></span></div>'; }
  function line(name, x) { x = x || {}; return '<div class="pq-l"><div class="hx-grid2">' + field(name === 'other' ? 'Deduction name' : 'Allowance name', '<input class="hx-input" data-n type="text" maxlength="60" value="' + esc(x.name || '') + '">', true) + field('Amount', '<input class="hx-input" data-a type="number" min="0" step="0.01" value="' + (x.amount || '') + '">', true) + '</div><button type="button" class="epa-i" data-act="pqDel" aria-label="Remove">' + BIN + '</button></div>'; }
  A.pqAdd = function (b) { var w = b.closest('.pq-r'), d = document.createElement('div'); d.innerHTML = line(b.dataset.v); var n = d.firstChild; q(w, '.pq-rl').appendChild(n); K.enhance(K.MD); q(n, '[data-n]').focus(); }; A.pqDel = function (b) { b.closest('.pq-l').remove(); };
  function readRep(md, name, err) { var bad = '', l = qa(md, '[data-rep="' + name + '"] .pq-l').map(function (r) { return { name: q(r, '[data-n]').value.trim(), amount: +q(r, '[data-a]').value || 0 }; }).filter(function (x) { return x.name || x.amount; }); l.forEach(function (x, i) { if (!x.name || !(x.amount > 0)) bad = 'Fill in the name and an amount above 0 in every line'; else if (l.findIndex(function (y) { return K.norm(y.name) === K.norm(x.name); }) !== i) bad = 'The same name is there twice'; }); if (bad) { var e = q(md, '[data-err="' + name + '"]'); if (e) e.textContent = bad; err(name, bad); } return l; }
  function salForm(d) {
    var s = d.salary, first = now().slice(0, 8) + '01', from = s ? first : d.since > first ? d.since : d.since || first;
    form(s ? 'Edit Salary' : 'Add Salary', field('Currency', sel('currency', CUR2, s ? s.currency : 'USD'), true) + field('Monthly Basic Salary', inp('basic', s ? s.basic : '', 'number', 'min="0" step="0.01"'), true) + field('Effective From', inp('from', from, 'date'), true, s ? 'Months before this date keep the old salary.' : '') + rep('allowance', s ? s.allowances : [], 'Monthly allowances'), s ? 'Save' : 'Add', function (f, err, md) {
      if (!(+f.basic > 0)) err('Monthly Basic Salary', 'Enter an amount above 0'); if (!f.from) err('Effective From', 'Required'); else if (d.since && f.from < d.since) err('Effective From', 'Cannot be before joining (' + fmt(d.since) + ')'); var al = readRep(md, 'allowance', err);
      return function () { return api().post('payroll/quarter/salary', { companyId: d.company_id, personId: d.id, currency: f.currency, basic: +f.basic, allowances: al, from: f.from }).then(function () { if (window.HXPERFX && f.from <= now()) { var r = window.HXPERFX.rec(d.id); r.now = +f.basic; r.ccy = f.currency; if (!r.hikes.length) r.base = +f.basic; window.HXPERFX.keep(); window.HXPERFX.seen(d.id, +f.basic); } K.audit('Salary saved: ' + d.id); K.toast(f.from > now() ? 'Salary saved. It starts on ' + fmt(f.from) : 'Salary saved'); changed(); }); };
    });
  }
  function advForm(d) {
    form('Salary Advance', '<div class="hx-grid2">' + field('Advance Date', inp('on', now(), 'date', 'max="' + now() + '"'), true) + field('Amount (' + (d.salary ? d.salary.currency : 'USD') + ')', inp('amount', '', 'number', 'min="0" step="0.01"'), true) + '</div>' + field('Reason', inp('reason', '', 'text', 'maxlength="200"'), true) + field('Approved By', sel('by', users(), '', 'Select'), true) + '<p class="hx-help">It is recovered from the next quarterly salary. What does not fit is carried to the quarter after.</p>', 'Add', function (f, err) {
      if (!f.on) err('Advance Date', 'Required'); else if (f.on > now()) err('Advance Date', 'Cannot be in the future'); if (!(+f.amount > 0)) err('Amount (' + (d.salary ? d.salary.currency : 'USD') + ')', 'Enter an amount above 0'); if (!f.reason) err('Reason', 'Required'); if (!f.by) err('Approved By', 'Required');
      return function () { return api().post('payroll/quarter/advance', { companyId: d.company_id, personId: d.id, on: f.on, amount: +f.amount, reason: f.reason, by: f.by }).then(function () { K.toast('Salary advance added'); changed(); }); };
    });
  }
  function dedForm(id, co, y, k) {
    person(id, co).then(function (d) {
      var l = d.deductions.filter(function (x) { return x.y === y && x.q === k; }), g = function (t) { return l.find(function (x) { return x.kind === t; }) || {}; }, c = d.salary ? d.salary.currency : 'USD', G = '<div class="hx-grid2">', m = g('mobile'), t = g('travel');
      form('Deductions', '<div class="epa-w"><div><b>' + qName(y, k) + '</b><span>Total for the three months, in ' + c + '</span></div></div>' + G + field('Mobile Bill', inp('mobile', m.amount || '', 'number', 'min="0" step="0.01"')) + field('Mobile bill note', inp('mobileN', m.note || '', 'text', 'maxlength="200"')) + '</div>' + G + field('Travel Expenses', inp('travel', t.amount || '', 'number', 'min="0" step="0.01"')) + field('Travel note', inp('travelN', t.note || '', 'text', 'maxlength="200"')) + '</div>' + rep('other', l.filter(function (x) { return x.kind === 'other'; }).map(function (x) { return { name: x.note, amount: x.amount }; }), 'Other deductions') + '<p class="hx-help">Loan EMI, salary advances and the employee share of medical bills are added by themselves.</p>', 'Save', function (f, err, md) {
        if (+f.mobile < 0) err('Mobile Bill', 'Cannot be below 0'); if (+f.travel < 0) err('Travel Expenses', 'Cannot be below 0'); var o = readRep(md, 'other', err);
        return function () { return api().post('payroll/quarter/deductions', { companyId: d.company_id, personId: id, y: y, q: k, list: [{ kind: 'mobile', amount: +f.mobile || 0, note: f.mobileN }, { kind: 'travel', amount: +f.travel || 0, note: f.travelN }].concat(o.map(function (x) { return { kind: 'other', amount: x.amount, note: x.name }; })) }).then(function () { K.toast('Deductions saved'); changed(); }); };
      });
    }, fail);
  }

  /* ---------- salary slip ---------- */
  function mask(n) { n = String(n || ''); return n ? 'xxxx xxxx ' + n.slice(-4) : ''; }
  function data(x) {
    var o = window.HXMORE ? window.HXMORE.get(x.id) : {}, m0 = x.q * 3 - 3;
    return { co: x.company, period: FULL[m0] + ' – ' + FULL[m0 + 2] + ' ' + x.y, cur: x.currency, net: x.net, st: ST[x.status][0], name: x.name,
      who: [['Employee name', x.name], ['Employee code', x.code], ['Department', x.department || '-'], ['Designation', x.sub || '-'], ['Date of joining', x.since ? fmt(x.since) : '-'], ['Payroll period', MON[m0] + ' – ' + MON[m0 + 2] + ' ' + x.y], ['Bank name', o.bankName || 'Not added'], ['Account number', mask(o.bankAcc) || 'Not added']],
      earn: x.months.map(function (m) { var d = m.absent + m.unpaid; return ['Basic salary – ' + FULL[m.m - 1], m.net, m.settled ? 'In the final settlement' : d ? m2(m.basic, x.currency) + ' less ' + pl(d, 'day') + ' off' : m.days && m.days < 28 ? pl(m.days, 'day') + ' employed' : '']; }).concat([['Total basic salary', x.total, '', 1]], x.allowances.map(function (a) { return [a.name, a.amount, '']; })), gross: x.gross,
      ded: [['Advance recovery', x.advance], ['Mobile bill', x.mobile], ['Loan EMI', x.loan], ['Travel expenses', x.travel]].concat(x.others.length ? x.others.map(function (a) { return [a.name, a.amount]; }) : [['Other deductions', 0]]), total: x.ded, earlier: x.earlier, earlierT: x.earlier ? 'Already paid (' + x.earlierMonths.map(function (m) { return MON[m - 1]; }).join(', ') + ')' : '',
      pay: [['Payment status', ST[x.status][0] + (x.remark ? ': ' + x.remark : '')], ['Payment date', x.paidOn ? fmt(x.paidOn) : '-'], ['Payment method', x.method || '-'], ['Reference no.', x.reference || '-']], sign: x.approvedBy ? 'Digitally approved by ' + x.approvedBy + (x.approvedOn ? ' on ' + fmt(x.approvedOn) : '') : '' };
  }
  function slip(x) {
    var d = data(x), ln = function (t, v, s, b) { return '<div class="' + (b ? 'b' : '') + '"><span>' + esc(t) + (s ? '<small>' + esc(s) + '</small>' : '') + '</span><b>' + n2(v) + '</b></div>'; };
    K.modal('Salary Slip', '<div class="pq-sl"><header><img src="./company-logo.png" alt=""><div><b>' + esc(d.co) + '</b><span>Salary slip for ' + d.period + '</span></div>' + chip(x.status) + '</header><dl class="epa-kv">' + d.who.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<section><h4>Earnings <em>' + d.cur + '</em></h4>' + d.earn.map(function (r) { return ln(r[0], r[1], r[2], r[3]); }).join('') + ln('Gross salary', d.gross, '', 1) + '</section><section><h4>Deductions <em>' + d.cur + '</em></h4>' + d.ded.map(function (r) { return ln(r[0], r[1]); }).join('') + ln('Total deductions', d.total, '', 1) + (d.earlier ? ln(d.earlierT, d.earlier, 'Paid as a monthly salary before') : '') + '</section>' +
      '<p class="pq-net"><span>Net salary payable</span><b>' + m2(d.net, d.cur) + '</b></p><dl class="epa-kv">' + d.pay.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl><p class="pq-sg"><b>Authorized signatory</b><span>' + esc(d.sign || 'Not approved yet') + '</span></p></div>', '<button class="hx-btn" data-act="mclose">Close</button><button class="hx-btn pri" data-act="pqPdf" data-id="' + esc(P && P.el ? x.y + '-' + x.q + '|' + key(x) : key(x)) + '">Download PDF</button>');
    q(K.MD, '.hx-modal').classList.add('epa-m', 'pq-m2');
  }
  A.pqSlip = function (b) { var x = row(b.dataset.id); if (x) slip(x); }; A.pqPdf = function (b) { var x = row(b.dataset.id); if (x) pdf([x]); };
  A.pqOut = function () { window.HXEXP.open(table(), 'Payroll-' + file(per())); };
  function save(blob, name) { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
  function file(s) { return String(s).replace(/[^\w]+/g, '-').replace(/^-|-$/g, ''); }
  /* the ticked employees, or everybody in the list on screen */
  function table(l0) { var p = picked(), l = l0 || (p.length ? p : shown()); return [cols().concat(['Currency', 'Company', 'Status'])].concat(l.map(function (x) { return vals(x, 1).concat([x.currency, x.company, ST[x.status][0]]); })); }

  /* ---------- PDF: A4 pages with the two standard Helvetica fonts, one page for each slip ---------- */
  var LOGO = null; function logo() { return LOGO ? Promise.resolve(LOGO) : new Promise(function (ok) { var i = new Image(); i.onload = function () { try { var c = document.createElement('canvas'), k = Math.min(1, 200 / Math.max(i.naturalWidth, i.naturalHeight)); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); LOGO = { w: c.width, h: c.height, d: atob(c.toDataURL('image/jpeg', .9).split(',')[1]) }; } catch (e) { LOGO = {}; } ok(LOGO); }; i.onerror = function () { ok(LOGO = {}); }; i.src = './company-logo.png'; }); }
  var CX = document.createElement('canvas').getContext('2d'); function wid(t, s, b) { CX.font = (b ? 'bold ' : '') + '100px Helvetica, Arial, "Liberation Sans", sans-serif'; return CX.measureText(t).width * s / 100; }
  function win(t) { return String(t).replace(/[\u2013\u2014]/g, '\x96').replace(/[\u2018\u2019]/g, "'").replace(/[^\x20-\x7e\x96\xa0-\xff]/g, '?').replace(/([\\()])/g, '\\$1'); }
  function page(x, lg) {
    var d = data(x), o = [], W = 595, L = 40, Rr = W - 40, y = 842, ink = '.24 .24 .24', nav = '.145 .208 .333', mut = '.43 .43 .43';
    function t(s, px, py, z, b, c, right) { s = String(s); if (right) px -= wid(s, z, b); o.push('BT /F' + (b ? 2 : 1) + ' ' + z + ' Tf ' + (c || ink) + ' rg ' + px.toFixed(2) + ' ' + py.toFixed(2) + ' Td (' + win(s) + ') Tj ET'); }
    function cut(s, w, z, b) { s = String(s); if (wid(s, z, b) <= w) return s; while (s.length > 1 && wid(s + '...', z, b) > w) s = s.slice(0, -1); return s + '...'; }
    function box(px, py, w, h, c) { o.push(c + ' rg ' + px + ' ' + py.toFixed(2) + ' ' + w + ' ' + h + ' re f'); } function rule(py, a, b) { o.push('.91 .93 .96 RG .8 w ' + (a || L) + ' ' + py.toFixed(2) + ' m ' + (b || Rr) + ' ' + py.toFixed(2) + ' l S'); }
    if (lg.d) { var h = 44, w = h * lg.w / lg.h; o.push('q ' + w.toFixed(2) + ' 0 0 ' + h + ' ' + L + ' 762 cm /L Do Q'); }
    t(cut(d.co, 330, 16, 1), 100, 790, 16, 1, nav); t('Salary slip for ' + d.period, 100, 771, 10, 0, mut); t(d.st, Rr, 790, 11, 1, nav, 1); t('Payment status', Rr, 776, 8, 0, mut, 1); rule(750);
    y = 730; for (var i = 0; i < d.who.length; i += 2) { [0, 1].forEach(function (k) { var r = d.who[i + k], px = L + k * 262; if (!r) return; t(r[0], px, y, 8.5, 0, mut); t(cut(r[1], 165, 10, 1), px + 88, y, 10, 1); }); y -= 18; }
    y -= 8; var top = y, colW = 250;
    function col(px, title, rows, foot, extra) { var yy = top; box(px, yy - 6, colW, 20, '.957 .965 .984'); t(title, px + 8, yy, 10, 1, nav); t(d.cur, px + colW - 8, yy, 8.5, 0, mut, 1); yy -= 22; rows.forEach(function (r) { t(cut(r[0], 165, 9.5, r[3]), px + 8, yy, 9.5, r[3]); t(n2(r[1]), px + colW - 8, yy, 9.5, r[3], ink, 1); if (r[2]) { yy -= 11; t(cut(r[2], 230, 8), px + 8, yy, 8, 0, mut); } yy -= 7; rule(yy, px, px + colW); yy -= 13; }); t(foot[0], px + 8, yy, 10, 1, nav); t(n2(foot[1]), px + colW - 8, yy, 10, 1, nav, 1); yy -= 20; if (extra) { t(extra[0], px + 8, yy, 9.5); t(n2(extra[1]), px + colW - 8, yy, 9.5, 0, ink, 1); yy -= 20; } return yy; }
    y = Math.min(col(L, 'Earnings', d.earn, ['Gross salary', d.gross]), col(L + 265, 'Deductions', d.ded, ['Total deductions', d.total], d.earlier ? [d.earlierT, d.earlier] : null)) - 14;
    box(L, y - 14, Rr - L, 36, nav); t('Net salary payable', L + 14, y, 12, 1, '1 1 1'); t(m2(d.net, d.cur), Rr - 14, y - 1, 15, 1, '1 1 1', 1); y -= 42;
    d.pay.slice(1).concat([['Payment status', d.pay[0][1]]]).forEach(function (r, i) { var px = L + (i % 2) * 262, py = y - Math.floor(i / 2) * 18; t(r[0], px, py, 8.5, 0, mut); t(cut(r[1], 165, 10, 1), px + 88, py, 10, 1); });
    y = Math.min(y - 70, 110); rule(y + 14, Rr - 230, Rr); t('Authorized signatory', Rr, y, 10, 1, ink, 1); t(cut(d.sign || 'Not approved yet', 330, 8.5), Rr, y - 13, 8.5, 0, mut, 1); t('Printed on ' + fmt(now()), L, 40, 8, 0, mut); return o.join('\n');
  }
  function build(l, lg) {
    var ob = [], add = function (s) { ob.push(s); return ob.length; }, st = function (dict, s) { return '<< ' + dict + ' /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream'; }; add(''); add('');
    var f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'), f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'), im = lg.d ? add(st('/Type /XObject /Subtype /Image /Width ' + lg.w + ' /Height ' + lg.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode', lg.d)) : 0;
    var kids = l.map(function (x) { var c = add(st('', page(x, lg))); return add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ' + f1 + ' 0 R /F2 ' + f2 + ' 0 R >>' + (im ? ' /XObject << /L ' + im + ' 0 R >>' : '') + ' >> /Contents ' + c + ' 0 R >>'); });
    ob[0] = '<< /Type /Catalog /Pages 2 0 R >>'; ob[1] = '<< /Type /Pages /Kids [' + kids.map(function (k) { return k + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    var s = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', at = []; ob.forEach(function (b, i) { at.push(s.length); s += (i + 1) + ' 0 obj\n' + b + '\nendobj\n'; }); var xr = s.length; s += 'xref\n0 ' + (ob.length + 1) + '\n0000000000 65535 f \n' + at.map(function (a) { return String(a).padStart(10, '0') + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (ob.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u;
  }
  function pdf(l0) { var l = l0.filter(function (x) { return x.status !== 'nosalary'; }); if (!l.length) return K.toast('No salary slip to download', true); logo().then(function (lg) { var one = l.length === 1; save(new Blob([build(l, lg)], { type: 'application/pdf' }), (one ? 'Salary-slip-' + file(l[0].code + '-' + l[0].name) : 'Salary-slips-' + file(window.HXCO.v || 'All-companies')) + '-' + file(qName(l[0].y, l[0].q)) + '.pdf'); K.toast(one ? 'Salary slip downloaded' : l.length + ' salary slips downloaded'); }).catch(fail); }

  /* ---------- Salary & Payroll in the employee profile ---------- */
  var P = { id: '', el: null, d: null, tab: 'his' };
  function pid() { var m = /^#\/employees\/([0-9a-f-]{36})/i.exec(location.hash); return m ? m[1] : ''; }
  function pull() { var id = P.id; person(id).then(function (d) { if (P.id !== id) return; P.d = d; P.err = ''; put(); }, function (e) { P.err = (e && e.message) || 'The salary could not be read'; put(); }); }
  function put() { if (P.el) P.el.innerHTML = panel(); }
  function tb(h, r) { return '<div class="sl-tbl epa-t"><table class="hx-table" data-sl="1"><thead><tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + r.map(function (x) { return '<tr>' + x.map(function (c) { return '<td' + (/epa-i/.test(c) ? ' class="epa-c"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function panel() {
    var d = P.d, h = function (b) { return '<div class="hx-sec-h pf-h"><p class="hx-sec-t">Salary &amp; Payroll</p><div class="pf-acts">' + (b || '') + '</div></div>'; };
    if (!d) return h() + '<div class="hx-sec-b"><div class="epa-n" role="status">' + (P.err ? '<b>' + esc(P.err) + '</b>' : '<span>Loading…</span>') + '</div></div>';
    var s = d.salary, c = s ? s.currency : 'USD', b = s ? '<button type="button" class="hx-btn" data-act="pqpAdv">Salary Advance</button><button type="button" class="hx-btn" data-act="pqpDed">Deductions</button><button type="button" class="hx-btn pri" data-act="pqpSal">Edit Salary</button>' : '<button type="button" class="hx-btn pri" data-act="pqpSal">+ Add Salary</button>';
    var Q = d.quarters.filter(function (x) { return x.status !== 'nosalary'; }).sort(function (a, z) { return z.y * 4 + z.q - a.y * 4 - a.q; }), al = s ? s.allowances.reduce(function (n, x) { return n + (+x.amount || 0); }, 0) : 0, bal = d.advances.reduce(function (n, x) { return n + x.amount - x.recovered; }, 0), cur = Q[0], next = d.plan.find(function (x) { return x.from > now(); });
    if (!s && !Q.length) return h(b) + '<div class="hx-sec-b"><div class="epa-n"><b>No salary is set</b><span>' + (d.company_id ? 'Add the salary, so this employee is part of the quarterly payroll.' : 'This employee is not in a company you can open.') + '</span></div></div>';
    var tabs = [['his', 'Payroll history', Q.length], ['adv', 'Salary advances', d.advances.length], ['chg', 'Salary changes', d.plan.length]], t = P.tab, body;
    if (t === 'his') body = Q.length ? tb(['Quarter', 'Gross Salary', 'Total Deductions', 'Net Salary', 'Payment Date', 'Status', 'Slip', 'Action'], Q.map(function (x) { var k = esc(x.y + '-' + x.q + '|' + key(x)); return ['<b>' + qName(x.y, x.q) + '</b>', m2(x.gross, x.currency), m2(x.ded, x.currency), '<b>' + m2(x.net, x.currency) + '</b>', x.paidOn ? fmt(x.paidOn) : '-', chip(x.status), '<button type="button" class="epa-i" data-act="pqSlip" data-id="' + k + '" aria-label="Salary slip ' + qName(x.y, x.q) + '">' + GO + '</button>', '<button type="button" class="epa-i" data-act="pqMenu" data-id="' + k + '" aria-label="Actions">' + DOTS + '</button>']; })) : '<div class="epa-n"><b>No payroll yet</b><span>The first quarter shows here.</span></div>';
    else if (t === 'adv') body = d.advances.length ? tb(['Date', 'Amount', 'Recovered', 'Balance', 'Reason', 'Approved By', 'Action'], d.advances.map(function (x) { return [fmt(x.on), m2(x.amount, c), m2(x.recovered, c), '<b>' + m2(x.amount - x.recovered, c) + '</b>', esc(x.reason || '-'), esc(x.by || '-'), x.recovered ? '-' : '<button type="button" class="epa-i" data-act="pqpDel" data-id="' + x.id + '" aria-label="Delete advance">' + BIN + '</button>']; })) : '<div class="epa-n"><b>No salary advance</b><span>Use Salary Advance to record one.</span></div>';
    else body = d.plan.length ? tb(['Effective From', 'Monthly Basic', 'Allowances'], d.plan.map(function (x) { return ['<b>' + (x.from < '1991' ? 'From joining' : fmt(x.from)) + '</b>' + (x.from > now() ? ' <span class="hx-chip c-amber">Scheduled</span>' : ''), m2(x.basic, x.currency), esc((x.allowances || []).map(function (a) { return a.name + ' ' + n2(a.amount); }).join(', ') || '-')]; })) : '<div class="epa-n"><b>No change yet</b><span>The salary is the same since it was added.</span></div>';
    return h(b) + '<div class="hx-sec-b as-ep pf-b epa"><div class="pf-k">' + [['Monthly basic', s ? m2(s.basic, c) : 'Not set'], ['Monthly allowances', m2(al, c)], ['Advance to recover', m2(bal, c)], ['Net salary' + (cur ? ', ' + qName(cur.y, cur.q) : ''), cur ? m2(cur.net, cur.currency) : '-'], ['Next change', next ? m2(next.basic, next.currency) + ' from ' + fmt(next.from) : 'None']].map(function (x) { return '<div><span>' + x[0] + '</span><b title="' + esc(x[1]) + '">' + esc(x[1]) + '</b></div>'; }).join('') + '</div><div class="as-seg pf-seg" role="tablist" aria-label="Salary">' + tabs.map(function (x) { return '<button type="button" role="tab" data-act="pqpTab" data-v="' + x[0] + '" aria-selected="' + (x[0] === t) + '" class="' + (x[0] === t ? 'on' : '') + '">' + x[1] + ' <b>' + x[2] + '</b></button>'; }).join('') + '</div>' + body + '</div>';
  }
  A.pqpTab = function (b) { P.tab = b.dataset.v; put(); }; A.pqpSal = function () { if (P.d.company_id) salForm(P.d); }; A.pqpAdv = function () { advForm(P.d); };
  A.pqpDed = function () { var o = P.d.quarters.filter(function (x) { return x.status === 'draft'; }).sort(function (a, z) { return z.y * 4 + z.q - a.y * 4 - a.q; })[0]; if (!o) return K.toast('The open quarter is already approved. Reopen it from ⋮ in Payroll history first.', true); dedForm(P.id, P.d.company_id, o.y, o.q); };
  A.pqpDel = function (b) { K.confirmBox('Delete this advance?', 'It will not be recovered from the salary.', 'Delete', function () { api().post('payroll/quarter/advance/delete', { id: b.dataset.id, companyId: P.d.company_id }).then(function () { K.toast('Advance deleted'); changed(); }, fail); }, true); };
  function place(l) { var a = l; while (a.parentElement && (a.getBoundingClientRect().height < 420 || a.parentElement.getBoundingClientRect().width < 340)) a = a.parentElement; var r = a.getBoundingClientRect(), p = a.parentElement.getBoundingClientRect(), s = a.nextElementSibling && a.nextElementSibling.getBoundingClientRect(), L = s && s.width > 300 ? s.left : r.right + 16, Rr = s && s.width > 300 ? s.right : p.right; if (s && !a.nextElementSibling.hasAttribute('data-pq-u')) a.nextElementSibling.setAttribute('data-pq-u', ''); var c = 'position:fixed;left:' + L + 'px;top:' + r.top + 'px;width:' + (Rr - L) + 'px;height:' + r.height + 'px;z-index:20'; if (P.css !== c || !P.el.style.top) { P.css = c; P.el.style.cssText = c; } }
  function shut() { qa(document, '[data-pq-u]').forEach(function (x) { x.removeAttribute('data-pq-u'); }); if (P.el) P.el.remove(); P.el = null; P.id = ''; P.d = null; }
  function tick() {
    var id = pid(), r = id && qa(document, '[data-navigation-menu-item-row][data-selected="true"]').find(function (x) { return x.textContent.trim() === 'Salary & Payroll' && x.getClientRects().length; });
    if (P.el && !document.contains(P.el)) shut(); if (!r || document.querySelector('.as-epp:not(.pq-ep)')) { if (P.el) shut(); return; }
    if (P.el && P.id !== id) shut(); if (!P.el) { P.id = id; P.d = null; P.err = ''; P.css = ''; P.tab = 'his'; P.el = document.createElement('section'); P.el.className = 'hx hx-sec as-epp pq-ep'; P.el.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) A[b.dataset.act](b, e); }); document.body.appendChild(P.el); put(); pull(); } place(r.parentElement);
  }
  setInterval(function () { try { tick(); } catch (e) { console.error('[Employee salary]', e); } }, 150);

  /* the monthly list of the app is replaced; only Full & Final Settlement stays on its page */
  var NN = 0, FNF = 0, HT = document.documentElement;
  function route() {
    if (!/^#\/payroll(\?|$)/.test(location.hash)) { HT.classList.remove('pq-wait'); return; } var go = false; try { go = sessionStorage.getItem('hx-pay-go') === 'fnf'; } catch (e) {}
    var on = qa(document, 'aside [data-navigation-menu-item-row][data-selected="true"]').find(function (x) { return x.getClientRects().length; }), f = on && /Final Settlement/.test(on.textContent); if (f) { FNF = 0; HT.classList.remove('pq-wait'); if (window.HXDROP && ++NN % 4 === 0) window.HXDROP(['Income Tax', 'NSS Ded', 'NSS Deduction', 'Union Dues Ded', 'Union Due Deduction', 'Union Dues', 'Taxable Earnings', 'Yearly Earning INR']); return; }
    HT.classList.add('pq-wait'); if (go || (FNF && Date.now() - FNF < 8000)) return; location.replace('#/payroll-dashboard/employees');
  }
  window.addEventListener('hashchange', route); setInterval(route, 120); route();
  window.addEventListener('hashchange', function () { if (open()) { if (R) { R = null; } RR = null; K.ROUTE === 'payrollDash' && K.render(); } });
  window.HXPAYQ = { sel: selBar, table: table, slip: slip, build: build, logo: logo, rows: function () { return R; } };
})();
