/* HRMS add-on: Asset Management (register, issue and return, accommodation, maintenance, audit), Admin Expenses lists
   and the add-on data shown on the app's Employee Profile page. Uses the core through window.__HXK. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K || !K.vac) { console.error('[Assets] core not loaded'); return; }
  var esc = K.esc, field = K.field, inp = K.inp, sel = K.sel, fmt = K.fmt, money = K.money, A = K.ACTIONS, C = K.CHANGES, I = K.INPUTS, norm = K.norm, days = K.daysUntil;
  function DB() { return K.DB; }
  function now() { return K.iso(K.today()); }
  function plus(n) { var d = K.today(); d.setDate(d.getDate() + n); return K.iso(d); }
  function chip(t, c) { return '<span class="hx-chip ' + (c || 'c-gray') + '">' + esc(t) + '</span>'; }
  function blank(v) { return v == null || String(v).trim() === '' ? '-' : String(v); }
  function dOr(v) { return v ? fmt(v) : '-'; }
  function nid(p) { var s = DB().seq; s[p] = (s[p] || 0) + 1; return (p === 'EXPA' ? 'EXP' : p) + '-' + String(s[p]).padStart(4, '0'); }
  function emp(id) { return DB().employees.find(function (e) { return e.id === id; }); }
  function ename(id) { var e = emp(id); return e ? e.name : id || '-'; }
  function asset(tag) { function me(a) { return a.tag === tag; } return DB().assets.find(me) || (DB().deletedAssets || []).find(me); }
  function log(a, t) { a.history.push({ date: now(), text: t }); }
  function mov(a) { return a.category === 'Movable'; }
  function diff(a, b) { function p(s) { s = String(s).slice(0, 10).split('-'); return Date.UTC(+s[0], s[1] - 1, +s[2]); } return Math.max(0, Math.round((p(b) - p(a)) / 864e5)); }
  function issueOf(tag) { return DB().issues.find(function (i) { return i.asset === tag && i.active; }); }
  function live(i) { return i ? i.custodians.filter(function (c) { return !c.to; }) : []; }
  function holders(tag) { return live(issueOf(tag)); }
  function names(l) { return l.map(function (c) { return ename(c.emp); }).join(', '); }
  function due(a) { if (!a.interval || a.unit !== 'days') return null; var p = String(a.lastService || a.date).split('-'), d = new Date(+p[0], p[1] - 1, +p[2]); d.setDate(d.getDate() + +a.interval); return K.iso(d); }
  var ACOL = { 'Under maintenance': 'c-amber', Disposed: 'c-gray', 'In stock': 'c-green', Vacant: 'c-green' }, MCOL = { Requested: 'c-amber', Approved: 'c-blue', 'In progress': 'c-purple', Completed: 'c-green', Closed: 'c-gray', Rejected: 'c-red' };
  function ast(s) { return chip(s, ACOL[s] || 'c-blue'); }
  function mst(s) { return chip(s, MCOL[s]); }
  function prio(p) { return chip(p, p === 'High' ? 'c-red' : p === 'Medium' ? 'c-amber' : 'c-gray'); }
  function svc(a) { if (!a.interval) return '-'; if (a.unit === 'km') return 'Every ' + a.interval + ' km'; var n = days(due(a)); return fmt(due(a)) + (n < 0 ? ' ' + chip('Overdue', 'c-red') : n <= 7 ? ' ' + chip('Due soon', 'c-amber') : ''); }

  /* people who joined through Onboarding are employees everywhere */
  function sync() {
    var ch = false;
    DB().cases.forEach(function (cs) {
      if (cs.stage !== 'Joined' || cs.exception) return; var c = K.caseCand(cs), v = K.caseVac(cs); if (!c.empId || emp(c.empId)) return;
      DB().employees.push({ id: c.empId, name: K.cname(c), company: v.company || '', site: cs.arrival.site || v.site || '', dept: v.dept || '', designation: v.position || '', status: 'Active', caseId: cs.id }); ch = true;
    });
    if (ch) K.save();
  }

  /* employees of the company open in the top bar, from the app itself */
  var RM = { at: '', list: [], busy: false };
  async function remote() {
    var api = window.HRMS_API; if (!api || !api.get || RM.busy) return; var cid = api.companyId && api.companyId(); if (!cid || RM.at === cid || Date.now() - (RM.fail || 0) < 3e5) return; RM.busy = true;
    try {
      var cos = [], q = encodeURIComponent; try { cos = await api.companies() || []; } catch (e) {}
      var co = (cos.find(function (x) { return (x.id || x.companyId) === cid; }) || {}), coName = co.name || co.companyName || '';
      var br = ((await api.get('org/branches?limit=25')) || {}).branches || [], ct = ((await api.get('org/worker-categories?limit=25')) || {}).workerCategories || [], out = [], seen = {};
      for (var b = 0; b < br.length; b++) for (var c = 0; c < ct.length; c++) {
        var cur = '';
        for (var n = 0; n < 8; n++) {
          var r = await api.get('employees?limit=25&branchId=' + q(br[b].id) + '&workerCategoryId=' + q(ct[c].id) + (cur ? '&cursor=' + q(cur) : ''));
          ((r && (r.employees || r.items)) || []).forEach(function (x) {
            function nm(v) { return v && typeof v === 'object' ? v.name || '' : v || ''; }
            var id = x.newEmployeeId || x.employeeCode || x.employeeId || '', name = String(x.name || x.fullName || [x.firstName, x.middleName, x.lastName].filter(Boolean).join(' ')).trim(); if (!id || !name || seen[id]) return; seen[id] = 1;
            out.push({ id: id, name: name, company: coName, site: br[b].name || '', dept: x.departmentName || nm(x.department), designation: x.positionName || nm(x.position) || x.designation || '', status: 'Active', pid: x.personId || x.id || '' });
          });
          cur = r && r.hasMore && r.nextCursor; if (!cur) break;
        }
      }
      RM.list = out; RM.at = cid;
    } catch (e) { RM.fail = Date.now(); console.warn('[Assets] employees could not be loaded', e); } finally { RM.busy = false; }
  }
  function people() { var ids = {}; return DB().employees.concat(RM.list).filter(function (e) { if (ids[e.id] || e.status === 'Exited') return false; ids[e.id] = 1; return true; }); }
  function keepEmp(id) { if (emp(id)) return; var r = RM.list.find(function (x) { return x.id === id; }); if (r) DB().employees.push(Object.assign({}, r)); }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }
  function empOpts() { return people().map(function (e) { return [e.id, e.name + ' (' + e.id + ')']; }); }

  /* cost of a shared asset: who pays how much on a given date */
  function split(tag, date) {
    var i = DB().issues.filter(function (x) { return x.asset === tag; }).slice().reverse().find(function (x) { return x.custodians.some(function (c) { return c.from <= date && (!c.to || c.to >= date); }); }); if (!i) return [];
    var cu = i.custodians.filter(function (c) { return c.from <= date && (!c.to || c.to >= date); }), w = cu.map(function (c) { return i.split === 'By days (pro-rata)' ? Math.max(1, diff(c.from, date)) : +c.share || 0; }), t = w.reduce(function (a, b) { return a + b; }, 0) || 1, left = 100;
    var out = cu.map(function (c, n) { var s = Math.floor(w[n] / t * 100); left -= s; return { emp: c.emp, share: s, primary: c.emp === i.primary }; }), p = out.find(function (o) { return o.primary; }) || out[0]; if (p) p.share += left; return out;
  }
  function partsOf(m) { if (m.bearer === 'Employee') return [{ emp: m.payer || m.by, share: 100 }]; if (m.bearer === 'Shared employees') return m.splitSnapshot || split(m.asset, m.date); return []; }
  function shareAmt(total, parts) { var left = Math.round(total * 100), out = parts.map(function (p) { var v = Math.floor(total * p.share); left -= v; return v; }); if (out.length) out[0] += left; return out.map(function (v) { return v / 100; }); }
  function cost(m) { return +m.act || 0; }

  /* ---------- list helpers ---------- */
  function table(h, rows, act) { return '<table class="hx-table"' + (act ? '' : ' data-sl="1"') + '><thead><tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + (act === 2 ? '<th></th>' : '') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>'; }
  function box(h, rows, none, act) { return rows.length ? '<div class="sl-tbl">' + table(h, rows, act) + '</div>' : '<p class="cpx-none">' + none + '</p>'; }
  function row(act, id, cells, menu) { return '<tr' + (act ? ' class="click" data-act="' + act + '" data-id="' + esc(id) + '"' : '') + '>' + cells.map(function (c) { return '<td>' + c + '</td>'; }).join('') + (menu ? '<td><button class="hx-dots" data-act="' + menu + '" data-id="' + esc(id) + '" aria-label="Actions">&middot;&middot;&middot;</button></td>' : '') + '</tr>'; }
  function sec(title, list, tabs, tools, html, chips) { return '<section class="hx-sec" data-list="' + list + '"><div class="hx-sec-h"><p class="hx-sec-t">' + title + '</p>' + (chips || '') + (tabs || '') + '</div><div class="hx-sec-b">' + (tools ? '<div class="hx-toolbar">' + tools + '</div>' : '') + html + '</div></section>'; }
  function tabs(act, cur, l) { return '<div class="hx-tabs" role="tablist">' + l.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === cur) + '" class="hx-tab' + (t[0] === cur ? ' on' : '') + '" data-act="' + act + '" data-v="' + t[0] + '">' + esc(t[1]) + (t[2] == null ? '' : ' (' + t[2] + ')') + '</button>'; }).join('') + '</div>'; }
  function none(t) { return '<div class="hx-empty">' + t + '</div>'; }
  function search(key, ph) { return '<input class="hx-input" placeholder="' + ph + '" value="' + esc(S[key]) + '" data-inp="as_' + key + '">'; }
  function filt(key, list, all) { return '<select class="hx-select" data-chg="as_' + key + '">' + K.opts(list, S[key], all) + '</select>'; }
  function hit(key, a) { return !S[key] || norm(a.join(' ')).indexOf(norm(S[key])) >= 0; }
  function code(v) { return esc(v); }

  var S = { tab: 'register', cat: '', q: '', status: '', type: '', company: '', tt: '', tq: '', tsplit: '', rq: '', rst: '', mtab: 'Open', mq: '', mpr: '', mbear: '', aq: '', ast: '' };
  ['q', 'tq', 'rq', 'mq', 'aq'].forEach(function (k) { I['as_' + k] = function (t) { S[k] = t.value; var p = t.selectionStart; K.render(); var n = K.ROOT.querySelector('[data-inp="as_' + k + '"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } }; });
  ['status', 'type', 'company', 'tsplit', 'rst', 'mpr', 'mbear', 'ast'].forEach(function (k) { C['as_' + k] = function (t) { S[k] = t.value; K.render(); }; });
  A.asCat = function (b) { S.cat = b.dataset.v; S.type = ''; K.render(); };
  A.asTt = function (b) { S.tt = b.dataset.v; K.render(); };
  A.mtab = function (b) { S.mtab = b.dataset.v; K.render(); };
  A.atab = function (b) { S.tab = b.dataset.v; try { history.replaceState(null, '', '#/assets/' + S.tab); } catch (e) { location.hash = '#/assets/' + S.tab; } K.render(); };

  var NAV = [['register', 'Asset register'], ['issue-return', 'Issue and return'], ['accommodation', 'Accommodation'], ['maintenance', 'Maintenance'], ['audit', 'Asset audit']];
  function render() {
    sync(); auto(); var sub = K.subFromHash(); if (NAV.some(function (n) { return n[0] === sub; })) S.tab = sub;
    var add = { register: ['astNew', 'Add asset'], 'issue-return': ['trnNew', 'Issue / allocate'], accommodation: ['astNewRoom', 'Add room / unit'], maintenance: ['mntNew', 'Maintenance request'], audit: ['audNew', 'Asset audit'] }[S.tab];
    return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">Asset Management</p><p class="hx-title">' + 'All companies' + '</p></div><div class="hx-actions"><button class="hx-btn pri" data-act="' + add[0] + '">+ ' + add[1] + '</button></div></div><div class="hx-body"><aside class="hx-side"><p class="hx-side-t">Asset Management</p>' + NAV.map(function (n) { return '<button class="' + (n[0] === S.tab ? 'on' : '') + '" data-act="atab" data-v="' + n[0] + '">' + n[1] + '</button>'; }).join('') + '</aside>' + { register: register, 'issue-return': issues, accommodation: rooms, maintenance: maint, audit: audits }[S.tab]() + '</div>';
  }
  /* a service request is created by itself when the interval is reached */
  function auto() {
    var ch = false; DB().assets.forEach(function (a) {
      if (a.status === 'Disposed' || !due(a) || days(due(a)) > 7 || DB().maint.some(function (m) { return m.asset === a.tag && ['Requested', 'Approved', 'In progress'].indexOf(m.status) >= 0; })) return;
      DB().maint.push({ id: nid('MNT'), asset: a.tag, type: 'Scheduled service', by: 'System', date: now(), problem: 'Service interval of ' + a.interval + ' days reached', photos: '', priority: 'Medium', vendor: '', est: '', act: '', invoice: '', start: '', end: '', bearer: 'Company', recovery: '', nextService: '', status: 'Requested', prevStatus: a.status, auto: true, history: [{ date: now(), text: 'Created automatically from the service interval' }] }); ch = true;
    }); if (ch) K.save();
  }

  /* ---------- asset photos: kept in this browser (IndexedDB), shown in the lists, cards and details ---------- */
  var PH = {}, PDB = null, IMG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4zM4 16l4.500-4.500 3.500 3.500 3-3 5 5M15.500 9.500v.01"/></svg>';
  function store(mode, fn) { if (!PDB) return; try { fn(PDB.transaction('p', mode).objectStore('p')); } catch (e) { console.warn('[Assets] photos', e); } }
  try { var rq = indexedDB.open('hx-photos', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('p'); }; rq.onsuccess = function () { PDB = rq.result; store('readonly', function (o) { var c = o.openCursor(); c.onsuccess = function () { var x = c.result; if (x) { PH[x.key] = x.value; x.continue(); } else if (Object.keys(PH).length && K.ROUTE === 'assets' && !K.OV) K.render(); }; }); }; } catch (e) {}
  function keepPhoto(tag, d) { if (d) { PH[tag] = d; store('readwrite', function (o) { o.put(d, tag); }); } else { delete PH[tag]; store('readwrite', function (o) { o.delete(tag); }); } }
  function thumb(tag) { return PH[tag] ? '<button type="button" class="as-th" data-act="astPhoto" data-id="' + esc(tag) + '" aria-label="Open photo"><img src="' + PH[tag] + '" alt=""></button>' : '<span class="as-th no">' + IMG + '</span>'; }
  function named(a) { return '<span class="as-nm">' + thumb(a.tag) + '<b>' + esc(a.desc || a.type || '-') + '</b></span>'; }
  A.astPhoto = function (b, e) { if (e) e.stopPropagation(); if (PH[b.dataset.id]) big(PH[b.dataset.id], (asset(b.dataset.id) || {}).desc); };
  function big(src, name) {
    var w = document.createElement('div'); w.className = 'as-lb hx'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Photo'); w.innerHTML = '<figure><img src="' + src + '" alt="' + esc(name || 'Asset') + '"><figcaption>' + esc(name || '') + '</figcaption></figure><button type="button" aria-label="Close">&times;</button>';
    function off() { w.remove(); window.removeEventListener('keydown', key, true); } function key(e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); off(); } }
    w.addEventListener('mousedown', function (e) { e.stopPropagation(); }); w.addEventListener('click', function (e) { e.stopPropagation(); if (!e.target.closest('img')) off(); }); window.addEventListener('keydown', key, true); document.body.appendChild(w); w.querySelector('button').focus();
  }
  function shrink(file, fn) { var u = URL.createObjectURL(file), i = new Image(); i.onload = function () { var k = Math.min(1, 1000 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); fn(c.toDataURL('image/jpeg', 0.82)); }; i.onerror = function () { URL.revokeObjectURL(u); K.toast('This file is not a photo', true); }; i.src = u; }
  function photoBox() { var o = K.OV.querySelector('#as-photo'); o.innerHTML = F.photo ? '<button type="button" class="as-ph" data-act="astFormPhoto" aria-label="Open photo"><img src="' + F.photo + '" alt=""></button><span><b>Asset photo</b><small>Shown next to the name in every list</small></span><button type="button" class="hx-btn sm" data-act="astPick">Change</button><button type="button" class="sl-bin" data-act="astPhotoDel" aria-label="Remove photo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg></button>' : '<button type="button" class="as-up" data-act="astPick">' + IMG + '<span><b>Upload photo</b><small>JPG or PNG, shown next to the name</small></span></button>'; }
  A.astPick = function () { var f = document.createElement('input'), me = F; f.type = 'file'; f.accept = 'image/*'; f.onchange = function () { if (f.files[0]) shrink(f.files[0], function (d) { if (F !== me) return; F.photo = d; photoBox(); }); }; f.click(); };
  A.astPhotoDel = function () { F.photo = ''; photoBox(); };
  A.astFormPhoto = function () { big(F.photo, 'Asset photo'); };

  /* ---------- choose an asset: category, then type, then the asset. Used by every form of this module ---------- */
  var PK = null;
  function picker(tag, list, then) {
    var a = asset(tag); PK = { list: list, then: then };
    return '<div class="hx-grid2">' + field('Category', sel('pcat', ['Movable', 'Immovable'], a ? a.category : '', 'Select', 'data-chg="pkCat"'), true) + field('Asset type', sel('ptype', uniq(list.filter(function (x) { return !a || x.category === a.category; }).map(function (x) { return x.type; })), a ? a.type : '', 'Select', 'data-chg="pkType"'), true) + '</div>' + field('Asset', sel('asset', pkOpts(list, a && a.category, a && a.type), tag, 'Select', 'data-chg="pkAst"'), true) + '<div id="as-card">' + (a ? card(a) : '') + '</div>';
  }
  function pkOpts(l, c, t) { return l.filter(function (x) { return (!c || x.category === c) && (!t || x.type === t); }).map(function (x) { return [x.tag, (x.desc || x.type) + ' (' + x.tag + ')']; }); }
  function card(a) { var h = holders(a.tag); return '<div class="as-card">' + thumb(a.tag) + '<span><b>' + esc(a.desc || a.type) + '</b><small>' + esc([a.tag, a.serial || a.reg || a.address, a.company, a.site].filter(Boolean).join(' · ')) + '</small>' + (h.length ? '<small>With ' + esc(names(h)) + '</small>' : '') + '</span>' + ast(a.status) + '</div>'; }
  function pkSet(n, l, v, ph) { K.OV.querySelector('[name="' + n + '"]').innerHTML = K.opts(l, v, ph + '*'); }
  function pkGet(n) { return K.OV.querySelector('[name="' + n + '"]').value; }
  function pkDraw() {
    var c = pkGet('pcat'), t = pkGet('ptype'), v = pkGet('asset'), ty = uniq(PK.list.filter(function (x) { return !c || x.category === c; }).map(function (x) { return x.type; })); if (ty.indexOf(t) < 0) t = '';
    var o = pkOpts(PK.list, c, t); if (!o.some(function (x) { return x[0] === v; })) v = ''; pkSet('ptype', ty, t, 'Asset type'); pkSet('asset', o, v, 'Asset'); var a = asset(v);
    K.OV.querySelector('#as-card').innerHTML = a ? card(a) : (c || t) && !o.length ? '<p class="cpx-none">No asset is available here. Add it in the Asset register first.</p>' : ''; K.enhance(K.OV); if (PK.then) PK.then(a);
  }
  C.pkCat = function () { pkDraw(); }; C.pkType = function () { if (!pkGet('pcat')) { var x = PK.list.find(function (y) { return y.type === pkGet('ptype'); }); if (x) K.OV.querySelector('[name="pcat"]').value = x.category; } pkDraw(); };
  C.pkAst = function (t) { var a = asset(t.value); if (a) { K.OV.querySelector('[name="pcat"]').value = a.category; pkSet('ptype', uniq(PK.list.filter(function (x) { return x.category === a.category; }).map(function (x) { return x.type; })), a.type, 'Asset type'); } pkDraw(); };

  /* ---------- asset register ---------- */
  function register() {
    var all = DB().assets.filter(function (a) { return window.HXCO.ok(a.company); }), m = all.filter(mov).length, types = uniq(all.filter(function (a) { return !S.cat || a.category === S.cat; }).map(function (a) { return a.type; }));
    var list = all.filter(function (a) { return (!S.cat || a.category === S.cat) && (!S.status || a.status === S.status) && (!S.type || a.type === S.type) && window.HXCO.ok(a.company) && hit('q', [a.tag, a.desc, a.type, names(holders(a.tag))]); });
    return sec('Asset register', 'Asset List', tabs('asCat', S.cat, [['', 'All', all.length], ['Movable', 'Movable', m], ['Immovable', 'Immovable', all.length - m]]), search('q', 'Search ID, asset, employee') + filt('type', types, 'All types') + filt('status', ['In stock', 'Issued', 'Vacant', 'Occupied', 'Under maintenance', 'Transferred', 'Disposed'], 'All statuses') + window.HXCO.sel(),
      list.length ? table(['Asset ID', 'Asset'].concat(S.cat ? [] : ['Category'], ['Type', 'Company', 'Site', 'Assigned to', 'Condition', 'Status', 'Next service']), list.map(function (a) {
        return row('astView', a.tag, [code(a.tag), named(a)].concat(S.cat ? [] : [chip(a.category, mov(a) ? 'c-navy' : 'c-purple')], [esc(a.type), esc(a.company), esc(a.site), esc(names(holders(a.tag)) || '-'), esc(a.condition), ast(a.status), svc(a)]), 'astMenu');
      }), 2) : none('No assets match these filters.'));
  }
  function room(a) { return !+a.capacity || holders(a.tag).length < +a.capacity; }
  function canAdd(a) { return a.status !== 'Under maintenance' && a.status !== 'Disposed' && room(a); }
  function verbs(a) { return mov(a) ? ['Issue asset', 'Return asset'] : ['Allocate', 'Vacate']; }
  function astItems(a, noView) {
    var h = holders(a.tag), v = verbs(a), out = noView ? [] : [{ label: 'View', fn: function () { astView(a.tag); } }]; var del = { label: 'Delete', danger: true, fn: function () { delAsset(a); } }; if (a.status === 'Disposed') return out.concat(del);
    out.push({ label: 'Edit', fn: function () { UPV = false; astForm(a); } });
    if (canAdd(a)) out.push({ label: h.length ? 'Add employee' : v[0], fn: function () { trnForm(a.tag); } });
    if (h.length) out.push({ label: v[1], fn: function () { trnReturn(a); } });
    out.push({ label: 'Maintenance request', fn: function () { mntForm(a.tag); } });
    if (!h.length && a.status !== 'Under maintenance') out.push({ label: 'Dispose', danger: true, fn: function () { K.confirmBox('Dispose ' + a.tag + '?', 'A disposed asset cannot be issued or sent for maintenance.', 'Dispose', function () { a.status = 'Disposed'; log(a, 'Disposed'); K.audit('Disposed ' + a.tag); done(a); K.toast('Asset disposed'); }); } });
    out.push(del); return out;
  }
  /* an asset that somebody has is taken back first; its old transactions and costs stay readable */
  function delAsset(a) {
    var h = holders(a.tag), D = DB(), op = D.maint.filter(function (m) { return m.asset === a.tag && ['Requested', 'Approved', 'In progress'].indexOf(m.status) >= 0; });
    K.confirmBox(h.length ? 'This asset is assigned. Delete it?' : 'Delete ' + (a.desc || a.tag) + '?', (h.length ? (a.desc || a.tag) + ' (' + a.tag + ') is with ' + names(h) + ' right now. If you delete it, it will be taken back from ' + (h.length > 1 ? 'them' : 'this employee') + ' and removed from all lists.' : a.tag + ' will be removed from all lists. Its past records stay with the employees.') + (op.length ? ' ' + op.length + (op.length === 1 ? ' open maintenance request' : ' open maintenance requests') + ' will be closed.' : ''), 'Delete', function () {
      var i = issueOf(a.tag); if (i) { live(i).forEach(function (c) { c.to = now(); c.retCond = a.condition; }); i.active = false; }
      op.forEach(function (m) { m.status = 'Rejected'; m.history.push({ date: now(), text: 'Closed, the asset was deleted' }); });
      log(a, 'Deleted'); D.assets.splice(D.assets.indexOf(a), 1); (D.deletedAssets = D.deletedAssets || []).push(a); K.audit('Deleted ' + a.tag); K.closeOverlay(); K.save(); K.render(); K.toast('Asset deleted');
    }, true);
  }
  A.astDel = function (b) { delAsset(asset(b.dataset.id)); };
  /* after a change: refresh the list, and the details page if it is open */
  function done(a) { var open = K.OV && K.OV.classList.contains('sl-page') && K.OV.dataset.rec; K.save(); K.render(); if (open) again(open); }
  function again(id) { if (/^AST/.test(id)) astView(id); else if (/^TRN/.test(id)) trnView(id); else if (/^MNT/.test(id)) mntView(id); else if (/^AUD/.test(id)) audView(id); else if (/^(EXP)/.test(id)) expView(id); else if (/^REC/.test(id)) recView(id); }
  function open(id, title, body, foot) { K.drawer(esc(title), id, body, foot || '<span hidden data-id="' + id + '"></span>'); K.OV.dataset.rec = id; }
  A.astMenu = function (b, e) { e.stopPropagation(); K.menu(b, astItems(asset(b.dataset.id))); };
  A.astNew = function () { astForm(null); };
  A.astNewRoom = function () { astForm(null, { category: 'Immovable', type: 'Unit / Room', shareable: true, room: true }); };
  A.astView = function (b) { astView(b.dataset.id); };
  var UPV = false; A.astEditFrom = function (b) { UPV = true; astForm(asset(b.dataset.id)); };

  var F = {};
  function isRoom(x) { return x.type === 'Unit / Room' || x.type === 'Building'; }
  function astForm(a, pre) {
    var ph = pre && 'photo' in pre ? pre.photo : a ? PH[a.tag] || '' : '', rm = a ? S.tab === 'accommodation' && isRoom(a) : pre ? !!pre.room : false;
    var x = Object.assign({ tag: '', category: S.cat || 'Movable', type: '', desc: '', serial: '', reg: '', address: '', parent: '', capacity: '', date: now(), cost: '', company: '', site: '', location: '', condition: 'New', status: '', shareable: false, interval: '', unit: 'days' }, a || {}, pre || {});
    var m = x.category === 'Movable', ss = m ? ['In stock', 'Issued', 'Under maintenance', 'Transferred', 'Disposed'] : ['Vacant', 'Occupied', 'Under maintenance', 'Disposed'], G = '<div class="hx-grid2">', E = '</div>';
    var blds = DB().assets.filter(function (y) { return y.type === 'Building' && y.status !== 'Disposed' && (!a || y.tag !== a.tag); }).map(function (y) { return [y.tag, y.desc + ' (' + y.tag + ')']; });
    var body = '<div class="hx-field sl-full" id="as-photo"></div>' +
      (rm ? '<input type="hidden" name="category" value="Immovable">' + G + field('Room type', sel('type', ['Unit / Room', 'Building'], x.type, null, 'data-chg="artf"'), true) + field(x.type === 'Building' ? 'Building name' : 'Room name / no.', inp('desc', x.desc), true) + E
        : G + field('Category', sel('category', ['Movable', 'Immovable'], x.category, null, 'data-chg="acatf"'), true) + field('Asset type', sel('type', DB().masters.assets.types[x.category], x.type, 'Select', m ? '' : 'data-chg="artf"'), true) + E + field('Asset name / model', inp('desc', x.desc), true)) +
      (m ? G + field('Serial no.', inp('serial', x.serial)) + field('Registration no.', inp('reg', x.reg)) + E : (x.type === 'Unit / Room' ? field('Building', sel('parent', blds, x.parent, 'Not part of a building', 'data-chg="abld"')) : '') + G + field('Address / unit no.', inp('address', x.address), true) + field('Capacity (people)', inp('capacity', x.capacity, 'number', 'min="0"'), rm && x.type !== 'Building') + E) +
      G + field('Company', sel('company', uniq(K.M.companies.concat([x.company])), x.company, 'Select', 'data-chg="acof"'), true) + field('Site', sel('site', uniq((K.M.sites[x.company] || []).concat([x.site])), x.site, 'Select'), true) + E +
      G + field('Purchase date', inp('date', x.date, 'date'), !rm) + field('Purchase cost (USD)', inp('cost', x.cost, 'number'), !rm) + E +
      G + field('Condition', sel('condition', DB().masters.assets.conditions, x.condition), true) + (a ? field('Status', sel('status', ss, x.status || ss[0]), true) : field('Location', inp('location', x.location))) + E + (a ? field('Location', inp('location', x.location)) : '') +
      G + field('Service interval', inp('interval', x.interval, 'number')) + field('Interval unit', sel('unit', ['days', 'km'], x.unit)) + E +
      (rm ? '<input type="checkbox" name="shareable" checked hidden>' : '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="shareable"' + (x.shareable ? ' checked' : '') + '> More than one employee can use it</label></div>');
    K.drawer(a ? 'Edit ' + esc(a.desc || a.tag) : rm ? 'Add room / unit' : 'Add asset', '', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="astSave">' + (a ? 'Save' : 'Create') + '</button>'); F = { a: a, x: x, room: rm, photo: ph }; photoBox();
  }
  function reform(o) { var f = form(); astForm(F.a, Object.assign({}, F.x, f, { room: F.room, photo: F.photo }, o)); }
  C.artf = function (t) { reform({ type: t.value }); };
  /* a room inside a building takes the company, site and address of that building */
  C.abld = function (t) { var b = asset(t.value); if (b) reform({ parent: b.tag, company: b.company, site: b.site, address: form().address || b.address }); };
  function form() { return K.formData(K.OV.querySelector('.hx-drawer-b')); }
  function need(scope, f, l) { var ok = true; l.forEach(function (p) { if (!String(f[p[0]] == null ? '' : f[p[0]]).trim()) { K.setErr(scope, p[1], 'Required'); ok = false; } }); return ok; }
  C.acatf = function (t) { reform({ category: t.value, type: '', status: '' }); };
  C.acof = function (t) { K.OV.querySelector('[name="site"]').innerHTML = K.opts(K.M.sites[t.value] || [], '', 'Site*'); K.enhance(K.OV); };
  A.astSave = function () {
    var f = form(), a = F.a; K.clearErr(K.OV); var rm = F.room, ok = need(K.OV, f, (rm ? [['desc', f.type === 'Building' ? 'Building name' : 'Room name / no.']].concat(f.type === 'Building' ? [] : [['capacity', 'Capacity (people)']]) : [['desc', 'Asset name / model'], ['type', 'Asset type'], ['date', 'Purchase date'], ['cost', 'Purchase cost (USD)']]).concat([['company', 'Company'], ['site', 'Site']])); if (f.category === 'Immovable' && !need(K.OV, f, [['address', 'Address / unit no.']])) ok = false; if (!ok) return;
    if (a && holders(a.tag).length && ['In stock', 'Vacant', 'Disposed', 'Transferred'].indexOf(f.status) >= 0) { K.setErr(K.OV, 'Status', (mov(a) ? 'Return' : 'Vacate') + ' it first'); return; }
    if (a && a.status === 'Under maintenance' && f.status !== a.status && DB().maint.some(function (m) { return m.asset === a.tag && m.status === 'In progress'; })) { K.setErr(K.OV, 'Status', 'Complete the open maintenance request first'); return; }
    var t = a || { tag: nid('AST'), history: [{ date: now(), text: 'Asset registered' }], lastService: '', status: f.category === 'Movable' ? 'In stock' : 'Vacant' };
    Object.assign(t, { category: f.category, type: f.type, desc: f.desc, serial: f.serial || '', reg: f.reg || '', address: f.address || '', parent: f.parent || '', capacity: f.capacity || '', date: f.date, cost: +f.cost || 0, company: f.company, site: f.site, location: f.location, condition: f.condition, shareable: !!f.shareable, interval: f.interval, unit: f.unit }); if (f.status) t.status = f.status;
    if (a) log(t, 'Details edited'); else DB().assets.unshift(t);
    if ((PH[t.tag] || '') !== F.photo) keepPhoto(t.tag, F.photo); var back = a && UPV; K.audit((a ? 'Edited ' : 'Added ') + t.tag); K.closeOverlay(); K.save(); K.render(); if (back) astView(t.tag); K.toast((rm ? 'Room' : 'Asset') + (a ? ' saved' : ' added'));
  };

  /* ---------- asset details: everything about one asset ---------- */
  function kv(l) { return '<div class="hx-kv">' + l.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(blank(x[1])) + '</b></div>'; }).join('') + '</div>'; }
  function hist(h) { return '<p class="hx-sub">History</p><div class="hx-list">' + (h || []).slice().reverse().map(function (x) { return '<div class="hx-li"><span>' + esc(x.text) + '</span><span class="hx-help">' + fmt(x.date) + '</span></div>'; }).join('') + '</div>'; }
  var PEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg>', BIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>', VT = { id: '', t: 'details' };
  function icb(act, id, l, svg) { return '<button type="button" class="cpx-pen" data-act="' + act + '" data-id="' + id + '" aria-label="' + l + '" title="' + l + '">' + svg + '</button>'; }
  function th(h, r) { return '<div class="rec-th"><h3>' + h + '</h3><span class="as-r">' + (r || '') + '</span></div>'; }
  function lnk(act, id, l) { return '<button type="button" class="as-lnk" data-act="' + act + '" data-id="' + id + '">' + l + '</button>'; }
  /* same page as the vacancy details: chips on top of the card, one part at a time */
  function parts(id, l) { if (VT.id !== id) VT = { id: id, t: l[0][0] }; var c = l.find(function (x) { return x[0] === VT.t; }) || l[0]; return '<div class="rec-tabs">' + (l.length > 1 ? '<div class="hx-dtabs" role="tablist">' + l.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === c) + '" class="hx-dtab' + (x === c ? ' on' : '') + '" data-act="asPart" data-id="' + id + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + c[2] + '</div>'; }
  A.asPart = function (b) { VT.t = b.dataset.v; again(b.dataset.id); };
  function low(h, r, html) { return '<section><div class="rec-lh"><h3>' + h + '</h3>' + (r || '') + '</div>' + html + '</section>'; }
  function nada(t, b) { return '<div class="rec-none2"><p>' + t + '</p>' + (b || '') + '</div>'; }
  function ini(n) { return esc(String(n).split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
  function person(id, sub, em) { return '<div class="as-p"><i class="av">' + ini(ename(id)) + '</i><span><b>' + esc(ename(id)) + '</b>' + esc(sub) + '</span><em>' + em + '</em></div>'; }
  function astView(tag) {
    var a = asset(tag); if (!a) return; var gone = DB().assets.indexOf(a) < 0, is = issueOf(tag), h = live(is), ms = DB().maint.filter(function (m) { return m.asset === tag; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; }), spent = ms.reduce(function (s, m) { return s + cost(m); }, 0), pay = {}, emps = 0, stay = [];
    ms.forEach(function (m) { if (!cost(m)) return; var p = partsOf(m), am = shareAmt(cost(m), p); p.forEach(function (x, n) { pay[x.emp] = (pay[x.emp] || 0) + am[n]; emps += am[n]; }); });
    DB().issues.filter(function (i) { return i.asset === tag; }).forEach(function (i) { i.custodians.forEach(function (c) { stay.push({ i: i, c: c }); }); }); stay.sort(function (x, y) { return x.c.from < y.c.from ? 1 : -1; });
    var word = mov(a) ? ['Given on', 'Returned on', 'With employee', 'Returned'] : ['Moved in', 'Moved out', 'Staying', 'Moved out'], v = verbs(a), act = a.status !== 'Disposed' && !gone, bld = a.parent && asset(a.parent);
    var info = [['Asset ID', a.tag], ['Type', a.type], ['Company', a.company], ['Site', a.site]].concat(mov(a) ? [['Serial no.', a.serial], ['Registration no.', a.reg]] : [['Address', a.address], ['Capacity', a.capacity ? h.length + ' of ' + a.capacity + ' used' : '']], bld ? [['Building', bld.desc]] : [], [['Condition', a.condition], ['Location', a.location], ['Purchase date', dOr(a.date)], ['Purchase cost', money(a.cost)]]);
    var tb = [['details', 'Details', th('Asset details', act ? icb('astEditFrom', tag, 'Edit asset', PEN) + icb('astDel', tag, 'Delete asset', BIN) : '') + kv(info)],
      ['hist', 'Assignment history' + (stay.length ? ' (' + stay.length + ')' : ''), th('Assignment history') + box(['Transaction ID', 'Employee ID', 'Employee', word[0], word[1], 'Days', 'Share', 'Condition given', 'Condition returned', 'Status'], stay.map(function (x) { var c = x.c; return row('trnView', x.i.id, [code(x.i.id), code(c.emp), '<b>' + esc(ename(c.emp)) + '</b>', fmt(c.from), dOr(c.to), diff(c.from, c.to || now()), c.share + '%', esc(blank(c.cond || x.i.condition)), esc(blank(c.retCond)), c.to ? chip(word[3], 'c-gray') : chip(word[2], 'c-blue')]); }), 'It has not been given to anyone yet.', 1)],
      ['mnt', 'Maintenance' + (ms.length ? ' (' + ms.length + ')' : ''), th('Maintenance', act ? lnk('mntNewFor', tag, '+ New request') : '') + box(['Request ID', 'Request type', 'Problem', 'Reported on', 'Vendor', 'Cost', 'Paid by', 'Who pays how much', 'Status'], ms.map(function (m) { var p = partsOf(m), t = cost(m) || +m.est || 0, am = shareAmt(t, p); return row('mntView', m.id, [code(m.id), '<b>' + esc(m.type) + '</b>', esc(m.problem), fmt(m.date), esc(blank(m.vendor)), cost(m) ? money(cost(m)) : +m.est ? money(m.est) + ' (estimate)' : '-', esc(m.bearer), p.length ? '<span class="as-sp">' + p.map(function (x, n) { return chip(ename(x.emp) + ' ' + x.share + '%' + (t ? ' · ' + money(am[n]) : ''), 'c-navy'); }).join('') + '</span>' : t ? chip('Company 100% · ' + money(t), 'c-gray') : '-', mst(m.status)]); }), 'No maintenance yet.', 1)]];
    var pct = a.cost ? spent / a.cost * 100 : 0, dn = due(a), left = dn ? days(dn) : null;
    var body = '<div class="hx-row">' + chip(a.category, mov(a) ? 'c-navy' : 'c-purple') + ast(gone ? 'Deleted' : a.status) + (h.length > 1 ? chip('Shared by ' + h.length, 'c-blue') : '') + '</div>' +
      (spent > a.cost * DB().masters.assets.replacePct / 100 && a.cost ? '<div class="hx-li" style="background:#FFF4E5;border-color:#fde68a"><b>Maintenance cost is over ' + DB().masters.assets.replacePct + '% of the purchase cost. Consider replacing this asset.</b></div>' : '') + parts(tag, tb) +
      '<div class="rec-low">' + low(mov(a) ? 'With employees now' : 'Staying here now', h.length ? '<em>' + h.length + (a.capacity ? ' of ' + a.capacity : '') + '</em>' : '', h.length ? '<div class="rec-next">' + h.map(function (c) { var e = emp(c.emp) || {}; return person(c.emp, [c.emp, e.designation, 'since ' + fmt(c.from)].filter(Boolean).join(' · '), c.share + '%'); }).join('') + '</div>' : nada('Nobody has it right now.')) +
      low('Cost so far', '', '<div class="as-cost"><p><b>' + money(spent) + '</b><span>spent on maintenance' + (a.cost ? ', ' + (pct < 1 && pct > 0 ? 'under 1' : Math.round(pct)) + '% of the purchase cost' : '') + '</span></p><div class="rec-bar2"><u style="width:' + Math.min(100, pct) + '%"></u></div><div class="as-2"><span>Company paid<b>' + money(Math.round((spent - emps) * 100) / 100) + '</b></span><span>Employees paid<b>' + money(Math.round(emps * 100) / 100) + '</b></span></div></div>') +
      low('Next service', '', a.interval ? '<div class="as-cost"><p><b>' + (a.unit === 'km' ? 'Every ' + a.interval + ' km' : fmt(dn)) + '</b><span>' + (left == null ? 'Check the reading on the vehicle' : left < 0 ? -left + ' days overdue' : left === 0 ? 'Due today' : 'In ' + left + (left === 1 ? ' day' : ' days')) + '</span></p>' + (left == null ? '' : '<div class="rec-bar2 ' + (left < 0 ? 'late' : left <= 7 ? 'soon' : '') + '"><u style="width:' + Math.max(2, Math.min(100, 100 - left / a.interval * 100)) + '%"></u></div>') + '<div class="as-2"><span>Last service<b>' + dOr(a.lastService) + '</b></span><span>Interval<b>' + a.interval + ' ' + a.unit + '</b></span></div></div>' : nada('No service interval is set.', act ? '<button type="button" class="hx-btn" data-act="mntNewFor" data-id="' + tag + '">Maintenance request</button>' : '')) + '</div>' + hist(a.history);
    open(tag, a.desc || a.type, body, act ? (h.length ? '<button class="hx-btn" data-act="trnReturn" data-id="' + tag + '">' + v[1] + '</button>' : '') + (canAdd(a) ? '<button class="hx-btn pri" data-act="trnNewFor" data-id="' + tag + '">' + (h.length ? 'Add employee' : v[0]) + '</button>' : '') : ''); if (PH[tag]) K.OV.dataset.ava = tag;
  }
  window.SLPhoto = function (tag) { return PH[tag] ? thumb(tag) : ''; };

  /* ---------- issue and return ---------- */
  function issues() {
    var all = DB().issues.filter(function (i) { return window.HXCO.ok((asset(i.asset) || {}).company); }), act = all.filter(function (i) { return i.active; }).length;
    var list = all.slice().reverse().filter(function (i) { var a = asset(i.asset) || {}; return window.HXCO.ok(a.company) && (!S.tt || (S.tt === 'Active') === i.active) && (!S.tsplit || (S.tsplit === 'Shared') === (live(i).length > 1)) && hit('tq', [i.id, i.asset, a.desc, names(i.custodians)]); });
    return sec('Issue and return', 'Transaction List', tabs('asTt', S.tt, [['', 'All', all.length], ['Active', 'With employees', act], ['Closed', 'Returned', all.length - act]]), search('tq', 'Search ID, asset, employee') + filt('tsplit', ['Shared', 'One employee'], 'All sharing') + window.HXCO.sel(),
      list.length ? table(['Transaction ID', 'Transaction type', 'Asset ID', 'Asset', 'Assigned to', 'Primary', 'Split', 'Given on', 'Condition', 'Acknowledged', 'Status'], list.map(function (i) {
        var a = asset(i.asset) || {}, l = live(i), all = l.length ? l : i.custodians;
        return row('trnView', i.id, [code(i.id), mov(a) ? 'Issue' : 'Allocation', code(i.asset), named(a), esc(names(all)), esc(ename(i.primary)), all.length > 1 ? esc(i.split) : '-', fmt(i.custodians[0].from), esc(i.condition), i.ack ? fmt(i.ackDate) : chip('Pending', 'c-amber'), i.active ? chip('Active', 'c-blue') : chip(mov(a) ? 'Returned' : 'Vacated', 'c-gray')], 'trnMenu');
      }), 2) : none('No transactions here.'));
  }
  function trn(id) { return DB().issues.find(function (i) { return i.id === id; }); }
  A.trnMenu = function (b, e) {
    e.stopPropagation(); var i = trn(b.dataset.id), a = asset(i.asset), out = [{ label: 'View', fn: function () { trnView(i.id); } }, { label: 'Open asset', fn: function () { astView(i.asset); } }];
    if (i.active && a) { if (canAdd(a)) out.push({ label: 'Add employee', fn: function () { trnForm(a.tag); } }); out.push({ label: verbs(a)[1], fn: function () { trnReturn(a); } }, { label: 'Maintenance request', fn: function () { mntForm(a.tag); } }); }
    K.menu(b, out);
  };
  A.trnView = function (b) { trnView(b.dataset.id); };
  function trnView(id) {
    var i = trn(id), a = asset(i.asset) || {};
    open(id, a.desc || i.asset, '<div class="hx-row">' + (i.active ? chip('Active', 'c-blue') : chip(mov(a) ? 'Returned' : 'Vacated', 'c-gray')) + '</div>' + parts(id, [['details', 'Details', th('Transaction details', lnk('astView', i.asset, 'Open asset')) + kv([['Asset ID', i.asset], ['Type', a.type], ['Company', a.company], ['Site', a.site], ['Primary custodian', ename(i.primary)], ['Split method', i.custodians.length > 1 ? i.split : 'One employee'], ['Condition at handover', i.condition], ['Accessories', i.accessories], ['Acknowledged date', i.ack ? fmt(i.ackDate) : 'Pending']])]]) +
      '<p class="hx-sub">Employees</p>' + box(['Employee ID', 'Employee', 'Position', 'From', 'Expected return', 'Returned on', 'Share', 'Status'], i.custodians.map(function (c) { var e = emp(c.emp) || {}; return row('', '', [code(c.emp), '<b>' + esc(ename(c.emp)) + '</b>', esc(blank(e.designation)), fmt(c.from), dOr(c.until), dOr(c.to), c.share + '%', c.to ? chip('Returned', 'c-gray') : chip('Active', 'c-blue')]); }), '') + hist(a.history),
      i.active ? '<button class="hx-btn" data-act="trnReturn" data-id="' + i.asset + '">' + verbs(a)[1] + '</button>' + (canAdd(a) ? '<button class="hx-btn pri" data-act="trnNewFor" data-id="' + i.asset + '">Add employee</button>' : '') : ''); if (PH[i.asset]) K.OV.dataset.ava = i.asset;
  }
  A.trnNew = function () { trnForm(''); };
  A.trnNewFor = function (b) { trnForm(b.dataset.id); };
  function trnForm(tag) {
    sync(); var free = DB().assets.filter(function (a) { return a.tag === tag || (canAdd(a) && (!holders(a.tag).length || a.shareable)); }), G = '<div class="hx-grid2">', a = asset(tag);
    var body = '<p class="hx-sub">Which asset?</p>' + picker(tag, free, function (a) { trnPicked(a); }) + '<p class="hx-sub">Who is it for?</p>' + G + field('Company', sel('fco', [], '', 'All companies', 'data-chg="trnCo"')) + field('Department', sel('fde', [], '', 'All departments', 'data-chg="trnDe"')) + '</div>' +
      '<div class="hx-field sl-ppl" id="as-mem"></div><div id="as-share"></div>' + G + field('Given on', inp('from', now(), 'date'), true) + field('Expected return', inp('until', '', 'date')) + '</div>' + G + field('Condition at handover', sel('condition', DB().masters.assets.conditions, 'Good'), true) + field('Accessories', inp('accessories', '')) + '</div>' + field('Photos', K.fileInp('photos', '')) +
      '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="ack"> The employee acknowledged receipt*</label><span class="hx-err" data-err="ack"></span></div>';
    K.drawer(a && holders(tag).length ? 'Add employee' : 'Issue / allocate asset', '', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="trnSave">' + (a && !mov(a) ? 'Allocate' : 'Issue') + '</button>');
    F = { ids: [], pct: {}, co: a ? a.company : '', de: '', ov: K.OV }; fills(); mem(); var me = F; remote().then(function () { if (F === me && document.contains(me.ov)) fills(); });
  }
  function cands() { return DB().candidates.filter(function (c) { return c.status === 'Selected' && !(c.empId && emp(c.empId)); }).map(function (c) { var v = K.vac(c.vacancy) || {}; return { id: c.id, name: K.cname(c), company: v.company || '', dept: v.dept || '', designation: v.position || '', cand: true }; }); }
  function base() { return F.cands ? people().concat(cands()) : people(); }
  function pool() { return base().filter(function (e) { return (!F.co || e.company === F.co) && (!F.de || e.dept === F.de); }); }
  function fills() {
    var P = base(), api = window.HXCO.list(); function put(n, l, v, ph) { var s = F.ov.querySelector('[name="' + n + '"]'); s.innerHTML = K.opts(l, v, ph); }
    var co = uniq(P.map(function (e) { return e.company; }).concat(api)); if (F.co && co.indexOf(F.co) < 0) F.co = ''; put('fco', co, F.co, 'Company');
    var P1 = P.filter(function (e) { return !F.co || e.company === F.co; }), de = uniq(P1.map(function (e) { return e.dept; })); if (de.indexOf(F.de) < 0) F.de = ''; put('fde', de, F.de, 'Department');
    K.enhance(F.ov);
  }
  function trnPicked(a) { var b = F.ov.querySelector('[data-act="trnSave"]'); if (b) b.textContent = a && !mov(a) ? 'Allocate' : 'Issue'; if (a) { var cs = F.ov.querySelector('[name="condition"]'); if ([].some.call(cs.options, function (o) { return o.value === a.condition; })) { cs.value = a.condition; K.enhance(F.ov); } } if (a && !F.ids.length) { F.co = a.company; F.de = ''; fills(); } mem(); };
  function drop() { if (F.cands && F.ids.length && !pool().some(function (e) { return e.id === F.ids[0]; })) { F.ids = []; whoDraw(); } }
  C.trnCo = function (t) { F.co = t.value; F.de = ''; fills(); drop(); }; C.trnDe = function (t) { F.de = t.value; fills(); drop(); };
  function mem() { var ph = F.ov.querySelector('#as-mem'); ph.innerHTML = window.SLPeople.field('Employees*', F.ids.map(function (id) { var e = people().find(function (x) { return x.id === id; }) || { name: id }; return { id: id, name: e.name }; }), 'asPick', 'asDrop') + '<span class="hx-err" data-err="mem"></span>'; share(); }
  A.asDrop = function (b) { F.ids = F.ids.filter(function (x) { return x !== b.dataset.id; }); mem(); };
  A.asPick = function () {
    var a = asset(F.ov.querySelector('[name="asset"]').value), busy = a ? holders(a.tag).map(function (c) { return c.emp; }) : [], keep = F.ids.slice(), l = pool(), all = people();
    keep.concat(busy).forEach(function (id) { if (!l.some(function (e) { return e.id === id; })) { var e = all.find(function (x) { return x.id === id; }); if (e) l = [e].concat(l); } });
    window.SLPeople.open({ title: 'Add employees', ph: 'Search employees', unit: 'Employees', picked: keep, people: l.map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.company, e.dept].filter(Boolean).join(', '), tag: e.designation || 'No position', locked: busy.indexOf(e.id) >= 0, note: 'Has it' }; }), done: function (ids) { F.ids = ids; mem(); } });
  };
  function share() {
    var bx = F.ov.querySelector('#as-share'), a = asset(F.ov.querySelector('[name="asset"]').value), old = a ? holders(a.tag) : [], ids = old.map(function (c) { return c.emp; }).concat(F.ids); if (ids.length < 2) { bx.innerHTML = ''; return; }
    var is = a && issueOf(a.tag), mode = F.mode || (is && is.split) || 'Equal', pr = ids.indexOf(F.pr) >= 0 ? F.pr : (is && is.primary) || ids[0], nm = function (i) { return (people().find(function (e) { return e.id === i; }) || {}).name || ename(i); }, base = Math.floor(100 / ids.length);
    bx.innerHTML = '<p class="hx-sub">Shared by ' + ids.length + ' employees</p><div class="hx-grid2">' + field('Primary custodian', sel('primary', ids.map(function (i) { return [i, nm(i)]; }), pr, null, 'data-chg="asPr"'), true) + field('Cost split', sel('split', ['Equal', 'Custom %', 'By days (pro-rata)'], mode, null, 'data-chg="asMode"'), true) + '</div>' +
      '<div class="as-pct">' + ids.map(function (i) { var v = F.pct[i] != null ? F.pct[i] : base + (i === pr ? 100 - base * ids.length : 0); return '<div><span>' + esc(nm(i)) + '</span>' + (mode === 'Custom %' ? '<label><input class="hx-input" type="number" min="0" max="100" data-pct="' + i + '" data-inp="asPct" aria-label="Share of ' + esc(nm(i)) + '" value="' + v + '">%</label>' : '<b>' + (mode === 'Equal' ? base + (i === pr ? 100 - base * ids.length : 0) + '%' : 'By days used') + '</b>') + '</div>'; }).join('') + '</div><span class="hx-err" data-err="pct"></span>'; K.enhance(F.ov);
  }
  C.asPr = function (t) { F.pr = t.value; share(); }; C.asMode = function (t) { F.mode = t.value; share(); }; I.asPct = function (t) { F.pct[t.dataset.pct] = +t.value || 0; };
  A.trnSave = function () {
    var ov = F.ov, f = K.formData(ov.querySelector('.hx-drawer-b')), a = asset(f.asset), ids = F.ids, ok = need(ov, f, [['pcat', 'Category'], ['asset', 'Asset'], ['from', 'Given on']]); if (ok) K.clearErr(ov);
    function bad(k, m) { K.setErr(ov, k, m); ok = false; } if (!ids.length) bad('mem', 'Choose at least one employee'); if (!f.ack) bad('ack', 'Required'); if (f.until && f.until < f.from) bad('Expected return', 'Must be after the given date');
    var is = a && issueOf(a.tag), old = live(is); if (a && +a.capacity && ids.length + old.length > +a.capacity) bad('mem', 'Capacity is ' + a.capacity + ' people, ' + old.length + ' already there');
    var all = old.map(function (c) { return c.emp; }).concat(ids), sh = {}, pr = f.primary || all[0], mode = all.length > 1 ? f.split : 'Equal', base = Math.floor(100 / (all.length || 1));
    all.forEach(function (i) { sh[i] = base + (i === pr ? 100 - base * all.length : 0); });
    if (mode === 'Custom %') { var t = 0; all.forEach(function (i) { sh[i] = +ov.querySelector('[data-pct="' + i + '"]').value || 0; t += sh[i]; }); if (t !== 100) bad('pct', 'Shares must add up to 100%. They are ' + t + '% now.'); }
    if (!ok) { var e = [].find.call(ov.querySelectorAll('.hx-err'), function (x) { return x.textContent; }); if (e) e.scrollIntoView({ block: 'center' }); return; }
    ids.forEach(keepEmp); var add = ids.map(function (i) { return { emp: i, from: f.from, to: '', until: f.until || '', share: sh[i], cond: f.condition }; });
    if (is) { old.forEach(function (c) { c.share = sh[c.emp]; }); is.custodians = is.custodians.concat(add); is.primary = pr; is.split = mode; } else DB().issues.push({ id: nid('TRN'), asset: a.tag, tx: 'Issue', custodians: add, primary: pr, split: mode, condition: f.condition, accessories: f.accessories, photos: f.photos, ack: true, ackDate: now(), active: true });
    if (all.length > 1) a.shareable = true; a.condition = f.condition; a.status = mov(a) ? 'Issued' : 'Occupied'; log(a, (mov(a) ? 'Issued to ' : 'Allocated to ') + ids.map(ename).join(', ')); K.audit('Issued ' + a.tag); K.closeOverlay(); K.save(); K.render(); K.toast(mov(a) ? 'Asset issued' : 'Asset allocated');
  };
  A.trnReturn = function (b) { trnReturn(asset(b.dataset.id)); };
  function trnReturn(a) {
    var i = issueOf(a.tag), h = live(i), m = mov(a), who = m ? 'Who is returning it?' : 'Who is leaving?', ids = h.length === 1 ? [h[0].emp] : [];
    K.modal((m ? 'Return ' : 'Vacate ') + a.tag, '<div class="hx-field sl-ppl" id="as-ret"></div>' + '<div class="hx-grid2">' + field(m ? 'Returned on' : 'Moved out on', inp('to', now(), 'date'), true) + field('Condition', sel('cond', DB().masters.assets.conditions, 'Good'), true) + '</div>' + '<div id="as-np"></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + (m ? 'Return' : 'Vacate') + '</button>');
    var md = K.MD; function draw() { md.querySelector('#as-ret').innerHTML = window.SLPeople.field(who + '*', ids.map(function (x) { return { id: x, name: ename(x) }; }), 'asRet', 'asRetX') + '<span class="hx-err" data-err="ret"></span>'; var rest = h.filter(function (c) { return ids.indexOf(c.emp) < 0; }); md.querySelector('#as-np').innerHTML = ids.indexOf(i.primary) >= 0 && rest.length > 1 ? field('New primary custodian', sel('np', rest.map(function (c) { return [c.emp, ename(c.emp)]; }), rest[0].emp), true) : ''; K.enhance(md); }
    A.asRetX = function (b) { ids = ids.filter(function (x) { return x !== b.dataset.id; }); draw(); };
    A.asRet = function () { window.SLPeople.open({ title: who, ph: 'Search employees', unit: 'Employees', picked: ids, people: h.map(function (c) { var e = emp(c.emp) || {}; return { id: c.emp, name: ename(c.emp), sub: c.emp + ' · since ' + fmt(c.from), tag: e.designation || 'No position' }; }), done: function (l) { ids = l; draw(); } }); };
    draw();
    K.UI.mok = function () {
      var f = K.formData(md.querySelector('.hx-modal')); K.clearErr(md); if (!ids.length) { K.setErr(md, 'ret', 'Choose at least one employee'); return false; } if (!f.to) { K.setErr(md, m ? 'Returned on' : 'Moved out on', 'Required'); return false; }
      if (h.some(function (c) { return ids.indexOf(c.emp) >= 0 && f.to < c.from; })) { K.setErr(md, m ? 'Returned on' : 'Moved out on', 'Cannot be before the given date'); return false; }
      h.forEach(function (c) { if (ids.indexOf(c.emp) >= 0) { c.to = f.to; c.retCond = f.cond; } }); var rest = live(i);
      if (!rest.length) { i.active = false; if (a.status !== 'Under maintenance') a.status = m ? 'In stock' : 'Vacant'; }
      else { if (ids.indexOf(i.primary) >= 0) i.primary = f.np || rest[0].emp; var t = rest.reduce(function (s, c) { return s + (i.split === 'Custom %' ? +c.share || 0 : 1); }, 0) || 1, left = 100; rest.forEach(function (c) { c.share = Math.floor((i.split === 'Custom %' ? +c.share || 0 : 1) / t * 100); left -= c.share; }); rest.find(function (c) { return c.emp === i.primary; }).share += left; }
      a.condition = f.cond; log(a, (m ? 'Returned by ' : 'Vacated by ') + ids.map(ename).join(', ') + ' (' + f.cond + ')'); K.audit('Return ' + a.tag); done(a); K.toast(f.cond === 'Damaged' ? 'Marked as damaged. Raise a maintenance request if it needs repair.' : m ? 'Asset returned' : 'Room vacated');
    };
  }

  /* ---------- accommodation ---------- */
  function rooms() {
    var list = DB().assets.filter(function (a) { return (a.type === 'Unit / Room' || a.type === 'Building') && a.status !== 'Disposed' && window.HXCO.ok(a.company) && (!S.rst || a.status === S.rst) && hit('rq', [a.tag, a.desc, a.address, names(holders(a.tag))]); });
    return sec('Accommodation', 'Room List', '', search('rq', 'Search ID, room, occupant') + filt('rst', ['Vacant', 'Occupied', 'Under maintenance'], 'All statuses') + window.HXCO.sel(), list.length ? table(['Room ID', 'Room', 'Address', 'Company', 'Site', 'Capacity', 'Occupants', 'Free beds', 'Status'], list.map(function (a) { var h = holders(a.tag), free = (+a.capacity || 0) - h.length; return row('astView', a.tag, [code(a.tag), named(a), esc(a.address), esc(a.company), esc(a.site), esc(blank(a.capacity)), esc(names(h) || '-'), a.capacity ? chip(String(Math.max(0, free)), free > 0 ? 'c-green' : 'c-red') : '-', ast(a.status)], 'astMenu'); }), 2) : none('No rooms here.'));
  }

  /* ---------- maintenance ---------- */
  function mnt(id) { return DB().maint.find(function (m) { return m.id === id; }); }
  function maint() {
    var OPEN = ['Requested', 'Approved', 'In progress'], M = DB().maint.filter(function (m) { return window.HXCO.ok((asset(m.asset) || {}).company); }), isO = function (m) { return OPEN.indexOf(m.status) >= 0; }, t = S.mtab, soon = DB().assets.filter(function (a) { return a.status !== 'Disposed' && due(a) && days(due(a)) <= 30 && window.HXCO.ok(a.company); }), done = M.filter(function (m) { return !isO(m); });
    var tb = tabs('mtab', t, [['Open', 'Open requests', M.length - done.length], ['Scheduled', 'Service due soon', soon.length], ['Completed', 'Completed', done.length]]);
    if (t === 'Scheduled') return sec('Maintenance', 'Service List', tb, window.HXCO.sel(), soon.length ? table(['Asset ID', 'Asset', 'Type', 'Site', 'Service interval', 'Last service', 'Next service', 'Request ID', 'Request status'], soon.map(function (a) { var m = M.find(function (x) { return x.asset === a.tag && isO(x); }); return row('astView', a.tag, [code(a.tag), named(a), esc(a.type), esc(a.site), 'Every ' + a.interval + ' days', dOr(a.lastService), svc(a), m ? code(m.id) : '-', m ? mst(m.status) : chip('Not raised')], 'astMenu'); }), 2) : none('No service is due in the next 30 days.'));
    var list = (t === 'Open' ? M.filter(isO) : done).filter(function (m) { var a = asset(m.asset) || {}; return (!S.mpr || m.priority === S.mpr) && (!S.mbear || m.bearer === S.mbear) && hit('mq', [m.id, m.asset, a.desc, m.type, m.vendor]); }).slice().reverse();
    return sec('Maintenance', 'Request List', tb, search('mq', 'Search ID, asset, vendor') + filt('mpr', ['High', 'Medium', 'Low'], 'All priorities') + filt('mbear', ['Company', 'Employee', 'Shared employees'], 'All cost bearers') + window.HXCO.sel(), list.length ? table(['Request ID', 'Asset ID', 'Asset', 'Request type', 'Reported by', 'Reported on', 'Priority', 'Vendor', 'Estimate', 'Actual cost', 'Paid by', 'Status'], list.map(function (m) { var a = asset(m.asset) || {}; return row('mntView', m.id, [code(m.id), code(m.asset), named(a), esc(m.type), esc(m.by === 'System' ? 'System' : ename(m.by)), fmt(m.date), prio(m.priority), esc(blank(m.vendor)), money(m.est), money(m.act), esc(m.bearer), mst(m.status)], 'mntMenu'); }), 2) : none('No requests here.'));
  }
  var STEP = { Requested: [['Approve', 'Approved'], ['Reject', 'Rejected']], Approved: [['Start work', 'In progress']], 'In progress': [['Mark completed', 'Completed']], Completed: [['Close', 'Closed']] };
  A.mntMenu = function (b, e) { e.stopPropagation(); var m = mnt(b.dataset.id); K.menu(b, [{ label: 'View', fn: function () { mntView(m.id); } }].concat((STEP[m.status] || []).map(function (s) { return { label: s[0], fn: function () { step(m, s[1]); } }; }), [{ label: 'Open asset', fn: function () { astView(m.asset); } }])); };
  A.mntView = function (b) { mntView(b.dataset.id); };
  A.mntStep = function (b) { step(mnt(b.dataset.id), b.dataset.v); };
  function mntView(id) {
    var m = mnt(id), a = asset(m.asset) || {}, p = partsOf(m), t = cost(m) || +m.est || 0, am = shareAmt(t, p);
    open(id, m.type, '<div class="hx-row">' + mst(m.status) + chip(m.priority + ' priority', 'c-navy') + '</div>' + parts(id, [['details', 'Details', th('Request details', lnk('astView', m.asset, 'Open asset')) + kv([['Asset ID', m.asset], ['Asset', a.desc], ['Category', a.category], ['Reported by', m.by === 'System' ? 'System' : ename(m.by)], ['Reported date', fmt(m.date)], ['Vendor', m.vendor], ['Approver', +m.est > DB().masters.assets.approvalLimit ? 'Management' : 'Assets team'], ['Estimate cost', money(m.est)], ['Actual cost', money(m.act)], ['Work start date', dOr(m.start)], ['Work end date', dOr(m.end)], ['Paid by', m.bearer], ['Recovery method', m.recovery], ['Invoice', m.invoice], ['Next service date', dOr(m.nextService)]])], ['problem', 'Problem', th('Problem') + '<div class="rec-box"><span>Description</span><p>' + esc(m.problem) + '</p>' + (m.photos ? '<div class="hx-row">' + String(m.photos).split(', ').map(function (f) { return chip(f, 'c-blue'); }).join('') + '</div>' : '') + '</div>']]) +
      '<p class="hx-sub">Cost split</p>' + box(['Employee ID', 'Paid by', 'Share', cost(m) ? 'Amount' : 'Amount (estimate)', 'Recovery'], p.length ? p.map(function (x, n) { var r = DB().recov.find(function (y) { return y.source === m.id && y.who === x.emp; }); return row('', '', [code(x.emp), '<b>' + esc(ename(x.emp)) + '</b>', x.share + '%', t ? money(am[n]) : '-', r ? chip(r.status, r.status === 'Approved' ? 'c-green' : r.status === 'Rejected' ? 'c-red' : 'c-amber') : 'After closing']); }) : [row('', '', ['-', '<b>Company</b>', '100%', t ? money(t) : '-', 'None'])], '') + hist(m.history),
      (STEP[m.status] || []).slice().reverse().map(function (s) { return '<button class="hx-btn ' + (s[1] === 'Rejected' ? '' : 'pri') + '" data-act="mntStep" data-id="' + id + '" data-v="' + s[1] + '">' + s[0] + '</button>'; }).join('')); if (PH[m.asset]) K.OV.dataset.ava = m.asset;
  }
  function setM(m, to, t) { m.status = to; m.history.push({ date: now(), text: t || to }); K.audit('Maintenance ' + m.id + ' → ' + to); done(); }
  function step(m, to) {
    var a = asset(m.asset);
    if (to === 'Rejected') return K.confirmBox('Reject ' + m.id + '?', 'The request will be closed without any work on ' + a.desc + '.', 'Reject', function () { setM(m, to); K.toast('Request rejected'); });
    if (to === 'In progress') { m.prevStatus = a.status; a.status = 'Under maintenance'; m.start = now(); log(a, 'Under maintenance (' + m.id + ')'); }
    if (to === 'Completed') {
      K.modal('Complete ' + m.id, '<div class="hx-grid2">' + field('Actual cost (USD)', inp('act', m.act, 'number'), true) + field('Work end', inp('end', now(), 'date'), true) + '</div>' + field('Invoice / receipt', K.fileInp('invoice', m.invoice), true) + field('Next service date', inp('next', a.interval && a.unit === 'days' ? plus(+a.interval) : '', 'date')), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Mark completed</button>');
      var md = K.MD; K.UI.mok = function () {
        var f = K.formData(md.querySelector('.hx-modal')); K.clearErr(md); var ok = need(md, f, [['invoice', 'Invoice / receipt'], ['end', 'Work end']]); if (!(+f.act > 0)) { K.setErr(md, 'Actual cost (USD)', 'Enter the cost'); ok = false; } if (!ok) return false;
        m.act = +f.act; m.invoice = f.invoice; m.end = f.end; m.nextService = f.next; var ov = DB().masters.assets.overrunPct;
        if (+m.est > 0 && m.act > m.est * (1 + ov / 100) && !m.reapproved) { m.reapproved = true; setM(m, 'Requested', 'Actual cost is more than ' + ov + '% over the estimate, sent for approval again'); K.toast('Over the estimate by more than ' + ov + '%. Sent for approval again.', true); return; }
        a.status = holders(a.tag).length ? (mov(a) ? 'Issued' : 'Occupied') : mov(a) ? 'In stock' : 'Vacant'; if (m.type === 'Scheduled service' || m.type === 'Inspection') a.lastService = m.end; log(a, 'Maintenance completed (' + money(m.act) + ')'); setM(m, 'Completed'); K.toast('Request completed');
      }; return;
    }
    if (to === 'Closed') {
      DB().expenses.push({ id: nid('EXPA'), who: m.by === 'System' ? (holders(a.tag)[0] || {}).emp || 'EMP-0102' : m.by, linked: 'Asset · ' + a.tag + ' · ' + m.id, type: 'Asset maintenance', amount: +m.act, currency: 'USD', covered: m.bearer === 'Company' ? 'Company' : m.bearer === 'Employee' ? 'Employee' : 'Split', receipt: m.invoice, refund: 0, approval: 'Approved', date: now() });
      var p = partsOf(m), am = shareAmt(+m.act, p); p.forEach(function (x, n) { DB().recov.push({ id: nid('REC'), who: x.emp, amount: am[n], reason: 'Maintenance ' + m.id + ' (' + x.share + '%)', source: m.id, approvedBy: '', method: m.recovery || 'Payroll deduction', status: 'Pending' }); });
    }
    setM(m, to); K.toast('Request ' + to.toLowerCase());
  }
  A.mntNew = function () { mntForm(''); };
  A.mntNewFor = function (b) { mntForm(b.dataset.id); };
  function mntForm(tag) {
    sync(); var l = DB().assets.filter(function (a) { return a.status !== 'Disposed'; }), G = '<div class="hx-grid2">';
    K.drawer('Maintenance request', '', '<p class="hx-sub">Which asset?</p>' + picker(tag, l, function () { C.mntAsset(); }) + '<p class="hx-sub">What is the problem?</p>' + G + field('Request type', sel('type', ['Breakdown repair', 'Scheduled service', 'Inspection', 'Damage repair', 'Replacement'], '', 'Select'), true) + field('Priority', sel('priority', ['Low', 'Medium', 'High'], 'Medium'), true) + '</div>' + G + field('Reported by', sel('by', empOpts(), '', 'Select'), true) + field('Reported on', inp('date', now(), 'date'), true) + '</div>' + field('Problem description', K.ta('problem', ''), true) + field('Photos', K.fileInp('photos', '')) + G + field('Vendor', sel('vendor', vendors().concat([['__new', '+ Add new vendor']]), '', 'Select', 'data-chg="mntVen"')) + field('Estimated cost (USD)', inp('est', '', 'number', 'data-inp="mntEst"')) + '</div>' + '<div id="as-ven"></div>' + field('Who pays', sel('bearer', ['Company', 'Employee', 'Shared employees'], 'Company', null, 'data-chg="mntPay"'), true) + '<div id="as-split"></div>', '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="mntSave">Create</button>');
    F = { ov: K.OV }; F.who = pplSel(K.OV, 'by', 'Reported by'); if (tag) C.mntAsset(); var me = F; remote().then(function () { if (F !== me || !document.contains(me.ov)) return; var b = me.ov.querySelector('[name="by"]'); b.innerHTML = K.opts(empOpts(), b.value, 'Reported by*'); K.enhance(me.ov); });
  }
  function vendors() { var D = DB(), v = D.vendors || (D.masters && D.masters.vendors) || []; return uniq((Array.isArray(v) ? v : []).map(function (x) { return typeof x === 'string' ? x : x && x.name; }).concat(D.maint.map(function (m) { return m.vendor; }))); }
  C.mntVen = function (t) { var b = F.ov.querySelector('#as-ven'); b.innerHTML = t.value === '__new' ? field('New vendor name', inp('newven', ''), true) : ''; var i = b.querySelector('input'); if (i) i.focus(); };
  function val(n) { return (F.ov.querySelector('[name="' + n + '"]') || {}).value; }
  C.mntAsset = function () { var h = holders(val('asset')), i = issueOf(val('asset')); F.ov.querySelector('[name="bearer"]').value = h.length > 1 ? 'Shared employees' : 'Company'; if (i && !val('by')) { F.ov.querySelector('[name="by"]').value = i.primary; if (F.who) F.who(); } paySplit(); K.enhance(F.ov); };
  C.mntPay = I.mntEst = function () { paySplit(); };
  function paySplit() {
    var bx = F.ov.querySelector('#as-split'), b = val('bearer'), h = holders(val('asset')), est = +val('est') || 0, rec = val('recovery') || 'Payroll deduction', pay = val('payer');
    if (b === 'Company') { bx.innerHTML = ''; return; } var p = b === 'Shared employees' ? split(val('asset'), now()) : [], am = shareAmt(est, p);
    bx.innerHTML = (b === 'Employee' ? '<div class="hx-grid2">' + field('Employee who pays', sel('payer', h.length ? h.map(function (c) { return [c.emp, ename(c.emp)]; }) : empOpts(), pay || (h[0] || {}).emp, 'Select'), true) : '') + field('Recovery method', sel('recovery', ['Payroll deduction', 'Final settlement', 'Cash'], rec), true) + (b === 'Employee' ? '</div>' : p.length > 1 ? '<div class="as-pct">' + p.map(function (x, n) { return '<div><span>' + esc(ename(x.emp)) + '</span><b>' + x.share + '%' + (est ? ' · ' + money(am[n]) : '') + '</b></div>'; }).join('') + '</div>' : '<p class="hx-err">This asset is not shared by two or more employees.</p>'); K.enhance(F.ov);
  }
  A.mntSave = function () {
    var ov = F.ov, f = K.formData(ov.querySelector('.hx-drawer-b')); K.clearErr(ov); var ok = need(ov, f, [['pcat', 'Category'], ['asset', 'Asset'], ['type', 'Request type'], ['by', 'Reported by'], ['date', 'Reported on'], ['problem', 'Problem description']]); var ven = f.vendor === '__new' ? f.newven.trim() : f.vendor; if (f.vendor === '__new' && !ven) { K.setErr(ov, 'New vendor name', 'Required'); ok = false; } if (f.type === 'Damage repair' && !f.photos) { K.setErr(ov, 'Photos', 'Add photos of the damage'); ok = false; } if (f.bearer === 'Employee' && !f.payer) { K.setErr(ov, 'Employee who pays', 'Required'); ok = false; } var sp = split(f.asset, now()); if (f.bearer === 'Shared employees' && sp.length < 2) { K.setErr(ov, 'Who pays', 'The asset is not shared now'); ok = false; } if (!ok) return;
    var a = asset(f.asset), m = { id: nid('MNT'), asset: f.asset, type: f.type, by: f.by, date: f.date, problem: f.problem, photos: f.photos, priority: f.priority, vendor: ven, est: f.est, act: '', invoice: '', start: '', end: '', bearer: f.bearer, payer: f.payer || '', recovery: f.bearer === 'Company' ? '' : f.recovery, nextService: '', status: 'Requested', prevStatus: a.status, history: [{ date: now(), text: 'Requested' }] }; keepEmp(f.by);
    if (f.bearer === 'Shared employees') m.splitSnapshot = sp; if (f.vendor === '__new') { var D = DB(); D.vendors = Array.isArray(D.vendors) ? D.vendors : []; if (vendors().indexOf(ven) < 0) D.vendors.push(ven); } DB().maint.push(m); K.audit('Maintenance ' + m.id); S.mtab = 'Open'; K.closeOverlay(); K.save(); K.render(); K.toast('Request ' + m.id + ' submitted');
  };

  /* ---------- audit ---------- */
  function bad(x) { return x.items.filter(function (i) { return i.found !== 'OK'; }).length; }
  function aud(id) { return (DB().audits || []).find(function (x) { return x.id === id; }); }
  function audSt(x) { return chip(x.status, x.status === 'Approved' ? 'c-green' : 'c-amber'); }
  function audits() {
    var l = (DB().audits || []).filter(function (x) { return window.HXCO.ok((emp(x.emp) || {}).company) && (!S.ast || x.status === S.ast) && hit('aq', [x.id, x.emp, ename(x.emp)]); });
    return sec('Asset audit', 'Audit List', '', search('aq', 'Search ID, employee') + filt('ast', ['Pending', 'Approved'], 'All statuses') + window.HXCO.sel(), l.length ? table(['Audit ID', 'Employee ID', 'Employee', 'Audit date', 'Assets checked', 'Missing / damaged', 'Proposed recovery', 'Approved recovery', 'Status'], l.map(function (x) { return row('audView', x.id, [code(x.id), code(x.emp), '<b>' + esc(ename(x.emp)) + '</b>', fmt(x.date), x.items.length, bad(x), money(x.proposed), x.status === 'Approved' ? money(x.approved) : '-', audSt(x)], 'audMenu'); }), 2) : none('No audits yet. Use + Asset audit at handover or exit.'));
  }
  A.audMenu = function (b, e) { e.stopPropagation(); var x = aud(b.dataset.id); K.menu(b, [{ label: 'View', fn: function () { audView(x.id); } }].concat(x.status === 'Approved' ? [] : [{ label: 'Approve recovery', fn: function () { audOk(x); } }])); };
  A.audView = function (b) { audView(b.dataset.id); };
  A.audApprove = function (b) { audOk(aud(b.dataset.id)); };
  function audView(id) {
    var x = aud(id), e = emp(x.emp) || {}; open(id, ename(x.emp), '<div class="hx-row">' + audSt(x) + '</div>' + parts(id, [['details', 'Details', th('Audit details') + kv([['Audit ID', x.id], ['Employee ID', x.emp], ['Position', e.designation], ['Company', e.company], ['Audit date', fmt(x.date)], ['Evidence', x.evidence], ['Proposed recovery amount', money(x.proposed)], ['Approved recovery amount', x.status === 'Approved' ? money(x.approved) : '']])]]) + '<p class="hx-sub">Assets checked</p>' + box(['Asset ID', 'Asset', 'Type', 'Result'], x.items.map(function (i) { var a = asset(i.tag) || {}; return row('', '', [code(i.tag), '<b>' + esc(a.desc || '-') + '</b>', esc(a.type), chip(i.found, i.found === 'OK' ? 'c-green' : 'c-red')]); }), 'This employee had no assets.') + hist([{ date: x.date, text: 'Audit done' }].concat(x.status === 'Approved' ? [{ date: x.okDate || x.date, text: 'Recovery approved, ' + money(x.approved) }] : [])), x.status === 'Approved' ? '' : '<button class="hx-btn pri" data-act="audApprove" data-id="' + id + '">Approve recovery</button>');
  }
  A.audNew = function () { sync(); K.drawer('Asset audit', '', field('Employee', sel('emp', empOpts(), '', 'Select', 'data-chg="audEmp"'), true) + '<div id="as-aud"></div>' + field('Evidence', K.fileInp('evidence', '')) + field('Proposed recovery (USD)', inp('proposed', '', 'number')), '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="audSave">Create</button>'); var ov = K.OV; remote().then(function () { if (!document.contains(ov)) return; var b = ov.querySelector('[name="emp"]'); b.innerHTML = K.opts(empOpts(), b.value, 'Employee*'); K.enhance(ov); }); pplSel(ov, 'emp', 'Employee'); };
  C.audEmp = function (t) { var l = DB().issues.filter(function (i) { return live(i).some(function (c) { return c.emp === t.value; }); }), bx = K.OV.querySelector('#as-aud'); bx.innerHTML = l.length ? '<p class="hx-sub">Assets with this employee</p>' + l.map(function (i) { var a = asset(i.asset); return field(a.tag + ' · ' + a.desc + (live(i).length > 1 ? ' (shared)' : ''), sel('found_' + a.tag, ['OK', 'Missing', 'Damaged'], 'OK', null, 'data-found="' + a.tag + '"'), true); }).join('') : '<p class="cpx-none">No assets are with this employee.</p>'; K.enhance(K.OV); };
  A.audSave = function () {
    var ov = K.OV, f = form(); K.clearErr(ov); if (!need(ov, f, [['emp', 'Employee']])) return; var it = [].map.call(ov.querySelectorAll('[data-found]'), function (s) { return { tag: s.dataset.found, found: s.value }; }), D = DB(); D.audits = D.audits || []; keepEmp(f.emp);
    D.audits.unshift({ id: 'AUD-' + String(D.audits.length + 1).padStart(4, '0'), emp: f.emp, date: now(), items: it, evidence: f.evidence, proposed: +f.proposed || 0, approved: 0, status: 'Pending' }); it.forEach(function (i) { if (i.found !== 'OK') { var a = asset(i.tag); if (i.found === 'Damaged') a.condition = 'Damaged'; log(a, 'Audit: ' + i.found); } }); K.audit('Asset audit for ' + f.emp); K.closeOverlay(); K.save(); K.render(); K.toast('Audit saved');
  };
  function audOk(x) {
    K.modal('Approve recovery', '<div class="hx-grid2">' + field('Approved recovery (USD)', inp('amt', x.proposed, 'number'), true) + field('Recovery method', sel('m', ['Payroll deduction', 'Final settlement', 'Cash'], 'Final settlement'), true) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Approve</button>');
    var md = K.MD; K.UI.mok = function () { var f = K.formData(md.querySelector('.hx-modal')), n = +f.amt || 0; x.approved = n; x.status = 'Approved'; x.okDate = now(); if (n > 0) DB().recov.push({ id: nid('REC'), who: x.emp, amount: n, reason: 'Asset audit ' + x.id, source: x.id, approvedBy: 'Abhinav Sir (Mgmt)', method: f.m, status: 'Approved' }); K.audit('Approved audit ' + x.id); done(); K.toast('Recovery approved'); };
  }

  /* a dropdown of employees becomes a field with +, which opens the list with search, company and position */
  function pplSel(ov, name, label, title) {
    var s = ov && ov.querySelector('select[name="' + name + '"]'); if (!s) return; var w = s.closest('.hx-field'), b = document.createElement('div'); b.className = 'hx-field sl-ppl'; w.parentNode.insertBefore(b, w); var er = w.querySelector('.hx-err'); var bd = w.closest('.hx-drawer-b,.hx-modal'); bd.appendChild(w); w.style.display = 'none'; w.setAttribute('aria-hidden', 'true');
    function all() { return people().concat(DB().candidates.filter(function (c) { return [].some.call(s.options, function (o) { return o.value === c.id; }); }).map(function (c) { var v = K.vac(c.vacancy) || {}; return { id: c.id, name: K.cname(c), company: v.company, dept: v.dept, designation: v.position }; })); }
    function draw() { var v = s.value, e = v && all().find(function (x) { return x.id === v; }); b.innerHTML = window.SLPeople.field(label + '*', v ? [{ id: v, name: e ? e.name : v }] : [], 'ppA_' + name, 'ppX_' + name); if (er) b.appendChild(er); }
    A['ppX_' + name] = function () { s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); draw(); };
    A['ppA_' + name] = function () { window.SLPeople.open({ title: title || 'Select employee', ph: 'Search name or ID', unit: 'Employees', single: true, picked: s.value ? [s.value] : [], people: all().map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.company, e.dept].filter(Boolean).join(', '), tag: e.designation || 'No position' }; }), done: function (l) { if (![].some.call(s.options, function (o) { return o.value === l[0]; })) s.add(new Option(l[0], l[0])); s.value = l[0]; if (er) er.textContent = ''; s.dispatchEvent(new Event('change', { bubbles: true })); draw(); } }); };
    s.addEventListener('change', draw); draw(); return draw;
  }

  /* ---------- new expense: what it is, whose it is, then the money ---------- */
  A.expNew = function () {
    sync(); var G = '<div class="hx-grid2">', E = '</div>';
    K.drawer('New expense', '', field('Expense name', inp('name', ''), true) + G + field('Expense type', sel('type', ['Visa', 'Ticket', 'Housing', 'Medical', 'Asset maintenance', 'Mobile', 'Other'], '', 'Select'), true) + field('Expense date', inp('date', now(), 'date'), true) + E +
      '<p class="hx-sub">Who is it for?</p>' + G + field('Company', sel('fco', [], '', 'All companies', 'data-chg="trnCo"'), true) + field('Department', sel('fde', [], '', 'All departments', 'data-chg="trnDe"')) + E + '<div class="hx-field sl-ppl" id="as-who"></div>' + field('Linked record', sel('linked', [], '', 'None')) +
      '<p class="hx-sub">Cost</p>' + G + field('Amount', inp('amount', '', 'number', 'min="0" data-inp="exNet"'), true) + field('Currency', sel('currency', ['USD', 'LRD'], 'USD'), true) + E + G + field('Covered by', sel('covered', ['Company', 'Employee', 'Split'], 'Company'), true) + field('Refund / credit', inp('refund', '', 'number', 'min="0" data-inp="exNet"')) + E + field('Net amount', inp('net', '0', 'text', 'readonly')) + field('Receipt / invoice', K.fileInp('receipt', ''), true) + field('Note', K.ta('note', '')), '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="expAdd">Create</button>');
    F = { ov: K.OV, ids: [], cands: true, co: window.HXCO.v, de: '' }; fills(); whoDraw(); var me = F; remote().then(function () { if (F === me && document.contains(me.ov)) fills(); });
  };
  function whoRec() { return base().find(function (e) { return e.id === F.ids[0]; }); }
  function whoDraw() {
    var e = whoRec(); F.ov.querySelector('#as-who').innerHTML = window.SLPeople.field('Employee / candidate*', e ? [{ id: e.id, name: e.name }] : [], 'exWho', 'exWhoX') + '<span class="hx-err" data-err="who"></span>';
    var l = ['Leave', 'Return exception', 'Exit case']; if (e) { DB().issues.forEach(function (i) { if (live(i).some(function (c) { return c.emp === e.id; })) l.push('Asset · ' + i.asset + ' · ' + ((asset(i.asset) || {}).desc || '')); }); DB().cases.forEach(function (c) { var x = K.caseCand(c); if (x.id === e.id || x.empId && x.empId === e.id) l.push('Onboarding case · ' + c.id); }); }
    var s = F.ov.querySelector('[name="linked"]'); s.innerHTML = K.opts(l, s.value, 'Linked record'); K.enhance(F.ov);
  }
  A.exWhoX = function () { F.ids = []; whoDraw(); };
  A.exWho = function () { window.SLPeople.open({ title: 'Select employee or candidate', ph: 'Search name or ID', unit: 'Employees and candidates', single: true, picked: F.ids.slice(), people: base().filter(function (e) { return (!F.co || e.company === F.co) && (!F.de || e.dept === F.de); }).map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.company, e.dept].filter(Boolean).join(', '), tag: e.designation || 'No position' }; }), done: function (l) { F.ids = l; var e = whoRec() || {}; F.co = e.company || F.co; F.de = e.dept || ''; fills(); whoDraw(); } }); };
  I.exNet = function () { var v = function (n) { return +F.ov.querySelector('[name="' + n + '"]').value || 0; }; F.ov.querySelector('[name="net"]').value = (Math.round((v('amount') - v('refund')) * 100) / 100).toLocaleString('en-US'); };
  A.expAdd = function () {
    var ov = F.ov, f = K.formData(ov.querySelector('.hx-drawer-b')); K.clearErr(ov); var ok = need(ov, f, [['name', 'Expense name'], ['type', 'Expense type'], ['date', 'Expense date'], ['fco', 'Company'], ['receipt', 'Receipt / invoice']]); if (!(+f.amount > 0)) { K.setErr(ov, 'Amount', 'Enter the amount'); ok = false; } if (+f.refund > +f.amount) { K.setErr(ov, 'Refund / credit', 'Cannot be more than the amount'); ok = false; } if (f.date > now()) { K.setErr(ov, 'Expense date', 'Cannot be in the future'); ok = false; } if (!F.ids.length) { K.setErr(ov, 'who', 'Choose who it is for'); ok = false; }
    if (!ok) { var x = [].find.call(ov.querySelectorAll('.hx-err'), function (y) { return y.textContent; }); if (x) x.scrollIntoView({ block: 'center' }); return; }
    var e = whoRec(); keepEmp(e.id); var r = { id: nid('EXPA'), name: f.name.trim(), who: e.id, company: e.company || f.fco, linked: f.linked, type: f.type, amount: +f.amount, currency: f.currency, covered: f.covered, receipt: f.receipt, refund: +f.refund || 0, approval: 'Pending', date: f.date, note: f.note.trim() }; if (e.cand) r.whoName = e.name + ' (candidate)';
    DB().expenses.push(r); K.audit('Added expense ' + r.id); K.closeOverlay(); K.save(); K.render(); K.toast('Expense added');
  };
  var recOld = A.recNew; if (recOld) A.recNew = function (b, e) { recOld(b, e); pplSel(K.OV, 'who', 'Employee'); };

  /* ---------- Admin Expenses lists ---------- */
  var EXR = [], EXF = {};
  function expenses(all, EX) {
    EXR = all; EXF = EX; var rows = all.filter(function (e) { return (!EX.type || e.type === EX.type) && (!EX.covered || e.covered === EX.covered) && (!EX.status || e.approval === EX.status) && window.HXCO.ok(e.company); }), tot = 0, net = 0, pend = 0; rows.forEach(function (e) { tot += +e.amount || 0; net += (+e.amount || 0) - (+e.refund || 0); if (e.approval === 'Pending') pend++; });
    function s(k, l, v, p) { return '<select class="hx-select" data-chg="' + k + '">' + K.opts(l, v, p) + '</select>'; }
    return sec('Expenses', 'Expense List', '', s('extype', ['Visa', 'Ticket', 'Housing', 'Medical', 'Asset maintenance', 'Mobile', 'Other'], EX.type, 'All types') + s('excov', ['Company', 'Employee', 'Split'], EX.covered, 'All payers') + s('exst', ['Pending', 'Approved', 'Rejected'], EX.status, 'All statuses') + window.HXCO.sel(),
      rows.length ? table(['Expense ID', 'Expense', 'Employee ID', 'Employee / candidate', 'Company', 'Date', 'Expense type', 'Linked record', 'Amount', 'Paid by', 'Refund / credit', 'Net', 'Approval status'], rows.map(function (e) { return row('expView', e.id, [code(e.id), '<b>' + esc(e.name || e.type) + '</b>', code(e.who), esc(e.whoName), esc(blank(e.company)), fmt(e.date), esc(e.type), esc(blank(e.linked)), money(e.amount, e.currency), esc(e.covered), money(e.refund || 0, e.currency), money((+e.amount || 0) - (+e.refund || 0), e.currency), K.st(e.approval)], 'expMenu2'); }), 2) : none('No expenses match these filters.'), '<div class="hx-row">' + chip('Total ' + money(tot), 'c-navy') + chip('Net ' + money(net), 'c-amber') + chip(pend + ' pending', 'c-blue') + '</div>');
  }
  function ex(id) { return EXR.find(function (e) { return e.id === id; }); }
  function exRec(e) { return e.src === 'case' ? DB().cases.find(function (c) { return c.id === e.caseId; }).expenses.find(function (x) { return x.id === e.id; }) : DB().expenses.find(function (x) { return x.id === e.id; }); }
  function exSet(e, to) {
    function go() { var r = exRec(e); r.approval = e.approval = to; if (to === 'Approved' && e.src !== 'case' && r.covered === 'Employee' && !DB().recov.some(function (x) { return x.source === r.id; })) DB().recov.push({ id: nid('REC'), who: r.who, amount: (+r.amount || 0) - (+r.refund || 0), reason: r.type + ' paid by employee', source: r.id, approvedBy: '', method: 'Payroll deduction', status: 'Pending' }); K.audit(to + ' expense ' + e.id); done(); K.toast('Expense ' + to.toLowerCase()); }
    if (to === 'Rejected') K.confirmBox('Reject ' + e.id + '?', money(e.amount, e.currency) + ' for ' + e.type + ' will not be paid.', 'Reject', go); else go();
  }
  function exItems(e) { return (e.approval === 'Pending' ? [{ label: 'Approve', fn: function () { exSet(e, 'Approved'); } }, { label: 'Reject', fn: function () { exSet(e, 'Rejected'); } }] : []).concat(e.src === 'case' ? [{ label: 'Open onboarding case', fn: function () { A.expCase({ dataset: { id: e.caseId } }); } }] : []); }
  A.expMenu2 = function (b, v) { v.stopPropagation(); var e = ex(b.dataset.id); K.menu(b, [{ label: 'View', fn: function () { expView(e.id); } }].concat(exItems(e))); };
  A.expView = function (b) { expView(b.dataset.id); };
  A.expDo = function (b) { exSet(ex(b.dataset.id), b.dataset.v); };
  function expView(id) { var e = ex(id); if (!e) return; open(id, e.name || e.type + ' expense', '<div class="hx-row">' + K.st(e.approval) + '</div>' + kv([['Expense ID', e.id], ['Expense type', e.type], ['Employee ID', e.who], ['Employee', e.whoName], ['Company', e.company], ['Date', fmt(e.date)], ['Linked record', e.linked], ['Amount', money(e.amount, e.currency)], ['Refund / credit amount', money(e.refund || 0, e.currency)], ['Net amount', money((+e.amount || 0) - (+e.refund || 0), e.currency)], ['Paid by', e.covered], ['Receipt file', e.receipt]].concat(e.note ? [['Note', e.note]] : [])), e.approval === 'Pending' ? '<button class="hx-btn" data-act="expDo" data-id="' + id + '" data-v="Rejected">Reject</button><button class="hx-btn pri" data-act="expDo" data-id="' + id + '" data-v="Approved">Approve</button>' : ''); }
  function recSt(r) { return chip(r.status === 'Approved' ? { 'Payroll deduction': 'Sent to payroll', 'Final settlement': 'In exit settlement' }[r.method] || 'Approved' : r.status, r.status === 'Approved' ? 'c-green' : r.status === 'Rejected' ? 'c-red' : 'c-amber'); }
  function recoveries() { var l = DB().recov.filter(function (r) { return window.HXCO.ok((emp(r.who) || {}).company); }).reverse(); return sec('Recoveries', 'Recovery List', '', window.HXCO.sel(), l.length ? table(['Recovery ID', 'Employee ID', 'Employee', 'Amount', 'Reason', 'Source ID', 'Method', 'Approved by', 'Status'], l.map(function (r) { return row('recView', r.id, [code(r.id), code(r.who), '<b>' + esc(ename(r.who)) + '</b>', money(r.amount), esc(r.reason), esc(blank(r.source)), esc(r.method), esc(blank(r.approvedBy)), recSt(r)], 'recMenu'); }), 2) : none('No recoveries yet.')); }
  function rec(id) { return DB().recov.find(function (r) { return r.id === id; }); }
  function recDo(r, to) { function go() { r.status = to; if (to === 'Approved') r.approvedBy = 'Abhinav Sir (Mgmt)'; K.audit('Recovery ' + r.id + ' ' + to); done(); K.toast('Recovery ' + to.toLowerCase()); } if (to === 'Rejected') K.confirmBox('Reject ' + r.id + '?', money(r.amount) + ' will not be recovered from ' + ename(r.who) + '.', 'Reject', go); else go(); }
  A.recMenu = function (b, e) { e.stopPropagation(); var r = rec(b.dataset.id); K.menu(b, [{ label: 'View', fn: function () { recView(r.id); } }].concat(r.status === 'Pending' ? [{ label: 'Approve', fn: function () { recDo(r, 'Approved'); } }, { label: 'Reject', fn: function () { recDo(r, 'Rejected'); } }] : [])); };
  A.recView = function (b) { recView(b.dataset.id); };
  A.recSet = function (b) { recDo(rec(b.dataset.id), b.dataset.v); };
  function recView(id) { var r = rec(id); open(id, ename(r.who), '<div class="hx-row">' + recSt(r) + '</div>' + kv([['Recovery ID', r.id], ['Employee ID', r.who], ['Amount', money(r.amount)], ['Recovery method', r.method], ['Reason', r.reason], ['Source file', r.source], ['Approved by', r.approvedBy]]), r.status === 'Pending' ? '<button class="hx-btn" data-act="recSet" data-id="' + id + '" data-v="Rejected">Reject</button><button class="hx-btn pri" data-act="recSet" data-id="' + id + '" data-v="Approved">Approve</button>' : ''); }

  /* ---------- left list of a details page: always the full list, grouped by the real status ---------- */
  function dir(id, page) {
    var D = DB(), L = { AST: ['Assets', D.assets, 'tag', 'astView', function (a) { return [a.desc || a.type, a.status]; }], TRN: ['Transactions', D.issues, 'id', 'trnView', function (i) { return [(asset(i.asset) || {}).desc || i.asset, i.active ? 'Active' : 'Returned']; }], MNT: ['Requests', D.maint, 'id', 'mntView', function (m) { return [m.id + ' · ' + ((asset(m.asset) || {}).desc || ''), m.status]; }], AUD: ['Audits', D.audits || [], 'id', 'audView', function (x) { return [ename(x.emp), x.status]; }], REC: ['Recoveries', D.recov, 'id', 'recView', function (r) { return [ename(r.who) + ' · ' + r.id, r.status]; }], EXP: ['Expenses', EXR, 'id', 'expView', function (e) { return [(e.name || e.type) + ' · ' + e.whoName, e.approval]; }],
      VAC: ['Vacancies', D.vacancies.filter(function (v) { return !v.deleted; }), 'id', 'vacView', function (v) { return [v.name, v.status]; }], INT: ['Interviews', D.interviews, 'id', 'intView', function (i) { return [K.cname(K.cand(i.cand)) + ' · ' + i.round, i.status]; }], CAN: ['Candidates', D.candidates, 'id', 'candView', function (c) { return [K.cname(c), c.status]; }] }[String(id).slice(0, 3)];
    if (!L) return null; var l = L[1], act = L[3]; if (/offer/i.test(page || '') && id.slice(0, 3) === 'CAN') { act = 'offerOpen'; l = l.filter(function (c) { return ['Shortlisted', 'On hold', 'Selected'].indexOf(c.status) >= 0 || c.id === id; }); }
    return { label: L[0], recs: l.map(function (x) { var n = L[4](x); return { id: x[L[2]], act: act, name: n[0], group: n[1] }; }) };
  }

  /* ---------- Employee Profile page of the app: Assets, Onboarding, Expenses & Recoveries ---------- */
  var EP = { on: '', el: null }, EPT = [['assets', 'Assets'], ['onboarding', 'Onboarding'], ['costs', 'Expenses & Recoveries']];
  function txt(n) { return n ? n.textContent.trim() : ''; }
  function navOf() { var b = [].find.call(document.querySelectorAll('button,a,[role="button"],[role="tab"],li,div'), function (x) { return txt(x) === 'Suspensions' && !x.closest('.hx') && x.getClientRects().length && x.getBoundingClientRect().left < 320; }); if (!b) return null; while (b.firstElementChild && txt(b.firstElementChild) === txt(b) && b.children.length === 1 && b.tagName !== 'BUTTON') b = b.firstElementChild; var i = b; while (i.parentElement && txt(i.parentElement) === 'Suspensions') i = i.parentElement; return { item: i, list: i.parentElement }; }
  function who() {
    var links = {}; try { links = JSON.parse(localStorage.getItem('hx-emp-links')) || {}; } catch (e) {} var url = location.href, cid = Object.keys(links).find(function (k) { return links[k] && url.indexOf(links[k]) >= 0; }), c = cid && K.cand(cid); if (c) return { cand: c, ids: [c.empId], name: K.cname(c) };
    var bc = [].find.call(document.querySelectorAll('p,h1,h2,span,div'), function (x) { return !x.children.length && txt(x) === 'Employee Profile' && x.getBoundingClientRect().top < 160 && x.getBoundingClientRect().height; }), name = '';
    if (bc) { var n = bc.nextElementSibling || bc.parentElement.nextElementSibling; while (n && n.firstElementChild) n = n.firstElementChild; name = txt(n); }
    var no = [].find.call(document.querySelectorAll('input'), function (x) { return !x.closest('.hx') && /New Employee ID/.test(txt(x.parentElement) + txt(x.parentElement && x.parentElement.parentElement)) && x.value && !/^OLD/i.test(x.value); }), ids = no ? [no.value.trim()] : [];
    sync(); DB().employees.concat(RM.list).forEach(function (e) { if ((e.pid && url.indexOf(e.pid) >= 0) || (name && norm(e.name) === norm(name))) if (ids.indexOf(e.id) < 0) ids.push(e.id); });
    return { ids: ids, name: name, cand: DB().candidates.find(function (x) { return x.empId && ids.indexOf(x.empId) >= 0; }) };
  }
  /* every expense of one employee, newest first: Admin Expenses, onboarding costs, and asset costs shared with others */
  function net(e) { return (+e.amount || 0) - (+e.refund || 0); }
  function history(w, mine) {
    var D = DB(), l = [];
    D.expenses.forEach(function (e) {
      var id = (/MNT-\d+/.exec(e.linked || '') || [])[0], m = id && D.maint.find(function (x) { return x.id === id; }), own = e.covered === 'Employee' ? net(e) : e.covered === 'Company' ? 0 : null, inIt = mine(e.who) || !!w.cand && e.who === w.cand.id, co = own == null ? 0 : net(e) - own;
      if (m) { var p = partsOf(m), am = shareAmt(net(e), p); own = 0; co = p.length ? 0 : net(e); p.forEach(function (x, n) { if (mine(x.emp)) { own += +am[n] || 0; inIt = true; } }); }
      if (inIt) l.push(Object.assign({}, e, { own: own, co: co }));
    });
    var oc = w.cand && D.cases.find(function (c) { return c.cand === w.cand.id; }); if (oc) (oc.expenses || []).forEach(function (e) { var by = e.covered || e.paidBy; l.push(Object.assign({ date: oc.created, linked: 'Onboarding case · ' + oc.id }, e, { covered: by, own: by === 'Employee' ? net(e) : by === 'Company' ? 0 : null, co: by === 'Company' ? net(e) : 0 })); });
    return l.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
  }
  function sums(l, f) { var t = {}; l.forEach(function (e) { var c = e.currency || 'USD'; t[c] = (t[c] || 0) + (f(e) || 0); }); return Object.keys(t).map(function (c) { return money(Math.round(t[c] * 100) / 100, c); }).join(' + ') || money(0); }
  function panel(k) {
    var w = who(), D = DB(), mine = function (e) { return w.ids.indexOf(e) >= 0; }, h = '';
    if (k === 'assets') {
      var st = []; D.issues.forEach(function (i) { i.custodians.forEach(function (c) { if (mine(c.emp)) st.push({ i: i, c: c, a: asset(i.asset) || {} }); }); }); var nowL = st.filter(function (x) { return !x.c.to; }), past = st.filter(function (x) { return x.c.to; }), ms = [];
      D.maint.forEach(function (m) { var p = partsOf(m), t = cost(m) || +m.est || 0, am = shareAmt(t, p); p.forEach(function (x, n) { if (mine(x.emp)) ms.push({ m: m, s: x.share, v: am[n] }); }); });
      h = T1('With this employee now') + box(['Asset ID', 'Asset', 'Category', 'Type', 'Given on', 'Shared with', 'Share', 'Condition'], nowL.map(function (x) { return row('epAst', x.i.asset, [x.i.asset, '<b>' + esc(x.a.desc) + '</b>', chip(x.a.category, mov(x.a) ? 'c-navy' : 'c-purple'), esc(x.a.type), fmt(x.c.from), esc(names(live(x.i).filter(function (c) { return !mine(c.emp); })) || '-'), x.c.share + '%', esc(x.a.condition)]); }), 'No asset is assigned to this employee.') +
        T1('Returned earlier') + box(['Asset ID', 'Asset', 'Given on', 'Returned on', 'Condition returned'], past.map(function (x) { return row('epAst', x.i.asset, [x.i.asset, '<b>' + esc(x.a.desc) + '</b>', fmt(x.c.from), fmt(x.c.to), esc(blank(x.c.retCond))]); }), 'Nothing returned yet.') +
        T1('Maintenance paid by this employee') + box(['Request ID', 'Asset', 'Request type', 'Date', 'Share', 'Amount', 'Status'], ms.map(function (x) { return row('', '', [x.m.id, '<b>' + esc((asset(x.m.asset) || {}).desc) + '</b>', esc(x.m.type), fmt(x.m.date), x.s + '%', x.v ? money(x.v) : '-', mst(x.m.status)]); }), 'No maintenance cost for this employee.');
    } else if (k === 'onboarding') {
      var cs = w.cand && D.cases.find(function (c) { return c.cand === w.cand.id; }); if (!cs) h = '<p class="cpx-none">This employee did not come through Onboarding.</p>'; else { var v = K.caseVac(cs), z = cs.visa, a = cs.arrival, ct = cs.contract;
        h = '<div class="sl-page as-kv">' + kv([['Onboarding case', cs.id], ['Candidate ID', w.cand.id], ['Stage', cs.exception || cs.stage], ['Position', v.position], ['Company', v.company], ['Site', a.site || v.site], ['Contract start date', dOr(ct.start)], ['Contract term', ct.term ? ct.term + ' months' : ''], ['Visa / work permit ref', z.ref], ['Visa status', z.status], ['Joining date', dOr(a.joinDate)], ['Reporting manager', a.manager], ['Room', a.room || z.room], ['Arrival date', dOr(a.at)]]) + '</div>' + T1('Documents') + box(['Document', 'File', 'Document no.', 'Expiry date', 'Status'], cs.docs.map(function (d) { return row('', '', ['<b>' + esc(d.type) + '</b>', esc(blank(d.file)), esc(blank(d.no)), dOr(d.expiry), K.st(d.status)]); }), 'No documents.'); }
    } else {
      var E = history(w, mine), R = D.recov.filter(function (r) { return mine(r.who); }).reverse(), ok = E.filter(function (e) { return e.approval !== 'Rejected'; });
      h = T1('Expense history') + (E.length ? '<div class="hx-row as-tot">' + chip('Total ' + sums(ok, function (e) { return net(e); }), 'c-navy') + chip('Paid by employee ' + sums(ok, function (e) { return e.own; }), 'c-amber') + chip('Paid by company ' + sums(ok, function (e) { return e.co; }), 'c-green') + '</div>' : '') +
        box(['Date', 'Expense ID', 'Expense', 'Linked record', 'Amount', 'Refund / credit', 'Paid by', 'Employee share', 'Status'], E.map(function (e) { return row('epExp', e.id, [dOr(e.date), e.id, '<b>' + esc(e.name || e.type) + '</b>', esc(blank(e.linked)), money(e.amount, e.currency), +e.refund ? money(e.refund, e.currency) : '-', esc(e.covered), e.own == null ? '-' : money(e.own, e.currency), K.st(e.approval)]); }), 'No expenses for this employee.') +
        T1('Recoveries') + box(['Recovery ID', 'Reason', 'Source ID', 'Amount', 'Method', 'Approved by', 'Status'], R.map(function (r) { return row('epRec', r.id, [r.id, '<b>' + esc(r.reason) + '</b>', esc(blank(r.source)), money(r.amount), esc(r.method), esc(blank(r.approvedBy)), recSt(r)]); }), 'No recoveries for this employee.');
    }
    return '<div class="hx-sec-h"><p class="hx-sec-t">' + EPT.find(function (t) { return t[0] === k; })[1] + '</p></div><div class="hx-sec-b as-ep">' + h + '</div>';
  }
  /* titles of the panel become one toggle */
  function group(root) {
    var b = root.querySelector('.as-ep'), hs = b ? [].slice.call(b.querySelectorAll(':scope > .sl-lt')) : []; if (hs.length < 2) return;
    b.appendChild(window.SLToggle(hs.map(function (h) { var d = document.createElement('div'), n = h.nextElementSibling; while (n && !n.matches('.sl-lt')) { var x = n.nextElementSibling; d.appendChild(n); n = x; } var o = { name: h.textContent, box: d, right: [] }; h.remove(); return o; }), 'sl-tgp'));
  }
  function T1(t) { return '<p class="sl-lt">' + t + '</p>'; }
  function epClose() { if (EP.el) EP.el.remove(); EP.el = null; if (EP.was && EP.btn) { EP.btn.className = EP.off; EP.was.className = EP.onC; } EP.on = ''; EP.was = null; }
  function epPlace(n) {
    if (!EP.el) return; var a = n.list; while (a.parentElement && (a.getBoundingClientRect().height < 420 || a.parentElement.getBoundingClientRect().width < 340)) a = a.parentElement;
    var r = a.getBoundingClientRect(), p = a.parentElement.getBoundingClientRect(), s = a.nextElementSibling && a.nextElementSibling.getBoundingClientRect(), L = s && s.width > 300 ? s.left : r.right + 16, R = s && s.width > 300 ? s.right : p.right; EP.el.style.cssText = 'position:fixed;left:' + L + 'px;top:' + r.top + 'px;width:' + (R - L) + 'px;height:' + r.height + 'px;z-index:20';
  }
  function leaf(i) { while (i.children.length === 1 && i.tagName !== 'BUTTON' && i.tagName !== 'A') i = i.firstElementChild; return i; }
  function epTick() {
    var n = navOf(); if (!n) { if (EP.el) epClose(); return; }
    if (!n.list.querySelector('[data-hx-ep]')) {
      var last = n.item; EPT.forEach(function (t) { var c = n.item.cloneNode(true); c.setAttribute('data-hx-ep', t[0]); c.removeAttribute('id'); (function w(x) { [].forEach.call(x.childNodes, function (y) { if (y.nodeType === 3) { if (y.textContent.trim()) y.textContent = t[1]; } else w(y); }); })(c); c.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); epOpen(t[0], c); }, true); last.after(c); last = c; });
      n.list.addEventListener('click', function (e) { if (EP.el && !e.target.closest('[data-hx-ep]')) epClose(); }, true);
    }
    epPlace(n);
  }
  function epOpen(k, item) {
    epClose(); var n = navOf(); if (!n) return; remote().then(function () { if (EP.on === k && EP.el) { EP.el.innerHTML = panel(k); group(EP.el); } });
    var off = leaf(n.item).className, sib = [].find.call(n.list.children, function (x) { return !x.hasAttribute('data-hx-ep') && leaf(x).className !== off && txt(x) && txt(x) !== 'Employee Profile'; }); EP.btn = leaf(item); EP.off = off; if (sib) { EP.was = leaf(sib); EP.onC = EP.was.className; EP.btn.className = EP.onC; EP.was.className = off; }
    EP.on = k; EP.el = document.createElement('section'); EP.el.className = 'hx hx-sec as-epp'; EP.el.innerHTML = panel(k); group(EP.el); document.body.appendChild(EP.el); epPlace(n);
    EP.el.addEventListener('click', function (e) { var b = e.target.closest('[data-act="epAst"]'); if (b) { epClose(); location.hash = '#/assets/register'; setTimeout(function () { astView(b.dataset.id); }, 400); }
      var x = e.target.closest('[data-act="epExp"],[data-act="epRec"]'); if (x) { var isE = x.dataset.act === 'epExp'; epClose(); location.hash = isE ? '#/admin-expenses' : '#/admin-expenses/recoveries'; setTimeout(function () { (isE ? expView : recView)(x.dataset.id); }, 400); } });
  }
  window.addEventListener('hashchange', epClose); window.addEventListener('resize', function () { var n = navOf(); if (n) epPlace(n); });

  /* top bar: worker category and branch are not part of this app's header, the company menu stays */
  var HIDE = { Contractual: 1, Default: 1 };
  function topBar() {
    [].forEach.call(document.querySelectorAll('button,[role="combobox"],[aria-haspopup]'), function (b) { var t = txt(b); if (!HIDE[t] || b.closest('.hx,[role="listbox"],[role="dialog"]')) return; var r = b.getBoundingClientRect(); if (!r.width || r.top > 75 || r.height > 60) return; while (b.parentElement && txt(b.parentElement) === t) b = b.parentElement; b.style.setProperty('display', 'none', 'important'); });
  }
  setInterval(function () { try { epTick(); topBar(); } catch (e) { console.error('[Employee profile]', e); } }, 600);

  window.HXAST = { render: render, expenses: expenses, recoveries: recoveries, dir: dir, sync: sync };
})();
