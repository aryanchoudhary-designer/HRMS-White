/* Dropdowns: a list to choose a value from looks the same everywhere. Row menus (View, Edit, Delete ...) keep their icons. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K || !K.menu) return;
  var OPEN = null, LAST = null, SHUT = null;
  function txt(e) { return (e && e.textContent || '').replace(/\s+/g, ' ').trim(); }
  /* the button that opened a list: blue border and the arrow up, until the list is gone */
  function mark(btn, list) {
    unmark(); var b = btn, i = 0; while (b && i++ < 3) { var c = getComputedStyle(b); if (parseFloat(c.borderTopWidth) && c.borderTopStyle !== 'none') break; b = b.parentElement; }
    var s = btn.querySelectorAll('svg'), a = txt(btn) ? s[s.length - 1] : null;
    OPEN = { btn: btn, box: i <= 3 && b || btn, arrow: a, list: list }; OPEN.box.dataset.ddOpen = '1'; if (a) a.dataset.ddUp = '1'; btn.setAttribute('aria-expanded', 'true');
  }
  function unmark() { if (!OPEN) return; delete OPEN.box.dataset.ddOpen; if (OPEN.arrow) delete OPEN.arrow.dataset.ddUp; OPEN.btn.setAttribute('aria-expanded', 'false'); OPEN = null; }
  document.addEventListener('pointerdown', function (e) { LAST = e.target.closest && e.target.closest('button'); SHUT = OPEN && OPEN.btn.contains(e.target) ? OPEN.btn : null; }, true);

  var menu0 = K.menu;
  K.menu = function (anchor, items) {
    var lab = txt(anchor), l = Array.isArray(items) ? items : [], ticked = l.some(function (x) { return x && /^✓ /.test(x.label); });
    var pick = l.length > 1 && (ticked || (lab && l.some(function (x) { return x && x.label === lab; })));
    if (!pick) return menu0.apply(this, arguments);
    if (SHUT === anchor) { SHUT = null; return; } /* a click on the open button closes the list */
    var now = l.findIndex(function (x) { return ticked ? /^✓ /.test(x.label) : x.label === lab; });
    var out = menu0.call(this, anchor, l.map(function (x) { return Object.assign({}, x, { label: x.label.replace(/^✓ /, '') }); }));
    var all = document.querySelectorAll('body > .hx-menu'), m = all[all.length - 1]; if (!m) return out;
    m.dataset.sl = '1'; m.classList.add('dd-pick'); m.setAttribute('role', 'listbox'); /* data-sl: no icons (ui-pattern.js) */
    var bs = [].slice.call(m.querySelectorAll('button')); bs.forEach(function (b, i) { b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(i === now)); b.classList.toggle('on', i === now); });
    var r = anchor.getBoundingClientRect(); m.style.minWidth = Math.max(lab ? r.width : 0, 148) + 'px';
    var w = m.offsetWidth, h = m.offsetHeight, x = lab && r.left + w <= innerWidth - 8 ? r.left : r.right - w, below = r.bottom + 6 + h <= innerHeight - 8;
    m.style.left = Math.max(8, x) + 'px'; m.style.top = Math.max(8, below ? r.bottom + 6 : r.top - 6 - h) + 'px';
    m.addEventListener('keydown', function (e) {
      var i = bs.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); bs[(i + d + bs.length) % bs.length].focus(); }
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); m.remove(); anchor.focus(); }
    });
    mark(anchor, m); if (bs[now]) bs[now].focus({ preventScroll: true }); return out;
  };
  document.addEventListener('scroll', function (e) { if (OPEN && OPEN.list.classList.contains('dd-pick') && !OPEN.list.contains(e.target)) OPEN.list.remove(); }, true);
  new MutationObserver(function () {
    if (OPEN && !document.contains(OPEN.list)) unmark();
    var p = document.querySelector('body > .apx-pop'); if (p && LAST && !(OPEN && OPEN.list === p) && document.contains(LAST)) mark(LAST, p);
  }).observe(document.body, { childList: true });
})();
