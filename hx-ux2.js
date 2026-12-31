/* HRMS add-on (Paras, 22 Dec): fixes asked on 22 Dec, on top of the other add-ons. Changes only what is drawn; the data stays where it is.
   1 Expenses / Refunds / Credits in the left menu   2 Returned by: field and picker by company, department and position
   3 Decision and offer board: top aligned, fixed column width, menus on screen   4 Openings left next to the vacancy
   5 Interview: candidate card, feedback Department and Position side by side   6 Onboarding: no Set Properties in the column menu, Ticket Reservation
   7 Add leave: only Annual and Local leave   8 Asset details and Issue/return details: people, service, cost and handover history */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) { console.error('[UX2] core not loaded'); return; }
  var A = K.ACTIONS, esc = K.esc;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
  function D() { return K.DB; }
  function fmt(d) { return d ? K.fmt(d) : '-'; }
  function money(v) { return K.money(Math.round((+v || 0) * 100) / 100); }
  function ini(n) { return esc(String(n || '').split(/\s+/).map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase()); }
  function chip(t, c) { return '<span class="hx-chip ' + (c || 'c-gray') + '">' + esc(t) + '</span>'; }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }
  function daysBetween(a, b) { function p(s) { s = String(s).slice(0, 10).split('-'); return Date.UTC(+s[0], s[1] - 1, +s[2]); } return Math.max(0, Math.round((p(b) - p(a)) / 864e5)); }
  function today() { return K.iso(K.today()); }

  /* ---------- 1. Expenses, Refunds and Credits go under Expenses in the left menu ---------- */
  function expNav(root) {
    var seg = qa(root, '.as-seg').find(function (s) { return q(s, '[data-act="exView"]'); }); if (!seg) return;
    var side = q(root, '.hx-side'), on = side && (q(side, 'button.on') || q(side, 'button')); if (!on) { return; }
    var box = q(side, '.ux2-sub'); if (!box) { box = document.createElement('div'); box.className = 'ux2-sub'; box.setAttribute('role', 'tablist'); box.setAttribute('aria-label', 'Show'); on.after(box); }
    box.innerHTML = qa(seg, 'button').map(function (b) { return '<button type="button" role="tab" data-act="exView" data-v="' + esc(b.dataset.v || '') + '" aria-selected="' + (b.classList.contains('on')) + '" class="' + (b.classList.contains('on') ? 'on' : '') + '"><span>' + esc(txt(b).replace(/\s*\d+$/, '')) + '</span><b>' + esc((q(b, 'b') || {}).textContent || '') + '</b></button>'; }).join('');
    seg.hidden = true;
  }

  /* ---------- 2. Returned by: same field as the other people fields; the list has company, department and position ---------- */
  function peopleOf(sel) {
    var E = D().employees || [], C = D().candidates || [];
    return [].slice.call(sel.options).filter(function (o) { return o.value; }).map(function (o) {
      var n = o.value, e = E.find(function (x) { return x.name === n || x.id === n; }), c = !e && C.find(function (x) { return K.cname(x) === n; }), v = c && (K.vac(c.vacancy) || {});
      return e ? { id: n, name: e.name, code: e.id, co: e.company || '', de: e.dept || '', po: e.designation || '' } : c ? { id: n, name: n, code: c.id, co: v.company || c.company || '', de: v.dept || '', po: v.position || '', cand: true } : { id: n, name: n, code: '', co: '', de: '', po: '' };
    });
  }
  function retField(ov) {
    var s = q(ov, 'select[name="rcWho"]'); if (!s || s.dataset.ux2) return; s.dataset.ux2 = '1';
    var w = s.closest('.hx-field'); if (!w) return; var b = document.createElement('div'); b.className = 'hx-field sl-ppl ux2-ret'; w.parentNode.insertBefore(b, w); w.classList.add('ux2-hide'); var er = q(w, '.hx-err');
    function draw() { b.innerHTML = window.SLPeople ? window.SLPeople.field('Returned by*', s.value ? [{ id: s.value, name: s.value }] : [], 'ux2RetPick', 'ux2RetX') : ''; if (er) b.appendChild(er); }
    A.ux2RetX = function () { s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); draw(); };
    A.ux2RetPick = function () { pickPerson('Who returned the money?', peopleOf(s), s.value, function (v) { if (![].some.call(s.options, function (o) { return o.value === v; })) s.add(new Option(v, v)); s.value = v; if (er) er.textContent = ''; s.dispatchEvent(new Event('change', { bubbles: true })); draw(); }); };
    s.addEventListener('change', draw); draw();
  }
  /* one person: company, then department, then position, then search */
  function pickPerson(title, list, cur, done) {
    var me = list.find(function (p) { return p.id === cur; }) || {}, F = { co: me.co || '', de: me.de || '', po: me.po || '', q: '', on: cur || '' };
    var w = document.createElement('div'); w.className = 'hx hx-modal-wrap ux2-pk'; w.innerHTML = '<div class="hx-modal" role="dialog" aria-label="' + esc(title) + '"><div class="hx-mh"><h3>' + esc(title) + '</h3></div><div class="ux2-pk-f"></div><label class="ux2-pk-q"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="text" placeholder="Search name or ID" aria-label="Search name or ID"></label><div class="ux2-pk-h"></div><div class="ux2-pk-l" role="radiogroup"></div><div class="hx-mf"><button type="button" class="hx-btn" data-k="no">Cancel</button><button type="button" class="hx-btn pri" data-k="ok">Select</button></div></div>';
    function opts(l, v, ph) { return '<option value="">' + esc(ph) + '</option>' + l.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); }
    function draw() {
      var cos = uniq(list.map(function (p) { return p.co; })); if (cos.indexOf(F.co) < 0) F.co = '';
      var l1 = list.filter(function (p) { return !F.co || p.co === F.co; }), des = uniq(l1.map(function (p) { return p.de; })); if (des.indexOf(F.de) < 0) F.de = '';
      var l2 = l1.filter(function (p) { return !F.de || p.de === F.de; }), pos = uniq(l2.map(function (p) { return p.po; })); if (pos.indexOf(F.po) < 0) F.po = '';
      q(w, '.ux2-pk-f').innerHTML = '<select class="hx-select" data-f="co" aria-label="Company">' + opts(cos, F.co, 'All companies') + '</select><select class="hx-select" data-f="de" aria-label="Department"' + (des.length ? '' : ' disabled') + '>' + opts(des, F.de, 'All departments') + '</select><select class="hx-select" data-f="po" aria-label="Sub-Department"' + (pos.length ? '' : ' disabled') + '>' + opts(pos, F.po, 'All sub-departments') + '</select>';
      var qq = F.q.toLowerCase(), l = l2.filter(function (p) { return (!F.po || p.po === F.po) && (!qq || (p.name + ' ' + p.code).toLowerCase().indexOf(qq) >= 0); });
      q(w, '.ux2-pk-h').innerHTML = '<b>' + l.length + (l.length === 1 ? ' person' : ' people') + '</b>' + (F.co || F.de || F.po ? '<span>' + esc([F.co, F.de, F.po].filter(Boolean).join(' › ')) + '</span>' : '');
      q(w, '.ux2-pk-l').innerHTML = l.length ? l.map(function (p) { var on = p.id === F.on; return '<button type="button" role="radio" aria-checked="' + on + '" data-p="' + esc(p.id) + '" class="' + (on ? 'on' : '') + '"><i></i><em>' + ini(p.name) + '</em><span><strong>' + esc(p.name) + '</strong><small>' + esc([p.code, p.co, p.de].filter(Boolean).join(' · ') || 'No details') + '</small></span>' + (p.po ? '<u>' + esc(p.po) + '</u>' : '') + (p.cand ? '<u class="c">Candidate</u>' : '') + '</button>'; }).join('') : '<p class="cpx-none">Nobody matches these filters.</p>';
      q(w, '[data-k="ok"]').disabled = !F.on;
    }
    function off() { w.remove(); window.removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); off(); } }
    w.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    w.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === w) return off(); var b = e.target.closest('button'); if (!b) return; if (b.dataset.k === 'no') return off(); if (b.dataset.k === 'ok') { off(); return done(F.on); } if (b.dataset.p) { F.on = b.dataset.p; draw(); } });
    w.addEventListener('dblclick', function (e) { var b = e.target.closest('[data-p]'); if (b) { off(); done(b.dataset.p); } });
    w.addEventListener('change', function (e) { var f = e.target.dataset.f; if (!f) return; e.stopPropagation(); F[f] = e.target.value; if (f === 'co') { F.de = ''; F.po = ''; } if (f === 'de') F.po = ''; draw(); });
    w.addEventListener('input', function (e) { if (e.target.matches('.ux2-pk-q input')) { e.stopPropagation(); F.q = e.target.value; draw(); } });
    window.addEventListener('keydown', key, true); document.body.appendChild(w); draw(); q(w, '.ux2-pk-q input').focus();
  }

  /* ---------- 3. Decision and offer board ---------- */
  function board(root) {
    var bd = q(root, '.ux-obd'); if (!bd) return; var tb = q(bd, ':scope > .hx-toolbar'), head = q(root, '.hx-head .hx-actions');
    if (tb && head) { tb.classList.add('ux2-tb'); head.insertBefore(tb, head.firstChild); }
    bd.classList.add('ux2-obd');
  }
  /* a dropdown list opened near the edge of the window stays inside it */
  function fitDd() {
    qa(document, '.hx-ddm,.hx-menu').forEach(function (m) {
      var r = m.getBoundingClientRect(); if (!r.width) return;
      if (r.right > innerWidth - 8) m.style.left = Math.max(8, (parseFloat(m.style.left) || r.left) - (r.right - innerWidth + 12)) + 'px';
      if (r.bottom > innerHeight - 8 && r.height < innerHeight - 16) m.style.top = Math.max(8, (parseFloat(m.style.top) || r.top) - (r.bottom - innerHeight + 12)) + 'px';
    });
  }

  /* ---------- 4. Openings left: next to the vacancy in the candidate form ---------- */
  function openings(ov) {
    var s = q(ov, 'select[name="vacancy"]'); if (!s) return; var w = s.closest('.hx-field'); if (!w) return;
    var box = q(ov, '.ux2-open');
    if (!box) {
      var g = document.createElement('div'); g.className = 'hx-grid2 ux2-vg'; w.parentNode.insertBefore(g, w); g.appendChild(w);
      box = document.createElement('div'); box.className = 'hx-field hx-fl ux2-open'; box.innerHTML = '<div class="hx-flw"><input class="hx-input" name="uxOpenings" readonly tabindex="-1" placeholder=" " aria-label="Openings left"><label>Openings left</label></div><small class="ux2-open-s"></small>'; g.appendChild(box);
      s.addEventListener('change', function () { setTimeout(function () { openings(ov); }, 0); });
    }
    var v = s.value && s.value !== 'none' && K.vac(s.value), i = q(box, 'input'), sm = q(box, '.ux2-open-s');
    if (!v) { i.value = '-'; sm.textContent = 'Choose a vacancy'; box.classList.remove('full', 'low'); return; }
    var all = +v.openings || 0, used = K.filled ? K.filled(v) : 0, left = Math.max(0, all - used);
    i.value = left + ' of ' + all; sm.textContent = used + ' selected so far'; box.classList.toggle('full', !left); box.classList.toggle('low', left === 1);
  }


  /* ---------- 4b. Add candidate: the vacancy is optional, and only vacancies with an opening left are offered ---------- */
  var VOPT = false, vac0 = K.vac;
  K.vac = function (id) { if (VOPT && (!id || id === 'none')) return { id: '', name: '', openings: 1e9, status: 'Open', company: '' }; return vac0.apply(this, arguments); };
  (function () {
    var n0 = A.csNext; if (n0) A.csNext = function () { var ov = K.OV, s = ov && q(ov, 'select[name="vacancy"]'); VOPT = !!(s && !s.value && !(K.UI.candEditing && K.UI.candEditing.status === 'Selected')); try { return n0.apply(this, arguments); } finally { VOPT = false; } };
    var s0 = A.candSave; if (s0) A.candSave = function () { VOPT = false; return s0.apply(this, arguments); };
  })();
  function vacOpt(ov) {
    var s = q(ov, 'select[name="vacancy"]'); if (!s) return; var cur = s.dataset.uxCur, ch = false;
    if (K.UI.candEditing && K.UI.candEditing.status === 'Selected') return;
    [].slice.call(s.options).forEach(function (o) {
      if (!o.value) { if (/\*\s*$/.test(o.text)) { o.text = o.text.replace(/\s*\*\s*$/, ''); ch = true; } return; }
      if (o.value === 'none' || o.selected || o.value === cur) return; var v = vac0(o.value); if (v && (+v.openings || 0) - (K.filled ? K.filled(v) : 0) <= 0) { o.remove(); ch = true; }
    });
    if (s.dataset.uxCur == null) s.dataset.uxCur = s.value;
    var w = s.closest('.hx-field'); qa(w, 'label,.hx-tdd,span').forEach(function (l) { if (l.children.length) return; if (/^Vacancy\s*\*$/.test(txt(l))) { l.textContent = 'Vacancy'; ch = true; } });
    qa(ov, '.hx-err').forEach(function (e) { if (/Choose a vacancy/.test(txt(e)) && !s.value) e.textContent = ''; });
    if (ch) K.enhance(ov);
  }

  /* ---------- 4c. Send for approval / approval checklist: one card per approver, tick who has approved ---------- */
  function apSumHtml(l) { var a = l.filter(function (x) { return x === 'Approved'; }).length, r = l.filter(function (x) { return x === 'Rejected'; }).length; return '<div class="ap-sum"><div><b>' + l.length + '</b><span>Total approvers</span></div><div class="ok"><b>' + a + '</b><span>Approved</span></div><div class="wait"><b>' + (l.length - a - r) + '</b><span>Pending</span></div><div class="no"><b>' + r + '</b><span>Rejected</span></div></div>'; }
  function apForm(md) {
    var m = q(md, '.hx-modal'), t = q(md, '.ap-t'); if (!m || !t || m.dataset.ux2) return; m.dataset.ux2 = '1';
    var send = /Send for approval/.test(txt(q(m, '.hx-mh'))), rows = qa(t, 'tbody tr'), day = today();
    var cid = (/^(CAN-\d+)/.exec(txt(q(m, '.ap-who span'))) || [])[1];
    var box = document.createElement('div'); box.className = 'ux2-apl';
    rows.forEach(function (r, n) {
      var td = qa(r, 'td'), who = txt(td[0]), role = txt(td[1]), stSel = q(td[2], 'select'), st = stSel ? stSel.value : txt(td[2]), dt = txt(td[3]), rmIn = q(td[4], 'input'), rm = rmIn ? '' : txt(td[4]);
      var c = document.createElement('div'); c.className = 'ux2-ap' + (st === 'Approved' ? ' ok' : st === 'Rejected' ? ' no' : ''); c.dataset.n = n;
      c.innerHTML = '<div class="ux2-ap-h"><span class="ux2-ap-k">' + (n + 1) + '</span><em>' + ini(who) + '</em><span><b>' + esc(who) + '</b><small>' + esc(role) + '</small></span><span class="ux2-ap-s"></span></div><div class="ux2-ap-g"></div>';
      var g = q(c, '.ux2-ap-g');
      if (stSel) {
        var f1 = document.createElement('div'); f1.className = 'hx-field hx-fl ux2-ap-st'; f1.innerHTML = '<div class="hx-flw"></div>'; q(f1, '.hx-flw').appendChild(stSel); q(f1, '.hx-flw').insertAdjacentHTML('beforeend', '<label>Approval status</label>'); g.appendChild(f1);
        g.insertAdjacentHTML('beforeend', K.field('Approval date', '<input class="hx-input" value="' + esc(dt === '-' ? '' : dt) + '" readonly tabindex="-1">'));
        var f3 = document.createElement('div'); f3.className = 'hx-field hx-fl ux2-ap-rm'; f3.innerHTML = '<div class="hx-flw"></div>'; rmIn.placeholder = ' '; q(f3, '.hx-flw').appendChild(rmIn); q(f3, '.hx-flw').insertAdjacentHTML('beforeend', '<label>Remarks</label>'); g.appendChild(f3);
        stSel.addEventListener('change', function () { c.className = 'ux2-ap' + (stSel.value === 'Approved' ? ' ok' : stSel.value === 'Rejected' ? ' no' : ''); paint(); });
      } else {
        g.innerHTML = '<label class="hx-check ux2-ap-ck"><input type="checkbox" name="uxap_' + n + '"' + (st === 'Approved' ? ' checked disabled data-fix="1"' : '') + '> ' + esc(who.split(' ')[0]) + ' has approved</label>' + K.field('Approval date', K.inp('uxapd_' + n, st === 'Approved' && dt !== '-' ? dt : '', 'date', 'max="' + day + '"')) + '<div class="ux2-ap-rm">' + K.field('Remarks', K.inp('uxapr_' + n, rm === '-' ? '' : rm)) + '</div>';
      }
      box.appendChild(c);
    });
    var tw = q(m, '.ap-tw'); tw.after(box); tw.hidden = true;
    var help = qa(m, 'p.hx-help')[0]; if (help && send) help.textContent = 'Tick each person who has already approved, with the date. They approve one after another, so a person can be ticked only after the one before. The offer opens when all of them have approved.';
    function status(n) { var c = box.children[n], s = q(c, 'select'), k = q(c, 'input[type="checkbox"]'); return s ? s.value : k && k.checked ? 'Approved' : 'Pending'; }
    function paint() {
      var l = rows.map(function (r, n) { return status(n); });
      [].forEach.call(box.children, function (c, n) {
        var st = l[n], k = q(c, 'input[type="checkbox"]'); q(c, '.ux2-ap-s').innerHTML = chip(st, st === 'Approved' ? 'c-green' : st === 'Rejected' ? 'c-red' : 'c-amber'); c.classList.toggle('ok', st === 'Approved'); c.classList.toggle('no', st === 'Rejected');
        if (k && !k.dataset.fix) { var prev = n === 0 || l[n - 1] === 'Approved'; k.disabled = !prev; c.classList.toggle('lock', !prev && !k.checked); var d = q(c, '[name="uxapd_' + n + '"]'); if (k.checked && d && !d.value) d.value = day; }
      });
      var sm = q(m, '#ap-sum'); if (sm) sm.innerHTML = apSumHtml(l);
    }
    box.addEventListener('change', function (e) { var k = e.target; if (k.type === 'checkbox' && !k.checked) { var n = +k.name.split('_')[1]; for (var i = n + 1; i < rows.length; i++) { var x = q(box, '[name="uxap_' + i + '"]'); if (x && !x.dataset.fix) x.checked = false; } } paint(); });
    K.enhance(m); paint();
    if (send) {
      var ok0 = K.UI.mok;
      K.UI.mok = function () {
        var marks = rows.map(function (r, n) { var k = q(box, '[name="uxap_' + n + '"]'); return k && k.checked && !k.dataset.fix ? { d: (q(box, '[name="uxapd_' + n + '"]') || {}).value || day, r: ((q(box, '[name="uxapr_' + n + '"]') || {}).value || '').trim() } : null; });
        K.clearErr(md); var bad = marks.some(function (x) { return x && x.d > day; }); if (bad) { K.setErr(md, 'ap', 'An approval date cannot be in the future.'); return false; }
        var res = ok0 && ok0.apply(this, arguments); if (res === false) return res;
        var o = cid && (D().offers || []).find(function (x) { return x.cand === cid; }), c = cid && K.cand(cid);
        if (o && marks.some(Boolean)) {
          marks.forEach(function (x, n) { var y = o.chain[n]; if (!x || !y) return; y.done = true; y.status = 'Approved'; y.at = x.d; if (x.r) y.comment = x.r; (o.apHist = o.apHist || []).push({ at: new Date().toISOString(), by: 'HR', text: (y.step || 'Approval') + ': Approved' + (x.r ? ' (' + x.r + ')' : '') }); if (c) (c.history = c.history || []).push({ date: x.d, text: (y.step || 'Approval') + ' approved' }); });
          K.save(); setTimeout(function () { K.render(); }, 0);
        }
        return res;
      };
    }
  }

  /* ---------- 5. Interview form and feedback ---------- */
  function fbGrid(ov) {
    qa(ov, '.hx-sub,p,h4').filter(function (h) { return txt(h) === 'Feedback given by' && !h.dataset.ux2; }).forEach(function (h) {
      h.dataset.ux2 = '1'; var l = [], n = h.nextElementSibling; while (n && l.length < 2 && n.matches('.hx-field')) { l.push(n); n = n.nextElementSibling; }
      if (l.length === 2) { var g = document.createElement('div'); g.className = 'hx-grid2 ux2-fbg'; h.after(g); l.forEach(function (x) { x.classList.remove('sl-full'); g.appendChild(x); }); }
    });
  }

  /* ---------- 6. Onboarding board: no Set Properties in the column menu; Ticketed is Ticket Reservation ---------- */
  var REN = [[/\bTicketed\b/g, 'Ticket Reservation']];
  function rename(root) {
    if (!root) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && /^(OPTION|SELECT|TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), t, l = [];
    while ((t = w.nextNode())) if (/\bTicketed\b/.test(t.nodeValue)) l.push(t);
    l.forEach(function (x) { REN.forEach(function (r) { x.nodeValue = x.nodeValue.replace(r[0], r[1]); }); });
    qa(root, '.hx-kb:not(.ux-okb) [data-act="colMenu"]').forEach(function (b) { b.classList.add('ux2-hide'); });
  }

  /* ---------- 7. Add leave: the type list shows Annual Leave and Local Leave only ---------- */
  var LEAVE_OK = /^(annual|local)\s+leave$/i;
  function leaveTypes() {
    var open = qa(document, '[role="dialog"]').some(function (dg) { return /\b(Add|Apply|New) leave\b|Leave Type/i.test(txt(dg).slice(0, 300)); }); if (!open) return;
    qa(document, '[role="listbox"]').forEach(function (lb) {
      var os = qa(lb, '[role="option"]'); if (!os.some(function (o) { return /leave/i.test(txt(o)); })) return;
      os.forEach(function (o) { var ok = LEAVE_OK.test(txt(o)); o.style.display = ok ? '' : 'none'; o.setAttribute('aria-hidden', ok ? 'false' : 'true'); });
    });
  }

  /* ---------- 8. Asset details: people, service, cost and handover, each with its full history ---------- */
  function asset(tag) { return (D().assets || []).concat(D().deletedAssets || []).find(function (a) { return a.tag === tag; }); }
  function emp(id) { return (D().employees || []).find(function (e) { return e.id === id; }) || {}; }
  function ename(id) { return emp(id).name || id || '-'; }
  function cost(m) { return +m.act || 0; }
  function issuesOf(tag) { return (D().issues || []).filter(function (i) { return i.asset === tag; }); }
  function stays(tag) { var l = []; issuesOf(tag).forEach(function (i) { i.custodians.forEach(function (c) { l.push({ i: i, c: c }); }); }); return l.sort(function (x, y) { return x.c.from < y.c.from ? 1 : -1; }); }
  function holdersAt(tag, d) { var l = []; issuesOf(tag).forEach(function (i) { i.custodians.forEach(function (c) { if (c.from <= d && (!c.to || c.to >= d)) l.push(c); }); }); return l; }
  function parts(m) {
    if (m.bearer === 'Employee') return [{ emp: m.payer || m.by, share: 100 }];
    if (m.bearer === 'Shared employees') { if (m.splitSnapshot && m.splitSnapshot.length) return m.splitSnapshot; var h = holdersAt(m.asset, m.date), n = h.length || 1; return h.map(function (c, k) { return { emp: c.emp, share: Math.floor(100 / n) + (k === 0 ? 100 - Math.floor(100 / n) * n : 0) }; }); }
    return [];
  }
  function shareOf(m) { var t = cost(m), p = parts(m), left = Math.round(t * 100), out = p.map(function (x) { var v = Math.floor(t * x.share); left -= v; return { emp: x.emp, share: x.share, amt: v / 100 }; }); if (out.length) out[0].amt += left / 100; return out; }
  function paidBy(tag, c) { var t = 0; (D().maint || []).forEach(function (m) { if (m.asset !== tag || !cost(m) || m.date < c.from || (c.to && m.date > c.to)) return; shareOf(m).forEach(function (x) { if (x.emp === c.emp) t += x.amt; }); }); return Math.round(t * 100) / 100; }
  function mOf(tag) { return (D().maint || []).filter(function (m) { return m.asset === tag; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; }); }
  function mov(a) { return a.category !== 'Immovable'; }
  var MCOL = { Requested: 'c-amber', Approved: 'c-blue', 'In progress': 'c-purple', Completed: 'c-green', Closed: 'c-gray', Rejected: 'c-red', Cancelled: 'c-gray' };
  function nextDue(a) { if (!a.interval || a.unit !== 'days') return ''; var p = String(a.lastService || a.date).split('-'), d = new Date(+p[0], p[1] - 1, +p[2]); d.setDate(d.getDate() + +a.interval); return K.iso(d); }
  function card(h, sub, body, btn) { return '<div class="ux2-c"><div class="ux2-ch"><div><h3>' + h + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (btn || '') + '</div>' + body + '</div>'; }
  function link(act, tag, t) { return '<button type="button" class="ux2-lk" data-act="' + act + '" data-id="' + esc(tag) + '">' + t + '</button>'; }
  function stat(l) { return '<div class="ux2-st">' + l.map(function (x) { return '<div' + (x[2] ? ' class="' + x[2] + '"' : '') + '><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div>'; }

  function peopleCard(a) {
    var tag = a.tag, now = stays(tag).filter(function (x) { return !x.c.to; }), past = stays(tag).filter(function (x) { return x.c.to; }), m = mov(a);
    var body = now.length ? '<div class="ux2-pl">' + now.map(function (x) { var c = x.c, e = emp(c.emp), k = paidBy(tag, c), d = daysBetween(c.from, today()); return '<div class="ux2-p"><em>' + ini(ename(c.emp)) + '</em><span><b>' + esc(ename(c.emp)) + (x.i.primary === c.emp && now.length > 1 ? ' ' + chip('Primary', 'c-navy') : '') + '</b><small>' + esc([c.emp, e.dept, e.designation].filter(Boolean).join(' · ')) + '</small><small>Since ' + fmt(c.from) + ' · ' + d + (d === 1 ? ' day' : ' days') + (now.length > 1 ? ' · ' + (c.share || 0) + '% share' : '') + '</small></span><i class="' + (k ? 'pay' : '') + '"><small>Spent by them</small><b>' + money(k) + '</b></i></div>'; }).join('') + '</div>' : '<p class="ux2-none">' + (m ? 'Nobody has it right now.' : 'Nobody is staying here right now.') + '</p>';
    return card(m ? 'With employees now' : 'Staying here now', now.length + ' now · ' + past.length + ' before', body, link('ux2Hand', tag, 'Full history'));
  }
  function serviceCard(a) {
    var ms = mOf(a.tag), last = ms.filter(function (m) { return m.status === 'Completed' || m.status === 'Closed'; })[0], open = ms.filter(function (m) { return ['Requested', 'Approved', 'In progress'].indexOf(m.status) >= 0; }), dn = nextDue(a), left = dn ? daysBetween(today(), dn) * (dn < today() ? -1 : 1) : null;
    var nx = a.interval ? (a.unit === 'km' ? 'Every ' + a.interval + ' km' : fmt(dn) + (left < 0 ? ' ' + chip(-left + ' days overdue', 'c-red') : left <= 7 ? ' ' + chip(left === 0 ? 'Due today' : 'In ' + left + ' days', 'c-amber') : '')) : 'Not set';
    var body = stat([['Services done', ms.filter(function (m) { return m.status === 'Completed' || m.status === 'Closed'; }).length], ['Open requests', open.length, open.length ? 'warn' : ''], ['Last service', fmt(a.lastService || (last && (last.end || last.date)))], ['Next service', nx]]) +
      (ms.length ? '<div class="ux2-mini">' + ms.slice(0, 2).map(function (m) { return '<button type="button" data-act="mntView" data-id="' + esc(m.id) + '"><span><b>' + esc(m.type || 'Service') + '</b><small>' + fmt(m.date) + (m.vendor ? ' · ' + esc(m.vendor) : '') + '</small></span>' + chip(m.status, MCOL[m.status]) + '</button>'; }).join('') + '</div>' : '<p class="ux2-none">No service yet.</p>');
    return card('Service history', ms.length + (ms.length === 1 ? ' request' : ' requests'), body, link('ux2Svc', a.tag, 'Full history'));
  }
  function costCard(a) {
    var ms = mOf(a.tag).filter(cost), tot = 0, emps = 0; ms.forEach(function (m) { tot += cost(m); shareOf(m).forEach(function (x) { emps += x.amt; }); });
    var pct = a.cost ? tot / a.cost * 100 : 0;
    var body = '<p class="ux2-big"><b>' + money(tot) + '</b><span>spent on this asset' + (a.cost ? ' · ' + (pct > 0 && pct < 1 ? 'under 1' : Math.round(pct)) + '% of the ' + money(a.cost) + ' purchase cost' : '') + '</span></p><div class="ux2-bar"><u style="width:' + Math.min(100, pct) + '%"></u></div>' + stat([['Company paid', money(tot - emps)], ['Employees paid', money(emps)], ['Entries', ms.length]]);
    return card('Cost history', ms.length ? 'Last on ' + fmt(ms[0].date) : 'Nothing spent yet', body, link('ux2Cost', a.tag, 'Full history'));
  }
  window.HXSPLIT = shareOf; window.HXPAID = paidBy; window.HXDUE = nextDue;
  function assetPage(ov) {
    var N = window.HXASTHIST || {};
    var tag = ov.dataset.rec; if (!/^AST/.test(tag || '')) return; var a = asset(tag); if (!a) return;
    var cards = qa(ov, '.rec-lc,.rec-low > section').filter(function (s) { return !s.dataset.ux2; }), f = function (re) { return cards.find(function (s) { return re.test(txt(q(s, 'h3'))); }); };
    var w = f(/^(With employees now|Staying here now)$/), c = f(/^Cost so far$/), n = f(/^Next service$/); if (!w && !c && !n) return;
    [[w, N.people || peopleCard], [c, N.cost || costCard], [n, N.service || serviceCard]].forEach(function (x) { if (!x[0]) return; x[0].dataset.ux2 = '1'; x[0].classList.add('ux2-card'); x[0].innerHTML = x[1](a); });
  }
  /* ---------- Issue and return details: asset card, handover history, return / move-out history ---------- */
  function trnPage(ov) {
    var id = ov.dataset.rec; if (!/^TRN/.test(id || '')) return; var i = (D().issues || []).find(function (x) { return x.id === id; }); if (!i) return; var a = asset(i.asset) || {}, m = mov(a);
    var cards = qa(ov, '.rec-lc,.rec-low > section').filter(function (s) { return !s.dataset.ux2; }), f = function (re) { return cards.find(function (s) { return re.test(txt(q(s, 'h3'))); }); };
    var ca = f(/^Asset$/), ch = f(/^Handover$/), cr = f(/^(Return|Move out)$/); if (!ca && !ch && !cr) return;
    var ph = window.SLPhoto ? window.SLPhoto(a.tag) : '', h = i.custodians.filter(function (c) { return !c.to; }), r = i.custodians.filter(function (c) { return c.to; });
    if (ca) { ca.dataset.ux2 = '1'; ca.classList.add('ux2-card'); ca.innerHTML = card('Asset', esc(a.tag || i.asset), '<div class="ux2-ast">' + (ph || '<span class="ux2-ph"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 3-3 5 5"/></svg></span>') + '<span><b>' + esc(a.desc || a.type || i.asset) + '</b><small>' + esc([a.type, a.serial || a.reg || a.address].filter(Boolean).join(' · ')) + '</small><small>' + esc([a.company, a.site].filter(Boolean).join(' · ')) + '</small></span>' + chip(a.status || '-', a.status === 'Issued' || a.status === 'Occupied' ? 'c-blue' : 'c-green') + '</div>' + stat([['Condition now', esc(a.condition || '-')], ['Purchase cost', money(a.cost)], [m ? 'With' : 'Staying', h.length + (h.length === 1 ? ' person' : ' people')]]), link('astView', a.tag || i.asset, 'Open asset')); }
    if (ch) { ch.dataset.ux2 = '1'; ch.classList.add('ux2-card'); ch.innerHTML = card(m ? 'Handover history' : 'Move-in history', i.custodians.length + (i.custodians.length === 1 ? ' handover' : ' handovers'), '<ol class="ux2-tl">' + i.custodians.slice().sort(function (x, y) { return x.from < y.from ? 1 : -1; }).map(function (c) { var e = emp(c.emp); return '<li><i class="in"></i><span><b>' + (m ? 'Given to ' : 'Moved in: ') + esc(ename(c.emp)) + '</b><small>' + esc([c.emp, e.dept].filter(Boolean).join(' · ')) + '</small><small>' + fmt(c.from) + ' · ' + esc(c.cond || i.condition || 'condition not noted') + (c.until ? ' · expected back ' + fmt(c.until) : '') + '</small></span>' + (c.to ? chip(m ? 'Returned' : 'Moved out', 'c-gray') : chip(m ? 'With employee' : 'Staying', 'c-blue')) + '</li>'; }).join('') + '</ol>' + stat([['Accessories', esc(i.accessories || '-')], ['Acknowledged', i.ack ? fmt(i.ackDate) : 'Pending', i.ack ? '' : 'warn']]), link('ux2Hand', a.tag || i.asset, 'All transactions')); }
    if (cr) { cr.dataset.ux2 = '1'; cr.classList.add('ux2-card'); cr.innerHTML = card(m ? 'Return history' : 'Move-out history', r.length + ' of ' + i.custodians.length + (m ? ' returned' : ' moved out'), r.length ? '<ol class="ux2-tl">' + r.slice().sort(function (x, y) { return x.to < y.to ? 1 : -1; }).map(function (c) { var d = daysBetween(c.from, c.to); return '<li><i class="out"></i><span><b>' + (m ? 'Returned by ' : 'Moved out: ') + esc(ename(c.emp)) + '</b><small>' + fmt(c.to) + ' · kept ' + d + (d === 1 ? ' day' : ' days') + '</small><small>Condition: ' + esc(c.retCond || '-') + ' · spent ' + money(paidBy(i.asset, c)) + '</small></span>' + chip(c.retCond || 'Returned', c.retCond === 'Damaged' ? 'c-red' : 'c-gray') + '</li>'; }).join('') + '</ol>' : '<p class="ux2-none">' + (m ? 'Not returned yet.' : 'Nobody has moved out yet.') + '</p>'); }
  }

  /* full histories, each in a large window */
  function big(title, sub, body, foot) { K.modal(esc(title), '<p class="cpx-sub">' + sub + '</p>' + body, foot || '<button class="hx-btn pri" data-act="mclose">Close</button>'); var md = K.MD && q(K.MD, '.hx-modal'); if (md) md.classList.add('ux2-big-m'); }
  function tbl(h, rows, none) { return rows.length ? '<div class="sl-tbl ux2-tw"><table class="hx-table"><thead><tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' : '<p class="ux2-none">' + none + '</p>'; }
  A.ux2Svc = function (b) {
    var a = asset(b.dataset.id); if (!a) return; var ms = mOf(a.tag), done = ms.filter(function (m) { return m.status === 'Completed' || m.status === 'Closed'; }).length;
    big('Service history', esc((a.desc || a.type) + ' · ' + a.tag), stat([['Requests', ms.length], ['Done', done], ['Open', ms.length - done - ms.filter(function (m) { return /Rejected|Cancelled/.test(m.status); }).length], ['Interval', a.interval ? a.interval + ' ' + a.unit : 'Not set'], ['Next service', a.interval && a.unit === 'days' ? fmt(nextDue(a)) : a.interval ? 'By reading' : '-']]) +
      (ms.length ? '<div class="ux2-svc">' + ms.map(function (m) { var s = shareOf(m), t = cost(m) || +m.est || 0; return '<div class="ux2-sv"><div class="ux2-sv-h"><span><b>' + esc(m.type || 'Service') + '</b><small>' + esc(m.id) + ' · reported ' + fmt(m.date) + (m.by ? ' by ' + esc(ename(m.by)) : '') + '</small></span>' + chip(m.status, MCOL[m.status]) + '</div><p>' + esc(m.problem || 'No problem noted') + '</p>' + stat([['Vendor', esc(m.vendor || '-')], ['Work', m.start ? fmt(m.start) + (m.end ? ' – ' + fmt(m.end) : ' – ongoing') : '-'], [cost(m) ? 'Cost' : 'Estimate', t ? money(t) : '-'], ['Paid by', esc(m.bearer || 'Company') + (s.length ? ': ' + esc(s.map(function (x) { return ename(x.emp) + ' ' + money(x.amt); }).join(', ')) : '')]]) + '<div class="ux2-sv-f"><button type="button" class="hx-btn sm" data-act="ux2MntOpen" data-id="' + esc(m.id) + '">View and edit</button></div></div>'; }).join('') + '</div>' : '<p class="ux2-none">This asset has not been serviced yet.</p>'),
      '<button class="hx-btn" data-act="mclose">Close</button>' + (a.status === 'Disposed' || a.status === 'Written Off' ? '' : '<button class="hx-btn pri" data-act="ux2MntNew" data-id="' + esc(a.tag) + '">New service request</button>'));
  };
  A.ux2MntOpen = function (b) { K.closeModal(); setTimeout(function () { if (A.mntView) A.mntView({ dataset: { id: b.dataset.id } }); }, 0); };
  A.ux2MntNew = function (b) { K.closeModal(); setTimeout(function () { if (A.mntNewFor) A.mntNewFor({ dataset: { id: b.dataset.id } }); }, 0); };
  A.ux2Cost = function (b) {
    var a = asset(b.dataset.id); if (!a) return; var ms = mOf(a.tag).filter(function (m) { return cost(m) || +m.est; }), tot = 0, emps = 0, per = {};
    ms.forEach(function (m) { if (!cost(m)) return; tot += cost(m); shareOf(m).forEach(function (x) { emps += x.amt; per[x.emp] = (per[x.emp] || 0) + x.amt; }); });
    big('Cost history', esc((a.desc || a.type) + ' · ' + a.tag), stat([['Purchase cost', money(a.cost)], ['Spent so far', money(tot)], ['Company paid', money(tot - emps)], ['Employees paid', money(emps)]]) +
      (Object.keys(per).length ? '<p class="hx-sub">Who paid how much</p><div class="ux2-pl">' + Object.keys(per).map(function (k) { var e = emp(k); return '<div class="ux2-p"><em>' + ini(ename(k)) + '</em><span><b>' + esc(ename(k)) + '</b><small>' + esc([k, e.dept, e.designation].filter(Boolean).join(' · ')) + '</small></span><i class="pay"><small>Paid</small><b>' + money(per[k]) + '</b></i></div>'; }).join('') + '</div>' : '') +
      '<p class="hx-sub">Every cost</p>' + tbl(['Date', 'Request', 'Type', 'Vendor', 'Amount', 'Paid by', 'Who paid how much', 'Status'], ms.map(function (m) { var s = shareOf(m); return '<tr class="click" data-act="ux2MntOpen" data-id="' + esc(m.id) + '"><td>' + fmt(m.end || m.date) + '</td><td>' + esc(m.id) + '</td><td><b>' + esc(m.type || '-') + '</b></td><td>' + esc(m.vendor || '-') + '</td><td>' + (cost(m) ? money(cost(m)) : money(m.est) + ' <small>(estimate)</small>') + '</td><td>' + esc(m.bearer || 'Company') + '</td><td>' + (s.length ? s.map(function (x) { return chip(ename(x.emp) + ' · ' + money(x.amt), 'c-navy'); }).join(' ') : chip('Company · ' + money(cost(m) || m.est), 'c-gray')) + '</td><td>' + chip(m.status, MCOL[m.status]) + '</td></tr>'; }), 'Nothing has been spent on this asset yet.'));
  };
  A.ux2Hand = function (b) {
    var a = asset(b.dataset.id); if (!a) return; var m = mov(a), l = stays(a.tag), ev = [];
    l.forEach(function (x) { var c = x.c; ev.push({ d: c.from, t: (m ? 'Handed over to ' : 'Moved in: ') + ename(c.emp), s: [x.i.id, c.cond || x.i.condition, x.i.accessories ? 'with ' + x.i.accessories : ''].filter(Boolean).join(' · '), k: 'in' }); if (c.to) ev.push({ d: c.to, t: (m ? 'Returned by ' : 'Moved out: ') + ename(c.emp), s: [x.i.id, 'condition ' + (c.retCond || '-'), 'kept ' + daysBetween(c.from, c.to) + ' days'].join(' · '), k: 'out' }); });
    ev.sort(function (x, y) { return x.d < y.d ? 1 : -1; });
    big(m ? 'Handover and return history' : 'Move-in and move-out history', esc((a.desc || a.type) + ' · ' + a.tag),
      tbl(['Employee', 'Employee ID', 'Department', m ? 'Given on' : 'Moved in', m ? 'Returned on' : 'Moved out', 'Days', 'Condition out / back', 'Spent by them', 'Status'], l.map(function (x) { var c = x.c, e = emp(c.emp); return '<tr class="click" data-act="ux2TrnOpen" data-id="' + esc(x.i.id) + '"><td><b>' + esc(ename(c.emp)) + '</b></td><td>' + esc(c.emp) + '</td><td>' + esc(e.dept || '-') + '</td><td>' + fmt(c.from) + '</td><td>' + fmt(c.to) + '</td><td>' + daysBetween(c.from, c.to || today()) + '</td><td>' + esc((c.cond || x.i.condition || '-') + ' / ' + (c.retCond || '-')) + '</td><td>' + money(paidBy(a.tag, c)) + '</td><td>' + (c.to ? chip(m ? 'Returned' : 'Moved out', 'c-gray') : chip(m ? 'With employee' : 'Staying', 'c-blue')) + '</td></tr>'; }), 'It has not been given to anyone yet.') +
      (ev.length ? '<p class="hx-sub">Timeline</p><ol class="ux2-tl">' + ev.map(function (e) { return '<li><i class="' + e.k + '"></i><span><b>' + esc(e.t) + '</b><small>' + fmt(e.d) + ' · ' + esc(e.s) + '</small></span></li>'; }).join('') + '</ol>' : ''));
  };
  A.ux2TrnOpen = function (b) { K.closeModal(); setTimeout(function () { if (A.trnView) A.trnView({ dataset: { id: b.dataset.id } }); }, 0); };


  /* ---------- 9. Asset conditions: handover is New or Good; the asset's own condition is New, Good or Fair ---------- */
  function conds(ov) {
    qa(ov, 'select[name="condition"]').forEach(function (s) {
      var lab = txt(q(s.closest('.hx-field') || s.parentNode, 'label')), ok = /handover/i.test(lab) ? ['New', 'Good'] : /^Condition\s*\*?$/.test(lab) ? ['New', 'Good', 'Fair'] : null; if (!ok) return;
      if (/handover/i.test(lab) && s.options.length && ![].some.call(s.options, function (o) { return o.value === 'Good'; })) s.add(new Option('Good', 'Good')); var edit = /^Edit\b/.test(txt(q(ov, '.hx-dh h2,.hx-dh h3,.hx-drawer-h h2,.hx-drawer-h h3,h2,h3'))), cur = s.value, ch = false;
      [].slice.call(s.options).forEach(function (o) { if (!o.value || ok.indexOf(o.value) >= 0) return; if (edit && o.value === cur && s.dataset.uxKeep !== '0') { s.dataset.uxKeep = '1'; return; } o.remove(); ch = true; });
      if (ok.indexOf(s.value) < 0 && !s.dataset.uxKeep) { s.value = ok.indexOf('Good') >= 0 ? 'Good' : ok[0]; ch = true; }
      if (ch) K.enhance(ov);
    });
  }

  /* ---------- run after every draw ---------- */
  function tick() {
    var R = K.ROOT, O = K.OV;
    try { if (R) { expNav(R); board(R); rename(R); } } catch (e) { console.error('[UX2] page', e); }
    try { if (O) { conds(O); retField(O); vacOpt(O); openings(O); fbGrid(O); rename(O); assetPage(O); trnPage(O); } if (K.MD) { retField(K.MD); fbGrid(K.MD); rename(K.MD); apForm(K.MD); } } catch (e) { console.error('[UX2] form', e); }
    try { fitDd(); leaveTypes(); } catch (e) { console.error('[UX2] lists', e); }
  }
  var T = 0; new MutationObserver(function (l) { if (l.every(function (m) { return m.target.closest && m.target.closest('.ux2-pk'); })) return; clearTimeout(T); T = setTimeout(tick, 30); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', fitDd);
})();
