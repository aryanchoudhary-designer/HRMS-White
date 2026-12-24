/* Shared UI pattern layer. Works on the markup hx.js renders; it does not touch data or save logic. */
(function () {
  'use strict';
  function S(d, w) { return '<svg width="' + (w || 16) + '" height="' + (w || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var P = {
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4', right: 'm9 6 6 6-6 6', caret: 'm6 9 6 6 6-6', filter: 'M4 5h16l-6 8v6l-4-2v-4L4 5Z',
    plus: 'M12 5v14M5 12h14', dots: 'M12 5.5v.01M12 12v.01M12 18.5v.01', eye: 'M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', edit: 'M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3',
    trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5', check: 'm8 12 3 3 5-6M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', x: 'M9 9l6 6M15 9l-6 6M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    pause: 'M10 9v6M14 9v6M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', user: 'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 20c0-3.5 3-6 7-6s7 2.5 7 6', cal: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',
    pin: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', build: 'M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18', money: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.500 0-2.500.8-2.500 2s1 1.700 2.500 2 2.500.8 2.500 2-1 2-2.500 2c-1.100 0-2-.4-2.500-1.200M12 6.500v11',
    back: 'M9 7 5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2', tool: 'M14.500 6.500a4 4 0 0 0-5.300 5.300L4 17l3 3 5.200-5.200a4 4 0 0 0 5.300-5.300L15 12l-3-3 2.500-2.500Z',
    phone: 'M6 4h3l2 5-2 1.500a10 10 0 0 0 4.500 4.500L15 13l5 2v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z', mail: 'M4 6h16v12H4zM4 7l8 6 8-6', clip: 'M17 8H8a4 4 0 0 0 0 8h9a2.500 2.500 0 0 0 0-5H8.500a1 1 0 0 0 0 2H16', layers: 'm12 4 8 4-8 4-8-4 8-4ZM4 12l8 4 8-4M4 16l8 4 8-4', stage: 'M7 17V7M7 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM7 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 7v4c0 3-3 4-10 4', doc: 'M6 4h12v16H6zM9 9h6M9 13h6', list: 'M9 6h11M9 12h11M9 18h11M4.500 6v.01M4.500 12v.01M4.500 18v.01', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function txt(n) { return n ? n.textContent.trim() : ''; }
  function all(q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }
  function iconFor(l) {
    l = l.toLowerCase();
    var m = [[/phone/, 'phone'], [/email/, 'mail'], [/cv|serial|document|registration|invoice|file/, 'clip'], [/cost|salary|expected|amount|offered|estimate/, 'money'], [/\bdate|joining|birth|service|notice|start|end$/, 'cal'], [/site|address|location/, 'pin'], [/compan/, 'build'], [/stage|status/, 'stage'], [/owner|candidate|employee|opening|interviewer|requested|capacity|custodian/, 'user'], [/department|type|grade|category|condition/, 'layers']];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(l)) return m[i][1];
    return 'doc';
  }
  function rootEl() { var h = all('.hx .hx-head, .hx .hx-kbh, .hx .hx-body, .hx .hx-kb').find(function (x) { return !x.closest('.hx-overlay'); }); return h ? h.closest('.hx') : null; }

  /* ---------- list pages ---------- */
  function keepFocus(fn) {
    var a = document.activeElement, s = null; try { s = a && a.selectionStart; } catch (e) {}
    fn();
    if (a && a !== document.activeElement && document.contains(a) && a.focus) { a.focus(); try { if (s != null) a.setSelectionRange(s, s); } catch (e) {} }
  }
  function firstLabel(sel) { return sel.options[0] ? sel.options[0].textContent.trim() : ''; }
  function setSel(chg, v) { var s = document.querySelector('.hx-toolbar select[data-chg="' + chg + '"]'); if (!s || s.value === v) return; s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); }
  function hideSel(s) { (s.closest('.hx-tsel') || s).classList.add('sl-hide'); }

  function listName(t) { return t.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') + ' List'; }
  function dressSection(sec) {
    if (sec.dataset.sl) return; sec.dataset.sl = '1';
    var h = sec.querySelector('.hx-sec-h'), b = sec.querySelector('.hx-sec-b'); if (!h || !b) return;
    var tb = b.querySelector(':scope > .hx-toolbar') || h.querySelector('.hx-toolbar'), tg = h.querySelector('.hx-tabs'), has = tb || tg || b.querySelector(':scope > .hx-table'), lh = null;
    if (has) { lh = el('div', 'sl-lh'); lh.appendChild(el('p', 'sl-lt', esc(sec.dataset.list || listName(txt(h.querySelector('.hx-sec-t')))))); sec.insertBefore(lh, b); if (tg) { var tr = el('div', 'sl-tr'); tr.appendChild(tg); sec.insertBefore(tr, b); } }
    if (tb) {
      var rest = all('select[data-chg]:not([data-chg=hxco])', tb);
      if (rest.length) {
        var fb = el('button', 'sl-ic', S(P.filter)); fb.type = 'button'; fb.setAttribute('aria-label', 'Filter'); fb.title = 'Filter';
        if (rest.some(function (s) { return s.value !== ''; })) { fb.classList.add('on'); fb.insertAdjacentHTML('beforeend', '<i></i>'); }
        var keys = rest.map(function (s) { return s.dataset.chg; });
        fb.onclick = function (e) { e.stopPropagation(); openFilter(fb, keys); };
        rest.forEach(hideSel); tb.appendChild(fb);
      }
      lh.appendChild(tb);
    }
    var tables = all(':scope > .hx-table', b);
    tables.forEach(function (t) { var w = el('div', 'sl-tbl'); t.parentNode.insertBefore(w, t); w.appendChild(t); });
  }
  /* onboarding board: same search box and filter button in the title row */
  function dressBoard(tb) {
    if (tb.dataset.sl) return; tb.dataset.sl = '1'; var rest = all('select[data-chg]:not([data-chg=hxco])', tb), fb = el('button', 'sl-ic', S(P.filter)); fb.type = 'button'; fb.title = 'Filter'; fb.setAttribute('aria-label', 'Filter');
    if (rest.some(function (s) { return s.value !== ''; })) { fb.classList.add('on'); fb.insertAdjacentHTML('beforeend', '<i></i>'); }
    var keys = rest.map(function (s) { return s.dataset.chg; }); fb.onclick = function (e) { e.stopPropagation(); openFilter(fb, keys); }; rest.forEach(hideSel);
    /* search stays in the centre; company and filter sit on the right beside the main button */
    var co = tb.querySelector('select[data-chg=hxco]'), act = tb.parentNode.querySelector('.hx-actions'); if (!act || !tb.closest('.mid')) { tb.appendChild(fb); return; }
    var r = el('div', 'hx-toolbar bd-r'); r.dataset.sl = '1'; r.appendChild(fb); if (co) r.appendChild(co.closest('.hx-tsel') || co); act.insertBefore(r, act.firstChild);
  }
  function dressTable(t) {
    if (t.dataset.sl) return; t.dataset.sl = '1';
    var ths = all('thead th', t), last = ths[ths.length - 1], rows = all('tbody tr', t);
    if (rows.length && !t.querySelector('.hx-dots,input') && t.closest('.hx-sec') && rows.every(function (r) { return r.matches('tr.click[data-act]'); })) { last = el('th'); t.querySelector('thead tr').appendChild(last); rows.forEach(function (r) { r.appendChild(el('td', '', '<button type="button" class="hx-dots" data-act="slRow" aria-label="Actions"></button>')); }); }
    if (last && !txt(last)) { last.textContent = 'Actions'; last.classList.add('sl-c'); }
    all('.hx-dots', t).forEach(function (d) { d.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.500" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="12" cy="18.500" r="1.800"/></svg>'; d.parentNode.classList.add('sl-c'); });
    if (rows.length && rows.every(function (r) { return r.matches('tr.click[data-act]'); })) {
      var hr = t.querySelector('thead tr'), th = el('th', 'sl-view sl-c'); th.textContent = 'View'; hr.appendChild(th);
      rows.forEach(function (r) { var td = el('td', 'sl-view', '<button type="button" aria-label="View ' + esc(txt(r.querySelector('b')) || txt(r.cells[0])) + '">' + S(P.right) + '</button>'); r.appendChild(td); });
    }
    pinStatus(t);
  }
  /* the status column stays in view, just left of Actions */
  function pinStatus(t) {
    var hs = all('thead th', t), act = hs.find(function (h) { return h.matches('.sl-c:not(.sl-view)'); }), view = t.querySelector('th.sl-view'), stop = act || view; if (!stop) return;
    var i = hs.findIndex(function (h) { return /^(status|state)$/i.test(txt(h)); }); if (i < 0) for (var n = hs.length - 1; n >= 0; n--) if (/status$/i.test(txt(hs[n]))) { i = n; break; } if (i < 0) return;
    var to = hs.indexOf(stop); all('tr', t).forEach(function (r) { var c = r.cells[i], b = r.cells[to]; if (!c || !b) return; if (i !== to - 1) r.insertBefore(c, b); c.classList.add('sl-st'); c.style.right = (act && view ? 184 : act ? 100 : 92) + 'px'; });
    /* the next step stays beside the status */
    hs = all('thead th', t); var nx = hs.findIndex(function (h) { return txt(h) === 'Next step'; }), sx = hs.findIndex(function (h) { return h.classList.contains('sl-st'); }); if (nx < 0 || sx < 0) return;
    var off = parseFloat(hs[sx].style.right) + hs[sx].offsetWidth + 8; all('tr', t).forEach(function (r) { var c = r.cells[nx], b = r.cells[sx]; if (!c || !b) return; if (nx !== sx - 1) r.insertBefore(c, b); c.classList.add('sl-st'); c.style.right = off + 'px'; });
  }
  /* left menu: one group card with a title and pill items, same as the Medical and Loans & Benefits routes */
  function dressSide(s) {
    if (s.dataset.sl) return; s.dataset.sl = '1';
    var title = txt(s.querySelector('.hx-side-t')), btns = all('button[data-act]', s);
    var g = el('div', 'sl-group'), gh = el('button', 'sl-gh', '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.500 2.500h7a.5.5 0 0 1 .35.85l-3.500 3.500a.5.5 0 0 1-.7 0l-3.500-3.500a.5.5 0 0 1 .35-.85Z" fill="currentColor"/></svg><span>' + esc(title) + '</span>'), it = el('div', 'sl-items');
    gh.type = 'button'; gh.setAttribute('aria-expanded', 'true');
    btns.forEach(function (b) { it.appendChild(b); });
    s.textContent = ''; g.appendChild(gh); g.appendChild(it); s.appendChild(g);
  }
  function searchBox(ph, val, fn) { var w = el('label', 'sl-search', S(P.search)); var i = el('input'); i.type = 'text'; i.placeholder = ph; i.setAttribute('aria-label', ph); i.value = val; i.oninput = function () { fn(i.value.trim().toLowerCase()); }; w.appendChild(i); return w; }

  /* ---------- filter popup ---------- */
  var POP = null;
  function closePop() { if (POP) { POP.remove(); POP = null; } }
  function openFilter(btn, keys) {
    if (POP) { closePop(); return; }
    var defs = keys.map(function (k) { var s = document.querySelector('.hx-toolbar select[data-chg="' + k + '"]'); return { k: k, label: firstLabel(s).replace(/^(all|any) /i, '').replace(/:.*$/, '').replace(/ies$/, 'y').replace(/ses$/, 's').replace(/([^su])s$/, '$1').replace(/^./, function (c) { return c.toUpperCase(); }), opts: all('option', s).slice(1).map(function (o) { return [o.value, o.textContent]; }), v: s.value, was: s.value }; });
    var cur = 0; POP = el('div', 'hx sl-pop'); POP.setAttribute('role', 'dialog'); POP.setAttribute('aria-label', 'Filter');
    function draw() {
      var d = defs[cur], any = defs.some(function (x) { return x.v; }), chg = defs.some(function (x) { return x.v !== x.was; });
      POP.innerHTML = '<div class="sl-pop-h"><span>Filter</span><button type="button" data-p="all"' + (any ? '' : ' disabled') + '>Clear all</button></div><div class="sl-pop-b"><div class="sl-pop-l">' + defs.map(function (x, i) { return '<button type="button" data-p="cat" data-i="' + i + '" class="' + (i === cur ? 'on' : '') + '">' + S(P[iconFor(x.label)]) + '<span>' + esc(x.label) + '</span>' + S(P.right, 14) + '</button>'; }).join('') + '</div><div class="sl-pop-r"><button type="button" data-p="one"' + (d.v ? '' : ' disabled') + '>Clear ' + esc(d.label) + '</button>' + d.opts.map(function (o, i) { return '<label><input type="radio" name="slf" data-o="' + i + '"' + (o[0] === d.v ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>'; }).join('') + '</div></div><div class="sl-pop-f"><button type="button" class="hx-btn" data-p="cancel">Cancel</button><button type="button" class="hx-btn pri" data-p="apply"' + (chg ? '' : ' disabled') + '>Apply</button></div>';
    }
    draw();
    POP.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    POP.addEventListener('change', function (e) { if (e.target.dataset.o) { defs[cur].v = defs[cur].opts[+e.target.dataset.o][0]; draw(); } });
    POP.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return; var p = b.dataset.p;
      if (p === 'cat') cur = +b.dataset.i; if (p === 'one') defs[cur].v = ''; if (p === 'all') defs.forEach(function (x) { x.v = ''; });
      if (p === 'cancel') return closePop();
      if (p === 'apply') { closePop(); defs.forEach(function (x) { setSel(x.k, x.v); }); return; }
      draw();
    });
    document.body.appendChild(POP);
    var r = btn.getBoundingClientRect(); POP.style.left = Math.max(12, r.right - POP.offsetWidth) + 'px'; POP.style.top = Math.max(12, Math.min(r.bottom + 6, innerHeight - POP.offsetHeight - 12)) + 'px';
  }
  document.addEventListener('mousedown', function (e) { if (POP && !POP.contains(e.target) && !e.target.closest('.sl-ic')) closePop(); });

  /* ---------- row menu icons ---------- */
  function menuIcon(l) { l = l.toLowerCase(); return /^change status/.test(l) ? 'stage' : /^new$/.test(l) ? 'plus' : /onboarding case/.test(l) ? 'stage' : /return|vacate|unselect/.test(l) ? 'back' : /add employee|assign employee|issue|allocate/.test(l) ? 'user' : /maintenance|start work/.test(l) ? 'tool' : /\bview|open/.test(l) ? 'eye' : /upload/.test(l) ? 'clip' : /verified/.test(l) ? 'check' : /edit|feedback/.test(l) ? 'edit' : /delete/.test(l) ? 'trash' : /approve|complete|reopen|resume|shortlist|select/.test(l) ? 'check' : /hold/.test(l) ? 'pause' : /schedule/.test(l) ? 'cal' : /close|reject|cancel|backed off/.test(l) ? 'x' : 'doc'; }
  function dressMenu(m) { if (m.dataset.sl) return; m.dataset.sl = '1'; all('button', m).forEach(function (b) { b.classList.toggle('danger', /^(delete|remove)/i.test(txt(b))); b.insertAdjacentHTML('afterbegin', S(P[menuIcon(txt(b))])); }); }

  /* ---------- details page ---------- */
  var CUR = null, DIR = { q: '', open: '', key: '' }, SCROLL = { id: '', y: 0, d: 0 };
  function isDetail(d) {
    if (d.parentNode.classList.contains('hx-cp')) return false; /* onboarding case page has its own layout */
    if (d.classList.contains('wide')) return true;
    return !!d.querySelector('.hx-drawer-b > .hx-kv,.hx-drawer-b > .rec-tabs') && !d.querySelector('.hx-drawer-f [data-act="close"]');
  }
  window.SLIsDetail = isDetail;
  function closeDetail() { if (CUR && document.contains(CUR)) CUR.dispatchEvent(new MouseEvent('mousedown', { bubbles: false })); }
  function records(root) {
    var out = [];
    if (!root) return out;
    all('.hx-table tbody tr.click[data-id]', root).forEach(function (r) {
      var heads = all('thead th', r.closest('table')).map(txt), si = heads.findIndex(function (h) { return /status|state/i.test(h); });
      var c = si >= 0 && r.cells[si] ? r.cells[si].querySelector('.hx-chip') : null, ds = heads.indexOf('Description');
      out.push({ id: r.dataset.id, act: r.dataset.act, name: ds > 0 ? txt(r.cells[ds].firstChild) || r.dataset.id : txt(r.querySelector('td b')) || r.dataset.id, group: c ? txt(c) : 'All' });
    });
    all('.hx-kc', root).forEach(function (k) { all('[data-act="caseOpen"][data-id]', k).forEach(function (c) { out.push({ id: c.dataset.id, act: 'caseOpen', name: txt(c.querySelector('.hx-kname,.hx-card-n')) || c.dataset.id, group: k.dataset.stage || 'Cases' }); }); });
    var seen = {}; return out.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return true; });
  }
  function directory(recs, id, label) {
    var w = el('aside', 'sl-dir'), box = el('div', 'sl-dir-l');
    w.setAttribute('aria-label', label);
    function draw() {
      var y = box.scrollTop; box.innerHTML = ''; var gs = [];
      recs.forEach(function (r) { if (gs.indexOf(r.group) < 0) gs.push(r.group); });
      var mine = (recs.find(function (r) { return r.id === id; }) || {}).group, key = label + id; if (DIR.key !== key) { DIR.key = key; DIR.open = mine; } if (gs.indexOf(DIR.open) < 0) DIR.open = gs.indexOf(mine) >= 0 ? mine : gs[0];
      gs.forEach(function (g) {
        var its = recs.filter(function (r) { return r.group === g && (!DIR.q || (r.name + r.id).toLowerCase().indexOf(DIR.q) >= 0); }); if (!its.length) return;
        var shut = DIR.q ? false : g !== DIR.open;
        var d = el('div', 'sl-group' + (shut ? ' shut' : '')), h = el('button', 'sl-gh', S(P.caret, 14) + '<span>' + esc(g) + '</span><span class="sl-n">' + its.length + '</span>'); h.type = 'button'; h.setAttribute('aria-expanded', String(!shut));
        h.onclick = function () { if (DIR.open === g) return; DIR.open = g; draw(); };
        d.appendChild(h); d.appendChild(el('div', 'sl-items', its.map(function (r) { return '<button type="button" class="' + (r.id === id ? 'on' : '') + '" data-act="' + esc(r.act) + '" data-id="' + esc(r.id) + '" title="' + esc(r.name) + '">' + esc(r.name) + '</button>'; }).join('')));
        box.appendChild(d);
      });
      box.scrollTop = y;
    }
    w.appendChild(searchBox('Search ' + label.toLowerCase(), DIR.q, function (q) { DIR.q = q; draw(); })); w.appendChild(box);
    var b = el('button', 'hx-btn', S(P.list) + '<span>View list</span>'); b.type = 'button'; b.onclick = function (e) { e.stopPropagation(); closeDetail(); }; w.appendChild(b);
    draw(); box.addEventListener('scroll', function () { SCROLL.d = box.scrollTop; });
    return w;
  }
  function tiles(kv) { all(':scope > div', kv).forEach(function (d) { if (!d.querySelector('i')) { var b = d.querySelector('b'); if (b) b.title = txt(b); d.insertAdjacentHTML('afterbegin', '<i>' + S(P[iconFor(txt(d.querySelector('span')))]) + '</i>'); } }); }
  /* activity: day heading, icon, what happened, time or name, and who did it */
  function timeline(box) {
    var day = '', out = el('div', 'sl-ct sl-al');
    all('.hx-li', box).forEach(function (li) {
      var t = txt(li.children[0]), d = txt(li.children[1]), sub = li.dataset.sub || '', by = (li.dataset.by || '').replace(/\s*\(.*$/, ''), dt = new Date(d);
      if (d !== day) { day = d; out.appendChild(el('p', 'sl-day', esc(isNaN(dt) ? d : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dt.getDay()] + ', ' + d))); }
      var red = /hold|closed|reject|cancel|back(ed)? off|declin|damag|dispos|no-show|expired|missing/i.test(t), k = /edit/i.test(t) ? 'edit' : /hold/i.test(t) ? 'pause' : /reject|closed|cancel|back(ed)? off|declin|dispos/i.test(t) ? 'x' : /resum|reopen|approved|completed|selected|joined/i.test(t) ? 'check' : /issued|allocated|candidate|linked/i.test(t) ? 'user' : /return|vacated/i.test(t) ? 'back' : /maintenance|progress/i.test(t) ? 'tool' : /interview|extended|schedul/i.test(t) ? 'cal' : /stage|status|→/i.test(t) ? 'stage' : 'doc';
      out.appendChild(el('div', 'sl-ev' + (red ? ' red' : ''), '<div><i>' + S(P[k], 14) + '</i><span><b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (by ? '<u title="' + esc(by) + '">' + esc(by.split(/\s+/).map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase()) + '</u>' : '') + '</div>'));
    });
    return out;
  }
  function place() {
    if (!CUR) return; var r = rootEl(); if (!r) return; var b = r.getBoundingClientRect(); if (!b.width) return;
    CUR.style.cssText = 'inset:auto;left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px;z-index:20';
    var dock = document.querySelector('[aria-label="Primary navigation"]'); if (!dock) return;
    var k = dock.getBoundingClientRect(); if (!k.width || k.top > b.bottom || k.top < b.top + 200) return;
    var hit = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2);
    if (hit && CUR.contains(hit)) CUR.style.height = (k.top - 12 - b.top) + 'px';
  }
  /* the last row of cards reaches the bottom of the page, with the same space below as on the sides */
  function fillPage(b) {
    var ks = all(':scope > *', b).filter(function (k) { return k.offsetParent; }), tops = []; b.style.gridTemplateRows = ''; ks.forEach(function (k) { k.classList.remove('sl-last'); if (tops.indexOf(k.offsetTop) < 0) tops.push(k.offsetTop); });
    var end = Math.max.apply(null, tops); ks.forEach(function (k) { if (k.offsetTop === end) k.classList.add('sl-last'); });
    if (b.querySelector('.rec-tabs')) { b.classList.add('sl-fit'); b.style.gridTemplateRows = 'max-content '.repeat(all(':scope > .sl-alert,:scope > .sl-jr', b).length) + (b.querySelector(':scope > .sl-jr') ? 'minmax(0,1fr) 236px' : b.querySelector(':scope > .rec-lc') ? 'minmax(0,396px) minmax(250px,1fr)' : 'minmax(0,324px) minmax(260px,1fr)'); return; }
    b.classList.remove('sl-fit');
    b.style.gridTemplateRows = (tops.length > 1 ? 'repeat(' + (tops.length - 1) + ',max-content) ' : '') + 'minmax(max-content,1fr)';
  }
  /* hiring progress and activity share one card on the right: a toggle on top, one view at a time */
  var MG = { id: '', i: 0 };
  function mergeAct(body, rid) {
    if (MG.id !== rid) MG = { id: rid, i: 0 };
    var act = body.querySelector(':scope > .sl-act'), jr = all(':scope > .rec-lc', body).find(function (c) { return c.querySelector('ol.jv'); }); if (!act || !jr) return;
    var ch = act.querySelector(':scope > .sl-ch'), tl = [].slice.call(act.children).filter(function (k) { return k !== ch; }), lh = jr.querySelector('.rec-lh'), step = lh && lh.querySelector('em');
    var pj = el('div', 'sl-mgp sl-ct'), pa = el('div', 'sl-mgp sl-ct');
    if (lh) lh.remove();
    [].slice.call(jr.children).forEach(function (k) { if (k.matches('section')) [].slice.call(k.childNodes).forEach(function (n) { pj.appendChild(n); }); else pj.appendChild(k); });
    tl.forEach(function (k) { pa.appendChild(k); });
    var n = act.querySelectorAll('.sl-tl-i, .hx-li, li').length;
    ch.innerHTML = '<div class="hx-tabs sl-mgt" role="tablist"><button type="button" class="hx-tab" role="tab">Hiring progress</button><button type="button" class="hx-tab" role="tab">Activity</button></div>'; if (step) { step.className = 'sl-mgs'; ch.appendChild(step); }
    act.appendChild(pj); act.appendChild(pa); act.classList.add('sl-mg'); jr.remove();
    var bs = all('.sl-mgt button', ch);
    function show(i) { MG.i = i; bs.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); }); pj.hidden = i !== 0; pa.hidden = i !== 1; if (i === 0) { var o = pj.querySelector('ol.jv'), l = o && o.querySelector('li.cur'); if (l) o.scrollTop = Math.max(0, l.offsetTop - o.offsetTop - 34); } }
    bs.forEach(function (b, k) { b.onclick = function (e) { e.stopPropagation(); show(k); }; });
    show(MG.i);
  }
  /* sections of one record in one card: a toggle on top, one section at a time */
  var TGL = {};
  function toggleCard(l, cls) {
    var key = l.map(function (x) { return x.name; }).join('|'), c = el('section', cls || 'sl-card w6 sl-tg'), bar = el('div', 'sl-tgb'), tabs = el('div', 'hx-tabs'), rt = el('div', 'sl-tgr'); tabs.setAttribute('role', 'tablist'); bar.appendChild(tabs); bar.appendChild(rt); c.appendChild(bar);
    function show(n) { TGL[key] = n; all(':scope > button', tabs).forEach(function (b, i) { b.classList.toggle('on', i === n); b.setAttribute('aria-selected', i === n); }); l.forEach(function (x, i) { x.box.hidden = i !== n; x.right.forEach(function (r) { r.hidden = i !== n; }); }); }
    l.forEach(function (x, i) { var rows = x.box.querySelectorAll('tbody tr').length, b = el('button', 'hx-tab', esc(x.name) + (rows ? ' (' + rows + ')' : '')); b.type = 'button'; b.setAttribute('role', 'tab'); b.onclick = function (e) { e.stopPropagation(); show(i); }; tabs.appendChild(b); x.box.classList.add('sl-ct'); c.appendChild(x.box); x.right.forEach(function (r) { rt.appendChild(r); }); });
    show(TGL[key] || 0); return c;
  }
  window.SLToggle = toggleCard;
  /* a record always opens on its own route: the left menu and the list behind it switch to that section */
  var HOME = { CAN: ['recruitment', 'candidates'], INT: ['recruitment', 'interviews'], VAC: ['recruitment', 'vacancies'], AST: ['assets', 'register'], TRN: ['assets', 'issue-return'], MNT: ['assets', 'maintenance'], AUD: ['assets', 'audit'] };
  var HOP = 0; window.HXHOP = function () { return Date.now() - HOP < 600; }; /* opening a record moves its list along; that route change must not close the record */
  function goHome(ov) {
    var K = window.__HXK, rec = ov.dataset.rec || '', ft = ov.querySelector('.hx-drawer-f [data-id]'), id = /-\d/.test(rec) ? rec : ft ? ft.dataset.id : '', h = HOME[id.slice(0, 3)]; if (!K || !h || K.ROUTE !== h[0]) return;
    var to = rec === 'OFFER' ? 'offers' : h[1], on = document.querySelector('.hx-side button.on[data-v]'); if (!on || on.closest('.hx-overlay') || on.dataset.v === to || (to === 'register' && on.dataset.v === 'accommodation')) return;
    HOP = Date.now(); (h[0] === 'assets' ? K.ACTIONS.atab : K.ACTIONS.rtab)({ dataset: { v: to } }); all('.hx-side').forEach(dressSide);
  }
  function dressDetail(ov) {
    var d = ov.querySelector(':scope > .hx-drawer'); if (!d || ov.dataset.sl) return; ov.dataset.sl = '1';
    if (!isDetail(d)) return; goHome(ov); var root = rootEl(); if (!root) { var tr = +ov.dataset.tr || 0; if (tr < 20) { ov.dataset.tr = tr + 1; delete ov.dataset.sl; setTimeout(safe, 100); } return; }
    var body = d.querySelector('.hx-drawer-b'), title = txt(d.querySelector('.hx-dtitle')), foot = d.querySelector('.hx-drawer-f'), tabs = d.querySelector('.hx-dtabs'), wide = d.classList.contains('wide');
    var kick = txt(root.querySelector('.hx-kicker')) || 'HRMS', ttl = txt(root.querySelector('.hx-title')) || 'HRMS';
    var secName = txt(root.querySelector('.hx-side button.on')) || txt(root.querySelector('.hx-kbh-t')) || kick;
    var recs = records(root), sub = txt(d.querySelector('.hx-dsub'));
    var m = ((/-\d/.test(ov.dataset.rec || '') && ov.dataset.rec) || sub || (foot ? (foot.querySelector('[data-id]') || { dataset: {} }).dataset.id : '') || (body.querySelector('[data-id]') || { dataset: {} }).dataset.id || '').match(/[A-Z]+-\d+/);
    var id = m ? m[0] : '', full = window.HXAST && id && window.HXAST.dir(id, secName), label = secName; if (full && full.recs.some(function (r) { return r.id === id; })) { recs = full.recs; label = full.label; }
    if (!recs.some(function (r) { return r.id === id; })) { var same = recs.find(function (r) { return r.name === title; }); if (same) id = same.id; else recs.unshift({ id: id, act: '', name: title, group: 'This record' }); }

    /* top bar */
    var ph = el('div', 'sl-ph', '<div><p class="hx-kicker">' + esc(kick) + '</p><div class="sl-hrow"><p class="hx-title">' + esc(ttl) + '</p><nav class="sl-crumb" aria-label="Breadcrumb"><button type="button">' + esc(secName) + '</button><span>&gt;</span><span>' + esc(title) + '</span></nav></div></div>');
    ph.querySelector('.sl-crumb button').onclick = function (e) { e.stopPropagation(); closeDetail(); };
    if (foot) ph.appendChild(foot);
    d.querySelector('.hx-drawer-h').classList.add('sl-hide');

    /* main card */
    var kids = Array.prototype.slice.call(body.children), hero = el('div', 'sl-hero'), chips = el('div', 'sl-l1', '<h2>' + esc(title) + '</h2>');
    var ini = title.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x[0] || ''); }).map(function (x) { return x[0]; }).slice(0, 2).join('').toUpperCase();
    var pic = ov.dataset.ava && window.SLPhoto && window.SLPhoto(ov.dataset.ava); hero.innerHTML = pic ? '<span class="sl-ava pic">' + pic + '</span>' : '<span class="sl-ava">' + esc(ini) + '</span>'; var hr = el('div'); hr.appendChild(chips); hr.appendChild(el('div', 'sl-l2', S(P.doc, 14) + '<span>' + esc(sub || id || secName) + '</span>')); hero.appendChild(hr);
    var main = el('section', 'sl-card sl-main'), inn = el('div', 'sl-in'); main.appendChild(hero); if (tabs) inn.appendChild(tabs); main.appendChild(inn);
    body.innerHTML = ''; body.appendChild(main);
    if (wide) { main.classList.add('full'); kids.forEach(function (k) { inn.appendChild(k); }); }
    else {
      var low = null, secs = [], sc = null, seenKv = false;
      kids.forEach(function (k) {
        var h = k.matches('.hx-sub') ? k : k.matches('.hx-row') ? k.querySelector(':scope > .hx-sub') : null;
        if (h) { sc = { name: txt(h), head: k, items: [] }; secs.push(sc); return; }
        if (sc) { sc.items.push(k); return; }
        if (k.matches('.hx-kv')) seenKv = true; if (k.matches('.rec-low')) { low = k; return; }
        if (!seenKv && k.matches('.hx-row') && k.children.length && all(':scope > *', k).every(function (c) { return c.matches('.hx-chip'); })) { all('.hx-chip', k).forEach(function (c) { chips.appendChild(c); }); return; }
        if (k.matches('.sl-jr')) { body.insertBefore(k, main); return; }
        if (k.matches('.hx-li') && /background/.test(k.getAttribute('style') || '')) { k.classList.add('sl-alert'); body.insertBefore(k, main); return; }
        inn.appendChild(k);
      });
      var hi = secs.findIndex(function (s) { return s.name === 'History'; }), act = secs.splice(hi >= 0 ? hi : secs.length - 1, 1)[0];
      function cardOf(s, cls) { var c = el('section', 'sl-card ' + cls), h = el('div', 'sl-ch'); if (s.head.matches('.hx-row')) while (s.head.firstChild) h.appendChild(s.head.firstChild); else h.appendChild(s.head); c.appendChild(h); var t; if (s.name === 'History') { h.innerHTML = '<h3>Activity</h3>'; t = timeline(s.items[0] || el('div')); } else { t = el('div', 'sl-ct'); s.items.forEach(function (i) { t.appendChild(i); }); } c.appendChild(t); return c; }
      if (act) body.appendChild(cardOf(act, 'sl-act')); else main.classList.add('full');
      if (low) [].slice.call(low.children).forEach(function (c) { c.className = 'sl-card w2 rec-lc'; body.appendChild(c); });
      mergeAct(body, ov.dataset.rec || title);
      if (secs.length === 1) body.appendChild(cardOf(secs[0], 'w6')); else if (secs.length) body.appendChild(toggleCard(secs.map(function (s) { var h = el('div'), t = s.head, r = []; if (t.matches('.hx-row')) r = [].slice.call(t.children).filter(function (c) { return !c.matches('.hx-sub'); }); s.items.forEach(function (x) { h.appendChild(x); }); return { name: s.name.replace(/\s*\(\d+\)$/, ''), box: h, right: r }; })));
    }
    all('.hx-kv', body).forEach(tiles);
    var pb = el('div', 'sl-pb'), dir = directory(recs, id, label); pb.appendChild(dir); pb.appendChild(body);
    d.insertBefore(ph, d.firstChild); d.appendChild(pb);
    ov.classList.add('sl-page'); CUR = ov; place(); fillPage(body);
    if (SCROLL.id === id) body.scrollTop = SCROLL.y; else SCROLL = { id: id, y: 0, d: SCROLL.d };
    dir.querySelector('.sl-dir-l').scrollTop = SCROLL.d || 0;
    body.addEventListener('scroll', function () { SCROLL.y = body.scrollTop; });
  }

  /* forms: a half-width field that is alone in its row takes the full width */
  function fillRows(box) {
    var fs = all('.hx-field.hx-fl', box); fs.forEach(function (f) { f.classList.remove('sl-full'); });
    var w = box.clientWidth; if (!w) return;
    var rows = {}; fs.concat(all('.hx-field.sl-ppl', box)).forEach(function (f) { var r = f.getBoundingClientRect(); if (r.width) { var k = Math.round(r.top); (rows[k] = rows[k] || []).push(f); } });
    Object.keys(rows).forEach(function (k) { var r = rows[k]; if (r.length === 1 && r[0].matches('.hx-fl') && r[0].getBoundingClientRect().width < w * 0.6) r[0].classList.add('sl-full'); });
  }

  /* ---------- rows that can be added more than once: title with +, each row with a red bin ---------- */
  function float(i) {
    if (i.closest('.hx-flw')) return; var l = i.placeholder.trim() || i.title || ''; if (!l) return;
    var f = el('div', 'hx-field hx-fl'), w = el('div', 'hx-flw'); i.parentNode.insertBefore(f, i); f.appendChild(w); w.appendChild(i); i.placeholder = ' '; w.appendChild(el('label', '', esc(l)));
  }
  function repeat(box, add, name, del) {
    var hd = null, t = box.previousElementSibling, wrap = add && add.parentNode;
    if (add && !add.dataset.sl) {
      add.dataset.sl = '1'; var lab = txt(add).replace(/^\+\s*/, ''); add.className = 'sl-add'; add.innerHTML = S(P.plus); add.setAttribute('aria-label', lab === 'Add' && t ? 'Add ' + txt(t) : lab);
      hd = el('div', 'sl-rp-top'); box.parentNode.insertBefore(hd, box); if (t && t.matches('.hx-sub,label')) hd.appendChild(t); hd.appendChild(add); if (wrap && wrap !== hd && !wrap.children.length) wrap.remove();
      box.classList.add('sl-rp');
    }
    all(':scope > .hx-li', box).forEach(function (r) {
      if (r.dataset.sl) return; r.dataset.sl = '1'; var b = r.querySelector('[data-act="' + del + '"]'); if (!b) return;
      b.className = 'sl-bin'; b.innerHTML = S(P.trash); b.setAttribute('aria-label', 'Delete'); b.type = 'button';
      if (!name) { r.classList.add('sl-rp-one'); return; }
      r.className = 'sl-rp-r'; var h = el('div', 'sl-rp-h', '<span class="sl-rp-t">' + name + '</span>'), g = el('div', 'sl-rp-g'); h.appendChild(b);
      all('input,select', r).forEach(function (i) { g.appendChild(i); }); r.textContent = ''; r.appendChild(h); r.appendChild(g); all('input', g).forEach(float);
    });
  }
  /* ---------- people: chips in the field, + opens a list with search, position chips and tick circles ---------- */
  var PK = null;
  function closePk() { if (PK) { PK.remove(); PK = null; } }
  window.SLPeople = {
    field: function (label, list, add, drop) { return '<div class="sl-pf"><div><span>' + esc(label) + '</span><div>' + (list.length ? list.map(function (p) { return '<em>' + esc(p.name) + (p.locked ? '' : '<button type="button" data-act="' + drop + '" data-id="' + esc(p.id) + '" aria-label="Remove ' + esc(p.name) + '">' + S('M7 7l10 10M17 7 7 17', 12) + '</button>') + '</em>'; }).join('') : '') + '</div></div><button type="button" class="sl-add" data-act="' + add + '" aria-label="Add ' + esc(label.replace(/\*$/, '')) + '">' + S(P.plus, 18) + '</button></div>'; },
    open: function (o) {
      closePk(); var on = o.picked.slice(), q = '', tag = '', co = o.co || '', cos = o.people.map(function (p) { return p.co; }).filter(function (t, i, a) { return t && a.indexOf(t) === i; }).sort(), first = o.picked.slice(); PK = el('div', 'hx hx-modal-wrap sl-pk'); if (cos.indexOf(co) < 0) co = ''; function tagsOf() { return o.people.filter(function (p) { return !co || p.co === co; }).map(function (p) { return p.tag; }).filter(function (t, i, a) { return t && a.indexOf(t) === i; }).sort(); }
      PK.innerHTML = '<div class="hx-modal" role="dialog" aria-label="' + esc(o.title) + '"><div class="hx-mh"><h3>' + esc(o.title) + '</h3></div><label class="sl-pk-q">' + S(P.search, 20) + '<input type="text" placeholder="' + esc(o.ph || 'Search') + '"></label>' + '<div class="sl-pk-t"></div><div class="sl-pk-h"></div><div class="sl-pk-l"></div><div class="hx-mf"><button type="button" class="hx-btn" data-k="no">Cancel</button><button type="button" class="hx-btn pri" data-k="ok">Add</button></div></div>';
      function f(c) { return PK.querySelector(c); }
      /* every type or position gets its own chip color */
      var every = o.people.map(function (p) { return p.tag; }).filter(function (t, i, a) { return t && a.indexOf(t) === i; }).sort();
      function shown() { return o.people.filter(function (p) { return (!co || p.co === co) && (!tag || p.tag === tag) && (!q || (p.name + ' ' + p.sub).toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return (first.indexOf(b.id) >= 0) - (first.indexOf(a.id) >= 0); }); }
      function draw() {
        var l = shown(), free = l.filter(function (p) { return !p.locked; }), n = free.filter(function (p) { return on.indexOf(p.id) >= 0; }).length;
        var tags = tagsOf(); if (tags.indexOf(tag) < 0) tag = ''; f('.sl-pk-t').innerHTML = ['All'].concat(tags).map(function (t, i) { return '<button type="button" data-t="' + esc(i ? t : '') + '" class="' + ((i ? t : '') === tag ? 'on' : '') + '">' + esc(t) + '</button>'; }).join('');
        f('.sl-pk-h').innerHTML = (o.single ? '<b class="sl-pk-u">' + esc(o.unit) + '</b>' : '<button type="button" data-k="all" aria-label="Select all"><i class="' + (n && n === free.length ? 'on' : n ? 'some' : '') + '"></i>' + esc(o.unit) + '</button>') + '<span>' + (o.single ? l.length + ' found' : on.length + '/' + l.length) + '</span>';
        var y = f('.sl-pk-l').scrollTop; f('.sl-pk-l').innerHTML = l.length ? l.map(function (p) { var c = on.indexOf(p.id) >= 0 || p.locked; return '<button type="button" role="checkbox" aria-checked="' + !!c + '" data-p="' + esc(p.id) + '"' + (p.locked ? ' disabled' : '') + '><i class="' + (c ? 'on' : '') + '"></i><b>' + esc(p.name.split(/\s+/).map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase()) + '</b><span><strong>' + esc(p.name) + '</strong><small>' + esc(p.locked ? p.note : p.sub) + '</small></span>' + (p.tag ? '<u class="pc' + every.indexOf(p.tag) % 10 + '">' + esc(p.tag) + '</u>' : '') + '</button>'; }).join('') : '<p class="cpx-none">' + esc(o.none || 'Nobody matches.') + '</p>'; f('.sl-pk-l').scrollTop = y;
        f('[data-k=ok]').disabled = !on.length;
      }
      f('input').oninput = function (e) { e.stopPropagation(); q = e.target.value.trim().toLowerCase(); draw(); };
      PK.addEventListener('click', function (e) {
        e.stopPropagation(); if (e.target === PK) return closePk(); var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
        if (d.k === 'no') return closePk(); if (d.k === 'ok') { closePk(); return o.done(on); }
        if (d.k === 'all') { var fr = shown().filter(function (p) { return !p.locked; }), every = fr.every(function (p) { return on.indexOf(p.id) >= 0; }); fr.forEach(function (p) { var i = on.indexOf(p.id); if (every && i >= 0) on.splice(i, 1); if (!every && i < 0) on.push(p.id); }); }
        if (d.t != null) tag = d.t; if (d.p && o.single) on = [d.p]; else if (d.p) { var i = on.indexOf(d.p); if (i >= 0) on.splice(i, 1); else on.push(d.p); } draw();
      });
      PK.addEventListener('change', function (e) { if (e.target.dataset.pk) { e.stopPropagation(); co = e.target.value; draw(); } }); PK.addEventListener('mousedown', function (e) { e.stopPropagation(); if (!e.target.closest('.hx-tdd')) document.dispatchEvent(new Event('scroll')); }); document.body.appendChild(PK); if (window.__HXK) window.__HXK.enhance(PK); draw(); f('input').focus();
    }
  };
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && PK) { e.stopImmediatePropagation(); closePk(); } }, true);
  /* interview panel uses the same people field */
  function dressPanel(f) {
    if (f.dataset.pp) return; var ins = all('input[data-panel]', f); if (!ins.length) return; f.dataset.pp = '1'; var err = f.querySelector('.hx-err'), lb = f.querySelector(':scope > label') || f.querySelector('.hx-flw > label'), name = txt(lb).replace(/\s*\*$/, '*'), box = el('div'); ins[0].closest('.hx-list').classList.add('sl-hide'); if (lb) lb.remove(); all(':scope > .hx-help', f).forEach(function (h) { h.remove(); }); f.insertBefore(box, f.firstChild); f.classList.add('sl-ppl');
    function per(v) { var m = v.match(/^(.*?)\s*\((.*)\)$/); return { id: v, name: m ? m[1] : v, sub: m ? m[2] : '', tag: m ? m[2] : '' }; }
    function draw() { box.innerHTML = window.SLPeople.field(name, ins.filter(function (i) { return i.checked; }).map(function (i) { return per(i.value); }), 'x', 'x'); }
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.id) { ins.forEach(function (i) { if (i.value === b.dataset.id) i.checked = false; }); return draw(); } window.SLPeople.open({ title: 'Add interviewers', ph: 'Search interviewers', unit: 'Interviewers', picked: ins.filter(function (i) { return i.checked; }).map(function (i) { return i.value; }), people: ins.map(function (i) { return per(i.value); }), done: function (l) { ins.forEach(function (i) { i.checked = l.indexOf(i.value) >= 0; }); if (err) err.textContent = ''; draw(); } }); });
    draw();
  }
  /* confirmation popup: warning icon, title and text in the centre */
  function dressConfirm(w) { if (w.dataset.cf) return; w.dataset.cf = '1'; var m = w.querySelector('.hx-modal'); if (!m || w.classList.contains('sl-pk')) return; var k = [].slice.call(m.children); if (k.length === 3 && k[1].matches('p.hx-help')) { w.classList.add('sl-cf'); m.insertAdjacentHTML('afterbegin', '<span class="sl-cf-i"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500 22 20.500H2L12 3.500Z" fill="#fbbf24" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.500M12 17.300v.01" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></span>'); } }

  function dressRepeats() {
    all('#hx-legs').forEach(function (b) { repeat(b, near(b, 'legAdd'), 'Flight', 'rowDel'); });
    all('#hx-fam').forEach(function (b) { repeat(b, near(b, 'famAdd'), 'Family member', 'rowDel'); });
    all('.hx-list[data-list]').forEach(function (b) { repeat(b, near(b, 'liAdd'), '', 'liDel'); });
  }
  function near(b, act) { var n = b.previousElementSibling; if (n && n.matches('.sl-rp-top')) return null; n = b.nextElementSibling; return (n && (n.matches('[data-act="' + act + '"]') ? n : n.querySelector('[data-act="' + act + '"]'))) || b.parentNode.querySelector('[data-act="' + act + '"]'); }

  /* ---------- a list of tick boxes in a form becomes one dropdown where more than one can be chosen ---------- */
  var MS = null;
  function closeMs() { if (MS) { MS.m.remove(); MS.w.classList.remove('open'); MS = null; } }
  function dressMulti(f) {
    if (f.querySelector('[data-panel]')) return dressPanel(f); if (f.dataset.pp) return;
    var ins = all('input[type=checkbox]', f); if (ins.length < 3 || f.querySelector('input:not([type=checkbox]),select,textarea')) return;
    var lb = f.querySelector(':scope > label'), name = txt(lb).replace(/\s*\*$/, '*'), list = ins[0].closest('.hx-list,.hx-row') || ins[0].closest('label').parentNode, w = el('div', 'hx-flw sl-ms'), b = el('button', 'hx-dd');
    f.classList.add('hx-fl', 'sl-msf'); if (lb) lb.remove(); all(':scope > .hx-help', f).forEach(function (h) { h.remove(); }); list.classList.add('sl-hide');
    b.type = 'button'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-label', name); w.appendChild(b); w.appendChild(el('label', '', esc(name))); f.insertBefore(w, f.firstChild);
    function show() { var on = ins.filter(function (i) { return i.checked; }).map(function (i) { return txt(i.closest('label')); }); b.textContent = on.join(', '); b.title = on.join(', '); w.classList.toggle('has', on.length > 0); }
    b.onclick = function (e) {
      e.preventDefault(); e.stopPropagation(); if (MS && MS.w === w) return closeMs(); closeMs();
      var r = b.getBoundingClientRect(), m = el('div', 'hx-ddm hx sl-msm'), h = Math.min(280, ins.length * 40 + 12), below = innerHeight - r.bottom > h + 12;
      m.setAttribute('role', 'listbox'); m.setAttribute('aria-multiselectable', 'true');
      m.innerHTML = ins.map(function (i, x) { return '<button type="button" role="option" aria-selected="' + i.checked + '" data-x="' + x + '"><i></i><span>' + esc(txt(i.closest('label'))) + '</span></button>'; }).join('');
      m.style.cssText = 'position:fixed;left:' + r.left + 'px;width:' + r.width + 'px;' + (below ? 'top:' + (r.bottom + 6) : 'top:' + Math.max(8, r.top - h - 6)) + 'px;z-index:120';
      m.onmousedown = function (ev) { ev.stopPropagation(); };
      m.onclick = function (ev) { var o = ev.target.closest('[data-x]'); if (!o) return; var i = ins[+o.dataset.x]; i.checked = !i.checked; o.setAttribute('aria-selected', i.checked); show(); i.dispatchEvent(new Event('change', { bubbles: true })); };
      document.body.appendChild(m); w.classList.add('open'); MS = { m: m, w: w };
    };
    show();
  }
  document.addEventListener('mousedown', function (e) { if (MS && !MS.w.contains(e.target)) closeMs(); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && MS) { e.stopImmediatePropagation(); closeMs(); } }, true);
  window.addEventListener('scroll', function (e) { if (MS && !(e.target.closest && e.target.closest('.sl-msm'))) closeMs(); }, true);

  /* ---------- date picker: calendar with Cancel and Done, same on every form ---------- */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], CAL = null;
  function two(n) { return String(n).padStart(2, '0'); }
  function shown(i) { var v = i.value; if (!v) return ''; return v.slice(8, 10) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4) + (i.type === 'datetime-local' ? ', ' + v.slice(11, 16) : ''); }
  function dressDates() {
    all('.hx input[type=date], .hx input[type=datetime-local]').forEach(function (i) {
      if (!i.closest('.hx-flw')) { if (i.title || i.placeholder.trim()) float(i); else { var s = el('span', 'hx-flw'); i.parentNode.insertBefore(s, i); s.appendChild(i); } }
      var w = i.parentNode, b = w.querySelector('.sl-date');
      if (!b) { b = el('button', 'sl-date'); b.type = 'button'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', (txt(w.querySelector('label')) || 'Date')); i.tabIndex = -1; i.insertAdjacentElement('afterend', b); b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); openCal(i, b, w); }; var l = w.querySelector('label'); if (l) i.insertAdjacentElement('afterend', l); b.disabled = i.disabled || i.readOnly; }
      var t = shown(i); if (b.textContent !== t) b.textContent = t; w.classList.toggle('sl-noval', !i.value);
    });
  }
  document.addEventListener('input', dressDates); document.addEventListener('change', dressDates);
  function closeCal(back) { if (!CAL) return; var c = CAL; CAL = null; c.p.remove(); c.w.classList.remove('sl-cal-on'); if (back) c.b.focus(); }
  function openCal(i, b, w) {
    var same = CAL && CAL.i === i; closeCal(); if (same) return;
    var now = new Date(), tdy = now.getFullYear() + '-' + two(now.getMonth() + 1) + '-' + two(now.getDate()), pick = i.value.slice(0, 10), time = i.value.slice(11, 16) || '09:00', dt = i.type === 'datetime-local';
    var at = pick || (i.min && i.min > tdy ? i.min.slice(0, 10) : tdy), y = +at.slice(0, 4), m = +at.slice(5, 7) - 1, mode = 'day';
    var p = el('div', 'hx sl-cal'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Choose date');
    function off(d) { return (i.min && d < i.min.slice(0, 10)) || (i.max && d > i.max.slice(0, 10)); }
    function draw() {
      var g = '', t;
      if (mode === 'day') {
        t = '<button type="button" data-c="month">' + MON[m] + '</button><button type="button" data-c="year">' + y + '</button>';
        g = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) { return '<span>' + d + '</span>'; }).join('') + '<i></i>'.repeat(new Date(y, m, 1).getDay());
        for (var d = 1, n = new Date(y, m + 1, 0).getDate(); d <= n; d++) { var s = y + '-' + two(m + 1) + '-' + two(d); g += '<button type="button" data-d="' + s + '" class="' + (s === pick ? 'on' : s === tdy ? 'now' : '') + '"' + (off(s) ? ' disabled' : '') + (s === pick ? ' aria-pressed="true"' : '') + '>' + d + '</button>'; }
      } else if (mode === 'month') { t = '<button type="button" data-c="year">' + y + '</button>'; g = MON.map(function (x, k) { return '<button type="button" data-m="' + k + '" class="' + (k === m ? 'on' : '') + '">' + x.slice(0, 3) + '</button>'; }).join(''); }
      else { var a = y - y % 12; t = '<b>' + a + ' – ' + (a + 11) + '</b>'; for (var k = a; k < a + 12; k++) g += '<button type="button" data-y="' + k + '" class="' + (k === y ? 'on' : '') + '">' + k + '</button>'; }
      p.innerHTML = '<div class="sl-cal-h"><button type="button" data-c="prev" aria-label="Previous">' + S('m15 6-6 6 6 6', 20) + '</button><div>' + t + '</div><button type="button" data-c="next" aria-label="Next">' + S('m9 6 6 6-6 6', 20) + '</button></div><div class="sl-cal-g ' + mode + '">' + g + '</div>' + (dt && mode === 'day' ? '<label class="sl-cal-t">Time<input type="time" value="' + time + '"></label>' : '') + '<div class="sl-cal-f"><button type="button" class="hx-btn" data-c="cancel">Cancel</button><button type="button" class="hx-btn pri" data-c="done"' + (pick ? '' : ' disabled') + '>Done</button></div>';
      var ti = p.querySelector('input[type=time]'); if (ti) ti.oninput = function (e) { e.stopPropagation(); time = ti.value || time; };
    }
    function step(n) { if (mode === 'day') { m += n; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } } else y += mode === 'month' ? n : n * 12; }
    draw(); document.body.appendChild(p); w.classList.add('sl-cal-on');
    var r = w.getBoundingClientRect(), hh = dt ? 420 : 372, top = r.top - hh - 8 >= 8 && r.bottom + hh + 8 > innerHeight ? r.top - hh - 8 : Math.max(8, Math.min(r.bottom + 8, innerHeight - hh - 8));
    p.style.cssText = 'left:' + Math.max(8, Math.min(r.left, innerWidth - 342)) + 'px;top:' + top + 'px';
    p.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    p.addEventListener('click', function (e) {
      var x = e.target.closest('button'); if (!x) return; e.stopPropagation(); var c = x.dataset.c, ds = x.dataset;
      if (ds.d) pick = ds.d; else if (ds.m) { m = +ds.m; mode = 'day'; } else if (ds.y) { y = +ds.y; mode = 'month'; }
      else if (c === 'month' || c === 'year') mode = c; else if (c === 'prev') step(-1); else if (c === 'next') step(1);
      else if (c === 'cancel') return closeCal(true);
      else if (c === 'done') { i.value = pick + (dt ? 'T' + time : ''); closeCal(true); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); return; }
      draw(); var f = ds.d ? p.querySelector('[data-d="' + ds.d + '"]') : c ? p.querySelector('[data-c="' + c + '"]') : p.querySelector('.on,.now'); if (f) f.focus();
    });
    CAL = { i: i, b: b, w: w, p: p }; var f = p.querySelector('.on,.now') || p.querySelector('[data-d]:not(:disabled)'); if (f) f.focus();
  }
  document.addEventListener('mousedown', function () { closeCal(); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && CAL) { e.stopImmediatePropagation(); closeCal(true); } }, true);
  /* a long dropdown can be scrolled without closing; scrolling the form closes the calendar */
  window.addEventListener('scroll', function (e) { var t = e.target; if (t.closest && t.closest('.hx-ddm')) e.stopImmediatePropagation(); else if (CAL && !(t.closest && t.closest('.sl-cal'))) closeCal(); }, true);

  /* leaving the details page: Escape or a route change */
  window.addEventListener('hashchange', function () { closePop(); if (Date.now() - HOP < 600) return; closeDetail(); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (POP) return closePop(); if (CUR && !document.querySelector('.hx-modal-wrap,.hx-menu,.hx-ddm')) closeDetail(); });
  window.addEventListener('resize', function () { closePop(); place(); if (CUR) all('.hx-drawer-b', CUR).forEach(fillPage); });

  function oneWord() {
    all('.hx-overlay:not(.sl-page) .hx-drawer-f .hx-btn.pri, .hx-modal-wrap:not(.sl-cf) .hx-mf .hx-btn.pri').forEach(function (b) {
      var t = txt(b), box = b.closest('.hx-drawer,.hx-modal'); if (b.dataset.w === t || !box.querySelector('[name]')) return;
      var edit = /^edit\b/i.test(txt(box.querySelector('.hx-dtitle,.hx-mh h3'))), w = /^save changes$/i.test(t) ? 'Save' : /^(create|add|save) \S/i.test(t) ? (edit ? 'Save' : /^save/i.test(t) && !/^save (candidate|vacancy|asset|audit)/i.test(t) ? 'Save' : 'Create') : /^(submit|schedule|issue|allocate|approve|reschedule|return|vacate|extend|record|send) \S/i.test(t) ? t.split(' ')[0] : /^mark completed$/i.test(t) ? 'Complete' : t;
      if (w !== t) b.textContent = w; b.dataset.w = w;
    });
  }
  function run() {
    if (!document.querySelector('.hx')) { document.body.classList.remove('sl-detail'); return; }
    keepFocus(function () {
      all('.hx-side').forEach(dressSide);
      all('.hx-sec').forEach(dressSection);
      all('.cpx-hd .hx-toolbar').forEach(dressBoard);
      all('.hx-overlay').forEach(dressDetail);
      all('.hx-table').forEach(dressTable);
      all('.hx-menu').forEach(dressMenu);
      all('.hx-overlay .hx-field:not(.hx-fl), .hx-modal .hx-field:not(.hx-fl)').forEach(dressMulti); if (MS && !document.contains(MS.w)) closeMs();
      all('.hx-overlay .hx-field.hx-fl').forEach(function (f) { if (f.querySelector('[data-panel]')) dressPanel(f); });
      all('.hx-modal-wrap').forEach(dressConfirm);
      dressRepeats(); dressDates(); oneWord();
      if (CAL && !document.contains(CAL.i)) closeCal();
      all('.hx-overlay:not(.sl-page):not(.hx-cp) .hx-drawer:not(.wide) .hx-drawer-b, .hx-modal').forEach(fillRows);
    });
    if (CUR && !document.contains(CUR)) CUR = null;
    document.body.classList.toggle('sl-detail', !!CUR);
  }
  if (window.__HXK) window.__HXK.ACTIONS.slRow = function (b, e) { e.stopPropagation(); var r = b.closest('tr'), go = r.dataset.v === 'employees'; window.__HXK.menu(b, [{ label: go ? 'Open employees' : 'View', fn: function () { r.cells[0].click(); } }]); };
  var PRESS = null;
  function look(b) { return b && b.dataset.act + '|' + (b.dataset.v || '') + '|' + (b.dataset.id || '') + '|' + (b.dataset.tab || ''); }
  document.addEventListener('mousedown', function (e) { var b = e.button === 0 && e.target.closest && e.target.closest('.hx-host [data-act]'); PRESS = b ? { b: b, k: look(b) } : null; }, true);
  document.addEventListener('mouseup', function (e) { var p = PRESS; PRESS = null; if (!p || document.contains(p.b)) return; var u = document.elementFromPoint(e.clientX, e.clientY), b = u && u.closest('.hx-host [data-act]'); if (b && look(b) === p.k) setTimeout(function () { if (document.contains(b)) b.click(); }, 0); }, true);
  function safe() { try { run(); } catch (e) { console.error('[UI layer]', e); document.body.classList.remove('sl-detail'); } finally { mo.takeRecords(); } }
  var mo = new MutationObserver(safe);
  mo.observe(document.body, { childList: true, subtree: true });
  safe();
})();

