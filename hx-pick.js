/* Contact icon on every phone field, in every form: it opens a list of the Contact Book, and the chosen contact's number
   goes into the field. The Contact Book's own add / edit form has none, since numbers are entered there. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) return; var esc = K.esc;
  var IC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="15" height="18" rx="2.500"/><path d="M3 7.500h4M3 12h4M3 16.500h4"/><circle cx="12.800" cy="9.500" r="2.200"/><path d="M9.300 16c.5-2 1.900-3 3.500-3s3 1 3.500 3"/></svg>';
  var X0 = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var NAME = /^(phone|emPhone|pickPh|pphone|localNo)$/;
  function labelOf(i) { var l = i.closest('.hx-field'); if (l) { l = l.querySelector('label,.hx-label'); return l ? l.textContent : ''; } var b = i.id && document.querySelector('label[for="' + CSS.escape(i.id) + '"]'); if (b) return b.textContent; var p = i.parentElement; return p ? p.textContent : ''; }
  function wants(i) {
    if (i.readOnly || i.disabled || /^search\b/i.test(i.placeholder || '') || i.closest('.cb-r3,.cpk,[data-nopick]') || !/^(text|tel|)$/.test(i.getAttribute('type') || '')) return false;
    if (i.type === 'tel' || NAME.test(i.name)) return true;
    return /phone|mobile|contact (number|info)|local number/i.test(labelOf(i)) && !/name|bill|note/i.test(labelOf(i));
  }
  /* the icon sits at the right end of the field's own box; the app's still picture of it is hidden there */
  function put(i) {
    var w = i.parentElement; if (!w) return; var b = w.querySelector(':scope > .cpk-b'); if (!wants(i)) { if (b) { b.remove(); w.removeAttribute('data-cpk'); } return; } if (b) return;
    if (!i.closest('.hx') && !i.closest('.hx-modal-wrap,.hx-overlay')) { var bx = w; while (bx.parentElement && !/rounded/.test(bx.className) && bx.parentElement.querySelectorAll('input').length === 1) bx = bx.parentElement; if (bx.querySelectorAll('input').length === 1) w = bx; b = w.querySelector(':scope > .cpk-b'); if (b) return; }
    b = document.createElement('button'); b.type = 'button'; b.className = 'cpk-b'; b.title = 'Choose from Contact Book'; b.setAttribute('aria-label', 'Choose from Contact Book'); b.innerHTML = IC; w.setAttribute('data-cpk', ''); if (getComputedStyle(w).position === 'static') w.style.position = 'relative'; w.appendChild(b);
    b.addEventListener('mousedown', function (e) { e.preventDefault(); e.stopPropagation(); }); b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(i, b); });
  }
  function scan() { [].forEach.call(document.querySelectorAll('input[type="tel"],input[type="text"],input:not([type])'), put); }

  /* ---------- the list ---------- */
  function rows() {
    var l = window.HXCB && window.HXCB.all ? window.HXCB.all() : [], out = [];
    l.forEach(function (c) { (c.phones || []).forEach(function (p) { if (String(p.num || '').trim()) out.push({ c: c, p: p }); }); });
    return out.sort(function (a, b) { return (b.c.fav ? 1 : 0) - (a.c.fav ? 1 : 0) || (a.c.name < b.c.name ? -1 : a.c.name > b.c.name ? 1 : 0); });
  }
  function show(p) { return ((p.code ? p.code + ' ' : '') + p.num).trim(); }
  function ini(n) { return String(n).split(/\s+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
  function open(input, btn) {
    var all = rows(), type = '', q = '', max = 60, on = null, types = all.reduce(function (o, r) { if (o.indexOf(r.c.type) < 0) o.push(r.c.type); return o; }, []);
    var w = document.createElement('div'); w.className = 'cpk'; w.innerHTML = '<div class="cpk-m" role="dialog" aria-modal="true" aria-label="Choose contact"><div class="cpk-h"><p>Choose Contact</p><button type="button" class="cpk-x" aria-label="Close">' + X0 + '</button></div>' +
      '<input class="cpk-q" type="search" placeholder="Search name, number or company" aria-label="Search contacts"><div class="cpk-t" role="tablist">' + [''].concat(types).map(function (t) { return '<button type="button" role="tab" data-t="' + esc(t) + '">' + esc(t || 'All') + '</button>'; }).join('') + '</div>' +
      '<div class="cpk-l" role="listbox" aria-label="Contacts"></div><div class="cpk-f"><button type="button" class="hx-btn" data-no>Cancel</button><button type="button" class="hx-btn pri" data-ok disabled>Select</button></div></div>';
    document.body.appendChild(w); var L = w.querySelector('.cpk-l'), Q = w.querySelector('.cpk-q'), OK = w.querySelector('[data-ok]'), cur = [];
    function draw() {
      var s = q.toLowerCase().trim(), n = s.replace(/[^\d]/g, ''); cur = all.filter(function (r) { return (!type || r.c.type === type) && (!s || (r.c.name + ' ' + (r.c.company || '') + ' ' + (r.c.ref || '')).toLowerCase().indexOf(s) >= 0 || (n.length > 2 && show(r.p).replace(/[^\d]/g, '').indexOf(n) >= 0)); });
      L.innerHTML = cur.length ? cur.slice(0, max).map(function (r, k) { return '<button type="button" class="cpk-r' + (r === on ? ' on' : '') + '" role="option" aria-selected="' + (r === on) + '" data-k="' + k + '"><i>' + esc(ini(r.c.name)) + '</i><span><b>' + esc(r.c.name) + '</b><small>' + esc([r.c.type, r.c.ref, r.c.company].filter(Boolean).join(' · ')) + '</small></span><em>' + esc(show(r.p)) + '</em></button>'; }).join('') + (cur.length > max ? '<button type="button" class="cpk-more">Show more (' + (cur.length - max) + ' left)</button>' : '') : '<p class="cpk-n">' + (all.length ? 'No contact matches.' : 'The Contact Book has no phone numbers yet.') + '</p>';
      [].forEach.call(w.querySelectorAll('.cpk-t button'), function (b) { var y = b.dataset.t === type; b.classList.toggle('on', y); b.setAttribute('aria-selected', y); }); OK.disabled = !on;
    }
    function close(done) { document.removeEventListener('keydown', key, true); w.remove(); (done ? input : btn).focus(); }
    function take() { if (!on) return; fill(input, on.p); close(true); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'Tab') { var f = [].filter.call(w.querySelectorAll('button,input'), function (x) { return !x.disabled; }), a = document.activeElement; if (!w.contains(a) || (e.shiftKey && a === f[0]) || (!e.shiftKey && a === f[f.length - 1])) { e.preventDefault(); (e.shiftKey && w.contains(a) ? f[f.length - 1] : f[0]).focus(); } } else if (e.key === 'Enter' && document.activeElement === Q) { e.preventDefault(); e.stopPropagation(); if (cur.length === 1) on = cur[0]; take(); } }
    document.addEventListener('keydown', key, true);
    ['mousedown', 'pointerdown', 'focusin', 'input', 'change', 'touchstart'].forEach(function (n) { w.addEventListener(n, function (e) { e.stopPropagation(); }); });
    Q.addEventListener('input', function () { q = Q.value; max = 60; draw(); });
    w.addEventListener('dblclick', function (e) { if (e.target.closest('.cpk-r')) take(); });
    w.addEventListener('click', function (e) {
      e.stopPropagation(); var t = e.target, r = t.closest('.cpk-r'), tb = t.closest('.cpk-t button'); if (t === w || t.closest('.cpk-x,[data-no]')) return close();
      if (r) { on = cur[+r.dataset.k]; [].forEach.call(L.querySelectorAll('.cpk-r'), function (x) { x.classList.toggle('on', x === r); x.setAttribute('aria-selected', x === r); }); OK.disabled = false; } else if (tb) { type = tb.dataset.t; max = 60; draw(); } else if (t.closest('.cpk-more')) { max += 100; draw(); } else if (t.closest('[data-ok]')) take();
    });
    draw(); Q.focus();
  }
  function fill(i, p) {
    var num = String(p.num).replace(/[^\d+]/g, ''), code = String(p.code || '').replace(/[^\d+]/g, ''), cc = window.HXCC && window.HXCC[i.id], v;
    if (cc) {
      /* a field with its own country code: the code goes there, the rest here */
      var known = cc.list.map(String); if (!code) { var full = '+' + num.replace(/^\+/, ''); code = known.concat('+231').filter(function (c) { return c.length > 1 && full.indexOf(c) === 0; }).sort(function (a, b) { return b.length - a.length; })[0] || ''; if (code) num = full.slice(code.length); }
      if (code && known.indexOf(code) >= 0) { cc.set(code); v = num.replace(/^\+/, ''); setTimeout(function () { write(i, v); }, 30); return; } v = code + num;
    } else v = code + num;
    write(i, v);
  }
  function write(i, v) {
    var type = i.getAttribute('inputmode'), S = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; if (i.maxLength > 0) v = v.slice(0, i.maxLength); S.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true }));
    /* fields that take digits only drop the plus */
    if (!i.value && /^\+/.test(v)) { S.call(i, v.slice(1)); i.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  var T = 0; function soon() { if (T) return; T = setTimeout(function () { T = 0; try { scan(); } catch (e) { console.error('[Contact picker]', e); } }, 60); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['readonly', 'disabled'] }); soon();
})();
