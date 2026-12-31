/* Employee Profile > Assets, joined to Asset Management: what the employee has now, what was returned, and repairs.
   Return, transfer, share, report a problem and assign all work here and write to the same asset records. */
(function () {
  'use strict';
  var K = window.__HXK, X = window.HXASTX; if (!K || !X) { console.error('[Employee assets] core not loaded'); return; }
  var A = K.ACTIONS, esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, fmt = K.fmt, TAB = 'now', ME = { ids: [], name: '' };
  function DB() { return K.DB; } function now() { return K.iso(K.today()); }
  function mine(id) { return ME.ids.indexOf(id) >= 0; }
  function me() { var l = X.people(); return l.find(function (e) { return mine(e.id); }) || null; }
  function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function data() {
    var st = []; DB().issues.forEach(function (i) { i.custodians.forEach(function (c) { if (mine(c.emp)) st.push({ i: i, c: c, a: X.asset(i.asset) || { tag: i.asset } }); }); });
    st.sort(function (x, y) { return x.c.from < y.c.from ? 1 : -1; }); var at = st.filter(function (x) { return !x.c.to; }), tags = at.map(function (x) { return x.i.asset; });
    /* repairs: those this employee pays for, and every request on an asset that is here now */
    var ms = DB().maint.filter(function (m) { return tags.indexOf(m.asset) >= 0 || mine(m.by) || X.partsOf(m).some(function (p) { return mine(p.emp); }); }).map(function (m) { var p = X.partsOf(m), am = X.shareAmt(X.cost(m) || +m.est || 0, p), v = 0; p.forEach(function (x, n) { if (mine(x.emp)) v += +am[n] || 0; }); return { m: m, v: v }; }).sort(function (a, b) { return a.m.date < b.m.date ? 1 : -1; });
    return { now: at, past: st.filter(function (x) { return x.c.to; }), ms: ms };
  }
  var SV = function (d) { return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var GO = SV('M9 6l6 6-6 6'), DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="12" cy="19" r="1.700"/></svg>';
  function tbl(h, rows) { return '<div class="sl-tbl epa-t"><table class="hx-table" data-sl="1"><thead><tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; }
  function tr(tag, cells, menu, name) {
    return '<tr class="click" data-act="epaView" data-id="' + esc(tag) + '">' + cells.map(function (c) { return '<td>' + c + '</td>'; }).join('') + (menu ? '<td class="epa-c"><button type="button" class="epa-i" data-act="epaMenu" data-id="' + esc(tag) + '" aria-label="Actions for ' + esc(name) + '">' + DOTS + '</button></td>' : '') + '<td class="epa-c"><button type="button" class="epa-i" data-act="epaView" data-id="' + esc(tag) + '" aria-label="View ' + esc(name) + '">' + GO + '</button></td></tr>';
  }
  function none(t, s, b) { return '<div class="epa-n"><b>' + t + '</b><span>' + s + '</span>' + (b || '') + '</div>'; }
  function others(i) { return X.live(i).filter(function (c) { return !mine(c.emp); }).map(function (c) { return X.ename(c.emp); }).join(', '); }
  function panel(w) {
    if (String(w.ids) !== String(ME.ids)) TAB = 'now'; ME = { ids: w.ids || [], name: w.name || '' }; var d = data(), val = d.now.reduce(function (s, x) { return s + (+x.a.cost || 0) * (+x.c.share || 100) / 100; }, 0), open = d.ms.filter(function (x) { return ['Requested', 'Approved', 'In progress'].indexOf(x.m.status) >= 0; }).length, paid = d.ms.reduce(function (s, x) { return s + (X.cost(x.m) ? x.v : 0); }, 0);
    var T = [['now', 'With employee now', d.now.length], ['past', 'Returned earlier', d.past.length], ['mnt', 'Repairs', d.ms.length]], h;
    if (TAB === 'now') h = d.now.length ? tbl(['Asset ID', 'Asset', 'Type', 'Given on', 'Shared with', 'Condition', 'Status', 'Actions', 'View'], d.now.map(function (x) { return tr(x.i.asset, [esc(x.i.asset), '<b>' + esc(x.a.desc || x.a.type) + '</b>', esc(x.a.type || '-'), fmt(x.c.from), esc(others(x.i) || '-'), esc(x.a.condition || '-'), X.ast(x.a.status || '-')], 1, x.a.desc); })) : none('No asset with this employee', 'Assign one from stock.', '<button type="button" class="hx-btn pri" data-act="epaNew">+ Assign asset</button>');
    else if (TAB === 'past') h = d.past.length ? tbl(['Asset ID', 'Asset', 'Given on', 'Returned on', 'Condition returned', 'Now with', 'View'], d.past.map(function (x) { return tr(x.i.asset, [esc(x.i.asset), '<b>' + esc(x.a.desc || x.a.type) + '</b>', fmt(x.c.from), fmt(x.c.to), esc(x.c.retCond || '-'), esc(X.holders(x.i.asset).map(function (c) { return X.ename(c.emp); }).join(', ') || 'In stock')], 0, x.a.desc); })) : none('Nothing returned yet', 'Assets given back by this employee show here.');
    else h = d.ms.length ? tbl(['Request ID', 'Asset', 'Request type', 'Date', 'Employee pays', 'Status', 'View'], d.ms.map(function (x) { var a = X.asset(x.m.asset) || {}; return tr(x.m.asset, [esc(x.m.id), '<b>' + esc(a.desc || x.m.asset) + '</b>', esc(x.m.type), fmt(x.m.date), x.v ? K.money(x.v) : '-', X.mst(x.m.status)], 0, a.desc); })) : none('No repair request', 'Use Report a problem on an asset to raise one.');
    return '<div class="hx-sec-h pf-h"><p class="hx-sec-t">Assets</p><div class="pf-acts"><button type="button" class="hx-btn pri" data-act="epaNew">+ Assign asset</button></div></div>' +
      '<div class="hx-sec-b as-ep pf-b epa"><div class="pf-k epa-k">' + [['With employee now', pl(d.now.length, 'asset')], ['Value of these assets', K.money(Math.round(val * 100) / 100)], ['Returned earlier', pl(d.past.length, 'asset')], ['Open repairs', open + (paid ? ' · paid ' + K.money(paid) : '')]].map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="as-seg pf-seg" role="tablist" aria-label="Assets">' + T.map(function (t) { return '<button type="button" role="tab" data-act="epaTab" data-v="' + t[0] + '" aria-selected="' + (t[0] === TAB) + '" class="' + (t[0] === TAB ? 'on' : '') + '">' + t[1] + ' <b>' + t[2] + '</b></button>'; }).join('') + '</div>' + h + '</div>';
  }
  A.epaTab = function (b) { TAB = b.dataset.v; X.redraw(); };
  A.epaNew = function () { var e = me(); if (!e) return K.toast('This employee is still loading. Try again in a moment.', true); X.keepEmp(e.id); X.assign(e.id);
    /* the form belongs to this employee: nobody else can be chosen here */
    var ov = K.OV, m = ov.querySelector('#as-mem'), co = ov.querySelector('[name="fco"]'), g = co && co.closest('.hx-grid2'); lock(m); if (g) g.style.display = 'none';
    var c = document.createElement('div'); c.className = 'epa-w'; c.innerHTML = '<div><b>' + esc(e.name) + '</b><span>' + esc([e.id, e.designation].filter(Boolean).join(' · ')) + '</span></div><div class="r"><span>' + esc(e.company || '') + '</span><span>' + esc(e.dept || '') + '</span></div>'; m.parentNode.insertBefore(c, m); m.style.display = 'none';
    /* a problem with the choice (for example the room is full) still has to be seen */
    new MutationObserver(function () { var x = m.querySelector('.hx-err'), t = x && x.textContent; m.style.display = t ? '' : 'none'; }).observe(m, { childList: true, subtree: true, characterData: true });
  };
  function lock(el) { if (!el) return; el.classList.add('epa-fix'); [].forEach.call(el.querySelectorAll('button,input,select'), function (b) { b.tabIndex = -1; }); }
  /* forms opened from one asset: that asset stays */
  function fixAsset() { var ov = K.OV, s = ov && ov.querySelector('[name="pcat"]'); if (!s || !ov.querySelector('[name="asset"]').value) return; lock(s.closest('.hx-field')); lock(ov.querySelector('#pk-f')); }
  ['trnNewFor', 'mntNewFor'].forEach(function (n) { var f = A[n]; A[n] = function (b) { var r = f.apply(this, arguments); if (b && b.dataset && b.dataset.id) fixAsset(); return r; }; });
  function rep(tag) { X.rep(tag); fixAsset(); }
  /* a shared asset is returned only by this employee */
  function ret(tag) { var h = here(tag), P = window.SLPeople, o = P.open; X.ret(X.asset(tag)); if (!h) return; if (X.live(h.i).length > 1) { P.open = function (x) { x.done([h.c.emp]); }; try { A.asRet(); } finally { P.open = o; } } lock(K.MD.querySelector('#as-ret')); }
  function here(tag) { var i = X.issueOf(tag), c = i && X.live(i).find(function (y) { return mine(y.emp); }); return c ? { i: i, c: c, a: X.asset(tag) } : null; }
  function items(tag) {
    var h = here(tag), a = X.asset(tag); if (!h) return [{ label: 'Open in Asset Management', fn: function () { go(tag); } }];
    return [{ label: X.mov(a) ? 'Return' : 'Move out', fn: function () { ret(tag); } }, { label: 'Transfer to another employee', fn: function () { move(tag); } }].concat(X.canAdd(a) ? [{ label: 'Share with another employee', fn: function () { A.trnNewFor({ dataset: { id: tag } }); } }] : [], [{ label: 'Report a problem', fn: function () { rep(tag); } }, { label: 'Open in Asset Management', fn: function () { go(tag); } }]);
  }
  A.epaMenu = function (b, e) { e.stopPropagation(); K.menu(b, [{ label: 'View details', fn: function () { view(b.dataset.id); } }].concat(items(b.dataset.id))); };
  A.epaView = function (b) { view(b.dataset.id); };

  /* ---------- details, without leaving the employee ---------- */
  function view(tag) {
    var a = X.asset(tag); if (!a) return; var h = here(tag), i = h && h.i, all = X.holders(tag), info = [['Asset ID', a.tag], ['Type', a.type], ['Serial no.', a.serial || a.reg || '-'], ['Company', a.company], ['Location', a.location || a.site], ['Condition', a.condition], ['Value', K.money(a.cost)], ['Now with', all.map(function (c) { return X.ename(c.emp); }).join(', ') || 'In stock']];
    if (h) info = info.concat([['Given on', fmt(h.c.from)], ['Expected return', h.c.until ? fmt(h.c.until) : 'Not set'], ['Accessories', i.accessories || '-'], ['Acknowledged', i.ack ? fmt(i.ackDate) : 'Pending']]);
    var log = (a.history || []).map(function (x, n) { return [x, n]; }).sort(function (x, y) { return x[0].date < y[0].date ? 1 : x[0].date > y[0].date ? -1 : y[1] - x[1]; }).slice(0, 6).map(function (x) { return x[0]; });
    K.modal(a.desc || a.type, '<div class="epa-d"><div class="hx-row">' + X.chip(a.category, X.mov(a) ? 'c-navy' : 'c-purple') + X.ast(a.status) + (all.length > 1 ? X.chip('Shared by ' + all.length, 'c-blue') : '') + '</div><dl class="epa-kv">' + info.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1] || '-') + '</dd></div>'; }).join('') + '</dl>' +
      '<p class="hx-sub">History</p><ol class="epa-h">' + log.map(function (x) { return '<li><b>' + esc(x.text) + '</b><span>' + fmt(x.date) + '</span></li>'; }).join('') + '</ol>' +
      '<button type="button" class="epa-l" data-act="epaGo" data-id="' + esc(tag) + '">Open in Asset Management ' + GO + '</button></div>',
      '<button class="hx-btn" data-act="mclose">Close</button>' + (h ? '<button class="hx-btn" data-act="epaRep" data-id="' + esc(tag) + '">Report problem</button><button class="hx-btn" data-act="epaRet" data-id="' + esc(tag) + '">' + (X.mov(a) ? 'Return' : 'Vacate') + '</button><button class="hx-btn pri" data-act="epaMove" data-id="' + esc(tag) + '">Transfer</button>' : ''));
    var m = K.MD.querySelector('.hx-modal'); m.classList.add('epa-m'); m.classList.toggle('epa-ro', !h);
  }
  A.epaGo = function (b) { K.closeModal(); go(b.dataset.id); };
  A.epaRet = function (b) { K.closeModal(); ret(b.dataset.id); };
  A.epaRep = function (b) { K.closeModal(); rep(b.dataset.id); };
  A.epaMove = function (b) { K.closeModal(); move(b.dataset.id); };

  /* ---------- transfer: return from this employee and hand over to the next, in one step ---------- */
  function move(tag) {
    var h = here(tag); if (!h) return; var a = h.a, to = '', nm = X.ename(h.c.emp);
    K.modal('Transfer asset', '<div class="cpx-fb"><div class="epa-w"><div><b>' + esc(a.desc || a.type) + '</b><span>' + esc(a.tag) + ' · ' + esc([a.type, a.condition].filter(Boolean).join(' · ')) + '</span></div><div class="r"><span>From</span><b>' + esc(nm) + '</b></div></div><div class="hx-field sl-ppl" id="epa-to"></div><div class="hx-grid2">' + field('Transfer date', inp('on', now(), 'date', 'max="' + now() + '" min="' + h.c.from + '"'), true) + field('Condition now', sel('cond', ['Good', 'Fair', 'Damaged'], a.condition === 'New' ? 'Good' : a.condition || 'Good'), true) + '</div>' + field('Reason', inp('why', '', 'text', 'maxlength="160"')) + '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="ack"> The new employee acknowledged receipt*</label><span class="hx-err" data-err="ack"></span></div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Transfer</button>');
    var md = K.MD; md.querySelector('.hx-modal').classList.add('cpx-form');
    function draw() { md.querySelector('#epa-to').innerHTML = window.SLPeople.field('New employee*', to ? [{ id: to, name: (X.people().find(function (e) { return e.id === to; }) || {}).name || to }] : [], 'epaPick', 'epaDrop') + '<span class="hx-err" data-err="to"></span>'; K.enhance(md); }
    A.epaDrop = function () { to = ''; draw(); };
    A.epaPick = function () { var e0 = me() || {}, busy = X.holders(tag).map(function (c) { return c.emp; }); window.SLPeople.open({ title: 'Transfer to', ph: 'Search name or ID', unit: 'Employees', single: true, picked: to ? [to] : [], people: X.people().filter(function (e) { return busy.indexOf(e.id) < 0; }).sort(function (x, y) { return (y.company === e0.company) - (x.company === e0.company); }).map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.company, e.dept].filter(Boolean).join(', '), tag: e.designation || 'No sub-department' }; }), done: function (l) { to = l[0] || ''; draw(); } }); };
    draw(); md.querySelector('[name="ack"]').addEventListener('change', function () { K.clearErr(md); });
    K.UI.mok = function () {
      var f = K.formData(md.querySelector('.hx-modal')), ok = true; K.clearErr(md); function bad(k, t) { K.setErr(md, k, t); ok = false; }
      if (!to) bad('to', 'Choose the new employee'); if (!f.on) bad('Transfer date', 'Required'); else if (f.on < h.c.from) bad('Transfer date', 'Cannot be before ' + fmt(h.c.from)); else if (f.on > now()) bad('Transfer date', 'Cannot be in the future'); if (!f.ack) bad('ack', 'Required'); if (!ok) return false;
      X.keepEmp(to); var c = h.c, i = h.i, add = { emp: to, from: f.on, to: '', until: '', share: c.share, cond: 'Old' }; c.to = f.on; c.retCond = f.cond;
      if (X.live(i).length) { i.custodians.push(add); if (i.primary === c.emp) i.primary = to; }
      else { i.active = false; add.share = 100; DB().issues.push({ id: X.nid('TRN'), asset: tag, tx: 'Issue', custodians: [add], primary: to, split: 'Equal', condition: f.cond, accessories: i.accessories || '', ack: true, ackDate: now(), active: true }); }
      a.condition = f.cond; X.log(a, 'Transferred from ' + nm + ' to ' + X.ename(to) + ' (' + f.cond + ')' + (f.why.trim() ? ': ' + f.why.trim() : '')); K.audit('Transferred ' + tag + ' from ' + c.emp + ' to ' + to); K.save(); K.toast('Asset transferred to ' + X.ename(to));
    };
  }

  /* ---------- to Asset Management and back ---------- */
  var BACK = null;
  function pid() { var m = /^#\/employees\/([0-9a-f-]{36})/i.exec(location.hash); return m ? m[1] : ''; }
  function go(tag) {
    BACK = pid() ? { to: location.hash, name: ME.name || X.ename(ME.ids[0]) } : null; location.hash = '#/assets/register'; if (!tag) return;
    var n = 0; (function wait() { var r = document.querySelector('.hx-host .hx-title'); if (r && /^#\/assets/.test(location.hash) && /Asset Management/.test((document.querySelector('.hx-host .hx-kicker') || {}).textContent || '')) return setTimeout(function () { X.view(tag); }, 60); if (n++ < 80) setTimeout(wait, 100); })();
  }
  A.epaBack = function () { var b = BACK; if (!b) return; BACK = null; K.closeOverlay(); TAB = 'now'; location.hash = b.to; var n = 0; (function wait() { if (/^#\/employees\//.test(location.hash) && X.tab('assets')) return; if (n++ < 80 && location.hash === b.to) setTimeout(wait, 150); })(); };
  /* from an asset to the profile of the employee who has it */
  A.epaEmp = function (b) { var e = X.emp(b.dataset.id); if (!e || !e.pid) return; K.closeOverlay(); if (window.HXALL && HXALL.own) { var c = HXALL.companies().find(function (x) { return x.name === e.company; }); if (c) HXALL.own[e.pid] = c.id; } location.hash = '#/employees/' + e.pid; var n = 0; (function wait() { if (X.tab('assets')) return; if (n++ < 80 && location.hash.indexOf(e.pid) > 0) setTimeout(wait, 150); })(); };

  function tick() {
    /* buttons of the section underneath (Suspend, Add ...) do not belong to an added section */
    var p = document.querySelector('.as-epp'); [].forEach.call(document.querySelectorAll('[data-epa-off]'), function (b) { if (!p) b.removeAttribute('data-epa-off'); });
    if (p) { var r = p.getBoundingClientRect(); [].forEach.call(document.querySelectorAll('main button'), function (b) { if (b.closest('.hx') || b.hasAttribute('data-epa-off')) return; var q = b.getBoundingClientRect(); if (q.width && q.bottom <= r.top + 2 && q.top > 76 && q.left > innerWidth / 2) b.setAttribute('data-epa-off', ''); }); }
    if (!/^#\/assets/.test(location.hash)) { if (BACK && location.hash !== BACK.to && !/^#\/employees/.test(location.hash)) BACK = null; return; }
    var pg = document.querySelector('.hx-overlay.sl-page'), act = pg ? pg.querySelector('.hx-drawer-f') : document.querySelector('.hx-host .hx-actions'); if (!act) return;
    if (BACK && !act.querySelector('.epa-bk')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'hx-btn epa-bk'; b.dataset.act = 'epaBack'; b.textContent = 'Back to ' + BACK.name; act.insertBefore(b, act.firstChild); }
    var ov = K.OV, tag = ov && ov.dataset.rec; if (tag && /^AST/.test(tag) && !BACK) { var h = X.holders(tag), e = h.length && X.emp(h[0].emp), v = act.querySelector('.epa-pf'); if (e && e.pid && !v) { v = document.createElement('button'); v.type = 'button'; v.className = 'hx-btn epa-pf'; v.dataset.act = 'epaEmp'; v.dataset.id = e.id; v.textContent = 'Employee profile'; act.insertBefore(v, act.firstChild); } }
  }
  setInterval(function () { try { tick(); } catch (e) { console.error('[Employee assets]', e); } }, 250);
  /* whatever is saved from a form shows here at once */
  var s0 = K.save; K.save = function () { var r = s0.apply(this, arguments); setTimeout(X.redraw, 0); return r; };
  window.HXEPA = { panel: panel };
})();