/* Client feedback: names shown in the compiled app, and the leave types offered for new leave.
   Only visible words change: routes, data and the sidebar order stay as they are. */
(function () {
  'use strict';
  var LOAN = /^(loans?\s*(and|&)\s*benefits?)$/i, TICKET = /^tickets?$/i, NAVSEL = 'nav, aside, header, h1, h2, h3, [role="navigation"], [role="menuitem"], [role="tab"], [class*="side"], [class*="Side"], [class*="nav"], [class*="Nav"], [class*="dock"], [class*="Dock"], [class*="bread"], [class*="Bread"], [class*="title"], [class*="Title"], [class*="head"], [class*="Head"]';
  var LEAVE_OK = ['local leave', 'annual leave'];
  function skip(el) { return !el || el.closest('script, style, textarea, input, select, option, table, form, [contenteditable], .hx-modal, .hx-drawer-b'); }
  function nameFor(t, el) {
    var s = t.trim(); if (!s) return null;
    if (LOAN.test(s)) return 'Loan & Advance';
    if (TICKET.test(s) && el.closest(NAVSEL) && !el.closest('.hx-sec-b, .hx-kc, .hx-kcard')) return 'Ticket Reservation';
    return null;
  }
  function relabel(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, todo = [];
    while ((n = w.nextNode())) { var el = n.parentElement; if (skip(el)) continue; var to = nameFor(n.nodeValue, el); if (to) todo.push([n, to]); }
    todo.forEach(function (x) { x[0].nodeValue = x[0].nodeValue.replace(x[0].nodeValue.trim(), x[1]); });
    [].forEach.call(root.querySelectorAll ? root.querySelectorAll('[title], [aria-label]') : [], function (el) {
      ['title', 'aria-label'].forEach(function (a) { var v = el.getAttribute(a); if (!v) return; var s = v.trim(); if (LOAN.test(s)) el.setAttribute(a, 'Loan & Advance'); else if (TICKET.test(s) && el.closest(NAVSEL)) el.setAttribute(a, 'Ticket Reservation'); });
    });
    var t = document.title; if (/loans?\s*(and|&)\s*benefits?/i.test(t)) document.title = t.replace(/loans?\s*(and|&)\s*benefits?/ig, 'Loan & Advance');
  }
  /* leave type: only Local Leave and Annual Leave can be picked; an older record keeps the type it already has */
  function isLeaveLabel(s) { return /leave\s*type/i.test(String(s || '')); }
  function labelOf(el) {
    if (!el) return ''; var id = el.id, l = id && document.querySelector('label[for="' + id + '"]'); if (l) return l.textContent;
    var lb = el.getAttribute && (el.getAttribute('aria-label') || ''); if (lb) return lb;
    var by = el.getAttribute && el.getAttribute('aria-labelledby'); if (by) return by.split(/\s+/).map(function (x) { var e = document.getElementById(x); return e ? e.textContent : ''; }).join(' ');
    var f = el.closest && el.closest('label, .MuiFormControl-root, [class*="field"], [class*="Field"], [class*="form-group"], [class*="FormGroup"], [class*="control"]'); return f ? (f.querySelector('label, legend, [class*="label"], [class*="Label"]') || f).textContent : '';
  }
  function ok(txt) { return LEAVE_OK.indexOf(String(txt || '').trim().toLowerCase()) >= 0; }
  function leaveSelects(root) {
    [].forEach.call(root.querySelectorAll ? root.querySelectorAll('select') : [], function (s) {
      if (s.closest('.hx') || !isLeaveLabel(labelOf(s))) return;
      [].forEach.call(s.options, function (o) { if (!o.value || ok(o.textContent)) return; var keep = o.selected; o.hidden = !keep; o.disabled = !keep; });
      s.dataset.leaveSeen = '1';
    });
  }
  /* custom dropdowns: the list that opens after a click on a Leave type field */
  var LAST = '';
  document.addEventListener('mousedown', function (e) { var t = e.target; LAST = t && !t.closest('[role="listbox"], [role="option"]') ? labelOf(t.closest('[role="combobox"], [aria-haspopup], button, input, div') || t) : LAST; }, true);
  document.addEventListener('focusin', function (e) { var t = e.target; if (t && t.matches && t.matches('[role="combobox"], input, button')) LAST = labelOf(t); }, true);
  function leaveLists() {
    if (!isLeaveLabel(LAST)) return;
    [].forEach.call(document.querySelectorAll('[role="listbox"]'), function (lb) {
      if (lb.closest('.hx')) return; var opts = lb.querySelectorAll('[role="option"]'); if (!opts.length || ![].some.call(opts, function (o) { return ok(o.textContent); })) return;
      [].forEach.call(opts, function (o) { var sel = o.getAttribute('aria-selected') === 'true'; o.style.display = ok(o.textContent) || sel ? '' : 'none'; });
    });
  }
  var busy = false;
  function pass(nodes) {
    if (busy) return; busy = true;
    try { (nodes || [document.body]).forEach(function (r) { if (r.nodeType === 1) { relabel(r); leaveSelects(r); } else if (r.nodeType === 3 && r.parentElement && !skip(r.parentElement)) { var to = nameFor(r.nodeValue, r.parentElement); if (to) r.nodeValue = r.nodeValue.replace(r.nodeValue.trim(), to); } }); leaveLists(); }
    catch (e) { console.error('[Names]', e); } finally { busy = false; }
  }
  new MutationObserver(function (l) { var n = []; l.forEach(function (x) { if (x.type === 'characterData') n.push(x.target); else [].forEach.call(x.addedNodes, function (a) { n.push(a); }); }); if (n.length) pass(n); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  pass();
})();
