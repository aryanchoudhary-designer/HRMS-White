/* Recruitment UX add-on: Add vacancy on the hiring dashboard, vacancy form in two steps,
   reminders that can be edited, education step and last company in the candidate form,
   a check before a filled form is closed, edit for interviews, and the feedback card name.
   It only adds to hx-rec.js and works through window.__HXK and window.HXREC, so hx-rec.js stays as it is. */
(function () {
  'use strict';
  var K = window.__HXK, R = window.HXREC;
  if (!K || !R) { console.error('[Recruitment UX] core not loaded'); return; }
  var A = K.ACTIONS, esc = K.esc, field = K.field, inp = K.inp, sel = K.sel;
  var PEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg>';
  var BIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>';
  var ADD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function q(root, s) { return root && root.querySelector(s); }
  function qa(root, s) { return root ? [].slice.call(root.querySelectorAll(s)) : []; }
  function G() { return '<div class="hx-grid2">'; }
  function later(fn) { setTimeout(fn, 0); }

  /* ---------- 1. Hiring dashboard: New vacancy at the top right of the page, where the other pages have their main button ---------- */
  function dashBtn(root) {
    if (!q(root, '.rd-k')) return; var h = q(root, '.hx-head'); if (!h || q(h, '[data-act="vacNew"]')) return;
    var a = q(h, '.hx-actions'); if (!a) { a = document.createElement('div'); a.className = 'hx-actions'; h.appendChild(a); }
    if (K.ROUTE !== 'recruitment') return;
    a.insertAdjacentHTML('beforeend', '<button class="hx-btn pri" data-act="vacNew">+ New vacancy</button>');
  }

  /* ---------- 2. vacancy form in two steps: details, then reminders ---------- */
  var VS = ['Vacancy details', 'Reminders'], VF = null;
  function stepper(names, n) { return '<ol class="sl-steps ux-steps">' + names.map(function (x, i) { return '<li class="' + (i < n ? 'done' : i === n ? 'on' : '') + '"' + (i === n ? ' aria-current="step"' : '') + '><i></i><span>' + x + '</span></li>'; }).join('') + '</ol>'; }
  /* the same reminder block as everywhere else in the app */
  function remRow(r, del) { return '<div class="sl-rp-r" data-rem-row><div class="sl-rp-h"><span class="sl-rp-t">Reminder</span><button type="button" class="sl-bin" data-act="' + (del || 'recRemDel') + '" aria-label="Delete reminder">' + BIN + '</button></div><div class="sl-rp-g">' + field('Days before last date', inp('remDays', r.days, 'number', 'min="0"'), true) + field('Notify', sel('remTo', ['Owner + HR', 'Owner', 'HR'], r.to), true) + '</div></div>'; }
  function vacSteps(ov) {
    var b = q(ov, '.hx-drawer-b'), rem = q(b, '#rec-rem'); if (!rem || b.dataset.ux) return; b.dataset.ux = '1';
    var top = rem.previousElementSibling && rem.previousElementSibling.classList.contains('sl-rp-top') ? rem.previousElementSibling : null;
    var s0 = document.createElement('div'), s1 = document.createElement('div'); s0.className = s1.className = 'ux-st'; s0.dataset.ux = '0'; s1.dataset.ux = '1';
    [].slice.call(b.childNodes).forEach(function (n) { if (n !== rem && n !== top) s0.appendChild(n); });
    if (top) s1.appendChild(top); s1.appendChild(rem);
    b.innerHTML = stepper(VS, 0); b.appendChild(s0); b.appendChild(s1);
    var f = q(ov, '.hx-drawer-f'), cancel = q(f, '.hx-btn:not(.pri)'), save = q(f, '[data-act="vacSave"]'); if (!save) return;
    VF = { ov: ov, n: 0, back: cancel ? cancel.dataset.act : 'close', last: save.textContent };
    if (cancel) cancel.dataset.act = 'uxVacBack'; save.dataset.act = 'uxVacNext';
    K.enhance(ov); vacShow(0);
  }
  function vacShow(n) {
    var o = VF.ov; VF.n = n; qa(o, '.ux-st').forEach(function (d) { d.hidden = +d.dataset.ux !== n; });
    var st = q(o, '.ux-steps'); if (st) st.outerHTML = stepper(VS, n);
    var f = q(o, '.hx-drawer-f'), c = q(f, '[data-act="uxVacBack"]'), s = q(f, '[data-act="uxVacNext"]');
    if (c) c.textContent = n ? 'Back' : VF.back === 'vfBack' ? 'Back' : 'Cancel'; if (s) s.textContent = n ? VF.last : 'Next';
    q(o, '.hx-drawer-b').scrollTop = 0;
  }
  var VREQ = [['name', 'Vacancy name'], ['company', 'Hiring company'], ['site', 'Site / Plant'], ['dept', 'Department'], ['sub', 'Sub-Department'], ['desc', 'Description'], ['owner', 'Vacancy owner'], ['lastDate', 'Last date (closing date)']];
  A.uxVacBack = function (b) { if (VF && VF.n) return vacShow(0); b.dataset.act = VF ? VF.back : 'close'; b.click(); };
  A.uxVacNext = function (b) {
    var o = VF.ov;
    if (VF.n === 0) {
      var f = K.formData(q(o, '.ux-st[data-ux="0"]')), ok = true; K.clearErr(o);
      VREQ.forEach(function (p) { if (!String(f[p[0]] || '').trim()) { K.setErr(o, p[1], 'Required'); ok = false; } });
      if (!(parseInt(f.openings, 10) >= 1)) { K.setErr(o, 'No. of openings', 'Enter at least 1'); ok = false; }
      if (!ok) { var e = qa(o, '.hx-err').find(function (x) { return x.textContent; }); if (e) e.parentNode.scrollIntoView({ block: 'center' }); return; }
      return vacShow(1);
    }
    b.dataset.act = 'vacSave'; A.vacSave(b); if (document.contains(o)) { b.dataset.act = 'uxVacNext'; if (qa(q(o, '.ux-st[data-ux="0"]'), '.hx-err').some(function (x) { return x.textContent; })) vacShow(0); }
  };

  /* ---------- 3. vacancy reminders: an edit form where every reminder can be changed, added or deleted ---------- */
  function vacRemPen(ov) {
    var id = ov.dataset.rec, v = id && K.vac(id); if (!v) return;
    qa(ov, '.rec-th').forEach(function (h) {
      var t = q(h, 'h3'); if (!t || t.textContent.trim() !== 'Reminders' || q(h, '[data-act="uxRemEdit"]') || v.status === 'Closed') return;
      var add = q(h, '[data-act="remindMe"]'), pen = '<button type="button" class="cpx-pen" data-act="uxRemEdit" data-id="' + v.id + '" aria-label="Edit reminders" title="Edit reminders">' + PEN + '</button>';
      if (add) { add.insertAdjacentHTML('beforebegin', '<span class="ux-th-r">' + pen); var w = q(h, '.ux-th-r'); w.appendChild(add); } else h.insertAdjacentHTML('beforeend', pen);
    });
  }
  function cusRow(r) { return '<div class="sl-rp-r" data-cus-row><div class="sl-rp-h"><span class="sl-rp-t">Reminder</span><button type="button" class="sl-bin" data-act="uxRowDel" aria-label="Delete reminder">' + BIN + '</button></div><div class="sl-rp-g">' + field('Date', inp('cusDate', r.date, 'date'), true) + field('Note', inp('cusNote', r.note), true) + '</div></div>'; }
  A.uxRemEdit = function (b) {
    var v = K.vac(b.dataset.id); if (!v) return;
    K.modal('Edit reminders', '<p class="cpx-sub">' + esc(v.name) + ' · last date ' + esc(K.fmt(v.lastDate)) + '</p>' +
      '<div class="sl-rp-top"><p class="hx-sub">Before the last date</p><button type="button" class="sl-add" data-act="uxRemRow" aria-label="Add reminder">' + ADD + '</button></div><div class="sl-rp ux-rp" id="ux-rem">' + (v.reminders || []).map(function (r) { return remRow(r, 'uxRowDel'); }).join('') + '</div>' +
      '<div class="sl-rp-top"><p class="hx-sub">On a date</p><button type="button" class="sl-add" data-act="uxCusRow" aria-label="Add dated reminder">' + ADD + '</button></div><div class="sl-rp ux-rp" id="ux-cus">' + (v.custom || []).map(cusRow).join('') + '</div><span class="hx-err" data-err="ux-rem"></span>',
      '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    var md = K.MD; q(md, '.hx-modal').classList.add('ux-remm'); empties(md);
    K.UI.mok = function () {
      K.clearErr(md); var ok = true;
      var rem = qa(md, '#ux-rem [data-rem-row]').map(function (r) { var d = q(r, '[name="remDays"]').value; if (d === '' || +d < 0) { ok = false; } return { days: +d || 0, to: q(r, '[name="remTo"]').value }; });
      var cus = qa(md, '#ux-cus [data-cus-row]').map(function (r) { var d = q(r, '[name="cusDate"]').value, n = q(r, '[name="cusNote"]').value.trim(); if (!d || !n) ok = false; return { date: d, note: n }; });
      if (!ok) { K.setErr(md, 'ux-rem', 'Fill the days, date and note of every reminder, or delete the empty one.'); return false; }
      v.reminders = rem; v.custom = cus; K.audit('Edited reminders of ' + v.id); K.save(); K.render(); later(function () { R.view(v.id); }); K.toast('Reminders saved');
    };
  };
  function empties(md) { ['#ux-rem', '#ux-cus'].forEach(function (s) { var l = q(md, s); if (!l) return; var e = q(l, '.ux-none'); var n = qa(l, '.sl-rp-r').length; if (!n && !e) l.insertAdjacentHTML('beforeend', '<p class="ux-none">None yet. Use + to add one.</p>'); if (n && e) e.remove(); }); }
  A.uxRemRow = function () { var l = q(K.MD, '#ux-rem'); l.insertAdjacentHTML('beforeend', remRow({ days: 1, to: 'Owner + HR' }, 'uxRowDel')); empties(K.MD); K.enhance(K.MD); };
  A.uxCusRow = function () { var l = q(K.MD, '#ux-cus'); l.insertAdjacentHTML('beforeend', cusRow({ date: K.iso(K.today()), note: '' })); empties(K.MD); K.enhance(K.MD); };
  A.uxRowDel = function (b) { var md = b.closest('.hx-modal-wrap'); b.closest('.sl-rp-r').remove(); if (md) empties(md); };

  /* ---------- 4. candidate form: an Education step as the 2nd step, and the last company in CV and experience ---------- */
  var LEVELS = [['s10', '10th (Secondary school)', 'School', 'Board'], ['s12', '12th (Higher secondary)', 'School / College', 'Board'], ['dip', 'Diploma', 'Institute', 'Board / University'], ['ug', 'Graduation', 'College', 'University'], ['pg', 'Post graduation', 'College', 'University']];
  var CSN = ['Personal', 'Education', 'CV and experience', 'Salary'], CX = null;
  function eduHtml(e) {
    e = e || {};
    return LEVELS.map(function (l) {
      var x = e[l[0]] || {};
      return '<div class="ux-edu"><p class="hx-sub">' + l[1] + '</p>' + G() + field(l[2], inp('e_' + l[0] + '_inst', x.inst)) + field(l[3], inp('e_' + l[0] + '_board', x.board)) + '</div>' + G() + field(l[0] === 's10' ? 'Medium of study' : 'Stream / Specialisation', inp('e_' + l[0] + '_stream', x.stream)) + field('Year of passing', inp('e_' + l[0] + '_year', x.year, 'number', 'min="1950" max="2100"')) + '</div>' + G() + field('Percentage / CGPA', inp('e_' + l[0] + '_score', x.score)) + field('Mode', sel('e_' + l[0] + '_mode', ['Full time', 'Part time', 'Distance'], x.mode, 'Select')) + '</div></div>';
    }).join('') + '<div class="ux-edu"><p class="hx-sub">Other</p>' + field('Certifications and courses', K.ta('e_cert', e.cert)) + '</div>';
  }
  function jobHtml(j) {
    j = j || {};
    return '<p class="hx-sub ux-sub">Last company</p>' + G() + field('Company name', inp('j_company', j.company)) + field('Designation', inp('j_role', j.role)) + '</div>' + G() + field('From', inp('j_from', j.from, 'date')) + field('To', inp('j_to', j.to, 'date')) + '</div>' + G() + window.HXCC.field('j_cur', j.cur || window.HXCUR.cur(K.UI.candEditing)) + window.HXCC.pay('Last drawn salary', 'j_salary', j.salary, 'j_cur', j.cur || window.HXCUR.cur(K.UI.candEditing)) + '</div>' + '<div style="grid-column:1/-1">' + field('Location', inp('j_loc', j.loc)) + '</div>' + field('Responsibilities', K.ta('j_duties', j.duties)) + field('Reason for leaving', inp('j_reason', j.reason));
  }
  function candSteps(ov) {
    var b = q(ov, '.hx-drawer-b'); if (!b || b.dataset.ux || !q(ov, '[data-act="csNext"]')) return; b.dataset.ux = '1';
    var c = K.UI.candEditing, s0 = q(b, '.rec-st[data-st="0"]'), s1 = q(b, '.rec-st[data-st="1"]'); if (!s0 || !s1) return;
    var ed = document.createElement('div'); ed.className = 'ux-edst'; ed.hidden = true; ed.innerHTML = eduHtml(c && c.edu);
    /* the old free-text education field goes to the Education step */
    var old = q(s0, '[name="education"]'), fw = old && old.closest('.hx-field, .hx-flw'); if (fw) { var w = document.createElement('div'); w.className = 'ux-edu'; w.innerHTML = '<p class="hx-sub">Education notes</p>'; w.appendChild(fw); ed.appendChild(w); }
    s0.parentNode.insertBefore(ed, s1);
    s1.insertAdjacentHTML('beforeend', jobHtml(c && c.lastJob));
    CX = { ov: ov, n: 0 }; K.enhance(ov); candShow();
  }
  function candShow() {
    var o = CX.ov, st = q(o, '.sl-steps'); if (st) st.outerHTML = stepper(CSN, CX.n);
    var ed = q(o, '.ux-edst'), cv = q(o, '.rec-st[data-st="1"]'); if (CX.n === 1) { qa(o, '.rec-st').forEach(function (d) { d.hidden = true; }); ed.hidden = false; } else { ed.hidden = true; }
    var bk = q(o, '[data-act="csBack"]'), nx = q(o, '[data-act="csNext"]'); if (CX.n === 1 && bk) { bk.textContent = 'Back'; nx.textContent = 'Next'; }
    if (CX.n === 2 && cv) cv.hidden = false;
    /* the last drawn salary, with its currency, is the current salary until another one is typed */
    if (CX.n === 3) { var ls = q(o, '[name="j_salary"]'), cs = q(o, '[name="curSal"]'), lc = q(o, '[name="j_cur"]'), cc = q(o, '[name="curCur"]'); if (ls && cs && cc && ls.value && (!cs.value || cs.dataset.auto === cs.value)) { cs.value = cs.dataset.auto = ls.value; cc.value = lc.value; cc.dispatchEvent(new Event('change', { bubbles: true })); K.enhance(o); } }
    q(o, '.hx-drawer-b').scrollTop = 0;
  }
  function visible(o) { var v = qa(o, '.rec-st').find(function (d) { return !d.hidden; }); return v ? +v.dataset.st : -1; }
  var next0 = A.csNext, back0 = A.csBack;
  A.csNext = function () {
    if (!CX || !document.contains(CX.ov) || CX.ov !== K.OV) return next0.apply(this, arguments);
    var o = CX.ov;
    if (CX.n === 0) { next0.apply(this, arguments); if (document.contains(o) && visible(o) === 1) { CX.n = 1; candShow(); } return; }
    if (CX.n === 1) { CX.n = 2; return candShow(); }
    var before = visible(o); next0.apply(this, arguments); if (!document.contains(o)) return;
    var now = visible(o); CX.n = now === 2 ? 3 : now === 1 ? 2 : now === 0 ? 0 : CX.n; candShow();
  };
  A.csBack = function () {
    if (!CX || !document.contains(CX.ov) || CX.ov !== K.OV) return back0.apply(this, arguments);
    var o = CX.ov;
    if (CX.n === 2) { CX.n = 1; return candShow(); }
    if (CX.n === 1) { back0.apply(this, arguments); CX.n = 0; return candShow(); }
    if (CX.n === 3) { back0.apply(this, arguments); CX.n = 2; return candShow(); }
    return back0.apply(this, arguments);
  };
  function extras(o) {
    var f = K.formData(q(o, '.hx-drawer-b')), e = {}, j = {}, any = function (x) { return Object.keys(x).some(function (k) { return String(x[k] || '').trim(); }); };
    LEVELS.forEach(function (l) { var x = {}; ['inst', 'board', 'stream', 'year', 'score', 'mode'].forEach(function (k) { x[k] = f['e_' + l[0] + '_' + k] || ''; }); if (any(x)) e[l[0]] = x; });
    if ((f.e_cert || '').trim()) e.cert = f.e_cert.trim();
    ['company', 'role', 'from', 'to', 'salary', 'loc', 'duties', 'reason'].forEach(function (k) { j[k] = f['j_' + k] || ''; });
    var job = any(j) ? j : null; if (job) job.cur = f.j_cur || 'USD'; return { edu: e, job: job };
  }
  var save0 = A.candSave;
  A.candSave = function () {
    var o = K.OV, x = o && q(o, '.ux-edst') ? extras(o) : null;
    if (x) { var prev = K.UI.candSaved; K.UI.candSaved = function (t) { if (t) { t.edu = x.edu; t.lastJob = x.job; K.save(); } if (prev) prev(t); }; }
    var r = save0.apply(this, arguments);
    /* when a check stopped the save, nothing is kept for later */
    if (x && o && document.contains(o) && !K.MD) K.UI.candSaved = null;
    return r;
  };
  /* education and last company on the candidate page */
  function candDetails(ov) {
    var id = ov.dataset.rec, c = id && K.cand(id); if (!c || q(ov, '.ux-cedu')) return;
    var h = qa(ov, '.rec-th h3').find(function (x) { return x.textContent.trim() === 'Candidate details'; }); if (!h) return;
    var kv = h.closest('.rec-th').nextElementSibling; if (!kv) return;
    var e = c.edu || {}, rows = LEVELS.filter(function (l) { return e[l[0]]; }).map(function (l) { var x = e[l[0]]; return '<div><span>' + l[1] + '</span><b>' + esc([x.inst, x.board, x.stream, x.year, x.score].filter(Boolean).join(' · ') || '-') + '</b></div>'; });
    if (e.cert) rows.push('<div><span>Certifications</span><b>' + esc(e.cert) + '</b></div>');
    var j = c.lastJob, jr = j ? [['Last company', j.company], ['Designation', j.role], ['Period', [j.from && K.fmt(j.from), j.to && K.fmt(j.to)].filter(Boolean).join(' to ')], ['Last drawn salary', j.salary ? K.money(j.salary, j.cur || window.HXCUR.cur(c)) : ''], ['Location', j.loc], ['Reason for leaving', j.reason]].filter(function (x) { return x[1]; }) : [];
    if (!rows.length && !jr.length) return;
    kv.insertAdjacentHTML('afterend', '<div class="ux-cedu">' + (rows.length ? '<p class="hx-sub">Education</p><div class="hx-kv">' + rows.join('') + '</div>' : '') + (jr.length ? '<p class="hx-sub">Last company</p><div class="hx-kv">' + jr.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' : '') + '</div>');
  }

  /* ---------- 5. interviews: edit a scheduled interview ---------- */
  function intBy(id) { return K.DB.interviews.find(function (x) { return x.id === id; }); }
  var EI = null;
  function editInt(i) {
    if (!i) return; EI = { i: i, at: i.at, st: i.status }; R.intForm(i);
    later(function () { var o = K.OV; if (!o) return; var t = q(o, '.hx-dtitle'), s = q(o, '[data-act="intSave"]'); if (t) t.textContent = 'Edit interview'; if (s) s.textContent = 'Save changes'; o.dataset.uxEdit = i.id; });
  }
  var intSave0 = A.intSave;
  A.intSave = function () {
    var o = K.OV, ed = o && o.dataset.uxEdit && EI && EI.i.id === o.dataset.uxEdit ? EI : null;
    var r = intSave0.apply(this, arguments);
    if (ed && !document.contains(o)) { if (ed.i.at === ed.at) ed.i.status = ed.st; K.save(); K.render(); qa(document, '.hx-toast').forEach(function (t) { t.textContent = 'Interview updated'; }); EI = null; }
    return r;
  };
  A.uxIntEdit = function (b) { editInt(intBy(b.dataset.id)); };
  /* the pen on the interview page edits; Reschedule stays in the menus */
  var res0 = A.intRes;
  A.intRes = function (b) { var i = intBy(b.dataset.id); if (i && /cheduled/.test(i.status)) return editInt(i); return res0 && res0.apply(this, arguments); };
  function addMenu(label, fn, after) {
    var ms = document.querySelectorAll('.hx-menu'), m = ms[ms.length - 1]; if (!m) return; var ref = m.querySelector('button'); if (!ref) return;
    var nb = ref.cloneNode(false); nb.className = ''; nb.textContent = label; nb.removeAttribute('data-i'); nb.addEventListener('click', function (ev) { ev.stopPropagation(); m.remove(); fn(); }, true);
    var at = after && [].find.call(m.querySelectorAll('button'), function (x) { return x.textContent.trim() === after; }); if (at && at.nextSibling) m.insertBefore(nb, at.nextSibling); else if (at) m.appendChild(nb); else m.insertBefore(nb, m.firstChild);
    fitMenus();
  }
  ['irMenu', 'intMenu'].forEach(function (k) {
    var o = A[k]; if (!o) return;
    A[k] = function (b) { var r = o.apply(this, arguments), i = intBy(b.dataset.id); if (i && /cheduled/.test(i.status)) addMenu('Edit interview', function () { editInt(i); }, 'View interview details'); return r; };
  });

  /* ---------- 6. one name for feedback: "Give feedback" and the card "Feedback so far", with Edit ---------- */
  function fbCard(ov) {
    var id = ov.dataset.rec, c = /^INT/.test(id || '') ? K.cand((intBy(id) || {}).cand) : K.cand(id); if (!c) return;
    qa(ov, '.rec-lh h3').forEach(function (h) {
      if (h.textContent.trim() !== 'Rating so far') return; h.textContent = 'Feedback so far';
      qa(h.closest('section') || h.parentNode.parentNode, '.rec-none2 p').forEach(function (p) { if (/^Ratings show here/.test(p.textContent)) p.textContent = 'Feedback and ratings show here after the first round.'; });
      var l = K.DB.interviews.filter(function (x) { return x.cand === c.id && (x.feedback || []).length; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; })[0];
      if (l && !q(h.parentNode, '[data-act="intFbEdit"]')) h.parentNode.insertAdjacentHTML('beforeend', '<span class="ux-lh-r">' + (q(h.parentNode, 'em') ? '' : '') + '<button type="button" data-act="intFbEdit" data-id="' + l.id + '" title="Edit the ' + esc(l.round) + ' round feedback">Edit</button></span>');
      var em = q(h.parentNode, 'em'), sp = q(h.parentNode, '.ux-lh-r'); if (em && sp) sp.insertBefore(em, sp.firstChild);
    });
  }

  /* ---------- 6b. buttons on the cards: give feedback when a round is over, schedule the next interview ---------- */
  function cardBtns(ov) {
    var id = ov.dataset.rec, c = /^INT/.test(id || '') ? K.cand((intBy(id) || {}).cand) : K.cand(id); if (!c) return;
    var mine = K.DB.interviews.filter(function (x) { return x.cand === c.id; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var op = mine.find(function (x) { return /cheduled/.test(x.status); });
    /* the round to rate: the latest one that is not cancelled and has no feedback yet */
    var due = mine.find(function (x) { return x.status !== 'Cancelled' && x.status !== 'Non-Applicable' && !(x.feedback || []).length; });
    var stop = ['Rejected', 'Backed off'].indexOf(c.status) >= 0;
    qa(ov, '.rec-lh h3').forEach(function (h) {
      var t = h.textContent.trim(), lh = h.parentNode, sec = lh.parentNode, none = q(sec, '.rec-none2');
      if (t === 'Feedback so far' && due && !q(sec, '[data-act="intFb"]')) {
        if (none) none.insertAdjacentHTML('beforeend', '<button type="button" class="hx-btn" data-ux-fb data-act="intFb" data-id="' + due.id + '">Give feedback</button>');
        else if (new Date(due.at) < new Date()) { var r = q(lh, '.ux-lh-r'); if (!r) { lh.insertAdjacentHTML('beforeend', '<span class="ux-lh-r"></span>'); r = q(lh, '.ux-lh-r'); } r.insertAdjacentHTML('afterbegin', '<button type="button" data-ux-fb data-act="intFb" data-id="' + due.id + '">Give feedback</button>'); }
      }
      if (t === 'Interview rounds' && !stop) {
        /* no round yet: the button sits under the text, like the vacancy page; with rounds: "+ Next round" in the heading */
        if (none && !q(none, '[data-act="intNewFor"]')) none.insertAdjacentHTML('beforeend', '<button type="button" class="hx-btn" data-act="intNewFor" data-id="' + c.id + '">Schedule interview</button>');
        if (!none && !q(lh, '[data-act="intNewFor"]')) lh.insertAdjacentHTML('beforeend', '<button type="button" data-act="intNewFor" data-id="' + c.id + '">+ Add rounds</button>');
      }
    });
    /* a secondary Schedule interview button at the top of every candidate and interview page */
    var f = q(ov, '.hx-drawer-f'), ph = q(ov, '.sl-ph'); if (!f && ph) { f = document.createElement('div'); f.className = 'hx-drawer-f'; ph.appendChild(f); }
    if (f && !stop && !q(f, '[data-act="intNewFor"]')) f.insertAdjacentHTML('afterbegin', '<button type="button" class="hx-btn" data-act="intNewFor" data-id="' + c.id + '">Schedule interview</button>');
  }

  /* ---------- 6c. a menu always stays on the screen, above the dock ---------- */
  function fitMenus() {
    qa(document, '.hx-menu').forEach(function (m) {
      if (m.dataset.uxFit === String(m.children.length)) return; m.dataset.uxFit = String(m.children.length);
      var h = m.offsetHeight, top = parseFloat(m.style.top) || m.getBoundingClientRect().top, max = innerHeight - h - 12;
      if (top > max) { var a = m.dataset.uxA ? +m.dataset.uxA : null; m.style.top = Math.max(8, a != null && a - h - 6 >= 8 ? a - h - 6 : max) + 'px'; }
      m.style.maxHeight = (innerHeight - 16) + 'px'; m.style.overflowY = 'auto';
    });
  }
  /* remember where the click was, so a long menu opens above the button */
  document.addEventListener('mousedown', function (e) { var b = e.target.closest && e.target.closest('.hx-dots, .ir-dots, [data-act$="Menu"]'); LASTA = b ? b.getBoundingClientRect().top : null; }, true);
  var LASTA = null;
  new MutationObserver(function (l) { l.forEach(function (x) { [].forEach.call(x.addedNodes, function (n) { if (n.classList && n.classList.contains('hx-menu') && LASTA != null) n.dataset.uxA = LASTA; }); }); fitMenus(); }).observe(document.body, { childList: true });

  /* ---------- 6d. Decision and offer as a kanban, in the same style as Onboarding; the left menu stays as it is ---------- */
  var OSTG = [['ready', 'Ready to send'], ['appr', 'Approval'], ['sel', 'Offer Accepted'], ['stop', 'Not Hired']], OFC = {};
  var APN = { 'HR review': 'HR approval', 'Technical panel': 'Technical approval', 'Final management': 'Management approval' };
  function shortN(n) { return String(n || '').replace(/\s*\(.*$/, ''); }
  function ini(n) { return esc(String(n || '').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()); }
  /* which stage a candidate is in: the same rules as the Decision and offer list */
  function stageOf(c) {
    var D = K.DB, o = (D.offers || []).find(function (x) { return x.cand === c.id; }), mine = D.interviews.filter(function (i) { return i.cand === c.id && i.status !== 'Cancelled'; });
    var done = mine.filter(function (i) { return i.status === 'Completed'; }), fb = done.some(function (i) { return (i.feedback || []).length; }), op = mine.some(function (i) { return /cheduled/.test(i.status); });
    if (!fb && !c.intSkip && c.status !== 'Selected') return null;
    var cs = (D.cases || []).find(function (x) { return x.cand === c.id; }), ch = o ? o.chain || [] : [], anyA = ch.some(function (x) { return x.done; }), allA = !!ch.length && ch.every(function (x) { return x.done; }), acc = !!(o && o.status === 'Accepted');
    var join = !!(cs && cs.stage === 'Joined' && !cs.exception), seld = c.status === 'Selected', stop = ['Rejected', 'Backed off'].indexOf(c.status) >= 0;
    var p = join ? 6 : seld ? 5 : allA && acc ? 4 : allA ? 3 : anyA || c.intDone ? 2 : mine.length || c.status !== 'New' ? 1 : 0;
    if (stop) { p = allA ? 3 : anyA || c.intDone ? 2 : mine.length ? 1 : 0; return { k: 'stop', o: o, cs: cs, now: c.status + (c.reason ? ': ' + c.reason : '') }; }
    if (p >= 5) return { k: 'sel', o: o, cs: cs, now: cs ? (cs.exception ? 'Onboarding stopped: ' + cs.exception : 'Onboarding: ' + cs.stage) : 'Offer Accepted' };
    if (o && o.apWait) { var ad = ch.filter(function (x) { return x.done; }).length; return { k: 'ready', o: o, cs: cs, now: allA ? 'All approved, submit to move on' : ad ? ad + ' of ' + ch.length + ' approved' : 'Interviews done, send for approval' }; }
    if (p >= 3) return { k: 'offer', o: o, cs: cs, now: p === 4 ? 'Candidate accepted, move to Offer Accepted' : !o.status ? 'Approved, offer not issued yet' : o.status === 'Declined' ? 'The candidate declined the offer' : 'Offer ' + o.status.toLowerCase() };
    if (p === 2 && c.intSkip && !anyA) return { k: 'ready', o: o, cs: cs, now: 'Interview skipped, send for approval' };
    if (p === 2) { var n = ch.find(function (x) { return !x.done; }) || { step: 'HR review', by: 'Sanya Patel (HR)' }; return { k: 'appr', o: o, cs: cs, now: (APN[n.step] || n.step) + ' · ' + shortN(n.by) }; }
    if (p === 1 && !op && done.length) return { k: 'ready', o: o, cs: cs, now: 'Interviews done, send for approval' };
    return null;
  }
  function ring(f) { var R = 8, L = 2 * Math.PI * R; return '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="' + R + '" fill="none" stroke="#dfe5f1" stroke-width="2.6"/>' + (f > 0 ? '<circle cx="11" cy="11" r="' + R + '" fill="none" stroke="' + (f >= 1 ? '#15803d' : '#253555') + '" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="' + (L * Math.min(1, f)).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 11 11)"/>' : '') + '</svg>'; }
  function offCard(c, x) {
    var v = K.vac(c.vacancy) || {}, r = 0, n = 0, o = x.o, ch = o ? o.chain || [] : [], dn = ch.filter(function (y) { return y.done; }).length;
    K.DB.interviews.forEach(function (i) { if (i.cand === c.id) (i.feedback || []).forEach(function (f) { (f.r || []).forEach(function (y) { r += +y || 0; n++; }); }); });
    var tone = { sel: 'green', stop: 'red', appr: 'amber', offer: 'blue', ready: 'amber' }[x.k];
    var when = (c.history && c.history.length ? c.history[c.history.length - 1].date : c.statusDate) || '';
    var own = v.owner || 'Sanya Patel (HR)', ownS = own.replace(/\s*\(.*\)/, '');
    var prog = x.k === 'appr' ? [dn / 3, dn + '/3 approved'] : x.k === 'offer' ? [o && o.status === 'Accepted' ? 1 : o && o.status ? .66 : .33, o && o.status ? o.status : 'To issue'] : x.k === 'sel' ? [1, 'Done'] : x.k === 'stop' ? [0, c.status] : dn ? [dn / 3, dn + '/3 approved'] : [0, 'To send'];
    return '<div class="hx-kcard ux-ocard" data-act="offerOpen" data-id="' + c.id + '"><div class="hx-kcard-top"><span class="hx-kdate">' + esc(when ? K.fmt(when) : '') + '</span>' + (n ? '<span class="hx-kt gray">★ ' + (r / n).toFixed(1) + '</span>' : '') + '</div>' +
      '<div class="hx-kwho"><span class="hx-kav">' + ini(K.cname(c)) + '</span><span><span class="hx-kname">' + esc(K.cname(c)) + '</span><span class="hx-krole">' + esc(v.position || v.name || 'Unlinked') + '</span></span></div>' +
      '<div class="hx-ktags"><span class="hx-kt gray">' + esc(v.dept || c.id) + '</span>' + (o && o.salary ? '<span class="hx-kt blue">' + esc(K.money(o.salary, window.HXCUR.offer(c))) + '</span>' : (v.site ? '<span class="hx-kt blue">' + esc(String(v.site).split(' ')[0]) + '</span>' : '')) + '<span class="hx-kt ' + tone + '" title="' + esc(x.now) + '">' + esc(x.now) + '</span>' + (c.mgmt ? '<span class="hx-kt gray">Selected by management</span>' : c.intSkip && !/skipped/.test(x.now) ? '<span class="hx-kt gray">Interview skipped</span>' : '') + '</div>' +
      '<div class="ux-kf"><span class="ux-kf-o"><span class="hx-kav sm">' + ini(ownS) + '</span><span><small>Owner</small><b>' + esc(ownS) + '</b></span></span><span class="ux-kf-p">' + ring(prog[0]) + '<span>' + esc(prog[1]) + '</span></span><button type="button" class="ux-kf-m" data-act="offerMenu" data-id="' + c.id + '" aria-label="Actions"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div></div>';
  }
  var OFQ = {}, OFO = {};
  A.uxOfCol = function (b) { var k = b.dataset.col; OFC[k] = !OFC[k]; K.render(); };
  A.uxOfQ = function (b) {
    var k = b.dataset.col; K.khOut(b, function () { OFO[k] = !b.closest('.hx-kh-o'); if (!OFO[k]) OFQ[k] = ''; OFO.just = OFO[k] ? k : ''; K.render(); OFO.just = ''; var n = K.ROOT && q(K.ROOT, (OFO[k] ? '[data-inp="uxofq"]' : '[data-act="uxOfQ"]') + '[data-col="' + k + '"]'); if (n) n.focus({ preventScroll: true }); });
  };
  K.INPUTS.uxofq = function (t) { var k = t.dataset.col, p = t.selectionStart; OFQ[k] = t.value; K.render(); var n = K.ROOT && q(K.ROOT, '[data-inp="uxofq"][data-col="' + k + '"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } };
  function offerKanban(first) {
    var box = document.createElement('div'); box.innerHTML = first; var sec = q(box, '.hx-sec-b'); if (!sec) return first;
    var tb = q(box, '.hx-toolbar'), qi = tb && q(tb, '[data-inp="rl_oq"]'), qq = K.norm((qi && qi.getAttribute('value')) || '');
    if (tb) qa(tb, 'select[data-chg="rl_os"]').forEach(function (x) { x.remove(); });
    var CO = window.HXCO, cols = {}; OSTG.forEach(function (s) { cols[s[0]] = []; });
    K.DB.candidates.forEach(function (c) {
      if (CO && CO.cand && !CO.cand(c)) return; if (qq && K.norm([c.id, c.first, c.last, (K.vac(c.vacancy) || {}).name].join(' ')).indexOf(qq) < 0) return;
      var x = stageOf(c); if (!x) return;
      /* the same rule as fixBoard in hx-appr.js, already here, so that the search of a column looks at the cards it shows */
      var o = x.o, all = !!(o && (o.chain || []).length && o.chain.every(function (y) { return y.done; }));
      if (x.k === 'appr' && !all) x.k = 'ready'; else if (x.k === 'offer') { /* no Offer column: the offer is filled in when the card moves to Offer Accepted */ x.k = 'appr'; if (all && !o.status) x.now = c.mgmt ? 'Waiting for the candidate' : 'All approved, move to Offer Accepted'; }
      cols[x.k].push([c, x]);
    });
    var IS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    var CH = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    var kb = '<div class="hx-kb ux-okb" id="ux-okb">' + OSTG.map(function (s) {
      var k = s[0], cq = K.norm(OFQ[k] || ''), all = cols[k], l = all.filter(function (y) { return !cq || K.norm(K.cname(y[0]) + ' ' + ((K.vac(y[0].vacancy) || {}).name || '')).indexOf(cq) >= 0; }), shut = false;
      return '<div class="hx-kc' + (shut ? ' collapsed' : '') + '" data-stage="' + esc(s[1]) + '"><div class="hx-kh"><span class="hx-kh-t">' + esc(s[1]) + '</span><span class="hx-kh-n">' + all.length + '</span><span class="hx-kh-s"></span>' +
        (OFO[k] ? '<div class="hx-kh-o' + (OFO.just === k ? ' in' : '') + '">' + IS + '<input class="hx-kh-q" data-inp="uxofq" data-col="' + k + '" value="' + esc(OFQ[k] || '') + '" placeholder="Search ' + esc(s[1]) + '" aria-label="Search ' + esc(s[1]) + '"><button type="button" class="hx-kh-b" data-act="uxOfQ" data-col="' + k + '" aria-label="Close search" title="Close search">' + K.IC.x + '</button></div>' : '') +
        '<button class="hx-kh-b" data-act="uxOfQ" data-col="' + k + '" aria-label="Search ' + esc(s[1]) + '">' + IS + '</button></div>' +
        (shut ? '' : '<div class="hx-kc-b">' + (l.length ? l.map(function (y) { return offCard(y[0], y[1]); }).join('') : '<p class="hx-kc-empty">No candidates</p>') + '</div>') + '</div>';
    }).join('') + '</div>';
    /* no heading: the board starts right away, like Onboarding; search and company stay on one line above it */
    return '<div class="ux-obd">' + (tb ? tb.outerHTML : '') + kb + '</div>';
  }
  /* sample candidates for every stage of Decision and offer, once per browser (this copy of the app runs on sample data) */
  function seedOffers() {
    var D = K.DB; if (!D || D.uxOfferSeed) return;
    var vs = D.vacancies.filter(function (v) { return !v.deleted && v.status !== 'Closed' && v.status !== 'Draft'; }); if (!vs.length) return;
    D.uxOfferSeed = 1; D.offers = D.offers || [];
    var t0 = K.today(); function day(n) { var d = new Date(t0); d.setDate(d.getDate() + n); return K.iso(d); }
    var U = (K.M && K.M.users) || ['Sanya Patel (HR)'], CH = [['HR review', 'Sanya Patel (HR)'], ['Technical panel', 'Neha Gupta (Tech panel)'], ['Final management', 'Abhinav Sir (Mgmt)']];
    var P = [['Ama', 'Boakai', 'ready', 0, ''], ['Kofi', 'Mensah', 'ready', 0, ''], ['Ruth', 'Johnson', 'appr', 0, ''], ['Samuel', 'Doe', 'appr', 1, ''], ['Esther', 'Kollie', 'appr', 2, ''], ['Moses', 'Tubman', 'offer', 3, ''], ['Grace', 'Weah', 'offer', 3, 'Issued'], ['Peter', 'Sirleaf', 'offer', 3, 'Negotiating']];
    P.forEach(function (p, n) {
      var v = vs[n % vs.length], sal = 900 + n * 75;
      var c = { id: K.next('CAN'), first: p[0], last: p[1], dob: (1988 + n) + '-0' + (1 + n % 9) + '-1' + (n % 9), vacancy: v.id, company: v.company, cv: p[0] + '_' + p[1] + '_CV.pdf', cvStatus: 'Received', phone: '+231 77 120 ' + (300 + n), email: (p[0] + '.' + p[1]).toLowerCase() + '@mail.com', education: 'Graduation', exp: 3 + n % 5, relExp: 2 + n % 3, source: ['Agency', 'Referral', 'Job portal', 'Direct'][n % 4], notice: 30, curSal: sal - 150, expSal: sal, offSal: '', remarks: '', stage: 'HR', status: 'Shortlisted', reason: '', statusDate: day(-6 + n % 4), history: [{ date: day(-12), text: 'Candidate added' }, { date: day(-9), text: 'Status New → Shortlisted' }], empId: '' };
      D.candidates.push(c);
      [['HR', -8, U[0]], ['Technical', -5, 'Neha Gupta (Tech panel)']].forEach(function (r, m) {
        D.interviews.push({ id: K.next('INT'), cand: c.id, round: r[0], panel: [r[2]], at: day(r[1] + m) + 'T1' + m + ':00', mode: m ? 'Video' : 'In person', loc: m ? 'Teams' : 'Head office', status: 'Completed', feedback: [{ by: r[2], r: [4, 4, 3 + (n % 3), 4, 3, 4 + (n % 2)], remarks: 'Good knowledge, answered clearly.', rec: 'Recommend', expSal: sal, notice: 30, sign: String(r[2]).replace(/ \(.*/, ''), date: day(r[1] + m) }] });
        c.history.push({ date: day(r[1] + m), text: r[0] + ' feedback: Recommend' });
      });
      if (p[2] === 'ready') return;
      c.intDone = true; c.history.push({ date: day(-3), text: 'Interviews finished, sent for approval' });
      D.offers.push({ cand: c.id, chain: CH.map(function (x, k) { return { step: x[0], by: x[1], done: k < p[3], comment: k < p[3] ? 'Good fit' : '', at: k < p[3] ? day(-3 + k) : '' }; }), salary: p[3] === 3 ? sal : '', issued: p[4] ? day(-1) : '', notes: p[4] === 'Negotiating' ? 'Asked for housing support.' : '', status: p[4], approvalFile: p[3] === 3 ? 'Signed_approval.pdf' : '' });
    });
    vs.forEach(function (v) { if (K.refreshVacancy) try { K.refreshVacancy(v); } catch (e) {} });
    K.save();
  }
  try { seedOffers(); } catch (err) { console.error('[Recruitment UX] sample offers', err); }
  /* five sample vacancies for every company of the organization chart, once per browser; departments and sub-departments are the company's own */
  var VJOB = {
    'Accounts Payable': ['Accounts Payable Officer', 'Checks supplier bills, prepares payments and keeps the ledger up to date. Needs 2+ years in accounts and good Excel skills.', 750, 'Executive'],
    'Accounts Receivable': ['Accounts Receivable Officer', 'Raises customer invoices, follows up on payments and reconciles accounts every month. Needs 2+ years in billing or collections.', 750, 'Executive'],
    'Audit': ['Internal Auditor', 'Reviews records, stock and payments, and reports gaps to management. Needs an accounts degree and 4+ years in audit.', 1200, 'Manager'],
    'Administration': ['Admin Officer', 'Handles files, office supplies, visitors and daily coordination for the department. Needs clear English and basic computer skills.', 600, 'Executive'],
    'Employee Relations': ['Employee Relations Officer', 'Handles staff queries, grievances and disciplinary records. Needs 3+ years in HR and knowledge of labour rules.', 850, 'Executive'],
    'Recruitment': ['Recruitment Officer', 'Sources candidates, arranges interviews and follows up until joining. Needs 2+ years in hiring.', 800, 'Executive'],
    'Training': ['Training Coordinator', 'Plans staff training, keeps attendance and measures results. Needs 3+ years in training or HR.', 850, 'Executive'],
    'Electrical': ['Electrician', 'Installs and repairs panels, motors and wiring in the plant. Needs a trade certificate and 3+ years in a factory.', 700, 'Executive'],
    'Mechanical': ['Mechanical Fitter', 'Repairs pumps, gearboxes and conveyors, and supports shutdown jobs. Needs 3+ years in plant maintenance.', 700, 'Executive'],
    'Spare Parts': ['Spare Parts Keeper', 'Receives, labels and issues spare parts, and raises requests before stock runs out. Needs store experience.', 550, 'Executive'],
    'Machine Operation': ['Machine Operator', 'Runs the machine on shift, checks output quality and records production. Needs 2+ years on similar machines.', 520, 'Executive'],
    'Material Handling': ['Forklift Operator', 'Moves raw material and finished goods safely between stores and production. Needs a valid forklift licence.', 480, 'Executive'],
    'Packing': ['Packing Supervisor', 'Leads the packing team, checks labels and weight, and meets the dispatch plan. Needs 3+ years in packing.', 600, 'Executive'],
    'Dispatch': ['Dispatch Officer', 'Plans loading, prepares delivery notes and tracks trucks until delivery. Needs 2+ years in dispatch.', 600, 'Executive'],
    'Inventory Control': ['Inventory Controller', 'Keeps stock records correct, runs cycle counts and explains differences. Needs 3+ years in inventory.', 800, 'Executive'],
    'Receiving': ['Receiving Clerk', 'Checks incoming goods against the order and records them the same day. Needs attention to detail.', 480, 'Executive'],
    'Transport': ['Truck Driver', 'Delivers goods on time, keeps the vehicle clean and completes the trip log. Needs a valid heavy vehicle licence.', 500, 'Executive'],
    'Fleet Operations': ['Fleet Supervisor', 'Plans trips, fuel and servicing for all vehicles and manages drivers. Needs 4+ years in fleet work.', 950, 'Manager'],
    'Operations': ['Operations Supervisor', 'Runs the daily shift, assigns work and reports output and problems. Needs 4+ years leading a team.', 900, 'Manager'],
    'Quality Check': ['Quality Inspector', 'Checks samples on every shift, records results and stops wrong output. Needs 2+ years in quality.', 650, 'Executive'],
    'Inspection': ['Quality Inspection Engineer', 'Inspects material and finished goods against the standard and signs test reports. Needs an engineering diploma.', 1000, 'Executive'],
    'Planning': ['Production Planner', 'Prepares the weekly plan and matches it with material and orders. Needs 3+ years in planning.', 1050, 'Manager'],
    'Preventive Maintenance': ['Maintenance Planner', 'Plans regular servicing, keeps the history of each machine and reduces breakdowns. Needs 4+ years in maintenance.', 950, 'Manager'],
    'Maintenance': ['Maintenance Technician', 'Finds and fixes machine faults on shift and records every job. Needs 3+ years in plant maintenance.', 650, 'Executive'],
    'Repairs': ['Repair Technician', 'Repairs equipment in the workshop and tests it before handing it back. Needs a trade certificate.', 600, 'Executive'],
    'Housekeeping': ['Housekeeping Supervisor', 'Keeps the site clean and safe and manages the cleaning team and supplies. Needs 2+ years as a supervisor.', 450, 'Executive'],
    'Cleaning': ['Cleaner', 'Cleans work areas, washrooms and offices as per the daily list. No experience needed, training is given.', 300, 'Executive'],
    'Stores': ['Store Keeper', 'Issues and receives items, updates stock and keeps the store in order. Needs 2+ years in a store.', 550, 'Executive'],
    'Gate Control': ['Gate Security Officer', 'Checks people, vehicles and passes at the gate and keeps the register. Needs security experience.', 420, 'Executive'],
    'Patrol': ['Patrol Officer', 'Patrols the site, reports incidents and supports emergencies. Needs to be ready for night shifts.', 400, 'Executive']
  };
  function seedVacs() {
    var D = K.DB, T = window.HXTREE; if (!D || D.uxVacSeed || !T || !T.ready) return;
    var t0 = K.today(), n = 0, U = K.M.users, add = []; function day(x) { var d = new Date(t0); d.setDate(d.getDate() + x); return K.iso(d); }
    T.ctys().forEach(function (cty) {
      T.cos(cty).forEach(function (co, ci) {
        var by = [], all = [], names = {}, i = 0;
        T.sites(co).forEach(function (si) { T.depts(co, si).forEach(function (de) { by.push(T.subs(co, si, de).map(function (su) { return [si, de, su]; })); }); });
        /* one from each department first, then a second one from each, so that the five are spread over the company */
        for (var r = 0; r < 12; r++) by.forEach(function (l, k) { var x = l[(k + ci + r) % l.length]; if (l.length > r && x) all.push(x); });
        function take(same) { all.forEach(function (x) { var j = VJOB[x[2]] || [x[2] + ' Officer', 'Handles the daily work of ' + x[2] + ' in ' + x[1] + '. Needs 2+ years of similar work.', 600, 'Executive'], nm = j[0]; if (i >= 5 || x.used) return; if (names[nm]) { if (!same) return; nm += ' – ' + x[1]; if (names[nm]) return; }
          x.used = names[nm] = 1; var inr = cty === 'India', last = 14 + (n * 7) % 42;
          add.push({ id: K.next('VAC'), name: nm, desc: j[1], openings: 1 + n % 4, company: co, site: x[0], dept: x[1], sub: x[2], position: x[2], grade: j[3], budget: inr ? Math.round(j[2] * 60 / 1000) * 1000 : j[2], budgetCur: inr ? 'INR' : 'USD', owner: U[n % 2], lastDate: day(last), targetJoin: day(last + 30), country: cty, status: 'Open', reminders: [7, 3, 1].map(function (d) { return { days: d, to: 'Owner + HR' }; }), custom: [], attachments: ['JD_' + j[0].replace(/[^A-Za-z]+/g, '_') + '.pdf'], created: day(-(1 + n % 12)) }); i++; n++; }); }
        take(false); take(true);
      });
    });
    if (!add.length) return; add.forEach(function (v) { D.vacancies.push(v); }); D.uxVacSeed = 1; K.save(); if (K.ROOT && !K.OV && !K.MD) try { K.render(); } catch (e) {}
  }
  (function go(k) { var T = window.HXTREE; if (T && T.ready) { try { seedVacs(); } catch (err) { console.error('[Recruitment UX] sample vacancies', err); } } else if (k < 240) setTimeout(function () { go(k + 1); }, 500); })(0);
  var offerList0 = R.offerList;
  R.offerList = function () {
    var first = offerList0.apply(this, arguments);
    try { return offerKanban(first); } catch (err) { console.error('[Recruitment UX] offer kanban', err); return first; }
  };
  /* in case some other code draws the plain list, it is swapped for the kanban once it is on screen */
  function offerPage(root) {
    var sec = q(root, 'section[data-list="Offer List"]'); if (!sec || !q(sec, '.os-flow')) return;
    try { var t = document.createElement('div'); t.innerHTML = offerKanban(sec.outerHTML); var n = t.firstElementChild; if (n && (n.classList.contains('ux-obd') || q(n, '.ux-okb'))) sec.replaceWith(n); }
    catch (err) { console.error('[Recruitment UX] offer kanban', err); }
  }

  /* ---------- 7. vacancy list: time left in a cell of its own; the countdown chip in the plain colour ---------- */
  function vacTable(root) {
    qa(root, 'table.hx-table').forEach(function (t) {
      var th = qa(t, 'thead th'), at = th.findIndex(function (x) { return x.textContent.trim() === 'Last date'; }); if (at < 0 || t.dataset.ux) return;
      if (!qa(t, 'tbody tr').some(function (r) { return r.children[at] && r.children[at].querySelector('div .hx-chip'); })) return; t.dataset.ux = '1';
      th[at].insertAdjacentHTML('afterend', '<th>Time left</th>');
      qa(t, 'tbody tr').forEach(function (r) { var td = r.children[at]; if (!td) return; var d = td.querySelector('div'); var n = document.createElement('td'); if (d) { n.appendChild(d.querySelector('.hx-chip') || document.createTextNode('-')); d.remove(); } else n.textContent = '-'; td.after(n); });
    });
  }
  function chips(root) { qa(root, '.hx-chip.c-navy').forEach(function (c) { if (/^\d+ days? left$/.test(c.textContent.trim())) { c.classList.remove('c-navy'); c.classList.add('c-gray'); } }); }

  /* ---------- 8. a filled form asks before it closes ---------- */
  function snap(box) { return qa(box, 'input, select, textarea').filter(function (e) { return e.name !== 'uxOpenings' && (e.name || e.dataset.panel != null); }).map(function (e) { return (e.name || 'p:' + e.value) + '=' + (e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value); }).join('\u0001') + '|' + qa(box, '[data-rem-row],[data-cus-row],[data-leg],[data-fam]').length; }
  function isForm(box) { var f = q(box, '.hx-drawer-f, .hx-mf'); return !!f && !!q(f, '.hx-btn.pri') && qa(q(box, '.hx-drawer-b') || box, 'input:not([type=hidden]), select, textarea').length > 0; }
  function arm(box) { if (box.dataset.uxSnap != null) return; setTimeout(function () { if (document.contains(box) && isForm(box)) box.dataset.uxSnap = snap(box); }, 250); }
  function dirty(box) { return box && box.dataset.uxSnap != null && document.contains(box) && snap(box) !== box.dataset.uxSnap; }
  var OK = false;
  function ask(box, go) {
    var wrap = document.createElement('div'); wrap.className = 'hx-modal-wrap hx ux-ask'; wrap.style.cssText = 'gap:0;z-index:2147483000';
    wrap.innerHTML = '<div class="hx-modal" role="alertdialog" aria-labelledby="ux-ask-t"><div class="hx-mh"><h3 id="ux-ask-t">Discard what you filled in?</h3></div><p class="hx-help">The details you entered in this form are not saved yet. If you close it now, they will be lost.</p><div class="hx-mf"><button type="button" class="hx-btn" data-ux="keep">Keep editing</button><button type="button" class="hx-btn danger" data-ux="go">Discard</button></div></div>';
    document.body.appendChild(wrap); var kb = q(wrap, '[data-ux="keep"]'); kb.focus();
    wrap.addEventListener('mousedown', function (e) { e.stopPropagation(); if (e.target === wrap) wrap.remove(); });
    wrap.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('[data-ux]'); if (!b) return; wrap.remove(); if (b.dataset.ux === 'go') { OK = true; try { go(); } finally { OK = false; } } });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); wrap.remove(); } });
  }
  function closer(b, box) {
    var a = b.dataset.act; if (a === 'close' || a === 'mclose' || a === 'vfBack') return true;
    if (b.classList.contains('hx-x')) return true;
    if ((a === 'csBack' || a === 'ffBack' || a === 'uxVacBack') && /cancel/i.test(b.textContent)) return true;
    return false;
  }
  document.addEventListener('click', function (e) {
    if (OK) return; var b = e.target.closest && e.target.closest('button'); if (!b) return;
    var box = b.closest('.hx-overlay, .hx-modal-wrap'); if (!box || box.classList.contains('ux-ask') || !closer(b, box) || !dirty(box)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); ask(box, function () { b.click(); });
  }, true);
  document.addEventListener('mousedown', function (e) {
    if (OK) return; var box = e.target; if (!box.classList || !(box.classList.contains('hx-overlay') || box.classList.contains('hx-modal-wrap')) || box.classList.contains('ux-ask') || !dirty(box)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); ask(box, function () { box.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
  }, true);
  /* after a save the form is gone, so nothing is asked; a form that stays open after Save is checked again from what it holds now */
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.hx-btn.pri'); var box = b && b.closest('.hx-overlay, .hx-modal-wrap'); if (box) setTimeout(function () { if (document.contains(box) && box.dataset.uxSnap != null && !qa(box, '.hx-err').some(function (x) { return x.textContent; })) box.dataset.uxSnap = snap(box); }, 400); });

  /* ---------- 9. a line under the drawer header once its body scrolls ---------- */
  function scrollLine(ov) { var b = q(ov, '.hx-drawer-b'), d = q(ov, '.hx-drawer'); if (!b || !d || b.dataset.uxs) return; b.dataset.uxs = '1'; b.addEventListener('scroll', function () { d.classList.toggle('ux-scr', b.scrollTop > 2); d.classList.toggle('ux-scrb', b.scrollTop + b.clientHeight < b.scrollHeight - 2); }); setTimeout(function () { d.classList.toggle('ux-scrb', b.scrollTop + b.clientHeight < b.scrollHeight - 2); }, 300); }

  /* ---------- wiring: look at every overlay and the page after they change ---------- */
  var busy = false;
  function pass() {
    if (busy) return; busy = true;
    try {
      qa(document, '.hx-overlay').forEach(function (ov) { vacSteps(ov); candSteps(ov); vacRemPen(ov); candDetails(ov); fbCard(ov); cardBtns(ov); scrollLine(ov); chips(ov); arm(ov); });
      qa(document, '.hx-modal-wrap:not(.ux-ask)').forEach(arm);
      fitMenus(); if (K.ROOT) { offerPage(K.ROOT); dashBtn(K.ROOT); vacTable(K.ROOT); chips(K.ROOT); }
    } catch (err) { console.error('[Recruitment UX]', err); }
    busy = false;
  }
  var T = 0; new MutationObserver(function () { if (busy) return; clearTimeout(T); T = setTimeout(pass, 0); }).observe(document.body, { childList: true, subtree: true });
  pass();
})();
