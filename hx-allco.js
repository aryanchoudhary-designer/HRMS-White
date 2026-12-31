/* "All companies" for the company menu on Employees, Payroll, Medical, Loan & Benefit and Users.
   The backend answers for one company per session, so while "All companies" is on, each read on those pages is
   asked of every company the user belongs to (header x-hx-company) and the answers are joined into one list.
   A record opened or changed from that list goes to the company it came from. Load before the app's own script. */
(function () {
  'use strict';
  var KEY = 'hx-allco', W = window.Worker; if (!W) return;
  var ROUTES = /^#\/(employees|payroll|medical|loan-benefit|loans)(\/|\?|$)/;
  function flag() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return !!window.__hxAllco; } }
  function setFlag(v) { try { if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} window.__hxAllco = !!v; }
  /* Employees has its own choice in its left bar: '' is every company, otherwise one company id */
  var EKEY = 'hx-emp-co', EMP = /^#\/employees(\/|\?|$)/;
  function emp() { return EMP.test(location.hash); }
  function empCo() { try { return localStorage.getItem(EKEY) || ''; } catch (e) { return window.__hxEmpCo || ''; } }
  function setEmpCo(v) { try { if (v) localStorage.setItem(EKEY, v); else localStorage.removeItem(EKEY); } catch (e) {} window.__hxEmpCo = v || ''; }
  function on() { return emp() ? true : flag() && ROUTES.test(location.hash); }
  var LOG = [], OWN = {}, COS = null, SEQ = 2e9, PEND = {}, WK = null, POST = null;

  window.Worker = function (url, opts) {
    var w = new W(url, opts); if (!/hrms-worker/.test(String(url))) return w;
    WK = w; POST = W.prototype.postMessage;
    var user = null;
    Object.defineProperty(w, 'onmessage', { configurable: true, get: function () { return user; }, set: function (f) { user = f; } });
    w.addEventListener('message', function (e) { var d = e.data; if (d && d.id != null && PEND[d.id]) { var f = PEND[d.id]; delete PEND[d.id]; f(d.res); return; } if (user) user.call(w, e); });
    w.postMessage = function (msg) {
      try {
        /* the Add Employee form names its company in the address; uploads made while it saves go there too */
        /* a settlement waits until the exit clearance is complete (hx-exit.js) */
        if (msg && msg.req && msg.id != null && !msg.hxOk && window.HXGATE && msg.req.method === 'POST' && /\/v1\/payroll\/final-settlements\/(lock|pay)(\?|$)/.test(msg.req.url || '')) {
          window.HXGATE(msg.req).then(function (t) { if (!t) { w.postMessage({ id: msg.id, req: msg.req, hxOk: 1 }); return; } deliver(msg.id, { status: 409, headers: { 'content-type': 'application/json' }, body: new TextEncoder().encode(JSON.stringify({ success: false, message: t, code: 'CONFLICT', error: { message: t, code: 'CONFLICT' } })) }); });
          return;
        }
        if (msg && msg.req && msg.id != null) {
          var hx = /([?&])hxco=([0-9a-f-]{36})(&|$)/i.exec(msg.req.url || '');
          if (hx) { var cu = msg.req.url.replace(hx[0], hx[3] ? hx[1] : ''); return POST.call(w, { id: msg.id, req: withCo(msg.req, hx[2], cu) }); }
          if (window.HXALL.force && /^\/api\/v1\/storage\b/.test(msg.req.url || '')) return POST.call(w, { id: msg.id, req: withCo(msg.req, window.HXALL.force) });
        }
        if (msg && msg.req && msg.id != null && on() && scoped(msg.req.url)) { route(msg); return; }
        if (msg && msg.req && msg.id != null && scoped(msg.req.url)) { var rq = own1(msg.req); if (rq !== msg.req) return POST.call(w, { id: msg.id, req: rq }); } } catch (err) { console.error('[All companies]', err); }
      return POST.apply(w, arguments);
    };
    return w;
  };
  window.Worker.prototype = W.prototype;

  function scoped(u) { return /^\/api\/v1\//.test(u || '') && !/^\/api\/v1\/(auth|storage|health)\b/.test(u); }
  function ask(req) { return new Promise(function (res) { var id = ++SEQ; PEND[id] = res; POST.call(WK, { id: id, req: req }); }); }
  function withCo(req, cid, url) { var h = Object.assign({}, req.headers); h['x-hx-company'] = cid; return { method: req.method, url: url || req.url, headers: h, body: req.body }; }
  function json(r) { try { return JSON.parse(new TextDecoder().decode(r.body)); } catch (e) { return null; } }
  function pack(base, obj) { var b = new TextEncoder().encode(JSON.stringify(obj)); return { status: 200, headers: Object.assign({}, base.headers, { 'content-type': 'application/json' }), body: b }; }
  function deliver(id, res) { var ev = new MessageEvent('message', { data: { id: id, res: res } }); var f = WK.onmessage; if (f) f.call(WK, ev); }
  function companies(req) {
    if (COS) return Promise.resolve(COS);
    return ask({ method: 'GET', url: '/api/v1/auth/companies', headers: req.headers, body: undefined }).then(function (r) {
      var j = json(r), l = j && (Array.isArray(j.data) ? j.data : j.data && (j.data.companies || j.data.items)) || [];
      COS = l.filter(function (c) { return c && c.id && (!c.membershipStatus || c.membershipStatus !== 'suspended'); }).map(function (c) { return { id: c.id, name: c.name }; }); var got = COS; if (!COS.length) COS = null; return got;
    });
  }
  var ROWS = {};
  window.HXALL = { reset: function () { COS = null; BRS = {}; if (window.HXTREE) window.HXTREE.load().catch(function () {}); }, branchName: function (t) { t = String(t || '').trim().toLowerCase(); return Object.keys(ENT).some(function (k) { return ENT[k].kind === 'branches' && ENT[k].name === t; }); }, force: '', dept: '', sub: '', deptName: function (id) { return ENT[id] ? ENT[id].name : ''; }, emp: emp, empCo: empCo, setEmpCo: setEmpCo, rows: ROWS, load: function () { return COS ? Promise.resolve(COS) : window.HRMS_API ? Promise.resolve(window.HRMS_API.companies()).then(function (l) { if (!COS) COS = (l || []).filter(function (c) { return c && c.id && c.membershipStatus !== 'suspended'; }).map(function (c) { return { id: c.id, name: c.name }; }); var got = COS; if (!COS.length) COS = null; return got; }) : Promise.resolve([]); },
    label: function () { if (!emp()) return flag() ? 'All companies' : ''; var c = empCo() && (COS || []).find(function (x) { return x.id === empCo(); }); return c ? c.name : (window.HXALL.autoCo && window.HXALL.autoCo()) || 'All companies'; }, log: LOG, own: OWN, ent: function () { return ENT; }, on: on, flag: flag, set: setFlag, routes: ROUTES, companies: function () { return COS || []; } };

  /* a record id in the path tells which company owns it; lookup lists (branches, departments...) are matched by name */
  var ENT = {}, BYN = {}, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, LOOSE = /^(branchId|workerCategoryId|employeeCategoryId|categoryId)$/;
  function owner(url) { var p = url.split('?')[0].split('/'); for (var i = p.length - 1; i >= 0; i--) if (OWN[p[i]]) return OWN[p[i]]; var qs = (url.split('?')[1] || '').match(/(?:personId|employeeId)=([^&]+)/); return (qs && OWN[qs[1]]) || null; }
  function remember(v, cid, kind, d, org) {
    if (!v || typeof v !== 'object' || d > 3) return;
    if (Array.isArray(v)) { v.forEach(function (x) { remember(x, cid, kind, d + 1, org); }); return; }
    if (typeof v.id === 'string' || typeof v.id === 'number') { var id = String(v.id); OWN[id] = cid; if (org && kind && v.name) { ENT[id] = { cid: cid, name: String(v.name).trim().toLowerCase(), kind: kind }; BYN[kind + '|' + ENT[id].name + '|' + cid] = id; } }
    Object.keys(v).forEach(function (k) { if (v[k] && typeof v[k] === 'object' && k !== 'id') remember(v[k], cid, Array.isArray(v[k]) ? k : kind, d + 1, org); });
  }
  function arrKey(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return null; var ks = Object.keys(o).filter(function (k) { return Array.isArray(o[k]); }); return ks.length === 1 ? ks[0] : ks.find(function (k) { return /^(items|rows|data|results|list|records|employees|runs|loans)$/i.test(k); }) || null; }
  function enc(o) { return 'hx' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, ''); }
  function dec(t) { try { return /^hx/.test(t || '') ? JSON.parse(decodeURIComponent(escape(atob(t.slice(2))))) : null; } catch (e) { return null; } }
  /* the same query for one company: its own id for companyId, its own branch / department of the same name */
  function urlFor(u, c, curs) {
    var o = new URL(u.toString()), sp = o.searchParams, skip = false;
    Array.from(u.searchParams.entries()).forEach(function (kv) {
      var k = kv[0], v = kv[1];
      if (k === 'companyId') { sp.set(k, c.id); return; }
      if (/^(cursor|after)$/.test(k) && curs) return;
      if (UUID.test(v) && ENT[v] && ENT[v].cid !== c.id) {
        var m = BYN[ENT[v].kind + '|' + ENT[v].name + '|' + c.id];
        if (m) { sp.delete(k); sp.append(k, m); } else if (LOOSE.test(k)) sp.delete(k); else skip = true;
      }
    });
    if (curs) { var ck = u.searchParams.has('after') ? 'after' : 'cursor'; if (curs[c.id] === null) skip = true; else if (curs[c.id]) sp.set(ck, curs[c.id]); else sp.delete(ck); }
    return skip ? null : o.pathname + o.search;
  }
  /* a branch, category or department picked while another company was open is swapped for the same one of this company */
  function sess() { try { return window.HRMS_API.companyId() || ''; } catch (e) { return ''; } }
  function swap(str, cid) {
    return str.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, function (id) { var e = ENT[id]; return e && e.cid !== cid ? BYN[e.kind + '|' + e.name + '|' + cid] || id : id; });
  }
  function own1(req) {
    var cid = sess(); if (!cid) return req; var u = swap(req.url, cid), b = typeof req.body === 'string' ? swap(req.body, cid) : req.body;
    return u === req.url && b === req.body ? req : { method: req.method, url: u, headers: req.headers, body: b };
  }
  /* Employees does not use branches: a company's list is its whole list, and its departments are those of all its branches */
  var BRS = {};
  function branchesOf(req, c) {
    return BRS[c.id] || (BRS[c.id] = ask(withCo(req, c.id, '/api/v1/org/branches?limit=25')).then(function (r) { var j = json(r), l = (j && j.data && j.data.branches) || []; if (!l.length) delete BRS[c.id]; return l; }));
  }
  function allDepts(req, u, c) {
    return branchesOf(req, c).then(function (l) {
      return Promise.all(l.map(function (b) { var out = []; function page(cur) { return ask(withCo(req, c.id, '/api/v1/org/departments?branchId=' + b.id + '&limit=25' + (cur ? '&cursor=' + encodeURIComponent(cur) : ''))).then(function (r) { var j = json(r), d = (j && j.data) || {}; out.push({ r: r, j: j }); return d.hasMore && d.nextCursor ? page(d.nextCursor) : out; }); } return page(''); }));
    }).then(function (ll) {
      var fl = [].concat.apply([], ll), ok = fl.find(function (x) { return x.j && x.j.data && Array.isArray(x.j.data.departments); }); if (!ok) return fl[0] ? { c: c, r: fl[0].r, j: fl[0].j } : null;
      var rows = [].concat.apply([], fl.map(function (x) { return (x.j && x.j.data && x.j.data.departments) || []; }));
      return { c: c, r: ok.r, j: Object.assign({}, ok.j, { data: Object.assign({}, ok.j.data, { departments: rows, hasMore: false, nextCursor: null }) }) };
    });
  }
  function route(msg) {
    var req = msg.req, own = owner(req.url);
    if (req.method !== 'GET' && !own && typeof req.body === 'string') { var ids = req.body.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi) || []; for (var n = 0; n < ids.length && !own; n++) if (OWN[ids[n]] && !ENT[ids[n]]) own = OWN[ids[n]]; }
    if (req.method !== 'GET' || own) { var to = own || (emp() && empCo()) || sess(), rq = to ? { method: req.method, url: swap(req.url, to), headers: req.headers, body: typeof req.body === 'string' ? swap(req.body, to) : req.body } : req; POST.call(WK, { id: msg.id, req: to ? withCo(rq, to) : rq }); return; }
    companies(req).then(function (cos) {
      var list0 = emp() && /^\/api\/v1\/employees\/?(\?|$)/.test(req.url), one = emp() && empCo(), look = /^\/api\/v1\/org\/(branches|worker-categories)\b/.test(req.url), me = sess();
      cos = cos.slice().sort(function (a, b) { return (b.id === me) - (a.id === me); });
      if (one && !look && cos.some(function (c) { return c.id === one; })) cos = cos.filter(function (c) { return c.id === one; });
      else if (cos.length < 2 && !emp()) { POST.call(WK, msg); return; }
      var u = new URL(req.url, 'http://x'), sp = u.searchParams, org = /^\/api\/v1\/org\//.test(u.pathname), curs = dec(sp.get('cursor') || sp.get('after'));
      var pk = ['page', 'pageNo', 'pageNumber'].find(function (k) { return sp.has(k); }), lk = ['limit', 'pageSize', 'perPage', 'size'].find(function (k) { return sp.has(k); });
      var page = pk ? Math.max(1, +sp.get(pk) || 1) : 1, lim = lk ? Math.max(1, +sp.get(lk) || 20) : 0;
      if (pk && lim) { sp.set(pk, '1'); sp.set(lk, String(Math.min(1000, page * lim))); }
      var dn = list0 && !sp.has('departmentId') && !sp.has('positionId') ? window.HXALL.dept : '';
      /* the category menu is not used on this page, so nobody is left out by it */ if (list0) { sp.delete('branchId'); sp.delete('workerCategoryId'); }
      var dep0 = emp() && /^\/api\/v1\/org\/departments\/?$/.test(u.pathname) && !sp.get('search') && !curs;
      var jobs = cos.map(function (c) { if (dep0) return allDepts(req, u, c); var url = urlFor(u, c, curs); /* by name, so a department kept at two sites, or in two companies, is one list */ if (dn && url) url += (url.indexOf('?') < 0 ? '?' : '&') + 'department=' + encodeURIComponent(dn) + (window.HXALL.sub ? '&subDepartment=' + encodeURIComponent(window.HXALL.sub) : ''); return url ? ask(withCo(req, c.id, url)).then(function (r) { return { c: c, r: r, j: json(r) }; }) : null; }).filter(Boolean);
      if (!jobs.length) { POST.call(WK, msg); return; }
      return Promise.all(jobs).then(function (rs) {
        rs = rs.filter(Boolean); if (!rs.length) { POST.call(WK, msg); return; }
        LOG.push({ url: req.url, rs: rs.map(function (x) { var d = x.j && x.j.data; return [x.c.name, x.r.status, x.j && x.j.message, d && (Array.isArray(d) ? 'arr' + d.length : Object.keys(d).map(function (k) { return k + (Array.isArray(d[k]) ? '[' + d[k].length + ']' : ''); }).join(','))]; }) }); if (LOG.length > 40) LOG.shift();
        var ok = rs.filter(function (x) { return x.r.status >= 200 && x.r.status < 300 && x.j; });
        if (!ok.length) { deliver(msg.id, rs[0].r); return; }
        ok.forEach(function (x) { remember(x.j.data, x.c.id, null, 0, org); });
        /* every company's branches are learnt, only the chosen company's are shown */
        if (one && look) { var mine1 = ok.filter(function (x) { return x.c.id === one; }); if (mine1.length) ok = mine1; }
        var d0 = ok[0].j.data, out, seen = {};
        function uniq(l) { return org ? l.filter(function (x) { var n = x && x.name != null ? String(x.name).trim().toLowerCase() : null; if (n == null) return true; if (seen[n]) return false; seen[n] = 1; return true; }) : l; }
        if (Array.isArray(d0)) {
          var all = []; ok.forEach(function (x) { if (Array.isArray(x.j.data)) all = all.concat(x.j.data); }); all = uniq(all);
          out = Object.assign({}, ok[0].j, { data: lim && pk ? all.slice((page - 1) * lim, page * lim) : all });
          if (out.meta && typeof out.meta === 'object') out.meta = sumMeta(ok.map(function (x) { return x.j.meta; }), page, lim, all.length);
          if (out.pagination && typeof out.pagination === 'object') out.pagination = sumMeta(ok.map(function (x) { return x.j.pagination; }), page, lim, all.length);
        } else if (arrKey(d0)) {
          var k = arrKey(d0), rows = []; ok.forEach(function (x) { var v = x.j.data && x.j.data[k]; if (Array.isArray(v)) rows = rows.concat(list0 ? v.map(function (y) { return Object.assign({ hxCompany: x.c.name }, y); }) : v); }); rows = uniq(rows);
          if (list0) { rows.forEach(function (y) { ROWS[y.id] = { id: y.id, pid: y.personId || y.id, name: y.name || [y.firstName, y.middleName, y.lastName].filter(Boolean).join(' '), code: y.newEmployeeId || y.employeeCode || '', company: y.hxCompany }; }); var gone = window.HXEMP ? window.HXEMP.removed() : {}; rows = rows.filter(function (y) { return !gone[y.id] && !gone[y.personId]; }); }
          var so = sp.get('sort') || (/employees/.test(u.pathname) && rows[0] && (rows[0].name || rows[0].fullName || rows[0].employeeName) ? 'az' : ''); if (!org && /^(az|za|name)/i.test(so || '')) { var nm = function (x) { return String((x && (x.name || x.fullName || x.employeeName || [x.firstName, x.lastName].filter(Boolean).join(' '))) || '').toLowerCase(); }; rows.sort(function (a2, b2) { return nm(a2).localeCompare(nm(b2)); }); if (/^za/i.test(so)) rows.reverse(); }
          var data = sumMeta(ok.map(function (x) { return x.j.data; }), page, lim, rows.length); data[k] = lim && pk ? rows.slice((page - 1) * lim, page * lim) : rows;
          var pg0 = function (dd) { return !dd ? null : ('nextCursor' in dd || 'hasMore' in dd) ? dd : ['page', 'pagination', 'meta'].map(function (q2) { return dd[q2]; }).find(function (o) { return o && typeof o === 'object' && ('nextCursor' in o || 'hasMore' in o); }) || null; };
          if (pg0(d0)) {
            var nx = {}, more = false; cos.forEach(function (c) { nx[c.id] = curs ? (curs[c.id] === null ? null : curs[c.id]) : ''; });
            rs.forEach(function (x) { var pp = pg0(x.j && x.j.data); var has = !!(pp && pp.hasMore && pp.nextCursor); nx[x.c.id] = has ? pp.nextCursor : null; if (has) more = true; });
            var tgt = pg0(d0) === d0 ? data : (data[Object.keys(d0).find(function (q2) { return d0[q2] === pg0(d0); })] = Object.assign({}, pg0(d0)));
            tgt.hasMore = more; tgt.nextCursor = more ? enc(nx) : null;
          }
          out = Object.assign({}, ok[0].j, { data: data });
        } else {
          var mine = ok.find(function (x) { return x.j.data && (x.j.data.id || x.j.data.name); }) || ok[0]; out = mine.j;
          if (d0 && typeof d0 === 'object' && Object.keys(d0).length && Object.keys(d0).every(function (k2) { return typeof d0[k2] === 'number'; })) { var s = {}; Object.keys(d0).forEach(function (k2) { s[k2] = ok.reduce(function (a, x) { return a + (+(x.j.data || {})[k2] || 0); }, 0); }); out = Object.assign({}, ok[0].j, { data: s }); }
        }
        deliver(msg.id, pack(ok[0].r, out));
      });
    }).catch(function (e) { console.error('[All companies]', e); POST.call(WK, msg); });
  }
  /* totals add up across companies; paging is worked out again for the joined list */
  function sumMeta(list, page, lim, n) {
    var m = Object.assign({}, list[0] || {});
    Object.keys(m).forEach(function (k) { if (typeof m[k] === 'number' && /total|count/i.test(k) && !/page/i.test(k)) m[k] = list.reduce(function (a, x) { return a + (+(x || {})[k] || 0); }, 0); });
    if (lim) { var tot = ['total', 'totalCount', 'totalItems', 'count'].map(function (k) { return m[k]; }).find(function (v) { return typeof v === 'number'; }); if (tot == null) tot = n; ['totalPages', 'pages', 'pageCount'].forEach(function (k) { if (k in m) m[k] = Math.max(1, Math.ceil(tot / lim)); }); ['page', 'pageNo', 'currentPage'].forEach(function (k) { if (k in m) m[k] = page; }); ['limit', 'pageSize', 'perPage'].forEach(function (k) { if (k in m) m[k] = lim; }); if ('hasNextPage' in m) m.hasNextPage = page * lim < tot; if ('hasNext' in m) m.hasNext = page * lim < tot; }
    return m;
  }
})();
