/* Onboarding, part 2: what the expatriate onboarding process asks for on top of hx-cp.js.
   Country and passport, who verified a document, contract dates and earlier versions, visa dates, ticket and pickup details,
   travel reminders that are confirmed, full expense records, and two pages: #/onboarding/travel and #/onboarding/reports. */
(function () {
  var K = window.__HXK, X = window.HXONB; if (!K || !X || !X.swap) { console.error('[Onboarding] hx-cp.js is not ready'); return; }
  with (K) {
    (function () {
  var h = X.h, S = X.S, W = X.swap, f = h.f, own = h.own, chip = h.chip, tiles = h.tiles, sech = h.sech, table = h.table, blank = h.blank, dt = h.dt, ic = h.ic, I = h.I;
  var ME = 'Sanya Patel (HR)', LANDS = ['Ghana', 'Liberia', 'Sierra Leone', 'Guinea'];
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  function dom(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }
  function person(u) { return String(u || '').replace(/\s*\(.*$/, ''); }
  function days(n) { return n + (n === 1 ? ' day' : ' days'); }

  /* ---------- 1. fields of the stage forms ---------- */
  function opt(l) { return function () { return l; }; }
  var VST = ['Not started', 'Applied', 'Additional Information Required', 'Approved', 'Issued', 'Rejected', 'Non-Applicable'], TST = ['Planned', 'Ticketed', 'Delayed', 'Departed', 'Arrived', 'Cancelled'], NEW = {};
  function add(s, after, x) { var l = S[s].fields, i = after ? l.findIndex(function (y) { return y.k === after; }) : -1; l.splice(after && i < 0 ? l.length : i + 1, 0, x); (NEW[s] = NEW[s] || []).push(x.k); }
  function fld(s, k) { return S[s].fields.find(function (x) { return x.k === k; }); }
  add('Contract signed', 'benefits', f('acc', 'Accommodation type', 'select', false, own('contract.acc'), opt(['Single', 'Family', 'Share'])));
  add('Contract signed', 'unpaid', f('sent', 'Contract sent on', 'date', false, own('contract.sent')));
  add('Contract signed', 'coSigned', f('tent', 'Tentative date of joining', 'date', false, { get: function (cs) { return cs.target; }, set: function (cs, v) { if (v) cs.target = v; } }));
  add('Visa in process', '', f('vtype', 'Visa type', 'select', false, own('visa.vtype'), opt(['New visa', 'Re-entry', 'Other'])));
  add('Visa in process', 'ref', f('subOn', 'Submitted on', 'date', false, own('visa.subOn')));
  add('Visa in process', 'subOn', f('appOn', 'Approved on', 'date', false, own('visa.appOn')));
  fld('Visa in process', 'status').opts = opt(VST); fld('Ticketed', 'vstatus').opts = opt(VST);
  add('Ticketed', 'vstatus', f('tstat', 'Travel status', 'select', false, { get: function (cs) { return tstat(cs); }, set: function (cs, v) { cs.visa.tstat = v; } }, function (cs) { return cs && cs.arrival.at ? ['Arrived'] : TST.filter(function (x) { return x !== 'Arrived'; }); }));
  add('Ticketed', 'tstat', f('estat', 'Employee status', 'select', false, { get: function (cs) { return cs.visa.estat || ({ 'New visa': 'New', 'Re-entry': 'Old' })[cs.visa.vtype] || ''; }, set: function (cs, v) { cs.visa.estat = v; } }, opt(['New', 'Old'])));
  add('Ticketed', 'estat', f('trav', 'Travelling as', 'select', false, { get: function (cs) { var a = cs.contract.acc; return cs.visa.trav || (cs.visa.family.length || a === 'Family' ? 'Family' : a ? 'Bachelor' : ''); }, set: function (cs, v) { cs.visa.trav = v; } }, opt(['Bachelor', 'Family'])));
  add('Ticketed', 'agentPh', f('tno', 'Ticket no. / booking reference', 'text', false, own('visa.tno')));
  add('Ticketed', 'pickup', f('pickPh', 'Driver phone', 'text', false, own('visa.pickPh')));
  add('Ticketed', 'pickPh', f('pickAt', 'Pickup time', 'datetime-local', false, own('visa.pickAt')));
  add('Ticketed', 'pickAt', f('meet', 'Meeting point', 'text', false, own('visa.meet')));
  add('Ticketed', 'meet', f('room', 'Room number', 'select', false, own('visa.room'), rooms));
  add('Ticketed', 'room', f('trem', 'Travel remarks', 'textarea', false, own('visa.trem')));
  add('Arrived', 'at', f('pickOk', 'Airport pickup', 'select', false, own('arrival.pickOk'), opt(['Completed', 'Not completed'])));
  add('Arrived', 'pickOk', f('recv', 'Received by', 'text', false, own('arrival.recv')));
  /* the order people work in: what kind of visa, where it stands, then the details of it */
  var vf = S['Visa in process'].fields; vf.splice(1, 0, vf.splice(vf.findIndex(function (x) { return x.k === 'status'; }), 1)[0]);

  /* a dropdown decides which of the fields after it are asked */
  function housed(k) { var b = k.benefits || []; return !b.length || b.indexOf('Housing') >= 0; }
  S['Contract signed'].off = function (v) { return (v.benefits || []).indexOf('Housing') < 0 ? ['acc'] : []; };
  S['Visa in process'].off = function (v) {
    var s = v.status || 'Not started', o = []; if (s === 'Non-Applicable') return ['invite', 'inviteFile', 'ref', 'subOn', 'appOn']; if (v.vtype === 'Re-entry') o.push('invite', 'inviteFile');
    if (s === 'Not started') o.push('ref', 'subOn'); if (s !== 'Approved' && s !== 'Issued') o.push('appOn'); return o;
  };
  S['Visa in process'].more = function (v) { return v.status && v.status !== 'Not started' ? 0 : 1; };
  S.Ticketed.step2 = { names: ['Booking', 'Flights and pickup'], keys: ['legs', 'family', 'pickup', 'pickPh', 'pickAt', 'meet', 'room', 'trem'] };
  S.Ticketed.off = function (v, cs) {
    var t = v.tstat || 'Planned', o = []; if (t === 'Planned') o.push('tno', 'itinerary', 'invoice'); if (t === 'Planned' || t === 'Cancelled') o.push('pickup', 'pickPh', 'pickAt', 'meet', 'room');
    if (v.trav !== 'Family') o.push('family'); if (cs && !housed(cs.contract) && !cs.visa.room) o.push('room'); return o;
  };
  S.Ticketed.more = function (v) { return !v.tstat || v.tstat === 'Planned' || v.tstat === 'Cancelled' ? 1 : 0; };
  S.Arrived.off = function (v) { return v.pickOk === 'Completed' ? [] : ['recv']; };
  /* rooms that fit the accommodation type: a shared room needs a free bed, any other one has to be empty */
  function rooms(cs) {
    var acc = cs && cs.contract.acc, now = cs && cs.visa.room, l = roomOpts(); if (!acc) return l;
    return l.filter(function (r) {
      if (r[0] === now) return true; var a = (DB.assets || []).find(function (x) { return x.type === 'Unit / Room' && String(x.address || '').split('unit ').pop() === r[0]; }) || {}, n = DB.cases.filter(function (c) { return c !== cs && !c.closed && !c.exception && c.visa.room === r[0]; }).length;
      return acc === 'Share' ? !!a.shareable && n < (+a.capacity || 1) : a.status !== 'Occupied' && !n;
    });
  }
  function fit(md, to, cs) {
    var off = S[to].off ? S[to].off(h.readForm(to, S[to].fields), cs) : [];
    S[to].fields.forEach(function (x) { var n = x.type === 'legs' ? md.querySelector('#hx-legs') : x.type === 'family' ? md.querySelector('#hx-fam') : md.querySelector('[name="' + x.k + '"]'); while (n && !(n.parentNode.classList && n.parentNode.classList.contains('cpx-g'))) n = n.parentNode; if (n) n.classList.toggle('onb-off', off.indexOf(x.k) >= 0); });
    [].forEach.call(md.querySelectorAll('.cpx-sf>.cpx-g'), function (g) {
      var l = [].slice.call(g.children), half = null; l.forEach(function (n, i) { if (n.nodeName !== 'P') return; var on = false; for (var j = i + 1; j < l.length && l[j].nodeName !== 'P'; j++) if (!l[j].classList.contains('onb-off') && !l[j].querySelector('textarea')) on = true; n.classList.toggle('onb-off', !on); });
      /* a field left alone on its row takes the whole row */
      l.forEach(function (n) { n.classList.remove('onb-full', 'sl-full'); if (n.classList.contains('onb-off')) return; if (n.classList.contains('cpx-w')) { if (half) half.classList.add('onb-full'); half = null; } else half = half ? null : n; }); if (half) half.classList.add('onb-full');
    });
  }

  /* documents that belong to a later stage: they are in the document list, not in the Docs verified form */
  var LATER = [['Visa application documents', 'Visa in process', 'Collected with the visa application'], ['Invitation letter', 'Visa in process', 'Comes from the visa form'], ['Ticket', 'Ticketed', 'Comes from the booking form']];
  function doc(cs, t) { return cs.docs.find(function (d) { return d.type === t; }); }
  function pass(cs) { return (doc(cs, 'Passport') || {}).no || caseCand(cs).passport || ''; }
  function legal(cs) { return caseCand(cs).legal || cname(caseCand(cs)); }
  function putDoc(d, file, no) { if (no && d.no !== no) d.no = no; if (file && d.file !== file) { d.file = file; if (d.status === 'Pending' || d.status === 'Returned') d.status = 'Received'; return true; } }

  /* once: the saved set-up of the forms gets the new fields, the sample cases get sample values */
  function setup() {
    var ch = false, cl = DB.onbV === 2 && (DB.stageProps || {})['Contract signed'];
    /* the currency is asked before the amount, as in every form */
    if (cl) { var si = cl.findIndex(function (e) { return e.builtin && e.k === 'salary'; }); if (si >= 0 && (cl[si + 1] || {}).k === 'currency') cl.splice(si, 0, cl.splice(si + 1, 1)[0]); DB.onbV = 3; ch = true; }
    if (DB.onbV !== 3 && DB.stageProps) {
      var first = DB.onbV !== 1;
      Object.keys(NEW).forEach(function (s) {
        var l = DB.stageProps[s] = DB.stageProps[s] || [], order = S[s].fields.map(function (x) { return x.k; });
        NEW[s].forEach(function (k) {
          if (l.some(function (e) { return e.builtin && e.k === k; })) return; var i = order.indexOf(k) - 1, at = -1;
          while (i >= 0 && at < 0) { at = l.findIndex(function (e) { return e.builtin && e.k === order[i]; }); i--; } l.splice(at + 1, 0, h.put(fld(s, k)));
        });
        DB.stageProps[s] = l = l.filter(function (e) { return !e.builtin || order.indexOf(e.k) >= 0; });
        if (s !== 'Contract signed' || !first) { var own0 = l.filter(function (e) { return e.builtin; }).sort(function (a, b) { return order.indexOf(a.k) - order.indexOf(b.k); }); DB.stageProps[s] = own0.concat(l.filter(function (e) { return !e.builtin; })); }
      });
      var CK = (DB.masters || {}).checklists, base = CK && CK.find(function (x) { return norm(x.role) === 'all roles'; });
      if (base) LANDS.forEach(function (n) { if (!CK.some(function (x) { return x.country === n && norm(x.role) === 'all roles'; })) CK.push({ id: 'CHK-' + (CK.length + 1), country: n, role: 'All roles', tasks: base.tasks.slice(), docs: base.docs.slice() }); });
      if (first) DB.cases.forEach(sample); DB.onbV = 3; ch = true;
    }
    DB.cases.forEach(function (cs) {
      LATER.forEach(function (x) { if (!doc(cs, x[0])) { cs.docs.push({ type: x[0], file: '', no: '', issue: '', expiry: '', status: 'Pending', later: true, note: x[2], stg: x[1] }); ch = true; } });
      if (putDoc(doc(cs, 'Invitation letter'), cs.visa.inviteFile, cs.visa.invite)) ch = true; if (putDoc(doc(cs, 'Ticket'), cs.visa.itinerary, cs.visa.tno)) ch = true;
    });
    if (ch) save();
  }
  function sample(cs) {
    if (!/^ONB-000[1-7]$/.test(cs.id)) return; var at = STAGES.indexOf(cs.stage), z = cs.visa, k = cs.contract, by = 'Ruth Doe (Permits)', back = function (d, n) { return d ? h.shift(d, -n) : ''; };
    cs.docs.forEach(function (d) { if (d.status === 'Verified') { d.verBy = d.verBy || by; d.verified = d.verified || cs.created; } });
    if (at >= 2 && k.empSigned) { k.sent = k.sent || back(k.empSigned, 3); k.back = k.back || k.coSigned || k.empSigned; k.acc = k.acc || 'Single'; }
    if (at >= 3) { z.vtype = z.vtype || 'New visa'; z.subOn = z.subOn || h.shift(cs.created, 6); if (z.status === 'Approved') z.appOn = z.appOn || h.shift(cs.created, 13); if (!doc(cs, 'Visa application documents')) cs.docs.push({ type: LATER[0][0], file: 'Visa_application.pdf', no: '', issue: '', expiry: '', status: 'Verified', verBy: by, verified: z.subOn, later: true, note: LATER[0][2], stg: LATER[0][1] }); }
    if (z.legs.length) { z.tno = z.tno || '071-23845199' + cs.id.slice(-2); z.trav = z.trav || (z.family.length ? 'Family' : 'Bachelor'); z.estat = z.estat || 'New'; z.legs.forEach(function (l) { if (!l.air) l.air = /^ET/.test(l.no) ? 'Ethiopian Airlines' : /^KP/.test(l.no) ? 'ASKY' : ''; }); }
    if (cs.arrival.at) { cs.arrival.recv = cs.arrival.recv || 'Tom Paye (Travel)'; cs.arrival.pickOk = cs.arrival.pickOk || (cs.arrival.pickup ? 'Completed' : 'Not completed'); z.room = z.room || cs.arrival.room || ''; }
  }

  /* the checklist template of a country and role */
  function tplOf(cs) {
    var v = caseVac(cs), n = h.country(cs), l = ((DB.masters || {}).checklists || []), role = function (x) { return norm(x.role) !== 'all roles' && norm([v.name, v.position].join(' ')).indexOf(norm(x.role).replace(/s$/, '')) >= 0; }, all = function (x) { return norm(x.role) === 'all roles'; }, here = l.filter(function (x) { return x.country === n; });
    return here.find(role) || here.find(all) || l.find(all) || { country: n, role: 'All roles', tasks: [], docs: [] };
  }
  /* only what nobody has touched yet is taken away */
  function useTpl(cs) {
    var t = tplOf(cs), due = function (i) { return h.shift(iso(today()), 3 + i * 3); };
    if (t.docs.length) { cs.docs = cs.docs.filter(function (d) { return d.stg || d.extra || d.file || d.no || d.status !== 'Pending' || t.docs.indexOf(d.type) >= 0; }); t.docs.forEach(function (n) { if (!doc(cs, n)) cs.docs.splice(cs.docs.filter(function (d) { return !d.stg; }).length, 0, { type: n, file: '', no: '', issue: '', expiry: '', status: 'Pending', later: n === 'References' }); }); }
    if (t.tasks.length) { cs.checklist = cs.checklist.filter(function (k) { return k.status !== 'Pending' || k.note || t.tasks.indexOf(k.task) >= 0; }); t.tasks.forEach(function (n, i) { if (!cs.checklist.some(function (k) { return k.task === n; })) cs.checklist.push({ task: n, owner: cs.owner, due: due(i), status: 'Pending', verified: '', note: '' }); }); }
  }
  W.country(function (o) { return function (cs) { return cs.country || o(cs); }; });

  /* ---------- 2. travel: status and reminders ---------- */
  function tstat(cs) { var z = cs.visa; return cs.arrival.at ? 'Arrived' : z.tstat && z.tstat !== 'Arrived' ? z.tstat : z.legs.length && (z.itinerary || z.tno) ? 'Ticketed' : 'Planned'; }
  var TSC = { Planned: 'c-gray', Ticketed: 'c-blue', Delayed: 'c-amber', Departed: 'c-navy', Arrived: 'c-green', Cancelled: 'c-red' };
  function tchip(cs) { var t = tstat(cs); return chip(t, TSC[t]); }
  var TODO = {
    dep: { 7: 'Check visa, ticket, employee contact and pickup plan', 3: 'Reconfirm flight, baggage, documents and driver', 1: 'Send the final travel confirmation to the employee and HR', 0: 'Confirm that the employee has departed' },
    arr: { 3: 'Confirm who receives at the airport, transport and accommodation', 1: 'Reconfirm arrival time, flight number, driver and room', 0: 'Confirm arrival and pickup, and who received the employee' }
  };
  function todo(k, n) { var l = Object.keys(TODO[k]).map(Number).sort(function (a, b) { return a - b; }), at = l.filter(function (x) { return x >= n; })[0]; return TODO[k][n ? at || l[l.length - 1] : 0]; }
  function goes(cs) { return cs.visa.legs.length ? String(cs.visa.legs[0].dep || '') : ''; }
  function lands(cs) { return cs.visa.legs.length ? String(h.last(cs.visa.legs).arr || '') : ''; }
  function rems(cs) {
    var A = Object.assign({ travelBefore: '7, 3, 1', arrivalBefore: '3, 1', sameDay: true }, (DB.masters || {}).alerts), out = [], T = tstat(cs), set = ((cs.props || {}).Ticketed || {}).at || cs.created; if (cs.exception || T === 'Cancelled') return out;
    [['dep', A.travelBefore, goes(cs), 'departure'], ['arr', A.arrivalBefore, lands(cs), 'arrival']].forEach(function (x) {
      if (!x[2]) return; var l = String(x[1] || '').split(',').map(function (n) { return parseInt(n, 10); }).filter(function (n) { return n > 0; }); if (A.sameDay) l.push(0);
      uniq(l.map(String)).map(Number).forEach(function (n) {
        var key = x[0] + n + '@' + x[2].slice(0, 10), on = h.shift(x[2], -n), ok = (cs.visa.rem || {})[key], d = daysUntil(on), past = !ok && (!!cs.arrival.at || cs.stage === 'Joined' || (x[0] === 'dep' && T === 'Departed') || on < set);
        out.push({ key: key, k: x[0], n: n, name: n ? days(n) + ' before ' + x[3] : 'On the day of ' + x[3], what: todo(x[0], n), on: on, d: d, ok: ok, past: past, late: !ok && !past && d < 0 });
      });
    });
    return out.sort(function (a, b) { return a.on < b.on ? -1 : a.on > b.on ? 1 : b.n - a.n; });
  }
  function lateRems(cs) { return rems(cs).filter(function (r) { return r.late; }); }
  function gaps(cs) { var z = cs.visa; return [!z.pickup && 'Driver', !z.pickPh && 'Driver phone', !z.pickAt && 'Pickup time', !z.room && housed(cs.contract) && 'Room'].filter(Boolean); }
  function onWay(cs) { return !cs.exception && !cs.closed && cs.stage !== 'Joined' && cs.visa.legs.length > 0 && !cs.arrival.at && tstat(cs) !== 'Cancelled'; }
  ACTIONS.onbRem = function (b, e) {
    if (e) e.stopPropagation(); var cs = curCase(), r = rems(cs).find(function (x) { return x.key === b.dataset.k; }); if (!r) return;
    if (r.k === 'arr' && !r.n) return X.stageForm(cs, 'Arrived');
    var G = '<div class="hx-grid2">'; modal('Confirm reminder', '<p class="cpx-sub">' + esc(r.name + ', ' + fmt(r.on)) + '</p><p class="onb-todo">' + esc(r.what) + '</p>' + G + field('Confirmed by', sel('by', h.users(), ME), true) + field('Confirmed on', inp('on', iso(today()), 'date'), true) + '</div>' + field('Note', ta('note', '')), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Confirm</button>');
    UI.mok = function () {
      clearErr(MD); var d = formData(MD.querySelector('.hx-modal')), ok = true; if (!d.by) { setErr(MD, 'Confirmed by', 'Required'); ok = false; } if (!d.on) { setErr(MD, 'Confirmed on', 'Required'); ok = false; } else if (d.on > iso(today())) { setErr(MD, 'Confirmed on', 'Cannot be in the future'); ok = false; } if (!ok) return false;
      cs.visa.rem = cs.visa.rem || {}; cs.visa.rem[r.key] = { by: d.by, on: d.on, note: d.note }; if (r.k === 'dep' && !r.n) cs.visa.tstat = 'Departed'; h.log(cs, 'Reminder confirmed: ' + r.name + (d.note ? ' (' + d.note + ')' : '')); save(); render(); toast('Reminder confirmed');
    };
  };
  function remTable(cs) {
    var ro = !!cs.exception; return table(['Reminder', 'What to check', 'Date', 'Status', 'Confirmed by', ''], rems(cs).map(function (r) {
      var s = r.ok ? chip('Confirmed', 'c-green') : r.past ? chip('Passed') : r.late ? chip('Overdue', 'c-red') : r.d === 0 ? chip('Today', 'c-amber') : chip('In ' + days(r.d), 'c-blue');
      return ['<b>' + esc(r.name) + '</b>', '<span title="' + esc(r.ok && r.ok.note || r.what) + '">' + esc(r.what) + '</span>', fmt(r.on), s, r.ok ? esc(person(r.ok.by)) + ', ' + fmt(r.ok.on) : '-', r.ok || r.past || ro ? '' : '<button type="button" class="hx-btn sm" data-act="onbRem" data-k="' + esc(r.key) + '">Confirm</button>'];
    }), tstat(cs) === 'Cancelled' ? 'The flight is cancelled. Add the new flight to get reminders again.' : 'Reminders are set from the flight dates. Add a flight first.');
  }
  W.alerts(function (o) { return function (cs) {
    var d = dom(o(cs)), a = [], T = tstat(cs), n = lateRems(cs).length; if (cs.exception || cs.stage === 'Joined') return d.innerHTML;
    if (cs.visa.status === 'Additional Information Required') a.push(['The visa office asked for more information', 'visa']);
    if (T === 'Delayed') a.push(['Flight delayed. Update the new flight time and the pickup', 'visa']);
    if (T === 'Cancelled') { a.push(['Flight cancelled. Book a new flight', 'visa']); [].forEach.call(d.querySelectorAll('button'), function (b) { if (/^Departs|^Arrival is not/.test(b.textContent.trim())) b.remove(); }); }
    if (n) a.push([n + (n === 1 ? ' travel reminder is' : ' travel reminders are') + ' overdue', 'visa', 1]);
    if (onWay(cs) && daysUntil(lands(cs)) <= 7 && gaps(cs).length) a.push(['Not set for pickup: ' + gaps(cs).join(', ').toLowerCase(), 'visa']);
    var b = d.querySelector('.cpx-al'), x = a.map(function (y) { return '<button type="button" data-act="' + (y[2] ? 'onbToRem' : 'cpTab') + '" data-v="' + y[1] + '">' + ic(I.warn) + esc(y[0]) + '</button>'; }).join('');
    if (b) b.insertAdjacentHTML('beforeend', x); else if (x) d.insertAdjacentHTML('afterbegin', '<div class="cpx-al">' + x + '</div>'); b = d.querySelector('.cpx-al'); if (b && !b.children.length) b.remove(); return d.innerHTML;
  }; });
  ACTIONS.onbToRem = function () { X.CP.tg.visa = 2; UI.caseTab = 'visa'; render(); };
  /* board card */
  W.foot(function (o) { return function (cs) {
    var T = tstat(cs), n = lateRems(cs).length, l = []; if (!cs.exception && cs.stage !== 'Joined') { if (T === 'Delayed' || T === 'Cancelled') l.push(['Flight ' + T.toLowerCase(), 'red']); if (n) l.push([n + (n === 1 ? ' reminder' : ' reminders') + ' overdue', 'red']); if (cs.visa.status === 'Additional Information Required') l.push(['Visa needs more info', 'amber']); }
    return (l.length ? '<div class="hx-ktags onb-k">' + l.map(function (x) { return '<span class="hx-kt ' + x[1] + '">' + esc(x[0]) + '</span>'; }).join('') + '</div>' : '') + o(cs);
  }; });

  /* ---------- 3. documents: who verified ---------- */
  W.setItem(function (o) { return function (cs, x, to, on) { o(cs, x, to, on); [x.d, x.k].forEach(function (y) { if (y) y.verBy = to === 'Verified' ? y.verBy || ME : ''; }); }; });
  function verBy(x) { return x.ok ? (x.d && x.d.verBy) || (x.k && x.k.verBy) || '' : ''; }
  W.items(function (o) { return function (cs) {
    var d = dom(o(cs)), t = d.querySelector('table'), all = h.itemList(cs), c = d.querySelector('.cpx-lr .hx-chip'), p = tplOf(cs); if (c) c.textContent = 'Template: ' + p.country + ' · ' + p.role; if (!t) return d.innerHTML;
    var hs = [].map.call(t.querySelectorAll('thead th'), function (n) { return n.textContent; }), i = hs.indexOf('Verified on'); if (i < 0) return d.innerHTML;
    [].forEach.call(t.rows, function (r) { var head = r.parentNode.nodeName === 'THEAD', n = document.createElement(head ? 'th' : 'td'), x = !head && all.find(function (y) { return y.name === r.cells[0].textContent; }); n.textContent = head ? 'Verified by' : person(x && verBy(x)) || '-'; r.insertBefore(n, r.cells[i]); });
    return d.innerHTML;
  }; });
  W.itemForm(function (o) { return function (key) {
    o(key); var cs = curCase(), x = h.itemOf(cs, key), g = [].slice.call(MD.querySelectorAll('.hx-modal .hx-grid2')).pop(); if (!g) return;
    g.insertAdjacentHTML('afterend', '<div class="hx-grid2 onb-ver">' + field('Verified by', sel('verBy', h.users(), verBy(x), 'Select')) + (x.d ? field('Verified on', inp('verOn', x.on || '', 'date')) : '') + '</div>'); enhance(MD);
    var ok = UI.mok, md = MD, st = MD.querySelector('[name="status"]'), box = MD.querySelector('.onb-ver'); function show() { box.hidden = st.value !== 'Verified'; } st.addEventListener('change', show); show();
    UI.mok = function () {
      var d = formData(md.querySelector('.hx-modal')); clearErr(md); if (d.status === 'Verified' && d.verOn > iso(today())) { setErr(md, 'Verified on', 'Cannot be in the future'); return false; }
      var r = ok(); if (r === false) return r; [x.d, x.k].forEach(function (y) { if (!y) return; y.verBy = d.status === 'Verified' ? d.verBy || y.verBy || ME : ''; if (x.d && d.status === 'Verified' && d.verOn) y.verified = d.verOn; }); save(); render(); return r;
    };
  }; });

  /* ---------- 4. the stage forms: checks, and what is kept when they are saved ---------- */
  var TERMS = ['salary', 'currency', 'term', 'probation', 'paid', 'unpaid', 'acc', 'empSigned', 'coSigned', 'copy'];
  W.legRow(function (o) { return function (l) { return o(l).replace(/(<input[^>]*data-l="no")/, '<input class="hx-input" placeholder="Airline" data-l="air" value="' + esc((l || {}).air) + '">$1'); }; });
  W.stageForm(function (o) { return function (cs, to, move) {
    o(cs, to, move); if (!MD || !S[to] || !MD.querySelector('.cpx-form')) return; var md = MD, ok = UI.mok, list = S[to].fields, q = function (n) { return md.querySelector('[name="' + n + '"]'); };
    if (S[to].docs) cs.docs.forEach(function (d, i) { var n = d.stg && md.querySelector('details[data-d="' + i + '"]'); if (n) n.hidden = true; });
    var sync = function () { if (MD === md) fit(md, to, cs); };
    ['change', 'input', 'click'].forEach(function (e) { md.addEventListener(e, function (ev) {
      setTimeout(sync, 0); if (e !== 'change' || to !== 'Ticketed') return;
      /* the pickup starts from the landing time of the last flight; the driver's phone comes from an earlier pickup */
      if (ev.target.dataset.l === 'arr') { var p = q('pickAt'), a = [].slice.call(md.querySelectorAll('[data-l="arr"]')).pop(); if (p && a && a.value && (!p.value || p.dataset.auto === p.value)) { p.value = p.dataset.auto = a.value; enhance(md); } }
      if (ev.target.name === 'pickup' && !q('pickPh').value) { var o = DB.cases.find(function (c) { return c.visa.pickPh && norm(c.visa.pickup) === norm(ev.target.value); }); if (o) { q('pickPh').value = o.visa.pickPh; enhance(md); } }
    }); }); sync();
    UI.mok = function () {
      var v = h.readForm(to, list), stt = (q('stg') || {}).value, bad = [], lb = function (k) { var e = (DB.stageProps[to] || []).find(function (x) { return x.builtin && x.k === k; }); return e ? e.label : fld(to, k).label; }, after = function (a, b) { if (v[a] && v[b] && String(v[b]).slice(0, 10) < String(v[a]).slice(0, 10)) bad.push([lb(b), 'Cannot be before ' + lb(a).toLowerCase() + '.']); };
      if (stt !== 'Non-Applicable') {
        if (to === 'Contract signed') { after('sent', 'empSigned'); }
        if (to === 'Visa in process') after('subOn', 'appOn');
        if (to === 'Ticketed' && v.trav === 'Family') { if (!(v.family || []).length) bad.push([lb('family'), 'Add the family members, with name and passport number.']); else if (v.family.some(function (p) { return !p.name || !p.passport; })) bad.push([lb('family'), 'Write the name and the passport number of every family member.']); }
      }
      bad = bad.filter(function (x) { var e = md.querySelector('[data-err="' + x[0] + '"]'), p = e && e.closest('[data-pane]'); return !p || !p.hidden; });
      if (bad.length) { clearErr(md); bad.forEach(function (x) { setErr(md, x[0], x[1]); }); var n = [].find.call(md.querySelectorAll('.hx-err'), function (y) { return y.textContent; }); if (n) n.scrollIntoView({ block: 'center' }); return false; }
      var k0 = JSON.parse(JSON.stringify(cs.contract)), z0 = JSON.parse(JSON.stringify(cs.visa)), d0 = cs.docs.map(function (d) { return d.status; }), t0 = tstat(cs), r = ok(); if (MD === md) return r; /* still open: next step, or something is missing */
      if (S[to].docs) cs.docs.forEach(function (d, i) { if (d.status === 'Verified' && d0[i] !== 'Verified') { d.verBy = v.verBy || ME; if (v.verOn) d.verified = v.verOn; } else if (d.status !== 'Verified') d.verBy = ''; });
      /* a signed contract is never overwritten: the earlier one stays in the list */
      if (to === 'Contract signed' && k0.copy && TERMS.some(function (x) { return String(k0[x] == null ? '' : k0[x]) !== String(cs.contract[x] == null ? '' : cs.contract[x]); })) { delete k0.versions; k0.savedOn = iso(today()); k0.savedBy = ME; cs.contract.versions = (cs.contract.versions || []).concat([k0]); h.log(cs, 'Contract changed, version ' + cs.contract.versions.length + ' kept'); }
      if (to === 'Ticketed') { if (v.trav !== 'Family') cs.visa.family = []; var t1 = tstat(cs); if (t0 !== t1) h.log(cs, 'Travel status: ' + t1); if (z0.legs.length && JSON.stringify(z0.legs) !== JSON.stringify(cs.visa.legs)) h.log(cs, 'Flight details changed'); }
      if (to === 'Arrived' && cs.arrival.at) { cs.visa.tstat = 'Arrived'; cs.arrival.pickup = cs.arrival.pickOk === 'Completed'; if (!cs.arrival.pickup) cs.arrival.recv = ''; }
      if (to === 'Contract signed' && cs.contract.benefits.indexOf('Housing') < 0) cs.contract.acc = '';
      if (to === 'Visa in process' && z0.status !== cs.visa.status) h.log(cs, 'Visa status: ' + cs.visa.status);
      setup(); save(); render(); return r;
    };
  }; });
  X.PROOF['Work permit application'] = function (cs) { return !!cs.visa.ref && ['Applied', 'Approved', 'Issued'].indexOf(cs.visa.status) >= 0; };

  /* ---------- 5. the tabs of a case ---------- */
  function more(d, n, l) { var g = d.querySelectorAll('.hx-kv')[n]; if (g) g.insertAdjacentHTML('beforeend', dom(tiles(l)).firstChild.innerHTML); }
  function cut(html, at) { var i = html.indexOf(at); return i < 0 ? html : html.slice(0, i); }
  W.body(function (o) { return function (cs, t) {
    var html = o(cs, t), c = caseCand(cs), k = cs.contract, z = cs.visa, a = cs.arrival, d;
    if (t === 'details') { d = dom(html); var g = d.querySelector('.hx-kv'); if (g) g.insertAdjacentHTML('afterbegin', dom(tiles([['user', 'Name as per passport', legal(cs)], ['id', 'Passport number', pass(cs)], ['cal', 'Date of birth', c.dob ? fmt(c.dob) : ''], ['pin', 'Nationality', c.nationality], ['pin', 'Country', h.country(cs)]])).firstChild.innerHTML); more(d, 0, [['phone', 'Phone', c.phone], ['doc', 'Email', c.email]]); return d.innerHTML; }
    if (t === 'contract') {
      d = dom(html); more(d, 0, [['build', 'Accommodation type', k.acc], ['cal', 'Contract sent on', k.sent ? fmt(k.sent) : ''], ['cal', 'Tentative date of joining', cs.target ? fmt(cs.target) : '']]);
      return d.innerHTML + ((k.versions || []).length ? sech('Earlier versions') + table(['Version', 'Salary', 'Term', 'Employee signed on', 'Company signed on', 'Contract', 'Replaced on', 'Replaced by'], k.versions.map(function (x, i) { return ['<b>Version ' + (i + 1) + '</b>', x.salary ? money(x.salary, x.currency) : '-', x.term ? x.term + ' months' : '-', x.empSigned ? fmt(x.empSigned) : '-', x.coSigned ? fmt(x.coSigned) : '-', esc(blank(x.copy)), fmt(x.savedOn), esc(person(x.savedBy))]; }).reverse(), '') : '');
    }
    if (t === 'visa') {
      d = dom(cut(html, '<div class="sl-tr cpx-tg">'));
      more(d, 0, [['doc', 'Visa type', z.vtype], ['cal', 'Submitted on', z.subOn ? fmt(z.subOn) : ''], ['cal', 'Approved on', z.appOn ? fmt(z.appOn) : '']]);
      more(d, 1, [['id', 'Ticket no. / booking reference', z.tno], ['plane', 'Travel status', tstat(cs)], ['user', 'Travelling as', z.trav], ['user', 'Employee status', z.estat], ['phone', 'Driver phone', z.pickPh], ['cal', 'Pickup time', dt(z.pickAt)], ['pin', 'Meeting point', z.meet], ['build', 'Room number', z.room], ['doc', 'Travel remarks', z.trem]]);
      var r = rems(cs), n = r.filter(function (x) { return !x.ok && !x.past; }).length;
      return d.innerHTML + h.tg('visa', [['Flight legs', z.legs.length, table(['Flight no.', 'Airline', 'From', 'To', 'Departure (local time)', 'Arrival (local time)'], z.legs.map(function (l) { return ['<b>' + esc(l.no) + '</b>', esc(blank(l.air)), esc(l.from), esc(l.to), dt(l.dep), dt(l.arr)]; }), 'No flight added yet.')], ['Family travelers', z.family.length, table(['Name', 'Relation', 'Passport no.'], z.family.map(function (p) { return ['<b>' + esc(p.name) + '</b>', esc(blank(p.rel)), esc(blank(p.passport))]; }), 'No family travelers.')], ['Reminders', n, remTable(cs)]]);
    }
    if (t === 'expenses') {
      var i = html.search(/<div class="sl-tbl">|<p class="cpx-none">/); d = dom(i < 0 ? html : html.slice(0, i)); var u = usd(cs.expenses); if (cs.expenses.some(function (e) { return e.currency && e.currency !== 'USD'; })) more(d, 0, [['money', 'Total in USD', money(u.sum) + (u.miss ? ' (' + u.miss + ' without a rate)' : '')]]); return d.innerHTML + expTable(cs);
    }
    if (t === 'arrival') { d = dom(html); more(d, 0, [['user', 'Received by', a.recv], ['plane', 'Airport pickup', a.pickOk], ['build', 'Room number', z.room]]); return d.innerHTML; }
    return html;
  }; });
  /* details form */
  var edit0 = ACTIONS.cpEdit;
  ACTIONS.cpEdit = function (b, e) {
    if (b.dataset.v !== 'details') return edit0(b, e); var cs = curCase(), c = caseCand(cs), us = uniq([cs.owner].concat(h.users())), G = '<div class="cpx-g">';
    modal('Edit case details', '<div class="cpx-fb">' + G + field('Full name as per passport', inp('legal', legal(cs), 'text', 'maxlength="120"'), true) + field('Passport number', inp('passport', pass(cs), 'text', 'maxlength="20"')) + field('Date of birth', inp('dob', c.dob, 'date')) + field('Country', sel('country', LANDS, h.country(cs)), true) + field('Phone', inp('phone', c.phone, 'tel')) + field('Email', inp('email', c.email, 'email')) + field('Case owner', sel('owner', us, cs.owner), true) + field('Target joining date', inp('target', cs.target, 'date'), true) + '</div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    MD.querySelector('.hx-modal').classList.add('cpx-form');
    UI.mok = function () {
      clearErr(MD); var d = formData(MD.querySelector('.hx-modal')), ok = true, no = function (l, t) { setErr(MD, l, t); ok = false; };
      if (!d.legal.trim()) no('Full name as per passport', 'Required'); if (!d.target) no('Target joining date', 'Required'); if (!okPass(d.passport)) no('Passport number', 'Use letters and numbers only, 5 to 20'); if (d.dob && d.dob >= iso(today())) no('Date of birth', 'Must be a past date'); if (d.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email.trim())) no('Email', 'Enter a valid email'); if (!ok) return false;
      c.dob = d.dob; c.phone = d.phone.trim(); c.email = d.email.trim(); cs.owner = d.owner; cs.target = d.target; about(cs, d); h.log(cs, 'Case details edited'); save(); render(); toast('Details saved');
    };
  };
  function okPass(p) { p = String(p || '').trim(); return !p || /^[a-z0-9]{5,20}$/i.test(p); }
  function about(cs, d) {
    var c = caseCand(cs), p = String(d.passport || '').trim().toUpperCase(), was = h.country(cs), pd = doc(cs, 'Passport'); if (d.legal != null) c.legal = d.legal.trim(); c.passport = p; if (pd) pd.no = p;
    if (d.country) { cs.country = d.country; if (d.country !== was || d.fresh) useTpl(cs); } setup();
  }

  /* ---------- 6. Add candidate: country, name and number as in the passport ---------- */
  function idRow() { return '<div class="hx-grid2">' + field('Full name as per passport', inp('legal', '', 'text', 'maxlength="120"')) + field('Passport number', inp('passport', '', 'text', 'maxlength="20"')) + '</div>'; }
  W.caDraw(function (o) { return function () {
    o(); if (!OV) return; var a = OV.querySelector('.rec-st[data-st="0"]'), b = OV.querySelector('.rec-st[data-st="1"]'); if (a) a.insertAdjacentHTML('beforeend', field('Country', sel('country', LANDS, 'Liberia'), true)); if (b) b.insertAdjacentHTML('afterbegin', idRow()); enhance(OV);
  }; });
  var cand0 = CHANGES.cpCand; CHANGES.cpCand = function (t) { cand0(t); var c = cand(t.value), n = OV.querySelector('#cp-new'); if (!c || !n) return; n.insertAdjacentHTML('beforeend', idRow() + field('Country', sel('country', LANDS, c.country || 'Liberia'), true)); n.querySelector('[name="legal"]').value = c.legal || cname(c); n.querySelector('[name="passport"]').value = c.passport || ''; enhance(OV); };
  var next0 = ACTIONS.caNext; ACTIONS.caNext = function (b, e) {
    var d = formData(OV.querySelector('.hx-drawer-b')), keep = ACTIONS.candSave; if (d.passport != null && !okPass(d.passport)) { var bx = OV.querySelector('[name="passport"]').closest('.rec-st'); if (!bx || !bx.hidden) { clearErr(OV); setErr(OV, 'Passport number', 'Use letters and numbers only, 5 to 20'); return; } }
    d.fresh = true; function done(id) { var cs = DB.cases.find(function (x) { return x.cand === id; }); if (!cs) return; if (!String(d.legal || '').trim()) d.legal = cname(cand(id)); about(cs, d); save(); render(); }
    var n = DB.cases.length; ACTIONS.candSave = function () { ACTIONS.candSave = keep; var cb = UI.candSaved; UI.candSaved = function (c) { cb(c); done(c.id); }; return keep.apply(this, arguments); };
    try { next0(b, e); } finally { ACTIONS.candSave = keep; } if (d.cand && DB.cases.length > n) done(d.cand);
  };

  /* ---------- 7. expenses: date, description, rate, who submitted and approved ---------- */
  var ETYPE = ['Visa', 'Ticket', 'Accommodation', 'Medical', 'Travel', 'Other'];
  function inUsd(e) { var n = (+e.amount || 0) - (+e.refund || 0); return !e.currency || e.currency === 'USD' ? n : +e.rate > 0 ? n / e.rate : null; }
  function usd(l) { var s = 0, m = 0; l.forEach(function (e) { if (e.approval === 'Rejected') return; var v = inUsd(e); if (v == null) m++; else s += v; }); return { sum: Math.round(s * 100) / 100, miss: m }; }
  function edate(cs, e) { return e.date || cs.created; }
  function apprBy(e) { if (e.approvedBy) return e.approvedBy; var a = e.approval === 'Approved' && (DB.audit || []).find(function (x) { return x.what === 'Approved expense ' + e.id; }); return a ? a.by : ''; }
  function expTable(cs) {
    var ro = cs.closed; return table(['Expense', 'Date', 'Type', 'Description', 'Amount', 'Approval', 'In USD', 'Paid by', 'Receipt', 'Submitted by', 'Approved by', 'Refund / credit', 'Net', 'Remarks'].concat(ro ? [] : ['']), cs.expenses.map(function (e) {
      var v = inUsd(e); return ['<b>' + esc(e.id) + '</b>', fmt(edate(cs, e)), esc(e.type) + (e.revisedOf ? ' ' + chip('Revised', 'c-blue') : ''), esc(blank(e.desc)), money(e.amount, e.currency), st(e.approval), v == null ? 'No rate' : money(Math.round(v * 100) / 100), esc(e.paidBy), esc(blank(e.receipt)), esc(person(e.by) || '-'), esc(person(apprBy(e)) || '-'), money(e.refund || 0, e.currency), money((+e.amount || 0) - (+e.refund || 0), e.currency), esc(blank(e.note))].concat(ro ? [] : ['<button type="button" class="hx-dots" data-act="onbExMenu" data-id="' + esc(e.id) + '" aria-label="Actions">' + '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="18.5" r="1.8"/></svg></button>']);
    }), 'No expense added yet. Visa, ticket, accommodation and other costs show here.');
  }
  function lastRate() { var r = ''; DB.cases.forEach(function (c) { c.expenses.forEach(function (e) { if (+e.rate > 0) r = e.rate; }); }); return r; }
  function expForm(e) {
    var cs = curCase(), x = e || { type: '', desc: '', date: iso(today()), amount: '', currency: 'USD', rate: '', paidBy: 'Company', receipt: '', refund: 0, by: ME, note: '' }, sure = '';
    modal(e ? 'Edit expense ' + e.id : 'Add expense', '<div class="cpx-fb"><div class="cpx-g">' + field('Expense type', sel('type', uniq(ETYPE.concat([x.type])), x.type, 'Select'), true) + field('Expense date', inp('date', edate(cs, x), 'date'), true) + '<div class="cpx-w">' + field('Description', inp('desc', x.desc, 'text', 'maxlength="160"'), true) + '</div>' + field('Currency', sel('currency', window.HX_CURRENCIES, x.currency || 'USD'), true) + field('Amount', inp('amount', x.amount, 'number', 'min="0" step="0.01"'), true) + '<div class="cpx-w onb-rate">' + field('Exchange rate for 1 USD', inp('rate', x.rate || lastRate(), 'number', 'min="0" step="0.01"'), true) + '</div>' + field('Paid by', sel('paidBy', ['Company', 'Employee'], x.paidBy), true) + field('Refund / credit', inp('refund', x.refund || 0, 'number', 'min="0" step="0.01"')) + '<div class="cpx-w">' + field('Receipt', fileInp('receipt', x.receipt), true) + '</div><div class="cpx-w">' + field('Submitted by', sel('by', h.users(), x.by || ME), true) + '</div><div class="cpx-w">' + field('Remarks', ta('note', x.note)) + '</div></div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + (e ? 'Save' : 'Add expense') + '</button>');
    var md = MD, cu = md.querySelector('[name="currency"]'), rt = md.querySelector('.onb-rate'); md.querySelector('.hx-modal').classList.add('cpx-form'); function show() { rt.hidden = cu.value === 'USD'; } cu.addEventListener('change', show); show();
    UI.mok = function () {
      clearErr(md); var d = formData(md.querySelector('.hx-modal')), ok = true, no = function (l, t) { setErr(md, l, t); ok = false; };
      if (!d.type) no('Expense type', 'Required'); if (!d.date) no('Expense date', 'Required'); else if (d.date > iso(today())) no('Expense date', 'Cannot be in the future'); if (!d.desc.trim()) no('Description', 'Required'); if (!(+d.amount > 0)) no('Amount', 'Enter an amount'); if (d.currency !== 'USD' && !(+d.rate > 0)) no('Exchange rate for 1 USD', 'Enter the rate of that day'); if (!d.receipt) no('Receipt', 'Upload the receipt'); if (+d.refund > +d.amount) no('Refund / credit', 'Cannot exceed the amount');
      if (!ok) { var y = [].find.call(md.querySelectorAll('.hx-err'), function (n) { return n.textContent; }); if (y) y.scrollIntoView({ block: 'center' }); return false; }
      var key = [d.type, +d.amount, d.currency, d.date].join('|'), tw = cs.expenses.find(function (z) { return z !== e && z.approval !== 'Rejected' && [z.type, +z.amount, z.currency || 'USD', edate(cs, z)].join('|') === key; });
      if (tw && sure !== key) { sure = key; setErr(md, 'Amount', 'Possible duplicate of ' + tw.id + ': same type, amount and date. Save again to keep both.'); md.querySelector('[name="amount"]').scrollIntoView({ block: 'center' }); return false; }
      var r = { type: d.type, date: d.date, desc: d.desc.trim(), amount: +d.amount, currency: d.currency, rate: d.currency === 'USD' ? '' : +d.rate, paidBy: d.paidBy, receipt: d.receipt, refund: +d.refund || 0, by: d.by, note: d.note.trim() };
      if (e) { var big = e.amount !== r.amount || e.currency !== r.currency; Object.assign(e, r); if (big && e.approval === 'Approved') { e.approval = 'Pending'; e.approvedBy = ''; toast('The amount changed, so it needs approval again'); } else toast('Expense saved'); h.log(cs, 'Expense ' + e.id + ' edited'); }
      else { r.id = next('EXP'); r.approval = 'Pending'; cs.expenses.push(r); h.log(cs, 'Expense ' + r.id + ' added'); toast('Expense added'); }
      UI.caseTab = 'expenses'; save(); render();
    };
  }
  ACTIONS.expAdd = function () { expForm(null); };
  ACTIONS.onbExMenu = function (b, ev) {
    ev.stopPropagation(); var cs = curCase(), e = cs.expenses.find(function (x) { return x.id === b.dataset.id; }), l = [{ label: 'Edit', fn: function () { expForm(e); } }];
    if (e.approval === 'Pending') l.push({ label: 'Approve', fn: function () { decide(cs, e, 'Approved'); } }, { label: 'Reject', danger: true, fn: function () { decide(cs, e, 'Rejected'); } }); menu(b, l);
  };
  function decide(cs, e, to) {
    var a = to === 'Approved', L = a ? 'Approved by' : 'Rejected by'; modal(a ? 'Approve expense' : 'Reject expense', '<p class="cpx-sub">' + esc(e.id + ' · ' + e.type) + ' · ' + money(e.amount, e.currency) + '</p>' + field(L, sel('who', h.users(), '', 'Select'), true) + field('Comment', ta('why', ''), !a), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + (a ? 'Approve' : 'Reject') + '</button>');
    UI.mok = function () { clearErr(MD); var d = formData(MD.querySelector('.hx-modal')), ok = true; if (!d.who) { setErr(MD, L, 'Required'); ok = false; } if (!a && !d.why.trim()) { setErr(MD, 'Comment', 'Write the reason'); ok = false; } if (!ok) return false; e.approval = to; e.approvedBy = d.who; e.approvedOn = iso(today()); if (d.why.trim()) e.note = [e.note, d.why.trim()].filter(Boolean).join('. '); audit(to + ' expense ' + e.id); h.log(cs, 'Expense ' + e.id + ' ' + to.toLowerCase() + ' by ' + person(d.who)); save(); render(); toast('Expense ' + to.toLowerCase()); };
  }

  /* ---------- 8. Travel register ---------- */
  function ok(cs) { return !cs.closed && window.HXCO.ok(caseVac(cs).company); }
  ACTIONS.onbPages = function (b, e) { e.stopPropagation(); menu(b, [['travel', 'Travel register'], ['reports', 'Reports']].map(function (x) { return { label: x[1], fn: function () { closeOverlay(); history.replaceState(null, '', '#/onboarding/' + x[0]); render(); } }; })); };
  var DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="18.5" r="1.8"/></svg>';
  function head(n) { return '<div class="hx-head onb-hd"><div class="hx-head-l"><p class="hx-kicker">Onboarding</p><div class="sl-hrow"><p class="hx-title">All companies</p><nav class="sl-crumb" aria-label="Breadcrumb"><button type="button" data-act="cpBoard">Onboarding</button><span>&gt;</span><span>' + n + '</span></nav></div></div></div>'; }
  var TF = { q: '', st: '', land: '', win: '' };
  INPUTS.onbq = function (t) { TF.q = t.value; var p = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="onbq"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } };
  ['st', 'land'].forEach(function (k) { CHANGES['onb_' + k] = function (t) { TF[k] = t.value; render(); }; });
  ACTIONS.onbWin = function (b) { TF.win = b.dataset.v; render(); };
  function inDays(d, over) { if (!d) return '-'; var n = daysUntil(d.slice(0, 10)); return over ? '-' : n < 0 ? chip('Date passed', 'c-red') : n === 0 ? chip('Today', 'c-amber') : chip(days(n), n <= 7 ? 'c-amber' : 'c-blue'); }
  var WIN = [['', 'All', function () { return true; }], ['up', 'Upcoming', function (c) { return onWay(c); }], ['set', 'Pickup not confirmed', function (c) { return onWay(c) && gaps(c).length > 0; }], ['none', 'No flight yet', function (c) { return !c.exception && c.stage !== 'Joined' && !c.visa.legs.length && !c.arrival.at; }]];
  function travel() {
    var base = DB.cases.filter(function (cs) { var c = caseCand(cs); return ok(cs) && !cs.exception && (!TF.st || tstat(cs) === TF.st) && (!TF.land || h.country(cs) === TF.land) && (!TF.q || norm([legal(cs), cname(c), c.id, c.empId, cs.visa.tno, cs.visa.legs.map(function (l) { return l.no; }).join(' ')].join(' ')).indexOf(norm(TF.q)) >= 0); });
    var W0 = WIN.find(function (w) { return w[0] === TF.win; }), l = base.filter(W0[2]).sort(function (a, b) { return (goes(a) || '9').localeCompare(goes(b) || '9'); });
    var H = ['Employee', 'Employee ID', 'Ticket no.', 'Travelling as', 'Country', 'Company', 'Department', 'From', 'To', 'Flight', 'Departure', 'Departs in', 'Arrival', 'Arrives in', 'Room', 'Employee status', 'Travel agent', 'Agent contact', 'Phone', 'Visa type', 'Visa status', 'Driver', 'Driver phone', 'Pickup', 'Received by', 'Remarks', 'Status'];
    var rows = l.map(function (cs) {
      var c = caseCand(cs), v = caseVac(cs), z = cs.visa, L = z.legs, T = tstat(cs), e = function (x) { return esc(blank(x)); };
      return '<tr class="click" data-act="onbOpen" data-id="' + cs.id + '">' + ['<b>' + esc(legal(cs)) + '</b>', e(c.empId || c.id), e(z.tno), z.trav === 'Family' ? 'Family (' + z.family.length + ')' : e(z.trav), esc(h.country(cs)), e(v.company), e(v.dept), e(L.length ? L[0].from : ''), e(L.length ? h.last(L).to : ''), e(L.map(function (x) { return [x.air, x.no].filter(Boolean).join(' '); }).join(', ')), dt(goes(cs)), inDays(goes(cs), T === 'Arrived' || T === 'Departed'), dt(lands(cs)), inDays(lands(cs), T === 'Arrived'), e(z.room), e(z.estat), e(z.agent), e(z.agentPh), e(c.phone), e(z.vtype), esc(z.status || 'Not started'), e(z.pickup), e(z.pickPh), e([z.pickAt && dt(z.pickAt), z.meet].filter(Boolean).join(', ')), e(cs.arrival.recv), e(z.trem), tchip(cs)].map(function (x) { return '<td>' + x + '</td>'; }).join('') + '<td><button class="hx-dots" data-act="onbTrMenu" data-id="' + cs.id + '" aria-label="Actions">&middot;&middot;&middot;</button></td></tr>';
    });
    return head('Travel register') + '<div class="hx-body"><section class="hx-sec" data-list="Travel List"><div class="hx-sec-h"><p class="hx-sec-t">Travel register</p></div><div class="hx-sec-b"><div class="hx-toolbar"><div class="as-seg" role="tablist" aria-label="Show">' + WIN.map(function (w) { return '<button type="button" role="tab" aria-selected="' + (w[0] === TF.win) + '" class="' + (w[0] === TF.win ? 'on' : '') + '" data-act="onbWin" data-v="' + w[0] + '">' + w[1] + ' <b>' + base.filter(w[2]).length + '</b></button>'; }).join('') + '</div><input class="hx-input" placeholder="Search name, ID, ticket" data-inp="onbq" value="' + esc(TF.q) + '"><select class="hx-select" data-chg="onb_land">' + opts(LANDS, TF.land, 'All countries') + '</select><select class="hx-select" data-chg="onb_st">' + opts(TST, TF.st, 'All travel statuses') + '</select>' + window.HXCO.sel() + '</div>' +
      (rows.length ? '<table class="hx-table"><thead><tr>' + H.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' + rows.join('') + '</tbody></table>' : '<div class="hx-empty">No travel record matches.</div>') + '</div></section></div>';
  }
  function openCase(id, t, tg) { if (tg != null) X.CP.tg.visa = tg; UI.caseId = id; UI.caseTab = t || 'visa'; X.CP.up = UI.caseTab; X.CP.at = ''; history.replaceState(null, '', '#/onboarding/' + id); render(); }
  ACTIONS.onbOpen = function (b) { openCase(b.dataset.id, b.dataset.t || 'visa', b.dataset.g); };
  ACTIONS.onbTrMenu = function (b, e) {
    e.stopPropagation(); var cs = DB.cases.find(function (x) { return x.id === b.dataset.id; }); function frm(s) { return function () { UI.caseId = cs.id; X.stageForm(cs, s); }; }
    var l = [{ label: 'View', fn: function () { openCase(cs.id, 'visa', 0); } }, { label: 'Edit booking and pickup', fn: frm('Ticketed') }, { label: 'Edit visa', fn: frm('Visa in process') }, { label: 'Record arrival', fn: frm('Arrived') }];
    if (rems(cs).length) l.push({ label: 'Reminders', fn: function () { openCase(cs.id, 'visa', 2); } }); menu(b, l);
  };

  /* ---------- 9. Reports ---------- */
  var RP = { k: 'docs', by: 'employee' };
  ACTIONS.onbRep = function (b) { RP.k = b.dataset.v; render(); }; ACTIONS.onbBy = function (b) { RP.by = b.dataset.v; render(); };
  function live(cs) { return ok(cs) && !cs.exception && cs.stage !== 'Joined'; }
  function done(cs, s) { return h.sstat(cs, s) === 'Non-Applicable'; }
  function waitDocs(cs) { return cs.docs.filter(function (d) { return !d.stg && d.status !== 'Verified' && d.status !== 'Non-Applicable'; }); }
  var REP = [
    ['docs', 'Documents to verify', 'Every case with a document that is not verified', function (cs) { var l = live(cs) && waitDocs(cs); return l && l.length ? [l.length + (l.length === 1 ? ' document' : ' documents'), l.map(function (d) { return d.type; }).join(', '), 'docs'] : null; }, function (l) { return l.reduce(function (n, x) { return n + waitDocs(x[0]).length; }, 0); }],
    ['sign', 'Contracts to be signed', 'Contracts without both signatures and the contract document', function (cs) { var k = cs.contract; if (!live(cs) || done(cs, 'Contract signed') || (k.empSigned && k.coSigned && k.copy)) return null; return [k.sent ? 'Sent on ' + fmt(k.sent) : 'Not sent', k.sent ? 'Waiting for ' + [!k.empSigned && 'employee signature', !k.coSigned && 'company signature', !k.copy && 'contract document'].filter(Boolean).join(', ') : 'Contract not sent yet', 'contract']; }],
    ['visa', 'Visas pending', 'Visas that are not approved yet', function (cs) { var s = cs.visa.status || 'Not started'; if (!live(cs) || done(cs, 'Visa in process') || ['Approved', 'Issued', 'Non-Applicable'].indexOf(s) >= 0) return null; return [s, cs.visa.subOn ? 'Submitted on ' + fmt(cs.visa.subOn) : 'Not submitted', 'visa']; }],
    ['vok', 'Visas approved', 'Approved or issued visas', function (cs) { var s = cs.visa.status; return ok(cs) && !cs.exception && (s === 'Approved' || s === 'Issued') ? [s, cs.visa.appOn ? 'Approved on ' + fmt(cs.visa.appOn) : 'No approval date', 'visa'] : null; }],
    ['dep', 'Upcoming departures', 'Flights that have not left yet', function (cs) { return ok(cs) && onWay(cs) && tstat(cs) !== 'Departed' ? [dt(goes(cs)), cs.visa.legs[0].from + ' to ' + h.last(cs.visa.legs).to, 'visa'] : null; }],
    ['arr', 'Upcoming arrivals', 'Employees whose arrival is not confirmed', function (cs) { return ok(cs) && onWay(cs) ? [dt(lands(cs)), h.last(cs.visa.legs).no + ', ' + h.last(cs.visa.legs).to, 'visa'] : null; }],
    ['gap', 'Pickup, driver or room not set', 'Booked flights with something missing for the arrival', function (cs) { return ok(cs) && onWay(cs) && gaps(cs).length ? [gaps(cs).length + ' missing', gaps(cs).join(', '), 'visa'] : null; }],
    ['rem', 'Reminders overdue', 'Travel reminders nobody confirmed', function (cs) { var l = ok(cs) ? lateRems(cs) : []; return l.length ? [l.length + ' overdue', l.map(function (r) { return r.name; }).join(', '), 'visa', 2] : null; }, function (l) { return l.reduce(function (n, x) { return n + lateRems(x[0]).length; }, 0); }]
  ];
  var RIC = { docs: 'doc', sign: 'pen', visa: 'id', vok: 'ok', dep: 'plane', arr: 'pin', gap: 'user', rem: 'warn' };
  function reports() {
    var R = REP.map(function (r) { var l = DB.cases.map(function (cs) { return [cs, r[3](cs)]; }).filter(function (x) { return x[1]; }); return { k: r[0], t: r[1], s: r[2], l: l, n: r[4] ? r[4](l) : l.length }; }), cur = R.find(function (r) { return r.k === RP.k; });
    var kp = '<div class="onb-kp" role="tablist" aria-label="Report">' + R.map(function (r) { var on = r === cur; return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-act="onbRep" data-v="' + r.k + '"><i>' + ic(I[RIC[r.k]], 17) + '</i><span>' + r.t + '</span><b>' + r.n + '</b></button>'; }).join('') + '</div>';
    var left = '<section class="onb-c"><header><div><h3>' + cur.t + '</h3><p>' + cur.s + '</p></div></header>' + (cur.l.length ? '<div class="onb-l">' + cur.l.map(function (x) { var cs = x[0], v = caseVac(cs), y = x[1]; return '<button type="button" data-act="onbOpen" data-id="' + cs.id + '" data-t="' + (y[2] === 'docs' ? 'checklist' : y[2]) + '"' + (y[3] != null ? ' data-g="' + y[3] + '"' : '') + '><i>' + esc(initials(cname(caseCand(cs)))) + '</i><span><b>' + esc(legal(cs)) + '</b><small>' + esc([v.company, h.country(cs)].filter(Boolean).join(', ')) + '</small></span><span class="d" title="' + esc(y[1]) + '">' + esc(y[1]) + '</span><em>' + esc(y[0]) + '</em></button>'; }).join('') + '</div>' : '<p class="onb-no">Nothing here right now.</p>') + '</section>';
    var G = {}, sum = 0, miss = 0; DB.cases.forEach(function (cs) { if (!window.HXCO.ok(caseVac(cs).company)) return; cs.expenses.forEach(function (e) { if (e.approval === 'Rejected') return; var v = inUsd(e); if (v == null) { miss++; return; } var d = String(edate(cs, e)), k = RP.by === 'employee' ? legal(cs) : RP.by === 'country' ? h.country(cs) : RP.by === 'dept' ? caseVac(cs).dept || 'No department' : d.slice(0, 7), g = G[k] = G[k] || { v: 0, t: {} }; g.v += v; g.t[e.type] = (g.t[e.type] || 0) + v; sum += v; }); });
    var ks = Object.keys(G).sort(function (a, b) { return RP.by === 'month' ? (a < b ? 1 : -1) : G[b].v - G[a].v; }), top = Math.max.apply(0, ks.map(function (k) { return G[k].v; }).concat(1)), mn = function (k) { return RP.by === 'month' ? fmt(k + '-01').slice(3) : k; };
    var right = '<section class="onb-c"><header><div><h3>Onboarding expenses</h3><p>' + money(Math.round(sum * 100) / 100) + ' after refunds' + (miss ? '. ' + miss + (miss === 1 ? ' expense has' : ' expenses have') + ' no exchange rate and is not counted' : '') + '</p></div><div class="as-seg" role="tablist" aria-label="Expenses by">' + [['employee', 'Employee'], ['country', 'Country'], ['dept', 'Department'], ['month', 'Month']].map(function (x) { var on = RP.by === x[0]; return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-act="onbBy" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></header>' + (ks.length ? '<div class="onb-b">' + ks.map(function (k) { var g = G[k]; return '<div><p><b>' + esc(mn(k)) + '</b><span>' + money(Math.round(g.v * 100) / 100) + '</span></p><u><s style="width:' + Math.max(0, g.v / top * 100) + '%"></s></u><small>' + Object.keys(g.t).map(function (t) { return esc(t) + ' ' + Math.round(g.t[t]).toLocaleString('en-US'); }).join(', ') + '</small></div>'; }).join('') + '</div>' : '<p class="onb-no">No onboarding expense yet.</p>') + '</section>';
    return head('Reports').replace(/<\/div>$/, '<div class="hx-actions"><div class="hx-toolbar onb-co">' + window.HXCO.sel() + '</div></div></div>') + '<div class="onb-r">' + kp + '<div class="onb-2">' + left + right + '</div></div>';
  }

  /* ---------- the pages ---------- */
  W.render(function (o) { return function () {
    setup(); var s = subFromHash(); if (s === 'travel') return travel(); if (s === 'reports') return reports();
    return o().replace('<button type="button" class="hx-btn pri" data-act="cpAdd">', '<button type="button" class="hx-dots onb-more" data-act="onbPages" aria-label="More pages" title="Travel register and Reports">' + DOTS + '</button>$&');
  }; });
  setup();
    })();
  }
})();
