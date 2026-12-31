/* Export on every list: the same icon at the end of the list's search row. It opens a preview with the ticked rows, or with the
   whole list when nothing is ticked; rows can be left out there before the CSV file is made.
   Lists of the app (grids that load more while scrolling) are loaded to the end first. */
(function () {
  'use strict';
  var K = window.__HXK, X = window.HXSELX; if (!K || !X) { console.error('[Export] core not loaded'); return; } var esc = K.esc;
  var IC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M7.500 8.500 12 4l4.500 4.500M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>';
  var DN = IC.replace(/ d="[^"]*"/, ' d="M12 4v11M7.500 11.500 12 16l4.500-4.500M5 19.500h14"');
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; } function vis(x) { return x.getClientRects().length > 0; } function wait(n) { return new Promise(function (r) { setTimeout(r, n); }); }
  function pl(n, w) { return n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's'); }
  function slug(s) { return String(s || 'list').trim().replace(/[^\w]+/g, '-').replace(/^-|-$/g, ''); }

  /* ---------- the preview ---------- */
  /* o: the same preview before Pay and Approve payroll: { title, ok, info(rows), down(rows), go(rows) }, rows as numbers */
  function open(rows, name, o) {
    o = o || {};
    var H = rows[0] || [], B = rows.slice(1); if (!B.length) return K.toast('There is nothing to export in this list', true);
    var on = B.map(function () { return true; }), q = '', max = 100, back = document.activeElement, w = document.createElement('div'); w.className = 'xp';
    w.innerHTML = '<div class="xp-m" role="dialog" aria-modal="true" aria-label="' + esc(o.title || 'Export Preview') + '"><p class="xp-t">' + esc(o.title || 'Export Preview') + '</p><div class="xp-h"><label class="py-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg><input placeholder="Search" aria-label="Search rows"></label><span aria-live="polite"' + (o.down ? ' class="xp-sr"' : '') + '></span>' + (o.down ? '<button type="button" class="xp-b" data-dl aria-label="Download list" title="Download list">' + DN + '</button>' : '') + '</div><div class="xp-w"><table class="pq-t"><thead><tr><th class="ck"><input type="checkbox" data-all aria-label="Select all rows"></th>' + H.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table><div class="xp-e"></div></div><div class="xp-f"><button type="button" class="hx-btn" data-no>Cancel</button><button type="button" class="hx-btn pri" data-go></button></div></div>';
    document.body.appendChild(w); var T = w.querySelector('tbody'), ALL = w.querySelector('[data-all]'), GO = w.querySelector('[data-go]'), N = w.querySelector('.xp-h span'), E = w.querySelector('.xp-e'), I = w.querySelector('.xp-h input'), low = B.map(function (r) { return r.join(' ').toLowerCase(); });
    function hits() { var s = q.toLowerCase().trim(), l = []; B.forEach(function (r, i) { if (!s || low[i].indexOf(s) >= 0) l.push(i); }); return l; }
    var DL = w.querySelector('[data-dl]'); function ticked() { return on.map(function (v, i) { return v ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function count() { var n = on.filter(Boolean).length, l = hits(), k = l.filter(function (i) { return on[i]; }).length; N.textContent = n.toLocaleString('en-US') + ' of ' + pl(B.length, 'row') + ' selected' + (o.info ? ' · ' + o.info(ticked()) : ''); GO.disabled = !n; if (DL) DL.disabled = !n; GO.textContent = (o.ok || 'Export') + ' (' + n + ')'; ALL.checked = l.length > 0 && k === l.length; ALL.indeterminate = k > 0 && k < l.length; }
    function draw() { var l = hits(); T.innerHTML = l.slice(0, max).map(function (i) { return '<tr' + (on[i] ? ' class="on"' : '') + '><td class="ck"><input type="checkbox" data-i="' + i + '" aria-label="Select row ' + (i + 1) + '"' + (on[i] ? ' checked' : '') + '></td>' + H.map(function (h, c) { var v = B[i][c]; return '<td>' + esc(v == null || v === '' ? '-' : v) + '</td>'; }).join('') + '</tr>'; }).join(''); E.innerHTML = !l.length ? '<p>No row matches.</p>' : l.length > max ? '<button type="button" class="hx-btn" data-more>Show more (' + (l.length - max) + ' left)</button>' : ''; count(); }
    function close() { document.removeEventListener('keydown', key, true); w.remove(); if (back && document.contains(back)) back.focus(); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'Tab') { var f = qa(w, 'button,input').filter(function (x) { return !x.disabled && vis(x); }), a = document.activeElement; if (!w.contains(a) || (e.shiftKey ? a === f[0] : a === f[f.length - 1])) { e.preventDefault(); (e.shiftKey && w.contains(a) ? f[f.length - 1] : f[0]).focus(); } } }
    document.addEventListener('keydown', key, true); ['mousedown', 'pointerdown', 'focusin', 'input', 'change'].forEach(function (n) { w.addEventListener(n, function (e) { e.stopPropagation(); }); });
    I.addEventListener('input', function () { q = I.value; max = 100; draw(); });
    w.addEventListener('change', function (e) { var t = e.target; if (t === ALL) { hits().forEach(function (i) { on[i] = t.checked; }); draw(); } else if (t.dataset.i) { on[+t.dataset.i] = t.checked; t.closest('tr').classList.toggle('on', t.checked); count(); } });
    w.addEventListener('click', function (e) { e.stopPropagation(); var t = e.target; if (t === w || t.closest('[data-no]')) close(); else if (t.closest('[data-more]')) { max += 200; draw(); } else if (t.closest('[data-dl]')) o.down(ticked()); else if (t.closest('[data-go]')) { if (o.go) { var tk = ticked(); if (tk.length) { close(); o.go(tk); } return; } var l = B.filter(function (r, i) { return on[i]; }); if (!l.length) return; X.csv([H].concat(l), slug(name)); K.audit && K.audit('Exported ' + name + ': ' + pl(l.length, 'row')); close(); } });
    draw(); I.focus();
  }

  /* ---------- rows of a table drawn by the added pages ---------- */
  var SKIP = /^(actions?|view|slip|)$/i;
  function cell(c) { var d = c.cloneNode(true); qa(d, 'svg,button,input,.av,i').forEach(function (x) { x.remove(); }); qa(d, 'small,div,p,em,br').forEach(function (x) { x.parentNode.insertBefore(document.createTextNode(' '), x); }); return d.textContent.replace(/\s+/g, ' ').trim(); }
  function fromTable(t) {
    var hs = qa(t, 'thead th'), use = hs.map(function (h, i) { return i; }).filter(function (i) { return !hs[i].matches('.ck') && !hs[i].querySelector('input') && !SKIP.test(cell(hs[i])); }), trs = qa(t, 'tbody tr').filter(function (r) { return r.cells.length > 1; }), pick = trs.filter(function (r) { var b = r.querySelector('td input[type="checkbox"]'); return b && b.checked; });
    return [use.map(function (i) { return cell(hs[i]); })].concat((pick.length ? pick : trs).map(function (r) { return use.map(function (i) { var c = r.cells[i]; return c ? cell(c) : ''; }); }));
  }
  function title(b) { var s = b.closest('.hx-sec,section') || document, h = s.querySelector('.hx-sec-t'), k = document.querySelector('.hx-host .hx-kicker'); return (h && h.textContent.trim()) || (k && k.textContent.trim()) || 'list'; }
  function own(b) {
    if (/^#\/payroll-dashboard\/employees/.test(location.hash)) return K.ACTIONS.pqOut();
    if (/^#\/increments(\/list)?\/?$/.test(location.hash) && window.HXPAY && HXPAY.all) { var s = HXPAY.sel && HXPAY.sel(); return open(s ? s.rows() : HXPAY.all(), 'Salaries'); }
    var sec = b.closest('.hx-sec'), t = qa(sec, 'table.hx-table,table.py-t').find(vis); if (!t) return K.toast('There is nothing to export in this list', true); open(fromTable(t), title(b));
  }

  /* ---------- rows of the app's own lists ---------- */
  function port(s) { var c = s.head; while (c.parentElement && !(/auto|scroll/.test(getComputedStyle(c).overflowY) && c.scrollHeight > c.clientHeight + 2)) c = c.parentElement; return c === document.documentElement ? null : c; }
  /* a list of the app without tick boxes, such as Suspensions: read cell by cell */
  function plain() { var r = qa(document, 'main .grid-cols-subgrid').filter(function (x) { return vis(x) && !x.closest('.hx') && x.children.length > 2; }); return r.length > 1 && !r.some(function (x) { return x.querySelector('input'); }) ? { head: r[0], list: r } : null; }
  function plainRows(s) { var H = [].map.call(s.head.children, function (c) { return c.textContent.trim(); }), use = H.map(function (h, i) { return i; }).filter(function (i) { return !SKIP.test(H[i]); }); return [use.map(function (i) { return H[i]; })].concat(s.list.slice(1).map(function (r) { return use.map(function (i) { var c = r.children[i], t = c ? c.textContent.replace(/\s+/g, ' ').trim() : ''; return /^View /.test(t) ? '' : t; }); })); }
  function native(b) {
    /* some rows ticked: those; none or all ticked: the whole list */
    if (b.dataset.busy) return; var s = X.read(), g = !s && plain(); if (g) return open(plainRows(g), nameOf()); if (!s || !s.rows.length) return K.toast('There is nothing to export in this list', true); var nm = nameOf(); if (s.n && s.n < s.rows.length) return open(X.text(s), nm);
    b.dataset.busy = '1'; b.classList.add('busy'); var c = port(s), n = s.rows.length, same = 0, at = Date.now(), y0 = c ? c.scrollTop : 0, h0 = location.hash.split('?')[0];
    (function more() {
      if (location.hash.split('?')[0] !== h0) return Promise.resolve(null); if (!c || same > 3 || Date.now() - at > 40000) return Promise.resolve(X.read()); c.scrollTop = c.scrollHeight; c.dispatchEvent(new Event('scroll', { bubbles: true }));
      return wait(170).then(function () { var x = X.read(), k = x ? x.rows.length : 0; if (k > n) { n = k; same = 0; } else same++; return more(); });
    })().then(function (x) { if (!x) return; x.on = x.rows.map(function (r, i) { return { box: r, i: i, id: '' }; }); x.n = x.on.length; open(X.text(x), nm); if (c) c.scrollTop = y0; }).catch(function (e) { console.error('[Export]', e); K.toast('The list could not be read. Try again.', true); }).then(function () { delete b.dataset.busy; b.classList.remove('busy'); });
  }
  function nameOf() { var a = qa(document, 'main [data-navigation-menu-item-row][data-selected="true"]').filter(vis).map(function (x) { return x.textContent.trim(); }).pop() || 'List', r = location.hash.split('/')[1].split('?')[0]; return ({ medical: 'Medical', 'loan-benefit': 'Loans', payroll: 'Payroll' }[r] ? { medical: 'Medical ', 'loan-benefit': 'Loans ', payroll: '' }[r] : '') + a; }

  /* ---------- the button ---------- */
  function mk(kind) { var b = document.createElement('button'); b.type = 'button'; b.className = 'xp-b'; b.setAttribute('data-xp', kind); b.setAttribute('aria-label', 'Export'); b.title = 'Export'; b.innerHTML = IC; b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); (kind === 'own' ? own : native)(b); }); return b; }
  function scan() {
    /* added pages: the row with the search field, else the heading of the section */
    qa(document, '.hx-host table.hx-table,.hx-host table.py-t,.hx-host table.pq-t,.as-epp table.hx-table,.hl-host table.hx-table').forEach(function (t) {
      if (!vis(t) || t.closest('.hx-overlay,.hx-modal-wrap,.rd,.pdx,.xp')) return; var s = t.closest('.hx-sec'); if (!s || qa(s, '[data-xp]').some(vis)) return; qa(s, '[data-xp]').forEach(function (x) { x.remove(); });
      var i = qa(s, 'input').find(function (x) { return vis(x) && /search/i.test(x.placeholder || ''); }), row = i && i.parentElement; while (row && row !== s && !(getComputedStyle(row).display === 'flex' && row.children.length > 1 && !row.matches('label'))) row = row.parentElement;
      if (row && row !== s) { row.appendChild(mk('own')); return; } var tb = qa(s, '.hx-toolbar').find(vis); if (tb) { tb.appendChild(mk('own')); return; } var h = s.querySelector('.pf-seg'), a = s.querySelector('.hx-sec-h .pf-acts') || s.querySelector('.hx-sec-h'); if (h) { var r = document.createElement('div'); r.className = 'xp-r'; h.parentNode.insertBefore(r, h); r.appendChild(h); r.appendChild(mk('own')); } else if (a) a.appendChild(mk('own'));
    });
    /* the app's own lists: in the place of its export icon, else after the search field */
    var s = X.read(), old = qa(document, '[data-xp="app"]'); if (!s) s = plain(); if (!s || document.querySelector('.as-epp') || !s.head.closest('main')) { old.forEach(function (x) { x.remove(); }); qa(document, '[data-xp-off]').forEach(function (x) { x.removeAttribute('data-xp-off'); }); return; }
    var nat = qa(document, 'main button').find(function (x) { return !x.closest('.hx') && !x.hasAttribute('data-xp') && /^(download|export)\b/i.test(x.getAttribute('aria-label') || '') && (vis(x) || x.hasAttribute('data-xp-off')); }), at = null, bef = null;
    if (nat) { nat.setAttribute('data-xp-off', ''); bef = nat; while (bef.parentElement && bef.parentElement.children.length === 1) bef = bef.parentElement; at = bef.parentElement; }
    else { var f = qa(document, 'main input').filter(function (x) { return vis(x) && !x.closest('.hx') && /search/i.test(x.placeholder || '') && x.getBoundingClientRect().left > 320; }).pop(); if (f) { at = f; while (at && !(getComputedStyle(at).display.indexOf('flex') >= 0 && at.children.length > 1 && at.getBoundingClientRect().width > 220 && !/rounded|relative/.test(at.className))) at = at.parentElement; if (at && !at.closest('main')) at = null; if (at) { bef = f; while (bef.parentElement !== at) bef = bef.parentElement; bef = bef.nextElementSibling; if (bef && bef.hasAttribute('data-xp')) bef = bef.nextElementSibling; } } }
    if (!at) { f = qa(document, 'main button').find(function (x) { return vis(x) && /^(filter|import)\b/i.test(x.getAttribute('aria-label') || '') && x.getBoundingClientRect().left > 320; }); if (f) { at = f; while (at.parentElement && at.parentElement.children.length === 1) at = at.parentElement; at = at.parentElement; if (at.tagName === 'BUTTON' || !/flex/.test(getComputedStyle(at).display)) at = null; } }
    /* no search or filter: at the right end of the list's heading */
    if (!at) { var y = s.head.getBoundingClientRect().top; f = qa(document, 'main section p').filter(function (x) { return vis(x) && !x.closest('.hx') && /text-heading-(md|lg)/.test(x.className) && x.getBoundingClientRect().bottom <= y + 4 && x.getBoundingClientRect().left > 320; }).pop(); if (f) { at = f.parentElement; if (at.children.length === 1 || old.some(function (o) { return o.parentElement === at; })) at.classList.add('xp-h2'); } }
    if (!at) return; if (old.length === 1 && old[0].parentElement === at) return; old.forEach(function (x) { x.remove(); }); at.insertBefore(mk('app'), bef);
  }
  var T = 0; function soon() { if (!T) T = setTimeout(function () { T = 0; try { scan(); } catch (e) { console.error('[Export]', e); } }, 90); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); window.addEventListener('hashchange', soon); soon();
  window.HXEXP = { open: open, list: function () { native(document.querySelector('[data-xp="app"]') || document.createElement('i')); } };
})();
