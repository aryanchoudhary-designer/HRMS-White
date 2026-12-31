/* Documents of the add-on pages. Records keep file names ("a.pdf, b.pdf"); the files themselves are kept here, in this browser (IndexedDB).
   HXFILES.pick   : a file field in a form. Empty: choose files. Filled: the documents popup (view, download, replace, add, remove).
   HXFILES.manage : the same popup from a detail page; every change is saved at once.
   A file name shown on any add-on page opens the file. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) return;
  var esc = K.esc, MEM = {}, DBP = null, EXT = /\.(pdf|png|jpe?g|gif|webp|bmp|svg|docx?|xlsx?|csv|txt|pptx?|dwg|mp3|m4a|wav|mp4|mov|webm|zip)$/i;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function split(v) { return (Array.isArray(v) ? v : String(v || '').split(', ')).map(function (x) { return String(x).trim(); }).filter(Boolean); }
  function idb() {
    return DBP || (DBP = new Promise(function (ok, no) { var r = indexedDB.open('hx-files', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = r.onblocked = function () { no(r.error); }; }));
  }
  function tx(mode, fn) { return idb().then(function (d) { return new Promise(function (ok, no) { var r = fn(d.transaction('f', mode).objectStore('f')); r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }); }
  function get(n) { return MEM[n] ? Promise.resolve(MEM[n]) : tx('readonly', function (s) { return s.get(n); }).catch(function () { return null; }); }
  /* keeps the file and gives back the name to store in the record; a second file of the same name gets a number */
  function put(f) {
    var base = f.name.replace(/\s*,\s*/g, ' '), dot = base.lastIndexOf('.'), a = dot > 0 ? base.slice(0, dot) : base, b = dot > 0 ? base.slice(dot) : '';
    function free(i) { var n = i ? a + ' (' + (i + 1) + ')' + b : base; return get(n).then(function (x) { return x || used(n) ? free(i + 1) : n; }); }
    return free(0).then(function (n) { var blob = f.slice(0, f.size, f.type); MEM[n] = blob; return tx('readwrite', function (s) { return s.put(blob, n); }).then(null, function () { K.toast('This file will be kept only until the page is closed'); }).then(function () { return n; }); });
  }
  function used(n) { return JSON.stringify(K.DB).indexOf(JSON.stringify(n).slice(1, -1)) >= 0; }
  function choose(many, fn) { var p = document.createElement('input'); p.type = 'file'; p.multiple = !!many; p.onchange = function () { var l = [].slice.call(p.files || []); if (!l.length) return; l.reduce(function (c, f) { return c.then(function (o) { return put(f).then(function (n) { return o.concat(n); }); }); }, Promise.resolve([])).then(fn, function (e) { K.toast((e && e.message) || 'The file could not be read. Try again.', true); }); }; p.click(); }
  function save(n) { return get(n).then(function (b) { if (!b) return none(n); var a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); }); }
  function none(n) { var w = shell('View document', '<p class="hxf-n"><b>' + esc(n) + '</b>This is a sample record, so only the file name is stored. Upload the file to see it here.</p>', ''); return w; }

  /* a popup of its own, so it can open over a form */
  function shell(title, body, foot, cls) {
    var w = document.createElement('div'); w.className = 'hx hx-sl hx-modal-wrap hxf ' + (cls || ''); w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', title);
    w.innerHTML = '<div class="hx-modal"><div class="hx-mh"><h3>' + esc(title) + '</h3>' + (/data-x="close">(Close|Done)/.test(foot) ? '' : '<button type="button" class="hx-x" data-x="close" aria-label="Close">&times;</button>') + '</div><div class="hxf-b">' + body + '</div><div class="hx-mf">' + foot + '</div></div>';
    document.body.appendChild(w); var back = document.activeElement;
    w.close = function () { w.remove(); document.removeEventListener('keydown', key, true); if (back && back.focus && document.contains(back)) back.focus(); if (w.done) w.done(); };
    function key(e) { if (e.key !== 'Escape') return; var l = document.querySelectorAll('.hxf'); if (l[l.length - 1] !== w) return; e.preventDefault(); e.stopPropagation(); w.close(); }
    document.addEventListener('keydown', key, true);
    ['click', 'mousedown', 'pointerdown', 'input', 'change'].forEach(function (t) { w.addEventListener(t, function (e) { e.stopPropagation(); }); });
    w.addEventListener('click', function (e) { if (e.target === w || (e.target.closest('[data-x="close"]'))) w.close(); });
    var b = q(w, '.hx-mf .pri') || q(w, 'button'); if (b) b.focus(); return w;
  }
  function view(n) {
    get(n).then(function (b) {
      if (!b) return none(n); var u = URL.createObjectURL(b), t = b.type || '', h = /^image\//.test(t) ? '<img src="' + u + '" alt="' + esc(n) + '">' : /pdf/.test(t) || /\.pdf$/i.test(n) ? '<iframe src="' + u + '" title="' + esc(n) + '"></iframe>' : /^(audio|video)\//.test(t) ? '<' + t.split('/')[0] + ' controls src="' + u + '"></' + t.split('/')[0] + '>' : '<p class="hxf-n"><b>' + esc(n) + '</b>This type of file cannot be shown here. Download it to open it.</p>';
      var w = shell(n, '<div class="hxf-v">' + h + '</div>', '<button type="button" class="hx-btn pri" data-x="dl">Download</button>', 'big');
      q(w, '[data-x="dl"]').addEventListener('click', function () { save(n); }); w.done = function () { URL.revokeObjectURL(u); };
    });
  }
  function ic(d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var I = { view: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6ZM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z', dl: 'M12 4v12M7 11l5 5 5-5M5 20h14', rep: 'M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5', del: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5', doc: 'M7 3h7l4 4v14H7zM10 11h5M10 15h5' };
  /* the list: o.get() names now, o.set(names, what) keeps them, o.keep = files cannot be removed */
  function box(title, o) {
    var ask = -1, w = shell(title, '', '<button type="button" class="hx-btn" data-x="add">+ Add document</button><button type="button" class="hx-btn pri" data-x="close">Done</button>');
    function bt(k, l, n) { return '<button type="button" data-f="' + k + '" aria-label="' + l + ' ' + esc(n) + '" title="' + l + '">' + ic(I[k]) + '</button>'; }
    function draw() {
      var l = split(o.get());
      q(w, '.hxf-b').innerHTML = l.length ? '<ul class="hxf-l">' + l.map(function (n, i) {
        return '<li data-i="' + i + '">' + (i === ask ? '<span class="hxf-q">Remove ' + esc(n) + '?</span><button type="button" class="hx-btn sm" data-f="no">Cancel</button><button type="button" class="hx-btn sm danger" data-f="yes">Remove</button>' : ic(I.doc) + '<span title="' + esc(n) + '">' + esc(n) + '</span>' + bt('view', 'View', n) + bt('dl', 'Download', n) + bt('rep', 'Replace', n) + (o.keep ? '' : bt('del', 'Remove', n))) + '</li>';
      }).join('') + '</ul>' : '<p class="hxf-n">No document uploaded yet.</p>';
    }
    w.addEventListener('click', function (e) {
      if (e.target.closest('[data-x="add"]')) return choose(true, function (n) { o.set(split(o.get()).concat(n), 'Added ' + n.join(', ')); ask = -1; draw(); });
      var b = e.target.closest('[data-f]'); if (!b) return; var i = +b.closest('li').dataset.i, l = split(o.get()), n = l[i], f = b.dataset.f;
      if (f === 'view') view(n); else if (f === 'dl') save(n); else if (f === 'del') { ask = i; draw(); q(w, '[data-f="no"]').focus(); } else if (f === 'no') { ask = -1; draw(); }
      else if (f === 'yes') { l.splice(i, 1); o.set(l, 'Removed ' + n); ask = -1; draw(); } else if (f === 'rep') choose(false, function (x) { l = split(o.get()); l[i] = x[0]; o.set(l, 'Replaced ' + n + ' with ' + x[0]); draw(); });
    });
    draw(); return w;
  }
  function pick(inp) {
    function put2(l) { inp.value = l.join(', '); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    if (inp.disabled) return; if (inp.dataset.chips != null) return choose(true, function (l) { put2(split(inp.value).concat(l)); }); if (!split(inp.value).length) return choose(true, put2);
    var lb = (inp.closest('.hx-field') || document).querySelector('label'); box((lb ? lb.textContent.replace(/^Upload |\*$/g, '').trim().replace(/^./, function (c) { return c.toUpperCase(); }) : '') || 'Documents', { get: function () { return inp.value; }, set: put2 });
  }
  /* a file field that shows its documents inside, one chip each: click a name to see it, the cross takes it out, a click on the field adds more */
  function chips(root) {
    [].forEach.call(root.querySelectorAll('.hx-flw > input.hx-filein'), function (inp) {
      if (inp.dataset.chips != null) return; inp.dataset.chips = ''; var w = inp.parentNode, l = document.createElement('div'); l.className = 'hxf-cs'; w.classList.add('hxf-ch'); w.appendChild(l);
      function draw() { var n = split(inp.value); l.hidden = !n.length; l.innerHTML = n.map(function (x, i) { return '<span class="hxf-c"><button type="button" data-c="v" data-i="' + i + '" title="View ' + esc(x) + '">' + esc(x) + '</button>' + (inp.disabled ? '' : '<button type="button" data-c="x" data-i="' + i + '" aria-label="Remove ' + esc(x) + '" title="Remove"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>') + '</span>'; }).join(''); }
      l.addEventListener('click', function (e) {
        var b = e.target.closest('[data-c]'); if (!b) return; e.preventDefault(); e.stopPropagation(); var n = split(inp.value), i = +b.dataset.i;
        if (b.dataset.c === 'v') return view(n[i]); n.splice(i, 1); inp.value = n.join(', '); inp.dispatchEvent(new Event('change', { bubbles: true }));
      });
      inp.addEventListener('change', draw); draw();
    });
  }
  window.HXFILES = { chips: chips, split: split, put: put, pick: pick, view: view, download: save, choose: choose, manage: function (title, o) { return box(title, { get: o.get, keep: o.keep, set: function (l, what) { o.set(l, what); K.toast('Documents saved'); } }); } };

  /* file names on the add-on's pages open the file */
  function names(n) { if (!n || n.nodeType !== 1 || n.children.length || /^(INPUT|TEXTAREA|OPTION|BUTTON|A|LABEL)$/.test(n.tagName)) return null; var l = split(n.textContent); return l.length && l.length < 12 && l.every(function (x) { return EXT.test(x) && x.length < 120; }) ? l : null; }
  function mark() { document.querySelectorAll('.hx:not(.hxf) :is(b,td,span,div,p):not(.hxf-a)').forEach(function (n) { if (n.closest('.hxf,button,label') || !names(n)) return; n.classList.add('hxf-a'); n.setAttribute('tabindex', '0'); n.setAttribute('role', 'button'); n.title = 'Open ' + n.textContent.trim(); }); }
  function go(e) { var n = e.target.closest && e.target.closest('.hxf-a'), l = n && names(n); if (!l) return; e.preventDefault(); e.stopPropagation(); if (l.length === 1) view(l[0]); else { var w = shell('Documents', '<ul class="hxf-l">' + l.map(function (x, i) { return '<li>' + ic(I.doc) + '<span>' + esc(x) + '</span><button type="button" data-v="' + i + '" title="View" aria-label="View ' + esc(x) + '">' + ic(I.view) + '</button><button type="button" data-d="' + i + '" title="Download" aria-label="Download ' + esc(x) + '">' + ic(I.dl) + '</button></li>'; }).join('') + '</ul>', '<button type="button" class="hx-btn pri" data-x="close">Close</button>'); w.addEventListener('click', function (v) { var b = v.target.closest('[data-v],[data-d]'); if (b) b.dataset.v ? view(l[+b.dataset.v]) : save(l[+b.dataset.d]); }); } }
  document.addEventListener('click', go, true); document.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(e); }, true);
  var T = 0; new MutationObserver(function () { clearTimeout(T); T = setTimeout(mark, 60); }).observe(document.body, { childList: true, subtree: true });
})();
