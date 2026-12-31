/* Decision and offer forms, all in one pattern: the candidate on top with where they are moving to,
   the app's own fields, Cancel and Submit at the bottom. Submit is enabled only when the form is ready,
   and nothing is saved until it is pressed, except an approval, which is saved the moment Approve is pressed.
   - Send for approval / Approval checklist: one card per approver with Approve (Reject in the checklist) and Change
   - Approval -> Offer: the approvers still pending, then the offer details
   - Offer -> Selected: the accepted offer
   - Stop: rejected or backed off, with the reason
   It takes over from the card view in hx-ux2.js (4c) and the drop forms in hx-rec.js, and leaves both files as they are. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) { console.error('[Decision forms] core not loaded'); return; }
  var esc = K.esc;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
  function ini(n) { return esc(String(n || '').split(/\s+/).map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase()); }
  function today() { return K.iso(K.today()); }
  function chip(st) { return '<span class="hx-chip ' + (st === 'Approved' ? 'c-green' : st === 'Rejected' ? 'c-red' : st === 'Non-Applicable' ? 'c-na' : 'c-amber') + '">' + esc(st) + '</span>'; }
  function first(n) { return String(n || '').split(' ')[0]; }
  function short(n) { return String(n || '').replace(/\s*\(.*$/, ''); }
  var ROLE = { HR: 'Human Resources', 'Tech panel': 'Technical panel', Mgmt: 'Management' };
  function role(y) { var m = /\(([^)]+)\)/.exec(y.by || ''); return m ? ROLE[m[1]] || m[1] : y.step || ''; }
  function stOf(y) { return y.status === 'Non-Applicable' ? y.status : y.done ? 'Approved' : y.status === 'Rejected' ? 'Rejected' : 'Pending'; }
  function me() { return (K.ME && K.ME.name) || 'HR'; }
  function offOf(id) { return (K.DB.offers || []).find(function (x) { return x.cand === id; }); }
  function mkOff(c) {
    var o = offOf(c.id); if (o) return o;
    o = { cand: c.id, chain: [['HR review', 'Sanya Patel (HR)'], ['Technical panel', 'Neha Gupta (Tech panel)'], ['Final management', 'Abhinav Sir (Mgmt)']].map(function (x) { return { step: x[0], by: x[1], done: false, comment: '' }; }), salary: '', issued: '', notes: '', status: '', approvalFile: '' };
    (K.DB.offers = K.DB.offers || []).push(o); return o;
  }
  function head(c, to) { var v = K.vac(c.vacancy) || {}; return '<div class="ap-who"><div><b>' + esc(K.cname(c)) + '</b><span>' + esc(c.id + ' · ' + (v.name || 'Unlinked')) + '</span></div><div class="ap-to"><span>Moving to</span><b>' + esc(to) + '</b></div></div>'; }
  function setBtn(md, ok, why) { var b = q(md, '.hx-mf [data-act="mok"]'); if (b) { b.textContent = 'Submit'; b.disabled = !ok; b.title = ok ? '' : why || ''; } }

  /* a step that is approved, or that does not apply, lets the next one act */
  function passed(st) { return st === 'Approved' || st === 'Non-Applicable'; }
  /* ---------- approver cards: Approve / Reject / Change, date and remarks ---------- */
  function Cards(box, R, opt) {
    var day = today();
    function can(n) { return n === 0 || passed(R[n - 1].st); }
    function card(r, n) {
      var done = r.st !== 'Pending', ok = can(n), wait = !done && !ok ? 'Waiting for ' + first(R[n - 1].who) : '';
      /* Pending shows until a choice is made; after that it is offered as the way back */
      var ch = ['Approved', 'Non-Applicable'].concat(opt.reject ? ['Rejected'] : []), act = r.fixed ? chip(r.st) : '<div class="hx-sel apx-st ' + ({ Approved: 'ok', Rejected: 'no', 'Non-Applicable': 'na' }[r.st] || '') + '"><select class="hx-select" name="apxs_' + n + '" aria-label="Approval of ' + esc(r.who) + '"' + (done || ok ? '' : ' disabled') + '>' + K.opts(done ? ch.concat(['Pending']) : ch, done ? r.st : '', done ? null : 'Pending') + '</select></div>';
      return '<div class="ux2-ap apx-c' + (r.st === 'Approved' ? ' ok' : r.st === 'Rejected' ? ' no' : '') + (wait ? ' lock' : '') + '" data-n="' + n + '">' +
        '<div class="ux2-ap-h"><span class="ux2-ap-k">' + (n + 1) + '</span><em>' + ini(r.who) + '</em><span><b>' + esc(r.who) + '</b><small>' + esc(wait || r.role) + '</small></span>' + act + '</div>' +
        (r.fixed ? '' : '<div class="ux2-ap-g"><div class="ux2-ap-rm">' + K.field(r.st === 'Rejected' ? 'Rejection date' : r.st === 'Non-Applicable' ? 'Marked on' : 'Approval date', K.inp('apxd_' + n, done ? r.d : '', 'date', 'max="' + day + '"' + (done ? '' : ' disabled')), done) + '</div>' +
        '<div class="ux2-ap-rm">' + K.field('Document', K.fileInp('apxf_' + n, r.fl).replace(' readonly', ' readonly' + (done || ok ? '' : ' disabled'))) + '</div>' +
        '<div class="ux2-ap-rm">' + K.field(r.st === 'Rejected' ? 'Reason' : 'Remarks', K.inp('apxr_' + n, r.rm), r.st === 'Rejected') + '</div></div>') + '</div>';
    }
    function draw() { var y = box.scrollTop; box.innerHTML = R.map(card).join(''); if (window.HXFILES && window.HXFILES.chips) window.HXFILES.chips(box); K.enhance(box.closest('.hx-modal') || box); qa(box, '.apx-st').forEach(function (w) { var s = q(w, 'select'), b = q(w, '.hx-dd'); if (b) { b.disabled = s.disabled; b.setAttribute('aria-label', s.getAttribute('aria-label')); } }); box.scrollTop = y; opt.change(); }
    function pick(n, st) {
      var r = R[n], k = { Approved: 'ok', 'Non-Applicable': 'na', Rejected: 'no' }[st] || 'chg'; if (st === r.st) return;
      r.st = st; r.d = k === 'chg' ? '' : r.d || (r.o.st === r.st && r.o.d) || day;
      if (!passed(st)) for (var i = n + 1; i < R.length; i++) { if (!R[i].fixed) { R[i].st = 'Pending'; R[i].d = ''; } }
      if (opt.save) opt.save(k, r);
      draw();
    }
    function typed(e) { var p = /^apxs_(\d+)$/.exec(e.target.name || ''); if (p) { if (e.type === 'change' && e.target.value) pick(+p[1], e.target.value); return; } var x = /^apx([drf])_(\d+)$/.exec(e.target.name || ''); if (!x) return; R[+x[2]][{ d: 'd', r: 'rm', f: 'fl' }[x[1]]] = e.target.value; if (e.type === 'change' && opt.save) opt.save('edit', R[+x[2]]); opt.change(); }
    box.addEventListener('input', typed); box.addEventListener('change', typed);
    return {
      draw: draw,
      dirty: function () { return R.some(function (r) { return r.st !== r.o.st || r.rm.trim() !== r.o.rm.trim() || (r.fl || '') !== (r.o.fl || '') || (r.st !== 'Pending' && r.d !== r.o.d); }); },
      error: function () {
        var err = '';
        R.forEach(function (r, n) {
          if (err || r.fixed) return;
          if (r.st !== 'Pending' && !r.d) err = 'Enter the date for ' + r.who + '.';
          else if (r.d > day) err = 'A date cannot be in the future (' + r.who + ').';
          else if (r.st === 'Rejected' && !r.rm.trim()) err = 'Write the reason for the rejection by ' + r.who + '.';
          else if (r.st !== 'Pending' && n && !passed(R[n - 1].st)) err = r.who + ' can act only after ' + R[n - 1].who + ' has approved.';
        });
        return err;
      }
    };
  }
  /* write the cards back to the offer, with history */
  /* skip(r): rows that are left for Submit */
  function apply(o, c, R, skip) {
    var day = today(), n0 = 0;
    R.forEach(function (r, n) {
      var y = o.chain[n]; if (!y || r.fixed || (skip && skip(r))) return;
      if ((r.fl || '') !== (r.o.fl || '')) y.file = r.fl; else if (r.st === r.o.st && r.rm.trim() === r.o.rm.trim() && r.d === r.o.d) return;
      y.done = passed(r.st); y.status = r.st; y.at = r.st === 'Pending' ? '' : r.d; y.comment = r.rm.trim(); y.setBy = me(); n0++;
      (o.apHist = o.apHist || []).push({ at: new Date().toISOString(), by: me(), text: (y.step || 'Approval') + ': ' + r.st + (y.comment ? ' (' + y.comment + ')' : '') });
      if (r.st !== r.o.st) (c.history = c.history || []).push({ date: r.d || day, text: (y.step || 'Approval') + (r.st === 'Pending' ? ' approval undone' : ' ' + r.st.toLowerCase()) + (r.st === 'Rejected' && y.comment ? ': ' + y.comment : '') });
      if (skip) r.o = { st: r.st, d: r.d, rm: r.rm, fl: r.fl };
    });
    return n0;
  }
  function rowsOf(o) { return o.chain.map(function (y) { var st = stOf(y), d = st !== 'Pending' ? String(y.at || '').slice(0, 10) : ''; return { who: short(y.by), role: role(y), o: { st: st, d: d, rm: y.comment || '', fl: y.file || '' }, st: st, d: d, rm: y.comment || '', fl: y.file || '' }; }); }

  /* ---------- 1. Send for approval and the Approval checklist (drawn by hx-rec.js, turned into the form here) ---------- */
  function build(md) {
    var m = q(md, '.hx-modal.ap-m'), t = m && q(m, '.ap-t'); if (!t || m.dataset.apx) return;
    m.dataset.apx = '1'; m.dataset.ux2 = '1'; /* the older card view in hx-ux2.js skips this form */
    var send = /Send for approval/.test(txt(q(m, '.hx-mh'))), track = !send && !!q(t, 'select');
    var cid = (/^(CAN-\d+)/.exec(txt(q(m, '.ap-who span'))) || [])[1], o0 = cid && offOf(cid), ch = o0 ? o0.chain : [];
    var R = qa(t, 'tbody tr').map(function (r, n) {
      var td = qa(r, 'td'), s = q(td[2], 'select'), st = s ? s.value : txt(td[2]), y = ch[n] || {}, rmIn = q(td[4], 'input');
      st = passed(st) || st === 'Rejected' ? st : 'Pending';
      var rm = rmIn ? rmIn.value : (txt(td[4]) === '-' ? '' : txt(td[4])), d = st !== 'Pending' ? String(y.at || '').slice(0, 10) : '';
      return { who: txt(td[0]), role: txt(td[1]), o: { st: st, d: d, rm: rm, fl: y.file || '' }, st: st, d: d, rm: rm, fl: y.file || '' };
    });
    if (!R.length) return;
    var sum = q(m, '#ap-sum'); if (sum) sum.remove();
    var help = qa(m, 'p.hx-help')[0];
    if (help && send) help.remove(); else if (help) help.textContent = 'They approve one after another, and each approval is saved right away. Press Submit to save a change or a rejection.';
    var box = document.createElement('div'); box.className = 'ux2-apl apx-l';
    var tw = q(m, '.ap-tw'); tw.after(box); tw.hidden = true;
    var all = function () { return R.every(function (r) { return passed(r.st); }); };
    /* an approval is saved at once, so Cancel or closing the form does not lose it */
    var saved = false;
    function keep(k, r) {
      var c = cid && K.cand(cid), day = today(); if (!c || k === 'no' || (k === 'chg' && !send) || (k === 'edit' && !passed(r.st))) return;
      var o = offOf(cid); if (!o) { if (k !== 'ok' && k !== 'na') return; o = mkOff(c); }
      if (!apply(o, c, R, function (x) { return x.st === 'Rejected' || (x.st === 'Approved' && (!x.d || x.d > day)) || (k === 'edit' && x !== r); })) return;
      if (send) o.apWait = true; /* saved, but not submitted yet: stays in Send for approval */
      K.audit && k !== 'edit' && K.audit('Approvals updated for ' + c.id); K.save(); K.clearErr(md);
      delete md.dataset.uxSnap; /* what is on the form is saved, so closing it does not ask */
      if (saved) return; saved = true;
      new MutationObserver(function (l, ob) { if (!document.contains(md)) { ob.disconnect(); setTimeout(function () { K.render(); }, 0); } }).observe(document.body, { childList: true, subtree: true });
    }
    var C = Cards(box, R, { reject: track, save: keep, change: function () { if (!C) return; if (send) setBtn(md, all(), 'Every approver must approve first'); else setBtn(md, C.dirty() || saved, 'Approve or change someone first'); } });
    var ok0 = K.UI.mok;
    K.UI.mok = function () {
      K.clearErr(md); var err = C.error(); if (err) { K.setErr(md, 'ap', err); return false; }
      if (send && !all()) { K.setErr(md, 'ap', 'Every approver must approve before the candidate moves to Approval.'); return false; }
      if (!send && !C.dirty()) return saved ? undefined : false;
      var w = cid && offOf(cid); if (send && w) w.apWait = false; /* submitted: the candidate can move on */
      if (track) R.forEach(function (r, n) { var s = q(t, '[name="aps_' + n + '"]'), i = q(t, '[name="apr_' + n + '"]'); if (s) s.value = r.st; if (i) i.value = r.rm.trim(); });
      var res = ok0 && ok0.apply(this, arguments); if (res === false) return res;
      var o = cid && offOf(cid), c = cid && K.cand(cid), fix = false;
      if (o && c) {
        if (track) R.forEach(function (r, n) { var y = o.chain[n]; if (y && r.st !== 'Pending' && y.at !== r.d) { y.at = r.d; fix = true; } if (y && (y.file || '') !== (r.fl || '')) { y.file = r.fl; fix = true; } });
        else fix = apply(o, c, R) > 0;
      }
      if (fix) { K.save(); setTimeout(function () { K.render(); }, 0); }
      return res;
    };
    C.draw();
  }
  new MutationObserver(function () { if (K.MD) try { build(K.MD); } catch (e) { console.error('[Decision forms]', e); } }).observe(document.body, { childList: true, subtree: true });

  /* ---------- the forms for a card dropped on Offer, Selected or Stop ---------- */
  function form(title, c, to, help, body, ready, save) {
    K.modal(title, head(c, to) + (help ? '<p class="hx-help">' + help + '</p>' : '') + body + '<span class="hx-err" data-err="apx"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Submit</button>');
    var md = K.MD, m = q(md, '.hx-modal'); m.classList.add('apx-m'); m.dataset.ux2 = '1';
    function chk() { var r = ready(md); setBtn(md, r === true, r); }
    md.addEventListener('input', chk); md.addEventListener('change', function () { setTimeout(chk, 0); });
    K.UI.mok = function () { K.clearErr(md); var r = ready(md); if (r !== true) { K.setErr(md, 'apx', r); return false; } return save(md); };
    K.enhance(m); chk();
    return md;
  }
  function val(md, n) { var e = q(md, '[name="' + n + '"]'); return e ? String(e.value || '').trim() : ''; }

  function toOffer(c) {
    var o = mkOff(c), pend = o.chain.filter(function (y) { return !y.done; }).length;
    if (pend) return K.toast(pend + (pend === 1 ? ' approval is' : ' approvals are') + ' still pending. Finish them in the approval checklist first.', true);
    var sal = o.salary || c.offSal || c.expSal || '';
    var body = '<div class="hx-grid2">' + K.curField('apxCur', window.HXCUR.offer(c)) + K.payField('Salary offered', 'apxSal', sal, window.HXCUR.offer(c), true, 'min="1"') + '</div>' + K.field('Offer issued date', K.inp('apxIss', o.issued, 'date', 'max="' + today() + '"')) +
      K.field('Signed approval', K.fileInp ? K.fileInp('apxFile', o.approvalFile) : K.inp('apxFile', o.approvalFile)) + K.field('Negotiation notes', K.ta('apxNotes', o.notes));
    form('Move to Offer', c, 'Offer', 'All approvers have approved. Fill in the offer. The candidate\'s answer is recorded when you move them to Offer Accepted.', body,
      function (md) {
        if (!(+val(md, 'apxSal') > 0)) return 'Enter the salary offered';
        if (val(md, 'apxIss') > today()) return 'The issued date cannot be in the future';
        return true;
      },
      function (md) {
        var iss = val(md, 'apxIss');
        Object.assign(o, { inOffer: true, salary: val(md, 'apxSal'), currency: val(md, 'apxCur'), issued: iss, status: iss ? (o.status && o.status !== 'Accepted' ? o.status : 'Issued') : '', notes: val(md, 'apxNotes'), approvalFile: val(md, 'apxFile') || o.approvalFile });
        c.offSal = o.salary; (c.history = c.history || []).push({ date: today(), text: 'Moved to Offer' + (iss ? ', offer issued' : '') });
        K.audit && K.audit('Moved to Offer: ' + c.id); K.save(); setTimeout(function () { K.render(); }, 0); K.toast(K.cname(c) + ' moved to Offer');
      });
  }

  function toSelected(c) {
    var o = mkOff(c);
    if (o.chain.some(function (y) { return !y.done; })) return K.toast('Approvals are still pending', true);
    var body = K.field('Offer status', K.sel('apxSt', ['Issued', 'Negotiating', 'Accepted', 'Declined'], o.status || '', 'Not issued'), true) + '<div class="hx-grid2">' + K.curField('apxCur', window.HXCUR.offer(c)) + K.payField('Salary offered', 'apxSal', o.salary || c.offSal || '', window.HXCUR.offer(c), true, 'min="1"') + '</div>' +
      '<div class="hx-grid2">' + K.field('Offer issued date', K.inp('apxIss', o.issued || '', 'date', 'max="' + today() + '"'), true) + K.field('Offer accepted date', K.inp('apxAcc', o.accepted || today(), 'date', 'max="' + today() + '"'), true) + '</div>' + K.field('Notes', K.ta('apxNotes', o.notes));
    form('Move to Offer Accepted', c, 'Offer Accepted', 'Set the offer status to Accepted. Onboarding starts after this.', body,
      function (md) {
        if (val(md, 'apxSt') !== 'Accepted') return 'Set the offer status to Accepted';
        if (!(+val(md, 'apxSal') > 0)) return 'Enter the salary offered';
        if (!val(md, 'apxIss')) return 'Enter the offer issued date';
        if (!val(md, 'apxAcc')) return 'Enter the date the offer was accepted';
        if (val(md, 'apxAcc') < val(md, 'apxIss')) return 'The offer cannot be accepted before it was issued';
        if (val(md, 'apxAcc') > today() || val(md, 'apxIss') > today()) return 'Dates cannot be in the future';
        return true;
      },
      function (md) {
        Object.assign(o, { status: 'Accepted', salary: val(md, 'apxSal'), currency: val(md, 'apxCur'), issued: val(md, 'apxIss'), accepted: val(md, 'apxAcc'), notes: val(md, 'apxNotes') });
        c.offSal = o.salary; (c.history = c.history || []).push({ date: o.accepted, text: 'Offer accepted' });
        K.save(); setTimeout(function () { K.selectFlow(c); }, 0);
      });
  }

  function toStop(c) {
    var body = '<div class="hx-grid2">' + K.field('Status', K.sel('apxSt', ['Rejected', 'Backed off'], '', 'Select'), true) + K.field('Date', K.inp('apxDt', today(), 'date', 'max="' + today() + '"'), true) + '</div>' + K.field('Reason', K.ta('apxRs', ''), true);
    form('Move to Not Hired', c, 'Not Hired', 'The candidate stays in the Not Hired column. You can reopen them later from the candidate page.', body,
      function (md) { if (!val(md, 'apxSt')) return 'Choose the status'; if (!val(md, 'apxDt')) return 'Enter the date'; if (val(md, 'apxDt') > today()) return 'The date cannot be in the future'; if (!val(md, 'apxRs')) return 'Write the reason'; return true; },
      function (md) {
        var st = val(md, 'apxSt'); c.status = st; c.reason = val(md, 'apxRs'); c.statusDate = val(md, 'apxDt');
        (c.history = c.history || []).push({ date: c.statusDate, text: 'Status → ' + st + ': ' + c.reason });
        K.audit && K.audit(c.id + ' ' + st + ' from Decision and offer'); K.save(); setTimeout(function () { K.render(); }, 0); K.toast(K.cname(c) + ' ' + st.toLowerCase());
      });
  }

  /* approvals saved but not submitted yet: Approve and Issue offer open the same form again */
  ['offerApprove', 'offerEdit'].forEach(function (a) {
    var f = K.ACTIONS[a]; if (!f) return;
    K.ACTIONS[a] = function (b) { var o = b && b.dataset && offOf(b.dataset.id); return o && o.apWait ? K.ACTIONS.jrAppr(b) : f.apply(this, arguments); };
  });

  /* a card dropped on Offer, Selected or Stop opens the form above; Send for approval stays with hx-rec.js */
  var SK = { 'Send for approval': 'ready', 'Ready to send': 'ready', 'Approval': 'appr', 'Offer': 'offer', 'Selected': 'sel', 'Offer Accepted': 'sel', 'Not Hired': 'stop' };
  var MOVES = { ready: ['appr', 'stop'], appr: ['sel', 'stop'], offer: ['sel', 'stop'], sel: [], stop: [] };
  document.addEventListener('drop', function (e) {
    var kb = e.target.closest && e.target.closest('.ux-okb'); if (!kb) return;
    var col = e.target.closest('.hx-kc'), to = col && SK[col.dataset.stage], card = q(kb, '.ux-ocard.dragging');
    var id = card ? card.dataset.id : (function () { try { return e.dataTransfer.getData('text/plain'); } catch (x) { return ''; } })();
    if (!card && id) card = q(kb, '.ux-ocard[data-id="' + id + '"]');
    var from = card && SK[(card.closest('.hx-kc') || {}).dataset && card.closest('.hx-kc').dataset.stage];
    if (!to || !from || to === from || MOVES[from].indexOf(to) < 0 || to === 'appr') return;
    var c = K.cand(id); if (!c) return;
    e.preventDefault(); e.stopPropagation();
    setTimeout(function () { try { (to === 'offer' ? toOffer : to === 'sel' ? toSelected : toStop)(c); } catch (x) { console.error('[Decision forms]', x); } }, 0);
  }, true);
  function inOffer(o) { return !!(o && (o.inOffer || o.status || o.issued)); }
  function allOk(o) { return !!(o && o.chain.length && o.chain.every(function (y) { return y.done; })); }
  function fixBoard(kb) {
    if (kb.dataset.apx) return; kb.dataset.apx = '1';
    var col = function (st) { return q(kb, '.hx-kc[data-stage="' + st + '"]'); }, ready = col('Send for approval') || col('Ready to send'), appr = col('Approval'), offer = col('Offer');
    function put(card, to) {
      if (!to) return; var from = card.closest('.hx-kc'), b = q(to, '.hx-kc-b');
      card.remove(); if (b) { var e = q(b, '.hx-kc-empty'); if (e) e.remove(); b.appendChild(card); }
      [[from, -1], [to, 1]].forEach(function (x) { var n = q(x[0], '.hx-kh-n'); if (n) n.textContent = Math.max(0, (+n.textContent || 0) + x[1]); var bb = q(x[0], '.hx-kc-b'); if (bb && !q(bb, '.ux-ocard') && !q(bb, '.hx-kc-empty')) bb.insertAdjacentHTML('beforeend', '<p class="hx-kc-empty">No candidates</p>'); });
    }
    if (appr) qa(appr, '.ux-ocard').forEach(function (c) { if (!allOk(offOf(c.dataset.id))) put(c, ready); });
    if (offer) qa(offer, '.ux-ocard').forEach(function (c) { var o = offOf(c.dataset.id); if (allOk(o) && !inOffer(o)) { put(c, appr); var t = qa(c, '.hx-kt').pop(); if (t) { t.textContent = 'All approved, move to Offer'; t.title = t.textContent; } } });
  }
  new MutationObserver(function () { var kb = document.querySelector('.ux-okb:not([data-apx])'); if (kb) try { fixBoard(kb); } catch (e) { console.error('[Decision forms] board', e); } }).observe(document.body, { childList: true, subtree: true });

  /* ---------- three-dot menus show on hover, at the top right of the card next to the rating ---------- */
  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
  function offerDots(kb) { qa(kb, '.ux-ocard').forEach(function (c) { var m = q(c, '.ux-kf .ux-kf-m'), top = q(c, '.hx-kcard-top'); if (m && top) { m.classList.add('apx-km'); top.appendChild(m); } }); }
  /* onboarding: what can be done next, by stage */
  function caseOf(id) { return (K.DB.cases || []).find(function (x) { return x.id === id; }); }
  function caseItems(cs) {
    var open = function (tab) { return function () { if (tab && K.ACTIONS.cardTab) K.ACTIONS.cardTab({ dataset: { id: cs.id, v: tab } }, { stopPropagation: function () {} }); else K.ACTIONS.caseOpen({ dataset: { id: cs.id } }); }; };
    var l = [{ label: 'View case', fn: open() }];
    if (cs.exception) return l;
    if (cs.stage !== 'Joined') (K.STAGES || []).forEach(function (x) { if (x !== cs.stage) l.push({ label: 'Move to ' + x, fn: function () { K.moveCase(cs, x); } }); });
    if (cs.stage !== 'Joined' && K.caseCand && K.caseCand(cs)) l.push({ label: 'Remove candidate', danger: true, fn: function () { toRemove(cs); } });
    return l;
  }
  /* remove a candidate from onboarding: back to interviews, or rejected */
  function toRemove(cs) {
    var c = K.caseCand(cs), day = today(); if (!c) return;
    var body = K.field('What happens to the candidate', K.sel('apxRm', [['int', 'Send back to interviews'], ['rej', 'Reject the candidate']], '', 'Select'), true) +
      '<p class="hx-help apx-rmh" hidden></p><div class="hx-grid2">' + K.field('Date', K.inp('apxRmD', day, 'date', 'max="' + day + '"'), true) + '<div></div></div>' + K.field('Reason', K.ta('apxRmR', ''), true);
    var md = form('Remove candidate', c, 'Removed', 'The card leaves the Onboarding board and the case is kept in Exceptions with its files and costs.', body,
      function (md) { var h = q(md, '.apx-rmh'), v = val(md, 'apxRm'); if (h) { h.hidden = !v; h.textContent = v === 'int' ? 'The selection, approvals and offer are cleared. The candidate goes back to Recruitment, where you can schedule another interview.' : v === 'rej' ? 'The candidate is marked Rejected and moves to Stopped in Decision and offer.' : ''; }
        if (!v) return 'Choose what happens to the candidate'; if (!val(md, 'apxRmD')) return 'Enter the date'; if (val(md, 'apxRmD') > day) return 'The date cannot be in the future'; if (!val(md, 'apxRmR')) return 'Write the reason'; return true; },
      function (md) {
        var v = val(md, 'apxRm'), d = val(md, 'apxRmD'), r = val(md, 'apxRmR'), back = v === 'int';
        cs.exception = 'Cancelled'; (cs.excLog = cs.excLog || []).push({ date: d, text: 'Candidate removed from ' + cs.stage + (back ? ', sent back to interviews' : ', rejected') + ': ' + r }); (cs.history = cs.history || []).push({ date: d, text: 'Candidate removed: ' + r });
        c.history = c.history || [];
        if (back) {
          var o = offOf(c.id);
          if (o) { o.chain.forEach(function (y) { y.done = false; y.status = 'Pending'; y.at = ''; }); Object.assign(o, { salary: '', issued: '', status: '', accepted: '', inOffer: false }); (o.apHist = o.apHist || []).push({ at: new Date().toISOString(), by: me(), text: 'Approvals cleared, candidate sent back to interviews' }); }
          c.intDone = false; c.intSkip = null; c.mgmt = null; c.status = 'Shortlisted'; c.reason = ''; c.statusDate = d; c.history.push({ date: d, text: 'Removed from onboarding, sent back to interviews: ' + r });
        } else { c.status = 'Rejected'; c.reason = r; c.statusDate = d; c.history.push({ date: d, text: 'Status → Rejected: ' + r + ' (removed from onboarding)' }); }
        var vv = K.vac(c.vacancy); if (vv && vv.id && K.refreshVacancy) try { K.refreshVacancy(vv); } catch (e) {}
        K.audit && K.audit('Case ' + cs.id + ': candidate removed (' + (back ? 'back to interviews' : 'rejected') + ')'); K.save(); setTimeout(function () { K.render(); }, 0);
        K.toast(K.cname(c) + (back ? ' sent back to interviews' : ' rejected'));
      });
    return md;
  }
  function toExc(cs) {
    var c = K.caseCand ? K.caseCand(cs) : null, day = today();
    var who = '<div class="ap-who"><div><b>' + esc(c ? K.cname(c) : cs.id) + '</b><span>' + esc(cs.id + ' · ' + cs.stage) + '</span></div><div class="ap-to"><span>Moving to</span><b>Exceptions</b></div></div>';
    K.modal('Move to Exceptions', who + '<p class="hx-help">The card leaves the board. Costs and refunds can be recorded in Exceptions, and the case can be reopened later.</p><div class="hx-grid2">' + K.field('Reason type', K.sel('apxEx', ['Declined', 'No-show', 'Cancelled'], '', 'Select'), true) + K.field('Date', K.inp('apxExD', day, 'date', 'max="' + day + '"'), true) + '</div>' + K.field('Note', K.ta('apxExN', '')) + '<span class="hx-err" data-err="apx"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Submit</button>');
    var md = K.MD, m = q(md, '.hx-modal'); m.classList.add('apx-m');
    function chk() { setBtn(md, !!val(md, 'apxEx') && !!val(md, 'apxExD'), 'Choose the reason type'); }
    md.addEventListener('change', function () { setTimeout(chk, 0); }); md.addEventListener('input', chk);
    K.UI.mok = function () {
      var to = val(md, 'apxEx'), d = val(md, 'apxExD') || day, n = val(md, 'apxExN'); if (!to) return false;
      cs.exception = to; (cs.excLog = cs.excLog || []).push({ date: d, text: 'Marked ' + to + ' from ' + cs.stage + (n ? ': ' + n : '') }); (cs.history = cs.history || []).push({ date: d, text: 'Exception: ' + to + (n ? ' (' + n + ')' : '') });
      if (c && to === 'Declined' && c.status === 'Selected') { c.status = 'Backed off'; c.reason = 'Declined during onboarding'; c.statusDate = d; (c.history = c.history || []).push({ date: d, text: 'Backed off during onboarding' }); }
      K.audit && K.audit('Case ' + cs.id + ' marked ' + to); K.save(); setTimeout(function () { K.render(); }, 0); K.toast(cs.id + ' moved to Exceptions');
    };
    K.enhance(m); chk();
  }
  function caseDots(root) {
    qa(root, '.hx-kb:not(.ux-okb) .hx-kcard[data-case]').forEach(function (card) {
      var top = q(card, '.hx-kcard-top'); if (!top || q(top, '.apx-km')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'apx-km'; b.setAttribute('aria-label', 'Actions'); b.innerHTML = DOTS;
      b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); var cs = caseOf(card.dataset.case); if (cs) K.menu(b, caseItems(cs)); });
      b.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      b.setAttribute('draggable', 'false'); top.appendChild(b);
    });
  }
  new MutationObserver(function () { try { var kb = document.querySelector('.ux-okb'); if (kb) offerDots(kb); if (K.ROOT) caseDots(K.ROOT); } catch (e) { console.error('[Decision forms] menus', e); } }).observe(document.body, { childList: true, subtree: true });

  /* ---------- Decision and offer card menu: only what fits the stage ---------- */
  function kv(rows) { return '<div class="hx-kv ii-kv">' + rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1] || '-') + '</b></div>'; }).join('') + '</div>'; }
  function fd(d) { return d ? K.fmt(d) : ''; }
  function offerInfo(c, final) {
    var o = offOf(c.id) || { chain: [] }, v = K.vac(c.vacancy) || {}, ap = o.chain.filter(function (y) { return y.done; }).length;
    var rows = [['Vacancy', v.name || 'Unlinked'], ['Department', v.dept], ['Salary offered', o.salary ? K.money(o.salary, window.HXCUR.offer(c)) : ''], ['Offer issued date', fd(o.issued)]];
    rows = rows.concat(final ? [['Offer status', o.status || 'Accepted'], ['Offer accepted date', fd(o.accepted)], ['Signed approval', o.approvalFile], ['Notes', o.notes]] : [['Offer status', o.status || 'Not issued yet'], ['Approvals', ap + ' of ' + o.chain.length + ' approved'], ['Signed approval', o.approvalFile], ['Negotiation notes', o.notes]]);
    K.modal(final ? 'Final offer' : 'Offer', '<p class="cpx-sub">' + esc(K.cname(c) + ' · ' + c.id) + '</p>' + kv(rows), '<button class="hx-btn" data-act="mclose">Close</button><button class="hx-btn pri" data-act="mok">View candidate</button>');
    var m = q(K.MD, '.hx-modal'); if (m) m.classList.add('apx-m');
    K.UI.mok = function () { setTimeout(function () { K.ACTIONS.offerOpen({ dataset: { id: c.id } }); }, 0); };
  }
  K.ACTIONS.offerMenu = function (b, e) {
    if (e) e.stopPropagation(); var c = K.cand(b.dataset.id); if (!c) return;
    var col = b.closest('.hx-kc'), st = SK[col && col.dataset.stage] || '';
    var l = [{ label: 'View', fn: function () { K.ACTIONS.offerOpen({ dataset: { id: c.id } }); } }];
    if (st === 'ready' && offOf(c.id) && K.ACTIONS.apCheck) l.push({ label: 'Approval checklist', fn: function () { K.ACTIONS.apCheck({ dataset: { id: c.id } }); } });
    if (st === 'offer' || (st === 'appr' && inOffer(offOf(c.id)))) l.push({ label: 'View offer', fn: function () { offerInfo(c, false); } });
    if (st === 'sel') l.push({ label: 'Final offer', fn: function () { offerInfo(c, true); } });
    K.menu(b, l);
  };

  /* ---------- recruitment fixes (23 Dec) ---------- */
  /* Openings left shows only the number left */
  function openLeft() { qa(document, 'input[name="uxOpenings"]').forEach(function (i) { var m = /^(\d+) of \d+$/.exec(i.value); if (m) i.value = m[1]; });
    qa(document, '.hx-kv span, .hx-kv small, .hx-kv dt, .hx-kv div').forEach(function (l) {
      if (l.children.length || txt(l) !== 'Openings filled') return; var v = l.nextElementSibling, m = v && /^(\d+) of (\d+)/.exec(txt(v)); if (!m) return;
      l.textContent = 'Openings left'; v.textContent = String(Math.max(0, m[2] - m[1]));
    });
  }
  document.addEventListener('change', function (e) { if (e.target && e.target.name === 'vacancy') setTimeout(openLeft, 80); }, true);

  /* Activity next to Hiring progress: the same step list, each with when it happened and who did it */
  function actSteps(pa) {
    var al = q(pa, '.sl-al'); if (!al || al.dataset.apx) return; al.dataset.apx = '1';
    var title = txt(q(document, '.hx-overlay .hx-dtitle')), day = '', items = [];
    [].slice.call(al.children).forEach(function (n) {
      if (n.classList.contains('sl-day')) { day = txt(n).replace(/^[A-Za-z]+,\s*/, ''); return; }
      if (!n.classList.contains('sl-ev')) return;
      var t = txt(q(n, 'b')), sub = txt(q(n, 'small')), u = q(n, 'u'), by = u ? (u.getAttribute('title') || txt(u)) : '', ic = q(n, 'i');
      var when = [day, /\d{1,2}:\d{2}/.test(sub) ? sub : ''].filter(Boolean).join(', ');
      var who = by && by !== title ? by : (!/\d{1,2}:\d{2}/.test(sub) && sub && sub !== title ? sub : '');
      items.push('<li class="done' + (n.classList.contains('red') ? ' apx-red' : '') + '"><i>' + (ic ? ic.innerHTML : '') + '</i><div><b>' + esc(t) + '</b><span>' + esc([when, who ? 'by ' + who : ''].filter(Boolean).join(' · ')) + '</span></div></li>');
    });
    if (!items.length) return;
    var ol = document.createElement('ol'); ol.className = 'jv apx-jv'; ol.innerHTML = items.reverse().join('');
    al.hidden = true; al.after(ol);
  }

  /* info pop-ups (Interview needed first, Round already done) look like the other confirm pop-ups */
  var CFI = '<span class="sl-cf-i"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500 22 20.500H2L12 3.500Z" fill="#fbbf24" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.500M12 17.300v.01" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></span>';
  function infoPop(md) {
    var w = md, m = q(w, '.hx-modal'); if (!m || m.dataset.apxCf || w.classList.contains('sl-cf') || w.classList.contains('sl-pk')) return;
    var k = [].slice.call(m.children), mh = k[0], mf = k[k.length - 1];
    if (!/^(Interview needed first|Round already done)$/.test(txt(mh))) return;
    m.dataset.apxCf = '1';
    var ps = k.slice(1, -1).filter(function (x) { return x.matches('p'); }); if (!ps.length || ps.length !== k.length - 2) return;
    var p = document.createElement('p'); p.className = 'hx-help'; p.innerHTML = ps.map(function (x) { return x.innerHTML; }).join('<br><br>');
    ps.forEach(function (x) { x.remove(); }); mh.after(p);
    w.classList.add('sl-cf'); if (!q(m, '.sl-cf-i')) m.insertAdjacentHTML('afterbegin', CFI);
  }

  /* Recommendation: Recommend, Hold, Reject (saved records keep their value) */
  function relabel(root) {
    if (!root || !root.nodeType) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && /^(TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName) || p && p.isContentEditable ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), t, l = [];
    while ((t = w.nextNode())) if (/ecommend/.test(t.nodeValue) && /\b[Nn]ot recommend(ed)?\b/.test(t.nodeValue)) l.push(t);
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/\bNot recommended\b/g, 'Rejected').replace(/\bNot recommend\b/g, 'Reject').replace(/\bnot recommended\b/g, 'rejected'); });
  }

  /* Edit feedback: with feedback on more than one round, ask which round first */
  var fbEdit0 = K.ACTIONS.intFbEdit;
  if (fbEdit0) K.ACTIONS.intFbEdit = function (b) {
    var self = this, args = arguments, id = b && b.dataset && b.dataset.id; if (id) return fbEdit0.apply(self, args);
    var rec = (K.OV && K.OV.dataset.rec) || '', I = K.DB.interviews || [], cur = I.find(function (x) { return x.id === rec; }), c = cur ? K.cand(cur.cand) : /^CAN/.test(rec) ? K.cand(rec) : null;
    var l = c ? I.filter(function (x) { return x.cand === c.id && (x.feedback || []).length; }).sort(function (a, b2) { return a.at < b2.at ? -1 : 1; }) : [];
    if (l.length < 2) return fbEdit0.apply(self, args);
    var on = cur && l.indexOf(cur) >= 0 ? cur.id : '';
    function avg(x) { var r = x.feedback[0].r || []; return r.length ? (r.reduce(function (a, v) { return a + v; }, 0) / r.length).toFixed(1) : '-'; }
    K.modal('Edit feedback', '<p class="cpx-sub">' + esc(K.cname(c)) + ' has feedback on ' + l.length + ' rounds. Which round do you want to edit?</p><div class="ux2-pk-l apx-rl" role="radiogroup">' + l.map(function (x) {
      var f = x.feedback[0]; return '<button type="button" role="radio" data-r="' + esc(x.id) + '" aria-checked="' + (x.id === on) + '" class="' + (x.id === on ? 'on' : '') + '"><i></i><span><strong>' + esc(x.round) + ' round</strong><small>' + esc([K.fmt(x.at) + (String(x.at).length > 10 ? ', ' + String(x.at).slice(11, 16) : ''), f.sign || f.by].filter(Boolean).join(' · ')) + '</small></span><u>★ ' + avg(x) + '</u></button>';
    }).join('') + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Edit feedback</button>');
    var md = K.MD, m = q(md, '.hx-modal'); m.classList.add('apx-m'); var ok = q(md, '[data-act="mok"]'); ok.disabled = !on;
    q(md, '.apx-rl').addEventListener('click', function (e) { var x = e.target.closest('[data-r]'); if (!x) return; e.stopPropagation(); on = x.dataset.r; qa(md, '.apx-rl [data-r]').forEach(function (y) { var s2 = y === x; y.classList.toggle('on', s2); y.setAttribute('aria-checked', s2); }); ok.disabled = false; });
    K.UI.mok = function () { if (!on) return false; var pick = on; setTimeout(function () { fbEdit0.call(self, { dataset: { id: pick } }); }, 0); };
  };

  var RT = 0;
  new MutationObserver(function () {
    clearTimeout(RT); RT = setTimeout(function () {
      try {
        openLeft(); if (K.MD) infoPop(K.MD);
        qa(document, '.sl-mg .sl-mgp').forEach(actSteps);
        relabel(K.OV); relabel(K.MD); qa(document, '[role="listbox"]').forEach(relabel); if (K.ROOT) relabel(K.ROOT);
      } catch (e) { console.error('[Decision forms] fixes', e); }
    }, 20);
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- assets (23 Dec) ---------- */
  /* row menus: Assign employee opens the issue form; no Return asset / Vacate */
  var menu0 = K.menu;
  if (menu0) K.menu = function (b, items) {
    if (Array.isArray(items) && items.some(function (x) { return x && /^(Add employee|Assign employee|Issue asset|Return asset|Vacate|Maintenance request|Audit asset)$/.test(x.label); })) {
      items = items.filter(function (x) { return !(x && /^(Return asset|Vacate)$/.test(x.label)); }).map(function (x) { return x && /^(Add employee|Assign employee|Issue asset)$/.test(x.label) ? Object.assign({}, x, { label: 'Assign employee' }) : x; });
    }
    return menu0.call(this, b, items);
  };
  /* the asset form: Ownership half width next to Company, no Location, photo as a normal field with an upload button */
  var UP = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>';
  function astForm(ov) {
    var own = q(ov, 'select[name="own"]'); if (!own) return;
    var f = own.closest('.hx-field'); if (f) { f.classList.remove('sl-full'); var nx = f.nextElementSibling; if (nx && nx.tagName === 'DIV' && !nx.children.length && !txt(nx)) nx.remove(); }
    qa(ov, 'input[name="location"]').forEach(function (i) { var w = i.closest('.hx-field'); if (w) w.remove(); });
    var up = q(ov, '#as-photo .as-up'); if (up && !up.dataset.apx) {
      up.dataset.apx = '1'; up.classList.add('apx-up'); up.innerHTML = '<span>Upload photo</span><i>' + UP + '</i>';
      var ref = q(ov, '.hx-drawer-b input.hx-input:not([type=hidden]), .hx-drawer-b .hx-input'); if (ref) { var cs = getComputedStyle(ref); up.style.background = cs.backgroundColor; up.style.borderRadius = cs.borderRadius; up.style.minHeight = cs.height; }
      var box = q(ov, '#as-photo'); if (box) box.classList.add('apx-phbox');
    }
  }
  /* full histories in the normal form width, as cards: name and status first, details under */
  function D2() { return K.DB; }
  function asset2(tag) { return (D2().assets || []).concat(D2().deletedAssets || []).find(function (a) { return a.tag === tag; }); }
  function emp2(id) { return (D2().employees || []).find(function (e) { return e.id === id; }) || {}; }
  function ename2(id) { return emp2(id).name || id || '-'; }
  function issues2(tag) { return (D2().issues || []).filter(function (i) { return i.asset === tag; }); }
  function stays2(tag) { var l = []; issues2(tag).forEach(function (i) { (i.custodians || []).forEach(function (c) { l.push({ i: i, c: c }); }); }); return l.sort(function (x, y) { return x.c.from < y.c.from ? 1 : -1; }); }
  function days2(a, b) { function p(x) { x = String(x).slice(0, 10).split('-'); return Date.UTC(+x[0], x[1] - 1, +x[2]); } return Math.max(0, Math.round((p(b) - p(a)) / 864e5)); }
  function mov2(a) { return a.category !== 'Immovable'; }
  function cost2(m) { return +m.act || 0; }
  function mOf2(tag) { return (D2().maint || []).filter(function (m) { return m.asset === tag; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; }); }
  function usd(v) { return K.money(Math.round((+v || 0) * 100) / 100); }
  var MC = { Requested: 'c-amber', Approved: 'c-blue', 'In progress': 'c-purple', Completed: 'c-green', Closed: 'c-gray', Rejected: 'c-red', Cancelled: 'c-gray' };
  function ch2(t, c) { return '<span class="hx-chip ' + (c || 'c-gray') + '">' + esc(t) + '</span>'; }
  function stats(l) { return '<div class="apx-st">' + l.map(function (x) { return '<div><b>' + x[1] + '</b><span>' + esc(x[0]) + '</span></div>'; }).join('') + '</div>'; }
  function hist(title, a, body, foot) {
    K.modal(esc(title), '<p class="cpx-sub">' + esc((a.desc || a.type || '') + ' · ' + a.tag) + '</p>' + body, foot || '<button class="hx-btn pri" data-act="mclose">Close</button>');
    var m = q(K.MD, '.hx-modal'); if (m) m.classList.add('apx-m', 'apx-hm');
  }
  /* one history card for the whole app: icon, what happened, when, status or amount on the right, details under it */
  var IC = {
    out: '<path d="M7 17 17 7M9 7h8v8"/>', back: '<path d="M17 7 7 17M15 17H7V9"/>', tool: '<path d="M14.5 6.5a4 4 0 0 1 5-1l-2.6 2.6 1 1L20.5 6.500a4 4 0 0 1-5.500 5L8 18.500a2 2 0 0 1-2.800-2.800L12.200 9a4 4 0 0 1 2.300-2.500Z"/>',
    cost: '<path d="M12 4v16M16 8c0-1.700-1.800-2.500-4-2.500S8 6.500 8 8.300s1.800 2.500 4 3 4 1.300 4 3.200-1.800 3-4 3-4-1-4-2.700"/>', buy: '<path d="M6 8h12l1 12H5L6 8ZM9 8V7a3 3 0 0 1 6 0v1"/>', star: '<path d="m12 4 2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8L12 4Z"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', dot: '<circle cx="12" cy="12" r="3"/>'
  };
  /* closed: date, what happened and its status. A click drops the other details down */
  window.HXHC = function (o) {
    var d = o.date ? K.fmt(o.date).split(' ') : null, more = (o.facts && o.facts.length) || o.open || o.edit;
    var tile = d && d.length === 3 ? '<span class="hcd-d ' + (o.tone || '') + '"><b>' + esc(d[0]) + '</b><small>' + esc(d[1] + ' ' + d[2]) + '</small></span>' : '<span class="hcd-d no ' + (o.tone || '') + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[o.ic] || IC.dot) + '</svg></span>';
    var head = tile + '<span class="hcd-t"><b>' + esc(o.title) + '</b><small>' + esc(o.sub || '') + '</small></span>' + (o.amt ? '<strong class="hcd-a">' + esc(o.amt) + '</strong>' : '') + (o.chip || '');
    if (!more) return '<div class="hcd"><div class="hcd-h">' + head + '</div></div>';
    return '<div class="hcd"><button type="button" class="hcd-h" data-hcd aria-expanded="false">' + head + '<svg class="hcd-v" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="hcd-x"><div class="hcd-xi" inert><dl class="hcd-f">' + (o.facts || []).map(function (x) { return '<div' + (x[2] ? ' class="w"' : '') + '><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' + (o.open || o.edit ? '<div class="hcd-b">' + (o.edit ? '<button type="button" ' + o.edit + '>Edit</button>' : '') + (o.open ? '<button type="button" ' + o.act + '>' + esc(o.open) + '</button>' : '') + '</div>' : '') + '</div></div></div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hcd]'); if (!b) return; var c = b.parentNode, on = !c.classList.contains('open');
    c.classList.toggle('open', on); b.setAttribute('aria-expanded', on); q(c, '.hcd-xi').inert = !on; if (on) setTimeout(function () { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 230);
  }, true);
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function handCards(a, act, pick) {
    var m = mov2(a), t = K.iso(K.today()), ev = [];
    stays2(a.tag).forEach(function (x) {
      if (pick === 'now' && x.c.to) return;
      var c = x.c, e = emp2(c.emp), n = ename2(c.emp), go = 'data-act="' + act + '" data-id="' + esc(x.i.id) + '"', d = plural(days2(c.from, c.to || t), 'day'), who = [['Employee ID', c.emp], ['Department', e.dept || '-']], paid = window.HXPAID ? window.HXPAID(a.tag, c) : 0;
      if (c.to) ev.push({ d: c.to, k: 1, o: { ic: 'back', date: c.to, tone: 'gray', title: n, sub: (m ? 'Returned' : 'Moved out') + ' after ' + d, chip: c.retCond === 'Damaged' ? ch2('Damaged', 'c-red') : ch2(m ? 'Returned' : 'Moved out', 'c-gray'), act: go, open: 'Open record', facts: who.concat([['Condition at return', c.retCond || '-'], ['Kept for', d]]) } });
      ev.push({ d: c.from, k: 0, o: { ic: 'out', date: c.from, tone: 'blue', title: n, sub: (m ? 'Given' : 'Moved in') + (c.to ? '' : ' · ' + d + ' so far'), chip: c.to ? '' : ch2(m ? 'In use' : 'Staying', 'c-blue'), act: go, open: 'Open record', facts: who.concat([['Condition at handover', c.cond || x.i.condition || '-'], ['Accessories', x.i.accessories || '-']], paid ? [['Paid by them for repairs', usd(paid)]] : []) } });
    });
    return ev.sort(function (x, y) { return x.d === y.d ? y.k - x.k : x.d < y.d ? 1 : -1; }).map(function (x) { return window.HXHC(x.o); });
  }
  function payers(m) { var s = window.HXSPLIT && cost2(m) ? window.HXSPLIT(m) : []; return s.length ? s.map(function (x) { return ename2(x.emp) + ' ' + usd(x.amt); }).join(', ') : m.bearer || 'Company'; }
  function svcCards(a, act) {
    return mOf2(a.tag).map(function (m) { var t = cost2(m) || +m.est || 0; return window.HXHC({ ic: 'tool', date: m.date, tone: m.status === 'Completed' || m.status === 'Closed' ? 'green' : /Rejected|Cancelled/.test(m.status) ? 'gray' : 'amber', title: m.type || 'Service', sub: m.vendor || 'No vendor yet', chip: ch2(m.status, MC[m.status]), act: 'data-act="' + act + '" data-id="' + esc(m.id) + '"', open: 'Open request', facts: [['Request ID', m.id], [cost2(m) ? 'Cost' : 'Estimate', t ? usd(t) : '-'], ['Paid by', payers(m)], ['Reported by', m.by === 'System' ? 'System' : ename2(m.by)]].concat(m.problem ? [['Problem', m.problem, 1]] : []) }); });
  }
  function costCards(a, act) {
    var l = mOf2(a.tag).filter(cost2).map(function (m) { return window.HXHC({ ic: 'cost', date: m.end || m.date, tone: 'amber', title: m.type || 'Service', sub: m.vendor || 'Repair', amt: usd(cost2(m)), act: 'data-act="' + act + '" data-id="' + esc(m.id) + '"', open: 'Open request', facts: [['Request ID', m.id], ['Status', m.status], ['Paid by', payers(m), 1]] }); });
    if (+a.cost) l.push(window.HXHC({ ic: 'buy', date: a.date, tone: 'blue', title: mov2(a) ? 'Purchased' : 'Acquired', sub: 'Asset cost', amt: usd(a.cost) }));
    return l;
  }
  /* the three cards at the bottom of an asset: two numbers, then the newest history cards */
  function sect(h, sub, facts, cards, none, act, tag) {
    return '<div class="hcs"><div class="hcs-h"><div><h3>' + h + '</h3><p>' + sub + '</p></div>' + (cards.length ? '<button type="button" class="ux2-lk" data-act="' + act + '" data-id="' + esc(tag) + '">View all</button>' : '') + '</div><div class="hcs-n">' + facts.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div><div class="hcs-l">' + (cards.slice(0, 3).join('') || '<p class="ux2-none">' + none + '</p>') + '</div></div>';
  }
  window.HXASTHIST = {
    tab: function (k, a) { var l = k === 'mnt' ? svcCards(a, 'mntView') : handCards(a, 'trnView', k === 'cur' ? 'now' : ''); return l.length ? '<div class="hcl">' + l.join('') + '</div>' : ''; },
    people: function (a) { var m = mov2(a), l = stays2(a.tag), now = l.filter(function (x) { return !x.c.to; }), out = l.length - now.length; return sect(m ? 'Handover history' : 'Stay history', now.length ? (m ? 'Now with ' : 'Now staying: ') + esc(now.length > 2 ? plural(now.length, 'employee') : now.map(function (x) { return ename2(x.c.emp); }).join(' and ')) : m ? 'Nobody has it now' : 'Nobody is staying now', [[m ? 'With employees' : 'Staying now', now.length], [m ? 'Returned' : 'Moved out', out]], handCards(a, 'trnView'), m ? 'Not given to anyone yet.' : 'Nobody has stayed here yet.', 'ux2Hand', a.tag); },
    cost: function (a) { var ms = mOf2(a.tag).filter(cost2), tot = 0; ms.forEach(function (m) { tot += cost2(m); }); return sect('Cost history', ms.length ? 'Last cost on ' + K.fmt(ms[0].end || ms[0].date) : 'Nothing spent after buying it', [['Purchase cost', a.cost ? usd(a.cost) : '-'], ['Spent on repairs', usd(tot)]], costCards(a, 'mntView'), 'No cost noted yet.', 'ux2Cost', a.tag); },
    service: function (a) { var ms = mOf2(a.tag), last = ms.filter(function (m) { return m.status === 'Completed' || m.status === 'Closed'; })[0], open = ms.filter(function (m) { return /Requested|Approved|In progress/.test(m.status); }).length, dn = window.HXDUE ? window.HXDUE(a) : '', lv = a.lastService || (last && (last.end || last.date)); return sect('Service history', open ? plural(open, 'open request') : 'No open request', [['Last service', lv ? K.fmt(lv) : '-'], ['Next service', a.interval ? (dn ? K.fmt(dn) : 'Every ' + a.interval + ' ' + a.unit) : 'Not set']], svcCards(a, 'mntView'), 'Not serviced yet.', 'ux2Svc', a.tag); }
  };
  function every(l, none) { return l.length ? '<div class="apx-hl">' + l.join('') + '</div>' : '<p class="ux2-none">' + none + '</p>'; }
  K.ACTIONS.ux2Hand = function (b) {
    var a = asset2(b.dataset.id); if (!a) return; var m = mov2(a), l = stays2(a.tag), now = l.filter(function (x) { return !x.c.to; }).length;
    hist(m ? 'Handover history' : 'Stay history', a, stats([[m ? 'With now' : 'Staying now', now], [m ? 'Handovers' : 'Move-ins', l.length], [m ? 'Returned' : 'Moved out', l.length - now]]) + every(handCards(a, 'ux2TrnOpen'), m ? 'Not given to anyone yet.' : 'Nobody has stayed here yet.'));
  };
  K.ACTIONS.ux2Svc = function (b) {
    var a = asset2(b.dataset.id); if (!a) return; var ms = mOf2(a.tag), done = ms.filter(function (m) { return m.status === 'Completed' || m.status === 'Closed'; }).length, shut = ms.filter(function (m) { return /Rejected|Cancelled/.test(m.status); }).length, can = !(a.status === 'Disposed' || a.status === 'Written Off');
    hist('Service history', a, stats([['Requests', ms.length], ['Done', done], ['Open', ms.length - done - shut]]) + '<p class="apx-line">' + esc(a.interval ? 'Service every ' + a.interval + ' ' + a.unit : 'No service interval set') + '</p>' + every(svcCards(a, 'ux2MntOpen'), 'Not serviced yet.'),
      '<button class="hx-btn" data-act="mclose">Close</button>' + (can ? '<button class="hx-btn pri" data-act="ux2MntNew" data-id="' + esc(a.tag) + '">New service request</button>' : ''));
  };
  K.ACTIONS.ux2Cost = function (b) {
    var a = asset2(b.dataset.id); if (!a) return; var ms = mOf2(a.tag).filter(cost2), tot = 0; ms.forEach(function (m) { tot += cost2(m); });
    hist('Cost history', a, stats([['Purchase cost', a.cost ? usd(a.cost) : '-'], ['Spent on repairs', usd(tot)], ['Repairs paid', ms.length]]) + every(costCards(a, 'ux2MntOpen'), 'No cost noted yet.'));
  };
  if (!K.ACTIONS.ux2TrnOpen) K.ACTIONS.ux2TrnOpen = function (b) { K.closeModal(); setTimeout(function () { if (K.ACTIONS.trnView) K.ACTIONS.trnView({ dataset: { id: b.dataset.id } }); }, 0); };
  if (!K.ACTIONS.ux2MntOpen) K.ACTIONS.ux2MntOpen = function (b) { K.closeModal(); setTimeout(function () { if (K.ACTIONS.mntView) K.ACTIONS.mntView({ dataset: { id: b.dataset.id } }); }, 0); };
  if (!K.ACTIONS.ux2MntNew) K.ACTIONS.ux2MntNew = function (b) { K.closeModal(); setTimeout(function () { if (K.ACTIONS.mntNewFor) K.ACTIONS.mntNewFor({ dataset: { id: b.dataset.id } }); }, 0); };
  new MutationObserver(function () { try { if (K.OV) astForm(K.OV); } catch (e) { console.error('[Decision forms] assets', e); } }).observe(document.body, { childList: true, subtree: true });

  /* ---------- Employees and Loan & Benefit: no company menu in the header; on Employees it sits next to All Department ---------- */
  function hdrCo() { return document.querySelector('header button[aria-haspopup="listbox"], [role="banner"] button[aria-haspopup="listbox"]'); }
  function coPage() { return /^#\/(employees|loan-benefit|loans|medical|payroll|settings|users|company)(\/|\?|$)/.test(location.hash); }
  function realItems() { var lb = [].slice.call(document.querySelectorAll('[role="listbox"]')).find(function (x) { return !x.closest('.hx') && x.querySelector('[role="menuitem"],[role="option"]'); }); return lb ? qa(lb, '[role="menuitem"],[role="option"]') : []; }
  function pickCo(btn) {
    var h = hdrCo(); if (!h) return; h.click();
    setTimeout(function () {
      var cur = txt(h), names = realItems().map(txt).filter(Boolean);
      if (h.getAttribute('aria-expanded') === 'true') h.click();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (!names.length) return;
      var back = '#/' + (location.hash.replace(/^#\//, '').split(/[/?]/)[0] || 'dashboard');
      var AL = window.HXALL, ALL = 'All companies', canAll = AL && AL.routes.test(location.hash);
      if (canAll) { names = [ALL].concat(names); if (AL.on()) cur = ALL; }
      coPop(btn, names, cur, function (n) {
        if (canAll && n === ALL) { AL.set(true); allRefresh(); return; }
        if (AL && AL.flag()) { AL.set(false); if (n === txt(h)) { allRefresh(); return; } }
        if (n === cur) return; BACK = { to: back, until: Date.now() + 20000, n: 0 }; h.click(); setTimeout(function () { var it = realItems().find(function (x) { return txt(x) === n; }); if (it) it.click(); }, 60); });
    }, 60);
  }
  /* the company list looks like the app's own filter lists: a search box, then the companies, the chosen one marked */
  window.HXCOPOP = coPop;
  function coPop(anchor, names, cur, pick) {
    var old = document.querySelector('.apx-pop'); if (old) { old.remove(); return; }
    var w = document.createElement('div'); w.className = 'apx-pop'; w.setAttribute('role', 'listbox');
    w.innerHTML = '<input class="apx-pop-q" placeholder="Search company" aria-label="Search company"><div class="apx-pop-l"></div>';
    var r = anchor.getBoundingClientRect(); w.style.left = Math.max(8, Math.min(r.left, innerWidth - 268)) + 'px'; w.style.top = (r.bottom + 6) + 'px'; w.style.minWidth = Math.max(240, r.width) + 'px';
    function draw(qs) { var nq = (qs || '').toLowerCase(); q(w, '.apx-pop-l').innerHTML = names.filter(function (n) { return !nq || n.toLowerCase().indexOf(nq) >= 0; }).map(function (n) { return '<button type="button" role="option" aria-selected="' + (n === cur) + '" class="' + (n === cur ? 'on' : '') + '" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') || '<p class="apx-pop-none">No company matches</p>'; }
    function off() { w.remove(); document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', key, true); }
    function out(e) { if (!w.contains(e.target) && !anchor.contains(e.target)) off(); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); off(); } }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (!b) return; e.stopPropagation(); off(); pick(b.dataset.n); });
    q(w, '.apx-pop-q').addEventListener('input', function (e) { draw(e.target.value); });
    document.body.appendChild(w); draw(''); setTimeout(function () { document.addEventListener('mousedown', out, true); document.addEventListener('keydown', key, true); var i = q(w, '.apx-pop-q'); if (i) i.focus(); }, 0);
  }
  /* the lists ask again when the choice changes between one company and all of them */
  function allRefresh() {
    try { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); } catch (e) {}
    var b = '#/' + (location.hash.replace(/^#\//, '').split(/[/?]/)[0] || 'dashboard'); BACK = { to: b, until: Date.now() + 8000, n: 0 };
    location.hash = '#/dashboard'; setTimeout(coMenus, 400);
  }
  function makeCo(src) {
    var mine = src.cloneNode(true); mine.setAttribute('data-apx-co', '1'); mine.removeAttribute('style');
    qa(mine, '[style]').forEach(function (x) { if (/display:\s*none/.test(x.getAttribute('style'))) x.style.removeProperty('display'); });
    var b = q(mine, 'button') || mine; b.removeAttribute('aria-expanded'); b.removeAttribute('disabled'); b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-label', 'Company');
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); pickCo(b); });
    return mine;
  }
  function label(mine, lab) { var bb = q(mine, 'button') || mine, tn = null, wk = document.createTreeWalker(bb, NodeFilter.SHOW_TEXT), t; while ((t = wk.nextNode())) { if (t.nodeValue.trim()) { tn = t; break; } } if (tn && tn.nodeValue.trim() !== lab) tn.nodeValue = lab; bb.title = lab; }
  function coMenus() {
    var h = hdrCo(); if (!h) return; var w = h.parentElement, on = coPage();
    if (on && w.style.display !== 'none') { w.style.setProperty('display', 'none', 'important'); w.dataset.apxHide = '1'; }
    if (!on && w.dataset.apxHide) { w.style.removeProperty('display'); delete w.dataset.apxHide; }
    if (!on) { qa(document, '[data-apx-co]').forEach(function (x) { x.remove(); }); return; }
    var AE = window.HXALL && window.HXALL.emp && window.HXALL.emp(), lab = window.HXALL && window.HXALL.on() ? (AE ? window.HXALL.label() : 'All companies') : txt(h);
    /* the page title names the company; with all companies it says so */
    var real = txt(h), tt = qa(document, 'main p, main h1, main h2').find(function (x) { var r = x.getBoundingClientRect(); return r.top > 70 && r.top < 170 && r.left < 160 && !x.closest('.hx') && !x.children.length && (txt(x) === real || x.dataset.apxT); });
    if (tt) { if (lab === 'All companies' || AE) { if (!tt.dataset.apxT) tt.dataset.apxT = '1'; if (txt(tt) !== lab) tt.textContent = lab; } else if (tt.dataset.apxT) { delete tt.dataset.apxT; if (txt(tt) !== real) tt.textContent = real; } }
    /* Employees has its own company menu beside the sort button (hx-emp.js) */
    if (AE) { qa(document, '[data-apx-co]').forEach(function (x) { x.remove(); }); return; }
    /* 1. a list with department and position filters: next to All Department */
    var pos = qa(document, 'button[aria-haspopup="menu"]').find(function (b) { return /^All Sub-Departments?$/.test(txt(b)) && !b.closest('.hx') && b.getBoundingClientRect().width; });
    var dep = pos && pos.parentElement && pos.parentElement.previousElementSibling && q(pos.parentElement.previousElementSibling, 'button[aria-haspopup="menu"]');
    if (dep && dep.closest('[data-apx-co]')) dep = null;
    if (!dep) dep = qa(document, 'button[aria-haspopup="menu"]').find(function (b) { return txt(b) === 'All Department' && !b.closest('[data-apx-co]') && !b.closest('.hx') && b.getBoundingClientRect().width; });
    if (dep && !/^#\/payroll(\/|\?|$)/.test(location.hash)) { /* Payroll keeps the company menu at the top right, beside the rate */
      var dw = dep.parentElement, mine = dw.parentElement.querySelector(':scope > [data-apx-co]');
      qa(document, '[data-apx-co]').forEach(function (x) { if (x !== mine) x.remove(); });
      if (!mine) { mine = makeCo(dw); dw.parentElement.insertBefore(mine, dw); }
      var bx = q(mine, 'button'); bx.removeAttribute('disabled'); if (!dep.disabled && bx.className !== dep.className) bx.className = dep.className;
      var pr = dw.parentElement; if (pr.style.flexDirection !== 'row') { pr.style.setProperty('display', 'flex', 'important'); pr.style.setProperty('flex-direction', 'row', 'important'); pr.style.setProperty('gap', '8px'); pr.style.setProperty('align-items', 'center'); pr.style.setProperty('width', 'auto', 'important'); pr.style.setProperty('min-width', 'max-content', 'important'); pr.style.setProperty('flex', '0 0 auto', 'important'); pr.style.setProperty('max-width', 'none', 'important'); }
      [mine, dw].forEach(function (x) { x.style.setProperty('width', '180px', 'important'); x.style.setProperty('flex', '0 0 180px'); });
      label(mine, lab); return;
    }
    /* 2. otherwise: at the top right of the page, where the page's own filters sit */
    var title = qa(document, 'main p, main h1, main h2').find(function (x) { var r = x.getBoundingClientRect(); return r.top > 80 && r.top < 160 && r.left < 120 && !x.closest('.hx') && txt(x); });
    var row = title; for (var i = 0; row && i < 6; i++) { row = row.parentElement; if (row && row.getBoundingClientRect().width > innerWidth * 0.6) break; }
    if (!row || row.closest('.hx')) return;
    var slot = row.querySelector('[data-apx-cos]'), grp = null;
    if (!slot) { var grp = row.lastElementChild && !row.lastElementChild.contains(title) && row.lastElementChild.getBoundingClientRect().left > innerWidth / 2 ? row.lastElementChild : null; slot = row.querySelector('[data-apx-cos]'); }
    if (!slot) {
      slot = document.createElement('div'); slot.setAttribute('data-apx-cos', '1');
      if (grp) { slot.className = 'apx-cos2'; grp.insertBefore(slot, grp.firstChild); grp.style.setProperty('display', 'flex'); grp.style.setProperty('align-items', 'center'); grp.style.setProperty('gap', '8px'); }
      else { slot.className = 'apx-cos'; row.appendChild(slot); row.style.setProperty('position', 'relative'); }
    }
    var mine2 = slot.querySelector('[data-apx-co]');
    qa(document, '[data-apx-co]').forEach(function (x) { if (x !== mine2) x.remove(); });
    if (!mine2) { slot.innerHTML = '<button type="button" class="apx-cob"><span></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'; mine2 = slot.firstElementChild; mine2.setAttribute('data-apx-co', '1'); q(mine2, 'span').textContent = lab; mine2.addEventListener('click', function (e) { e.stopPropagation(); pickCo(mine2); }); }
    var sp = q(mine2, 'span'); if (sp.textContent !== lab) sp.textContent = lab; mine2.title = lab;
  }
  var CT = 0; new MutationObserver(function () { clearTimeout(CT); CT = setTimeout(function () { try { coMenus(); } catch (e) { console.error('[Decision forms] company menu', e); } }, 40); }).observe(document.body, { childList: true, subtree: true });
  /* switching company sends the app to the dashboard; come back to Employees */
  var BACK = null;
  function goBack() { if (!BACK) return; if (Date.now() > BACK.until || BACK.n > 4) { BACK = null; return; } if (location.hash.indexOf(BACK.to) !== 0) { BACK.n++; location.hash = BACK.to; } else if (BACK.n) BACK = null; }
  window.addEventListener('hashchange', function () { setTimeout(coMenus, 50); setTimeout(goBack, 300); });
  setInterval(goBack, 1000);

  /* ---------- assets, part 2 (23 Dec) ---------- */
  var PLUS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var SRCH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var STC = { 'In stock': 'c-green', Vacant: 'c-green', Issued: 'c-blue', Occupied: 'c-blue', 'Under maintenance': 'c-amber', Transferred: 'c-gray', Disposed: 'c-gray', 'Written Off': 'c-red' };
  /* audit form: the asset is chosen with + like the other forms */
  function auField() {
    var o = K.OV, aq = o && q(o, '.au-q'); if (!aq) return;
    var f = q(aq, '.apx-auf');
    if (!f) {
      aq.insertAdjacentHTML('afterbegin', '<div class="apx-auf">' + K.field('Asset category', K.sel('auCat', ['Movable', 'Immovable'], '', 'Select'), true) + '<div class="hx-field sl-ppl pk-f off">' + window.SLPeople.field('Asset*', [], 'x', 'x') + '</div></div>');
      f = q(aq, '.apx-auf'); var s = q(f, 'select'), ok = window.HXCO && window.HXCO.ok ? window.HXCO.ok : function () { return true; }; K.enhance(f);
      s.addEventListener('change', function (e) { e.stopPropagation(); q(f, '.pk-f').classList.toggle('off', !s.value); K.clearErr(o); });
      q(f, '.pk-f').addEventListener('click', function (e) {
        e.stopPropagation(); if (!s.value) return K.setErr(o, 'Asset category', 'Choose the category first');
        window.HXPICKA({ cat: s.value, list: (K.DB.assets || []).filter(function (a) { return a.status !== 'Disposed' && a.status !== 'Written Off' && ok(a.company); }), done: function (t) { K.ACTIONS.auPick({ dataset: { id: t } }); auField(); } });
      });
    }
    var tag = (q(o, 'input[name="tag"]') || {}).value; f.hidden = !!tag;
  }
  /* maintenance form: Vendor as a normal dropdown, with Add new vendor */
  function venField(ov) {
    var vi = q(ov, 'input[name="vendor"][list]'); if (!vi || vi.dataset.apx) return; vi.dataset.apx = '1';
    var names = qa(ov, '#as-vlist option').map(function (o) { return o.value; }).filter(Boolean), fw = vi.closest('.hx-field'); if (!fw) return;
    var nf = document.createElement('div'); nf.innerHTML = K.field('Vendor', K.sel('apxVen', names.concat([['__new', '+ Add new vendor']]), '', 'Select')); nf = nf.firstElementChild;
    fw.parentNode.insertBefore(nf, fw); fw.hidden = true; fw.style.display = 'none'; vi.removeAttribute('list');
    var nv = null;
    q(nf, 'select').addEventListener('change', function (e) {
      var v = e.target.value;
      if (v === '__new') { if (!nv) { var d = document.createElement('div'); d.innerHTML = K.field('New vendor name', K.inp('apxNewVen', ''), true); nv = d.firstElementChild; nf.after(nv); q(nv, 'input').addEventListener('input', function (x) { vi.value = x.target.value; }); K.enhance(ov); } vi.value = ''; q(nv, 'input').focus(); }
      else { if (nv) { nv.remove(); nv = null; } vi.value = v; }
    });
    K.enhance(ov);
  }
  /* Service List: a search box like the other lists */
  var SQ = '';
  function svcSearch() {
    var sec = qa(document, 'section.hx-sec').find(function (x) { return x.dataset.list === 'Service List' || txt(q(x, '.hx-sec-t')) === 'Service List'; }); if (!sec) return;
    var tb = q(sec, '.hx-toolbar'); if (!tb) { tb = document.createElement('div'); tb.className = 'hx-toolbar'; var sb = q(sec, '.hx-sec-b'); if (!sb) return; sb.insertBefore(tb, sb.firstChild); }
    var i = q(tb, '.apx-svq'); if (!i) { tb.insertAdjacentHTML('afterbegin', '<input class="hx-input apx-svq" type="search" placeholder="Search ID, asset, type, site" aria-label="Search services">'); i = q(tb, '.apx-svq'); i.value = SQ; i.addEventListener('input', function () { SQ = i.value; filt(); }); }
    function filt() { var n = SQ.toLowerCase().trim(); qa(sec, 'tbody tr').forEach(function (r) { r.style.display = !n || r.textContent.toLowerCase().indexOf(n) >= 0 ? '' : 'none'; }); }
    filt();
  }
  /* Issue and return page: Asset, Move-in and Move-out cards in one style, with View asset / View history */
  function tRow(c, m, out, i0) { var e = emp2(c.emp); return '<div class="apx-tr"><em>' + ini(ename2(c.emp)) + '</em><span><b>' + esc(ename2(c.emp)) + '</b><small>' + esc([c.emp, e.dept].filter(Boolean).join(' · ')) + '</small><small>' + esc(out ? K.fmt(c.to) + ' · ' + (c.retCond || 'condition not noted') : K.fmt(c.from) + ' · ' + (c.cond || (i0 && i0.condition) || 'condition not noted')) + '</small></span>' + (out ? ch2(m ? 'Returned' : 'Moved out', 'c-gray') : c.to ? ch2(m ? 'Returned' : 'Moved out', 'c-gray') : ch2(m ? 'With employee' : 'Staying', 'c-blue')) + '</div>'; }
  function tCard(title, sub, btn, body) { return '<div class="apx-tc"><div class="apx-tc-h"><div><h3>' + esc(title) + '</h3><p>' + esc(sub) + '</p></div>' + btn + '</div>' + body + '</div>'; }
  function vBtn(act, id, t) { return '<button type="button" class="apx-vb" data-act="' + act + '" data-id="' + esc(id) + '">' + t + '</button>'; }
  function trnCards(ov) {
    var id = ov.dataset.rec; if (!/^TRN/.test(id || '')) return; var i = (D2().issues || []).find(function (x) { return x.id === id; }); if (!i) return;
    var a = asset2(i.asset) || { tag: i.asset }, m = mov2(a), cs = i.custodians || [], now = cs.filter(function (c) { return !c.to; }), ret = cs.filter(function (c) { return c.to; });
    var secs = qa(ov, '.rec-lc,.rec-low > section').filter(function (s) { return !s.dataset.apx && q(s, 'h3'); }), find = function (re) { return secs.find(function (s) { return re.test(txt(q(s, 'h3'))); }); };
    var sa = find(/^Asset$/), si = find(/^(Handover|Handover history|Move-in history)$/), so = find(/^(Return|Move out|Return history|Move-out history)$/);
    if (sa) { sa.dataset.apx = '1'; sa.dataset.ux2 = '1'; sa.classList.add('apx-tcs'); sa.innerHTML = tCard('Asset', a.tag, vBtn('astView', a.tag, 'View asset'), '<div class="apx-ta">' + (window.SLPhoto ? window.SLPhoto(a.tag) : '') + '<span><b>' + esc(a.desc || a.type || a.tag) + '</b><small>' + esc([a.type, a.serial || a.reg || a.address].filter(Boolean).join(' · ')) + '</small><small>' + esc([a.company, a.site].filter(Boolean).join(' · ')) + '</small></span>' + ch2(a.status || '-', STC[a.status]) + '</div>' + stats([['Condition now', esc(a.condition || '-')], ['Purchase cost', usd(a.cost)], [m ? 'With' : 'Staying', now.length + (now.length === 1 ? ' person' : ' people')]])); }
    if (si) { si.dataset.apx = '1'; si.dataset.ux2 = '1'; si.classList.add('apx-tcs'); si.innerHTML = tCard(m ? 'Handover history' : 'Move-in history', cs.length + (cs.length === 1 ? (m ? ' handover' : ' move-in') : (m ? ' handovers' : ' move-ins')), vBtn('ux2Hand', a.tag, 'View history'), '<div class="apx-tl">' + cs.slice().sort(function (x, y) { return x.from < y.from ? 1 : -1; }).map(function (c) { return tRow(c, m, false, i); }).join('') + '</div><div class="apx-t2"><div><span>Accessories</span><b>' + esc(i.accessories || '-') + '</b></div><div><span>Acknowledged</span><b>' + (i.ack ? esc(K.fmt(i.ackDate)) : 'Pending') + '</b></div></div>'); }
    if (so) { so.dataset.apx = '1'; so.dataset.ux2 = '1'; so.classList.add('apx-tcs'); so.innerHTML = tCard(m ? 'Return history' : 'Move-out history', ret.length + ' of ' + cs.length + (m ? ' returned' : ' moved out'), vBtn('ux2Hand', a.tag, 'View history'), ret.length ? '<div class="apx-tl">' + ret.slice().sort(function (x, y) { return x.to < y.to ? 1 : -1; }).map(function (c) { return tRow(c, m, true); }).join('') + '</div>' : '<p class="apx-none">' + (m ? 'Not returned yet.' : 'Nobody has moved out yet.') + '</p>'); }
    qa(ov, 'button[data-act="trnNewFor"]').forEach(function (b) { if (/^\+?\s*Add employee$/.test(txt(b))) b.textContent = txt(b).replace('Add employee', 'Assign employee'); });
  }
  var AT = 0; new MutationObserver(function () { clearTimeout(AT); AT = setTimeout(function () { try { if (K.OV) { trnCards(K.OV); venField(K.OV); auField(); } svcSearch(); } catch (e) { console.error('[Decision forms] assets 2', e); } }, 60); }).observe(document.body, { childList: true, subtree: true });

  /* ---------- Shift Management (Attendance & Shift) is switched off for now: no dock item, its routes go to the Dashboard ---------- */
  function noShift() {
    if (/^#\/(attendance|shifts|working-days)(\/|\?|$)/.test(location.hash)) location.replace('#/dashboard');
    var nav = document.querySelector('[aria-label="Primary navigation"]'); if (!nav) return;
    qa(nav, 'a,button').forEach(function (x) { if (x.getAttribute('aria-label') === 'Attendance & Shift') { var c = x; while (c.parentElement && c.parentElement !== nav && c.parentElement.children.length === 1) c = c.parentElement; if (c.style.display !== 'none') c.style.setProperty('display', 'none', 'important'); } });
  }
  window.addEventListener('hashchange', noShift); noShift();
  new MutationObserver(function () { clearTimeout(noShift.t); noShift.t = setTimeout(noShift, 50); }).observe(document.body, { childList: true, subtree: true });
  window.HXAPX = { toOffer: toOffer, toSelected: toSelected, toStop: toStop };
})();

/* Every popup form: when it is taller than the screen, the title and the buttons stay in view and only the fields scroll */
(function () {
  'use strict';
  function fit() {
    [].forEach.call(document.querySelectorAll('.hx-modal-wrap:not(.sl-cf) > .hx-modal'), function (m) {
      var f = m.querySelector(':scope > .hx-mf'), o = getComputedStyle(m).overflowY, on = !!f && (o === 'auto' || o === 'scroll') && m.scrollHeight > m.clientHeight + 1;
      if (m.classList.contains('fx-sc') !== on) m.classList.toggle('fx-sc', on);
    });
  }
  var T = 0; function soon() { cancelAnimationFrame(T); T = requestAnimationFrame(fit); }
  new MutationObserver(function (l) { if (document.querySelector('.hx-modal-wrap')) soon(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  window.addEventListener('resize', soon); document.addEventListener('input', soon, true);
})();
