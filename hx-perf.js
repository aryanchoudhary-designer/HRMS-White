/* Employee Profile: "Performance & Salary" section. Performance reviews, salary increments by percentage or by amount,
   and the full history of every increment. It adds one item to the profile's left list, the same way hx-ast.js adds Assets. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) { console.error('[Performance] core not loaded'); return; }
  var esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, A = K.ACTIONS;
  var KEY = 'hx-perf-v1', ST;
  try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { ST = {}; }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function q(r, s) { return r && r.querySelector(s); } function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function txt(n) { return n ? n.textContent.trim() : ''; }
  var CUR = 'USD'; /* currency of the open employee's salary */
  function usd(n) { return n === '' || n == null || isNaN(+n) ? '-' : K.money(Math.round(+n * 100) / 100, CUR); }
  function today() { return K.iso(K.today()); }
  function fmt(d) { return d ? K.fmt(d) : '-'; }
  var CRIT = ['Job knowledge', 'Quality of work', 'Productivity', 'Attendance and punctuality', 'Teamwork', 'Communication', 'Initiative'];
  var WORD = ['', 'Poor', 'Needs improvement', 'Meets expectations', 'Exceeds expectations', 'Outstanding'];
  var PEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg>';

  /* ---------- which employee is open: the New Employee ID on the page, else the name in the heading ---------- */
  function who() {
    var id = '', name = '';
    var no = [].find.call(document.querySelectorAll('input'), function (x) { return !x.closest('.hx') && /New Employee ID/.test(txt(x.parentElement) + txt(x.parentElement && x.parentElement.parentElement)) && x.value && !/^OLD/i.test(x.value); });
    if (no) id = no.value.trim();
    var bc = [].find.call(document.querySelectorAll('p,h1,h2,span,div'), function (x) { return !x.children.length && txt(x) === 'Employee Profile' && x.getBoundingClientRect().top < 160 && x.getBoundingClientRect().height; });
    if (bc) { var n = bc.nextElementSibling || bc.parentElement.nextElementSibling; while (n && n.firstElementChild) n = n.firstElementChild; name = txt(n); }
    if (!id) { var m = /employees?\/([^/?#]+)/i.exec(location.hash + location.pathname); id = m ? decodeURIComponent(m[1]) : ''; }
    var u = /employees\/([0-9a-f-]{36})/i.exec(location.hash), pid = u ? u[1] : '';
    var key = pid || id || (name ? 'name:' + K.norm(name) : '');
    if (key) { WHO = { key: key, id: id || (WHO && WHO.key === key ? WHO.id : ''), name: name || (WHO && WHO.key === key ? WHO.name : ''), pid: pid }; } return WHO;
  }
  var WHO = null;
  function rec(w) {
    var r = ST[w.key]; if (r) return r;
    var e = (K.DB.employees || []).find(function (x) { return (w.id && x.id === w.id) || (w.name && K.norm(x.name || '') === K.norm(w.name)); }) || {};
    r = ST[w.key] = { base: +e.salary || +e.basic || '', reviews: [], hikes: [] }; return r;
  }
  /* the current salary comes from the employee's Salary & Payroll (basic salary) */
  var PAY = {};
  function paySalary(w, done) {
    if (!w || !w.pid || PAY[w.pid] === 'busy') return; var api = window.HRMS_API; if (!api || !api.get) return;
    if (PAY[w.pid] != null) return done && done(PAY[w.pid]);
    PAY[w.pid] = 'busy';
    api.get('payroll/employees/' + encodeURIComponent(w.pid) + '/summary?year=' + new Date().getFullYear()).then(function (x) {
      var v = x && (+x.basicSalary || 0); PAY[w.pid] = v || 0; if (v) { var rr = rec(w); rr.now = v; rr.ccy = x.currency || 'USD'; keep(); if (WHO && WHO.key === w.key) CUR = rr.ccy; }
      var r = rec(w); if (v && !r.hikes.length && +r.base !== v) { r.base = v; keep(); }
      if (done) done(PAY[w.pid]);
    }).catch(function () { PAY[w.pid] = 0; });
  }
  function cur(r) { if (r.now) return +r.now; return r.hikes.length ? +r.hikes[r.hikes.length - 1].to : +r.base || 0; }
  function avg(l) { var d = (l || []).filter(Boolean); return d.length ? d.reduce(function (a, b) { return a + b; }, 0) / d.length : 0; }
  function tone(s) { return s >= 4.5 ? 'c-green' : s >= 3.5 ? 'c-blue' : s >= 2.5 ? 'c-amber' : 'c-red'; }

  /* ---------- the panel ---------- */
  function table(h, rows, none) { return rows.length ? '<div class="sl-tbl"><table class="hx-table"><thead><tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' : '<p class="cpx-none">' + esc(none) + '</p>'; }
  var TAB = 'rev';
  function panel() {
    var w = who(); if (!w) return '<div class="hx-sec-h"><p class="hx-sec-t">Performance &amp; Salary</p></div><div class="hx-sec-b"><p class="cpx-none">Open an employee first.</p></div>';
    CUR = rec(w).ccy || 'USD'; var r = rec(w), now = cur(r), first = +r.base || (r.hikes[0] && +r.hikes[0].from) || 0, last = r.hikes[r.hikes.length - 1], rv = r.reviews.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var grow = first && now ? Math.round((now - first) / first * 1000) / 10 : 0, lr = rv[0];
    var kp = [['Current salary', now ? usd(now) + ' / month' : 'Not set'], ['Increments so far', r.hikes.length + (r.hikes.length === 1 ? ' time' : ' times')], ['Last increment', last ? fmt(last.date) + ' · ' + (last.pct >= 0 ? '+' : '') + last.pct + '%' : 'None yet'], ['Growth since start', first ? (grow >= 0 ? '+' : '') + grow + '%' : '-'], ['Last review', lr ? fmt(lr.date) + ' · ★ ' + lr.score.toFixed(1) : 'None yet']];
    /* both histories use the same card */
    var hikes = r.hikes.map(function (h, i) {
      var up = h.pct >= 0; return window.HXHC({ ic: up ? 'up' : 'down', date: h.eff, tone: up ? 'green' : 'red', title: usd(h.from) + ' → ' + usd(h.to), sub: (h.reason || 'Salary increment') + (h.wait ? ' · starts on ' + fmt(h.eff) : ''), chip: (h.appr ? '<span class="hx-chip c-amber">Approval needed</span> ' : '') + (h.wait ? '<span class="hx-chip c-amber">Scheduled</span> ' : '') + '<span class="hx-chip ' + (up ? 'c-green' : 'c-red') + '">' + (up ? '+' : '') + h.pct + '%</span>', edit: i === r.hikes.length - 1 ? 'data-pf="hikeEdit" data-i="' + i + '"' : '',
        facts: [['Increment', (up ? '+' : '') + usd(h.amt) + ' / month'], ['Given with', h.review ? 'Review ' + h.review : 'Direct increment'], ['Entered by', h.by || 'Sanya Patel (HR)'], ['Entered on', fmt(h.date)]].concat(h.move ? [['Position', h.move]] : [], h.appr ? [['Approval', 'Approval needed']] : []) });
    }).reverse();
    if (hikes.length && first) hikes.push(window.HXHC({ ic: 'dot', tone: 'gray', title: 'Starting salary', sub: 'Before the first increment', amt: usd(first) }));
    var revs = rv.map(function (x) {
      return window.HXHC({ ic: 'star', date: x.date, tone: x.score >= 3.5 ? 'blue' : x.score >= 2.5 ? 'amber' : 'red', title: x.type + ' review', sub: fmt(x.from) + ' – ' + fmt(x.to), chip: '<span class="hx-chip ' + tone(x.score) + '">★ ' + x.score.toFixed(1) + ' · ' + esc(WORD[Math.round(x.score)] || '') + '</span>', act: 'data-pf="revView" data-id="' + esc(x.id) + '"', open: 'View review', edit: 'data-pf="revEdit" data-id="' + esc(x.id) + '"',
        facts: [['Review ID', x.id], ['Reviewer', x.reviewer], ['Recommendation', x.rec || '-'], ['Increment', x.hike ? (x.hike.pct >= 0 ? '+' : '') + x.hike.pct + '%' : 'None'], ['Next review', x.nextOn ? fmt(x.nextOn) : 'Not set']] });
    });
    var pay = TAB === 'pay', list = pay ? hikes : revs;
    return '<div class="hx-sec-h pf-h"><p class="hx-sec-t">Performance &amp; Salary</p><div class="pf-acts"><button type="button" class="hx-btn" data-pf="hikeNew">Salary increment</button><button type="button" class="hx-btn pri" data-pf="revNew">+ Performance review</button></div></div>' +
      '<div class="hx-sec-b pf-b"><div class="pf-k">' + kp.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="as-seg pf-seg" role="tablist" aria-label="History">' + [['rev', 'Performance reviews', rv.length], ['pay', 'Salary increments', r.hikes.length]].map(function (x) { var on = (x[0] === 'pay') === pay; return '<button type="button" role="tab" data-pf="tab" data-v="' + x[0] + '" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '">' + x[1] + ' <b>' + x[2] + '</b></button>'; }).join('') + '</div>' +
      (list.length ? '<div class="pf-cl">' + list.join('') + '</div>' : '<p class="cpx-none">' + (pay ? 'No increment yet. Increments given with a review, or directly with Salary increment, show here.' : 'No review yet. Use + Performance review to add the first one.') + '</p>') + '</div>';
  }
  /* an increment changes the salary in Payroll from its date; a later date waits as Scheduled. h empty: back to the old salary */
  function pay(w, r, h, from) {
    if (!w.pid || !window.HXPAY) return; var due = !h || !h.eff || h.eff <= today(); if (h) { var was = h.paid; h.wait = !due; h.paid = due; if (!due && !was) { keep(); return; } }
    var to = due && h ? h.to : from; if (due || (h && was)) r.now = to; keep(); PAY[w.pid] = to;
    window.HXPAY.set(w.pid, to).then(function () { draw(); }, function (e) { K.toast('The salary in Payroll was not changed: ' + (e && e.message || e), true); });
  }
  window.HXPERFX = { get plan() { return PLAN0; }, all: function () { return ST; }, keep: keep, crit: CRIT, word: WORD, tone: tone, rec: function (pid) { return ST[pid] || (ST[pid] = { base: '', reviews: [], hikes: [] }); }, seen: function (pid, v) { PAY[pid] = v; } };
  function draw() { if (P.el) { P.el.innerHTML = P.kind === 'orient' ? orientPanel() : panel(); } }

  /* ---------- the salary increment part, used by both forms ---------- */
  function hikeHtml(r, h) {
    h = h || {}; var now = h.from != null ? +h.from : cur(r), mode = h.type || 'pct', G = '<div class="hx-grid2">';
    return (now ? '' : '<p class="cpx-none">No salary is set for this employee. Add it in Salary &amp; Payroll first.</p>') +
      '<div class="pf-cur"><span>Current salary</span><b data-pf-cur>' + (now ? usd(now) : '-') + '</b></div>' +
      '<div class="pf-mode" role="radiogroup" aria-label="Increment by"><label class="hx-check"><input type="radio" name="pfMode" value="pct"' + (mode === 'pct' ? ' checked' : '') + '> By percentage</label><label class="hx-check"><input type="radio" name="pfMode" value="amt"' + (mode === 'amt' ? ' checked' : '') + '> By amount</label></div>' +
      G + field('Increment (%)', inp('pfPct', h.type === 'pct' ? h.pct : '', 'number', 'step="0.1"'), mode === 'pct') + K.payField('Increment amount', 'pfAmt', h.type === 'amt' ? h.amt : '', CUR, mode === 'amt', 'step="0.01"').replace(' data-cur>', '>') + '</div>' +
      '<div class="pf-new"><span>New salary</span><b data-pf-new>' + (h.to ? usd(h.to) : '-') + '</b><em data-pf-diff></em></div>' +
      G + field('Effective from', inp('pfEff', h.eff || today(), 'date'), true) + field('Reason', sel('pfReason', ['Annual increment', 'Performance', 'Promotion', 'Market correction', 'Probation completed', 'Other'], h.reason || 'Performance', 'Select')) + '</div><div data-pf-pm hidden></div>';
  }
  function hikeCalc(box, r, from) {
    var base = from != null ? from : cur(r) || +(q(box, '[name="pfBase"]') || {}).value || 0, mode = (q(box, '[name="pfMode"]:checked') || {}).value || 'pct', p = q(box, '[name="pfPct"]'), a = q(box, '[name="pfAmt"]');
    if (!p || !a) return null;
    p.disabled = mode !== 'pct'; a.disabled = mode !== 'amt'; p.closest('.hx-field, .hx-flw').classList.toggle('pf-off', mode !== 'pct'); a.closest('.hx-field, .hx-flw').classList.toggle('pf-off', mode !== 'amt');
    var pct, amt; if (mode === 'pct') { pct = +p.value || 0; amt = Math.round(base * pct) / 100; } else { amt = +a.value || 0; pct = base ? Math.round(amt / base * 1000) / 10 : 0; }
    var to = Math.round((base + amt) * 100) / 100, c = q(box, '[data-pf-cur]'), n = q(box, '[data-pf-new]'), d = q(box, '[data-pf-diff]');
    if (c) c.textContent = base ? usd(base) : '-'; if (n) n.textContent = base && (p.value || a.value) ? usd(to) : '-'; if (d) d.textContent = base && (p.value || a.value) ? (amt >= 0 ? '+' : '') + usd(amt) + ' (' + (pct >= 0 ? '+' : '') + pct + '%)' : '';
    return { base: base, mode: mode, pct: pct, amt: amt, to: to, filled: mode === 'pct' ? p.value !== '' : a.value !== '' };
  }
  function bindHike(box, r, from) { var f = function () { hikeCalc(box, r, from); }; box.addEventListener('input', f); box.addEventListener('change', f); f(); var pm = q(box, '[data-pf-pm]'); if (pm && window.HXPROMO) box.__pm = window.HXPROMO.bind(pm, q(box, '[name="pfReason"]'), function () { return WHO && WHO.pid; }); }

  /* ---------- performance review form: 1 Review, 2 Ratings, 3 Salary ---------- */
  var RF = null, RS = ['Review', 'Ratings', 'Salary'];
  function revForm(x) {
    var w = who(); if (!w) return; if (w.pid && PAY[w.pid] == null) { paySalary(w, function () { revForm(x); }); return; } var r = rec(w), e = x || {}, G = '<div class="hx-grid2">', y = new Date().getFullYear();
    var st = [
      G + field('Review type', sel('rvType', ['Annual', 'Mid-year', 'Quarterly', 'Probation', 'Special'], e.type || 'Annual'), true) + field('Reviewer', sel('rvBy', K.M.users || [], e.reviewer || (K.M.users || [])[0], 'Select'), true) + '</div>' + G + field('Period from', inp('rvFrom', e.from || (y - 1) + '-01-01', 'date'), true) + field('Period to', inp('rvTo', e.to || (y - 1) + '-12-31', 'date'), true) + '</div>' + field('Next review due on', inp('rvNextOn', e.nextOn || '', 'date')) + field('Goals set for this period', K.ta('rvGoals', e.goals || '')),
      '<div class="pf-avg"><b>' + (e.score ? e.score.toFixed(1) : '-') + '</b><span>Overall rating<small>Rate every point from 1 to 5</small></span></div><div class="ff-r pf-r">' + CRIT.map(function (k, n) { var v = (e.r || [])[n] || 0; return '<div data-r="' + n + '"><p><b>' + esc(k) + '</b><small>' + (v ? WORD[v] : 'Not rated') + '</small></p><span role="radiogroup" aria-label="' + esc(k) + '">' + [1, 2, 3, 4, 5].map(function (s) { return '<button type="button" role="radio" aria-checked="' + (s === v) + '" data-pf="rate" data-v="' + s + '" class="' + (s <= v ? 'on' : '') + '" title="' + WORD[s] + '">' + s + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div>' + field('Strengths', K.ta('rvGood', e.good || '')) + field('Areas to improve', K.ta('rvImprove', e.improve || '')) + field('Goals for the next period', K.ta('rvNext', e.next || '')),
      field('Recommendation', sel('rvRec', ['Salary increment', 'Promotion', 'No change', 'Performance improvement plan'], e.rec || 'Salary increment'), true) + '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="rvHike"' + (e.id ? (e.hike ? ' checked' : '') : ' checked') + (e.hike && e.hikeLocked ? ' disabled' : '') + '> Give a salary increment with this review</label></div><div class="pf-hk">' + hikeHtml(r, e.hike ? (r.hikes.find(function (h) { return h.review === e.id; }) || null) : null) + '</div>'
    ];
    K.modal(x ? 'Edit performance review' : 'Performance review', '<p class="cpx-sub">' + esc(w.name || w.id) + (w.id && w.name ? ' · ' + esc(w.id) : '') + '</p><ol class="sl-steps">' + RS.map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>' + st.map(function (h, n) { return '<div class="rec-st pf-st" data-st="' + n + '">' + h + '</div>'; }).join(''), '<button class="hx-btn" data-pf="rvBack">Cancel</button><button class="hx-btn pri" data-pf="rvNext">Next</button>');
    var md = K.MD; q(md, '.hx-modal').classList.add('pf-m'); RF = { md: md, n: 0, e: e, r: (e.r || []).slice(), w: w, rec: r };
    while (RF.r.length < CRIT.length) RF.r.push(0);
    var hk = q(md, '.pf-hk'), hb = q(md, '[name="rvHike"]'), old = e.id && r.hikes.find(function (h) { return h.review === e.id; });
    bindHike(hk, r, old ? +old.from : null); function sh() { hk.hidden = !hb.checked; } hb.addEventListener('change', sh); sh();
    md.addEventListener('click', onClick); rvStep(0);
  }
  function rvStep(n) {
    RF.n = n; var md = RF.md; qa(md, '.pf-st').forEach(function (d) { d.hidden = +d.dataset.st !== n; });
    qa(md, '.sl-steps li').forEach(function (l, i) { l.className = i < n ? 'done' : i === n ? 'on' : ''; if (i === n) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    q(md, '[data-pf="rvBack"]').textContent = n ? 'Back' : 'Cancel'; q(md, '[data-pf="rvNext"]').textContent = n < 2 ? 'Next' : RF.e.id ? 'Save changes' : 'Save review';
    var m = q(md, '.hx-modal'); if (m) m.scrollTop = 0;
  }
  function rate(b) {
    var w = b.closest('[data-r]'), v = +b.dataset.v; RF.r[+w.dataset.r] = v; w.classList.remove('bad'); q(w, 'small').textContent = WORD[v];
    qa(w, 'button').forEach(function (x) { x.classList.toggle('on', +x.dataset.v <= v); x.setAttribute('aria-checked', String(+x.dataset.v === v)); });
    var a = avg(RF.r), box = q(RF.md, '.pf-avg'); q(box, 'b').textContent = a ? a.toFixed(1) : '-'; q(box, 'small').textContent = RF.r.filter(Boolean).length + ' of ' + CRIT.length + ' points rated';
  }
  function rvNext() {
    var md = RF.md, f = K.formData(q(md, '.hx-modal')), ok = true; K.clearErr(md); function bad(l, m) { K.setErr(md, l, m); ok = false; }
    if (RF.n === 0) { if (!f.rvBy) bad('Reviewer', 'Required'); if (!f.rvFrom) bad('Period from', 'Required'); if (!f.rvTo) bad('Period to', 'Required'); if (f.rvFrom && f.rvTo && f.rvTo < f.rvFrom) bad('Period to', 'Must be after the start'); if (f.rvNextOn && f.rvNextOn !== RF.e.nextOn && f.rvNextOn <= today()) bad('Next review due on', 'Has to be a later date'); }
    if (RF.n === 1) RF.r.forEach(function (v, n) { if (v) return; var w = q(md, '[data-r="' + n + '"]'); w.classList.add('bad'); q(w, 'small').textContent = 'Give a rating'; ok = false; });
    var hk = null;
    if (RF.n === 2) {
      if (!f.rvRec) bad('Recommendation', 'Required');
      if (q(md, '[name="rvHike"]').checked) { hk = hikeCalc(q(md, '.pf-hk'), RF.rec, (RF.e.id && RF.rec.hikes.find(function (h) { return h.review === RF.e.id; }) || {}).from); if (!hk.base) { K.toast('Set the salary in Salary & Payroll first', true); ok = false; } if (!hk.filled) bad(hk.mode === 'pct' ? 'Increment (%)' : 'Increment amount', 'Required'); if (!f.pfEff) bad('Effective from', 'Required'); }
    }
    if (!ok) return; if (RF.n < 2) return rvStep(RF.n + 1);
    var r = RF.rec, e = RF.e, isNew = !e.id, x = isNew ? { id: 'REV-' + String(r.reviews.length + 1).padStart(3, '0') } : e;
    Object.assign(x, { type: f.rvType, reviewer: f.rvBy, from: f.rvFrom, to: f.rvTo, goals: f.rvGoals, r: RF.r.slice(), score: avg(RF.r), good: f.rvGood, improve: f.rvImprove, next: f.rvNext, nextOn: f.rvNextOn || '', rec: f.rvRec, date: isNew ? today() : x.date || today() });
    if (isNew) r.reviews.push(x);
    var oldI = r.hikes.findIndex(function (h) { return h.review === x.id; });
    if (hk) { if (!r.base && !r.hikes.length) r.base = hk.base; var h = { date: oldI >= 0 ? r.hikes[oldI].date : today(), eff: f.pfEff, from: hk.base, to: hk.to, pct: hk.pct, amt: hk.amt, type: hk.mode, reason: f.pfReason || 'Performance', review: x.id, by: f.rvBy, appr: 1 }, mv2 = q(md, '.pf-hk').__pm && q(md, '.pf-hk').__pm.read(); if (mv2) { h.move = mv2.was + ' → ' + mv2.text; window.HXPROMO.save(mv2, h.eff); } if (oldI >= 0) r.hikes[oldI] = h; else r.hikes.push(h); x.hike = { pct: hk.pct, amt: hk.amt }; pay(RF.w, r, h, h.from); }
    else if (oldI >= 0 && oldI === r.hikes.length - 1) { var gone = r.hikes.splice(oldI, 1)[0]; x.hike = null; if (!gone.wait && gone.paid) pay(RF.w, r, null, gone.from); } else if (oldI < 0) x.hike = null;
    keep(); K.closeModal(); draw(); K.toast(isNew ? (hk ? 'Review saved, salary raised to ' + usd(hk.to) : 'Review saved') : 'Review updated');
  }

  /* ---------- a direct increment without a review ---------- */
  function hikeForm(i) {
    var w = who(); if (!w) return; if (w.pid && PAY[w.pid] == null) { paySalary(w, function () { hikeForm(i); }); return; } var r = rec(w), h = i != null ? r.hikes[i] : null;
    K.modal(h ? 'Edit salary increment' : 'Salary increment', '<p class="cpx-sub">' + esc(w.name || w.id) + (w.id && w.name ? ' · ' + esc(w.id) : '') + '</p><div class="hx-row"><span class="hx-chip c-amber">Approval needed</span></div><div class="pf-hk">' + hikeHtml(r, h) + '</div>' + field('Note', K.ta('pfNote', (h && h.note) || '')), '<button class="hx-btn" data-act="mclose">Cancel</button>' + (h && !h.review ? '<button class="hx-btn danger" data-pf="hikeDel" data-i="' + i + '">Delete</button>' : '') + '<button class="hx-btn pri" data-act="mok">' + (h ? 'Save changes' : 'Save increment') + '</button>');
    var md = K.MD; q(md, '.hx-modal').classList.add('pf-m'); bindHike(q(md, '.pf-hk'), r, h ? +h.from : null); md.addEventListener('click', onClick);
    K.UI.mok = function () {
      var f = K.formData(q(md, '.hx-modal')), x = hikeCalc(q(md, '.pf-hk'), r, h ? +h.from : null), ok = true; K.clearErr(md);
      if (!x.base) { K.toast('Set the salary in Salary & Payroll first', true); ok = false; }
      if (!x.filled) { K.setErr(md, x.mode === 'pct' ? 'Increment (%)' : 'Increment amount', 'Required'); ok = false; }
      if (!f.pfEff) { K.setErr(md, 'Effective from', 'Required'); ok = false; } if (!ok) return false;
      if (!r.base && !r.hikes.length) r.base = x.base;
      var n = { date: h ? h.date : today(), eff: f.pfEff, from: x.base, to: x.to, pct: x.pct, amt: x.amt, type: x.mode, reason: f.pfReason, review: h ? h.review : '', note: f.pfNote, by: 'Sanya Patel (HR)', appr: h ? h.appr : 1 }, mvp = q(md, '.pf-hk').__pm && q(md, '.pf-hk').__pm.read(); if (mvp) n.move = mvp.was + ' → ' + mvp.text; else if (h) n.move = h.move;
      if (h) { n.paid = h.paid; r.hikes[i] = n; } else r.hikes.push(n); pay(w, r, n, n.from); if (mvp) window.HXPROMO.save(mvp, n.eff);
      if (n.review) { var rv = r.reviews.find(function (y) { return y.id === n.review; }); if (rv) rv.hike = { pct: n.pct, amt: n.amt }; }
      keep(); draw(); K.toast(h ? 'Increment updated' : 'Salary raised to ' + usd(x.to));
    };
  }
  function revView(id) {
    var w = who(), r = rec(w), x = r.reviews.find(function (y) { return y.id === id; }); if (!x) return; var h = r.hikes.find(function (y) { return y.review === x.id; });
    var kv = [['Review type', x.type], ['Reviewer', x.reviewer], ['Period', fmt(x.from) + ' – ' + fmt(x.to)], ['Reviewed on', fmt(x.date)], ['Recommendation', x.rec], ['Salary increment', h ? usd(h.from) + ' → ' + usd(h.to) + ' (+' + h.pct + '%)' : 'None']];
    K.modal(x.id + ' · ' + x.type + ' review', '<p class="cpx-sub">' + esc(w.name || w.id) + '</p><div class="pf-avg"><b>' + x.score.toFixed(1) + '</b><span>Overall rating<small>' + esc(WORD[Math.round(x.score)] || '') + '</small></span></div><div class="hx-kv">' + kv.map(function (k) { return '<div><span>' + k[0] + '</span><b>' + esc(k[1] || '-') + '</b></div>'; }).join('') + '</div><div class="fb-rows pf-rows">' + CRIT.map(function (k, n) { var s = x.r[n] || 0; return '<div><span>' + esc(k) + '</span><i>' + [1, 2, 3, 4, 5].map(function (z) { return '<u' + (z <= s ? ' class="on"' : '') + '></u>'; }).join('') + '</i><b>' + s + '</b></div>'; }).join('') + '</div>' +
      [['Goals set', x.goals], ['Strengths', x.good], ['Areas to improve', x.improve], ['Goals for the next period', x.next]].filter(function (y) { return y[1]; }).map(function (y) { return '<div class="rec-box"><span>' + y[0] + '</span><p>' + esc(y[1]) + '</p></div>'; }).join(''),
      '<button class="hx-btn" data-act="mclose">Close</button><button class="hx-btn pri" data-act="mok">Edit review</button>');
    q(K.MD, '.hx-modal').classList.add('pf-m'); K.UI.mok = function () { setTimeout(function () { revForm(x); }, 0); };
  }
  function onClick(e) {
    var b = e.target.closest('[data-pf]'); if (!b) return; var a = b.dataset.pf, w = who(), r = w && rec(w);
    if (a === 'tab') { TAB = b.dataset.v; draw(); var tb = P.el && q(P.el, '[data-pf="tab"][data-v="' + TAB + '"]'); if (tb) tb.focus({ preventScroll: true }); return; }
    if (a === 'rate') return rate(b); if (a === 'rvBack') { if (RF.n) rvStep(RF.n - 1); else K.closeModal(); return; } if (a === 'rvNext') return rvNext();
    if (a === 'revNew') return revForm(null); if (a === 'revEdit') { e.stopPropagation(); return revForm(r.reviews.find(function (x) { return x.id === b.dataset.id; })); } if (a === 'revView') return revView(b.dataset.id);
    if (a === 'orEdit') return orientForm(); if (a === 'orPrint') return orientPrint(); if (a === 'orAdd') { q(K.MD, '#or-rows').insertAdjacentHTML('beforeend', orRow({ day: 'Day ' + (qa(K.MD, '[data-or]').length + 1), time: '09:00' })); K.enhance(K.MD); var nr = qa(K.MD, '[data-or]').pop(); nr.scrollIntoView({ block: 'nearest' }); q(nr, 'input').focus({ preventScroll: true }); return; } if (a === 'orDel') return b.closest('[data-or]').remove();
    if (a === 'hikeNew') return hikeForm(null); if (a === 'hikeEdit') return hikeForm(+b.dataset.i);
    if (a === 'hikeDel') { var i = +b.dataset.i; K.confirmBox('Delete this increment?', 'The salary goes back to ' + usd(r.hikes[i].from) + '.', 'Delete', function () { var g = r.hikes.splice(i, 1)[0]; if (g.paid && !g.wait) pay(w, r, null, g.from); keep(); draw(); K.toast('Increment deleted'); }, true); }
  }

  /* ---------- Orientation plan: the plan of the onboarding case of this employee, or one made here ---------- */
  var PLAN0 = [['Day 1', 'Welcome, HR induction, ID card, safety briefing', '09:00'], ['Day 1', 'Department introduction with reporting manager', '11:30'], ['Day 2', 'Site tour and PPE issue', '09:00'], ['Day 2', 'IT setup and policies', '14:00'], ['Day 3', 'On-the-job training; departmental sign-offs', '09:00']];
  var TIME0 = { 0: '09:00', 1: '11:30', 2: '09:00', 3: '14:00', 4: '09:00' };
  function hm(t) { if (!t) return '-'; var p = String(t).split(':'), h = +p[0], m = p[1] || '00'; return (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM'); }
  function caseOf(w) {
    var D = K.DB, links = {}; try { links = JSON.parse(localStorage.getItem('hx-emp-links')) || {}; } catch (e) {}
    var url = location.href, cid = Object.keys(links).find(function (k) { return links[k] && url.indexOf(links[k]) >= 0; }), c = cid && K.cand(cid);
    if (!c) c = D.candidates.find(function (x) { return (w.id && x.empId === w.id) || (w.name && K.norm(K.cname(x)) === K.norm(w.name)); });
    var cs = c && D.cases.find(function (x) { return x.cand === c.id; }); return { c: c, cs: cs };
  }
  function shift(d, n) { var p = String(d).slice(0, 10).split('-'); return K.iso(new Date(+p[0], p[1] - 1, +p[2] + n)); }
  function planOf(w) {
    var f = caseOf(w), cs = f.cs, own = rec(w).orient;
    var o = cs ? cs.orientation || {} : own || {};
    var rows = o.rows || (((K.DB.masters || {}).orientation || PLAN0).map(function (r) { return { day: r[0], what: r[1], time: r[2] || '', by: '' }; }));
    return { cs: cs, c: f.c, start: o.start || (cs && (cs.arrival.joinDate || cs.target)) || '', manager: o.manager || (cs && cs.arrival.manager) || '', venue: o.venue || '', rows: rows, made: !!(cs ? cs.orientation : own) };
  }
  function orientPanel() {
    var w = who(); if (!w) return '<div class="hx-sec-h"><p class="hx-sec-t">Orientation plan</p></div><div class="hx-sec-b"><p class="cpx-none">Open an employee first.</p></div>';
    var o = planOf(w), cs = o.cs, em = (K.DB.employees || []).find(function (x) { return x.pid && x.pid === w.pid; }) || {}, v = cs ? K.caseVac(cs) : { site: em.site, dept: em.dept, position: em.designation };
    function dd(day) { var n = parseInt(String(day).replace(/\D/g, ''), 10); return o.start && n ? fmt(shift(o.start, n - 1)) : '-'; }
    var kv = [['Name', w.name || (o.c && K.cname(o.c))], ['Employee ID', em.id || w.id || (o.c && o.c.empId)], ['Site', (cs && cs.arrival.site) || v.site], ['Department', v.dept], ['Sub-Department', v.position], ['Reporting manager', o.manager], ['Starts on', o.start ? fmt(o.start) : ''], ['Meeting place', o.venue]];
    return '<div class="hx-sec-h pf-h"><p class="hx-sec-t">Orientation plan</p><div class="pf-acts"><button type="button" class="hx-btn" data-pf="orPrint">Print</button><button type="button" class="hx-btn pri" data-pf="orEdit">Edit plan</button></div></div>' +
      '<div class="hx-sec-b pf-b">' + (cs ? '' : '<p class="hx-help or-note">This employee did not come through Onboarding. The plan below is the standard one; use Edit plan to set it for this employee.</p>') +
      '<div class="hx-kv">' + kv.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div>' +
      table(['Day', 'Date', 'Time', 'Activity', 'Done by / signed by'], o.rows.map(function (r, i) { return '<tr><td><b>' + esc(r.day) + '</b></td><td>' + dd(r.day) + '</td><td>' + hm(r.time || (o.made ? '' : TIME0[i])) + '</td><td>' + esc(r.what) + '</td><td>' + esc(r.by || '-') + '</td></tr>'; }), 'No activity yet. Use Edit plan to add one.') + '</div>';
  }
  function orRow(r) { r = r || {}; var G = '<div class="hx-grid2">'; return '<div class="sl-rp-r" data-or><div class="sl-rp-h"><span class="sl-rp-t">Activity</span><button type="button" class="sl-bin" data-pf="orDel" aria-label="Delete activity"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg></button></div><div class="sl-rp-g">' + field('Day', inp('orDay', r.day), true) + field('Time', inp('orTime', r.time, 'time'), true) + '<div style="grid-column:1/-1">' + field('Done by / signed by', inp('orBy', r.by)) + '</div>' + '<div style="grid-column:1/-1">' + field('Activity', inp('orWhat', r.what), true) + '</div></div></div>'; }
  function orientForm() {
    var w = who(), o = planOf(w), G = '<div class="hx-grid2">';
    K.modal('Edit orientation plan', '<ol class="sl-steps"><li><i></i><span>Details</span></li><li><i></i><span>Activities</span></li></ol><div class="pf-st" data-st="0">' + G + field('Starts on', inp('orStart', o.start, 'date'), true) + field('Reporting manager', sel('orMgr', (K.M.users || []).concat(o.manager && (K.M.users || []).indexOf(o.manager) < 0 ? [o.manager] : []), o.manager, 'Select')) + '</div>' + field('Meeting place', inp('orVenue', o.venue)) +
      '</div><div class="pf-st" data-st="1" hidden><div class="sl-rp-top"><p class="hx-sub">Activities</p><button type="button" class="sl-add" data-pf="orAdd" aria-label="Add activity"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button></div><div class="sl-rp" id="or-rows">' + o.rows.map(function (r, i) { return orRow(r.time || o.made ? r : Object.assign({}, r, { time: TIME0[i] || '09:00' })); }).join('') + '</div><span class="hx-err" data-err="or"></span></div>',
      '<button class="hx-btn" data-pf="orBack">Cancel</button><button class="hx-btn pri" data-act="mok">Next</button>');
    var md = K.MD, at = 0; q(md, '.hx-modal').classList.add('pf-m'); md.addEventListener('click', onClick);
    /* two steps: the details, then the activities */
    function go(n) {
      at = n; qa(md, '.pf-st').forEach(function (d) { d.hidden = +d.dataset.st !== n; });
      qa(md, '.sl-steps li').forEach(function (l, i) { l.className = i < n ? 'done' : i === n ? 'on' : ''; if (i === n) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
      q(md, '[data-pf="orBack"]').textContent = n ? 'Back' : 'Cancel'; q(md, '[data-act="mok"]').textContent = n ? 'Save' : 'Next';
    }
    md.addEventListener('click', function (e) { if (!e.target.closest('[data-pf="orBack"]')) return; if (at) go(0); else K.closeModal(); }); go(0);
    K.UI.mok = function () {
      var f = K.formData(q(md, '.hx-modal')), ok = true; K.clearErr(md); if (!f.orStart) { K.setErr(md, 'Starts on', 'Required'); go(0); return false; }
      if (!at) { go(1); return false; }
      var rows = qa(md, '[data-or]').map(function (r) { return { day: q(r, '[name="orDay"]').value.trim(), time: q(r, '[name="orTime"]').value, what: q(r, '[name="orWhat"]').value.trim(), by: q(r, '[name="orBy"]').value.trim() }; });
      if (rows.some(function (r) { return !r.day || !r.what || !r.time; })) { K.setErr(md, 'or', 'Fill the day, time and activity of every row, or delete the empty one.'); ok = false; } if (!ok) return false;
      var n = { start: f.orStart, manager: f.orMgr, venue: f.orVenue, rows: rows };
      if (o.cs) { o.cs.orientation = n; K.save(); } else { rec(w).orient = n; keep(); }
      draw(); K.toast('Orientation plan saved');
    };
  }
  function orientPrint() {
    var h = orientPanel(), win = window.open('', '_blank'); if (!win) return K.toast('Allow pop-ups to print', true);
    win.document.write('<html><head><title>Orientation plan</title><style>body{font:13px Montserrat,system-ui,sans-serif;color:#3d3d3d;padding:24px}button,.pf-acts{display:none}.hx-kv{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.hx-kv div{border:1px solid #e8ecf6;border-radius:10px;padding:8px}.hx-kv span{display:block;font-size:11px;color:#6d6d6d}table{width:100%;border-collapse:collapse}td,th{border:1px solid #e8ecf6;padding:6px;text-align:left}</style></head><body>' + h + '</body></html>');
    win.document.close(); win.focus(); win.print();
  }

  /* ---------- the item in the profile's left list, and the panel in the content area ---------- */
  var P = { el: null, item: null };
  function navOf() {
    var b = [].find.call(document.querySelectorAll('button,a,[role="button"],[role="tab"],li,div'), function (x) { return txt(x) === 'Suspensions' && !x.closest('.hx') && x.getClientRects().length && x.getBoundingClientRect().left < 320; }); if (!b) return null;
    while (b.firstElementChild && txt(b.firstElementChild) === txt(b) && b.children.length === 1 && b.tagName !== 'BUTTON') b = b.firstElementChild; var i = b; while (i.parentElement && txt(i.parentElement) === 'Suspensions') i = i.parentElement; return { item: i, list: i.parentElement };
  }
  function leaf(i) { while (i.children.length === 1 && i.tagName !== 'BUTTON' && i.tagName !== 'A') i = i.firstElementChild; return i; }
  /* the row that carries the open look: the app marks it with data-selected */
  function row(i) { return (i && (i.matches && i.matches('[data-navigation-menu-item-row]') ? i : i.querySelector('[data-navigation-menu-item-row]'))) || leaf(i); }
  function looks(list) { var on = null, off = null; [].forEach.call(list.children, function (x) { var r = row(x); if (!r) return; if (r.getAttribute('data-selected') === 'true') on = on || r.className; else if (!x.hasAttribute('data-hx-pf')) off = off || r.className; }); return { on: on, off: off }; }
  function mark(r, on) { if (!r) return; r.className = on ? P.onC : P.off; if (r.hasAttribute('data-selected')) r.setAttribute('data-selected', String(!!on)); }
  function place(n) {
    if (!P.el) return; var a = n.list; while (a.parentElement && (a.getBoundingClientRect().height < 420 || a.parentElement.getBoundingClientRect().width < 340)) a = a.parentElement;
    var r = a.getBoundingClientRect(), p = a.parentElement.getBoundingClientRect(), s = a.nextElementSibling && a.nextElementSibling.getBoundingClientRect(), L = s && s.width > 300 ? s.left : r.right + 16, R = s && s.width > 300 ? s.right : p.right;
    P.el.style.cssText = 'position:fixed;left:' + L + 'px;top:' + r.top + 'px;width:' + (R - L) + 'px;height:' + r.height + 'px;z-index:20';
  }
  function close() { if (P.el) P.el.remove(); P.el = null; if (P.onC) { mark(P.btn, false); if (P.was && document.contains(P.was)) mark(P.was, true); } P.was = null; P.btn = null; }
  function open(item, kind) {
    close(); var n = navOf(); if (!n) return; who();
    /* another added section (Assets, Onboarding, Expenses) closes when this one opens */
    qa(document, '.as-epp').forEach(function (x) { x.remove(); });
    var lk = looks(n.list); P.onC = lk.on; P.off = lk.off || row(n.item).className; P.btn = row(item);
    P.was = [].map.call(n.list.children, row).find(function (r) { return r && r !== P.btn && r.getAttribute('data-selected') === 'true'; }) || null;
    if (P.onC) { if (P.was) mark(P.was, false); mark(P.btn, true); }
    P.kind = kind || 'perf'; P.el = document.createElement('section'); P.el.className = 'hx hx-sec as-epp pf-p'; document.body.appendChild(P.el); draw(); place(n);
    P.el.addEventListener('click', onClick);
    if (P.kind === 'perf') paySalary(who(), function () { draw(); });
  }
  function tick() {
    var n = navOf(); if (!n) { if (P.el) close(); return; }
    [['orient', 'Orientation plan'], ['perf', 'Performance & Salary']].forEach(function (it) {
      if (q(n.list, '[data-hx-pf="' + it[0] + '"]')) return;
      var after = it[0] === 'orient' ? (q(n.list, '[data-hx-ep="onboarding"]') || qa(n.list, '[data-hx-ep]').pop() || n.item) : (q(n.list, '[data-hx-pf="orient"]') || qa(n.list, '[data-hx-ep]').pop() || n.item);
      var c = n.item.cloneNode(true); c.setAttribute('data-hx-pf', it[0]); c.removeAttribute('data-hx-ep'); c.removeAttribute('id');
      (function w(x) { [].forEach.call(x.childNodes, function (y) { if (y.nodeType === 3) { if (y.textContent.trim()) y.textContent = it[1]; } else w(y); }); })(c);
      var cr = row(c), nr = row(n.item); if (cr && nr) { cr.className = nr.className; if (cr.hasAttribute('data-selected')) cr.setAttribute('data-selected', 'false'); }
      c.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(c, it[0]); }, true);
      after.after(c);
      if (!n.list.dataset.hxPfL) { n.list.dataset.hxPfL = '1'; n.list.addEventListener('click', function (e) { if (P.el && !e.target.closest('[data-hx-pf]')) close(); }, true); }
    });
    if (P.el && P.onC) {
      /* the app redraws its list now and then; keep this item marked as the open one */
      var me = q(n.list, '[data-hx-pf="' + P.kind + '"]'); if (me) { P.btn = row(me); if (P.btn.className !== P.onC) mark(P.btn, true); }
      [].forEach.call(n.list.children, function (x) { if (x === me) return; var l = row(x); if (l && (l.className === P.onC || l.getAttribute('data-selected') === 'true')) { if (!x.hasAttribute('data-hx-ep')) P.was = l; mark(l, false); } });
    }
    if (P.el) { place(n); var w = WHO && WHO.key, w2 = (who() || {}).key; if (w && w2 && w !== w2) draw(); }
  }
  window.addEventListener('hashchange', close); window.addEventListener('resize', function () { var n = navOf(); if (n) place(n); });
  setInterval(function () { try { tick(); } catch (e) { console.error('[Performance]', e); } }, 600);
  window.HXPERF = { P: P, open: function () { var n = navOf(), c = n && q(n.list, '[data-hx-pf]'); if (c) open(c); }, data: ST };
})();
