/* Employees list: a company menu beside the sort button; on the left All Employees and every department, each with the Employees / Suspended / Ex ... lists.
   The app's own department menu stays on the page, hidden: the left bar reads its departments and presses its lists.
   Remove employee only hides a person from the lists here (kept in this browser); every record stays and they can be brought back. */
(function () {
  'use strict';
  var AL = window.HXALL, K = window.__HXK; if (!AL || !K) { console.error('[Employees] core not loaded'); return; }
  var RK = 'hx-emp-removed', esc = K.esc;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function txt(n) { return n ? n.textContent.trim() : ''; }
  function removed() { try { return JSON.parse(localStorage.getItem(RK)) || {}; } catch (e) { return window.__hxGone || {}; } }
  function keep(o) { window.__hxGone = o; try { localStorage.setItem(RK, JSON.stringify(o)); } catch (e) {} }

  /* the app's data cache, so the lists ask again after a change */
  var QC = null;
  function client() {
    if (QC) return QC; var r = document.getElementById('root'), k = r && Object.keys(r).find(function (x) { return /^__reactContainer/.test(x); }); if (!k) return null;
    var st = [r[k]], n = 0; while (st.length && n++ < 6000) { var f = st.pop(), p = f.memoizedProps; if (p && p.client && p.client.resetQueries) return (QC = p.client); if (f.sibling) st.push(f.sibling); if (f.child) st.push(f.child); } return null;
  }
  function refresh() {
    var c = client(); if (!c) { location.reload(); return; }
    function data(x) { return !/auth|session|profile|permission|compan|notif/i.test(JSON.stringify(x.queryKey.slice(0, 2))); }
    c.removeQueries({ type: 'inactive', predicate: data }); c.resetQueries({ type: 'active', predicate: data });
  }

  function remove(id) {
    var r = AL.rows[id] || { id: id, pid: id, name: 'This employee', code: '', company: '' };
    K.confirmBox('Remove employee?', r.name + (r.code ? ' (' + r.code + ')' : '') + ' will be taken off the employee lists. Payroll, medical and loan records stay as they are, and you can bring them back from Removed Employees.', 'Remove', function () {
      var o = removed(); o[r.id] = Object.assign({ at: K.iso(K.today()) }, r); keep(o); K.audit && K.audit('Employee removed from list: ' + (r.code || r.id)); K.save && K.save(); refresh(); draw(); K.toast('Employee removed');
    }, true);
  }
  function restoreBox() {
    var o = removed(), l = Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return (b.at || '').localeCompare(a.at || ''); });
    K.modal('Removed Employees', '<div class="em-rl">' + (l.length ? l.map(function (r) { return '<div class="em-rr"><span><b>' + esc(r.name) + '</b><small>' + esc([r.code, r.company, 'Removed ' + K.fmt(r.at)].filter(Boolean).join(' · ')) + '</small></span><button type="button" class="hx-btn" data-em-back="' + esc(r.id) + '">Restore</button></div>'; }).join('') : '<p class="hx-help">Nobody is removed.</p>') + '</div>', '<button class="hx-btn" data-act="mclose">Close</button>');
    var md = K.MD, m = q(md, '.hx-modal'); m.classList.add('apx-m');
    md.addEventListener('click', function (e) { var b = e.target.closest('[data-em-back]'); if (!b) return; var x = removed(); delete x[b.dataset.emBack]; keep(x); b.closest('.em-rr').remove(); refresh(); draw(); K.toast('Employee restored'); if (!Object.keys(x).length) K.closeModal(); });
  }
  window.HXEMP = { remove: remove, removed: removed, refresh: refresh };

  /* ---------- the department bar and the company menu ---------- */
  function isList() { return /^#\/employees\/?(\?|$)/.test(location.hash); }
  function parts() {
    var i = qa(document, 'input[placeholder="Search Department"]').find(function (x) { return !x.closest('.hx'); }), nav = i && i.closest('[role="navigation"]'), aside = nav && nav.closest('aside');
    return aside ? { nav: nav, aside: aside, row: aside.parentElement, all: q(nav, '[data-navigation-menu-section-id="all"]') } : null;
  }
  function items(p) { return qa(p.all, '[data-navigation-menu-item-row]'); }
  function status(p, n) { var it = items(p).find(function (x) { return txt(x) === n; }) || items(p)[0]; if (it) (q(it, 'span') || it).click(); }
  function curStatus(p) { var s = items(p).find(function (x) { return x.dataset.selected === 'true'; }); return s ? txt(s) : ''; }
  var LAST = 'Employees', DEPS = [], DEPCO = null, DQ = '', OPEN = '*', RSIG = '', STALE = false;
  var AR = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3h8L5 8z" fill="currentColor"/></svg>';
  function find(ph, v) { return '<label class="em-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input placeholder="' + ph + '" aria-label="' + ph + '" value="' + esc(v) + '"></label>'; }
  function bar(p, cls, label, ph, onType) {
    var L = q(p.row, ':scope > .' + cls); if (L) return L;
    L = document.createElement('aside'); L.className = 'em-bar ' + cls; L.setAttribute('aria-label', label); L.innerHTML = find(ph, '') + '<div class="em-s"></div>'; p.row.appendChild(L);
    L.addEventListener('click', click); L.addEventListener('input', function (e) { if (e.target.matches('.em-q input')) onType(e.target.value); }); return L;
  }
  function draw() {
    var p = isList() && parts(); if (!p || !p.all) return;
    p.aside.classList.add('em-native');
    var fresh = !q(p.row, ':scope > .em-side'); if (fresh) { RSIG = DQ = ''; if (STALE) { STALE = false; setTimeout(refresh, 80); } }
    bar(p, 'em-side', 'Departments', 'Search Department', function (v) { DQ = v; RSIG = ''; depts(parts()); });
    var cs = curStatus(p); if (cs) LAST = cs;
    if (!AL.companies().length) { AL.load().then(function (l) { if (l && l.length) draw(); }); }
    coBtn(); depts(p);
  }
  /* the company menu, just before the sort button */
  function coBtn() {
    var so = qa(document, 'button[aria-label="Sort employees"]').find(function (x) { return !x.closest('.hx'); }), grp = so; while (grp && !(grp.parentElement && q(grp.parentElement, 'input[placeholder="Search employee"]'))) grp = grp.parentElement; if (!grp) return;
    var row = grp.parentElement, b = q(row, ':scope > .em-co');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'apx-cob em-co'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-label', 'Company');
      b.innerHTML = '<span></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      b.addEventListener('click', function (e) { e.stopPropagation(); var l = AL.companies(); window.HXCOPOP(b, ['All companies'].concat(l.map(function (c) { return c.name; })), name(), function (n) { var c = l.find(function (x) { return x.name === n; }); company(c ? c.id : ''); }); });
      row.insertBefore(b, grp);
    }
    var t = q(b, 'span'); if (t.textContent !== name()) { t.textContent = name(); b.title = name(); }
  }
  function name() { var c = AL.companies().find(function (x) { return x.id === AL.empCo(); }); return c ? c.name : 'All companies'; }
  function company(id) { var p = parts(); if (!p || id === AL.empCo()) return; AL.setEmpCo(id); AL.dept = ''; OPEN = '*'; if (!curStatus(p)) status(p, LAST); draw(); setTimeout(refresh, 80); }
  /* All Employees first, then every department; the open one shows its lists. '*' stands for All Employees */
  function depts(p) {
    var box = q(document, '.em-side .em-s'); if (!box || !p || !p.all) return;
    var got = qa(p.nav, '[data-navigation-menu-section-id]:not([data-navigation-menu-section-id="all"])').map(function (x) { return { key: AL.deptName(x.dataset.navigationMenuSectionId), name: txt(q(x, 'p')) }; }).filter(function (d) { return d.key && d.name; });
    if (got.length || DEPCO !== AL.empCo()) { DEPS = got; DEPCO = AL.empCo(); }
    var its = items(p).map(txt), gone = Object.keys(removed()).length, cur = AL.dept || '*', nq = K.norm(DQ), sig = [LAST, cur, OPEN, nq, gone, its.join(), DEPS.map(function (d) { return d.key + '=' + d.name; }).join()].join('|');
    if (sig === RSIG && box.firstChild) return; RSIG = sig; var y = box.scrollTop;
    var l = [{ key: '*', name: 'All Employees' }].concat(DEPS).filter(function (d) { return !nq || K.norm(d.name).indexOf(nq) >= 0; });
    box.innerHTML = l.map(function (d) {
      var op = d.key === OPEN;
      return '<div class="em-g' + (op ? '' : ' shut') + '"><button type="button" class="em-h" data-dep="' + esc(d.key) + '" aria-expanded="' + op + '" title="' + esc(d.name) + '">' + AR + '<span>' + esc(d.name) + '</span></button>' + (op ? its.map(function (n) { var on = d.key === cur && n === LAST; return '<button type="button" class="em-i' + (on ? ' on' : '') + '" data-st="' + esc(n) + '" data-in="' + esc(d.key) + '"' + (on ? ' aria-current="true"' : '') + '>' + esc(n) + '</button>'; }).join('') + (d.key === '*' && gone ? '<button type="button" class="em-i" data-gone="1">Removed Employees<i>' + gone + '</i></button>' : '') : '') + '</div>';
    }).join('') || '<p class="em-n">No department matches</p>';
    box.scrollTop = y;
  }
  /* every list stays inside the company picked in the menu (All companies at first) */
  function pick(key, st) {
    var p = parts(); if (!p) return; var dep = key === '*' ? '' : key, ch = AL.dept !== dep;
    AL.dept = dep; LAST = st; if (curStatus(p) !== st) status(p, st); draw(); if (ch) setTimeout(refresh, 80); else setTimeout(draw, 60);
  }
  function click(e) {
    var b = e.target.closest('button'); if (!b) return; var p = parts(); if (!p) return;
    if (b.dataset.gone) return restoreBox();
    if (b.dataset.st) return pick(b.dataset.in, b.dataset.st);
    if (b.dataset.dep) { var k = b.dataset.dep; if (OPEN === k) { OPEN = ''; depts(p); } else { OPEN = k; pick(k, 'Employees'); } var n = qa(document, '.em-side [data-dep]').find(function (x) { return x.dataset.dep === k; }); if (n) n.focus({ preventScroll: true }); return; }
  }
  /* the department and position menus above the list repeat the right bar, so they go */
  function tools() {
    if (!isList()) return;
    qa(document, 'main button[aria-haspopup="menu"]').forEach(function (b) { if (!b.closest('.hx') && /^All (Department|Positions?)$/.test(txt(b)) && b.parentElement.style.display !== 'none') { var w = b.parentElement; w.style.setProperty('display', 'none', 'important'); if (w.parentElement.children.length === 1) w.parentElement.style.setProperty('display', 'none', 'important'); } });
  }
  /* shifts are not used: the profile tab is only about attendance */
  function profile() {
    if (!/^#\/employees\/[^?]/.test(location.hash)) return;
    qa(document, '[data-navigation-menu-item-row] span, main p, main h1, main h2').forEach(function (x) { if (!x.children.length && x.textContent.trim() === 'Attendance & Shift') x.textContent = 'Attendance'; });
  }
  var T = 0; function tick() { try { profile(); draw(); tools(); } catch (e) { console.error('[Employees]', e); } }
  new MutationObserver(function () { clearTimeout(T); T = setTimeout(tick, 30); }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-selected'] });
  window.addEventListener('hashchange', function () { if (!AL.emp()) { if (AL.dept) STALE = true; AL.dept = ''; OPEN = '*'; } setTimeout(tick, 50); });
})();
