/* Payroll dashboard (#/payroll-dashboard): the layout and the interactions of the dashboard of the blue HRMS, filled only with
   what the payroll of this app holds. Takes the place of the page drawn by hx-pay.js; the rest of that file is used as it is.
   Every amount comes from the quarterly payroll (payroll/quarter/all, "pays": one row per employee and quarter). */
(function () {
  'use strict';
  var K = window.__HXK, PAGES = window.HXPAGES; if (!K || !PAGES || !PAGES.payrollDash) { console.error('[Payroll dashboard] hx-pay.js is not loaded'); return; }
  var A = K.ACTIONS, esc = K.esc, first = PAGES.payrollDash;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var INK = ['#345995', '#7c9bd0', '#f4b03e', '#a9bfe2', '#c9a88a', '#5f7fb5', '#8fb3a5', '#9fb0cc'];
  var PER = [['1', 'This quarter'], ['2', 'Last 2 quarters'], ['4', 'Last 4 quarters'], ['y', 'This year'], ['all', 'All time']];
  var DED = [['advance', 'Advance recovery'], ['mobile', 'Mobile bill'], ['loans', 'Loan EMI'], ['travel', 'Travel expenses'], ['other', 'Other deductions']];
  var S = { top: '1', per: { months: '4' }, cur: '', months: '', split: 'salary', ins: 'ded', by: 'department' }, D = null, DUE = [], FIN = [], ERR = '', BUSY = false, TT = [];

  function mine() { return K.ROUTE === 'payrollDash'; }
  function sum(l, f) { return l.reduce(function (a, x) { return a + (typeof f === 'function' ? f(x) : +x[f] || 0); }, 0); }
  function n0(v) { return Math.round(v).toLocaleString('en-US'); }
  function m0(v) { return S.cur + ' ' + n0(v); }
  function pct(a, b, d) { return b ? (a / b * 100).toFixed(d == null ? 1 : d) + '%' : '0%'; }
  function pl(n, w) { return n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's'); }
  function short(n) { return n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'k' : String(+n.toFixed(1)); }
  function key(x) { return x.y * 4 + x.q - 1; }
  function kn(k, y) { return MON[k % 4 * 3] + '–' + MON[k % 4 * 3 + 2] + (y ? ' ' + Math.floor(k / 4) : ''); }
  function who(l) { var s = {}; l.forEach(function (x) { s[x.id + x.company_id] = 1; }); return Object.keys(s).length; }
  function ini(n) { return esc(String(n || '').split(/\s+/).map(function (w) { return w[0] || ''; }).filter(Boolean).filter(function (x, i, a) { return !i || i === a.length - 1; }).join('').toUpperCase()); }
  function ded(x) { return +x.ded || 0; }

  /* ---------- data ---------- */
  function load() {
    if (BUSY) return; BUSY = true;
    (function go() {
      if (!window.HRMS_API || !window.HRMS_API.get) return setTimeout(go, 150);
      window.HRMS_API.get('payroll/quarter/all').then(function (x) { D = x.pays || []; DUE = x.due || []; FIN = x.finals || []; ERR = ''; }, function (e) { ERR = (e && e.message) || 'The payroll data could not be read'; }).then(function () { BUSY = false; if (mine()) K.render(); });
    })();
  }
  window.addEventListener('hashchange', function () { hide(); if (/^#\/payroll-dashboard/.test(location.hash)) load(); });
  A.pdRetry = function () { ERR = ''; D = null; K.render(); load(); };

  /* ---------- period ---------- */
  function now() { var d = K.today(); return d.getFullYear() * 4 + Math.floor(d.getMonth() / 3); }
  function span(c) { var p = (c && S.per[c]) || S.top, t = now(), ks = (D || []).map(key), lo = Math.min.apply(0, ks.concat(t)); return { p: p, to: Math.max(t, Math.max.apply(0, ks.concat(t))), from: p === 'all' ? lo : p === 'y' ? t - t % 4 : t - (+p - 1) }; }
  function when(s) { return s.from === s.to ? kn(s.to, 1) : kn(s.from, Math.floor(s.from / 4) !== Math.floor(s.to / 4)) + ' to ' + kn(s.to, 1); }
  function within(l, s) { return l.filter(function (x) { var k = key(x); return k >= s.from && k <= s.to; }); }
  function perBtn(c) { var p = (c && S.per[c]) || S.top; return '<button type="button" class="pdx-pick" data-act="pdPer" data-v="' + (c || '') + '" aria-haspopup="menu" aria-label="Period">' + PER.find(function (x) { return x[0] === p; })[1] + CH + '</button>'; }
  var CH = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  A.pdPer = function (b, e) { if (e) e.stopPropagation(); hide(); var c = b.dataset.v; K.menu(b, PER.map(function (x) { return { label: x[1], fn: function () { if (c) S.per[c] = x[0]; else { S.top = x[0]; S.per = x[0] === '1' ? { months: '4' } : {}; } K.render(); } }; })); };
  A.pdCo = function (b, e) { if (e) e.stopPropagation(); hide(); K.menu(b, [''].concat(cos()).map(function (n) { return { label: n || 'All companies', fn: function () { if (K.CHANGES.hxco) K.CHANGES.hxco({ value: n }); else { window.HXCO.v = n; K.render(); } } }; })); };
  function cos() { var l = []; (D || []).forEach(function (x) { if (l.indexOf(x.company) < 0) l.push(x.company); }); if (window.HXCO.v && l.indexOf(window.HXCO.v) < 0) l.push(window.HXCO.v); return l.sort(); }
  A.pdSet = function (b) { hide(); S[b.dataset.k] = b.dataset.v; K.render(); };
  function tabs(k, l, lab) { return '<div class="pdx-tabs" role="tablist" aria-label="' + lab + '">' + l.map(function (x) { var on = S[k] === x[0]; return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-act="pdSet" data-k="' + k + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }

  /* ---------- the card beside the pointer ---------- */
  var TIP = null, AT = null;
  function tip(title, side, head, rows, more) {
    var all = sum(rows, 1); return TT.push('<p><b>' + esc(title) + '</b>' + (side ? '<small>' + esc(side) + '</small>' : '') + '</p>' + (head ? '<h4>' + head[1] + '<small>' + head[0] + '</small></h4>' : '') +
      (rows.length > 1 && all > 0 ? '<div class="b">' + rows.filter(function (r) { return r[1] > 0; }).map(function (r) { return '<i style="flex:' + r[1] / all + ';background:' + r[2] + '"></i>'; }).join('') + '</div>' : '') +
      rows.filter(function (r) { return r[1]; }).map(function (r) { return '<div><i style="background:' + r[2] + '"></i><span>' + esc(r[0]) + '</span><b>' + n0(r[1]) + '</b><em>' + pct(r[1], all, 0) + '</em></div>'; }).join('') +
      ((more || []).length ? '<hr>' + more.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + r[1] + '</b></div>'; }).join('') : '')) - 1;
  }
  function hide() { if (TIP) TIP.hidden = true; if (AT) AT.classList.remove('hov'); AT = null; }
  function showTip(el, x, y) {
    if (!TIP) { TIP = document.createElement('div'); TIP.className = 'pdx-tip'; TIP.setAttribute('role', 'status'); document.body.appendChild(TIP); }
    if (AT !== el) { hide(); AT = el; el.classList.add('hov'); TIP.innerHTML = TT[+el.dataset.pdt] || ''; } TIP.hidden = false;
    var w = TIP.offsetWidth, h = TIP.offsetHeight; TIP.style.left = Math.max(8, x + 18 + w > innerWidth - 8 ? x - 18 - w : x + 18) + 'px'; TIP.style.top = Math.max(8, Math.min(y - h / 3, innerHeight - h - 8)) + 'px';
  }
  function over(e) { var t = e.target.closest && e.target.closest('.pdx [data-pdt]'); if (t) showTip(t, e.clientX, e.clientY); else if (AT) hide(); }
  document.addEventListener('pointermove', over); document.addEventListener('pointerdown', over);
  document.addEventListener('focusin', function (e) { var t = e.target.closest && e.target.closest('.pdx [data-pdt]'); if (t && t.matches(':focus-visible')) { var r = t.getBoundingClientRect(); showTip(t, r.left + r.width / 2, r.top + r.height / 3); } else if (AT) hide(); });

  /* ---------- parts ---------- */
  function ic(d) { return '<i class="pdx-i"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg></i>'; }
  var I = { net: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M14.500 9c-.4-.8-1.300-1.200-2.500-1.200-1.400 0-2.500.7-2.500 1.900 0 2.700 5 1.500 5 4.200 0 1.300-1.100 2-2.500 2-1.300 0-2.300-.5-2.700-1.400"/>', paid: '<circle cx="10" cy="7" r="3.500"/><path d="M4 20c0-3.300 2.700-6 6-6 .9 0 1.700.2 2.500.5M14 18l2.200 2 4-4.500"/>', wait: '<path d="M20.500 10A9 9 0 1 0 12 21M12 7v5l3 2M19 15v3M19 21v.01"/>', ded: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>', bars: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-7"/>' };
  function card(c, t, icon, more, body, key0) { return '<section class="pdx-c ' + c + '" aria-label="' + t + '"><header>' + ic(I[icon]) + '<h3>' + t + '</h3><span class="pdx-r">' + (more || '') + perBtn(key0) + '</span></header>' + body + '</section>'; }
  function none(t) { return '<div class="pdx-none"><p>' + (t || 'No payroll was run in this period') + '</p></div>'; }
  /* the biggest names keep a colour of their own, the rest is one group */
  function groups(l, f, val, n) {
    var m = {}; l.forEach(function (x) { m[x[f]] = (m[x[f]] || 0) + val(x); }); var o = Object.keys(m).filter(function (k) { return m[k] > 0; }).sort(function (a, b) { return m[b] - m[a]; });
    var out = o.slice(0, o.length > n ? n - 1 : n).map(function (k, i) { return { name: k, ids: [k], v: m[k], color: INK[i] }; }); if (o.length > n) { var r = o.slice(n - 1); out.push({ name: r.length + ' others', ids: r, v: r.reduce(function (a, k) { return a + m[k]; }, 0), color: INK[7] }); } return out;
  }
  function nice(m) { if (!(m > 0)) return [0, 1]; var b = null; for (var p = .1; p <= 1e9; p *= 10) [1, 2, 2.5, 4, 5].forEach(function (k) { var s = k * p, n = Math.ceil(m / s - 1e-9); if (n >= 3 && n <= 5 && (!b || s * n < b.s * b.n)) b = { s: s, n: n }; }); return Array.apply(null, Array(b.n + 1)).map(function (_, i) { return i * b.s; }); }
  /* columns on a dashed grid; col: {name, parts:[[name,value,color]], sum, tip, none} */
  function chart(cols, avg, cls) {
    var tk = nice(Math.max.apply(0, cols.map(function (c) { return c.sum; }).concat(0))), top = tk[tk.length - 1];
    return '<div class="pdx-ch ' + (cls || '') + '"><div class="ax" aria-hidden="true">' + tk.slice().reverse().map(function (t) { return '<span>' + short(t) + '</span>'; }).join('') + '</div><div class="pl"><div class="in"' + (cols.length > 9 ? ' style="min-width:' + cols.length * 66 + 'px"' : '') + '><div class="gr" aria-hidden="true">' + tk.map(function () { return '<span></span>'; }).join('') + '</div>' +
      cols.map(function (c) { return '<div class="co" tabindex="0" role="img" aria-label="' + esc(c.name + ': ' + (c.none ? 'payroll not run' : m0(c.sum))) + '" data-pdt="' + c.tip + '"><div class="tr">' + (c.none || !c.sum ? '<u class="no"></u>' : '<div class="st" style="height:' + c.sum / top * 100 + '%"><b></b><div class="sg">' + c.parts.slice().reverse().filter(function (p) { return p[1] > 0; }).map(function (p) { return '<u style="flex:' + p[1] / c.sum + ' 1 0;background:' + p[2] + '"></u>'; }).join('') + '</div></div>') + '</div><span>' + esc(c.label || c.name) + '</span></div>'; }).join('') +
      (avg ? '<div class="av" aria-hidden="true"><i style="bottom:' + Math.min(100, avg / top * 100) + '%"><em>Average ' + short(avg) + '</em></i></div>' : '') + '</div></div></div>';
  }
  function legend(g) { return '<div class="pdx-lg">' + g.map(function (x) { return '<span title="' + esc(x.name) + '"><i style="background:' + x.color + '"></i>' + '<em>' + esc(x.name) + '</em></span>'; }).join('') + '</div>'; }

  /* ---------- cards ---------- */
  function kpis(R) {
    var P = R.filter(function (x) { return x.status === 'paid'; }), U = R.filter(function (x) { return x.status !== 'paid'; }), net = sum(R, 'net'), g = sum(R, 'gross');
    return '<div class="pdx-k">' + [['net', 'Net Payable', net, who(R), 'Share of gross salary', pct(net, g)], ['paid', 'Paid', sum(P, 'net'), who(P), 'Share of net payable', pct(sum(P, 'net'), net)], ['wait', 'Yet to Pay', sum(U, 'net'), who(U), 'Share of net payable', pct(sum(U, 'net'), net)], ['ded', 'Deductions', sum(R, 'ded'), who(R.filter(function (x) { return ded(x) > 0; })), 'Share of gross salary', pct(sum(R, 'ded'), g)]].map(function (x, i) {
      return '<div tabindex="0" class="' + (i ? '' : 'main') + '" data-pdt="' + tip(x[1], when(span()), [pl(x[3], 'employee'), m0(x[2])], [], [[x[4], x[5]]]) + '">' + ic(I[x[0]]) + '<span>' + x[1] + '</span><b>' + m0(x[2]) + '</b><small aria-label="' + pl(x[3], 'employee') + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 19c0-3 2.600-5 6-5s6 2 6 5M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c1.900.700 3 2.300 3 4.500"/></svg>' + n0(x[3]) + '</small></div>'; }).join('') + '</div>';
  }
  function months(L, many) {
    if (many && !S.months) S.months = 'company';
    var s = span('months'), R = within(L, s), f = many && S.months !== 'department' ? 'company' : 'department', G = groups(R, f, function (x) { return x.net; }, 5), cols = [], from = Math.max(s.from, s.to - 23);
    for (var k = from; k <= s.to; k++) { var l = R.filter(function (x) { return key(x) === k; }), ps = G.map(function (g) { return [g.name, sum(l.filter(function (x) { return g.ids.indexOf(x[f]) >= 0; }), 'net'), g.color]; }), n = sum(l, 'net'), pd = sum(l.filter(function (x) { return x.status === 'paid'; }), 'net'); cols.push({ name: kn(k, 1), label: kn(k), parts: ps, sum: n, none: !l.length, tip: l.length ? tip(kn(k, 1), pl(who(l), 'employee'), ['net payable', m0(n)], ps, [['Paid', m0(pd)], ['Yet to pay', m0(n - pd)], ['Deductions', m0(sum(l, ded))]]) : tip(kn(k, 1), '', null, [], [['Payroll', 'not run']]) }); }
    var run = cols.filter(function (c) { return !c.none; });
    return card('mo', 'Quarterly Payroll', 'cal', '', '<div class="pdx-sub">' + legend(G) + (many ? tabs('months', [['department', 'Department'], ['company', 'Company']], 'Compare by') : '') + '</div>' + (R.length ? chart(cols, run.length > 1 ? sum(run, 'sum') / run.length : 0) : none()), 'months');
  }
  /* the same parts as in Quarterly Payroll: the basic of each month (or of the whole period) and the allowances */
  function earn(R) { var ks = R.map(key).filter(function (k, i, a) { return a.indexOf(k) === i; }), al = ['Allowances', sum(R, 'allowance')]; return ks.length === 1 ? [0, 1, 2].map(function (i) { return [MON[ks[0] % 4 * 3 + i] + ' Basic', sum(R, function (x) { return +(x.months || [])[i] || 0; })]; }).concat([al]) : [['Basic salary', sum(R, 'basic')], al]; }
  function split(L, many) {
    var R = within(L, span('split')), t = S.split === 'company' && !many ? 'salary' : S.split; S.split = t;
    var P = t === 'salary' ? earn(R).map(function (x, i) { return { name: x[0], v: x[1], color: [INK[0], INK[1], INK[6], INK[3], INK[4], INK[2]][i] }; }).sort(function (a, b) { return (b.v > 0) - (a.v > 0); }) : t === 'ded' ? DED.map(function (d) { return [d[1], sum(R, d[0])]; }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x, i) { return { name: x[0], v: x[1], color: INK[i] }; }) : groups(R, t, function (x) { return x.net; }, 6);
    var all = sum(P, 'v'), a = 0, C = 2 * Math.PI * 42, lab = t === 'salary' ? 'Gross salary' : t === 'ded' ? 'Deductions' : 'Net payable';
    /* a small part still gets a slice that can be seen; the percentages are the real ones */
    var on = P.filter(function (p) { return p.v > 0; }), low = function (p) { return Math.max(p.v / all, .03); }, W = sum(on, low);
    var ring = on.map(function (p) { var f = low(p) / W, gap = on.length > 1 ? 1.6 : 0, o = '<circle cx="50" cy="50" r="42" fill="none" stroke="' + p.color + '" stroke-width="12" stroke-dasharray="' + Math.max(.6, f * C - gap) + ' ' + C + '" stroke-dashoffset="' + -a * C + '" data-pdt="' + tip(p.name, '', [lab.toLowerCase(), m0(p.v)], [], [['Share', pct(p.v, all)]]) + '"/>'; a += f; return o; }).join('');
    return card('sp', 'Payroll Split', 'net', '', tabs('split', [['salary', 'Salary'], ['department', 'Department'], ['ded', 'Deductions']].concat(many ? [['company', 'Company']] : []), 'Split by') + (all > 0 ? '<div class="pdx-ring"><div class="do"><svg viewBox="0 0 100 100" role="img" aria-label="' + lab + '">' + ring + '</svg><p><span>' + lab.replace(' salary', '') + '</span><b title="' + n0(all) + '">' + short(all) + '</b></p></div><ul>' + P.map(function (p) { return '<li' + (p.v > 0 ? '' : ' class="z"') + ' data-pdt="' + tip(p.name, '', [lab.toLowerCase(), m0(p.v)], [], [['Share', pct(p.v, all)]]) + '"><i style="background:' + p.color + '"></i><span>' + esc(p.name) + '</span><b>' + (!(p.v > 0) ? '0' : p.v / all < .0005 ? '&lt;0.1%' : pct(p.v, all)) + '</b></li>'; }).join('') + '</ul></div>' : none(R.length ? 'Nothing was deducted in this period' : '')), 'split');
  }
  function payout(L) {
    var R = within(L, span('payout')), g = sum(R, 'gross'), n = sum(R, 'net'), p = sum(R.filter(function (x) { return x.status === 'paid'; }), 'net'), l = [['Paid', p, INK[0]], ['Yet to pay', n - p, INK[1]], ['Deductions', sum(R, 'ded'), INK[2]]], er = sum(R, 'earlier'); if (er > 0) l.push(['Paid earlier', er, INK[3]]);
    return card('po', 'Payout', 'net', '', R.length ? '<div class="pdx-two"><div><span>Gross salary</span><b>' + n0(g) + '</b></div><div><span>Net payable</span><b>' + n0(n) + '</b></div></div><div class="pdx-bar" data-pdt="' + tip('Payout', '', ['gross salary', m0(g)], l) + '">' + l.filter(function (x) { return x[1] > 0; }).map(function (x) { return '<i style="flex:' + x[1] / g + ' 1 0;background:' + x[2] + '"></i>'; }).join('') + '</div><ul class="pdx-ls">' + l.map(function (x) { return '<li><i style="background:' + x[2] + '"></i><span>' + x[0] + '</span><b>' + n0(x[1]) + '</b><em>' + pct(x[1], g) + '</em></li>'; }).join('') + '</ul>' : none(), 'payout');
  }
  /* what belongs to payroll but is not in the amounts above: people whose payroll was not run in the latest payroll month of the
     period, and the settlements of those who left. The numbers are those of the Payroll and the Full & Final Settlement page */
  function rest(R) {
    var ok = function (x) { return window.HXCO.ok(x.company) && x.currency === S.cur; }, p = span('payout'), k = Math.max.apply(0, (R.length ? R : DUE.filter(function (x) { return ok(x) && key(x) >= p.from && key(x) <= p.to; })).map(key).concat(0)), no = sum(DUE.filter(function (x) { return ok(x) && key(x) === k; }), 'people');
    var F = FIN.filter(ok), done = F.filter(function (x) { return x.status === 'paid'; }), open = sum(F, 'people') - sum(done, 'people'), l = [];
    if (k) l.push(['list', 'No salary set in ' + kn(k), pl(no, 'employee')]);
    l.push(['fnf', 'Full &amp; Final Settlement', open + ' open, ' + sum(done, 'people') + ' paid (' + m0(sum(done, 'net')) + ')']);
    return '<div class="pdx-rs">' + l.map(function (x) { return '<button type="button" data-act="pyNav" data-v="' + x[0] + '"><span>' + x[1] + '</span><b>' + x[2] + '</b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>'; }).join('') + '</div>';
  }
  function insights(L) {
    var s = span('ins'), R = within(L, s), av = S.ins === 'avg', dep = S.by === 'department', B = [];
    if (dep) { var m = {}; R.forEach(function (x) { (m[x.department] = m[x.department] || []).push(x); }); B = Object.keys(m).map(function (d) { return [d, m[d]]; }); }
    else for (var k = Math.max(s.from, s.to - 11); k <= s.to; k++) B.push([kn(k, 1), R.filter(function (x) { return key(x) === k; }), kn(k)]);
    var T = DED.map(function (d) { return [d[0], d[1], sum(R, d[0])]; }).filter(function (d) { return d[2] > 0; }).sort(function (a, b) { return b[2] - a[2]; }), g = sum(R, 'gross'), n = sum(R, 'net');
    var val = function (l) { return av ? (l.length ? sum(l, 'net') / l.length : 0) : sum(l, ded); }; if (dep) B = B.filter(function (b) { return val(b[1]) > 0; }).sort(function (a, b) { return val(b[1]) - val(a[1]); });
    var full = B.slice();
    var cols = B.map(function (b) {
      var l = b[1], v = val(l); if (!l.length) return { name: b[0], label: b[2], sum: 0, none: true, parts: [], tip: tip(b[0], '', null, [], [['Payroll', 'not run']]) };
      var ps = av ? [['Average', v, INK[0]]] : T.map(function (d, i) { return [d[1], sum(l, d[0]), INK[i]]; }); return { name: b[0], label: b[2], parts: ps, sum: av ? v : Math.max(v, sum(ps, 1)), tip: tip(b[0], pl(who(l), 'employee'), av ? ['average net salary', m0(v)] : ['deducted', m0(v)], av ? [] : ps, av ? [['Net payable', m0(sum(l, 'net'))], ['Gross salary', m0(sum(l, 'gross'))]] : [['Share of gross salary', pct(v, sum(l, 'gross'))], ['Gross salary', m0(sum(l, 'gross'))]]) };
    });
    var hi = full.filter(function (b) { return b[1].length; }).sort(function (a, b) { return val(b[1]) - val(a[1]); }), wd = who(R.filter(function (x) { return ded(x) > 0; }));
    var side = '<div class="pdx-in"><span>' + (av ? 'Average net salary' : 'Total deductions') + '</span><b>' + m0(av ? (R.length ? n / R.length : 0) : sum(R, 'ded')) + '</b><ul>' + (av ? [['Highest', hi[0] ? esc(hi[0][0]) + ' · ' + n0(val(hi[0][1])) : '-'], ['Lowest', hi.length ? esc(hi[hi.length - 1][0]) + ' · ' + n0(val(hi[hi.length - 1][1])) : '-'], ['Average before deductions', n0(R.length ? g / R.length : 0)], ['Employees', who(R)]] : T.slice(0, 2).map(function (d) { return [d[1], n0(d[2])]; }).concat([['Employees', wd + ' of ' + who(R)], ['Share of gross salary', pct(sum(R, 'ded'), g)]])).map(function (x) { return '<li><span>' + x[0] + '</span><b>' + x[1] + '</b></li>'; }).join('') + '</ul></div>';
    return card('is', 'Payroll Insights', 'bars', tabs('ins', [['ded', 'Deductions'], ['avg', 'Average Salary']], 'Show') + tabs('by', [['department', 'Department'], ['month', 'Quarter']], 'By'), R.length ? '<div class="pdx-is">' + chart(cols, 0, 'sm') + side + '</div>' : none(), 'ins');
  }
  function due(L) {
    var R = within(L, span('due')), U = R.filter(function (x) { return x.status !== 'paid'; }), n = sum(R, 'net'), u = sum(U, 'net'), m = {}; var ST = function (t) { return U.filter(function (x) { return x.status === t; }).length; }; U.forEach(function (x) { var i = x.id + x.company_id, p = m[i] = m[i] || { x: x, v: 0, k: [] }; p.v += x.net; p.k.push(key(x)); });
    var l = Object.keys(m).map(function (i) { return m[i]; }).sort(function (a, b) { return b.v - a.v; });
    return card('du', 'Yet to Pay', 'wait', '', R.length ? '<p class="pdx-du"><b>' + m0(u) + '</b><em>' + pct(n - u, n) + ' paid</em></p><div class="pdx-pr"><i style="width:' + (n ? (n - u) / n * 100 : 0) + '%"></i></div>' + (l.length ? '<p class="pdx-sp"><span><b>' + ST('unpaid') + '</b> Not approved</span><span><b>' + ST('payment_pending') + '</b> Pending</span><span><b>' + ST('hold') + '</b> Hold</span></p><div class="pdx-pe">' + l.map(function (p) { return '<button type="button" data-act="pdEmp" data-id="' + p.x.id + '" data-co="' + p.x.company_id + '" title="Open ' + esc(p.x.name) + '"><i>' + ini(p.x.name) + '</i><span>' + esc(p.x.name) + '</span><small>' + p.k.sort().map(function (k) { return kn(k); }).join(', ') + '</small><b>' + n0(p.v) + '</b></button>'; }).join('') + '</div>' : none('Every salary is paid')) : none(), 'due');
  }
  A.pdEmp = function (b) { hide(); if (window.HXALL && window.HXALL.own) window.HXALL.own[b.dataset.id] = b.dataset.co; location.hash = '#/employees/' + b.dataset.id; };

  /* ---------- page ---------- */
  function sect(t, l) { return '<div class="hx-side-g"><p class="hx-side-t"><svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3h8L5 8z" fill="currentColor"/></svg>' + t + '</p>' + l.map(function (x) { return '<button class="' + (x[0] === 'dash' ? 'on' : '') + '" data-act="pyNav" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  PAGES.payrollDash = function () {
    try { first(); } catch (e) { console.error('[Payroll dashboard]', e); } /* keeps the menu bar of the page tucked away, as before */
    TT = []; hide(); var body, L = [], cu = [];
    if (!D) { if (!ERR) load(); body = ERR ? '<div class="pdx-none"><p>' + esc(ERR) + '</p><button class="hx-btn" data-act="pdRetry">Try again</button></div>' : '<div class="pdx-none" role="status"><p>Loading payroll data…</p></div>'; }
    else {
      var mineCo = D.filter(function (x) { return window.HXCO.ok(x.company); }); mineCo.forEach(function (x) { if (cu.indexOf(x.currency) < 0) cu.push(x.currency); }); cu.sort(function (a) { return a === 'USD' ? -1 : 1; }); if (!cu.length) cu = ['USD']; if (cu.indexOf(S.cur) < 0) S.cur = cu[0];
      L = mineCo.filter(function (x) { return x.currency === S.cur; }); var many = !window.HXCO.v && cos().length > 1;
      body = '<div class="pdx-g">' + kpis(within(L, span())) + months(L, many) + split(L, many) + payout(L) + insights(L) + due(L) + '</div>';
    }
    return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">Salary &amp; Payroll</p><p class="hx-title">' + esc(window.HXCO.v || 'All companies') + '</p></div><div class="hx-actions pdx-top">' + perBtn('') + (cu.length > 1 ? tabs('cur', cu.map(function (c) { return [c, c]; }), 'Currency') : '') + '</div></div>' +
      '<div class="hx-body"><aside class="hx-side">' + sect('All Employees', [['dash', 'Dashboard'], ['list', 'Employees'], ['exit', 'Exit Clearance'], ['fnf', 'Full &amp; Final Settlement']]) + '</aside><section class="pdx" aria-label="Payroll dashboard">' + body + '</section></div>';
  };
  if (mine()) K.render();
})();
