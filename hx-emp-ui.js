/* Employees and attendance pages of the app:
   - the department list on the left is replaced by a management hierarchy (sample),
   - Contractual and Default are hidden everywhere,
   - the employee's Attendance & Shift tab shows attendance only: no shift items, and Check in / Check out stay in view. */
(function () {
  'use strict';
  function txt(n) { return n ? n.textContent.trim() : ''; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function mine(n) { return n.closest && n.closest('.hx'); }

  /* ---------- sample management hierarchy; each head looks after some departments ---------- */
  var TREE = { t: 'Board of Directors', s: 'Owners and board', k: [
    { t: 'Managing Director', s: 'Runs the company', k: [
      { t: 'General Manager · Operations', s: 'Plants, maintenance and logistics', k: [
        { t: 'Plant Manager', s: 'Production', d: ['Filmplant Cutting', 'Filmplant ELWA', 'Filmplant Extruder', 'Filmplant printing', 'Husky Plant', 'Chair', 'Cooler'] },
        { t: 'Maintenance Head', s: 'Machines and utilities', d: ['AC Maintenance', 'Electrical', 'Maintenance'] },
        { t: 'Logistics Head', s: 'Stores and transport', d: ['Filmplant Warehouse', 'Warehouse', 'Transport', 'Logistics'] }] },
      { t: 'General Manager · Admin & Finance', s: 'People, money and office', k: [
        { t: 'HR Manager', s: 'People and payroll', d: ['Human Resources', 'HR'] },
        { t: 'Finance Controller', s: 'Accounts', d: ['Finance', 'Accounts'] },
        { t: 'Admin Manager', s: 'Office and security', d: ['Admin', 'Administration', 'Security'] }] }] }] };
  function depts(n) { return (n.d || []).concat((n.k || []).reduce(function (o, x) { return o.concat(depts(x)); }, [])); }
  var SEL = null, OPEN = { 'Board of Directors': 1, 'Managing Director': 1 }, Q = '';
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }

  function treeHtml(n, lv) {
    var kids = n.k || [], hit = !Q || norm(n.t + ' ' + n.s + ' ' + (n.d || []).join(' ')).indexOf(Q) >= 0 || depts(n).some(function (d) { return norm(d).indexOf(Q) >= 0; });
    if (!hit) return ''; var open = Q || OPEN[n.t], on = SEL === n.t;
    return '<li class="mg-n" style="--lv:' + lv + '"><div class="mg-r' + (on ? ' on' : '') + '" data-mg="' + n.t + '" role="treeitem" aria-selected="' + on + '"' + (kids.length ? ' aria-expanded="' + !!open + '"' : '') + '>' +
      (kids.length ? '<button type="button" class="mg-t' + (open ? ' open' : '') + '" data-mg-t="' + n.t + '" aria-label="' + (open ? 'Collapse ' : 'Expand ') + n.t + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 6l7 6-7 6z"/></svg></button>' : '<span class="mg-dot"></span>') +
      '<span class="mg-x"><b>' + n.t + '</b><small>' + n.s + '</small></span></div>' + (kids.length && open ? '<ul role="group">' + kids.map(function (k) { return treeHtml(k, lv + 1); }).join('') + '</ul>' : '') + '</li>';
  }
  function find(n, t) { if (n.t === t) return n; for (var i = 0; i < (n.k || []).length; i++) { var f = find(n.k[i], t); if (f) return f; } return null; }

  /* the app's lists are CSS grids of cells: the first row holds the headings */
  function grids() {
    return qa(document, 'div.grid').filter(function (g) { return !mine(g) && g.children.length > 8 && /\bw-max\b/.test(g.className); }).map(function (g) {
      var n = g.dataset.mgN ? +g.dataset.mgN : getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length; if (!n) return null;
      var kids = [].slice.call(g.children), head = kids.slice(0, n).map(txt);
      return { g: g, n: n, head: head, kids: kids };
    }).filter(Boolean);
  }
  function filter() {
    var node = SEL && find(TREE, SEL), set = node && node !== TREE ? depts(node).map(norm) : null;
    grids().forEach(function (x) {
      var at = x.head.indexOf('Department'); if (at < 0) return;
      for (var r = x.n; r < x.kids.length; r += x.n) {
        var row = x.kids.slice(r, r + x.n), d = norm(txt(row[at])), show = !set || set.indexOf(d) >= 0;
        row.forEach(function (c) { var h = c.dataset.mgHide === '1'; if (show && h) { c.style.display = ''; delete c.dataset.mgHide; } else if (!show && !h) { c.style.setProperty('display', 'none', 'important'); c.dataset.mgHide = '1'; } });
      }
    });
  }
  /* drop columns of a grid list: the cells go and so does their track */
  function dropCols(names) {
    /* lists made of rows: every row is a subgrid of the list's columns */
    qa(document, '.grid-cols-subgrid').forEach(function (hr) {
      if (mine(hr)) return; var head = [].map.call(hr.children, txt), drop = head.map(function (h, i) { return names.indexOf(h) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; }); if (!drop.length) return;
      var g = hr.parentElement; if (!g) return;
      if (!g.dataset.mgTr) g.dataset.mgTr = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).join(' ');
      var keep = g.dataset.mgTr.split(' ').filter(function (t, i) { return drop.indexOf(i) < 0; }).join(' ');
      if (g.style.gridTemplateColumns !== keep) g.style.setProperty('grid-template-columns', keep, 'important');
      [].forEach.call(g.children, function (r) { if (!r.classList.contains('grid-cols-subgrid')) return; drop.forEach(function (i) { var c = r.children[i]; if (c && c.style.display !== 'none') c.style.setProperty('display', 'none', 'important'); }); });
    });
    grids().forEach(function (x) {
      var drop = x.head.map(function (h, i) { return names.indexOf(h) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; }); if (!drop.length) return;
      if (!x.g.dataset.mgN) { var tr = getComputedStyle(x.g).gridTemplateColumns.split(' ').filter(Boolean); x.g.dataset.mgN = String(x.n); x.g.dataset.mgTr = tr.join(' '); }
      var all = x.g.dataset.mgTr.split(' '), keep = all.filter(function (t, i) { return drop.indexOf(i) < 0; }).join(' ');
      if (x.g.style.gridTemplateColumns !== keep) x.g.style.setProperty('grid-template-columns', keep, 'important');
      x.kids.forEach(function (c, i) { if (drop.indexOf(i % x.n) >= 0 && c.style.display !== 'none') c.style.setProperty('display', 'none', 'important'); });
    });
  }
  /* only the Attendance page gets the hierarchy; the Employees page keeps its own department list */
  function navs() {
    var on = false; /* the separate hierarchy box is no longer used: department names are renamed in place (see names()) */
    qa(document, '.mg-nav').forEach(function (n) { if (!on) { n.classList.remove('mg-nav'); qa(n, '.mg-box').forEach(function (b) { b.remove(); }); } });
    if (!on) { if (SEL) { SEL = null; filter(); } return []; }
    return qa(document, 'input[placeholder="Search Department"]').map(function (i) { return i.closest('[role="navigation"]'); }).filter(Boolean);
  }
  function tick() {
    navs().forEach(function (nav) {
      nav.classList.add('mg-nav');
      var all = nav.querySelector('[data-navigation-menu-section-id="all"]'); if (!all) return;
      var box = nav.querySelector('.mg-box');
      if (!box) {
        box = document.createElement('div'); box.className = 'mg-box'; box.setAttribute('role', 'tree'); box.setAttribute('aria-label', 'Management hierarchy'); all.after(box);
        box.addEventListener('click', function (e) {
          var t = e.target.closest('[data-mg-t]'); if (t) { e.stopPropagation(); OPEN[t.dataset.mgT] = !OPEN[t.dataset.mgT]; draw(box); return; }
          var r = e.target.closest('[data-mg]'); if (r) { e.stopPropagation(); SEL = SEL === r.dataset.mg ? null : r.dataset.mg; draw(box); filter(); }
        });
        /* choosing anything of the app's own list clears the hierarchy choice */
        all.addEventListener('click', function () { if (SEL) { SEL = null; draw(box); filter(); } });
        var si = nav.querySelector('input[placeholder="Search Department"]'); si.addEventListener('input', function () { Q = norm(si.value); draw(box); });
        draw(box);
      } else if (box.previousElementSibling !== all) all.after(box);
    });
    filter(); hideCats(); attTab(); dock(); names(); rateChip();
  }
  function draw(box) { box.innerHTML = '<p class="mg-h">Management hierarchy</p><ul class="mg-l">' + treeHtml(TREE, 0) + '</ul>'; }

  /* ---------- Contractual and Default: worker category and branch are not used in this app ---------- */
  var HIDE = { Contractual: 1, Default: 1 };
  function hideCats() {
    qa(document, 'button,[role="combobox"],[aria-haspopup]').forEach(function (b) {
      var t = txt(b), emp = /^#\/employees(\?|\/?$)/.test(location.hash) && !b.classList.contains('em-co') && window.HXALL && HXALL.branchName && HXALL.branchName(t); if (!(HIDE[t] || emp) || mine(b) || b.closest('[role="listbox"],[role="dialog"],[role="menu"]')) return; var r = b.getBoundingClientRect(); if (!r.width || r.top > 200 || r.height > 60) return;
      while (b.parentElement && txt(b.parentElement) === t) b = b.parentElement; if (b.style.display !== 'none') b.style.setProperty('display', 'none', 'important');
    });
  }

  /* ---------- the employee's Attendance & Shift tab: attendance only ---------- */
  var REN = { 'Attendance & Shift': 'Attendance', 'Attendances & Shift List': 'Attendance List' };
  function attTab() {
    var head = qa(document, 'p,h1,h2,h3,span').find(function (x) { return !x.children.length && !mine(x) && (txt(x) === 'Attendance & Shift' || txt(x) === 'Attendance') && x.getBoundingClientRect().left > 300 && x.getBoundingClientRect().top < 260; });
    var list = qa(document, 'p,h2,h3,span').find(function (x) { return !x.children.length && !mine(x) && (txt(x) === 'Attendances & Shift List' || txt(x) === 'Attendance List'); });
    if (!head || !list) return;
    /* names */
    qa(document, 'p,h1,h2,h3,span').forEach(function (x) { if (!x.children.length && !mine(x) && REN[txt(x)]) x.textContent = REN[txt(x)]; });
    /* Edit Shift button and the shift start / end time beside the heading */
    qa(document, 'button').forEach(function (b) { if (!mine(b) && txt(b) === 'Edit Shift') b.style.setProperty('display', 'none', 'important'); });
    qa(document, 'div').forEach(function (d) { if (mine(d) || d.style.display === 'none') return; var t = txt(d); if (t.length < 60 && /^\d{1,2}:\d{2}\s?[AP]M\s*Start Time.*End Time$/.test(t) && !/Attendance/.test(t)) d.style.setProperty('display', 'none', 'important'); });
    /* shift columns of the list */
    dropCols(['Shift Name', 'Shift timings']);
  }


  /* ---------- dock: Employees comes right after Onboarding ---------- */
  function dock() {
    var nav = document.querySelector('[aria-label="Primary navigation"]'); if (!nav) return;
    var items = qa(nav, 'a,button').filter(function (x) { return x.getAttribute('aria-label'); });
    var emp = items.find(function (x) { return x.getAttribute('aria-label') === 'Employees'; }), onb = items.find(function (x) { return x.getAttribute('aria-label') === 'Onboarding'; }); if (!emp || !onb) return;
    /* the row that holds every item */
    var row = onb; while (row.parentElement && !row.parentElement.contains(emp)) row = row.parentElement; var box = row.parentElement; if (!box) return;
    var cells = [].slice.call(box.children), ci = cells.indexOf(row), e = emp; while (e.parentElement && e.parentElement !== box) e = e.parentElement; var ei = cells.indexOf(e); if (ci < 0 || ei < 0) return;
    var order = cells.slice(); order.splice(ei, 1); order.splice(order.indexOf(row) + 1, 0, e);
    order.forEach(function (c, i) { if (c.style.order !== String(i)) c.style.order = String(i); });
  }

  /* ---------- department names shown as higher-management names (same list, same flow, same filter) ---------- */
  var MGMT = {"AC Maintenance": "Facilities Head", "Chair": "GM Furniture", "Cooler": "GM Appliances", "Electrical": "Chief Electrical Engineer", "Filmplant Cutting": "Film Conversion Manager", "Filmplant ELWA": "Plant Head - ELWA", "Filmplant Extruder": "Extrusion Head", "Filmplant printing": "Printing Manager", "Filmplant Warehouse": "Film Stores Manager", "Husky Plant": "Moulding Plant Head", "In-house Recycling": "Recycling Manager", "IT": "Chief Information Officer", "Machine Shop": "Engineering Head", "Multi-layer": "Multi-layer Plant Head", "Old Power Plant": "Captive Power Manager", "Paint Factory": "GM Paints", "Plumbing": "Civil Works Head", "Poly Tank": "GM Poly Tanks", "Power Plant": "Power Plant Head", "Power Plant Fabrication": "Steel Fabrication Head", "PVC Jamaica Road": "PVC Plant Head", "Recycle Warehouse": "Recycled Stock Manager", "Recycling": "GM Recycling", "Sales": "Chief Sales Officer", "Spare Parts Warehouse": "Stores & Spares Head"};
  function names() {
    if (!/^#\/(employees|attendance)(\/|\?|$)/.test(location.hash)) return;
    var roots = qa(document, '[data-navigation-menu-section-id]:not([data-navigation-menu-section-id="all"])').concat(qa(document, 'div.grid'));
    roots.forEach(function (r) {
      var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode())) { var k = t.nodeValue.trim(); if (MGMT[k]) t.nodeValue = t.nodeValue.replace(k, MGMT[k]); }
    });
  }

  /* ---------- the exchange-rate chip in the header sits on the right, next to the company menu ---------- */
  function rateChip() {
    var hit = qa(document, 'div,span,section').filter(function (x) { var r = x.getBoundingClientRect(); return r.width && r.top < 90 && r.height < 70 && /^\s*Rate(?![a-z])/.test(x.textContent) && /LRD/.test(x.textContent) && !x.closest('.hx'); });
    var e = hit.filter(function (x) { return !hit.some(function (y) { return y !== x && x.contains(y); }); })[0];
    if (!e) return; while (e.parentElement && e.parentElement.textContent.trim() === e.textContent.trim() && e.parentElement.getBoundingClientRect().width - e.getBoundingClientRect().width < 8) e = e.parentElement;
    var mid = innerWidth / 2, left = innerWidth;
    qa(document, 'button,[role="combobox"],[aria-haspopup]').forEach(function (b) { if (e.contains(b) || b.closest('.hx')) return; var r = b.getBoundingClientRect(); if (r.width && r.top < 75 && r.left > mid && r.left < left) left = r.left; });
    var top = e.style.position === 'fixed' ? parseFloat(e.style.top) : e.getBoundingClientRect().top;
    var right = Math.round(innerWidth - left + 12);
    if (e.style.position !== 'fixed') { e.style.setProperty('position', 'fixed'); e.style.setProperty('top', Math.round(top) + 'px'); e.style.setProperty('left', 'auto'); e.style.setProperty('transform', 'none'); e.style.setProperty('margin', '0'); e.style.setProperty('z-index', '5'); }
    if (e.style.right !== right + 'px') e.style.setProperty('right', right + 'px');
  }
  var T = 0; new MutationObserver(function (l) { if (l.every(function (m) { return m.target.closest && m.target.closest('.mg-box'); })) return; clearTimeout(T); T = setTimeout(function () { try { tick(); } catch (e) { console.error('[Employees UI]', e); } }, 60); }).observe(document.body, { childList: true, subtree: true });
  setInterval(function () { try { tick(); } catch (e) {} }, 1500);
})();
