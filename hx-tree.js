/* The organization chart is the one source for Country > Company > Site / Plant > Department > Sub-Department.
   This file keeps the chart in memory (and a copy in this browser, for the first paint) and answers every form and filter by name.
   Loaded before hx.js; it reads the chart as soon as the app is signed in, and again whenever the chart changes. */
(function () {
  'use strict';
  var KEY = 'hx-tree-v1', RAW = [], JOB = null, SUBS = [], T;
  try { RAW = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  function n(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
  function uniq(l) { var o = {}; return l.filter(function (x) { var k = n(x); if (!k || o[k]) return false; o[k] = 1; return true; }); }
  function names(l) { return uniq((l || []).map(function (x) { return x.name; })); }
  function pick(l, v) { return v ? l.filter(function (x) { return n(x.name) === n(v); }) : l; }
  function flat(l, k) { return [].concat.apply([], l.map(function (x) { return x[k] || []; })); }
  function az(l) { return l.sort(function (a, b) { return a.localeCompare(b); }); }
  /* an empty value at any level means "every one of that level" */
  function dep(co, site, d) { return pick(flat(pick(flat(pick(RAW, co), 'sites'), site), 'departments'), d); }
  function load() {
    if (!window.HRMS_API) return Promise.reject(new Error('The app is still opening.'));
    return JOB = window.HRMS_API.get('/org/tree').then(function (d) {
      var next = (d && d.companies) || [], ch = JSON.stringify(next) !== JSON.stringify(RAW); RAW = next; T.ready = true;
      try { localStorage.setItem(KEY, JSON.stringify(RAW)); } catch (e) {}
      if (ch) SUBS.forEach(function (f) { try { f(); } catch (e) { console.error('[Organization chart]', e); } }); return RAW;
    });
  }
  T = window.HXTREE = {
    ready: false, raw: function () { return RAW; }, load: load, on: function (f) { SUBS.push(f); },
    ctyOf: function (co) { var c = pick(RAW, co || '-')[0]; return (c && c.country) || ''; },
    ctys: function () { return az(uniq(RAW.map(function (c) { return c.country; }))); },
    cos: function (cty) { return az(names(RAW.filter(function (c) { return !cty || n(c.country) === n(cty); }))); },
    sites: function (co) { return az(names(flat(pick(RAW, co), 'sites'))); },
    depts: function (co, site) { return az(names(dep(co, site))); },
    subs: function (co, site, d) { return az(names(flat(dep(co, site, d), 'subs'))); },
    /* sub: a name = only that sub-department, '-' = outside every sub-department, empty = all of the department */
    poss: function (co, site, d, sub) { return az(names(flat(dep(co, site, d).map(function (x) { var ids = sub && sub !== '-' ? pick(x.subs, sub).map(function (s) { return s.id; }) : null; return { p: x.positions.filter(function (p) { return !sub || (ids ? ids.indexOf(p.sub) >= 0 : !p.sub); }) }; }), 'p'))); },
    subOf: function (co, site, d, pos) { var r = ''; dep(co, site, d).some(function (x) { var p = pick(x.positions, pos || '-')[0], s = p && p.sub && x.subs.find(function (y) { return y.id === p.sub; }); if (s) r = s.name; return !!s; }); return r; },
    subsById: function (id) { var d = flat(flat(RAW, 'sites'), 'departments').find(function (x) { return x.id === id; }); return d || { subs: [], positions: [] }; },
    /* records of the add-on keep names: a new name in the chart is written into all of them */
    rename: function (kind, was, now, up, DB) {
      var KEYS = { cty: ['country'], co: ['company'], br: ['site'], de: ['dept'], su: ['sub', 'position', 'designation'] }[kind], done = 0; if (!KEYS || !DB) return 0;
      (function walk(o, co, site) {
        if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(function (x) { walk(x, co, site); }); return; }
        co = o.company || co; site = o.site || site;
        if ((!up.co || n(co) === n(up.co)) && (kind !== 'de' && kind !== 'su' && kind !== 'po' || !up.br || !o.site || n(o.site) === n(up.br)) && (kind !== 'su' && kind !== 'po' || n(o.dept) === n(up.de))) KEYS.forEach(function (k) { if (typeof o[k] === 'string' && n(o[k]) === n(was)) { o[k] = now; done++; } });
        Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') walk(o[k], co, site); });
      })(Object.keys(DB).map(function (k) { return DB[k]; }), '', '');
      return done;
    }
  };
  /* once: a vacancy or employee that had a position gets the sub-department of the chart; the old name stays in title0 */
  var WORK = [['Housekeeping', /janitor|sweeper|clean|cook|kitchen/i], ['Transport', /driver|fork ?lift|loader|crane/i], ['Maintenance', /welder|fitter|elect|mechanic|maintenance|technician|plumb|carpenter|mason|paint/i], ['Stores', /store|warehouse|yard/i], ['Administration', /officer|manager|^hr |account|assistant|admin/i], ['Operations', /./]];
  function move(K) {
    var D = K.DB; if (!D || D.subV === 1 || !T.ready) return false;
    function to(o, key) {
      if (o.sub && pick(dep(o.company, o.site, o.dept).reduce(function (a, d) { return a.concat(d.subs); }, []), o.sub).length) { if (o[key] !== o.sub) { o.title0 = o.title0 || o[key]; o[key] = o.sub; } return; }
      var l = T.subs(o.company, o.site, o.dept), w = WORK.filter(function (x) { return x[1].test(o[key] || ''); }).map(function (x) { return x[0]; }).find(function (x) { return l.indexOf(x) >= 0; }) || l[0]; if (!w) return;
      o.title0 = o[key]; o.sub = w; o[key] = w;
    }
    (D.vacancies || []).forEach(function (v) { to(v, 'position'); }); (D.employees || []).forEach(function (e) { to(e, 'designation'); }); D.subV = 1; K.save(); return true;
  }
  /* records that still say Default follow the new name of that site */
  function sites(K) { if (K.DB.siteV === 1) return false; RAW.forEach(function (c) { if (c.sites.length && !c.sites.some(function (x) { return x.name === 'Default'; })) T.rename('br', 'Default', c.sites[0].name, { co: c.name }, K.DB); }); K.DB.siteV = 1; K.save(); return true; }
  (function wait(n) { var K = window.__HXK; if (K && K.DB && T.ready) { try { if ([move(K), sites(K)].some(Boolean) && K.ROOT) K.render(); } catch (e) { console.error('[Organization chart]', e); } } else if (n < 600) setTimeout(function () { wait(n + 1); }, 300); })(0);
  var tries = 0; (function first() { load().catch(function () { JOB = null; if (tries++ < 240) setTimeout(first, 700); }); })();
})();
