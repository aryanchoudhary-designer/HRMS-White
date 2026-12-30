/* Settings > HRMS Masters > Organization Chart: Country > Company > Site / Plant > Department > Sub-Department,
   as a tree. This chart is where every form of the app takes these lists from (hx-tree.js).
   Any number of cards can be open at once. Every open card ends with "Add ..." for the level below it, and the
   form takes one name or many. All of it is saved through the app's backend, so it is also in the other pages.
   A country with no company yet has no place in the backend: it is kept in the add-on's own data (DB.orgCountries). */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) return;
  var esc = K.esc, NONE = 'No country added';
  var L = [['cty', 'Country', 'countries'], ['co', 'Company', 'companies'], ['br', 'Site / Plant', 'sites'], ['de', 'Department', 'departments'], ['su', 'Sub-department', 'sub-departments']];
  var S = { cos: null, br: {}, de: {}, su: {}, po: {}, emp: {}, err: '', zoom: 1 }, W = {}, OPEN = {}, N = {}, FIRST = true;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function api() { return window.HRMS_API; }
  function at(u, co) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 'hxco=' + co; }
  function norm(s) { return String(s || '').trim().toLowerCase(); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function az(l) { return l.sort(function (a, b) { return a.name.localeCompare(b.name); }); }
  function all(u, key, co) { /* every page of a list */
    var out = []; function page(c) { return api().get(at(u + (u.indexOf('?') < 0 ? '?' : '&') + 'limit=25' + (c ? '&cursor=' + encodeURIComponent(c) : ''), co)).then(function (d) { out = out.concat(d[key] || []); return d.hasMore && d.nextCursor ? page(d.nextCursor) : out; }); }
    return page('');
  }
  function once(k, f) { return W[k] || (W[k] = f().catch(function (e) { delete W[k]; throw e; })); }
  /* one read brings the whole chart */
  function cos() { return window.HXTREE.load().then(function (l) {
    S.cos = l.map(function (c) { S.br[c.id] = c.sites; c.sites.forEach(function (b) { S.de[b.id] = b.departments; b.departments.forEach(function (d) { S.su[d.id] = d.subs; S.po[d.id] = d.positions; }); }); return { id: c.id, name: c.name, cty: (c.country || '').trim() || NONE }; });
  }); }
  function people(co) { return once('em' + co, function () { return all('/employees', 'employees', co).then(function (l) { S.emp[co] = l.concat(demo(((S.cos || []).find(function (c) { return c.id === co; }) || {}).name, l)); }); }); }
  /* the companies of Recruitment and Assets keep their people in the add-on's own list */
  function demo(n, l) { return (K.M.companies || []).indexOf(n) < 0 ? [] : (K.DB.employees || []).filter(function (e) { return e.company === n && !l.some(function (x) { return x.newEmployeeId === e.id; }); }).map(function (e) { return { name: e.name, newEmployeeId: e.id, branchName: e.site, departmentName: e.dept, positionName: e.designation, subDepartmentName: e.sub || e.designation }; }); }
  function low(k) { return k === 'br' ? 'site' : lv(k)[1].toLowerCase(); }
  function lv(k) { return L.find(function (x) { return x[0] === k; }); }
  function kid(k) { var i = L.indexOf(lv(k)); return L[i + 1] ? L[i + 1][0] : ''; }
  function mine() { return K.DB.orgCountries = K.DB.orgCountries || []; }
  function countries() { var o = {}; mine().forEach(function (n) { o[n] = 1; }); (S.cos || []).forEach(function (c) { o[c.cty] = 1; }); return Object.keys(o).sort().map(function (n) { return { id: n, name: n }; }); }
  /* the cards under a card; null while they are being read */
  function under(x) {
    if (!x) return countries(); var k = x.k;
    if (k === 'cty') return S.cos.filter(function (c) { return c.cty === x.id; });
    if (k === 'co') return S.br[x.id] || null;
    if (k === 'br') return S.de[x.id] || [];
    if (k === 'de') return (S.su[x.id] || []).map(function (r) { return { id: r.id, name: r.name, k: 'su' }; });
    return [];
  }
  function mk(k0, r, up) { var k = r.k || k0; return { k: k, id: r.id, name: r.name, up: up, co: k === 'co' ? r.id : up && up.co, br: k === 'br' ? r.id : up && up.br, de: k === 'de' ? r.id : up && up.de, key: k + ':' + r.id }; }
  function anc(x, k) { while (x && x.k !== k) x = x.up; return x ? x.name : ''; }
  function staff(x) {
    var l = S.emp[x.co]; if (!l) return null; if (x.k === 'co') return l; var d = norm(anc(x, 'de')), b = norm(anc(x, 'br')), u = norm(anc(x, 'su'));
    return l.filter(function (e) { return norm(e.departmentName) === d && (!e.branchName || norm(e.branchName) === b) && (x.k === 'de' || norm(e.subDepartmentName) === u) && (x.k !== 'po' || norm(e.positionName) === norm(x.name)); });
  }

  /* ---------- the chart ---------- */
  var IC = {
    cty: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.500 2.600 3.800 5.600 3.800 9s-1.300 6.400-3.800 9c-2.500-2.600-3.800-5.600-3.800-9S9.500 5.600 12 3Z"/>',
    co: '<path d="M4 21V5l9-2v18M13 9l7 2v10M3 21h18M8 8v.01M8 12v.01M8 16v.01M16.500 14v.01M16.500 17.500v.01"/>',
    br: '<path d="M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11Z"/><circle cx="12" cy="10" r="2.500"/>',
    de: '<rect x="9" y="3" width="6" height="5" rx="1.500"/><rect x="3" y="16" width="6" height="5" rx="1.500"/><rect x="15" y="16" width="6" height="5" rx="1.500"/><path d="M12 8v4M6 16v-4h12v4"/>',
    su: '<path d="M6 3v12a3 3 0 0 0 3 3h6"/><rect x="15" y="15" width="6" height="6" rx="1.500"/><path d="M6 8h9"/><rect x="15" y="5" width="6" height="6" rx="1.500"/>',
    po: '<circle cx="12" cy="8" r="4"/><path d="M5 20c.600-3.600 3.400-6 7-6s6.400 2.400 7 6"/>'
  };
  function ic(k) { return '<span class="og-i"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg></span>'; }
  var CH = '<svg class="og-v" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="12" cy="19" r="1.800"/></svg>';
  function sub(x) {
    var u; if (x.k === 'cty') return plural(under(x).length, 'company', 'companies');
    if (x.k === 'br') { u = S.de[x.id]; return u ? plural(u.length, 'department', 'departments') : 'Site / Plant'; }
    u = staff(x); return u ? plural(u.length, 'employee', 'employees') : lv(x.k)[1];
  }
  function card(x) {
    var on = !!OPEN[x.key], po = x.k === 'su', none = x.k === 'cty' && x.id === NONE, l = po ? staff(x) : null; N[x.key] = x;
    return '<div class="og-c l-' + x.k + (on && !po ? ' on' : '') + '"><button type="button" class="og-n" data-key="' + esc(x.key) + '"' + (po ? (l && l.length ? '' : ' disabled') : ' aria-expanded="' + on + '"') + ' title="' + esc(x.name) + '">' + ic(x.k) + '<span><b>' + esc(x.name) + '</b><small>' + esc(sub(x)) + '</small></span>' + (po ? '' : CH) + '</button>' +
      (none ? '' : '<button type="button" class="og-m" data-key="' + esc(x.key) + '" aria-label="Actions for ' + esc(x.name) + '">' + DOTS + '</button>') + '</div>';
  }
  function plus(k, up) { return '<li class="og-a"><button type="button" class="og-add" data-k="' + k + '" data-up="' + esc(up ? up.key : '') + '">+ Add ' + low(k) + '</button></li>'; }
  function tree(up) {
    var k = up ? kid(up.k) : 'cty', l = under(up), side = k === 'de' || k === 'su' || k === 'po';
    return '<ul class="' + (side ? 'ov' : 'oh') + (up ? '' : ' root') + '">' + (l ? l.map(function (r) { var x = mk(k, r, up); return '<li>' + card(x) + (OPEN[x.key] && x.k !== 'su' ? tree(x) : '') + '</li>'; }).join('') + (up && up.id === NONE ? '' : plus(k, up)) : '<li><p class="og-e">Loading</p></li>') + '</ul>';
  }
  function draw() {
    var box = document.getElementById('og'); if (!box) return;
    if (S.err) { box.innerHTML = '<p class="og-e">The chart could not be loaded. ' + esc(S.err) + '</p>'; return; }
    if (!S.cos) { box.innerHTML = '<p class="og-e">Loading</p>'; return; }
    var y = box.scrollTop, x = box.scrollLeft; N = {}; box.innerHTML = '<div class="og-t" style="zoom:' + S.zoom + '">' + tree(null) + '</div>'; box.scrollTop = y; box.scrollLeft = x;
    var z = document.querySelector('.og-z b'); if (z) z.textContent = Math.round(S.zoom * 100) + '%';
  }
  function fail(e) { S.err = (e && e.message) || 'Try again.'; draw(); }
  function quiet(p) { return p.then(draw, function () {}); }
  /* read what an open card needs */
  function fill(x) {
    if (x.k === 'co') { quiet(people(x.id)); var l = S.br[x.id] || [], b; if (l.length === 1) { b = mk('br', l[0], x); if (OPEN[b.key] == null) OPEN[b.key] = true; } }
    return Promise.resolve();
  }
  function counts() { (S.cos || []).reduce(function (p, c) { return p.then(function () { return document.getElementById('og') && !S.emp[c.id] ? quiet(people(c.id)) : 0; }); }, Promise.resolve()); }
  function show(k) { var b = [].slice.call(document.querySelectorAll('#og .og-n')).find(function (n) { return n.dataset.key === k; }); return b; }
  function view(k) { /* bring an opened card and the start of its list into view */
    var b = show(k), box = document.getElementById('og'); if (!b) return; var li = b.closest('li'), r = b.getBoundingClientRect(), t = li.getBoundingClientRect(), o = box.getBoundingClientRect(), mid = r.left + r.width / 2 - o.left - o.width / 2;
    box.scrollTo({ left: t.width > o.width || t.left < o.left || t.right > o.right ? box.scrollLeft + mid : box.scrollLeft, top: t.bottom > o.bottom - 96 ? box.scrollTop + Math.max(0, r.top - o.top - 24) : box.scrollTop, behavior: 'smooth' });
  }
  function start() {
    draw();
    cos().then(function () {
      if (FIRST) { FIRST = false; var me = api().companyId && api().companyId(), c = S.cos.find(function (x) { return x.id === me; }) || S.cos[0]; if (c) { OPEN['cty:' + c.cty] = true; OPEN['co:' + c.id] = true; } }
      draw(); var c0 = S.cos.filter(function (c) { return OPEN['co:' + c.id]; });
      c0.forEach(function (c) { fill(mk('co', c)); });
    }).then(function () { draw(); counts(); }).catch(fail);
  }
  /* every company, site and department open, or everything closed down to the companies */
  function expand(b) {
    if (!S.cos || b.disabled) return;
    if (b.dataset.x === '1') { Object.keys(OPEN).forEach(function (k) { if (!/^cty:/.test(k)) OPEN[k] = false; }); b.dataset.x = ''; b.textContent = 'Expand all'; return draw(); }
    b.disabled = true; b.textContent = 'Opening';
    countries().forEach(function (c) { OPEN['cty:' + c.id] = true; });
    S.cos.reduce(function (p, c) { var x = mk('co', c); return p.then(function () { OPEN[x.key] = true; return fill(x); }).then(function () { S.br[c.id].forEach(function (r) { OPEN['br:' + r.id] = true; }); }); }, Promise.resolve())
      .then(draw).then(function () { b.dataset.x = '1'; b.textContent = 'Collapse all'; }, fail).then(function () { b.disabled = false; });
  }
  document.addEventListener('click', function (e) {
    var xb = e.target.closest && e.target.closest('.og-xa'); if (xb) return expand(xb);
    var t = e.target.closest && e.target.closest('#og button, .og-z button'); if (!t) return;
    if (t.dataset.z) { var i = S.zoom * 100 + (+t.dataset.z); S.zoom = Math.min(120, Math.max(40, i)) / 100; return draw(); }
    if (t.classList.contains('og-add')) return add(t.dataset.k, N[t.dataset.up] || null);
    var x = N[t.dataset.key]; if (!x) return;
    if (t.classList.contains('og-m')) return dots(t, x);
    if (x.k === 'su') return list(x);
    OPEN[x.key] = !OPEN[x.key]; draw(); var f = show(x.key); if (f) f.focus({ preventScroll: true });
    if (OPEN[x.key]) fill(x).then(function () { draw(); var g = show(x.key); if (g) g.focus({ preventScroll: true }); view(x.key); }).catch(fail);
  });
  /* drag the empty space to move around */
  document.addEventListener('pointerdown', function (e) {
    var box = e.target.closest && e.target.closest('#og'); if (!box || e.button || e.pointerType === 'touch' || e.target.closest('button')) return;
    var r = box.getBoundingClientRect(); if (e.clientX > r.left + box.clientWidth || e.clientY > r.top + box.clientHeight) return; /* the scrollbars */
    var x = e.clientX + box.scrollLeft, y = e.clientY + box.scrollTop; box.classList.add('drag');
    function mv(v) { box.scrollLeft = x - v.clientX; box.scrollTop = y - v.clientY; }
    function up() { box.classList.remove('drag'); document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); }
    e.preventDefault(); document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  });
  function path(x) { var o = []; for (; x; x = x.up) o.unshift(x.name); return o.join(' > '); }
  function list(x) {
    var l = (staff(x) || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    K.modal(x.name, '<p class="hx-help">' + esc(path(x.up)) + '</p><div class="og-p">' + l.map(function (e) { return '<div class="og-r"><em>' + esc(e.name.split(/\s+/).map(function (w) { return w[0] || ''; }).filter(function (c, i, a) { return i === 0 || i === a.length - 1; }).join('').toUpperCase()) + '</em><span><b>' + esc(e.name) + '</b><small>' + esc(e.newEmployeeId || '') + '</small></span></div>'; }).join('') + '</div>', '<button class="hx-btn" data-act="mclose">Close</button>');
  }

  /* ---------- add one or many under a card ---------- */
  var BIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>', PLUS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var PATH = { br: '/org/branches/', de: '/org/departments/', su: '/org/sub-departments/', po: '/org/positions/' };
  function post(k, up, t) {
    if (k === 'cty') { mine().push(t); K.save(); return Promise.resolve({ id: t }); }
    if (k === 'co') return api().post('/org', { name: t, country: up.id });
    return api().post(at(PATH[k].slice(0, -1), up.co), k === 'br' ? { name: t } : k === 'de' ? { name: t, branchId: up.id } : k === 'su' ? { name: t, departmentId: up.id } : { name: t, departmentId: up.de, subDepartmentId: up.k === 'su' ? up.id : null });
  }
  function stale(k, x) { /* what must be read again after a change at this level; x is any card inside the company */
    if (window.HXALL && HXALL.reset) HXALL.reset(); if (window.HRMS_QC) HRMS_QC.invalidateQueries();
  }
  function again(k, x) {
    stale(k, x);
    return cos().then(draw);
  }
  function add(k, up) {
    var name = lv(k)[1], many = lv(k)[2], T = [''], busy = false;
    K.modal('Add ' + many, (up ? '<p class="hx-help">In ' + esc(path(up)) + '</p>' : '') + '<div class="sl-rp-top"><p class="hx-sub">' + many.charAt(0).toUpperCase() + many.slice(1) + '</p><button type="button" class="sl-add" data-og="more" aria-label="Add another ' + low(k) + '" title="Add another ' + low(k) + '">' + PLUS + '</button></div><div class="og-f sl-rp"></div><span class="hx-err" data-err="og"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Add</button>');
    var md = K.MD, box = q(md, '.og-f');
    function paint(f) {
      box.innerHTML = T.map(function (t, i) { return '<div class="sl-rp-r"><div class="sl-rp-h"><span class="sl-rp-t">' + (k === 'br' ? 'Site / Plant' : name) + '</span>' + (T.length > 1 ? '<button type="button" class="sl-bin" data-og="rm" data-i="' + i + '" aria-label="Remove ' + low(k) + ' ' + (i + 1) + '">' + BIN + '</button>' : '') + '</div>' + K.field((k === 'br' ? 'Site / Plant' : name) + ' name', K.inp('ogx_' + i, t, 'text', 'maxlength="100" autocomplete="off"'), true) + '</div>'; }).join('');
      K.enhance(q(md, '.hx-modal')); var n = q(md, '[name="ogx_' + f + '"]'); if (n) { n.focus(); n.scrollIntoView({ block: 'nearest' }); } chk();
    }
    function names() { return T.map(function (t) { return t.trim(); }).filter(Boolean); }
    function bad() {
      var l = names(), old = k === 'co' ? S.cos : (under(up) || []).filter(function (y) { return !y.k || y.k === k; }), seen = {}, e = ''; if (!l.length) return 'Write a name';
      l.forEach(function (t) { var n = norm(t); if (e) return; if (t.length < 2) e = 'A name needs 2 letters or more'; else if (seen[n]) e = t + ' is written twice'; else if (old.some(function (y) { return norm(y.name) === n; })) e = t + ' is already in the chart'; seen[n] = 1; }); return e;
    }
    function chk() { var b = q(md, '[data-act="mok"]'), e = bad(), n = names().length; b.disabled = busy || !!e; b.title = e; b.textContent = n > 1 ? 'Add ' + n : 'Add'; K.clearErr(md); if (/already|twice/.test(e)) K.setErr(md, 'og', e); }
    function more() { T.push(''); paint(T.length - 1); }
    md.addEventListener('input', function (e) { var x = /^ogx_(\d+)$/.exec(e.target.name || ''); if (x) { T[+x[1]] = e.target.value; chk(); } });
    md.addEventListener('click', function (e) { var b = e.target.closest('[data-og]'); if (!b || busy) return; if (b.dataset.og === 'more') more(); else { T.splice(+b.dataset.i, 1); paint(Math.max(0, +b.dataset.i - 1)); } });
    md.addEventListener('keydown', function (e) { if (e.key === 'Enter' && /^ogx_/.test(e.target.name || '')) { e.preventDefault(); e.stopPropagation(); if (e.target.value.trim()) more(); } });
    K.UI.mok = function () {
      if (busy) return false; if (bad()) { K.setErr(md, 'og', bad()); return false; }
      var l = names(), done = []; busy = true; chk();
      l.reduce(function (p, t) { return p.then(function () { return post(k, up, t); }).then(function (r) { done.push(t); if (k !== 'po') OPEN[k + ':' + r.id] = true; }); }, Promise.resolve()).then(null, function (e) { return e || {}; }).then(function (err) {
        var failed = err && err !== undefined && done.length < l.length;
        if (done.length) K.audit('Organization chart: added ' + (done.length > 1 ? many : low(k)) + ' ' + done.join(', ') + (up ? ' in ' + path(up) : ''));
        if (up) OPEN[up.key] = true;
        return (done.length ? again(k, up || {}) : Promise.resolve()).then(function () {
          if (k === 'co') S.cos.filter(function (c) { return done.indexOf(c.name) >= 0; }).forEach(function (c) { fill(mk('co', c, up)); });
        }).then(function () {
          draw();
          if (failed) { T = l.slice(done.length); busy = false; if (document.contains(md)) { paint(0); K.setErr(md, 'og', (done.length ? done.length + ' added. ' : '') + ((err && err.message) || 'Could not save. Try again.')); } return; }
          if (K.MD === md) K.closeModal(); K.toast(done.length > 1 ? done.length + ' ' + many + ' added' : done[0] + ' added'); if (up) view(up.key);
        });
      }).catch(function (e) { busy = false; if (K.MD === md) K.closeModal(); fail(e); });
      return false;
    };
    paint(0);
  }

  /* ---------- three dots on a card: edit the name, delete ---------- */
  function edit(x) {
    var k = x.k, busy = false, subs = k === 'po' ? S.su[x.de] || [] : [], was = x.up && x.up.k === 'su' ? x.up.id : '';
    K.modal('Edit ' + low(k), K.field(lv(k)[1] + ' name', K.inp('ogn', x.name, 'text', 'maxlength="100" autocomplete="off"'), true) + (subs.length ? K.field('Sub-department', '<select class="hx-select" name="ogs"><option value="">None</option>' + subs.map(function (y) { return '<option value="' + esc(y.id) + '"' + (y.id === was ? ' selected' : '') + '>' + esc(y.name) + '</option>'; }).join('') + '</select>') : '') + '<span class="hx-err" data-err="og"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    var md = K.MD, i = q(md, '[name="ogn"]'), b = q(md, '[data-act="mok"]'); K.enhance(q(md, '.hx-modal'));
    var sl = q(md, '[name="ogs"]'); function to() { return sl ? sl.value : was; }
    function chk() { var t = i.value.trim(); b.disabled = busy || t.length < 2 || (t === x.name && to() === was); } i.addEventListener('input', function () { K.clearErr(md); chk(); }); if (sl) sl.addEventListener('change', function () { K.clearErr(md); chk(); }); chk();
    K.UI.mok = function () {
      var t = i.value.trim(); if (busy || t.length < 2 || (t === x.name && to() === was)) return false;
      if ((k === 'co' ? S.cos : k === 'po' ? (S.po[x.de] || []).filter(function (y) { return (y.sub || '') === to(); }) : (under(x.up || null) || []).filter(function (y) { return !y.k || y.k === k; })).some(function (y) { return y.id !== x.id && norm(y.name) === norm(t); })) { K.setErr(md, 'og', t + ' is already in the chart'); return false; }
      busy = true; chk();
      (k === 'cty' ? under(x).reduce(function (p, c) { return p.then(function () { return api().patch(at('/org', c.id), { country: t }); }); }, Promise.resolve()).then(function () { var m = mine(), n = m.indexOf(x.id); if (n >= 0) m[n] = t; K.save(); if (OPEN[x.key]) OPEN['cty:' + t] = true; }) : api().patch(at(k === 'co' ? '/org' : PATH[k] + x.id, x.co), k === 'po' ? { name: t, subDepartmentId: to() || null } : { name: t }))
        .then(function () { var co = (S.cos.find(function (c) { return c.id === x.co; }) || {}).name; if (t !== x.name && window.HXTREE.rename(k, x.name, t, { co: k === 'co' || k === 'cty' ? '' : co, br: anc(x, 'br'), de: anc(x, 'de') }, K.DB)) K.save(); K.audit('Organization chart: ' + low(k) + ' ' + x.name + (t === x.name ? ' moved to ' + ((subs.find(function (y) { return y.id === to(); }) || {}).name || 'the department') : ' renamed to ' + t)); if (k === 'de' || k === 'su' || k === 'po') { delete W['em' + x.co]; people(x.co).then(draw, function () {}); } if (K.MD === md) K.closeModal(); K.toast('Changes saved'); return again(k, x); })
        .catch(function (e) { busy = false; if (document.contains(md)) { K.setErr(md, 'og', (e && e.message) || 'Could not save. Try again.'); chk(); } });
      return false;
    };
  }
  function things(u) { var a = u.filter(function (y) { return y.k === 'su'; }).length, b = u.length - a; return [a ? plural(a, 'sub-department', 'sub-departments') : '', b ? plural(b, 'position', 'positions') : ''].filter(Boolean).join(' and '); }
  function del(x) {
    var k = x.k, u = under(x) || [], n = k === 'de' || k === 'su' || k === 'po' ? (staff(x) || []).length : 0, s = u.length;
    if (n || s) {
      K.modal('Cannot delete ' + low(k), '<p class="hx-help">' + esc(x.name + ' still has ' + (n ? plural(n, 'employee', 'employees') + '. Move ' + (n === 1 ? 'this employee' : 'them') + ' to another ' + low(k) : (k === 'de' ? things(u) : plural(s, low(kid(k)), lv(kid(k))[2])) + (k === 'cty' ? '. A country with companies cannot be deleted' : '. Delete ' + (s === 1 ? 'it' : 'them') + ' first')) + (n ? ' first.' : '.')) + '</p>', '<button class="hx-btn" data-act="mclose">Close</button>'); return;
    }
    K.confirmBox('Delete ' + low(k) + '?', x.name + ' will be removed from the organization chart and from every form. This cannot be undone.', 'Delete', function () {
      var md = K.MD; (k === 'cty' ? Promise.resolve().then(function () { K.DB.orgCountries = mine().filter(function (c) { return c !== x.id; }); K.save(); }) : api().del(at(PATH[k] + x.id, x.co))).then(function () {
        K.audit('Organization chart: ' + low(k) + ' ' + x.name + ' deleted'); if (K.MD === md) K.closeModal(); K.toast(x.name + ' deleted'); delete OPEN[x.key]; return again(k, x);
      }).catch(function (e) { if (K.MD === md) K.closeModal(); K.toast((e && e.message) || 'Could not delete. Try again.', true); });
      return false;
    }, true);
  }
  function dots(b, x) {
    var k = x.k, go = function () { K.menu(b, (kid(k) ? [kid(k)] : []).map(function (c) { return { label: 'Add ' + lv(c)[2], fn: function () { add(c, x); } }; }).concat([{ label: 'Edit name', fn: function () { edit(x); } }], k === 'co' ? [] : [{ label: 'Delete', danger: true, fn: function () { del(x); } }])); };
    if (under(x)) go(); else fill(x).then(go, go);
  }
  K.ACTIONS.ogNew = function () { if (S.cos) add('cty', null); };
  window.HXORG = { html: function () { setTimeout(start, 0); return '<section class="hx-sec og-s"><div class="hx-sec-h"><p class="hx-sec-t">Organization Chart</p><div class="og-hd"><button type="button" class="hx-btn og-xa">Expand all</button><div class="og-z" role="group" aria-label="Zoom"><button type="button" data-z="-10" aria-label="Zoom out">−</button><b>' + Math.round(S.zoom * 100) + '%</b><button type="button" data-z="10" aria-label="Zoom in">+</button></div><button class="hx-btn pri" data-act="ogNew">+ Add country</button></div></div><div class="hx-sec-b"><div id="og" class="og" tabindex="0" aria-label="Organization chart"></div></div></section>'; } };
})();
