/* Employee details the app's own record has no place for: local number, country, reporting managers, employment status,
   the emergency contact's address and the bank account. Kept with the add-on data (DB.empMore, by person).
   They are shown inside the sections of View details they belong to; Bank Details is an item of its own under General Information, after Identity Documents, and works like the app's items there. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) return; var esc = K.esc, field = K.field, inp = K.inp, sel = K.sel;
  var LANDS = ['Ghana', 'Liberia', 'Sierra Leone', 'Guinea'], STAT = ['Active', 'On Leave', 'Resigned', 'Terminated'], ATYPE = ['Savings', 'Current', 'NRI'];
  var PEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg>';
  var EYE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/></svg>';
  function txt(n) { return n ? n.textContent.trim() : ''; }
  /* sample values for the employees the app came with, until somebody saves the real ones */
  var BANKS = [['Ecobank Liberia', 'Ashmun Street, Monrovia', 'ECOCLRLM'], ['United Bank for Africa Liberia', 'Broad Street, Monrovia', 'UNAFLRLM'], ['Liberian Bank for Development and Investment', 'Ashmun Street, Monrovia', 'LBDILRLM'], ['GTBank Liberia', '13th Street, Sinkor', 'GTBILRLM']], SC = {};
  function sample(id) {
    if (SC[id]) return SC[id]; if (K.DB.demoV !== 1) return {}; var l = K.DB.employees, e = l.find(function (x) { return x.pid === id; }); if (!e || !(K.DB.demoPid ? K.DB.demoPid > e.doj : true)) return {};
    var h = 7; id.split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); var b = BANKS[h % BANKS.length], near = l.filter(function (x) { return x.company === e.company && x.pid && x.pid !== id && x.status === 'Active'; }), top = near.filter(function (x) { return x.designation === 'Administration'; }), m1 = top[0] || near[0], m2 = top[1] || near[1], n8 = String(10000000 + h % 89999999);
    return (SC[id] = { localNo: '+23188' + String(1000000 + h % 8999999), country: 'Liberia', status: 'Active', emAddr: (h % 90 + 10) + ' Tubman Boulevard, Monrovia', bankHolder: e.name, bankName: b[0], bankAddr: b[1], bankAcc: '00' + n8, bankType: h % 3 ? 'Savings' : 'Current', bankCode: b[2], rm1: m1 ? m1.pid : '', rm1n: m1 ? m1.name : '', rm2: m2 ? m2.pid : '', rm2n: m2 ? m2.name : '' });
  }
  function get(id) { return (K.DB.empMore || {})[id] || sample(id); }
  function set(id, o) { if (!id) return; K.DB.empMore = K.DB.empMore || {}; K.DB.empMore[id] = Object.assign({}, get(id), o); K.save(); }
  function pid() { var m = /^#\/employees\/([0-9a-f-]{36})/i.exec(location.hash); return m ? m[1] : ''; }

  /* everybody on the payroll, for the two manager fields */
  var PP = null, WAIT = null;
  function people() { return PP ? Promise.resolve(PP) : WAIT || (WAIT = window.HRMS_API.get('payroll/overview').then(function (x) { WAIT = null; return PP = x.people.map(function (p) { return { id: p.id, co: p.company_id, name: [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' '), code: p.new_employee_id || p.code || p.employee_code || '' }; }).sort(function (a, b) { return a.name < b.name ? -1 : 1; }); }, function (e) { WAIT = null; throw e; })); }

  function form(title, body, ok) {
    K.modal(title, '<div class="cpx-fb"><div class="cpx-g">' + body + '</div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>'); var md = K.MD; md.querySelector('.hx-modal').classList.add('cpx-form'); K.enhance(md);
    K.UI.mok = function () {
      [].forEach.call(md.querySelectorAll('.hx-err'), function (e) { e.textContent = ''; }); var d = {}, bad = false; md.querySelectorAll('.hx-modal [name]').forEach(function (i) { d[i.name] = i.value.trim(); });
      function err(l, t) { var e = md.querySelector('[data-err="' + l + '"]'); if (e) e.textContent = t; bad = true; } ok(d, err); if (bad) { var f = [].find.call(md.querySelectorAll('.hx-err'), function (e) { return e.textContent; }); if (f) f.scrollIntoView({ block: 'center' }); return false; } K.toast('Saved'); show();
    }; return md;
  }
  function wide(h) { return '<div class="cpx-w">' + h + '</div>'; }
  function tel(v) { return !v || /^\+?\d{6,15}$/.test(v.replace(/[\s()-]/g, '')); }
  function editLocal(id) { form('Edit local number', wide(field('Local Number', inp('localNo', get(id).localNo, 'tel', 'maxlength="20"'))), function (d, err) { if (!tel(d.localNo)) return err('Local Number', 'Enter a valid number'); set(id, { localNo: d.localNo.replace(/[\s()-]/g, '') }); }); }
  function editAddr(id) { form('Edit emergency contact address', wide(field('Emergency Contact Address', K.ta('emAddr', get(id).emAddr))), function (d) { set(id, { emAddr: d.emAddr }); }); }
  function editJob(id) {
    people().then(function (all) {
      var o = get(id), me = all.find(function (p) { return p.id === id; }) || {}, l = all.filter(function (p) { return p.id !== id; }), near = l.filter(function (p) { return p.co === me.co; }), opt = (near.length ? near.concat(l.filter(function (p) { return p.co !== me.co && (p.id === o.rm1 || p.id === o.rm2); })) : l).map(function (p) { return [p.id, p.name + (p.code ? ' (' + p.code + ')' : '')]; });
      form('Edit reporting and status', field('Country', sel('country', LANDS, o.country, 'Select')) + field('Employment Status', sel('status', STAT, o.status || 'Active')) + wide(field('Reporting Manager 1', sel('rm1', opt, o.rm1, 'Select'))) + wide(field('Reporting Manager 2', sel('rm2', opt, o.rm2, 'Select'))), function (d, err) {
        if (d.rm2 && !d.rm1) return err('Reporting Manager 1', 'Choose the first manager'); if (d.rm1 && d.rm1 === d.rm2) return err('Reporting Manager 2', 'Choose a different person');
        var nm = function (x) { return (all.find(function (p) { return p.id === x; }) || {}).name || ''; }; set(id, { country: d.country, status: d.status, rm1: d.rm1, rm2: d.rm2, rm1n: nm(d.rm1), rm2n: nm(d.rm2) });
      });
    }, function () { K.toast('The employee list could not be loaded. Try again.', true); });
  }
  function editBank(id, done) {
    var o = get(id); form('Edit bank details', wide(field('Account Holder Name', inp('bankHolder', o.bankHolder, 'text', 'maxlength="120"'), true)) + wide(field('Bank Name', inp('bankName', o.bankName, 'text', 'maxlength="120"'), true)) + wide(field('Bank Address', inp('bankAddr', o.bankAddr, 'text', 'maxlength="200"'))) + field('Account Number', inp('bankAcc', o.bankAcc, 'text', 'maxlength="34" autocomplete="off"'), true) + field('Account Type', sel('bankType', o.bankType && ATYPE.indexOf(o.bankType) < 0 ? ATYPE.concat(o.bankType) : ATYPE, o.bankType, 'Select'), true) + wide(field('IFSC / SWIFT Code', inp('bankCode', o.bankCode, 'text', 'maxlength="11"'))), function (d, err) {
      [['bankHolder', 'Account Holder Name'], ['bankName', 'Bank Name'], ['bankAcc', 'Account Number'], ['bankType', 'Account Type']].forEach(function (x) { if (!d[x[0]]) err(x[1], 'Required'); });
      d.bankAcc = d.bankAcc.replace(/\s/g, ''); d.bankCode = d.bankCode.replace(/\s/g, '').toUpperCase(); if (d.bankAcc && !/^[A-Za-z0-9-]{5,34}$/.test(d.bankAcc)) err('Account Number', 'Use 5 to 34 letters and numbers'); if (d.bankCode && !/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(d.bankCode)) err('IFSC / SWIFT Code', 'Use 8 or 11 letters and numbers');
      if ([].some.call(K.MD.querySelectorAll('.hx-err'), function (e) { return e.textContent; })) return; OPEN = false; set(id, d); done();
    });
  }

  /* visa: filled from the onboarding case (Visa in process) of this employee; without a case it is kept here. An edit goes to where the data is */
  function visaCase() { var w = window.HXASTX && window.HXASTX.who(); return w && w.cand && (K.DB.cases || []).find(function (c) { return c.cand === w.cand.id; }) || null; }
  function visa(id) { var c = visaCase(); return c ? c.visa || {} : (K.DB.empMore || {})[id] && K.DB.empMore[id].visa || {}; }
  function visaHtml(id) { var z = visa(id); return '<div class="emx-g">' + box('Visa / Work Permit Ref', z.ref) + box('Visa Status', z.status) + box('Invitation Letter Ref', z.invite) + box('Invitation Letter', z.inviteFile) + '</div>'; }
  function editVisa(id) {
    var z = visa(id), c = visaCase(); form(z.ref || z.status ? 'Edit visa details' : 'Add visa details', field('Visa / work permit ref', inp('ref', z.ref, 'text', 'maxlength="60"')) + field('Visa status', sel('status', ['Not started', 'Applied', 'Approved', 'Rejected', 'Non-Applicable'], z.status, 'Select'), true) + field('Invitation letter ref', inp('invite', z.invite, 'text', 'maxlength="60"')) + field('Invitation letter', K.fileInp('inviteFile', z.inviteFile)), function (d, err) {
      if (!d.status) return err('Visa status', 'Required'); if (!d.ref && ['Applied', 'Approved', 'Rejected'].indexOf(d.status) >= 0) return err('Visa / work permit ref', 'Required'); if (c) { Object.assign(c.visa, d); K.save(); } else set(id, { visa: d });
    });
  }

  /* ---------- Visa Details and Bank Details: items in the list on the right, shown in the place of the app's own section ---------- */
  var ITEMS = [['visa', 'Visa Details'], ['bank', 'Bank Details']], KEY = 'bank';
  var OPEN = false, ON = '', ROW = '[data-navigation-menu-item-row]';
  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.500" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="12" cy="18.500" r="1.800"/></svg>';
  function box(l, v, b) { v = v ? esc(v) : '-'; return '<div class="emx-f"><span>' + l + '</span><b title="' + v + '">' + v + '</b>' + (b || '') + '</div>'; }
  function bankHtml(id) {
    var o = get(id), no = o.bankAcc ? (OPEN ? o.bankAcc : '•••• ' + String(o.bankAcc).slice(-4)) : '', t = (OPEN ? 'Hide' : 'Show') + ' account number';
    return '<div class="emx-g">' + box('Account Holder Name', o.bankHolder) + box('Bank Name', o.bankName) + box('Bank Address', o.bankAddr) + box('IFSC / SWIFT Code', o.bankCode) +
      box('Account Number', no, no ? '<button type="button" class="emx-e" data-emx="eye" aria-pressed="' + OPEN + '" aria-label="' + t + '" title="' + t + '">' + EYE + '</button>' : '') + box('Account Type', o.bankType) + '</div>';
  }
  function bankMenu(b) { K.menu(b, [{ label: 'Edit Details', fn: function () { KEY === 'visa' ? editVisa(pid()) : editBank(pid(), show); } }]); }
  /* the list, its rows, the section beside it and the heading above both */
  function parts() {
    var t = [].find.call(document.querySelectorAll('main ' + ROW + ':not(.emx-bk)'), function (x) { return txt(x) === 'Identity Documents'; }); if (!t) return null;
    var sec = t.closest('[data-navigation-menu-section-id]'), nav = sec && sec.parentElement, side = nav; while (side && !(side.previousElementSibling && side.previousElementSibling.tagName === 'SECTION' || side.previousElementSibling && side.previousElementSibling.classList.contains('emx-bp'))) side = side.parentElement; if (!side || side.tagName === 'MAIN') return null;
    var row = side.parentElement, main = [].find.call(row.children, function (x) { return x.tagName === 'SECTION' && x !== side; }), h = row.previousElementSibling && row.previousElementSibling.querySelector('p:not(.emx-bt)');
    return { li: t.closest('li'), nav: nav, side: side, row: row, main: main, h: h };
  }
  function look(P, on) {
    var all = [].slice.call(P.nav.querySelectorAll(ROW)), mine = function (x) { return x.classList.contains('emx-bk'); }, sel = all.find(function (x) { return !mine(x) && x.getAttribute('data-selected') === 'true'; }), off = all.find(function (x) { return !mine(x) && x.getAttribute('data-selected') !== 'true' && !x.dataset.emxWas; });
    if (on) { if (sel) { look.on = sel.className; if (off) look.off = off.className; sel.dataset.emxWas = '1'; sel.setAttribute('data-selected', 'false'); sel.className = look.off; } all.filter(mine).forEach(function (me) { var o = me.dataset.emxK === KEY, c = (o ? look.on : look.off) + ' emx-bk'; if (look.on && look.off && me.getAttribute('data-selected') !== String(o)) { me.className = c; me.setAttribute('data-selected', String(o)); } }); }
    else { all.forEach(function (x) { if (x.dataset.emxWas) { delete x.dataset.emxWas; x.className = look.on; x.setAttribute('data-selected', 'true'); } }); all.filter(mine).forEach(function (me) { me.className = (look.off || off && off.className || me.className.replace(' emx-bk', '')) + ' emx-bk'; me.setAttribute('data-selected', 'false'); }); }
    P.nav.toggleAttribute('data-emx-on', on);
  }
  function bankClose() { if (!ON) return; ON = ''; OPEN = false; var P = parts(); if (P) look(P, false); [].forEach.call(document.querySelectorAll('.emx-bp,.emx-bt'), function (x) { x.remove(); }); [].forEach.call(document.querySelectorAll('[data-emx-hid]'), function (x) { x.removeAttribute('data-emx-hid'); }); }
  function bankShow() {
    var id = pid(), P = id && parts(); if (!P || !P.main) { if (ON) bankClose(); return; } if (ON && ON !== id) bankClose();
    if (!P.nav.querySelector('.emx-bk')) { var at = P.li; ITEMS.forEach(function (it) {
      var li = P.li.cloneNode(true), rw = li.querySelector(ROW), sp = [].find.call(rw.querySelectorAll('span'), function (x) { return !x.children.length && txt(x) === 'Identity Documents'; }); if (!sp) return; sp.textContent = it[1]; [].forEach.call(rw.querySelectorAll('button'), function (x) { x.remove(); });
      var pl = [].find.call(P.nav.querySelectorAll(ROW), function (x) { return x.getAttribute('data-selected') !== 'true' && !x.classList.contains('emx-bk'); }); if (pl) rw.className = pl.className; rw.classList.add('emx-bk'); rw.dataset.emxK = it[0]; rw.setAttribute('data-selected', 'false'); rw.setAttribute('role', 'button'); rw.tabIndex = 0;
      rw.insertAdjacentHTML('beforeend', '<button type="button" class="emx-bm" data-emx="menu" aria-label="' + it[1] + ' actions">' + DOTS + '</button>'); at.after(li); at = li; }); }
    if (!ON) return; look(P, true);
    if (!P.main.hasAttribute('data-emx-hid')) P.main.setAttribute('data-emx-hid', ''); if (P.h && !P.h.hasAttribute('data-emx-hid')) { P.h.setAttribute('data-emx-hid', ''); }
    if (P.h && !P.h.parentElement.querySelector('.emx-bt')) { var t = document.createElement('p'); t.className = P.h.className + ' emx-bt'; P.h.after(t); } if (P.h) { var tt = P.h.parentElement.querySelector('.emx-bt'), nm = ITEMS.find(function (x) { return x[0] === KEY; })[1]; if (tt.textContent !== nm) tt.textContent = nm; }
    var e = P.row.querySelector('.emx-bp'); if (!e) { e = document.createElement('div'); e.className = 'hx emx-bp'; P.row.insertBefore(e, P.row.firstChild); } var html = KEY === 'visa' ? visaHtml(id) : bankHtml(id); if (e.__h !== html) { e.innerHTML = html; e.__h = html; }
  }
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest(ROW); if (!w || e.target.closest('[data-emx]')) return; if (w.classList.contains('emx-bk')) { e.preventDefault(); e.stopPropagation(); KEY = w.dataset.emxK; OPEN = false; ON = pid(); show(); } else if (ON) bankClose();
  }, true);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('emx-bk')) { e.preventDefault(); KEY = e.target.dataset.emxK; ON = pid(); show(); } });

  /* ---------- the other fields, inside the app's own sections ---------- */
  var JOB = { local: editLocal, addr: editAddr, job: editJob, eye: function () { OPEN = !OPEN; show(); }, menu: function (id, b) { bankMenu(b); } };
  function pen(k, t) { return '<button type="button" class="emx-e" data-emx="' + k + '" aria-label="' + t + '" title="' + t + '">' + PEN + '</button>'; }
  function lab(t, r) { return [].find.call((r || document.querySelector('main') || document).querySelectorAll('label'), function (x) { return txt(x).replace('*', '') === t && x.getClientRects().length; }); }
  /* the row of a field: the biggest part around its label that does not hold the other field yet */
  function rowOf(label, other) { var n = lab(label); if (!n || !lab(other)) return null; while (n.parentElement && !lab(other, n.parentElement)) n = n.parentElement; return n; }
  function put(k, html, where) {
    var e = document.querySelector('[data-emx-b="' + k + '"]'); if (!where) { if (e) e.remove(); return; }
    if (!e) { e = document.createElement('div'); e.className = 'hx emx'; e.setAttribute('data-emx-b', k); }
    if (e.__h !== html) { e.innerHTML = html; e.__h = html; } where(e);
  }
  function show() {
    bankShow(); var id = pid(), o = get(id), a = id && rowOf('Contact Information', 'First Name'), b = id && rowOf('Emergency Contact Person Contact Number', 'Emergency Contact Person Name'), t = id && [].find.call(document.querySelectorAll('main p'), function (x) { return txt(x) === 'All Details' && x.getClientRects().length; }), c = t && t.closest('.pt-4');
    function after(r) { return function (e) { if (r.nextSibling !== e) r.after(e); }; }
    put('local', box('Local Number', o.localNo, pen('local', 'Edit local number')), a && after(a));
    put('addr', box('Emergency Contact Address', o.emAddr, pen('addr', 'Edit emergency contact address')), b && after(b));
    put('job', '<div class="emx-h"><p>Reporting and status</p>' + pen('job', 'Edit reporting and status') + '</div><div class="emx-g">' + box('Country', o.country) + box('Employment Status', o.status || 'Active') + box('Reporting Manager 1', o.rm1n) + box('Reporting Manager 2', o.rm2n) + '</div>', c && function (e) { if (c.firstChild !== e) c.insertBefore(e, c.firstChild); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-emx]'); if (!b || !pid()) return; e.stopPropagation(); JOB[b.dataset.emx](pid(), b); });
  setInterval(function () { if (pid() || document.querySelector('.emx') || ON) try { show(); } catch (x) { console.error('[Employee details]', x); } }, 400);
  window.HXMORE = { get: get, set: set };
})();
