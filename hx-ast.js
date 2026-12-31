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
  function freeTag() { var t; do { t = nid('AST'); } while (asset(t)); return t; }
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
  var ACOL = { 'Under maintenance': 'c-amber', Disposed: 'c-gray', 'Written Off': 'c-red', 'In stock': 'c-green', Vacant: 'c-green' }, MCOL = { Requested: 'c-amber', Approved: 'c-blue', 'In progress': 'c-purple', Completed: 'c-green', Closed: 'c-gray', Rejected: 'c-red', Cancelled: 'c-gray' };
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

  var NAV = [['register', 'Asset register'], ['issue-return', 'Issue and return'], ['maintenance', 'Maintenance'], ['audit', 'Asset audit']];
  function render() {
    sync(); auto(); var sub = K.subFromHash(); if (sub === 'accommodation' || S.tab === 'accommodation') { S.tab = 'register'; S.cat = 'Immovable'; try { history.replaceState(null, '', '#/assets/register'); } catch (e) {} } else if (NAV.some(function (n) { return n[0] === sub; })) S.tab = sub;
    var add = { register: ['astNew', 'Add asset'], 'issue-return': ['trnNew', 'Issue / allocate'], accommodation: ['astNewRoom', 'Add room / unit'], maintenance: ['mntNew', 'Maintenance request'], audit: ['audNew', 'Asset audit'] }[S.tab];
    return '<div class="hx-head"><div class="hx-head-l"><p class="hx-kicker">Asset Management</p><p class="hx-title">' + 'All companies' + '</p></div><div class="hx-actions"><button class="hx-btn pri" data-act="' + add[0] + '">+ ' + add[1] + '</button></div></div><div class="hx-body"><aside class="hx-side"><p class="hx-side-t">Asset Management</p>' + NAV.map(function (n) { return '<button class="' + (n[0] === S.tab ? 'on' : '') + '" data-act="atab" data-v="' + n[0] + '">' + n[1] + '</button>'; }).join('') + '</aside>' + { register: register, 'issue-return': issues, accommodation: rooms, maintenance: maint, audit: audits }[S.tab]() + '</div>';
  }
  /* a service request is created by itself when the interval is reached */
  function auto() {
    var ch = false; DB().assets.forEach(function (a) {
      if (gone(a) || !due(a) || days(due(a)) > 7 || DB().maint.some(function (m) { return m.asset === a.tag && ['Requested', 'Approved', 'In progress'].indexOf(m.status) >= 0; })) return;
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

  /* ---------- choose an asset, the same in every form: the category first, then + opens the list of that category ---------- */
  var PK = null;
  function picker(tag, list, then) {
    var a = asset(tag); PK = { list: list, then: then };
    return field('Asset category', sel('pcat', ['Movable', 'Immovable'], a ? a.category : '', 'Select', 'data-chg="pkCat"'), true) +
      '<select name="asset" hidden aria-hidden="true">' + K.opts(list.map(function (x) { return [x.tag, x.tag]; }), tag || '', 'Asset') + '</select><div id="pk-f">' + pkField(a, a ? a.category : '') + '</div><span class="hx-err" data-err="Asset"></span><div id="as-card">' + (a ? card(a) : '') + '</div>';
  }
  function pkField(a, cat) { return '<div class="hx-field sl-ppl pk-f' + (cat ? '' : ' off') + '" data-act="pkOpen">' + window.SLPeople.field('Asset*', a ? [{ id: a.tag, name: a.desc || a.type }] : [], 'pkOpen', 'pkDrop') + '</div>'; }
  A.pkDrop = function () { K.OV.querySelector('[name="asset"]').value = ''; pkDraw(); };
  /* the list looks and works like Select employee: search, chips by asset type, one choice, Add */
  window.HXPICKA = function (o) {
    window.SLPeople.open({ title: 'Select asset', ph: 'Search asset name or ID', unit: o.cat + ' assets', single: true, picked: o.picked ? [o.picked] : [], none: 'No ' + o.cat.toLowerCase() + ' asset is available here.',
      people: o.list.filter(function (x) { return x.category === o.cat; }).map(function (x) { return { id: x.tag, name: x.desc || x.type, sub: [x.tag, x.status, x.company].filter(Boolean).join(' · '), tag: x.type }; }), done: function (l) { if (l[0]) o.done(l[0]); } });
  };
  function card(a) { var h = holders(a.tag); return '<div class="as-card">' + thumb(a.tag) + '<span><b>' + esc(a.desc || a.type) + '</b><small>' + esc([a.tag, a.serial || a.reg || a.address, a.company, a.site].filter(Boolean).join(' · ')) + '</small>' + (h.length ? '<small>With ' + esc(names(h)) + '</small>' : '') + '</span>' + ast(a.status) + '</div>'; }
  function pkGet(n) { return K.OV.querySelector('[name="' + n + '"]').value; }
  function pkDraw() {
    var a = asset(pkGet('asset')); K.OV.querySelector('#pk-f').innerHTML = pkField(a, pkGet('pcat')); K.OV.querySelector('#as-card').innerHTML = a ? card(a) : ''; K.enhance(K.OV); if (PK.then) PK.then(a);
  }
  C.pkCat = function () { var a = asset(pkGet('asset')); K.clearErr(K.OV); if (a && a.category !== pkGet('pcat')) K.OV.querySelector('[name="asset"]').value = ''; pkDraw(); };
  A.pkOpen = function () {
    var c = pkGet('pcat'); if (!c) return K.setErr(K.OV, 'Asset category', 'Choose the category first');
    window.HXPICKA({ cat: c, list: PK.list, picked: pkGet('asset'), done: function (t) { K.OV.querySelector('[name="asset"]').value = t; K.clearErr(K.OV); pkDraw(); } });
  };

  /* ---------- asset register ---------- */
  function register() {
    var all = DB().assets.filter(function (a) { return window.HXCO.ok(a.company); }), m = all.filter(mov).length, types = uniq(all.filter(function (a) { return !S.cat || a.category === S.cat; }).map(function (a) { return a.type; }));
    var wo = all.filter(function (a) { return a.status === 'Written Off'; }).length, wv = S.wo || '';
    var list = all.filter(function (a) { return (!wv || (wv === 'wo') === (a.status === 'Written Off')) && (!S.cat || a.category === S.cat) && (!S.status || a.status === S.status) && (!S.type || a.type === S.type) && window.HXCO.ok(a.company) && hit('q', [a.tag, a.desc, a.type, names(holders(a.tag))]); });
    return sec('Asset register', 'Asset List', tabs('asCat', S.cat, [['', 'All', all.length], ['Movable', 'Movable', m], ['Immovable', 'Immovable', all.length - m]]), '<div class="as-seg" role="tablist" aria-label="Write-off status">' + [['', 'All', all.length], ['active', 'Active', all.length - wo], ['wo', 'Written Off', wo]].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === wv) + '" class="' + (t[0] === wv ? 'on' : '') + '" data-act="asWo" data-v="' + t[0] + '">' + t[1] + ' <b>' + t[2] + '</b></button>'; }).join('') + '</div>' + search('q', 'Search ID, asset, employee') + filt('type', types, 'All types') + filt('status', ['In stock', 'Issued', 'Vacant', 'Occupied', 'Under maintenance', 'Transferred', 'Disposed', 'Written Off'], 'All statuses') + window.HXCO.sel(),
      list.length ? table(['Asset ID', 'Asset'].concat(S.cat ? [] : ['Category'], ['Type', 'Company', 'Site', 'Assigned to', 'Condition', 'Status', 'Last audit', 'Next service']), list.map(function (a) {
        return row('astView', a.tag, [code(a.tag), named(a)].concat(S.cat ? [] : [chip(a.category, mov(a) ? 'c-navy' : 'c-purple')], [esc(a.type), esc(a.company), esc(a.site), esc(names(holders(a.tag)) || '-'), esc(a.condition), ast(a.status), lastChip(a.tag), svc(a)]), 'astMenu');
      }), 2) : none('No assets match these filters.'));
  }
  function gone(a) { return a.status === 'Disposed' || a.status === 'Written Off'; }
  function room(a) { return !+a.capacity || holders(a.tag).length < +a.capacity; }
  function canAdd(a) { return a.status !== 'Under maintenance' && !gone(a) && room(a); }
  function verbs(a) { return mov(a) ? ['Issue asset', 'Return asset'] : ['Allocate', 'Vacate']; }
  function astItems(a, noView) {
    var h = holders(a.tag), v = verbs(a), out = noView ? [] : [{ label: 'View', fn: function () { astView(a.tag); } }]; var del = { label: 'Delete', danger: true, fn: function () { delAsset(a); } }; if (a.status === 'Written Off') return out.concat([{ label: 'Write-off details', fn: function () { woView(a); } }]); if (a.status === 'Disposed') return out.concat(del);
    out.push({ label: 'Edit', fn: function () { UPV = false; astForm(a); } });
    if (canAdd(a)) out.push({ label: h.length ? 'Assign employee' : v[0], fn: function () { trnForm(a.tag); } });
    if (h.length) out.push({ label: v[1], fn: function () { trnReturn(a); } });
    out.push({ label: 'Maintenance request', fn: function () { mntForm(a.tag); } }, { label: 'Audit asset', fn: function () { audForm(a.tag, null, !!noView); } });
    if (!h.length && a.status !== 'Under maintenance') out.push({ label: 'Dispose', danger: true, fn: function () { K.confirmBox('Dispose ' + a.tag + '?', 'A disposed asset cannot be issued or sent for maintenance.', 'Dispose', function () { a.status = 'Disposed'; log(a, 'Disposed'); K.audit('Disposed ' + a.tag); done(a); K.toast('Asset disposed'); }); } });
    out.push({ label: 'Write off', danger: true, fn: function () { woForm(a); } });
    out.push(del); return out;
  }
  /* write off: the asset stays in the register with its history, marked Written Off, and can no longer be issued or serviced */
  A.asWo = function (b) { S.wo = b.dataset.v; K.render(); };
  function woForm(a) {
    var h = holders(a.tag);
    if (h.length) { K.confirmBox('Return the asset first', (a.desc || a.tag) + ' is with ' + names(h) + '. Take it back before writing it off.', mov(a) ? 'Return asset' : 'Vacate', function () { trnReturn(a); }); return; }
    var users = uniq((K.M.users || []).concat(people().map(function (e) { return e.name + ' (' + e.id + ')'; })));
    K.modal('Write off ' + a.tag, '<div class="wo-card">' + card(a) + '<div class="wo-kv">' + [['Category', a.category], ['Type', a.type], ['Company', a.company], ['Site', a.site], ['Purchase date', dOr(a.date)], ['Purchase cost', money(a.cost)]].map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div></div>' +
      '<div class="hx-grid2">' + field('Write-off date', inp('wdt', now(), 'date', 'max="' + now() + '"'), true) + field('Write-off reason', sel('wrs', ['Damaged beyond repair', 'Lost', 'Stolen', 'Obsolete', 'End of useful life', 'Other'], '', 'Select'), true) + '</div>' + field('Authorized by', sel('wby', users, '', 'Select'), true) + field('Remarks', K.ta('wrm', '')) + '<p class="hx-help">The asset stays in the register with its history. It cannot be issued, allocated or sent for maintenance after this.</p>',
      '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn danger" data-act="mok">Write off</button>');
    var md = K.MD; md.querySelector('.hx-modal').classList.add('wo-m');
    K.UI.mok = function () {
      var f = K.formData(md.querySelector('.hx-modal')); K.clearErr(md); var ok = need(md, f, [['wdt', 'Write-off date'], ['wrs', 'Write-off reason'], ['wby', 'Authorized by']]); if (f.wdt > now()) { K.setErr(md, 'Write-off date', 'Cannot be a future date'); ok = false; } if (f.wrs === 'Other' && !f.wrm.trim()) { K.setErr(md, 'Remarks', 'Explain the reason'); ok = false; } if (!ok) return false;
      a.writeOff = { date: f.wdt, reason: f.wrs, by: f.wby, remarks: f.wrm.trim(), prev: a.status, at: new Date().toISOString(), user: (K.M.users || [])[0] || '' }; (a.writeOffs = a.writeOffs || []).push(a.writeOff);
      DB().maint.filter(function (m) { return m.asset === a.tag && ['Requested', 'Approved', 'In progress'].indexOf(m.status) >= 0; }).forEach(function (m) { m.status = 'Cancelled'; m.history.push({ date: now(), text: 'Cancelled, the asset was written off' }); });
      a.status = 'Written Off'; log(a, 'Written off: ' + f.wrs + ' (by ' + f.wby + ')'); K.audit('Wrote off ' + a.tag); done(a); K.toast(a.tag + ' written off');
    };
  }
  function woView(a) { var w = a.writeOff || {}; K.modal('Write-off details', '<div class="wo-card">' + card(a) + '</div><div class="hx-kv">' + [['Write-off date', dOr(w.date)], ['Reason', w.reason], ['Authorized by', w.by], ['Status before', w.prev], ['Remarks', w.remarks]].map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>'; }).join('') + '</div>', '<button class="hx-btn pri" data-act="mclose">Close</button>'); }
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
    var ph = pre && 'photo' in pre ? pre.photo : a ? PH[a.tag] || '' : '', rm = false;
    var x = Object.assign({ tag: '', category: S.cat || 'Movable', type: '', desc: '', serial: '', reg: '', address: '', parent: '', capacity: '', floor: '', own: 'Owned', lessor: '', leaseFrom: '', leaseTo: '', rent: '', date: now(), cost: '', company: '', site: '', location: '', condition: 'New', status: '', shareable: false, interval: '', unit: 'days', qty: 1 }, a || {}, pre || {});
    var many = !a && !rm && x.category === 'Movable', q = many ? Math.max(1, Math.min(QMAX, parseInt(x.qty, 10) || 1)) : 1;
    var m = x.category === 'Movable', ss = m ? ['In stock', 'Issued', 'Under maintenance', 'Transferred', 'Disposed'] : ['Vacant', 'Occupied', 'Under maintenance', 'Disposed'], G = '<div class="hx-grid2">', E = '</div>';
    var blds = DB().assets.filter(function (y) { return y.type === 'Building' && !gone(y) && (!a || y.tag !== a.tag); }).map(function (y) { return [y.tag, y.desc + ' (' + y.tag + ')']; });
    var body = '<div class="hx-field sl-full" id="as-photo"></div>' +
      (rm ? '<input type="hidden" name="category" value="Immovable">' + G + field('Room type', sel('type', ['Unit / Room', 'Building'], x.type, null, 'data-chg="artf"'), true) + field(x.type === 'Building' ? 'Building name' : 'Room name / no.', inp('desc', x.desc), true) + E
        : G + field('Category', sel('category', ['Movable', 'Immovable'], x.category, null, 'data-chg="acatf"'), true) + field(m ? 'Asset type' : 'Property type', sel('type', DB().masters.assets.types[x.category], x.type, 'Select', m ? '' : 'data-chg="artf"'), true) + E + field(m ? 'Asset name / model' : 'Property / accommodation name', inp('desc', x.desc), true)) +
      (m ? (many ? G + field('Quantity', inp('qty', q, 'number', 'min="1" max="' + QMAX + '" step="1" data-chg="aqty"'), true) + '<p class="hx-help as-qh">' + (q > 1 ? q + ' separate assets are created, each with its own asset ID, so each one is issued, serviced and audited on its own.' : 'Adding more than one of the same item? Set the quantity.') + '</p>' + E : '') + (q > 1 ? '<p class="hx-sub">Serial and registration no. of each item</p>' + Array.apply(null, Array(q)).map(function (z, k) { return G + field('Item ' + (k + 1) + ' · serial no.', inp('serial_' + k, x['serial_' + k] || '')) + field('Item ' + (k + 1) + ' · registration no.', inp('reg_' + k, x['reg_' + k] || '')) + E; }).join('') : G + field('Serial no.', inp('serial', x.serial)) + field('Registration no.', inp('reg', x.reg)) + E) : G + (x.type === 'Unit / Room' ? field('Building / block', sel('parent', blds, x.parent, 'Not part of a building', 'data-chg="abld"')) : field('Building / block', inp('block', x.block || ''))) + field('Floor / area', inp('floor', x.floor)) + E + G + field('Property address', inp('address', x.address), true) + field('Capacity (people)', inp('capacity', x.capacity, 'number', 'min="0"'), x.type === 'Unit / Room') + E +
        G + field('Ownership', sel('own', ['Owned', 'Leased', 'Rented'], x.own || 'Owned', null, 'data-chg="aown"'), true) + (x.own && x.own !== 'Owned' ? field('Lessor / landlord', inp('lessor', x.lessor), true) : '<div></div>') + E + (x.own && x.own !== 'Owned' ? G + field('Lease start', inp('leaseFrom', x.leaseFrom, 'date'), true) + field('Lease end', inp('leaseTo', x.leaseTo, 'date')) + E + field('Monthly rent (USD)', inp('rent', x.rent, 'number', 'min="0"')) : '')) +
      G + field('Company', sel('company', uniq(K.M.companies.concat([x.company])), x.company, 'Select', 'data-chg="acof"'), true) + field('Site', sel('site', uniq((K.M.sites[x.company] || []).concat([x.site])), x.site, 'Select'), true) + E +
      G + field(m ? 'Purchase date' : 'Acquisition date', inp('date', x.date, 'date'), true) + field(m ? 'Purchase cost (USD)' : 'Cost / value (USD)', inp('cost', x.cost, 'number'), true) + E +
      G + field('Condition', sel('condition', DB().masters.assets.conditions, x.condition), true) + (a ? field('Status', sel('status', ss, x.status || ss[0]), true) : field('Location', inp('location', x.location))) + E + (a ? field('Location', inp('location', x.location)) : '') +
      G + field('Service interval', inp('interval', x.interval, 'number')) + field('Interval unit', sel('unit', ['days', 'km'], x.unit)) + E +
      (!m ? '<input type="checkbox" name="shareable" checked hidden>' : '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="shareable"' + (x.shareable ? ' checked' : '') + '> More than one employee can use it</label></div>');
    K.drawer(a ? 'Edit ' + esc(a.desc || a.tag) : 'Add asset', '', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="astSave">' + (a ? 'Save' : q > 1 ? 'Create ' + q + ' assets' : 'Create') + '</button>'); F = { a: a, x: x, room: rm, photo: ph }; photoBox();
  }
  function reform(o) { var f = form(); astForm(F.a, Object.assign({}, F.x, f, { room: F.room, photo: F.photo }, o)); }
  C.artf = function (t) { reform({ type: t.value }); };
  C.aown = function (t) { reform({ own: t.value }); };
  var QMAX = 50;
  C.aqty = function (t) { var n = parseInt(t.value, 10); if (!(n >= 1)) n = 1; if (n > QMAX) { n = QMAX; K.toast('Up to ' + QMAX + ' at a time', true); } reform({ qty: n }); };
  /* a room inside a building takes the company, site and address of that building */
  C.abld = function (t) { var b = asset(t.value); if (b) reform({ parent: b.tag, company: b.company, site: b.site, address: form().address || b.address }); };
  function form() { return K.formData(K.OV.querySelector('.hx-drawer-b')); }
  function need(scope, f, l) { var ok = true; l.forEach(function (p) { if (!String(f[p[0]] == null ? '' : f[p[0]]).trim()) { K.setErr(scope, p[1], 'Required'); ok = false; } }); return ok; }
  C.acatf = function (t) { reform({ category: t.value, type: '', status: '' }); };
  C.acof = function (t) { K.OV.querySelector('[name="site"]').innerHTML = K.opts(K.M.sites[t.value] || [], '', 'Site*'); K.enhance(K.OV); };
  A.astSave = function () {
    var f = form(), a = F.a; K.clearErr(K.OV); var rm = F.room, im = f.category === 'Immovable', ok = need(K.OV, f, (im ? [['type', 'Property type'], ['desc', 'Property / accommodation name'], ['address', 'Property address'], ['own', 'Ownership'], ['date', 'Acquisition date'], ['cost', 'Cost / value (USD)']].concat(f.type === 'Unit / Room' ? [['capacity', 'Capacity (people)']] : [], f.own && f.own !== 'Owned' ? [['lessor', 'Lessor / landlord'], ['leaseFrom', 'Lease start']] : []) : [['desc', 'Asset name / model'], ['type', 'Asset type'], ['date', 'Purchase date'], ['cost', 'Purchase cost (USD)']]).concat([['company', 'Company'], ['site', 'Site']]));
    if (im && f.leaseTo && f.leaseFrom && f.leaseTo < f.leaseFrom) { K.setErr(K.OV, 'Lease end', 'Must be after the lease start'); ok = false; }
    if (im && f.date && f.date > now()) { K.setErr(K.OV, 'Acquisition date', 'Cannot be a future date'); ok = false; } if (!ok) return;
    if (a && holders(a.tag).length && ['In stock', 'Vacant', 'Disposed', 'Transferred'].indexOf(f.status) >= 0) { K.setErr(K.OV, 'Status', (mov(a) ? 'Return' : 'Vacate') + ' it first'); return; }
    if (a && a.status === 'Under maintenance' && f.status !== a.status && DB().maint.some(function (m) { return m.asset === a.tag && m.status === 'In progress'; })) { K.setErr(K.OV, 'Status', 'Complete the open maintenance request first'); return; }
    var q = !a && !rm && f.category === 'Movable' ? Math.max(1, Math.min(QMAX, parseInt(f.qty, 10) || 1)) : 1;
    if (q > 1) {
      var sn = {}, bad = false; for (var k = 0; k < q; k++) { var v1 = String(f['serial_' + k] || '').trim().toLowerCase(); if (!v1) continue; if (sn[v1] || DB().assets.some(function (y) { return String(y.serial || '').trim().toLowerCase() === v1; })) { K.setErr(K.OV, 'Item ' + (k + 1) + ' · serial no.', sn[v1] ? 'Same serial no. as item ' + sn[v1] : 'Another asset has this serial no.'); bad = true; } sn[v1] = k + 1; }
      if (bad) return; return saveMany(f, q);
    }
    var t = a || { tag: freeTag(), history: [{ date: now(), text: 'Asset registered' }], lastService: '', status: f.category === 'Movable' ? 'In stock' : 'Vacant' };
    Object.assign(t, { category: f.category, type: f.type, desc: f.desc, serial: f.serial || '', reg: f.reg || '', address: f.address || '', parent: f.parent || '', capacity: f.capacity || '', date: f.date, cost: +f.cost || 0, company: f.company, site: f.site, location: f.location, condition: f.condition, shareable: !!f.shareable, interval: f.interval, unit: f.unit }); if (im) Object.assign(t, { block: f.block || '', floor: f.floor || '', own: f.own || 'Owned', lessor: f.own !== 'Owned' ? f.lessor || '' : '', leaseFrom: f.own !== 'Owned' ? f.leaseFrom || '' : '', leaseTo: f.own !== 'Owned' ? f.leaseTo || '' : '', rent: f.own !== 'Owned' ? f.rent || '' : '', serial: '', reg: '' }); if (f.status) t.status = f.status;
    if (a) log(t, 'Details edited'); else DB().assets.unshift(t);
    if ((PH[t.tag] || '') !== F.photo) keepPhoto(t.tag, F.photo); var back = a && UPV; K.audit((a ? 'Edited ' : 'Added ') + t.tag); K.closeOverlay(); K.save(); K.render(); if (back) astView(t.tag); K.toast((im ? 'Property' : 'Asset') + (a ? ' saved' : ' added'));
  };

  /* several of the same item: one asset each, bought together as one batch */
  function saveMany(f, q) {
    var b = nid('BAT'), tags = [];
    for (var k = 0; k < q; k++) {
      var t = { tag: freeTag(), history: [{ date: now(), text: 'Asset registered · item ' + (k + 1) + ' of ' + q + ' in batch ' + b }], lastService: '', status: 'In stock', batch: b, batchN: k + 1, batchQ: q };
      Object.assign(t, { category: f.category, type: f.type, desc: f.desc, serial: String(f['serial_' + k] || '').trim(), reg: String(f['reg_' + k] || '').trim(), address: '', parent: '', capacity: '', date: f.date, cost: +f.cost || 0, company: f.company, site: f.site, location: f.location, condition: f.condition, shareable: !!f.shareable, interval: f.interval, unit: f.unit });
      DB().assets.unshift(t); tags.push(t.tag); if (F.photo) keepPhoto(t.tag, F.photo);
    }
    K.audit('Added ' + q + ' assets in batch ' + b + ': ' + tags.join(', ')); K.closeOverlay(); K.save(); K.render();
    K.modal(q + ' assets added', '<p class="cpx-sub">' + esc(f.desc) + ' · batch ' + b + '. Each one has its own asset ID and history.</p><div class="as-bt">' + tags.map(function (g, k) { return '<button type="button" data-act="astBatchGo" data-id="' + g + '"><b>' + g + '</b><span>Item ' + (k + 1) + (f['serial_' + k] ? ' · ' + esc(String(f['serial_' + k]).trim()) : ' · no serial no.') + '</span><em>In stock</em></button>'; }).join('') + '</div>', '<button class="hx-btn pri" data-act="mclose">Done</button>');
  }
  A.astBatchGo = function (b) { K.closeModal(); astView(b.dataset.id); };
  function batchOf(a) { return a.batch ? DB().assets.concat(DB().deletedAssets || []).filter(function (y) { return y.batch === a.batch; }).sort(function (x, y) { return x.batchN - y.batchN; }) : []; }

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
  function audCards(tag) {
    var l = audOf(tag); if (!l.length) return nada('This asset has not been audited yet.');
    return '<div class="hcl">' + l.map(function (x) {
      var n = v2(x), it = n ? {} : x.items.find(function (i) { return i.tag === tag; }) || {}, ok = n ? x.found === 'Yes' && !x.diffs.length : it.found === 'OK', got = n ? x.found === 'Yes' : it.found !== 'Missing';
      return window.HXHC({ date: x.date, tone: ok ? 'green' : 'red', title: n ? x.type : 'Employee check', sub: 'By ' + (n ? x.by : ename(x.emp)), chip: audSt(x), act: 'data-act="audView" data-id="' + esc(x.id) + '"', open: 'Open audit', facts: [['Audit ID', x.id], ['Asset found', got ? 'Yes' : 'No'], ['Differences', n ? x.diffs.join(', ') || 'None' : ok ? 'None' : it.found, 1]] });
    }).join('') + '</div>';
  }
  function astView(tag) {
    var a = asset(tag); if (!a) return; var gone = DB().assets.indexOf(a) < 0, is = issueOf(tag), h = live(is), ms = DB().maint.filter(function (m) { return m.asset === tag; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; }), spent = ms.reduce(function (s, m) { return s + cost(m); }, 0), pay = {}, emps = 0, stay = [];
    ms.forEach(function (m) { if (!cost(m)) return; var p = partsOf(m), am = shareAmt(cost(m), p); p.forEach(function (x, n) { pay[x.emp] = (pay[x.emp] || 0) + am[n]; emps += am[n]; }); });
    DB().issues.filter(function (i) { return i.asset === tag; }).forEach(function (i) { i.custodians.forEach(function (c) { stay.push({ i: i, c: c }); }); }); stay.sort(function (x, y) { return x.c.from < y.c.from ? 1 : -1; });
    var word = mov(a) ? ['Given on', 'Returned on', 'With employee', 'Returned'] : ['Moved in', 'Moved out', 'Staying', 'Moved out'], v = verbs(a), act = a.status !== 'Disposed' && !gone, bld = a.parent && asset(a.parent);
    var info = [['Asset ID', a.tag], [mov(a) ? 'Type' : 'Property type', a.type], ['Company', a.company], ['Site', a.site]].concat(mov(a) ? [['Serial no.', a.serial], ['Registration no.', a.reg]] : [['Property address', a.address], ['Building / block', bld ? bld.desc : a.block], ['Floor / area', a.floor], ['Capacity', a.capacity ? h.length + ' of ' + a.capacity + ' used' : ''], ['Ownership', a.own || 'Owned']].concat(a.own && a.own !== 'Owned' ? [['Lessor / landlord', a.lessor], ['Lease period', [dOr(a.leaseFrom), a.leaseTo ? dOr(a.leaseTo) : 'open'].join(' to ')], ['Monthly rent', a.rent ? money(a.rent) : '']] : []), [['Condition', a.condition], ['Location', a.location], [mov(a) ? 'Purchase date' : 'Acquisition date', dOr(a.date)], [mov(a) ? 'Purchase cost' : 'Cost / value', money(a.cost)]], a.batch ? [['Batch', a.batch + ' · item ' + a.batchN + ' of ' + a.batchQ]] : []);
    var sib = batchOf(a);
    var tb = [['details', 'Details', th('Asset details', act ? icb('astEditFrom', tag, 'Edit asset', PEN) + icb('astDel', tag, 'Delete asset', BIN) : '') + kv(info)],
      ['cur', 'Current assignment' + (h.length ? ' (' + h.length + ')' : ''), th('Current assignment', act ? (h.length ? lnk('astReassign', tag, 'Reassign') + lnk('trnReturn', tag, v[1]) : '') + (canAdd(a) ? lnk('trnNewFor', tag, h.length ? '+ Assign employee' : '+ ' + (mov(a) ? 'Assign asset' : 'Allocate')) : '') : '') + (h.length ? window.HXASTHIST.tab('cur', a) : nada('Nobody has it right now.', act && canAdd(a) ? '<button type="button" class="hx-btn" data-act="trnNewFor" data-id="' + tag + '">' + (mov(a) ? 'Assign asset' : 'Allocate') + '</button>' : ''))],
      ['hist', 'Assignment history' + (stay.length ? ' (' + stay.length + ')' : ''), th('Assignment history') + (stay.length ? window.HXASTHIST.tab('hist', a) : nada('It has not been given to anyone yet.'))],
      ['aud', 'Audits' + (audOf(tag).length ? ' (' + audOf(tag).length + ')' : ''), th('Audit history', act ? lnk('audFor', tag, '+ Audit asset') : '') + audCards(tag)],
      ['mnt', 'Maintenance' + (ms.length ? ' (' + ms.length + ')' : ''), th('Maintenance', act ? lnk('mntNewFor', tag, '+ New request') : '') + (ms.length ? window.HXASTHIST.tab('mnt', a) : nada('No maintenance yet.'))]];
    if (sib.length > 1) tb.push(['bat', 'Same batch (' + sib.length + ')', th('Bought in the same batch', '<em class="as-bn">' + esc(a.batch) + '</em>') + box(['Asset ID', 'Item', 'Serial no.', 'Status', 'With'], sib.map(function (y) { var hh = DB().assets.indexOf(y) < 0 ? [] : holders(y.tag); return row('astView', y.tag, [code(y.tag) + (y.tag === tag ? ' ' + chip('This one', 'c-navy') : ''), y.batchN + ' of ' + y.batchQ, esc(blank(y.serial)), ast(DB().assets.indexOf(y) < 0 ? 'Deleted' : y.status), esc(hh.length ? hh.map(function (c) { return ename(c.emp); }).join(', ') : '-')]); }), '', 1)]);
    var pct = a.cost ? spent / a.cost * 100 : 0, dn = due(a), left = dn ? days(dn) : null;
    var body = '<div class="hx-row">' + chip(a.category, mov(a) ? 'c-navy' : 'c-purple') + ast(gone ? 'Deleted' : a.status) + (h.length > 1 ? chip('Shared by ' + h.length, 'c-blue') : '') + lastChip(tag, true) + '</div>' +
      (spent > a.cost * DB().masters.assets.replacePct / 100 && a.cost ? '<div class="hx-li" style="background:#FFF4E5;border-color:#fde68a"><b>Maintenance cost is over ' + DB().masters.assets.replacePct + '% of the purchase cost. Consider replacing this asset.</b></div>' : '') + parts(tag, tb) +
      '<div class="rec-low">' + low(mov(a) ? 'With employees now' : 'Staying here now', h.length ? '<em>' + h.length + (a.capacity ? ' of ' + a.capacity : '') + '</em>' : '', h.length ? '<div class="rec-next">' + h.map(function (c) { var e = emp(c.emp) || {}, k = aCost(tag, c); return person(c.emp, [c.emp, e.dept, e.designation, 'since ' + fmt(c.from)].filter(Boolean).join(' · '), k ? money(k) : (h.length > 1 ? c.share + '%' : '')); }).join('') + '</div>' : nada('Nobody has it right now.')) +
      low('Cost so far', '', '<div class="as-cost"><p><b>' + money(spent) + '</b><span>spent on maintenance' + (a.cost ? ', ' + (pct < 1 && pct > 0 ? 'under 1' : Math.round(pct)) + '% of the purchase cost' : '') + '</span></p><div class="rec-bar2"><u style="width:' + Math.min(100, pct) + '%"></u></div><div class="as-2"><span>Company paid<b>' + money(Math.round((spent - emps) * 100) / 100) + '</b></span><span>Employees paid<b>' + money(Math.round(emps * 100) / 100) + '</b></span></div></div>') +
      low('Next service', '', a.interval ? '<div class="as-cost"><p><b>' + (a.unit === 'km' ? 'Every ' + a.interval + ' km' : fmt(dn)) + '</b><span>' + (left == null ? 'Check the reading on the vehicle' : left < 0 ? -left + ' days overdue' : left === 0 ? 'Due today' : 'In ' + left + (left === 1 ? ' day' : ' days')) + '</span></p>' + (left == null ? '' : '<div class="rec-bar2 ' + (left < 0 ? 'late' : left <= 7 ? 'soon' : '') + '"><u style="width:' + Math.max(2, Math.min(100, 100 - left / a.interval * 100)) + '%"></u></div>') + '<div class="as-2"><span>Last service<b>' + dOr(a.lastService) + '</b></span><span>Interval<b>' + a.interval + ' ' + a.unit + '</b></span></div></div>' : nada('No service interval is set.', act ? '<button type="button" class="hx-btn" data-act="mntNewFor" data-id="' + tag + '">Maintenance request</button>' : '')) + '</div>' + hist(a.history);
    open(tag, a.desc || a.type, body, act ? (h.length ? '<button class="hx-btn" data-act="trnReturn" data-id="' + tag + '">' + v[1] + '</button>' : '') + (canAdd(a) ? '<button class="hx-btn pri" data-act="trnNewFor" data-id="' + tag + '">' + (h.length ? 'Assign employee' : v[0]) + '</button>' : '') : ''); if (PH[tag]) K.OV.dataset.ava = tag;
  }
  /* cost tied to one assignment: what the employee paid for maintenance of this asset while it was with them */
  function aCost(tag, c) { var t = 0; DB().maint.forEach(function (m) { if (m.asset !== tag || !cost(m) || m.date < c.from || (c.to && m.date > c.to)) return; var p = partsOf(m), am = shareAmt(cost(m), p); p.forEach(function (x, n) { if (x.emp === c.emp) t += am[n]; }); }); return Math.round(t * 100) / 100; }
  function ini2(n) { return String(n || '').split(/\s+/).map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase(); }
  A.astReassign = function (b) { var a = asset(b.dataset.id); if (!a) return; trnReturn(a); var ok0 = K.UI.mok; K.UI.mok = function () { var r = ok0.apply(this, arguments); if (r !== false) setTimeout(function () { trnForm(a.tag); }, 60); return r; }; };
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
    if (i.active && a) { if (canAdd(a)) out.push({ label: 'Assign employee', fn: function () { trnForm(a.tag); } }); out.push({ label: verbs(a)[1], fn: function () { trnReturn(a); } }, { label: 'Maintenance request', fn: function () { mntForm(a.tag); } }); }
    K.menu(b, out);
  };
  A.trnView = function (b) { trnView(b.dataset.id); };
  function trnView(id) {
    var i = trn(id), a = asset(i.asset) || {}, m = mov(a), w = m ? ['Issue', 'Given on', 'Returned on', 'Returned', 'With employee'] : ['Allocation', 'Moved in', 'Moved out', 'Vacated', 'Staying'], l = live(i), ret = i.custodians.filter(function (c) { return c.to; });
    var ev = []; i.custodians.forEach(function (c) { ev.push({ date: c.from, text: (m ? 'Given to ' : 'Moved in: ') + ename(c.emp) + (c.cond || i.condition ? ' · ' + (c.cond || i.condition) : '') }); if (c.to) ev.push({ date: c.to, text: (m ? 'Returned by ' : 'Moved out: ') + ename(c.emp) + (c.retCond ? ' · ' + c.retCond : '') }); }); if (i.ack) ev.push({ date: i.ackDate, text: 'Acknowledged' }); ev.sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    var tb = [['details', w[0] + ' details', th(w[0] + ' details') + kv([['Transaction ID', i.id], ['Transaction type', w[0]], ['Primary custodian', ename(i.primary)], ['Split method', i.custodians.length > 1 ? i.split : 'One employee'], [w[1], fmt(i.custodians[0].from)], ['Condition at handover', i.condition], ['Accessories', i.accessories], ['Acknowledged date', i.ack ? fmt(i.ackDate) : 'Pending']])],
      ['emp', 'Employees (' + i.custodians.length + ')', th('Employees') + box(['Employee ID', 'Employee', 'Department', 'Sub-Department', w[1], 'Expected return', w[2], 'Share', 'Status'], i.custodians.map(function (c) { var e = emp(c.emp) || {}; return row('', '', [code(c.emp), '<b>' + esc(ename(c.emp)) + '</b>', esc(blank(e.dept)), esc(blank(e.designation)), fmt(c.from), dOr(c.until), dOr(c.to), c.share + '%', c.to ? chip(w[3], 'c-gray') : chip(w[4], 'c-blue')]); }), '', 1)],
      ['ret', m ? 'Return' : 'Move out', th(m ? 'Return details' : 'Move-out details') + (ret.length ? kv([].concat.apply([], ret.map(function (c) { return [[ename(c.emp) + ' · ' + w[2].toLowerCase(), fmt(c.to)], [ename(c.emp) + ' · condition', c.retCond]].concat(c.retFiles ? [[ename(c.emp) + ' · evidence', c.retFiles]] : [], c.retNote ? [[ename(c.emp) + ' · remark', c.retNote]] : []); }))) : nada(m ? 'Not returned yet.' : 'Nobody has moved out yet.'))], ['docs', 'Documents (' + window.HXFILES.split(i.photos).length + ')', docSec(id, [['photos', i.photos, 'Photo or document']], 'photos')]];
    var body = '<div class="hx-row">' + chip(w[0], m ? 'c-navy' : 'c-purple') + (i.active ? chip('Active', 'c-blue') : chip(w[3], 'c-gray')) + (l.length > 1 ? chip('Shared by ' + l.length, 'c-blue') : '') + '</div>' + parts(id, tb) +
      '<div class="rec-low">' + low('Asset', lnk('astView', i.asset, 'Open asset'), '<div class="rec-next">' + card(a) + '</div>') +
      low('Handover', '', '<div class="as-cost"><p><b>' + fmt(i.custodians[0].from) + '</b><span>' + esc(w[1].toLowerCase() + ' · ' + (i.condition || 'condition not noted')) + '</span></p><div class="as-2"><span>Accessories<b>' + esc(i.accessories || '-') + '</b></span><span>Acknowledged<b>' + (i.ack ? fmt(i.ackDate) : 'Pending') + '</b></span></div></div>') +
      low(m ? 'Return' : 'Move out', '', ret.length ? '<div class="as-cost"><p><b>' + fmt(ret[ret.length - 1].to) + '</b><span>' + esc((l.length ? ret.length + ' of ' + i.custodians.length + ' ' + w[3].toLowerCase() : 'all ' + w[3].toLowerCase()) + (ret[ret.length - 1].retCond ? ' · ' + ret[ret.length - 1].retCond : '')) + '</span></p></div>' : nada(m ? 'Not returned yet.' : 'Nobody has moved out yet.')) + '</div>' + hist(ev);
    open(id, a.desc || i.asset, body, i.active ? '<button class="hx-btn" data-act="trnReturn" data-id="' + i.asset + '">' + verbs(a)[1] + '</button>' + (canAdd(a) ? '<button class="hx-btn pri" data-act="trnNewFor" data-id="' + i.asset + '">Assign employee</button>' : '') : '<button class="hx-btn" data-act="astView" data-id="' + i.asset + '">Open asset</button>'); if (PH[i.asset]) K.OV.dataset.ava = i.asset;
  }
  /* documents of a request, a transaction, an audit or an expense: same rows and same popup as in Recruitment */
  window.HXSLOT = function (k, id) {
    var o = /^MNT/.test(id) ? mnt(id) : /^TRN/.test(id) ? trn(id) : /^AUD/.test(id) ? DB().audits.find(function (y) { return y.id === id; }) : ex(id); if (!o) return null;
    return { t: { photos: 'Photos and documents', invoice: 'Invoice', receipt: 'Receipt / bill' }[k], get: function () { return o[k]; }, set: function (l, w) { if (/^EXP|:/.test(id) || k === 'receipt') exRec(o)[k] = l.join(', '); o[k] = l.join(', '); (o.history = o.history || []).push({ date: now(), text: 'Documents: ' + w, by: (K.ME && K.ME.name) || 'HR' }); K.audit('Documents of ' + id + ': ' + w); }, again: function () { K.closeOverlay(); if (/^AUD/.test(id)) audView(id); else if (/^(MNT|TRN)/.test(id)) again(id); else expView(id); } };
  };
  function docSec(id, l, add) {
    var h = window.HXREC, d = [].concat.apply([], l.map(function (x) { return h.docsOf(x[1], x[2], x[0], id); }));
    return th('Documents', '<button type="button" class="hx-btn sm" data-act="docNew" data-s="' + add + '" data-id="' + id + '">+ Add document</button>') + (d.length ? h.docRows(d) : nada('No documents yet.'));
  }
  A.trnNew = function () { trnForm(''); };
  A.trnNewFor = function (b) { trnForm(b.dataset.id); };
  function trnForm(tag) {
    sync(); var free = DB().assets.filter(function (a) { return a.tag === tag || (canAdd(a) && (!holders(a.tag).length || a.shareable)); }), G = '<div class="hx-grid2">', a = asset(tag);
    var body = '<p class="hx-sub">Which asset?</p>' + picker(tag, free, function (a) { trnPicked(a); }) + '<p class="hx-sub">Who is it for?</p>' + G + field('Company', sel('fco', [], '', 'All companies', 'data-chg="trnCo"')) + field('Department', sel('fde', [], '', 'All departments', 'data-chg="trnDe"')) + '</div>' +
      '<div class="hx-field sl-ppl" id="as-mem"></div><div id="as-share"></div>' + G + field('Given on', inp('from', now(), 'date'), true) + field('Expected return', inp('until', '', 'date')) + '</div>' + G + field('Condition at handover', sel('condition', ['New', 'Old'], a && a.condition !== 'New' ? 'Old' : 'New'), true) + field('Accessories', inp('accessories', '')) + '</div>' + field('Photos', K.fileInp('photos', '')) +
      '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="ack"> The employee acknowledged receipt*</label><span class="hx-err" data-err="ack"></span></div>';
    K.drawer(a && holders(tag).length ? 'Assign employee' : 'Issue / allocate asset', '', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="trnSave">' + (a && !mov(a) ? 'Allocate' : 'Issue') + '</button>');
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
  function trnPicked(a) { var b = F.ov.querySelector('[data-act="trnSave"]'); if (b) b.textContent = a && !mov(a) ? 'Allocate' : 'Issue'; if (a) { var cs = F.ov.querySelector('[name="condition"]'); cs.value = a.condition === 'New' ? 'New' : 'Old'; K.enhance(F.ov); } if (a && !F.ids.length) { F.co = a.company; F.de = ''; fills(); } mem(); };
  function drop() { if (F.cands && F.ids.length && !pool().some(function (e) { return e.id === F.ids[0]; })) { F.ids = []; whoDraw(); } }
  C.trnCo = function (t) { F.co = t.value; F.de = ''; fills(); drop(); }; C.trnDe = function (t) { F.de = t.value; fills(); drop(); };
  function mem() { var ph = F.ov.querySelector('#as-mem'); ph.innerHTML = window.SLPeople.field('Employees*', F.ids.map(function (id) { var e = people().find(function (x) { return x.id === id; }) || { name: id }; return { id: id, name: e.name }; }), 'asPick', 'asDrop') + '<span class="hx-err" data-err="mem"></span>'; share(); }
  A.asDrop = function (b) { F.ids = F.ids.filter(function (x) { return x !== b.dataset.id; }); mem(); };
  A.asPick = function () {
    var a = asset(F.ov.querySelector('[name="asset"]').value), busy = a ? holders(a.tag).map(function (c) { return c.emp; }) : [], keep = F.ids.slice(), l = pool(), all = people();
    keep.concat(busy).forEach(function (id) { if (!l.some(function (e) { return e.id === id; })) { var e = all.find(function (x) { return x.id === id; }); if (e) l = [e].concat(l); } });
    window.SLPeople.open({ title: 'Assign employees', ph: 'Search employees', unit: 'Employees', picked: keep, people: l.map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.company, e.dept].filter(Boolean).join(', '), tag: e.designation || 'No sub-department', locked: busy.indexOf(e.id) >= 0, note: 'Has it' }; }), done: function (ids) { F.ids = ids; mem(); } });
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
    if (all.length > 1) a.shareable = true; /* New / Old belongs to the handover; the asset keeps its own Good, Fair or Damaged */ a.condition = f.condition === 'New' ? 'New' : a.condition && a.condition !== 'New' ? a.condition : 'Good'; a.status = mov(a) ? 'Issued' : 'Occupied'; log(a, (mov(a) ? 'Issued to ' : 'Allocated to ') + ids.map(ename).join(', ')); K.audit('Issued ' + a.tag); K.closeOverlay(); K.save(); K.render(); K.toast(mov(a) ? 'Asset issued' : 'Asset allocated');
  };
  A.trnReturn = function (b) { trnReturn(asset(b.dataset.id)); };
  /* takes an asset back from some of the employees who have it; used by Return and by Exit clearance */
  function give(a, i, h, ids, f) {
    var m = mov(a); h.forEach(function (c) { if (ids.indexOf(c.emp) >= 0) { c.to = f.to; c.retCond = f.cond; c.retFiles = f.ev || ''; c.retNote = String(f.why || '').trim(); } }); var rest = live(i);
    if (!rest.length) { i.active = false; if (a.status !== 'Under maintenance') a.status = m ? 'In stock' : 'Vacant'; }
    else { if (ids.indexOf(i.primary) >= 0) i.primary = f.np || rest[0].emp; var t = rest.reduce(function (s, c) { return s + (i.split === 'Custom %' ? +c.share || 0 : 1); }, 0) || 1, left = 100; rest.forEach(function (c) { c.share = Math.floor((i.split === 'Custom %' ? +c.share || 0 : 1) / t * 100); left -= c.share; }); rest.find(function (c) { return c.emp === i.primary; }).share += left; }
    if (f.lost) log(a, 'Lost by ' + ids.map(ename).join(', ') + (f.why ? ': ' + f.why : '')); else { a.condition = f.cond; log(a, (m ? 'Returned by ' : 'Vacated by ') + ids.map(ename).join(', ') + ' (' + f.cond + ')'); }
  }
  function giveBack(tag, emp, o) {
    var a = asset(tag), i = issueOf(tag); if (!a || !i) return; give(a, i, live(i), [emp], { to: o.on, cond: o.cond, ev: o.files, why: o.note, lost: o.lost });
    if (o.lost && !live(i).length) { a.writeOff = { date: o.on, reason: 'Lost', by: o.by, remarks: o.note, prev: a.status, at: new Date().toISOString(), user: (K.M.users || [])[0] || '' }; (a.writeOffs = a.writeOffs || []).push(a.writeOff); a.status = 'Written Off'; }
    K.audit((o.lost ? 'Lost ' : 'Return ') + tag); K.save();
  }
  function trnReturn(a) {
    var i = issueOf(a.tag), h = live(i), m = mov(a), who = m ? 'Who is returning it?' : 'Who is leaving?', ids = h.length === 1 ? [h[0].emp] : [];
    K.modal((m ? 'Return ' : 'Vacate ') + a.tag, '<div class="hx-field sl-ppl" id="as-ret"></div>' + '<div class="hx-grid2">' + field(m ? 'Returned on' : 'Moved out on', inp('to', now(), 'date'), true) + field('Condition at return', sel('cond', ['Damaged', 'Good', 'Fair'], 'Good'), true) + '</div>' + '<div id="as-np"></div>' + field('Photo or evidence', K.fileInp('ev', '')) + field('Remark', inp('why', '', 'text', 'maxlength="200"')), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + (m ? 'Return' : 'Vacate') + '</button>');
    var md = K.MD; function draw() { md.querySelector('#as-ret').innerHTML = window.SLPeople.field(who + '*', ids.map(function (x) { return { id: x, name: ename(x) }; }), 'asRet', 'asRetX') + '<span class="hx-err" data-err="ret"></span>'; var rest = h.filter(function (c) { return ids.indexOf(c.emp) < 0; }); md.querySelector('#as-np').innerHTML = ids.indexOf(i.primary) >= 0 && rest.length > 1 ? field('New primary custodian', sel('np', rest.map(function (c) { return [c.emp, ename(c.emp)]; }), rest[0].emp), true) : ''; K.enhance(md); }
    A.asRetX = function (b) { ids = ids.filter(function (x) { return x !== b.dataset.id; }); draw(); };
    A.asRet = function () { window.SLPeople.open({ title: who, ph: 'Search employees', unit: 'Employees', picked: ids, people: h.map(function (c) { var e = emp(c.emp) || {}; return { id: c.emp, name: ename(c.emp), sub: c.emp + ' · since ' + fmt(c.from), tag: e.designation || 'No sub-department' }; }), done: function (l) { ids = l; draw(); } }); };
    draw();
    K.UI.mok = function () {
      var f = K.formData(md.querySelector('.hx-modal')); K.clearErr(md); if (!ids.length) { K.setErr(md, 'ret', 'Choose at least one employee'); return false; } if (!f.to) { K.setErr(md, m ? 'Returned on' : 'Moved out on', 'Required'); return false; }
      if (h.some(function (c) { return ids.indexOf(c.emp) >= 0 && f.to < c.from; })) { K.setErr(md, m ? 'Returned on' : 'Moved out on', 'Cannot be before the given date'); return false; }
      give(a, i, h, ids, f);
      K.audit('Return ' + a.tag); done(a); K.toast(f.cond === 'Damaged' ? 'Marked as damaged. Raise a maintenance request if it needs repair.' : m ? 'Asset returned' : 'Room vacated');
    };
  }

  /* ---------- accommodation ---------- */
  function rooms() {
    var list = DB().assets.filter(function (a) { return (a.type === 'Unit / Room' || a.type === 'Building') && !gone(a) && window.HXCO.ok(a.company) && (!S.rst || a.status === S.rst) && hit('rq', [a.tag, a.desc, a.address, names(holders(a.tag))]); });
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
  /* no approve or reject: a request is worked on, then closed; or cancelled */
  var STEP = { Requested: [['Start work', 'In progress']], Approved: [['Start work', 'In progress']], 'In progress': [['Mark completed', 'Completed']], Completed: [] };
  function live2(m) { return ['Requested', 'Approved', 'In progress', 'Completed'].indexOf(m.status) >= 0; }
  function endItems(m) { return live2(m) ? [{ label: 'Close', fn: function () { closeM(m); } }, { label: 'Cancel', danger: true, fn: function () { cancelM(m); } }] : []; }
  A.mntMenu = function (b, e) { e.stopPropagation(); var m = mnt(b.dataset.id); K.menu(b, [{ label: 'View', fn: function () { mntView(m.id); } }].concat((STEP[m.status] || []).map(function (s) { return { label: s[0], fn: function () { step(m, s[1]); } }; }), endItems(m), [{ label: 'Open asset', fn: function () { astView(m.asset); } }])); };
  A.mntClose = function (b) { closeM(mnt(b.dataset.id)); }; A.mntCancel = function (b) { cancelM(mnt(b.dataset.id)); };
  function backAsset(m) { var a = asset(m.asset); if (a && a.status === 'Under maintenance') { a.status = holders(a.tag).length ? (mov(a) ? 'Issued' : 'Occupied') : mov(a) ? 'In stock' : 'Vacant'; log(a, 'Back from maintenance (' + m.id + ')'); } }
  function closeM(m) {
    var a = asset(m.asset) || {}, done0 = m.status === 'Completed';
    K.modal('Close ' + m.id, '<p class="cpx-sub">' + esc((a.desc || m.asset) + ' · ' + m.type) + '</p>' + (done0 ? '' : '<p class="hx-help">The work is not marked completed yet. Closing confirms it is finished.</p><div class="hx-grid2">' + field('Actual cost (USD)', inp('act', m.act, 'number', 'min="0"')) + field('Work end', inp('end', m.end || now(), 'date'), true) + '</div>') + field('Resolution remarks', K.ta('res', ''), true) + '<label class="hx-check"><input type="checkbox" name="ok"> I confirm the work is complete</label><span class="hx-err" data-err="Confirm"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Close request</button>');
    var md = K.MD; K.UI.mok = function () {
      var f = K.formData(md.querySelector('.hx-modal')), ok = true; K.clearErr(md); if (!f.res.trim()) { K.setErr(md, 'Resolution remarks', 'Required'); ok = false; } if (!done0 && !f.end) { K.setErr(md, 'Work end', 'Required'); ok = false; } if (!done0 && f.act !== '' && +f.act < 0) { K.setErr(md, 'Actual cost (USD)', 'Cannot be negative'); ok = false; } if (!f.ok) { K.setErr(md, 'Confirm', 'Please confirm'); ok = false; } if (!ok) return false;
      if (!done0) { if (f.act !== '') m.act = +f.act; m.end = f.end; backAsset(m); }
      m.resolution = f.res.trim(); m.closedOn = now();
      if (+m.act > 0) {
        DB().expenses.push({ id: nid('EXPA'), who: m.by === 'System' ? (holders(m.asset)[0] || {}).emp || 'EMP-0102' : m.by, linked: 'Asset · ' + m.asset + ' · ' + m.id, type: 'Asset maintenance', amount: +m.act, currency: 'USD', covered: m.bearer === 'Company' ? 'Company' : m.bearer === 'Employee' ? 'Employee' : 'Split', receipt: m.invoice, refund: 0, approval: 'Approved', date: now() });
        var p = partsOf(m), am = shareAmt(+m.act, p); p.forEach(function (x, n) { DB().recov.push({ id: nid('REC'), who: x.emp, amount: am[n], reason: 'Maintenance ' + m.id + ' (' + x.share + '%)', source: m.id, approvedBy: '', method: m.recovery || 'Payroll deduction', status: 'Pending' }); });
      }
      setM(m, 'Closed', 'Closed: ' + m.resolution); K.toast(m.id + ' closed');
    };
  }
  function cancelM(m) {
    K.modal('Cancel ' + m.id + '?', '<p class="cpx-sub">' + esc(((asset(m.asset) || {}).desc || m.asset) + ' · ' + m.type) + '</p><p class="hx-help">No more work is done on this request. Its history stays.</p>' + field('Cancellation reason', K.ta('why', ''), true), '<button class="hx-btn" data-act="mclose">Keep request</button><button class="hx-btn danger" data-act="mok">Cancel request</button>');
    var md = K.MD; K.UI.mok = function () { var f = K.formData(md.querySelector('.hx-modal')); K.clearErr(md); if (!f.why.trim()) { K.setErr(md, 'Cancellation reason', 'Required'); return false; } m.cancelReason = f.why.trim(); backAsset(m); setM(m, 'Cancelled', 'Cancelled: ' + m.cancelReason); K.toast(m.id + ' cancelled'); };
  }
  A.mntView = function (b) { mntView(b.dataset.id); };
  A.mntStep = function (b) { step(mnt(b.dataset.id), b.dataset.v); };
  function mntView(id) {
    var m = mnt(id), a = asset(m.asset) || {}, p = partsOf(m), t = cost(m) || +m.est || 0, am = shareAmt(t, p);
    open(id, m.type, '<div class="hx-row">' + mst(m.status) + chip(m.priority + ' priority', 'c-navy') + '</div>' + parts(id, [['details', 'Details', th('Request details', lnk('astView', m.asset, 'Open asset')) + kv([['Asset ID', m.asset], ['Asset', a.desc], ['Category', a.category], ['Reported by', m.by === 'System' ? 'System' : ename(m.by)], ['Reported date', fmt(m.date)], ['Vendor', m.vendor], ['Approver', +m.est > DB().masters.assets.approvalLimit ? 'Management' : 'Assets team'], ['Estimate cost', money(m.est)], ['Actual cost', money(m.act)], ['Work start date', dOr(m.start)], ['Work end date', dOr(m.end)], ['Paid by', m.bearer], ['Recovery method', m.recovery], ['Invoice', m.invoice], ['Next service date', dOr(m.nextService)]].concat(m.resolution ? [['Resolution', m.resolution]] : [], m.cancelReason ? [['Cancellation reason', m.cancelReason]] : []))], ['problem', 'Problem', th('Problem') + '<div class="rec-box"><span>Description</span><p>' + esc(m.problem) + '</p>' + '</div>'], ['docs', 'Documents (' + (window.HXFILES.split(m.photos).length + window.HXFILES.split(m.invoice).length) + ')', docSec(id, [['photos', m.photos, 'Photo or document'], ['invoice', m.invoice, 'Invoice']], 'photos')]]) +
      '<p class="hx-sub">Cost split</p>' + box(['Employee ID', 'Paid by', 'Share', cost(m) ? 'Amount' : 'Amount (estimate)', 'Recovery'], p.length ? p.map(function (x, n) { var r = DB().recov.find(function (y) { return y.source === m.id && y.who === x.emp; }); return row('', '', [code(x.emp), '<b>' + esc(ename(x.emp)) + '</b>', x.share + '%', t ? money(am[n]) : '-', r ? chip(r.status, r.status === 'Approved' ? 'c-green' : r.status === 'Rejected' ? 'c-red' : 'c-amber') : 'After closing']); }) : [row('', '', ['-', '<b>Company</b>', '100%', t ? money(t) : '-', 'None'])], '') + hist(m.history),
      (live2(m) ? '<button class="hx-btn" data-act="mntCancel" data-id="' + id + '">Cancel request</button>' : '') + (m.status === 'Completed' ? '<button class="hx-btn pri" data-act="mntClose" data-id="' + id + '">Close</button>' : (STEP[m.status] || []).map(function (s) { return '<button class="hx-btn pri" data-act="mntStep" data-id="' + id + '" data-v="' + s[1] + '">' + s[0] + '</button>'; }).join('') + (live2(m) ? '<button class="hx-btn" data-act="mntClose" data-id="' + id + '">Close</button>' : ''))); if (PH[m.asset]) K.OV.dataset.ava = m.asset;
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
    sync(); var l = DB().assets.filter(function (a) { return !gone(a); }), G = '<div class="hx-grid2">';
    K.drawer('Maintenance request', '', '<p class="hx-sub">Which asset?</p>' + picker(tag, l, function () { C.mntAsset(); }) + '<p class="hx-sub">What is the problem?</p>' + G + field('Request type', sel('type', ['Breakdown repair', 'Scheduled service', 'Inspection', 'Damage repair', 'Replacement'], '', 'Select'), true) + field('Priority', sel('priority', ['Low', 'Medium', 'High'], 'Medium'), true) + '</div>' + G + field('Reported by', sel('by', empOpts(), '', 'Select'), true) + field('Reported on', inp('date', now(), 'date'), true) + '</div>' + field('Problem description', K.ta('problem', ''), true) + field('Photos', K.fileInp('photos', '')) + G + field('Vendor', inp('vendor', '', 'text', 'list="as-vlist" autocomplete="off"')) + '<datalist id="as-vlist">' + vendors().map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist>' + field('Estimated cost (USD)', inp('est', '', 'number', 'data-inp="mntEst"')) + '</div>' + '<div id="as-ven"></div>' + field('Who pays', sel('bearer', ['Company', 'Employee', 'Shared employees'], 'Company', null, 'data-chg="mntPay"'), true) + '<div id="as-split"></div>', '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="mntSave">Create</button>');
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
    var ov = F.ov, f = K.formData(ov.querySelector('.hx-drawer-b')); K.clearErr(ov); var ok = need(ov, f, [['asset', 'Asset'], ['type', 'Request type'], ['by', 'Reported by'], ['date', 'Reported on'], ['problem', 'Problem description']]); var ven = String(f.vendor || '').trim(); if (f.type === 'Damage repair' && !f.photos) { K.setErr(ov, 'Photos', 'Add photos of the damage'); ok = false; } if (f.bearer === 'Employee' && !f.payer) { K.setErr(ov, 'Employee who pays', 'Required'); ok = false; } var sp = split(f.asset, now()); if (f.bearer === 'Shared employees' && sp.length < 2) { K.setErr(ov, 'Who pays', 'The asset is not shared now'); ok = false; } if (!ok) return;
    var a = asset(f.asset), m = { id: nid('MNT'), asset: f.asset, type: f.type, by: f.by, date: f.date, problem: f.problem, photos: f.photos, priority: f.priority, vendor: ven, est: f.est, act: '', invoice: '', start: '', end: '', bearer: f.bearer, payer: f.payer || '', recovery: f.bearer === 'Company' ? '' : f.recovery, nextService: '', status: 'Requested', prevStatus: a.status, history: [{ date: now(), text: 'Requested' }] }; keepEmp(f.by);
    if (f.bearer === 'Shared employees') m.splitSnapshot = sp; if (ven) { var D = DB(); D.vendors = Array.isArray(D.vendors) ? D.vendors : []; if (vendors().indexOf(ven) < 0) D.vendors.push(ven); } DB().maint.push(m); K.audit('Maintenance ' + m.id); S.mtab = 'Open'; K.closeOverlay(); K.save(); K.render(); K.toast('Request ' + m.id + ' submitted');
  };

  /* ---------- audit: one asset at a time, checked against the asset register ----------
     Older audits (one employee, several assets) stay readable and keep their recovery approval. */
  var AUD_T = ['Periodic audit', 'Spot check', 'Handover check', 'Exit clearance'], AUD_W = ['Missing', 'Lost', 'Stolen', 'Moved without a record', 'Not known'];
  function bad(x) { return x.items.filter(function (i) { return i.found !== 'OK'; }).length; }
  function aud(id) { return (DB().audits || []).find(function (x) { return x.id === id; }); }
  function v2(x) { return x && x.v === 2; }
  function audCol(s) { return { Verified: 'c-green', Approved: 'c-green', Discrepancy: 'c-red', Resolved: 'c-blue', Pending: 'c-amber' }[s] || 'c-gray'; }
  function audSt(x) { return chip(x.status, audCol(x.status)); }
  function audCo(x) { return v2(x) ? (asset(x.tag) || {}).company || x.company : (emp(x.emp) || {}).company; }
  /* audits that cover an asset: the new ones and the older employee audits that listed it */
  function audOf(tag) { return (DB().audits || []).filter(function (x) { return v2(x) ? x.tag === tag : (x.items || []).some(function (i) { return i.tag === tag; }); }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)); }); }
  function lastAud(tag) { return audOf(tag)[0]; }
  function lastChip(tag, long) { var x = lastAud(tag); if (!x) return long ? chip('Not audited yet', 'c-gray') : '-'; var s = v2(x) ? x.status : (x.items.find(function (i) { return i.tag === tag; }) || {}).found === 'OK' ? 'Verified' : 'Discrepancy'; return chip((long ? 'Last audit: ' : '') + s + ' · ' + fmt(x.date).slice(0, 6), audCol(s)); }
  function audWho(x) { return v2(x) ? (asset(x.tag) || {}).desc || x.tag : ename(x.emp); }
  function audits() {
    var l = (DB().audits || []).filter(function (x) { var a = v2(x) ? asset(x.tag) || {} : {}; return window.HXCO.ok(audCo(x)) && (!S.ast || x.status === S.ast) && hit('aq', v2(x) ? [x.id, x.tag, a.desc, a.serial, x.by] : [x.id, x.emp, ename(x.emp)]); });
    var st = uniq((DB().audits || []).map(function (x) { return x.status; }));
    return sec('Asset audit', 'Audit List', '', search('aq', 'Search audit, asset or serial no.') + filt('ast', st, 'All statuses') + window.HXCO.sel(), l.length ? table(['Audit ID', 'Asset ID', 'Asset', 'Audit type', 'Audit date', 'Audited by', 'Found', 'Differences', 'Status'], l.map(function (x) {
      if (!v2(x)) return row('audView', x.id, [code(x.id), x.items.length + ' assets', '<b>' + esc(ename(x.emp)) + '</b>', 'Employee check', fmt(x.date), '-', '-', bad(x) ? chip(bad(x) + ' missing / damaged', 'c-red') : '-', audSt(x)], 'audMenu');
      var a = asset(x.tag) || {}; return row('audView', x.id, [code(x.id), code(x.tag), named(a), esc(x.type), fmt(x.date), esc(x.by), x.found === 'Yes' ? chip('Yes', 'c-green') : chip('No', 'c-red'), x.diffs.length ? chip(x.diffs.length + (x.diffs.length === 1 ? ' difference' : ' differences'), 'c-red') : chip('None', 'c-green'), audSt(x)], 'audMenu');
    }), 2) : none('No audits yet. Use + Asset audit to check an asset against the register.'));
  }
  function audItems(x) {
    if (!v2(x)) return [{ label: 'View', fn: function () { audView(x.id); } }].concat(x.status === 'Approved' ? [] : [{ label: 'Approve recovery', fn: function () { audOk(x); } }]);
    return [{ label: 'View', fn: function () { audView(x.id); } }, { label: 'Open asset', fn: function () { astView(x.tag); } }].concat(x.status === 'Resolved' ? [] : [{ label: 'Edit', fn: function () { audForm(x.tag, x); } }], x.status === 'Discrepancy' ? [{ label: 'Resolve', fn: function () { audResolve(x); } }] : []);
  }
  A.audMenu = function (b, e) { e.stopPropagation(); K.menu(b, audItems(aud(b.dataset.id))); };
  A.audView = function (b) { audView(b.dataset.id); };
  A.audApprove = function (b) { audOk(aud(b.dataset.id)); };
  A.audEdit = function (b) { var x = aud(b.dataset.id); audForm(x.tag, x); };
  A.audFix = function (b) { audResolve(aud(b.dataset.id)); };
  A.audFor = function (b) { audForm(b.dataset.id, null, true); };
  function audView(id) {
    var x = aud(id); if (!x) return; if (!v2(x)) return oldAudView(x);
    var a = asset(x.tag) || {}, R = x.rows || [];
    var cmp = '<div class="au-cmp"><div class="au-cr h"><span>Checked</span><span>On record</span><span>Found</span><span></span></div>' + R.map(function (r) { return '<div class="au-cr' + (r.ok ? '' : ' bad') + '"><b>' + esc(r.k) + '</b><span>' + esc(blank(r.rec)) + '</span><span>' + esc(blank(r.got)) + '</span>' + (r.ok ? chip('Matches', 'c-green') : chip('Different', 'c-red')) + '</div>'; }).join('') + '</div>';
    var tb = [['details', 'Details', th('Audit details', x.status === 'Resolved' ? '' : icb('audEdit', id, 'Edit audit', PEN)) + kv([['Audit ID', x.id], ['Audit date', fmt(x.date)], ['Audit type', x.type], ['Audited by', x.by], ['Asset ID', x.tag], ['Asset', a.desc], ['Serial no.', a.serial], ['Physically available', x.found], ['Audit status', x.status]].concat(x.found === 'No' ? [['What happened', x.what], ['Last seen', x.lastSeen]] : []))],
      ['cmp', 'Record vs found' + (x.diffs.length ? ' (' + x.diffs.length + ')' : ''), th('Record vs found', x.applied ? chip('Asset record updated', 'c-blue') : '') + cmp + (x.details ? '<div class="rec-box"><span>Discrepancy details</span><p>' + esc(x.details) + '</p></div>' : '') + (x.change ? '<div class="rec-box"><span>What changed in the condition</span><p>' + esc(x.change) + '</p></div>' : '')],
      ['docs', 'Documents (' + window.HXFILES.split(x.photos).length + ')', docSec(id, [['photos', x.photos, 'Photo or document']], 'photos')], ['ev', 'Remarks', th('Remarks') + kv([['Proposed recovery', x.proposed ? money(x.proposed) : '']]) + (x.notes || x.remarks ? '<div class="rec-box">' + (x.notes ? '<span>Verification notes</span><p>' + esc(x.notes) + '</p>' : '') + (x.remarks ? '<span>Remarks</span><p>' + esc(x.remarks) + '</p>' : '') + '</div>' : '')]];
    if (x.res) tb.push(['res', 'Resolution', th('Resolution') + kv([['Resolved on', fmt(x.res.date)], ['Resolved by', x.res.by], ['Asset record updated', x.applied ? 'Yes' : 'No'], ['Recovery', x.res.amount ? money(x.res.amount) + ' · ' + x.res.method : 'None']]) + '<div class="rec-box"><span>Resolution note</span><p>' + esc(x.res.note) + '</p></div>']);
    open(id, a.desc || x.tag, '<div class="hx-row">' + audSt(x) + chip(x.type, 'c-navy') + (x.diffs.length ? chip(x.diffs.join(', '), 'c-red') : '') + '</div>' + parts(id, tb) + hist(x.history),
      '<button class="hx-btn" data-act="astView" data-id="' + esc(x.tag) + '">Open asset</button>' + (x.status === 'Discrepancy' ? '<button class="hx-btn pri" data-act="audFix" data-id="' + id + '">Resolve</button>' : ''));
    if (PH[x.tag]) K.OV.dataset.ava = x.tag;
  }
  function oldAudView(x) {
    var id = x.id, e = emp(x.emp) || {}; open(id, ename(x.emp), '<div class="hx-row">' + audSt(x) + '</div>' + parts(id, [['details', 'Details', th('Audit details') + kv([['Audit ID', x.id], ['Employee ID', x.emp], ['Company', e.company], ['Department', e.dept], ['Sub-Department', e.designation], ['Audit date', fmt(x.date)], ['Evidence', x.evidence], ['Proposed recovery amount', money(x.proposed)], ['Approved recovery amount', x.status === 'Approved' ? money(x.approved) : '']])]]) + '<p class="hx-sub">Assets checked</p>' + box(['Asset ID', 'Asset', 'Type', 'Result'], x.items.map(function (i) { var a = asset(i.tag) || {}; return row('astView', i.tag, [code(i.tag), '<b>' + esc(a.desc || '-') + '</b>', esc(a.type), chip(i.found, i.found === 'OK' ? 'c-green' : 'c-red')]); }), 'This employee had no assets.') + hist([{ date: x.date, text: 'Audit done' }].concat(x.status === 'Approved' ? [{ date: x.okDate || x.date, text: 'Recovery approved, ' + money(x.approved) }] : [])), x.status === 'Approved' ? '' : '<button class="hx-btn pri" data-act="audApprove" data-id="' + id + '">Approve recovery</button>');
  }

  /* the form: A audit information, B asset, C physical check, D evidence. Fields appear only when they apply */
  var AU = null;
  A.audNew = function () { audForm('', null); };
  function seg(name, l, v) { return '<div class="au-seg" role="radiogroup">' + l.map(function (x) { return '<label><input type="radio" name="' + name + '" value="' + esc(x[0]) + '" data-chg="auChg"' + (x[0] === v ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div>'; }
  function rv(n) { var r = AU.ov.querySelector('[name="' + n + '"]:checked'); return r ? r.value : ''; }
  function aval(n) { var e = AU.ov.querySelector('[name="' + n + '"]'); return e ? e.value : ''; }
  function where(a) { return [a.site, a.location || a.address].filter(Boolean).join(' · '); }
  function audForm(tag, x, back) {
    sync(); var G = '<div class="hx-grid2">', E = '</div>', a = tag && asset(tag), cond = DB().masters.assets.conditions;
    x = x || null;
    var body = '<p class="hx-sub">Audit information</p>' + G + field('Audit reference', inp('ref', x ? x.id : 'Given when you save', 'text', 'readonly')) + field('Audit date', inp('date', x ? x.date : now(), 'date', 'max="' + now() + '"'), true) + E +
      G + field('Audit type', sel('type', AUD_T, x ? x.type : 'Periodic audit'), true) + field('Audited by', sel('by', uniq(K.M.users.concat(x ? [x.by] : [])), x ? x.by : '', 'Select'), true) + E +
      '<div class="au-stat" id="au-stat"></div>' +
      '<p class="hx-sub">Asset</p>' + (x ? '' : '<div class="hx-field au-q"><input class="hx-input" type="search" placeholder="Search asset ID, name or serial no." data-inp="auQ" aria-label="Search asset"' + (a ? ' hidden' : '') + '><div class="au-res" id="au-res"' + (a ? ' hidden' : '') + '></div><span class="hx-err" data-err="Asset"></span></div>') + '<input type="hidden" name="tag" value="' + esc(tag || '') + '"><div id="au-card"></div>' +
      '<div class="au-g" id="au-chk" hidden><p class="hx-sub">Physical verification</p>' +
        '<div class="hx-field"><label>Is the asset physically available? <span class="req">*</span></label>' + seg('found', [['Yes', 'Yes, it is there'], ['No', 'No, not found']], x ? x.found : '') + '<span class="hx-err" data-err="found"></span></div>' +
        '<div class="au-g" id="au-yes" hidden>' +
          '<div class="hx-field"><label>Location <span class="au-rec" id="au-rl"></span></label>' + seg('locM', [['same', 'Same as record'], ['diff', 'Different']], x ? x.locM || 'same' : 'same') + '</div>' + '<div class="au-g" id="au-loc" hidden>' + field('Actual location', inp('aloc', x ? x.aloc : ''), true) + '</div>' +
          '<div class="hx-field"><label><span id="au-cl">Assigned employee</span> <span class="au-rec" id="au-rc"></span></label>' + seg('custM', [['same', 'Same as record'], ['diff', 'Different']], x ? x.custM || 'same' : 'same') + '</div>' + '<div class="au-g" id="au-cust" hidden>' + field('Actual custodian', sel('acust', [['__none', 'Nobody has it']].concat(empOpts()), x ? x.acust : '', 'Select'), true) + '</div>' +
          G + field('Asset condition', sel('cond', cond, x ? x.cond : '', 'Select', 'data-chg="auChg"'), true) + '<span></span>' + E + '<div class="au-g" id="au-chg" hidden>' + field('What changed in the condition', K.ta('change', x ? x.change : ''), true) + '</div>' +
        '</div>' +
        '<div class="au-g" id="au-no" hidden>' + G + field('What happened', sel('what', AUD_W, x ? x.what : '', 'Select'), true) + field('Last seen (where / with whom)', inp('lastSeen', x ? x.lastSeen : '')) + E + '</div>' +
        '<div class="au-g" id="au-why" hidden>' + field('Discrepancy details', K.ta('details', x ? x.details : ''), true) + '</div>' +
        field('Verification notes', K.ta('notes', x ? x.notes : '')) +
        '<div class="au-diff" id="au-diff" role="status" hidden></div>' +
        '<p class="hx-sub">Supporting information</p>' + field('Photos / documents', K.fileInp('photos', x ? x.photos : '')) + '<div class="au-g" id="au-rcv" hidden>' + field('Proposed recovery (USD)', inp('proposed', x && x.proposed ? x.proposed : '', 'number', 'min="0"')) + '</div>' + field('Remarks', K.ta('remarks', x ? x.remarks : '')) +
        '<div class="au-g" id="au-app" hidden><div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="apply"' + (x && x.applied ? ' checked disabled' : '') + '> <span id="au-apl">Update the asset record with what was found</span></label></div></div>' +
      '</div>';
    K.drawer(x ? 'Edit audit ' + esc(x.id) : 'Asset audit', '', body, '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="audSave">' + (x ? 'Save' : 'Complete audit') + '</button>');
    AU = { ov: K.OV, x: x, back: back }; pplSel(AU.ov, 'acust', 'Actual custodian', 'Who has it now?');
    if (!x) auList(''); if (a) auPick(a.tag); else auDraw();
  }
  function auPool() { return DB().assets.filter(function (a) { return !gone(a) && window.HXCO.ok(a.company); }); }
  function auList(q) {
    var b = AU.ov.querySelector('#au-res'); if (!b) return; q = norm(q || ''); var l = auPool().filter(function (a) { return !q || norm([a.tag, a.desc, a.serial, a.reg].join(' ')).indexOf(q) >= 0; });
    b.innerHTML = l.length ? l.slice(0, 6).map(function (a) { var la = lastAud(a.tag); return '<button type="button" data-act="auPick" data-id="' + esc(a.tag) + '">' + thumb(a.tag) + '<span><b>' + esc(a.desc || a.type) + '</b><small>' + esc([a.tag, a.serial || a.reg || a.address, a.site].filter(Boolean).join(' · ')) + '</small></span>' + (la ? lastChip(a.tag) : chip('Not audited', 'c-gray')) + '</button>'; }).join('') + (l.length > 6 ? '<p class="hx-help">' + (l.length - 6) + ' more. Type to narrow the list.</p>' : '') : '<p class="cpx-none">No asset matches. Check the ID, name or serial no.</p>';
  }
  I.auQ = function (t) { auList(t.value); };
  A.auPick = function (b) { auPick(b.dataset.id); };
  A.auClear = function () { AU.ov.querySelector('[name="tag"]').value = ''; AU.ov.querySelector('[data-inp="auQ"]').hidden = false; AU.ov.querySelector('#au-res').hidden = false; AU.ov.querySelector('#au-card').innerHTML = ''; auDraw(); AU.ov.querySelector('[data-inp="auQ"]').focus(); };
  function auPick(tag) {
    var a = asset(tag), o = AU.ov, h = holders(tag), q = o.querySelector('[data-inp="auQ"]'); o.querySelector('[name="tag"]').value = tag; if (q) { q.hidden = true; o.querySelector('#au-res').hidden = true; }
    o.querySelector('#au-card').innerHTML = '<div class="au-card">' + card(a) + (AU.x ? '' : '<button type="button" class="as-lnk" data-act="auClear">Change asset</button>') + '</div>' + kv([['Asset code', a.tag], ['Asset name', a.desc], ['Category', a.category + ' · ' + a.type], ['Serial no.', a.serial || a.reg], [mov(a) ? 'Assigned employee' : 'Occupants', names(h) || 'Nobody'], ['Location', where(a)], ['Condition', a.condition], ['Last audit', lastAud(tag) ? fmt(lastAud(tag).date) + ' · ' + (v2(lastAud(tag)) ? lastAud(tag).status : 'Employee check') : 'Not audited yet']]);
    o.querySelector('#au-rl').textContent = '(record: ' + (where(a) || 'not set') + ')'; o.querySelector('#au-cl').textContent = mov(a) ? 'Assigned employee' : 'Occupants'; o.querySelector('#au-rc').textContent = '(record: ' + (names(h) || 'nobody') + ')';
    var c = o.querySelector('[name="cond"]'); if (!c.value) c.value = a.condition || ''; K.enhance(o); K.clearErr(o); auDraw();
  }
  C.auChg = function () { var e = AU.ov.querySelector('[data-err="found"]'); if (e && rv('found')) e.textContent = ''; auDraw(); };
  /* compare what was found with the asset record; every difference is listed and highlighted */
  function auRows() {
    var a = asset(aval('tag')); if (!a) return []; var h = holders(a.tag), f = rv('found'), r = [], hn = names(h) || 'Nobody';
    if (f === 'No') return [{ k: 'Physically available', rec: 'Yes', got: 'No · ' + (aval('what') || 'not given'), ok: false }];
    if (f !== 'Yes') return [];
    var loc = rv('locM') === 'diff', cu = rv('custM') === 'diff', ac = aval('acust'), cn = aval('cond');
    r.push({ k: 'Physically available', rec: 'Yes', got: 'Yes', ok: true });
    r.push({ k: 'Location', rec: where(a), got: loc ? aval('aloc') || '(not given)' : where(a), ok: !loc });
    r.push({ k: mov(a) ? 'Assigned employee' : 'Occupants', rec: hn, got: cu ? (ac === '__none' ? 'Nobody' : ac ? ename(ac) : '(not given)') : hn, ok: !cu || (ac === '__none' ? !h.length : h.length === 1 && h[0].emp === ac) });
    r.push({ k: 'Condition', rec: a.condition, got: cn || '(not given)', ok: !cn || cn === a.condition });
    return r;
  }
  function auDraw() {
    var o = AU.ov, a = asset(aval('tag')), f = rv('found'), R = auRows(), bad = R.filter(function (x) { return !x.ok; }), sh = function (id, on) { o.querySelector(id).hidden = !on; };
    sh('#au-chk', !!a); sh('#au-yes', f === 'Yes'); sh('#au-no', f === 'No'); sh('#au-loc', f === 'Yes' && rv('locM') === 'diff'); sh('#au-cust', f === 'Yes' && rv('custM') === 'diff');
    var cch = f === 'Yes' && a && aval('cond') && aval('cond') !== a.condition; sh('#au-chg', cch); sh('#au-why', f === 'No' || bad.length > 0);
    var ap = f === 'Yes' && R.some(function (x) { return !x.ok && (x.k === 'Location' || x.k === 'Condition'); }); sh('#au-app', ap && !(AU.x && AU.x.applied));
    sh('#au-rcv', !!a && (f === 'No' || (cch && aval('cond') === 'Damaged')) && holders(a.tag).length > 0);
    var d = o.querySelector('#au-diff'); d.hidden = !bad.length; d.innerHTML = bad.length ? '<b>' + bad.length + (bad.length === 1 ? ' difference from the asset record' : ' differences from the asset record') + '</b><ul>' + bad.map(function (x) { return '<li><span>' + esc(x.k) + '</span> record: ' + esc(blank(x.rec)) + ' → found: ' + esc(blank(x.got)) + '</li>'; }).join('') + '</ul>' + (R.some(function (x) { return !x.ok && /employee|Occupants/.test(x.k); }) ? '<p>The holder is not changed here. Use Issue and return to move the asset to the right person.</p>' : '') : '';
    var st = !a || !f ? '' : bad.length ? 'Discrepancy' : 'Verified';
    o.querySelector('#au-stat').innerHTML = '<span>Audit status</span>' + (st ? chip(st, audCol(st)) + '<small>' + (st === 'Verified' ? 'The asset matches the record.' : 'Differences will be saved for review.') + '</small>' : '<small>Shown after the asset is checked.</small>');
  }
  A.audSave = function () {
    var o = AU.ov, x = AU.x, f = K.formData(o.querySelector('.hx-drawer-b')), a = asset(f.tag), ok = true, vis = function (n) { var e = o.querySelector('[name="' + n + '"]'); return e && !e.closest('[hidden]'); }; K.clearErr(o);
    function req(n, l, m) { if (vis(n) && !String(f[n] || '').trim()) { K.setErr(o, l, m || 'Required'); ok = false; } }
    req('date', 'Audit date'); req('type', 'Audit type'); req('by', 'Audited by'); if (f.date > now()) { K.setErr(o, 'Audit date', 'Cannot be in the future'); ok = false; }
    if (!a) { K.setErr(o, 'Asset', 'Choose the asset you checked'); ok = false; } else {
      var fd = rv('found'); if (!fd) { K.setErr(o, 'found', 'Choose Yes or No'); ok = false; }
      req('aloc', 'Actual location'); req('cond', 'Asset condition'); req('change', 'What changed in the condition'); req('what', 'What happened'); req('details', 'Discrepancy details', 'Explain what is different');
      if (fd === 'Yes' && rv('custM') === 'diff' && !f.acust) { K.setErr(o, 'Actual custodian', 'Choose who has it, or Nobody'); ok = false; }
    }
    if (!ok) { var y = [].find.call(o.querySelectorAll('.hx-err'), function (e) { return e.textContent; }); if (y) y.scrollIntoView({ block: 'center' }); return; }
    var R = auRows(), diffs = R.filter(function (r) { return !r.ok; }).map(function (r) { return r.k === 'Physically available' ? 'Not found' : r.k; }), yes = fd === 'Yes';
    var rec = { v: 2, tag: a.tag, company: a.company, date: f.date, type: f.type, by: f.by, found: fd, locM: yes ? rv('locM') : '', aloc: yes && rv('locM') === 'diff' ? f.aloc.trim() : '', custM: yes ? rv('custM') : '', acust: yes && rv('custM') === 'diff' ? f.acust : '', cond: yes ? f.cond : '', change: vis('change') ? f.change.trim() : '', what: yes ? '' : f.what, lastSeen: yes ? '' : f.lastSeen.trim(), details: vis('details') ? f.details.trim() : '', notes: f.notes.trim(), photos: f.photos, remarks: f.remarks.trim(), proposed: vis('proposed') ? +f.proposed || 0 : 0, rows: R, diffs: diffs, status: diffs.length ? 'Discrepancy' : 'Verified' };
    function save(apply) {
      var D = DB(); D.audits = D.audits || []; var t = x || { id: nid('AUD'), history: [], applied: false };
      if (!x) { while (D.audits.some(function (y) { return y.id === t.id; })) t.id = nid('AUD'); D.audits.unshift(t); }
      Object.assign(t, rec, { applied: t.applied }); t.history.push({ date: now(), text: (x ? 'Audit edited: ' : 'Audit completed: ') + t.status + (diffs.length ? ' (' + diffs.join(', ') + ')' : '') + ' by ' + f.by });
      if (apply) applyFound(t, a); log(a, 'Audit ' + t.id + ': ' + t.status + (diffs.length ? ' – ' + diffs.join(', ') : ''));
      K.audit((x ? 'Edited audit ' : 'Asset audit ') + t.id + ' for ' + a.tag); var back = AU.back, from = K.OV && K.OV.dataset.rec; K.closeOverlay(); K.save(); K.render();
      if (back) astView(a.tag); else audView(t.id); K.toast(t.status === 'Verified' ? 'Audit saved. The asset is verified.' : 'Audit saved with ' + diffs.length + (diffs.length === 1 ? ' difference' : ' differences'));
    }
    if (vis('apply') && f.apply) { var ch = applyList(rec, a); return K.confirmBox('Update the asset record?', a.tag + ' will change: ' + ch.join('; ') + '. The audit keeps the old values.', 'Update record', function () { save(true); }); }
    save(false);
  };
  function applyList(r, a) { var l = []; if (r.aloc && r.aloc !== a.location) l.push('location ' + (a.location || '-') + ' → ' + r.aloc); if (r.cond && r.cond !== a.condition) l.push('condition ' + a.condition + ' → ' + r.cond); return l; }
  function applyFound(t, a) { var l = applyList(t, a); if (!l.length) return; if (t.aloc) a.location = t.aloc; if (t.cond) a.condition = t.cond; t.applied = true; log(a, 'Record updated from audit ' + t.id + ': ' + l.join('; ')); t.history.push({ date: now(), text: 'Asset record updated: ' + l.join('; ') }); }
  /* a discrepancy is closed with a note; the record can be updated and a recovery raised at the same time */
  function audResolve(x) {
    var a = asset(x.tag) || {}, h = holders(x.tag), can = applyList(x, a).length && !x.applied;
    K.modal('Resolve ' + x.id, '<p class="hx-help">' + esc(x.diffs.join(', ')) + '</p>' + field('Resolution note', K.ta('note', ''), true) + (can ? '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="apply"> Update the asset record: ' + esc(applyList(x, a).join('; ')) + '</label></div>' : '') +
      (h.length || x.proposed ? '<div class="hx-grid2">' + field('Recovery (USD)', inp('amt', x.proposed || '', 'number', 'min="0"')) + field('Recovery method', sel('m', ['Payroll deduction', 'Final settlement', 'Cash'], 'Payroll deduction'), true) + '</div>' + field('Recover from', sel('from', h.map(function (c) { return [c.emp, ename(c.emp)]; }), (h[0] || {}).emp, 'Select')) : ''), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Resolve</button>');
    var md = K.MD; K.UI.mok = function () { var f = K.formData(md.querySelector('.hx-modal')), n = +f.amt || 0; K.clearErr(md); if (!String(f.note || '').trim()) { K.setErr(md, 'Resolution note', 'Required'); return false; } if (n > 0 && !f.from) { K.setErr(md, 'Recover from', 'Choose the employee'); return false; }
      if (f.apply) applyFound(x, a); x.res = { date: now(), by: 'Abhinav Sir (Mgmt)', note: f.note.trim(), amount: n, method: n ? f.m : '' }; x.status = 'Resolved'; x.history.push({ date: now(), text: 'Resolved' + (n ? ', recovery ' + money(n) : '') + ': ' + f.note.trim() });
      if (n > 0) DB().recov.push({ id: nid('REC'), who: f.from, amount: n, reason: 'Asset audit ' + x.id, source: x.id, approvedBy: 'Abhinav Sir (Mgmt)', method: f.m, status: 'Approved' }); log(a, 'Audit ' + x.id + ' resolved'); K.audit('Resolved audit ' + x.id); done(); K.toast('Audit resolved'); };
  }
  function audOk(x) {
    K.modal('Approve recovery', '<div class="hx-grid2">' + field('Approved recovery (USD)', inp('amt', x.proposed, 'number'), true) + field('Recovery method', sel('m', ['Payroll deduction', 'Final settlement', 'Cash'], 'Final settlement'), true) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Approve</button>');
    var md = K.MD; K.UI.mok = function () { var f = K.formData(md.querySelector('.hx-modal')), n = +f.amt || 0; x.approved = n; x.status = 'Approved'; x.okDate = now(); if (n > 0) DB().recov.push({ id: nid('REC'), who: x.emp, amount: n, reason: 'Asset audit ' + x.id, source: x.id, approvedBy: 'Abhinav Sir (Mgmt)', method: f.m, status: 'Approved' }); K.audit('Approved audit ' + x.id); done(); K.toast('Recovery approved'); };
  }

  /* a dropdown of employees becomes a field with +, which opens the list with search, company and position */
  function pplSel(ov, name, label, title, flt) {
    var s = ov && ov.querySelector('select[name="' + name + '"]'); if (!s) return; var w = s.closest('.hx-field'), b = document.createElement('div'); b.className = 'hx-field sl-ppl'; w.parentNode.insertBefore(b, w); var er = w.querySelector('.hx-err'); var bd = w.closest('.hx-drawer-b,.hx-modal'); bd.appendChild(w); w.style.display = 'none'; w.setAttribute('aria-hidden', 'true');
    function all() { return people().concat(DB().candidates.filter(function (c) { return [].some.call(s.options, function (o) { return o.value === c.id; }); }).map(function (c) { var v = K.vac(c.vacancy) || {}; return { id: c.id, name: K.cname(c), company: v.company, dept: v.dept, designation: v.position }; })); }
    function draw() { var v = s.value, e = v && all().find(function (x) { return x.id === v; }); b.innerHTML = window.SLPeople.field(label + '*', v ? [{ id: v, name: e ? e.name : v }] : [], 'ppA_' + name, 'ppX_' + name); if (er) b.appendChild(er); }
    A['ppX_' + name] = function () { s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); draw(); };
    A['ppA_' + name] = function () { window.SLPeople.open({ title: title || 'Select employee', ph: 'Search name or ID', unit: 'Employees', single: true, picked: s.value ? [s.value] : [], people: all().filter(function (e) { var f = flt ? flt() : null; return !f || ((!f.co || e.company === f.co) && (!f.de || e.dept === f.de)); }).map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.company, e.dept].filter(Boolean).join(', '), tag: e.designation || 'No sub-department' }; }), done: function (l) { if (![].some.call(s.options, function (o) { return o.value === l[0]; })) s.add(new Option(l[0], l[0])); s.value = l[0]; if (er) er.textContent = ''; s.dispatchEvent(new Event('change', { bubbles: true })); draw(); } }); };
    s.addEventListener('change', draw); draw(); return draw;
  }

  /* ---------- new expense: for an employee or for someone outside the company (client, guest, visitor) ---------- */
  var EXT = ['Visa', 'Ticket', 'Housing', 'Medical', 'Asset maintenance', 'Mobile', 'Travel', 'Food & refreshments', 'Accommodation', 'Transport', 'Hospitality', 'Other'], EXT_X = ['Food & refreshments', 'Transport', 'Accommodation', 'Hospitality', 'Travel', 'Gifts', 'Other'], PTYPE = ['Client', 'Guest', 'Visitor', 'Business associate', 'Other'], EXT_M = ['Business travel', 'Flight ticket', 'Hotel', 'Client meeting', 'Meals & entertainment', 'Vehicle & fuel', 'Residence', 'Phone & internet', 'Club & membership', 'Medical', 'Gifts', 'Other'], MROLE = ['Director', 'Managing Director', 'CEO', 'CFO', 'General Manager', 'Board member', 'Other management'], MG = 'Director / Management', PAYM = ['Cash', 'Bank transfer', 'Company card', 'Cheque', 'Mobile money'];
  function isMg(e) { return e.forT === 'Management'; }
  /* directors and managers already used, offered again when the name is typed */
  function mgPast() { return uniq(DB().expenses.filter(isMg).map(function (e) { return e.whoName; })); }
  function forOf(e) { return isMg(e) ? MG : e.forT === 'External' ? 'External person' : 'Employee'; }
  function forChip(e) { return isMg(e) ? chip(MG, 'c-blue') : e.forT === 'External' ? chip('External person', 'c-purple') : chip(e.src === 'case' || /\(candidate\)/.test(e.whoName || '') ? 'Candidate' : 'Employee', 'c-navy'); }
  /* first only the choice, in the same tiles as Add candidate; Continue opens the form for it */
  var EXK = 'Employee';
  A.expNew = function () {
    K.drawer('New expense', '', '<div class="ca-ts" role="radiogroup" aria-label="Expense for">' + [['Employee', 'Employee', 'Travel, food, housing or other costs of an employee or a selected candidate.'], ['External', 'External person', 'A client, guest, visitor or business associate who is not an employee.'], ['Management', MG, 'Business or personal costs of a director, CEO or senior manager.']].map(function (y) { return '<label class="ca-t"><input type="radio" name="exK" value="' + y[0] + '" data-chg="exK"' + (y[0] === EXK ? ' checked' : '') + '><span><b>' + y[1] + '</b><small>' + y[2] + '</small></span></label>'; }).join('') + '</div>', '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="exGo">Continue</button>');
  };
  C.exK = function (t) { EXK = t.value; };
  A.exGo = function () { expForm(EXK === 'Employee' ? '' : EXK); };
  A.exBack = function () { A.expNew(); };
  function expForm(x) {
    sync(); var G = '<div class="hx-grid2">', E = '</div>';
    K.drawer(x === 'Management' ? 'New director / management expense' : x ? 'New external expense' : 'New employee expense', '', '<div class="au-g" id="ex-emp">' + G + field('Company', sel('fco', [], '', 'All companies', 'data-chg="trnCo"'), true) + field('Department', sel('fde', [], '', 'All departments', 'data-chg="trnDe"')) + E + '<div class="hx-field sl-ppl" id="as-who"></div><div class="ex-info" id="ex-info"></div></div>' +
      '<div class="au-g" id="ex-ext" hidden><p class="hx-sub">Person details</p>' + G + field('Person name', inp('pname', ''), true) + field('Person type', sel('ptype', PTYPE, '', 'Select'), true) + E + G + field('Company / organization', inp('porg', '')) + field('Contact number', inp('pphone', '', 'tel')) + E + field('Relationship or visit purpose', inp('ppurpose', '')) + field('Paying company', sel('xco', uniq(window.HXCO.list().concat(K.M.companies)), window.HXCO.v, 'Select'), true) + '</div>' +
      '<div class="au-g" id="ex-mg" hidden><p class="hx-sub">Person details</p>' + G + field('Name', inp('mname', '', 'text', 'list="ex-mgl" autocomplete="off"'), true) + field('Designation', sel('mrole', MROLE, '', 'Select'), true) + E + '<datalist id="ex-mgl">' + mgPast().map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' + field('Charged to company', sel('mco', uniq(window.HXCO.list().concat(K.M.companies)), window.HXCO.v, 'Select'), true) + G + field('Expense is for', sel('mfor', ['Business', 'Personal'], 'Business'), true) + field('Submitted by', sel('mby', K.M.users || [], (K.M.users || [])[0], 'Select')) + E + field('Purpose', inp('mpurpose', ''), true) + '</div>' +
      '<p class="hx-sub">Expense details</p>' + G + field('Expense category', sel('type', EXT, '', 'Select'), true) + field('Expense date', inp('date', now(), 'date', 'max="' + now() + '"'), true) + E + field('Description', inp('name', ''), true) +
      G + field('Currency', sel('currency', ['USD', 'INR'], 'USD'), true) + field('Amount', inp('amount', '', 'number', 'min="0" data-inp="exNet"'), true) + E + G + field('Payment method', sel('pay', PAYM, '', 'Select')) + '<div class="au-g" id="ex-cov">' + field('Covered by', sel('covered', ['Company', 'Employee', 'Split'], 'Company'), true) + '</div>' + E +
      G + field('Refund / credit', sel('rc', ['No', 'Yes'], 'No', null, 'data-chg="exRc"')) + field('Net amount', inp('net', '0', 'text', 'readonly')) + E + '<div id="ex-rcf"></div>' + field('Receipt / bill', K.fileInp('receipt', ''), true) + field('Notes / remarks', K.ta('note', '')), '<button class="hx-btn" data-act="exBack">Back</button><button class="hx-btn pri" data-act="expAdd">Create</button>');
    F = { ov: K.OV, ids: [], cands: true, co: window.HXCO.v, de: '', ext: false }; fills(); whoDraw(); C.exFor({ value: x || 'Employee' }); var me = F; remote().then(function () { if (F === me && document.contains(me.ov)) fills(); });
  }
  /* only the fields for the chosen kind are shown; external people never need an employee record */
  C.exFor = function (t) {
    var o = F.ov, x = t.value !== 'Employee', g = t.value === 'Management'; F.ext = x; F.mg = g; o.querySelector('#ex-emp').hidden = x; o.querySelector('#ex-ext').hidden = !x || g; o.querySelector('#ex-mg').hidden = !g; o.querySelector('#ex-cov').hidden = x; K.clearErr(o);
    var s = o.querySelector('[name="type"]'), v = s.value, l = g ? EXT_M : x ? EXT_X : EXT; s.innerHTML = K.opts(l, l.indexOf(v) >= 0 ? v : '', 'Expense category*'); if (x) o.querySelector('[name="covered"]').value = 'Company'; K.enhance(o);
  };
  function whoRec() { return base().find(function (e) { return e.id === F.ids[0]; }); }
  function whoDraw() {
    var e = whoRec(); F.ov.querySelector('#as-who').innerHTML = window.SLPeople.field('Employee / candidate*', e ? [{ id: e.id, name: e.name }] : [], 'exWho', 'exWhoX') + '<span class="hx-err" data-err="who"></span>';
    F.ov.querySelector('#ex-info').innerHTML = e ? kv([[e.cand ? 'Candidate ID' : 'Employee ID', e.id], ['Company', e.company], ['Department', e.dept], ['Sub-Department', e.designation]]) : ''; K.enhance(F.ov);
  }
  A.exWhoX = function () { F.ids = []; whoDraw(); };
  A.exWho = function () { window.SLPeople.open({ title: 'Select employee or candidate', ph: 'Search name or ID', unit: 'Employees and candidates', single: true, picked: F.ids.slice(), people: base().filter(function (e) { return (!F.co || e.company === F.co) && (!F.de || e.dept === F.de); }).map(function (e) { return { id: e.id, name: e.name, sub: e.id + ' · ' + [e.company, e.dept].filter(Boolean).join(', '), tag: e.designation || 'No sub-department' }; }), done: function (l) { F.ids = l; var e = whoRec() || {}; F.co = e.company || F.co; F.de = e.dept || ''; fills(); whoDraw(); } }); };
  function rcOf(o) { var r = o.querySelector('[name="rc"]'); return r && r.value === 'Yes' ? 'Refund / credit' : 'None'; }
  /* refund or credit: who gave the money back, when, and how much */
  C.exRc = function () {
    var o = F.ov, t = rcOf(o), b = o.querySelector('#ex-rcf'), g = function (n) { return (o.querySelector('[name="' + n + '"]') || {}).value || ''; }, keep = { a: g('refund'), d: g('rcOn'), w: g('rcWho') };
    if (t === 'None') { b.innerHTML = ''; K.clearErr(o); I.exNet(); return; }
    var e = !F.ext && whoRec(), def = keep.w || (F.ext ? g(F.mg ? 'mname' : 'pname') : e ? e.name : ''), names = uniq((def ? [def] : []).concat(people().map(function (x) { return x.name; })));
    b.innerHTML = '<div class="hx-grid2">' + field('Returned by', F.ext ? inp('rcWho', def) : sel('rcWho', names, def, 'Select'), true) + field('Returned on', inp('rcOn', keep.d, 'date', 'max="' + now() + '"'), true) + '</div>' + field('Amount returned', inp('refund', keep.a, 'number', 'min="0" step="0.01" data-inp="exNet"'), true);
    K.clearErr(o); K.enhance(o); I.exNet();
  };
  I.exNet = function () { var v = function (n) { return +F.ov.querySelector('[name="' + n + '"]').value || 0; }; var rf = F.ov.querySelector('[name="refund"]') ? v('refund') : 0; F.ov.querySelector('[name="net"]').value = (Math.round((v('amount') - rf) * 100) / 100).toLocaleString('en-US'); };
  var caseExp = A.expAdd; /* the same name opens the expense form of an onboarding case */
  A.expAdd = function (b) {
    if (!(F && F.ov && F.ov === K.OV && F.ov.querySelector('[name="rc"]')) && caseExp) return caseExp.apply(this, arguments);
    var ov = F.ov, f = K.formData(ov.querySelector('.hx-drawer-b')), x = F.ext; K.clearErr(ov); var ok = need(ov, f, [['type', 'Expense category'], ['date', 'Expense date'], ['name', 'Description'], ['receipt', 'Receipt / bill']].concat(F.mg ? [['mname', 'Name'], ['mrole', 'Designation'], ['mco', 'Charged to company'], ['mpurpose', 'Purpose']] : x ? [['pname', 'Person name'], ['ptype', 'Person type'], ['xco', 'Paying company']] : [['fco', 'Company']]));
    var rc = rcOf(ov); if (rc === 'None') { f.refund = ''; f.rcOn = ''; f.rcWho = ''; }
    if (!(+f.amount > 0)) { K.setErr(ov, 'Amount', 'Enter the amount'); ok = false; }
    if (rc !== 'None') { if (!String(f.rcWho || '').trim()) { K.setErr(ov, 'Returned by', 'Required'); ok = false; } if (!(+f.refund > 0)) { K.setErr(ov, 'Amount returned', 'Enter an amount above 0'); ok = false; } else if (+f.refund > +f.amount) { K.setErr(ov, 'Amount returned', 'Cannot be more than the expense amount'); ok = false; } if (!f.rcOn) { K.setErr(ov, 'Returned on', 'Required'); ok = false; } else if (f.date && f.rcOn < f.date) { K.setErr(ov, 'Returned on', 'Cannot be before the expense date'); ok = false; } else if (f.rcOn > now()) { K.setErr(ov, 'Returned on', 'Cannot be in the future'); ok = false; } } if (f.date > now()) { K.setErr(ov, 'Expense date', 'Cannot be in the future'); ok = false; } if (!x && !F.ids.length) { K.setErr(ov, 'who', 'Choose who it is for'); ok = false; }
    if (!ok) { var y = [].find.call(ov.querySelectorAll('.hx-err'), function (z) { return z.textContent; }); if (y) y.scrollIntoView({ block: 'center' }); return; }
    var r = { id: nid('EXPA'), forT: x ? 'External' : 'Employee', name: f.name.trim(), type: f.type, amount: +f.amount, currency: f.currency, pay: f.pay, covered: x ? 'Company' : f.covered, receipt: f.receipt, refund: rc === 'None' ? 0 : +f.refund || 0, rcType: rc === 'None' ? '' : rc, rcWho: rc === 'None' ? '' : String(f.rcWho).trim(), rcOn: rc === 'None' ? '' : f.rcOn, approval: 'Pending', date: f.date, note: f.note.trim() };
    if (F.mg) { Object.assign(r, { forT: 'Management', who: '', whoName: f.mname.trim(), company: f.mco, covered: f.mfor === 'Personal' ? f.mrole : 'Company', person: { name: f.mname.trim(), type: f.mrole, use: f.mfor, purpose: f.mpurpose.trim(), by: f.mby } }); r.approval = 'Approved'; r.approvedBy = f.mname.trim(); }
    else if (x) Object.assign(r, { who: '', whoName: f.pname.trim(), company: f.xco, person: { name: f.pname.trim(), type: f.ptype, org: f.porg.trim(), phone: f.pphone.trim(), purpose: f.ppurpose.trim() } });
    else { var e = whoRec(); keepEmp(e.id); Object.assign(r, { who: e.id, company: e.company || f.fco }); if (e.cand) r.whoName = e.name + ' (candidate)'; }
    DB().expenses.push(r); K.audit('Added expense ' + r.id + (F.mg ? ' for ' + r.whoName + ' (management)' : x ? ' for ' + r.whoName + ' (external)' : '')); K.closeOverlay(); K.save(); K.render(); K.toast('Expense added');
  };
  /* new recovery: company, then department, then the employee of that company, like the other forms */
  var RC = null;
  var recOld = A.recNew; if (recOld) A.recNew = function (b, e) {
    recOld(b, e); var md = K.MD && K.MD.querySelector('select[name="who"]') ? K.MD : K.OV, s = md && md.querySelector('select[name="who"]'); if (!s) return;
    var w = s.closest('.hx-field'); w.insertAdjacentHTML('beforebegin', '<div class="hx-grid2 rc-g">' + field('Company', sel('rco', [], '', 'Select', 'data-chg="rcCo"'), true) + field('Department', sel('rde', [], '', 'All departments', 'data-chg="rcDe"')) + '</div>');
    RC = { md: md, co: window.HXCO && window.HXCO.v || '', de: '' }; rcFill();
    RC.draw = pplSel(md, 'who', 'Employee', 'Select employee', function () { return RC; });
    s.addEventListener('change', function () { var x = people().find(function (p) { return p.id === s.value; }); if (x && (x.company !== RC.co || (RC.de && x.dept !== RC.de))) { RC.co = x.company || RC.co; RC.de = x.dept || ''; rcFill(); } });
    var ok = md.querySelector('[data-act="mok"]'); if (ok) ok.addEventListener('click', function (ev) { if (!RC.co) { ev.stopImmediatePropagation(); ev.preventDefault(); K.setErr(md, 'Company', 'Choose the company'); } }, true);
  };
  function rcFill() {
    var P = people(), q = function (n) { return RC.md.querySelector('[name="' + n + '"]'); }, co = uniq(P.map(function (e) { return e.company; }).filter(Boolean).concat(window.HXCO ? window.HXCO.list() : []));
    if (RC.co && co.indexOf(RC.co) < 0) RC.co = ''; q('rco').innerHTML = K.opts(co, RC.co, 'Company*');
    var de = uniq(P.filter(function (e) { return e.company === RC.co; }).map(function (e) { return e.dept; }).filter(Boolean)); if (de.indexOf(RC.de) < 0) RC.de = ''; q('rde').innerHTML = K.opts(de, RC.de, 'All departments');
    K.enhance(RC.md);
  }
  function rcDrop() { var s = RC.md.querySelector('select[name="who"]'), x = s.value && people().find(function (p) { return p.id === s.value; }); if (s.value && (!x || x.company !== RC.co || (RC.de && x.dept !== RC.de))) { s.value = ''; if (RC.draw) RC.draw(); } }
  C.rcCo = function (t) { RC.co = t.value; RC.de = ''; K.clearErr(RC.md); rcFill(); rcDrop(); };
  C.rcDe = function (t) { RC.de = t.value; rcFill(); rcDrop(); };

  /* ---------- Admin Expenses lists ---------- */
  var EXR = [], EXF = {};
  C.exfor = function (t) { EXF.forT = t.value; K.render(); };
  var EXV = '';
  A.exType = function (b) { EXF.forT = b.dataset.v; K.render(); };
  A.exView = function (b) { EXV = b.dataset.v; K.render(); };
  function rcT(e) { return e.rcType || (+e.refund ? 'Refund' : ''); }
  function expenses(all, EX) {
    var nR = all.filter(function (e) { return rcT(e) && window.HXCO.ok(e.company) && (!EX.forT || forOf(e) === EX.forT); }).length;
    var seg = '<div class="as-seg" role="tablist" aria-label="Show">' + [['', 'Expenses', all.filter(function (e) { return window.HXCO.ok(e.company) && (!EX.forT || forOf(e) === EX.forT); }).length], ['rc', 'Refund / credit', nR]].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === EXV) + '" class="' + (t[0] === EXV ? 'on' : '') + '" data-act="exView" data-v="' + t[0] + '">' + t[1] + ' <b>' + t[2] + '</b></button>'; }).join('') + '</div>';
    /* the counts follow the other filters, so a number is always what the toggle opens */
    EXR = all; EXF = EX; var base = all.filter(function (e) { return !EXV || !!rcT(e); }).filter(function (e) { return (!EX.type || e.type === EX.type) && (!EX.covered || e.covered === EX.covered) && (!EX.status || e.approval === EX.status) && window.HXCO.ok(e.company); }), rows = base.filter(function (e) { return !EX.forT || forOf(e) === EX.forT; }), tot = 0, net = 0, pend = 0, emp = 0, ext = 0, mgt = 0; rows.forEach(function (e) { var n = (+e.amount || 0) - (+e.refund || 0); tot += +e.amount || 0; net += n; if (isMg(e)) mgt += n; else if (e.forT === 'External') ext += n; else emp += n; if (e.approval === 'Pending') pend++; });
    var KN = [['', 'All expenses'], ['Employee', 'Employee'], ['External person', 'External person'], [MG, MG]], cur = (KN.find(function (t) { return t[0] === (EX.forT || ''); }) || KN[0])[1], side = '<aside class="hx-side"><p class="hx-side-t">Admin Expenses</p>' + KN.map(function (t) { return '<button type="button" class="' + (t[0] === (EX.forT || '') ? 'on' : '') + '" data-act="exType" data-v="' + esc(t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</aside>';
    function kind(e) { return chip(forOf(e), isMg(e) ? 'c-blue' : e.forT === 'External' ? 'c-purple' : 'c-navy'); }
    function s(k, l, v, p) { return '<select class="hx-select" data-chg="' + k + '">' + K.opts(l, v, p) + '</select>'; }
    if (EXV) { var tr = 0; rows.forEach(function (e) { tr += +e.refund || 0; });
      return side + sec(cur, 'Expense List', '', seg + s('extype', uniq(EXT.concat(EXT_X, EXT_M, all.map(function (e) { return e.type; }))), EX.type, 'All categories') + s('exst', ['Pending', 'Approved', 'Rejected'], EX.status, 'All statuses') + window.HXCO.sel(),
        (rows.length ? table(['Expense ID', 'Expense', 'Type', 'Name', 'Returned by', 'Returned on', 'Amount returned', 'Expense amount', 'Net', 'Approval status'], rows.map(function (e) { return row('expView', e.id, [code(e.id), '<b>' + esc(e.name || e.type) + '</b>', kind(e), '<b>' + esc(e.whoName) + '</b>', esc(blank(e.rcWho)), dOr(e.rcOn), money(e.refund || 0, e.currency), money(e.amount, e.currency), money((+e.amount || 0) - (+e.refund || 0), e.currency), K.st(e.approval)], 'expMenu2'); }), 2) : none(EX.forT ? 'No refunds or credits of this type.' : 'No refunds or credits yet.')), '<div class="hx-row">' + chip('Returned ' + money(Math.round(tr * 100) / 100), 'c-navy') + chip(rows.length + (rows.length === 1 ? ' entry' : ' entries'), 'c-gray') + '</div>'); }
    return side + sec(cur, 'Expense List', '', seg + s('extype', uniq(EXT.concat(EXT_X, EXT_M, all.map(function (e) { return e.type; }))), EX.type, 'All categories') + s('excov', uniq(['Company', 'Employee', 'Split'].concat(all.map(function (e) { return e.covered; }).filter(Boolean))), EX.covered, 'All payers') + s('exst', ['Pending', 'Approved', 'Rejected'], EX.status, 'All statuses') + window.HXCO.sel(),
      (rows.length ? table(['Expense ID', 'Expense', 'Type', 'Person ID', 'Name', 'Company', 'Date', 'Category', 'Amount', 'Paid by', 'Refund / credit', 'Net', 'Approval status'], rows.map(function (e) { return row('expView', e.id, [code(e.id), '<b>' + esc(e.name || e.type) + '</b>', kind(e), e.forT === 'External' || isMg(e) ? '-' : code(e.who), '<b>' + esc(e.whoName) + '</b>' + (e.person ? '<span class="hx-help">' + esc([e.person.type, e.person.org].filter(Boolean).join(' · ')) + '</span>' : ''), esc(blank(e.company)), fmt(e.date), esc(e.type), money(e.amount, e.currency), esc(e.covered), money(e.refund || 0, e.currency), money((+e.amount || 0) - (+e.refund || 0), e.currency), K.st(e.approval)], 'expMenu2'); }), 2) : none(EX.forT && !base.some(function (e) { return forOf(e) === EX.forT; }) ? 'No ' + EX.forT.toLowerCase() + ' expenses yet.' : 'No expenses match these filters.')), '<div class="hx-row">' + chip('Total ' + money(tot), 'c-navy') + chip('Net ' + money(net), 'c-amber') + (EX.forT ? '' : chip('Employees ' + money(Math.round(emp * 100) / 100), 'c-gray') + chip('External ' + money(Math.round(ext * 100) / 100), 'c-purple')) + (mgt && !EX.forT ? chip('Management ' + money(Math.round(mgt * 100) / 100), 'c-blue') : '') + chip(pend + ' pending', 'c-blue') + '</div>');
  }
  function ex(id) { return EXR.find(function (e) { return e.id === id; }); }
  function exRec(e) { return e.src === 'case' ? DB().cases.find(function (c) { return c.id === e.caseId; }).expenses.find(function (x) { return x.id === e.id; }) : DB().expenses.find(function (x) { return x.id === e.id; }); }
  function exSet(e, to) {
    function go() { var r = exRec(e); r.approval = e.approval = to; if (to === 'Approved' && e.src !== 'case' && r.forT !== 'External' && r.covered === 'Employee' && !DB().recov.some(function (x) { return x.source === r.id; })) DB().recov.push({ id: nid('REC'), who: r.who, amount: (+r.amount || 0) - (+r.refund || 0), reason: r.type + ' paid by employee', source: r.id, approvedBy: '', method: 'Payroll deduction', status: 'Pending' }); K.audit(to + ' expense ' + e.id); done(); K.toast('Expense ' + to.toLowerCase()); }
    if (to === 'Rejected') K.confirmBox('Reject ' + e.id + '?', money(e.amount, e.currency) + ' for ' + e.type + ' will not be paid.', 'Reject', go); else go();
  }
  function exItems(e) { return (e.approval === 'Pending' ? [{ label: 'Approve', fn: function () { exSet(e, 'Approved'); } }, { label: 'Reject', fn: function () { exSet(e, 'Rejected'); } }] : []).concat(e.src === 'case' ? [{ label: 'Open onboarding case', fn: function () { A.expCase({ dataset: { id: e.caseId } }); } }] : []); }
  A.expMenu2 = function (b, v) { v.stopPropagation(); var e = ex(b.dataset.id); K.menu(b, [{ label: 'View', fn: function () { expView(e.id); } }].concat(exItems(e))); };
  A.expView = function (b) { expView(b.dataset.id); };
  A.expDo = function (b) { exSet(ex(b.dataset.id), b.dataset.v); };
  function expView(id) {
    var e = ex(id); if (!e) return; var x = e.forT === 'External', p = e.person || {};
    var who = isMg(e) ? [['Expense for', MG], ['Name', e.whoName], ['Designation', p.type], ['Company', e.company], ['Expense is for', p.use], ['Purpose', p.purpose], ['Submitted by', p.by], ['Approved by', e.approvedBy]] : x ? [['Expense for', 'External person'], ['Person name', p.name || e.whoName], ['Person type', p.type], ['Company / organization', p.org], ['Contact number', p.phone], ['Relationship or visit purpose', p.purpose], ['Paying company', e.company]] : [['Expense for', e.src === 'case' ? 'Candidate (onboarding)' : 'Employee'], [/\(candidate\)/.test(e.whoName || '') || e.src === 'case' ? 'Candidate ID' : 'Employee ID', e.who], ['Name', e.whoName], ['Company', e.company], ['Department', (emp(e.who) || {}).dept], ['Sub-Department', (emp(e.who) || {}).designation]];
    open(id, e.name || e.type + ' expense', '<div class="hx-row">' + K.st(e.approval) + forChip(e) + '</div>' + kv([['Expense ID', e.id], ['Expense category', e.type], ['Date', fmt(e.date)]].concat(who, [['Amount', money(e.amount, e.currency)], ['Refund or credit', e.rcType === 'Refund' || e.rcType === 'Credit' ? e.rcType : e.rcType || +e.refund ? 'Yes' : 'No']].concat(+e.refund || e.rcType ? [['Returned by', e.rcWho], ['Returned on', dOr(e.rcOn)], ['Amount returned', money(e.refund || 0, e.currency)]] : [], [ ['Net amount', money((+e.amount || 0) - (+e.refund || 0), e.currency)], ['Paid by', e.covered], ['Payment method', e.pay]]), e.note ? [['Notes / remarks', e.note]] : [])) + docSec(id, [['receipt', e.receipt, 'Receipt / bill']], 'receipt'), e.approval === 'Pending' ? '<button class="hx-btn" data-act="expDo" data-id="' + id + '" data-v="Rejected">Reject</button><button class="hx-btn pri" data-act="expDo" data-id="' + id + '" data-v="Approved">Approve</button>' : '');
  }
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
    var D = DB(), L = { AST: ['Assets', D.assets, 'tag', 'astView', function (a) { var n = a.desc || a.type, twin = D.assets.some(function (y) { return y !== a && (y.desc || y.type) === n; }); return [twin ? n + ' · ' + (a.serial || a.tag) : n, a.status]; }], TRN: ['Transactions', D.issues, 'id', 'trnView', function (i) { return [(asset(i.asset) || {}).desc || i.asset, i.active ? 'Active' : 'Returned']; }], MNT: ['Requests', D.maint, 'id', 'mntView', function (m) { return [m.id + ' · ' + ((asset(m.asset) || {}).desc || ''), m.status]; }], AUD: ['Audits', D.audits || [], 'id', 'audView', function (x) { return [audWho(x), x.status]; }], REC: ['Recoveries', D.recov, 'id', 'recView', function (r) { return [ename(r.who) + ' · ' + r.id, r.status]; }], EXP: ['Expenses', EXR, 'id', 'expView', function (e) { return [(e.name || e.type) + ' · ' + e.whoName, e.approval]; }],
      VAC: ['Vacancies', D.vacancies.filter(function (v) { return !v.deleted; }), 'id', 'vacView', function (v) { return [v.name, v.status]; }], INT: ['Interviews', D.interviews, 'id', 'intView', function (i) { return [K.cname(K.cand(i.cand)) + ' · ' + i.round, i.status]; }], CAN: ['Candidates', D.candidates, 'id', 'candView', function (c) { return [K.cname(c), K.lbl(c.status)]; }] }[String(id).slice(0, 3)];
    if (!L) return null; var l = L[1], act = L[3]; if (/offer/i.test(page || '') && id.slice(0, 3) === 'CAN') { act = 'offerOpen'; l = l.filter(function (c) { return ['Shortlisted', 'On hold', 'Selected'].indexOf(c.status) >= 0 || c.id === id; }); }
    return { label: L[0], recs: l.map(function (x) { var n = L[4](x); return { id: x[L[2]], act: act, name: n[0], group: n[1] }; }) };
  }

  /* ---------- Employee Profile page of the app: Assets, Onboarding, Expenses & Recoveries ---------- */
  var EP = { on: '', el: null }, EPT = [['assets', 'Assets'], ['onboarding', 'Onboarding'], ['costs', 'Expenses & Recoveries'], ['letters', 'Letters']], OWNP = { letters: 1 };
  function txt(n) { return n ? n.textContent.trim() : ''; }
  function navOf() { var b = [].find.call(document.querySelectorAll('button,a,[role="button"],[role="tab"],li,div'), function (x) { return txt(x) === 'Suspensions' && !x.closest('.hx') && x.getClientRects().length && x.getBoundingClientRect().left < 320; }); if (!b) return null; while (b.firstElementChild && txt(b.firstElementChild) === txt(b) && b.children.length === 1 && b.tagName !== 'BUTTON') b = b.firstElementChild; var i = b; while (i.parentElement && txt(i.parentElement) === 'Suspensions') i = i.parentElement; return { item: i, list: i.parentElement }; }
  function who() {
    var links = {}; try { links = JSON.parse(localStorage.getItem('hx-emp-links')) || {}; } catch (e) {} var url = location.href, cid = Object.keys(links).find(function (k) { return links[k] && url.indexOf(links[k]) >= 0; }), c = cid && K.cand(cid); if (c) return { cand: c, ids: [c.empId], name: K.cname(c) };
    var bc = [].find.call(document.querySelectorAll('p,h1,h2,span,div'), function (x) { return !x.children.length && txt(x) === 'Employee Profile' && x.getBoundingClientRect().top < 160 && x.getBoundingClientRect().height; }), name = '';
    if (bc) { var n = bc.nextElementSibling || bc.parentElement.nextElementSibling; while (n && n.firstElementChild) n = n.firstElementChild; name = txt(n); }
    var no = [].find.call(document.querySelectorAll('input'), function (x) { return !x.closest('.hx') && /New Employee ID/.test(txt(x.parentElement) + txt(x.parentElement && x.parentElement.parentElement)) && x.value && !/^OLD/i.test(x.value); }), ids = no ? [no.value.trim()] : [];
    sync(); DB().employees.concat(RM.list).forEach(function (e) { if ((e.pid && url.indexOf(e.pid) >= 0) || (!e.pid && name && norm(e.name) === norm(name))) if (ids.indexOf(e.id) < 0) ids.push(e.id); });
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
    if (k === 'assets' && window.HXEPA) return window.HXEPA.panel(who());
    if (k === 'letters') return window.HXLET ? window.HXLET.panel() : '';
    var w = who(), D = DB(), mine = function (e) { return w.ids.indexOf(e) >= 0; }, h = '';
    if (k === 'assets') {
      var st = []; D.issues.forEach(function (i) { i.custodians.forEach(function (c) { if (mine(c.emp)) st.push({ i: i, c: c, a: asset(i.asset) || {} }); }); }); var nowL = st.filter(function (x) { return !x.c.to; }), past = st.filter(function (x) { return x.c.to; }), ms = [];
      D.maint.forEach(function (m) { var p = partsOf(m), t = cost(m) || +m.est || 0, am = shareAmt(t, p); p.forEach(function (x, n) { if (mine(x.emp)) ms.push({ m: m, s: x.share, v: am[n] }); }); });
      h = T1('With this employee now') + box(['Asset ID', 'Asset', 'Category', 'Type', 'Given on', 'Shared with', 'Share', 'Condition'], nowL.map(function (x) { return row('epAst', x.i.asset, [x.i.asset, '<b>' + esc(x.a.desc) + '</b>', chip(x.a.category, mov(x.a) ? 'c-navy' : 'c-purple'), esc(x.a.type), fmt(x.c.from), esc(names(live(x.i).filter(function (c) { return !mine(c.emp); })) || '-'), x.c.share + '%', esc(x.a.condition)]); }), 'No asset is assigned to this employee.') +
        T1('Returned earlier') + box(['Asset ID', 'Asset', 'Given on', 'Returned on', 'Condition returned'], past.map(function (x) { return row('epAst', x.i.asset, [x.i.asset, '<b>' + esc(x.a.desc) + '</b>', fmt(x.c.from), fmt(x.c.to), esc(blank(x.c.retCond))]); }), 'Nothing returned yet.') +
        T1('Maintenance paid by this employee') + box(['Request ID', 'Asset', 'Request type', 'Date', 'Share', 'Amount', 'Status'], ms.map(function (x) { return row('', '', [x.m.id, '<b>' + esc((asset(x.m.asset) || {}).desc) + '</b>', esc(x.m.type), fmt(x.m.date), x.s + '%', x.v ? money(x.v) : '-', mst(x.m.status)]); }), 'No maintenance cost for this employee.');
    } else if (k === 'onboarding') {
      var cs = w.cand && D.cases.find(function (c) { return c.cand === w.cand.id; }); if (!cs) h = '<p class="cpx-none">This employee did not come through Onboarding.</p>'; else { var v = K.caseVac(cs), z = cs.visa, a = cs.arrival, ct = cs.contract;
        h = '<div class="sl-page as-kv">' + kv([['Onboarding case', cs.id], ['Candidate ID', w.cand.id], ['Stage', cs.exception || cs.stage], ['Company', v.company], ['Site / Plant', a.site || v.site], ['Department', v.dept], ['Sub-Department', v.position], ['Contract term', ct.term ? ct.term + ' months' : ''], ['Visa / work permit ref', z.ref], ['Visa status', z.status], ['Joining date', dOr(a.joinDate)], ['Reporting manager', a.manager], ['Arrival date', dOr(a.at)]]) + '</div>' + T1('Documents') + box(['Document', 'File', 'Document no.', 'Expiry date', 'Status'], cs.docs.map(function (d) { return row('', '', ['<b>' + esc(d.type) + '</b>', esc(blank(d.file)), esc(blank(d.no)), dOr(d.expiry), K.st(d.status)]); }), 'No documents.'); }
    } else {
      var E = history(w, mine), R = D.recov.filter(function (r) { return mine(r.who); }).reverse(), ok = E.filter(function (e) { return e.approval !== 'Rejected'; });
      h = T1('Expense history') + (E.length ? '<div class="hx-row as-tot">' + chip('Total ' + sums(ok, function (e) { return net(e); }), 'c-navy') + chip('Paid by employee ' + sums(ok, function (e) { return e.own; }), 'c-amber') + chip('Paid by company ' + sums(ok, function (e) { return e.co; }), 'c-green') + '</div>' : '') +
        box(['Date', 'Expense ID', 'Expense', 'Amount', 'Refund / credit', 'Paid by', 'Employee share', 'Status'], E.map(function (e) { return row('epExp', e.id, [dOr(e.date), e.id, '<b>' + esc(e.name || e.type) + '</b>', money(e.amount, e.currency), +e.refund ? money(e.refund, e.currency) : '-', esc(e.covered), e.own == null ? '-' : money(e.own, e.currency), K.st(e.approval)]); }), 'No expenses for this employee.') +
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
  /* the row that carries the open look: the app marks it with data-selected */
  function nrow(i) { return (i && (i.matches && i.matches('[data-navigation-menu-item-row]') ? i : i.querySelector('[data-navigation-menu-item-row]'))) || leaf(i); }
  function nmark(r, on) { if (!r || !EP.onC) return; var c = on ? EP.onC : EP.off; if (r.className !== c) r.className = c; if (r.hasAttribute('data-selected')) r.setAttribute('data-selected', String(!!on)); }
  function nown(n) {
    /* the app redraws its list now and then; the open item stays the marked one */
    [].forEach.call(n.list.children, function (x) { var r = nrow(x); if (!r) return; if (x.getAttribute('data-hx-ep') === EP.on) { EP.btn = r; nmark(r, true); return; } if (r.getAttribute('data-selected') === 'true' || r.className === EP.onC) { if (!x.matches('[data-hx-ep],[data-hx-pf]')) EP.was = r; nmark(r, false); } });
  }
  function epClose() { if (EP.el) EP.el.remove(); EP.el = null; if (EP.onC && EP.btn) { nmark(EP.btn, false); if (EP.was && document.contains(EP.was)) nmark(EP.was, true); } EP.on = ''; EP.was = EP.btn = null; EP.onC = ''; }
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
    /* another added section was opened over this one */
    if (EP.el && !document.contains(EP.el)) { EP.el = null; EP.on = ''; EP.was = EP.btn = null; EP.onC = ''; }
    if (EP.el) nown(n); epPlace(n);
  }
  function epOpen(k, item) {
    epClose(); var n = navOf(); if (!n) return; remote().then(function () { if (EP.on === k && EP.el) { EP.el.innerHTML = panel(k); group(EP.el); } });
    var l = [].map.call(n.list.children, nrow), sel = l.find(function (x) { return x.getAttribute('data-selected') === 'true'; }), un = l.find(function (x) { return x !== sel && x.getAttribute('data-selected') !== 'true'; }); if (sel) { EP.onC = sel.className; EP.off = (un || nrow(n.item)).className; }
    EP.on = k; EP.item = item; nown(n); EP.el = document.createElement('section'); EP.el.className = 'hx hx-sec as-epp'; EP.el.innerHTML = panel(k); group(EP.el); document.body.appendChild(EP.el); epPlace(n);
    EP.el.addEventListener('click', function (e) { var g = e.target.closest('[data-act]'); if ((window.HXEPA && EP.on === 'assets' || OWNP[EP.on]) && g && A[g.dataset.act]) { A[g.dataset.act](g, e); return; } var b = e.target.closest('[data-act="epAst"]'); if (b) { epClose(); location.hash = '#/assets/register'; setTimeout(function () { astView(b.dataset.id); }, 400); }
      var x = e.target.closest('[data-act="epExp"],[data-act="epRec"]'); if (x) { var isE = x.dataset.act === 'epExp'; epClose(); location.hash = '#/admin-expenses'; setTimeout(function () { (isE ? expView : recView)(x.dataset.id); }, 400); } });
  }
  window.addEventListener('hashchange', epClose); window.addEventListener('resize', function () { var n = navOf(); if (n) epPlace(n); });

  /* top bar: worker category and branch are not part of this app's header, the company menu stays */
  var HIDE = { Contractual: 1, Default: 1 };
  function topBar() {
    [].forEach.call(document.querySelectorAll('button,[role="combobox"],[aria-haspopup]'), function (b) { var t = txt(b); if (!HIDE[t] || b.closest('.hx,[role="listbox"],[role="dialog"]')) return; var r = b.getBoundingClientRect(); if (!r.width || r.top > 75 || r.height > 60) return; while (b.parentElement && txt(b.parentElement) === t) b = b.parentElement; b.style.setProperty('display', 'none', 'important'); });
  }
  setInterval(function () { try { epTick(); topBar(); } catch (e) { console.error('[Employee profile]', e); } }, 600);

  window.HXASTX = {
    assign: function (id) { trnForm(''); F.ids = [id]; var e = people().find(function (x) { return x.id === id; }) || {}; F.co = e.company || ''; PK.list.sort(function (x, y) { return (y.company === F.co) - (x.company === F.co) || !!holders(x.tag).length - !!holders(y.tag).length; }); fills(); mem(); }, ret: trnReturn, rep: mntForm, view: astView, holders: holders, issueOf: issueOf, live: live, asset: asset, emp: emp, ename: ename, people: people, keepEmp: keepEmp, table: table, row: row, chip: chip, ast: ast, mst: mst, partsOf: partsOf, shareAmt: shareAmt, cost: cost, canAdd: canAdd, mov: mov, log: log, nid: nid, kv: kv, sync: sync, who: who, giveBack: giveBack,
    redraw: function () { if (EP.el && (EP.on === 'assets' || OWNP[EP.on])) { EP.el.innerHTML = panel(EP.on); } }, tab: function (k) { var n = navOf(), c = n && n.list.querySelector('[data-hx-ep="' + k + '"]'); if (!c) return false; if (EP.on !== k) epOpen(k, c); return true; } };
  window.HXAST = { render: render, expenses: expenses, recoveries: recoveries, dir: dir, sync: sync };
})();
