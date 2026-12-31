/* 1. Payroll dashboard (#/payroll-dashboard), opened from the left list of Salary & Payroll.
   2. Salary Increment & Performance (#/increments): raise many salaries, or review many employees, in one go.
   Salaries and payroll months come from the payroll data (payroll/overview). Amounts of two currencies are never added. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) { console.error('[Payroll pages] core not loaded'); return; }
  var A = K.ACTIONS, C = K.CHANGES, I = K.INPUTS, esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, PF = window.HXPERFX, PAGES = window.HXPAGES = window.HXPAGES || {};
  function q(r, s) { return r ? r.querySelector(s) : null; } function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function today() { return K.iso(K.today()); } function r2(n) { return Math.round(n * 100) / 100; }
  function cur(c) { return c || 'USD'; } function m0(n, c) { return cur(c) + ' ' + Math.round(n).toLocaleString('en-US'); } function m2(n, c) { return K.money(r2(n), cur(c)); }
  function pl(n, w) { return n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's'); } function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function chip(t, k) { return '<span class="hx-chip ' + k + '">' + esc(t) + '</span>'; }
  function uniq(l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }).sort(); }
  function co(x) { return window.HXCO.ok(x); }

  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';

  /* ---------- the data ---------- */
  var D = null, BY = {}, ERR = '', WAIT = null;
  function load(fresh) {
    if (WAIT) return WAIT; if (D && !fresh) return Promise.resolve(D); ERR = '';
    return WAIT = ready().then(function () { return window.HRMS_API.get('payroll/overview'); }).then(function (x) {
      D = x; BY = {}; x.people.forEach(function (p) { p.name = [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' '); BY[p.id] = p; }); WAIT = null; return due().then(function () { return D; });
    }, function (e) { WAIT = null; ERR = (e && e.message) || 'The data could not be read'; throw e; });
  }
  function ready() { return new Promise(function (ok) { (function t() { if (window.HRMS_API && window.HRMS_API.get) ok(); else setTimeout(t, 150); })(); }); }
  function mine() { return /^(payrollDash|increments)$/.test(K.ROUTE); }
  function see(fresh) { load(fresh).then(function () { if (mine()) K.render(); }, function () { if (mine()) K.render(); }); }
  function post(l) { return window.HRMS_API.post('payroll/salaries/bulk', { items: l.map(function (x) { return { personId: x.p.id, companyId: x.p.company_id, from: +x.p.basic, to: r2(x.to) }; }) }).then(function () { l.forEach(function (x) { x.p.basic = r2(x.to); var r = PF.rec(x.p.id); r.now = x.p.basic; r.ccy = cur(x.p.currency); PF.seen(x.p.id, x.p.basic); }); PF.keep(); }); }
  /* used by the employee profile */
  window.HXPAY = { set: function (pid, to) { return load(true).then(function () { var p = BY[pid]; if (!p || !p.basic) throw new Error('no salary is set in Payroll'); if (+p.basic === r2(to)) return; return post([{ p: p, to: to }]); }); } };
  /* increments that were entered for a later date start on that date */
  function due() {
    var l = [], h0 = [], all = PF.all(), t = today();
    Object.keys(all).forEach(function (id) { var p = BY[id]; if (!p || !p.basic) return; var to = +p.basic, h = (all[id].hikes || []).filter(function (h) { return h.wait && h.eff <= t; }); if (!h.length) return; h.forEach(function (x) { x.from = to; x.to = x.type === 'pct' ? r2(to * (1 + x.pct / 100)) : r2(to + x.amt); x.amt = r2(x.to - x.from); to = x.to; h0.push(x); }); l.push({ p: p, to: to }); });
    if (!l.length) return Promise.resolve(); return post(l).then(function () { h0.forEach(function (x) { x.wait = false; x.paid = true; }); PF.keep(); }, function (e) { console.error('[Payroll pages] scheduled increments', e); });
  }
  if (Object.keys(PF.all()).some(function (k) { return (PF.all()[k].hikes || []).some(function (h) { return h.wait && h.eff <= today(); }); })) setTimeout(function () { load().catch(function () {}); }, 4000);

  /* ---------- page parts ---------- */
  function page(kick, act, list, on, fn, body) {
    return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">' + esc(kick) + '</p><p class="hx-title">' + esc(window.HXCO.v || 'All companies') + '</p></div><div class="hx-actions">' + (act || '') + '</div></div><div class="hx-body"><aside class="hx-side"><div class="hx-side-g"><p class="hx-side-t"><svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3h8L5 8z" fill="currentColor"/></svg>' + esc(list[0]) + '</p>' + list[1].map(function (t) { return '<button class="' + (t[0] === on ? 'on' : '') + '" data-act="' + fn + '" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div></aside>' + body + '</div>';
  }
  function state(t) { return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">' + t + '</p></div><div class="hx-sec-b">' + (ERR ? '<div class="hx-empty">' + esc(ERR) + '<br><button class="hx-btn" data-act="pyRetry">Try again</button></div>' : '<div class="py-wait" role="status">Loading payroll data…</div>') + '</div></section>'; }
  A.pyRetry = function () { ERR = ''; K.render(); see(true); };
  function card(cls, t, sub, html, more) { return '<section class="rd-c ' + cls + '"><header><div><h3>' + t + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (more || '') + '</header>' + html + '</section>'; }
  function none(t) { return '<div class="rec-none2"><p>' + t + '</p></div>'; }

  /* ================= 1. dashboard ================= */
  var S = { ym: '', cur: '' };
  function key(x) { return x.y * 12 + x.m - 1; } function kName(k) { return MON[k % 12] + ' ' + Math.floor(k / 12); }
  function sum(l, f) { return l.reduce(function (a, x) { return a + (+x[f] || 0); }, 0); }
  C.pyMonth = function (t) { S.ym = t.value; K.render(); }; A.pyCur = function (b) { S.cur = b.dataset.v; K.render(); };
  A.pyNav = function (b) { var v = b.dataset.v; if (v === 'dash') return; if (v === 'fnf') try { sessionStorage.setItem('hx-pay-go', 'fnf'); } catch (e) {} location.hash = '#/payroll'; };
  A.pyInc = function (b) { location.hash = '#/increments' + (b.dataset.v ? '/' + b.dataset.v : ''); };
  PAGES.payrollDash = function () {
    var nav = ['All Employees', [['dash', 'Dashboard'], ['list', 'Employees'], ['fnf', 'Full & Final Settlement']]], act = '<button class="hx-btn pri" data-act="pyNav" data-v="list">Run payroll</button>';
    if (!D) { if (!ERR) see(); return page('Salary & Payroll', act, nav, 'dash', 'pyNav', state('Payroll dashboard')); }
    if (S.fresh !== location.hash + D.at) { S.fresh = location.hash + (D.at = Date.now()); }
    K.AFTER.push(place); return page('Salary & Payroll', act, nav, 'dash', 'pyNav', dash());
  };
  /* the three cards and what is in them go down to the end of the page, so on this page the dock waits below the edge */
  function place() {
    dock(); var hb = K.ROOT && K.ROOT.querySelector('.py-row .py-hb'); if (!hb) return;
    var f = Math.max(3, Math.min(12, Math.floor((hb.clientHeight + 6) / 40))); if (f !== S.fit) { S.fit = f; setTimeout(function () { if (K.ROUTE === 'payrollDash') K.render(); }, 0); }
  }
  var DK = { on: false, t: 0, tab: null }, HT = document.documentElement;
  function nav0() { return document.querySelector('[aria-label="Primary navigation"]'); }
  function show(v, ms) { clearTimeout(DK.t); DK.t = setTimeout(function () { HT.classList.toggle('py-dk-up', v); if (DK.tab) DK.tab.setAttribute('aria-expanded', String(v)); }, ms || 0); }
  function dock() {
    if (DK.on) return; DK.on = true; HT.classList.add('py-dk', 'py-dk-up');
    DK.tab = document.createElement('button'); DK.tab.type = 'button'; DK.tab.className = 'py-dk-t'; DK.tab.setAttribute('aria-label', 'Show menu'); DK.tab.title = 'Show menu'; DK.tab.innerHTML = '<i></i>'; DK.tab.addEventListener('click', function () { show(true); }); document.body.appendChild(DK.tab);
    var n = nav0(); if (!(n && n.matches(':hover'))) show(false, 1200);
  }
  function undock() { if (!DK.on || /^#\/payroll-dashboard/.test(location.hash)) return; DK.on = false; clearTimeout(DK.t); HT.classList.remove('py-dk', 'py-dk-up'); if (DK.tab) DK.tab.remove(); DK.tab = null; }
  window.addEventListener('hashchange', undock);
  document.addEventListener('pointermove', function (e) {
    if (!DK.on || e.pointerType === 'touch') return; var up = HT.classList.contains('py-dk-up');
    if (e.clientY > innerHeight - 22) { if (!up) show(true); else clearTimeout(DK.t); return; }
    if (!up) return; var n = nav0(), r = n && n.getBoundingClientRect(); if (r && e.clientY > r.top - 16 && e.clientX > r.left - 30 && e.clientX < r.right + 30) clearTimeout(DK.t); else if (!DK.go) { DK.go = 1; show(false, 350); setTimeout(function () { DK.go = 0; }, 360); }
  });
  document.addEventListener('pointerdown', function (e) { if (DK.on && e.pointerType === 'touch' && !e.target.closest('[aria-label="Primary navigation"],.py-dk-t')) show(false); });
  document.addEventListener('focusin', function (e) { if (!DK.on) return; if (e.target.closest('[aria-label="Primary navigation"]')) show(true); });
  function dash() {
    var runs = D.runs.filter(function (x) { return co(x.company); }), ppl = D.people.filter(function (p) { return co(p.company); }), curs = uniq(runs.map(function (x) { return x.currency; }).concat(ppl.filter(function (p) { return p.basic; }).map(function (p) { return cur(p.currency); }))).sort(function (a) { return a === 'USD' ? -1 : 1; });
    if (!curs.length) curs = ['USD']; var c = curs.indexOf(S.cur) >= 0 ? S.cur : curs[0], R = runs.filter(function (x) { return x.currency === c; }), P = ppl.filter(function (p) { return p.basic && cur(p.currency) === c; });
    var ms = R.map(key).filter(function (x, i, l) { return l.indexOf(x) === i; }).sort(function (a, b) { return b - a; }), cnt = {}; ms.forEach(function (k) { cnt[k] = sum(R.filter(function (x) { return key(x) === k; }), 'people'); });
    var most = Math.max.apply(0, ms.map(function (k) { return cnt[k]; }).concat(0)), k = ms.indexOf(+S.ym) >= 0 ? +S.ym : ms.find(function (x) { return cnt[x] >= most / 2; });
    var top = '<div class="hx-sec-h"><p class="hx-sec-t">Payroll dashboard</p><div class="py-f">' + (curs.length > 1 ? '<div class="as-seg" role="tablist" aria-label="Currency">' + curs.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === c) + '" class="' + (x === c ? 'on' : '') + '" data-act="pyCur" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>' : '') + (ms.length ? '<select class="hx-select" data-chg="pyMonth" aria-label="Month">' + K.opts(ms.map(function (x) { return [x, kName(x)]; }), k) + '</select>' : '') + window.HXCO.sel() + '</div></div>';
    if (k == null) return '<section class="hx-sec">' + top + '<div class="hx-sec-b">' + none('Payroll has not been run in ' + c + ' yet. The numbers show here after the first run.') + '</div></section>';
    var M = R.filter(function (x) { return key(x) === k; }), g = sum(M, 'gross'), n = sum(M, 'net'), dd = g - n, ran = sum(M, 'people'), st = function (s) { return M.filter(function (x) { return x.status === s; }); };
    var paid = sum(st('paid'), 'people'), noSal = ppl.filter(function (p) { return !p.basic; }).length, not = sum((D.due || []).filter(function (x) { return co(x.company) && x.currency === c && key(x) === k; }), 'people');
    var IC = { net: '<path d="M4 7h16v11H4zM4 11h16M8 15h3"/>', gross: '<path d="M12 4v16M16 8c0-1.700-1.800-2.500-4-2.500S8 6.500 8 8.500s2 2.700 4 3.200 4 1.200 4 3.300-1.800 3-4 3-4-.9-4-2.600"/>', ded: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12h8"/>', ppl: '<path d="M15 19c0-2.800-2.700-5-6-5s-6 2.200-6 5M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM15 13.500l2 2 4-4"/>', avg: '<path d="M4 19h16M7 15v-4M12 15V7M17 15v-6"/>' };
    var kp = [['net', 'Net pay', m0(n, c)], ['gross', 'Gross pay', m0(g, c)], ['ded', 'Deductions', m0(dd, c)], ['ppl', 'Employees paid', paid + ' <em>of ' + ran + '</em>'], ['avg', 'Average net pay', m0(ran ? n / ran : 0, c)]];
    /* the last six months, with the chosen one among them; a month without a run stays empty */
    var end = Math.min(ms[0], k + 5), six = [5, 4, 3, 2, 1, 0].map(function (b) { var l = R.filter(function (x) { return key(x) === end - b; }); return { k: end - b, g: sum(l, 'gross'), n: sum(l, 'net'), p: sum(l, 'people') }; }), mx = nice(Math.max.apply(0, six.map(function (x) { return x.g; })));
    var tr = '<div class="py-ch"><div class="py-ax">' + [1, .75, .5, .25, 0].map(function (f) { return '<span>' + short(mx * f) + '</span>'; }).join('') + '</div><div class="py-bars">' + six.map(function (x) { return x.p ? '<div tabindex="0" data-tp="' + kName(x.k) + '" data-ts="Net ' + m0(x.n, c) + ' · Deductions ' + m0(x.g - x.n, c) + ' · ' + pl(x.p, 'employee') + '"><p><u class="d" style="height:' + (x.g - x.n) / mx * 100 + '%"></u><u style="height:' + x.n / mx * 100 + '%"></u></p><span' + (x.k === k ? ' class="on"' : '') + '>' + kName(x.k).replace(/ \d+$/, '') + '</span></div>' : '<div class="no" tabindex="0" data-tp="' + kName(x.k) + '" data-ts="Payroll not run"><p></p><span>' + kName(x.k).replace(/ \d+$/, '') + '</span></div>'; }).join('') + '</div></div>';
    var leg = '<div class="py-lg"><span><i></i>Net pay</span><span><i class="d"></i>Deductions</span></div>';
    var sts = [['Paid', 'g', st('paid')], ['Payment pending', 'p', st('pending')], ['Unpaid', 'r', st('unpaid').concat(st('locked'))]].map(function (x) { return [x[0], x[1], sum(x[2], 'people'), sum(x[2], 'net')]; });
    if (M.some(function (x) { return ['paid', 'pending', 'unpaid', 'locked'].indexOf(x.status) < 0; })) { var o = M.filter(function (x) { return ['paid', 'pending', 'unpaid', 'locked'].indexOf(x.status) < 0; }); sts.push(['Other', 'n', sum(o, 'people'), sum(o, 'net')]); }
    if (not) sts.push(['Payroll not run', 'n', not, null]); var al = sts.reduce(function (a, x) { return a + x[2]; }, 0);
    var sh = '<div class="py-sb" aria-hidden="true">' + sts.filter(function (x) { return x[2]; }).map(function (x) { return '<i class="' + x[1] + '" style="flex:' + x[2] + '"></i>'; }).join('') + '</div><ul class="py-sl">' + sts.map(function (x) { return '<li><i class="' + x[1] + '"></i><span><b>' + x[0] + '</b>' + pl(x[2], 'employee') + '</span><em>' + (x[3] == null ? '-' : m0(x[3], c)) + '</em></li>'; }).join('') + '</ul>';
    var dm = {}; M.forEach(function (x) { var d = dm[x.department] = dm[x.department] || [0, 0]; d[0] += x.gross; d[1] += x.people; }); var dl = Object.keys(dm).map(function (d) { return [d, dm[d][0], dm[d][1]]; }).sort(function (a, b) { return b[1] - a[1]; });
    /* the page never scrolls: the list shows as many lines as fit, the rest is one line */
    var fit = S.fit || Math.max(3, Math.min(9, Math.floor((window.innerHeight - 470) / 42)));
    function cut(l, w) { if (l.length <= fit) return l; var o = l.slice(fit - 1); return l.slice(0, fit - 1).concat([[pl(o.length, 'other ' + w), o.reduce(function (a, x) { return a + x[1]; }, 0), '', 1]]); }
    var dx = [['Income tax', sum(M, 'tax')], ['NASSCORP', sum(M, 'nss')], ['Union dues', sum(M, 'dues')], ['Absence and short hours', sum(M, 'absence')], ['Loans', sum(M, 'loans')], ['Salary advance', sum(M, 'advance')], ['Medical and other', sum(M, 'other')]].filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
    var two = S.side === 'ded', brk = two ? (dx.length ? bars(cut(dx, 'type'), c, dd) : none('No deductions this month.')) : bars(cut(dl.map(function (x) { return [x[0], x[1], pl(x[2], 'employee')]; }), 'department'), c, g);
    var tabs = '<div class="as-seg py-tabs" role="tablist" aria-label="Breakdown">' + [['dep', 'Departments'], ['ded', 'Deductions']].map(function (x) { var on = (x[0] === 'ded') === two; return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-act="pySide" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    return '<section class="hx-sec">' + top + '<div class="hx-sec-b rd py">' +
      '<div class="rd-k">' + kp.map(function (x) { return '<div><i><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[x[0]] + '</svg></i><span>' + x[1] + '</span><b>' + x[2] + '</b></div>'; }).join('') + '</div>' +
      '<div class="py-row">' + card('', 'Payroll by month', 'Gross pay, in ' + c, tr, leg) + card('', 'Payment status', pl(al, 'employee') + ' in ' + kName(k), sh) +
      '<section class="rd-c"><header class="py-bh">' + tabs + '<p>' + (two ? m0(dd, c) : m0(g, c)) + '</p></header>' + brk + '</section>' + '</div></div></section>';
  }
  A.pySide = function (b) { S.side = b.dataset.v; K.render(); };
  var RZ = 0; window.addEventListener('resize', function () { if (K.ROUTE !== 'payrollDash' || !K.ROOT) return; clearTimeout(RZ); RZ = setTimeout(K.render, 120); });
  function nice(n) { if (!n) return 1; var p = Math.pow(10, Math.floor(Math.log10(n))), f = n / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 4 ? 4 : f <= 6 ? 6 : f <= 8 ? 8 : 10) * p; }
  function short(n) { return n >= 1e6 ? r2(n / 1e6) + 'M' : n >= 1e3 ? r2(n / 1e3) + 'k' : String(Math.round(n)); }
  function bars(l, c, all) { if (!l.length) return ''; var mx = Math.max.apply(0, l.map(function (x) { return x[3] ? 0 : x[1]; })); return '<div class="py-hb">' + l.map(function (x) { return '<div data-tp="' + esc(x[0]) + '" data-ts="' + m0(x[1], c) + ', ' + pct(x[1], all) + '%' + (x[2] ? ' · ' + x[2] : '') + '"><p><span>' + esc(x[0]) + '</span><b>' + m0(x[1], c) + '</b></p>' + (x[3] ? '' : '<i><u style="width:' + Math.max(1, x[1] / mx * 100) + '%"></u></i>') + '</div>'; }).join('') + '</div>'; }

  /* Dashboard in the left list of Salary & Payroll */
  function side() {
    if (!/^#\/payroll(\?|$)/.test(location.hash)) return; var sec = q(document, 'aside [data-navigation-menu-section-id="all"]'), rows = qa(sec, '[data-navigation-menu-item-row]'); if (!rows.length) return;
    try { if (sessionStorage.getItem('hx-pay-go') === 'fnf') { var f = rows.find(function (x) { return /Final Settlement/.test(x.textContent); }); if (f) { sessionStorage.removeItem('hx-pay-go'); (q(f, 'span') || f).click(); } } } catch (e) {}
    if (q(sec, '[data-py-dash]')) return; var off = rows.find(function (x) { return x.dataset.selected !== 'true'; }) || rows[rows.length - 1], n = off.cloneNode(true); n.setAttribute('data-py-dash', ''); n.removeAttribute('data-navigation-menu-item-row'); n.removeAttribute('data-selected'); n.removeAttribute('id'); qa(n, '[id]').forEach(function (x) { x.removeAttribute('id'); });
    var w = document.createTreeWalker(n, 4), t, done; while ((t = w.nextNode())) if (t.nodeValue.trim()) { t.nodeValue = done ? '' : 'Dashboard'; done = 1; }
    n.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); location.hash = '#/payroll-dashboard'; }, true); rows[0].parentNode.insertBefore(n, rows[0]);
    /* Exit Clearance stands before Full & Final Settlement */
    var fr = rows.find(function (x) { return /Final Settlement/.test(x.textContent); }), ex = n.cloneNode(true); ex.setAttribute('data-py-dash', 'exit'); w = document.createTreeWalker(ex, 4); done = 0; while ((t = w.nextNode())) if (t.nodeValue.trim()) { t.nodeValue = done ? '' : 'Exit Clearance'; done = 1; }
    ex.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); location.hash = '#/payroll-dashboard/exit'; }, true); if (fr) fr.parentNode.insertBefore(ex, fr);
  }
  var T = 0; new MutationObserver(function () { clearTimeout(T); T = setTimeout(function () { try { side(); } catch (e) { console.error('[Payroll pages]', e); } }, 40); }).observe(document.body, { childList: true, subtree: true });
  /* payroll may have been run or paid since: read again when a page opens */
  window.addEventListener('hashchange', function () { if (/^#\/(payroll-dashboard|increments)/.test(location.hash) && D) see(true); });

  /* ================= 2. salary increment and performance ================= */
  var N = { q: '', dept: '', rate: '', pick: {}, max: 60 };
  function tab() { var m = /^#\/increments\/([a-z]+)/.exec(location.hash); return m ? m[1] : 'list'; }
  A.pyTab = function (b) { location.hash = '#/increments' + (b.dataset.v === 'list' ? '' : '/' + b.dataset.v); };
  function last(p) { var r = PF.all()[p.id] || {}, h = (r.hikes || []).filter(function (x) { return !x.wait; }).pop(), v = (r.reviews || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).pop(); return { h: h, v: v, w: (r.hikes || []).filter(function (x) { return x.wait; }).pop() }; }
  function rows() { var s = K.norm(N.q); return D.people.filter(function (p) { var v = last(p).v; return co(p.company) && (!N.dept || p.department === N.dept) && (!N.rate || (N.rate === '0' ? !v : v && Math.round(v.score) === +N.rate)) && (!s || K.norm(p.name + p.code + p.position + p.department).indexOf(s) >= 0); }); }
  function picked() { return D.people.filter(function (p) { return N.pick[p.id]; }); }
  I.pyQ = function (t) { N.q = t.value; N.max = 60; var at = t.selectionStart; K.render(); var n = q(K.ROOT, '[data-inp="pyQ"]'); if (n) { n.focus(); n.setSelectionRange(at, at); } };
  C.pyDept = function (t) { N.dept = t.value; N.max = 60; K.render(); }; C.pyRate = function (t) { N.rate = t.value; N.max = 60; K.render(); };
  A.pyMore = function () { N.max += 100; var y = (q(K.ROOT, '.py-tw') || {}).scrollTop; K.render(); var b = q(K.ROOT, '.py-tw'); if (b) b.scrollTop = y; };
  function star(v) { return v ? chip('★ ' + v.score.toFixed(1), PF.tone(v.score)) : '<span class="py-mu">Not reviewed</span>'; }
  function money(p) { return p.basic ? m2(+p.basic, p.currency) : '<span class="py-mu">Not set</span>'; }
  PAGES.increments = function () {
    var t = tab(), nav = ['Salary & Performance', [['list', 'Employees'], ['history', 'Increment history'], ['reviews', 'Performance reviews']]], act = '<button class="hx-btn" data-act="pyRev">+ Performance review</button><button class="hx-btn pri" data-act="pyHike">Salary increment</button>', K1 = 'Salary Increment & Performance';
    if (!D) { if (!ERR) see(); return page(K1, act, nav, t, 'pyTab', state(t === 'list' ? 'Employees' : nav[1].find(function (x) { return x[0] === t; })[1])); }
    return page(K1, act, nav, t, 'pyTab', t === 'history' ? hist() : t === 'reviews' ? revs() : list());
  };
  function sec(t, lt, tools, html) { return '<section class="hx-sec"><div class="hx-sec-h"><p class="hx-sec-t">' + t + '</p></div><div class="hx-sec-b py-b"><div class="py-tb"><p>' + lt + '</p>' + tools + '</div>' + html + '</div></section>'; }
  function tbl(h, b, more) { b = b.map(function (x) { return x.replace(/<td( class="nw")?>/g, '<td><div>').replace(/<\/td>/g, '</div></td>'); }); return '<div class="py-tw"><table class="py-t"><thead><tr>' + h.map(function (x) { return '<th><div>' + (x || 'Action') + '</div></th>'; }).join('') + '</tr></thead><tbody>' + b.join('') + '</tbody></table>' + (more || '') + '</div>'; }
  function find(ph) { return '<label class="py-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg><input placeholder="' + ph + '" aria-label="' + ph + '" data-inp="pyQ" value="' + esc(N.q) + '"></label>'; }
  function list() {
    var l = rows(), all = l.length && l.every(function (p) { return N.pick[p.id]; }), some = l.some(function (p) { return N.pick[p.id]; }), show = l.slice(0, N.max), ds = uniq(D.people.filter(function (p) { return co(p.company); }).map(function (p) { return p.department; }));
    K.AFTER.push(function () { var a = q(K.ROOT, '[data-chg="pyAll"]'); if (a) a.indeterminate = some && !all; });
    return sec('Employees', pl(l.length, 'employee'), find('Search name, ID, sub-department') + '<select class="hx-select" data-chg="pyDept" aria-label="Department">' + K.opts(ds, N.dept, 'All departments') + '</select><select class="hx-select" data-chg="pyRate" aria-label="Rating">' + K.opts([['5', '5 · Outstanding'], ['4', '4 · Exceeds'], ['3', '3 · Meets'], ['2', '2 · Needs improvement'], ['1', '1 · Poor'], ['0', 'Not reviewed']], N.rate, 'All ratings') + '</select>' + window.HXCO.sel(),
      (l.length ? tbl(['<label class="hx-check"><input type="checkbox" data-chg="pyAll" aria-label="Select all ' + l.length + '"' + (all ? ' checked' : '') + '></label>', 'ID', 'Employee', 'Basic salary', 'Last increment', 'Last review', 'Company', 'Department', 'Sub-Department', ''], show.map(function (p) {
        var x = last(p), h = x.h; return '<tr class="' + (N.pick[p.id] ? 'on' : '') + '"><td><label class="hx-check"><input type="checkbox" data-chg="pyOne" value="' + p.id + '" aria-label="Select ' + esc(p.name) + '"' + (N.pick[p.id] ? ' checked' : '') + '></label></td><td>' + esc(p.code) + '</td><td>' + esc(p.name) + '</td><td class="nw">' + money(p) + '</td><td class="nw">' + (x.w ? chip('From ' + K.fmt(x.w.eff), 'c-amber') : h ? chip((h.pct >= 0 ? '+' : '') + h.pct + '%', h.pct >= 0 ? 'c-green' : 'c-red') + '<small>' + K.fmt(h.eff) + '</small>' : '<span class="py-mu">None yet</span>') + '</td><td class="nw">' + star(x.v) + '</td><td>' + esc(p.company) + '</td><td>' + esc(p.department || '-') + '</td><td>' + esc(p.position || '-') + '</td><td><button class="hx-dots" data-act="pyMenu" data-id="' + p.id + '" aria-label="Actions for ' + esc(p.name) + '">' + DOTS + '</button></td></tr>';
      }), l.length > N.max ? '<div class="py-more"><button class="hx-btn sm" data-act="pyMore">Show more (' + (l.length - N.max) + ' left)</button></div>' : '') : '<div class="hx-empty">No employees match these filters.</div>'));
  }
  function keepY(fn) { var y = (q(K.ROOT, '.py-tw') || {}).scrollTop || 0; fn(); K.render(); var b = q(K.ROOT, '.py-tw'); if (b) b.scrollTop = y; }
  C.pyOne = function (t) { keepY(function () { if (t.checked) N.pick[t.value] = 1; else delete N.pick[t.value]; }); };
  C.pyAll = function (t) { var on = t.checked; keepY(function () { rows().forEach(function (p) { if (on) N.pick[p.id] = 1; else delete N.pick[p.id]; }); }); };
  A.pyMenu = function (b, e) { e.stopPropagation(); var p = BY[b.dataset.id], w = last(p).w; K.menu(b, [{ label: 'Salary increment', fn: function () { hikeForm([p]); } }, { label: 'Performance review', fn: function () { revForm([p]); } }, { label: 'View profile', fn: function () { location.hash = '#/employees/' + p.id; } }].concat(w ? [{ label: 'Delete scheduled increment', danger: true, fn: function () { drop(p, w); } }] : [])); };
  function drop(p, h) { K.confirmBox('Delete the scheduled increment?', p.name + ' keeps the salary of ' + m2(+p.basic, p.currency) + '.', 'Delete', function () { var r = PF.rec(p.id); r.hikes = r.hikes.filter(function (x) { return x !== h; }); PF.keep(); K.render(); K.toast('Scheduled increment deleted'); }, true); }
  /* the ticked employees, for the floating bar of hx-sel.js */
  window.HXPAY.all = function () { return [['ID', 'Employee', 'Currency', 'Basic salary', 'Last increment', 'Company', 'Department', 'Sub-Department']].concat(rows().map(function (p) { var h = last(p).h; return [p.code, p.name, p.basic ? p.currency : '', p.basic || '', h ? h.pct + '% on ' + K.fmt(h.eff) : '', p.company, p.department || '', p.position || '']; })); };
  window.HXPAY.sel = function () {
    if (!mine() || tab() !== 'list' || !D) return null; var l = picked(); if (!l.length) return null; var w = l.filter(function (p) { return last(p).w; });
    return { n: l.length, wait: w.length, clear: function () { keepY(function () { N.pick = {}; }); }, view: function () { location.hash = '#/employees/' + l[0].id; }, hike: function () { hikeForm(l); }, rev: function () { revForm(l); },
      rows: function () { return [['ID', 'Employee', 'Currency', 'Basic salary', 'Last increment', 'Company', 'Department', 'Sub-Department']].concat(l.map(function (p) { var h = last(p).h; return [p.code, p.name, p.basic ? p.currency : '', p.basic || '', h ? h.pct + '% on ' + K.fmt(h.eff) : '', p.company, p.department || '', p.position || '']; })); },
      drop: function () { if (w.length === 1) return drop(w[0], last(w[0]).w); K.confirmBox('Delete ' + w.length + ' scheduled increments?', 'These employees keep their current salary.', 'Delete', function () { w.forEach(function (p) { var r = PF.rec(p.id), h = last(p).w; r.hikes = r.hikes.filter(function (x) { return x !== h; }); }); PF.keep(); K.render(); K.toast(w.length + ' scheduled increments deleted'); }, true); } };
  };
  /* the main buttons open the form at once; employees ticked in the list are already in it */
  A.pyHike = function () { hikeForm(picked()); }; A.pyRev = function () { revForm(picked()); };

  /* ---------- both forms: 1 what, 2 one line for each employee ---------- */
  var W = null;
  function form(title, l, names, one, two, note) {
    K.modal(title, '<ol class="sl-steps">' + names.map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol><div class="py-st"><div class="hx-field sl-ppl" id="py-who"></div>' + one + '</div><div class="py-st" hidden>' + two + '</div>', '<button class="hx-btn" data-act="pyBack"></button><button class="hx-btn pri" data-act="pyNext"></button>');
    q(K.MD, '.hx-modal').classList.add('pf-m', 'py-m'); W = Object.assign({ md: K.MD, l: l, n: 0 }, note); whoDraw(); step(0);
  }
  function whoDraw() {
    var l = W.l, m = l.length > 5 ? 4 : 5, c = l.slice(0, m).map(function (p) { return { id: p.id, name: p.name }; }); if (l.length > m) c.push({ id: '', name: '+ ' + (l.length - m) + ' more', locked: true });
    q(W.md, '#py-who').innerHTML = window.SLPeople.field('Choose employees*', c, 'pyWhoAdd', 'pyWhoX') + '<span class="hx-err" data-err="who"></span>'; if (W.people) W.people();
  }
  A.pyWhoX = function (b) { W.l = W.l.filter(function (p) { return p.id !== b.dataset.id; }); whoDraw(); };
  A.pyWhoAdd = function () {
    window.SLPeople.open({ title: 'Choose employees', ph: 'Search name or ID', unit: 'Employees', picked: W.l.map(function (p) { return p.id; }), people: D.people.filter(function (p) { return (co(p.company) || W.l.indexOf(p) >= 0) && (!W.paid || p.basic); }).map(function (p) { return { id: p.id, name: p.name, sub: p.code + ' · ' + p.company, tag: p.department || '' }; }), done: function (ids) { var h = {}; ids.forEach(function (i) { h[i] = 1; }); W.l = D.people.filter(function (p) { return h[p.id]; }); whoDraw(); } });
  };
  function step(n) { W.n = n; qa(W.md, '.py-st').forEach(function (d, i) { d.hidden = i !== n; }); qa(W.md, '.sl-steps li').forEach(function (x, i) { x.className = i < n ? 'done' : i === n ? 'on' : ''; }); q(W.md, '[data-act="pyBack"]').textContent = n ? 'Back' : 'Cancel'; q(W.md, '[data-act="pyNext"]').textContent = n ? 'Save' : 'Next'; q(W.md, '.hx-modal').scrollTop = 0; }
  A.pyBack = function () { if (W.n) step(0); else K.closeModal(); };
  A.pyNext = function () { K.clearErr(W.md); if (!W.n && !W.l.length) K.setErr(W.md, 'who', 'Choose at least one employee'); W.next(); };
  function val(n) { var x = q(W.md, '[name="' + n + '"]'); return x ? String(x.value).trim() : ''; }

  var BANDS = [[5, '5 · Outstanding', 10], [4, '4 · Exceeds', 7], [3, '3 · Meets', 5], [2, '2 or less', 0]];
  function hikeForm(l0) {
    var l = l0.filter(function (p) { return p.basic; }), skip = l0.length - l.length; if (l0.length && !l.length) return K.toast('No salary is set for ' + (l0.length === 1 ? 'this employee' : 'these employees') + '. Add it in Payroll first', true);
    form('Salary increment', l, ['Increment', 'Check salaries'],
      (skip ? '<p class="py-nt">' + pl(skip, 'employee') + ' without a salary ' + (skip === 1 ? 'is' : 'are') + ' left out.</p>' : '') +
      field('Increment by', sel('pyBy', [['pct', 'Same percentage for all'], ['amt', 'Same amount for all'], ['rate', 'Performance rating']], 'pct', null, 'data-chg="pyBy"'), true) +
      '<div class="py-by" data-by="pct">' + field('Increment (%)', inp('pyPct', '', 'number', 'step="0.1"'), true) + '</div><div class="py-by" data-by="amt" hidden></div>' +
      '<div class="py-by" data-by="rate" hidden><div class="hx-grid2">' + BANDS.map(function (b) { return field(b[1] + ' (%)', inp('pyR' + b[0], b[2], 'number', 'step="0.1" min="0"'), true); }).join('') + '</div><p class="py-nt">Uses the last review of each employee. Employees without a review get no increment.</p></div>' +
      '<div class="hx-grid2">' + field('Effective from', inp('pyEff', today(), 'date'), true) + field('Reason', sel('pyWhy', ['Annual increment', 'Performance', 'Promotion', 'Market correction', 'Probation completed', 'Other'], 'Annual increment'), true) + '</div><div id="py-pm" hidden></div>' + field('Note', K.ta('pyNote', '')) + '<div class="hx-row"><span class="hx-chip c-amber">Approval needed</span></div>',
      '<div class="py-sum" id="py-sum"></div><div class="py-ls" id="py-ls"></div>', { next: hikeNext, cs: [], paid: true, people: function () { /* one amount field for each currency among the chosen employees */
        var cs = uniq(W.l.map(function (p) { return cur(p.currency); })); if (!cs.length) cs = ['USD']; if (W.pm) W.pm.show(); if (cs.join() === W.cs.join()) return; W.cs = cs; q(W.md, '[data-by="amt"]').innerHTML = cs.map(function (c) { return K.payField('Increment amount' + (cs.length > 1 ? ' in ' + c : ''), 'pyAmt' + c, '', c, true, 'step="0.01"').replace(' data-cur>', '>'); }).join(''); K.enhance(W.md);
      } });
    W.md.addEventListener('input', function (e) { if (e.target.matches('[data-to]')) sums(); });
    var me = W; if (window.HXPROMO) W.pm = window.HXPROMO.bind(q(W.md, '#py-pm'), q(W.md, '[name="pyWhy"]'), function () { return me.l.length === 1 ? me.l[0].id : ''; });
  }
  C.pyBy = function (t) { qa(W.md, '.py-by').forEach(function (d) { d.hidden = d.dataset.by !== t.value; }); K.clearErr(W.md); };
  function hikeNext() {
    if (W.n) return hikeSave(); var by = val('pyBy'), ok = true, md = W.md; function bad(l, m) { K.setErr(md, l, m); ok = false; }
    if (by === 'pct') { if (!+val('pyPct')) bad('Increment (%)', 'Enter the percentage'); else if (+val('pyPct') <= -100) bad('Increment (%)', 'Must be above -100'); }
    if (by === 'amt') { W.cs.forEach(function (c) { if (val('pyAmt' + c) === '') bad('Increment amount' + (W.cs.length > 1 ? ' in ' + c : ''), 'Enter the amount'); }); }
    if (by === 'rate') BANDS.forEach(function (b) { if (val('pyR' + b[0]) === '' || +val('pyR' + b[0]) < 0) bad(b[1] + ' (%)', 'Required'); });
    if (!val('pyEff')) bad('Effective from', 'Required'); if (!ok || !W.l.length) return;
    q(md, '#py-ls').innerHTML = W.l.map(function (p) {
      var o = +p.basic, v = last(p).v, to = by === 'pct' ? o * (1 + +val('pyPct') / 100) : by === 'amt' ? o + +val('pyAmt' + cur(p.currency)) : o * (1 + (v ? +val('pyR' + Math.min(5, Math.max(2, Math.round(v.score)))) : 0) / 100);
      return '<div data-p="' + p.id + '"><span><b>' + esc(p.name) + '</b><small>' + esc(p.code) + ' · now ' + m2(o, p.currency) + (by === 'rate' ? ' · ' + (v ? '★ ' + v.score.toFixed(1) : 'not reviewed') : '') + '</small></span><label><input data-to type="number" step="0.01" min="0" value="' + r2(to) + '" aria-label="New salary of ' + esc(p.name) + '"><i>' + cur(p.currency) + '</i></label><em></em></div>';
    }).join(''); sums(); step(1);
  }
  function sums() {
    var t = {}, n = 0; qa(W.md, '#py-ls [data-p]').forEach(function (d) { var p = BY[d.dataset.p], o = +p.basic, v = r2(+q(d, '[data-to]').value || 0), c = cur(p.currency), x = v - o, e = q(d, 'em'); t[c] = t[c] || [0, 0]; t[c][0] += o; t[c][1] += x; if (r2(x)) n++; d.classList.toggle('bad', !(v > 0)); e.textContent = !(v > 0) ? 'Enter a salary' : r2(x) ? (x > 0 ? '+' : '') + r2(x / o * 100) + '%' : 'No change'; e.className = x > 0 ? 'up' : x < 0 ? 'dn' : ''; });
    W.ch = n; q(W.md, '#py-sum').innerHTML = Object.keys(t).map(function (c) { return '<div><span>Extra cost each month</span><b>' + (t[c][1] >= 0 ? '+' : '-') + m2(Math.abs(t[c][1]), c) + '</b><em>' + m0(t[c][0], c) + ' → ' + m0(t[c][0] + t[c][1], c) + '</em></div>'; }).join('');
    var b = q(W.md, '[data-act="pyNext"]'); b.disabled = !n; if (W.n) b.textContent = 'Save';
  }
  function hikeSave() {
    var bad = q(W.md, '#py-ls .bad'); if (bad) { bad.scrollIntoView({ block: 'center' }); q(bad, 'input').focus(); return; }
    var eff = val('pyEff'), now = eff <= today(), l = qa(W.md, '#py-ls [data-p]').map(function (d) { return { p: BY[d.dataset.p], to: r2(+q(d, '[data-to]').value) }; }).filter(function (x) { return x.to !== r2(+x.p.basic); }), by = val('pyBy') === 'amt' ? 'amt' : 'pct', why = val('pyWhy'), note = val('pyNote'), btn = q(W.md, '[data-act="pyNext"]');
    var rec = l.map(function (x) { var o = +x.p.basic; return { p: x.p, h: { date: today(), eff: eff, from: o, to: x.to, pct: r2((x.to - o) / o * 100), amt: r2(x.to - o), type: by, reason: why, note: note, review: '', by: (K.M.users || [])[0] || 'HR', wait: !now, paid: now, appr: 1 } }; }), mvp = W.pm && l.length === 1 && W.pm.read(); if (mvp) rec[0].h.move = mvp.was + ' → ' + mvp.text;
    function store() { if (mvp) window.HXPROMO.save(mvp, eff); rec.forEach(function (x) { var r = PF.rec(x.p.id); if (!r.base && !r.hikes.length) r.base = x.h.from; r.hikes.push(x.h); }); PF.keep(); K.audit('Salary increment for ' + pl(l.length, 'employee') + ' from ' + eff); N.pick = {}; K.closeModal(); K.save(); K.render(); K.toast(now ? pl(l.length, 'salary').replace('salarys', 'salaries') + ' updated in Payroll' : pl(l.length, 'increment') + ' scheduled for ' + K.fmt(eff)); }
    if (!now) return store(); btn.disabled = true; btn.textContent = 'Saving…'; post(l).then(store, function (e) { btn.disabled = false; btn.textContent = 'Save'; K.toast((e && e.message) || 'The salaries were not saved', true); load(true); });
  }

  function stars(id, v) { return '<span class="py-stars" role="radiogroup">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" role="radio" aria-checked="' + (n === v) + '" aria-label="' + n + ' · ' + PF.word[n] + '" title="' + PF.word[n] + '" class="' + (n <= v ? 'on' : '') + '" data-act="pyStar" data-id="' + id + '" data-v="' + n + '">★</button>'; }).join('') + '</span>'; }
  function revForm(l) {
    var y = K.today().getFullYear();
    form('Performance review', l, ['Review', 'Ratings'], '<div class="hx-grid2">' + field('Review type', sel('pyTy', ['Annual', 'Mid-year', 'Quarterly', 'Probation', 'Special'], 'Annual'), true) + field('Reviewer', sel('pyWho', K.M.users || [], (K.M.users || [])[0], 'Select'), true) + '</div><div class="hx-grid2">' + field('Period from', inp('pyFrom', y + '-01-01', 'date'), true) + field('Period to', inp('pyTo', y + '-12-31', 'date'), true) + '</div>' + field('Next review due on', inp('pyNx', '', 'date')) + field('Recommendation', sel('pyRec', ['Salary increment', 'Promotion', 'No change', 'Performance improvement plan'], 'Salary increment'), true) + field('Remarks for all', K.ta('pyGood', '')),
'<div id="py-rl"></div>', { next: revNext, r: {} });
  }
  function rateRows() {
    var l = W.l; q(W.md, '#py-rl').innerHTML = (l.length > 1 ? '<div class="py-ls all"><div><span><b>Same rating for all</b><small>You can still change one below</small></span>' + stars('*', 0) + '</div></div>' : '') + '<div class="py-ls" id="py-ls">' + l.map(function (p) { var v = W.r[p.id] || 0; return '<div data-p="' + p.id + '"><span><b>' + esc(p.name) + '</b><small data-w>' + esc(v ? PF.word[v] : p.code + ' · ' + (p.department || '')) + '</small></span>' + stars(p.id, v) + '</div>'; }).join('') + '</div>';
  }
  A.pyStar = function (b) {
    var v = +b.dataset.v, id = b.dataset.id, hit = id === '*' ? qa(W.md, '#py-ls [data-p]') : [b.closest('[data-p]')]; function paint(s) { qa(s, '.py-stars button').forEach(function (x) { x.classList.toggle('on', +x.dataset.v <= v); x.setAttribute('aria-checked', String(+x.dataset.v === v)); }); }
    if (id === '*') paint(b.closest('.all')); else { var a = q(W.md, '.py-ls.all'); if (a) qa(a, 'button').forEach(function (x) { x.classList.remove('on'); }); }
    hit.forEach(function (d) { W.r[d.dataset.p] = v; paint(d); d.classList.remove('bad'); q(d, '[data-w]').textContent = PF.word[v]; });
  };
  function revNext() {
    if (!W.n) { var ok = true, bad = function (l, m) { K.setErr(W.md, l, m); ok = false; }; if (!val('pyWho')) bad('Reviewer', 'Required'); if (!val('pyFrom')) bad('Period from', 'Required'); if (!val('pyTo')) bad('Period to', 'Required'); else if (val('pyTo') < val('pyFrom')) bad('Period to', 'Must be after the start'); if (val('pyNx') && val('pyNx') <= today()) bad('Next review due on', 'Has to be a later date'); if (ok && W.l.length) { rateRows(); step(1); } return; }
    var miss = qa(W.md, '#py-ls [data-p]').filter(function (d) { var m = !W.r[d.dataset.p]; d.classList.toggle('bad', m); if (m) q(d, '[data-w]').textContent = 'Give a rating'; return m; }); if (miss.length) { miss[0].scrollIntoView({ block: 'center' }); return; }
    W.l.forEach(function (p) { var r = PF.rec(p.id), v = W.r[p.id]; if (!r.base && !r.hikes.length && p.basic) r.base = +p.basic; r.reviews.push({ id: 'REV-' + String(r.reviews.length + 1).padStart(3, '0'), type: val('pyTy'), reviewer: val('pyWho'), from: val('pyFrom'), to: val('pyTo'), r: PF.crit.map(function () { return v; }), score: v, good: val('pyGood'), rec: val('pyRec'), nextOn: val('pyNx'), date: today(), hike: null }); });
    PF.keep(); K.audit('Performance review for ' + pl(W.l.length, 'employee')); var n = W.l.length; K.closeModal(); K.save(); K.render(); K.toast(pl(n, 'review') + ' saved. You can now give the salary increment');
  }

  /* ---------- history ---------- */
  function flat(f) { var o = []; Object.keys(PF.all()).forEach(function (id) { var p = BY[id]; if (p && co(p.company)) (PF.all()[id][f] || []).forEach(function (x) { o.push({ p: p, x: x }); }); }); var s = K.norm(N.q); return o.filter(function (y) { return !s || K.norm(y.p.name + y.p.code).indexOf(s) >= 0; }); }
  function who(p) { return '<td>' + esc(p.code) + '</td><td>' + esc(p.name) + '</td>'; }
  function hist() {
    var l = flat('hikes').sort(function (a, b) { return a.x.eff < b.x.eff ? 1 : -1; });
    return sec('Increment history', pl(l.length, 'increment'), find('Search name or ID') + window.HXCO.sel(), l.length ? tbl(['ID', 'Employee', 'Old salary', 'New salary', 'Increment', 'Effective from', 'Status', 'Approval', 'Reason', 'Company', ''], l.slice(0, 400).map(function (y) { var h = y.x, c = y.p.currency; return '<tr>' + who(y.p) + '<td class="nw">' + m2(h.from, c) + '</td><td class="nw"><b>' + m2(h.to, c) + '</b></td><td>' + chip((h.pct >= 0 ? '+' : '') + h.pct + '%', h.pct >= 0 ? 'c-green' : 'c-red') + '</td><td class="nw">' + K.fmt(h.eff) + '</td><td>' + (h.wait ? chip('Scheduled', 'c-amber') : h.paid ? chip('In payroll', 'c-blue') : chip('Recorded', 'c-gray')) + '</td><td>' + (h.appr ? chip('Approval needed', 'c-amber') : '-') + '</td><td>' + esc(h.reason || '-') + '</td><td>' + esc(y.p.company) + '</td><td><button class="hx-dots" data-act="pyMenu" data-id="' + y.p.id + '" aria-label="Actions">' + DOTS + '</button></td></tr>'; })) : '<div class="hx-empty">No increments yet. Select employees in the list to give one.</div>');
  }
  function revs() {
    var l = flat('reviews').sort(function (a, b) { return a.x.date < b.x.date ? 1 : -1; });
    return sec('Performance reviews', pl(l.length, 'review'), find('Search name or ID') + window.HXCO.sel(), l.length ? tbl(['ID', 'Employee', 'Rating', 'Review type', 'Period', 'Reviewer', 'Recommendation', 'Reviewed on', 'Company', ''], l.slice(0, 400).map(function (y) { var v = y.x; return '<tr>' + who(y.p) + '<td class="nw">' + star(v) + '</td><td>' + esc(v.type) + '</td><td class="nw">' + K.fmt(v.from) + ' – ' + K.fmt(v.to) + '</td><td>' + esc(v.reviewer) + '</td><td>' + esc(v.rec || '-') + '</td><td class="nw">' + K.fmt(v.date) + '</td><td>' + esc(y.p.company) + '</td><td><button class="hx-dots" data-act="pyMenu" data-id="' + y.p.id + '" aria-label="Actions">' + DOTS + '</button></td></tr>'; })) : '<div class="hx-empty">No reviews yet. Select employees in the list to add one.</div>');
  }
  if (mine() && K.ROOT) setTimeout(K.render, 0);
})();
