/* HRMS add-on: Onboarding board filters, case page, stage forms and Set Properties. Follows section 3 of the requirements document.
   Runs inside the add-on's scope through window.__HXK. */
(function () {
  var K = window.__HXK; if (!K) { console.error('[HRMSX] case page: core not loaded'); return; }
  with (K) {
    (function () {
  function ic(d, w) { return '<svg width="' + (w || 16) + '" height="' + (w || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var I = {
    user: 'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 20c0-3.5 3-6 7-6s7 2.500 7 6', brief: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', pin: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11ZM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
    build: 'M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18', layers: 'm12 4 8 4-8 4-8-4 8-4ZM4 12l8 4 8-4M4 16l8 4 8-4', cal: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', id: 'M4 6h16v12H4zM8 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM13 10h4M13 14h3',
    doc: 'M7 3h7l4 4v14H7zM10 11h5M10 15h5', money: 'M4 7h16v10H4zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', plane: 'M10 14 3 11l1.500-1.500L11 11l4-5a1.600 1.600 0 0 1 2.400 2.400l-5 4 1.500 6.500L12.500 20 10 14Z', phone: 'M6 4h3l2 5-2 1.500a10 10 0 0 0 4.500 4.500L15 13l5 2v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z',
    pen: 'M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3', up: 'M12 16V4M7 9l5-5 5 5M5 20h14', caret: 'm6 9 6 6 6-6', ok: 'm6 12.500 4 4 8-9', board: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z', plus: 'M12 5v14M5 12h14', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5', warn: 'M12 4 3 20h18L12 4ZM12 10v5M12 17.500v.01', print: 'M7 8V4h10v4M7 17H4V8h16v9h-3M7 14h10v6H7z', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4'
  };
  function chip(t, c) { return '<span class="hx-chip ' + (c || 'c-gray') + '">' + esc(t) + '</span>'; }
  function blank(v) { return v == null || String(v).trim() === '' ? '-' : String(v); }
  function dt(v) { return v ? fmt(v) + (String(v).length > 10 ? ', ' + String(v).slice(11, 16) : '') : '-'; }
  function P(cs, s) { cs.props = cs.props || {}; cs.props[s] = cs.props[s] || {}; return cs.props[s]; }
  function log(cs, t) { cs.history.push({ date: iso(today()), text: t }); }

  /* ---------- properties of each stage (requirements: onboarding, travel and arrival) ---------- */
  function own(path) { var p = path.split('.'); return { get: function (cs) { return p.reduce(function (o, k) { return o == null ? '' : o[k]; }, cs); }, set: function (cs, v) { var o = cs; p.slice(0, -1).forEach(function (k) { o = o[k]; }); o[p[p.length - 1]] = v; } }; }
  function prop(s, k) { return { get: function (cs) { return P(cs, s)[k] || ''; }, set: function (cs, v) { P(cs, s)[k] = v; } }; }
  function f(k, label, type, req, acc, opts, sec) { return { k: k, label: label, type: type, req: req, get: acc.get, set: acc.set, opts: opts, sec: sec || '' }; }
  function users() { return M.users; }
  function managers() { return ['Kofi Mensah', 'Rajesh Iyer', 'Helen Tarr', 'Joseph Boakai']; }
  function sites(cs) { var out = window.HXTREE.sites(cs ? caseVac(cs).company : ''); DB.vacancies.forEach(function (v) { if (v.site && out.indexOf(v.site) < 0) out.push(v.site); }); return out; }
  function curs() { return window.HX_CURRENCIES; }
  var S = {
    'Docs verified': { sub: 'Documents of the candidate', docs: true, fields: [
      f('verBy', 'Verified by', 'select', true, prop('Docs verified', 'verBy'), users), f('verOn', 'Verified on', 'date', true, prop('Docs verified', 'verOn')), f('note', 'Note', 'textarea', false, prop('Docs verified', 'note'))] },
    'Contract signed': { sub: 'Contract terms, salary, allowances, leave and both signatures', fields: [
      f('currency', 'Salary currency', 'select', true, own('contract.currency'), curs), f('salary', 'Salary', 'number', true, own('contract.salary')), f('term', 'Contract term (months)', 'number', true, own('contract.term')), f('probation', 'Probation (months)', 'number', false, own('contract.probation')),
      f('benefits', 'Benefits', 'multi', false, own('contract.benefits'), function () { return ['Housing', 'Medical', 'Travel', 'Mobile', 'Meals']; }),
      f('paid', 'Paid leave days', 'number', true, own('contract.paid')), f('unpaid', 'Unpaid leave days', 'number', true, own('contract.unpaid')), f('empSigned', 'Employee signed on', 'date', true, own('contract.empSigned')), f('coSigned', 'Company signed on', 'date', true, own('contract.coSigned')), Object.assign(f('copy', 'Contract', 'file', true, own('contract.copy')), { must: 'Upload the contract.' }),
      f('allow', 'Allowance', 'allow', false, own('contract.allowances')), f('assets', 'Assets given', 'assets', false, own('contract.assets'), null, 'Assets'), f('stay', 'Living location', 'text', false, own('contract.stay'), null, 'Accommodation')],
      step2: { names: ['Contract', 'Allowance and assets'], keys: ['allow', 'assets', 'stay'] } },
    'Visa in process': { sub: 'Invitation and visa or work permit application', fields: [
      f('invite', 'Invitation letter ref', 'text', false, own('visa.invite')), f('inviteFile', 'Invitation letter', 'file', false, own('visa.inviteFile')), f('ref', 'Visa / work permit ref', 'text', true, own('visa.ref')), f('status', 'Visa status', 'select', true, own('visa.status'), function () { return ['Not started', 'Applied', 'Approved', 'Rejected', 'Non-Applicable']; })] },
    'Ticketed': { sub: 'Flights booked and pickup arranged', fields: [
      f('vstatus', 'Visa status', 'select', false, own('visa.status'), function () { return ['Not started', 'Applied', 'Approved', 'Rejected', 'Non-Applicable']; }), f('agent', 'Travel agent', 'text', false, own('visa.agent')), f('agentPh', 'Agent contact', 'tel', false, own('visa.agentPh')), f('itinerary', 'Itinerary', 'file', true, own('visa.itinerary')), f('invoice', 'Invoice', 'file', false, own('visa.invoice')),
      f('legs', 'Flight legs', 'legs', true, own('visa.legs')), f('family', 'Family travelers', 'family', false, own('visa.family')),
      f('pickup', 'Pickup driver', 'text', false, own('visa.pickup'), null, 'Pickup')] },
    'Arrived': { sub: 'When the candidate reached Liberia', fields: [
      f('at', 'Actual arrival', 'datetime-local', true, own('arrival.at'))] },
    'Joined': { sub: 'Manager, joining form, bank and emergency contact', fields: [
      f('manager', 'Reporting manager', 'select', true, own('arrival.manager'), managers), f('site', 'Site / Plant', 'select', true, own('arrival.site'), sites), f('joinDate', 'Joining date', 'date', true, own('arrival.joinDate')), f('joinForm', 'Joining form', 'file', true, own('arrival.joinForm')),
      f('bankName', 'Bank name', 'text', true, own('arrival.bank.name'), null, 'Bank details'), f('bankAcc', 'Account no.', 'text', true, own('arrival.bank.acc')), f('bankBranch', 'Bank branch', 'text', false, own('arrival.bank.branch')),
      f('emName', 'Contact name', 'text', true, own('arrival.emergency.name'), null, 'Emergency contact'), f('emRel', 'Relation', 'text', false, own('arrival.emergency.rel')), f('emPhone', 'Contact phone', 'text', true, own('arrival.emergency.phone')),
      f('signoffs', 'Departmental sign-offs', 'file', false, { get: function (cs) { return (cs.arrival.signoffs || []).join(', '); }, set: function (cs, v) { cs.arrival.signoffs = v ? String(v).split(', ') : []; } }, null, 'After orientation')] }
  };
  Object.keys(S).forEach(function (s) { STAGE_PROPS[s] = S[s]; });
  /* saved set-up: required choice of the stage's own properties + extra properties added by the user */
  function cfgSync() {
    /* the contract has no start date any more */
    var sc = (DB.stageProps || {})['Contract signed']; if (sc && sc.some(function (e) { return e.builtin && e.k === 'start'; })) { sc = sc.filter(function (e) { return !(e.builtin && e.k === 'start'); }); var at = function (k) { return sc.findIndex(function (e) { return e.builtin && e.k === k; }); }; if (at('term') >= 0 && at('currency') > at('term')) { var tm = sc.splice(at('term'), 1)[0]; sc.splice(at('currency') + 1, 0, tm); } DB.stageProps['Contract signed'] = sc; save(); }
    if (DB.stagePropsV === 4) return; if (DB.stagePropsV === 3) { Object.keys(DB.stageProps || {}).forEach(function (s) { DB.stageProps[s].forEach(function (e) { if (e.builtin) e.req = false; }); }); DB.stagePropsV = 4; save(); return; } var old = DB.stageProps || {}, v2 = DB.stagePropsV === 2; DB.stageProps = {};
    function put(x) { return { k: x.k, label: x.label, type: x.type, req: false, builtin: true }; }
    /* version 3: no room, a currency and allowances in the contract. What the user changed in Set Properties stays */
    Object.keys(S).forEach(function (s) {
      var B = S[s].fields, was = old[s] || [];
      if (!v2) { DB.stageProps[s] = B.map(put).concat(was.filter(function (x) { return !x.builtin; })); return; }
      var l = was.filter(function (e) { return !e.builtin || B.some(function (x) { return x.k === e.k; }); });
      l.forEach(function (e) { if (e.label === 'Salary (USD)') e.label = 'Salary'; if (e.label === 'Branch / Site') e.label = 'Site / Plant'; if (e.k === 'vstatus' && e.builtin) e.req = false; });
      if (s === 'Contract signed') { var i = l.findIndex(function (e) { return e.k === 'salary'; }), g = function (k) { return put(B.find(function (x) { return x.k === k; })); }; if (!l.some(function (e) { return e.k === 'currency'; })) l.splice(i + 1, 0, g('currency')); if (!l.some(function (e) { return e.k === 'allow'; })) l.push(g('allow')); }
      DB.stageProps[s] = l;
    });
    Object.keys(DB.stageProps).forEach(function (s) { DB.stageProps[s].forEach(function (e) { if (e.builtin) e.req = false; }); });
    DB.stagePropsV = 4; save();
  }
  /* once: the contract document is asked under its new name and is mandatory. Set Properties can still change both */
  /* once: travel agent and contact are two fields; a number written behind the name moves to the new one */
  function agentTwo() {
    if (DB.agent2) return; var l = DB.stageProps['Ticketed'] || [], i = l.findIndex(function (x) { return x.builtin && x.k === 'agent'; }); if (i < 0) return;
    if (l[i].label === 'Travel agent and contact') l[i].label = 'Travel agent'; if (!l.some(function (x) { return x.builtin && x.k === 'agentPh'; })) l.splice(i + 1, 0, { k: 'agentPh', label: 'Agent contact', type: 'tel', req: false, builtin: true, w: l[i].w });
    DB.cases.forEach(function (cs) { var z = cs.visa, m = !z.agentPh && /^(.*?)[\s,;:·\/-]*(\+?\d[\d\s()-]{5,})$/.exec(z.agent || ''); if (m) { z.agent = m[1].trim(); z.agentPh = m[2].trim(); } }); DB.agent2 = 1; save();
  }
  /* once: the assets the candidate gets and where the candidate lives, below the allowances */
  function ctrAst() {
    if (DB.ctrAst) return; var l = DB.stageProps['Contract signed'] || [], i = l.findIndex(function (x) { return x.builtin && x.k === 'allow'; }); if (!l.length) return;
    [['stay', 'Living location', 'text'], ['assets', 'Assets given', 'assets']].forEach(function (p) { if (!l.some(function (x) { return x.builtin && x.k === p[0]; })) l.splice(i < 0 ? l.length : i + 1, 0, { k: p[0], label: p[1], type: p[2], req: false, builtin: true, w: 'full' }); }); DB.ctrAst = 1; save();
  }
  /* the date the signed copy came back is not asked any more; the joining date of the case is, in its place */
  function ctrTent() {
    var l = DB.stageProps['Contract signed'] || [], e = l.find(function (x) { return x.builtin && x.k === 'back'; }), t = l.find(function (x) { return x.builtin && x.k === 'tent'; }); if (!e && (!t || t.w)) return;
    if (e && t) DB.stageProps['Contract signed'] = l.filter(function (x) { return x !== e; }); else if (e) { e.k = 'tent'; e.label = 'Tentative date of joining'; t = e; } t.w = 'full'; save();
  }
  function ctrDoc() { agentTwo(); ctrAst(); ctrTent(); if (DB.ctrDoc) return; var e = (DB.stageProps['Contract signed'] || []).find(function (x) { return x.builtin && x.k === 'copy'; }); if (!e) return; e.req = true; if (e.label === 'Signed copy') e.label = 'Contract'; DB.ctrDoc = 1; save(); }
  /* the passport is mandatory: it is asked at every save of Docs verified and cannot follow later */
  function isPass(d) { return /^passport$/i.test(String(d.type || '').trim()); }
  function widthOf(e) { return e.w || (['textarea', 'check', 'checkbox', 'radio', 'multi', 'legs', 'family', 'allow', 'assets'].indexOf(e.type) >= 0 ? 'full' : 'half'); }
  /* the list saved in Set Properties decides the order, labels and required fields */
  function cfg(s) {
    cfgSync(); ctrDoc(); var first = true;
    return (DB.stageProps[s] || []).map(function (e) {
      var b = e.builtin && S[s].fields.find(function (x) { return x.k === e.k; }); if (b) return Object.assign({}, b, { label: e.label, req: !!e.req, gate: b.req, w: widthOf(e) }); if (e.builtin) return null;
      var sec = first ? 'More details' : ''; first = false;
      return { k: e.k, label: e.label, type: e.type === 'dropdown' ? 'select' : e.type === 'checkbox' ? 'check' : e.type === 'phone' ? 'tel' : e.type, req: !!e.req, sec: sec, w: widthOf(e), opts: function () { return e.opts || []; }, get: function (cs) { return (P(cs, s).custom || {})[e.k]; }, set: function (cs, v) { var p = P(cs, s); p.custom = p.custom || {}; p.custom[e.k] = v; } };
    }).filter(Boolean);
  }

  /* ---------- status of each stage. Stages do not wait for each other; Non-Applicable ones are left out of the count ---------- */
  var SST = ['Pending', 'In Progress', 'Completed', 'Non-Applicable'], SL = STAGES.slice(1);
  function stages(cs) { if (!cs.stages) { cs.stages = {}; if (!cs.exception || cs.stage) SL.forEach(function (s) { if (STAGES.indexOf(s) <= STAGES.indexOf(cs.stage)) cs.stages[s] = s === 'Visa in process' && s === cs.stage && cs.visa.status !== 'Approved' ? 'In Progress' : 'Completed'; }); } return cs.stages; }
  function sstat(cs, s) { var x = stages(cs)[s]; return x || (s === 'Docs verified' && cs.docs.some(function (d) { return d.file || d.status === 'Verified'; }) ? 'In Progress' : 'Pending'); }
  /* a card that has moved on: the stages behind it are Completed, filled in or not. Non-Applicable ones stay that way. The stage it is in keeps the status of its form */
  function match(cs) {
    if (cs.exception || !cs.stage || cs.stSeen === cs.stage) return false; var n = STAGES.indexOf(cs.stage), z = stages(cs); cs.stSeen = cs.stage;
    SL.forEach(function (s) { if (STAGES.indexOf(s) < n && z[s] !== 'Non-Applicable') z[s] = 'Completed'; }); return true;
  }
  function prog(cs) { var l = SL.map(function (s) { return sstat(cs, s); }), na = l.filter(function (x) { return x === 'Non-Applicable'; }).length, d = l.filter(function (x) { return x === 'Completed'; }).length; return { done: d, all: SL.length - na, na: na, pc: SL.length === na ? 100 : Math.round(d / (SL.length - na) * 100) }; }
  function strip(cs) {
    var p = prog(cs);
    return '<div class="cpx-stg"><div class="cpx-sh"><p class="hx-sub">Stages</p><span class="cpx-pg"><i><u style="width:' + p.pc + '%"></u></i>' + p.done + ' of ' + p.all + ' completed' + (p.na ? ', ' + p.na + ' not applicable' : '') + '</span></div><div class="cpx-sl">' + SL.map(function (s) {
      var x = sstat(cs, s), at = cs.stage === s; return '<button type="button" class="' + (at ? 'at ' : '') + (x === 'Non-Applicable' ? 'na' : '') + '" data-act="cpStage" data-v="' + esc(s) + '"' + (cs.exception ? ' disabled' : '') + (at ? ' aria-current="step"' : '') + ' title="Open ' + esc(s) + '"><b>' + esc(s) + '</b>' + st(x) + '</button>';
    }).join('') + '</div></div>';
  }
  ACTIONS.cpStage = function (b) { stageForm(curCase(), b.dataset.v); };
  ACTIONS.cpMove = function (b, e) { e.stopPropagation(); var cs = curCase(); menu(b, STAGES.filter(function (s) { return s !== cs.stage; }).map(function (s) { return { label: s, fn: function () { K.moveCase(cs, s); } }; })); };

  /* ---------- the form of a stage, same field pattern as every other form ---------- */
  function fileField(k, label, v, req) { return field(label, fileInp(k, v), req); }
  function legRow(l) { l = l || {}; return '<div class="hx-li" data-leg><div class="hx-grid3"><input class="hx-input" placeholder="From" data-l="from" value="' + esc(l.from) + '"><input class="hx-input" placeholder="To" data-l="to" value="' + esc(l.to) + '"><input class="hx-input" placeholder="Flight no." data-l="no" value="' + esc(l.no) + '"><input class="hx-input" type="datetime-local" data-l="dep" value="' + esc(l.dep) + '" title="Departure (local)"><input class="hx-input" type="datetime-local" data-l="arr" value="' + esc(l.arr) + '" title="Arrival (local)"></div><button type="button" class="hx-btn sm ghost" data-act="rowDel">Remove</button></div>'; }
  function famRow(p) { p = p || {}; return '<div class="hx-li" data-fam><div class="hx-grid3"><input class="hx-input" placeholder="Name" data-p="name" value="' + esc(p.name) + '"><input class="hx-input" placeholder="Relation" data-p="rel" value="' + esc(p.rel) + '"><input class="hx-input" placeholder="Passport no." data-p="passport" value="' + esc(p.passport) + '"></div><button type="button" class="hx-btn sm ghost" data-act="rowDel">Remove</button></div>'; }
  function allowRow(a) { a = a || {}; return '<div class="sl-rp-r" data-alw><div class="sl-rp-h"><span class="sl-rp-t">Allowance</span><button type="button" class="sl-bin" data-act="rowDel" aria-label="Remove allowance">' + ic(I.trash) + '</button></div><div class="sl-rp-g">' + field('Allowance name', inp('alwN', a.name, 'text', 'data-a="name" maxlength="80"')) + K.payField('Amount', 'alwA', a.amount, ((box() && box().querySelector('[data-curs]')) || {}).value || (CS && CS.contract.currency), false, 'data-a="amount" min="0" step="0.01"') + '</div></div>'; }
  ACTIONS.stgBack = function () { if (UI.stgBack) UI.stgBack(); };
  ACTIONS.alwAdd = function () { var l = box().querySelector('#hx-alw'); l.insertAdjacentHTML('beforeend', allowRow()); enhance(box()); l.lastElementChild.scrollIntoView({ block: 'nearest' }); l.lastElementChild.querySelector('input').focus(); };
  function box() { return MD || OV; }
  ACTIONS.legAdd = function () { box().querySelector('#hx-legs').insertAdjacentHTML('beforeend', legRow()); };
  ACTIONS.famAdd = function () { box().querySelector('#hx-fam').insertAdjacentHTML('beforeend', famRow()); };
  ACTIONS.rowDel = function (b) { b.closest('.hx-li,.sl-rp-r').remove(); };
  var CS = null; /* the case whose form is open */
  function control(x, v) { var h = control1(x, v); return x.w === 'full' && !/^<div class="(hx-field )?cpx-w/.test(h) ? '<div class="cpx-w">' + h + '</div>' : x.w === 'half' ? h.replace(/^<div class="((hx-field )?)cpx-w/, '<div class="$1cpx-half') : h; }
  function control1(x, v) {
    if (x.type === 'file') return fileField(x.k, x.label, v, x.req);
    if (x.k === 'salary' && x.gate) return K.payField(x.label, x.k, v, CS && CS.contract.currency, x.req);
    if (x.k === 'currency' && x.gate) return K.curField(x.k, v, x.label).replace(/\*(?=<|")/g, x.req ? '*' : '');
    if (x.type === 'select') return field(x.label, sel(x.k, x.opts(CS), v, 'Select'), x.req);
    if (x.type === 'radio') return '<div class="hx-field cpx-w"><label>' + esc(x.label) + (x.req ? '*' : '') + '</label><div class="hx-row">' + x.opts().map(function (o) { return '<label class="hx-check"><input type="radio" data-radio="' + x.k + '" name="r_' + x.k + '" value="' + esc(o) + '"' + (v === o ? ' checked' : '') + '> ' + esc(o) + '</label>'; }).join('') + '</div><span class="hx-err" data-err="' + esc(x.label) + '"></span></div>';
    if (x.type === 'textarea') return '<div class="cpx-w">' + field(x.label, ta(x.k, v), x.req) + '</div>';
    if (x.type === 'check') return '<div class="cpx-w cpx-ck"><label class="hx-check"><input type="checkbox" name="' + x.k + '"' + (v ? ' checked' : '') + '> ' + esc(x.label) + (x.req ? '*' : '') + '</label><span class="hx-err" data-err="' + esc(x.label) + '"></span></div>';
    if (x.type === 'multi') return '<div class="hx-field cpx-w"><label>' + esc(x.label) + (x.req ? '*' : '') + '</label><div class="hx-row">' + x.opts().map(function (o) { return '<label class="hx-check"><input type="checkbox" data-multi="' + x.k + '" value="' + esc(o) + '"' + ((v || []).indexOf(o) >= 0 ? ' checked' : '') + '> ' + esc(o) + '</label>'; }).join('') + '</div><span class="hx-err" data-err="' + esc(x.label) + '"></span></div>';
    if (x.type === 'legs') return '<div class="cpx-w"><div class="sl-rp-top"><p class="hx-sub">' + esc(x.label) + (x.req ? '*' : '') + '</p><button type="button" class="sl-add" data-act="legAdd" aria-label="Add flight" title="Add flight"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><div class="hx-list" id="hx-legs">' + ((v && v.length ? v : [{}]).map(legRow).join('')) + '</div><span class="hx-err" data-err="' + esc(x.label) + '"></span></div>';
    if (x.type === 'family') return '<div class="cpx-w"><div class="sl-rp-top"><p class="hx-sub">' + esc(x.label) + (x.req ? '*' : '') + '</p><button type="button" class="sl-add" data-act="famAdd" aria-label="Add traveler" title="Add traveler"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><div class="hx-list" id="hx-fam">' + (v || []).map(famRow).join('') + '</div><span class="hx-err" data-err="' + esc(x.label) + '"></span></div>';
    if (x.type === 'assets') { AST = (v || []).slice(); return '<div class="hx-field sl-ppl cpx-w" id="cp-ast" data-l="' + esc(x.label + (x.req ? '*' : '')) + '">' + astHtml(x.label + (x.req ? '*' : '')) + '</div><span class="hx-err cpx-w" data-err="' + esc(x.label) + '"></span>'; }
    if (x.k === 'stay' && x.gate != null) return '<div class="cpx-w">' + field(x.label, inp(x.k, v, 'text', 'maxlength="160" list="cp-stay" autocomplete="off"'), x.req) + '<datalist id="cp-stay">' + stays().map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist></div>';
    if (x.type === 'allow') return '<div class="cpx-w"><div class="sl-rp-top"><p class="hx-sub">' + esc(x.label) + (x.req ? '*' : '') + '</p><button type="button" class="sl-add" data-act="alwAdd" aria-label="Add allowance" title="Add allowance"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><div class="hx-list" id="hx-alw">' + (v || []).map(allowRow).join('') + '</div><span class="hx-err" data-err="' + esc(x.label) + '"></span></div>';
    return field(x.label, inp(x.k, v, x.type), x.req);
  }
  function docForm(cs) {
    var open = cs.docs.findIndex(function (d) { return !d.later && d.status !== 'Verified' && d.status !== 'Non-Applicable'; });
    return '<p class="hx-sub">Documents</p><div class="cpx-docs">' + cs.docs.map(function (d, i) {
      return '<details class="cpx-doc" data-d="' + i + '"' + (i === open ? ' open' : '') + '><summary><b>' + esc(d.type) + (isPass(d) ? '*' : '') + '</b><span data-dst>' + st(d.status) + '</span>' + ic(I.caret, 14) + '</summary><div class="cpx-g">' + fileField('docf' + i, 'File', d.file, isPass(d)) + field('Status', sel('docs' + i, ['Pending', 'Received', 'Verified', 'Returned'].concat(isPass(d) && d.status !== 'Non-Applicable' ? [] : ['Non-Applicable']), d.status, null, 'data-chg="cpDocSt"')) + field('Document no.', inp('docn' + i, d.no)) + field('Issue date', inp('doci' + i, d.issue, 'date')) + field('Expiry date', inp('doce' + i, d.expiry, 'date')) +
        (isPass(d) ? '' : '<div class="cpx-w cpx-ck"><label class="hx-check"><input type="checkbox" name="docl' + i + '"' + (d.later ? ' checked' : '') + '> Can follow after arrival</label></div>') + '</div><span class="hx-err" data-err="doc' + i + '"></span></details>';
    }).join('') + '</div>';
  }
  CHANGES.cpDocSt = function (t) { t.closest('details').querySelector('[data-dst]').innerHTML = st(t.value); };
  /* the assets promised in the contract: movable ones in stock that no other open case has */
  var AST = [];
  function astHtml(l) { return window.SLPeople.field(l, AST.map(function (a) { return { id: a.tag, name: a.name }; }), 'cpAst', 'cpAstX'); }
  function astDraw() { var b = MD && MD.querySelector('#cp-ast'); if (b) { b.innerHTML = astHtml(b.dataset.l); enhance(MD); } }
  ACTIONS.cpAstX = function (b) { AST = AST.filter(function (a) { return a.tag !== b.dataset.id; }); astDraw(); };
  ACTIONS.cpAst = function () {
    var co = CS ? caseVac(CS).company : '', took = {}; DB.cases.forEach(function (c) { if (c !== CS && !c.closed && !c.exception && c.stage !== 'Joined') (c.contract.assets || []).forEach(function (a) { took[a.tag] = 1; }); });
    var on = AST.map(function (a) { return a.tag; }), l = (DB.assets || []).filter(function (a) { return on.indexOf(a.tag) >= 0 || (a.category === 'Movable' && a.status === 'In stock' && !took[a.tag]); }).sort(function (a, b) { return (b.company === co) - (a.company === co); });
    window.SLPeople.open({ title: 'Choose assets', ph: 'Search asset name or ID', unit: 'Assets', picked: on, none: 'No asset is in stock.', people: l.map(function (a) { return { id: a.tag, name: a.desc || a.type, sub: [a.tag, a.company].filter(Boolean).join(' · '), tag: a.type }; }), done: function (ids) { AST = ids.map(function (i) { var a = DB.assets.find(function (x) { return x.tag === i; }) || {}; return { tag: i, name: a.desc || a.type || i, type: a.type || '' }; }); astDraw(); } });
  };
  /* rooms and buildings of the register are suggested; any other place can be typed */
  function stays() { return uniq((DB.assets || []).filter(function (a) { return a.category === 'Immovable' && /building|room/i.test(a.type); }).map(function (a) { return a.desc || a.address; })); }
  function readForm(s, list) {
    var d = formData(MD.querySelector('.hx-modal')), out = {};
    list.forEach(function (x) {
      if (x.type === 'radio') out[x.k] = (MD.querySelector('[data-radio="' + x.k + '"]:checked') || {}).value || '';
      else if (x.type === 'multi') out[x.k] = [].map.call(MD.querySelectorAll('[data-multi="' + x.k + '"]:checked'), function (i) { return i.value; });
      else if (x.type === 'legs' || x.type === 'family') { var a = x.type === 'legs' ? 'l' : 'p', rows = []; MD.querySelectorAll(x.type === 'legs' ? '[data-leg]' : '[data-fam]').forEach(function (r) { var o = {}; r.querySelectorAll('[data-' + a + ']').forEach(function (i) { o[i.dataset[a]] = i.value; }); if (Object.keys(o).some(function (k) { return o[k]; })) rows.push(o); }); out[x.k] = rows; }
      else if (x.type === 'allow') out[x.k] = [].map.call(MD.querySelectorAll('[data-alw]'), function (n) { return { name: n.querySelector('[data-a=name]').value.trim(), amount: n.querySelector('[data-a=amount]').value }; }).filter(function (o) { return o.name || o.amount; });
      else if (x.type === 'assets') out[x.k] = AST.slice();
      else out[x.k] = d[x.k];
    });
    out._d = d; return out;
  }
  function empty(x, v) { return x.type === 'check' ? !v : Array.isArray(v) ? !v.length : String(v == null ? '' : v).trim() === ''; }
  /* move = the card was dragged or "Move to" was used, so it goes to this stage on save. Opened from the case page, the card only goes forward */
  function stageForm(cs, to, move) {
    if (!S[to]) return doMove(cs, to); CS = cs;
    var list = cfg(to), sec = '', now = sstat(cs, to), touched = now === 'Completed' || now === 'Non-Applicable';
    var S2 = S[to].step2, late2 = function (x) { return S2 ? !!x.k && S2.keys.indexOf(x.k) >= 0 : x.type === 'allow'; }, two = list.some(late2), step = 0;
    var body = (two ? '<ol class="sl-steps cpx-steps">' + (S2 ? S2.names : ['Contract', 'Allowance']).map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>' : '') + '<div class="cpx-fb"><div data-pane="0">' + field('Stage status', sel('stg', SST, now === 'Pending' ? 'In Progress' : now, null, 'data-stg')) + '<p class="hx-help cpx-na" hidden>This stage does not apply to this candidate. It is not counted as pending and does not hold anything back.</p></div><div class="cpx-sf">' + (S[to].docs ? docForm(cs) : '') + [list.filter(function (x) { return !late2(x); }), list.filter(late2)].map(function (part, n) { return n && !two ? '' : '<div class="cpx-g" data-pane="' + n + '">' + part.map(function (x) {
      var v = x.get(cs), h = ''; if (n && (x.type === 'allow' || x.type === 'family') && !(v || []).length) v = [{}]; if (x.type === 'select' && v === 'Not started') v = ''; if (to === 'Docs verified' && x.k === 'verOn' && !v) v = iso(today()); if (to === 'Joined' && x.k === 'site' && !v) v = caseVac(cs).site; if (x.k === 'currency' && x.gate && !v) v = 'USD';
      if (x.sec && x.sec !== sec) h = '<p class="hx-sub cpx-w">' + esc(x.sec) + '</p>'; sec = x.sec || sec; return h + control(x, v);
    }).join('') + '</div>'; }).join('') + '</div><div class="cpx-gate" hidden></div></div>';
    modal(to, body, '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    var md = MD, ss = md.querySelector('[name="stg"]'); md.querySelector('.hx-modal').classList.add('cpx-form');
    function lb(k) { return (list.find(function (x) { return x.k === k; }) || {}).label; }
    function docV(v, d, i) { return { file: v._d['docf' + i], status: v._d['docs' + i], no: v._d['docn' + i], issue: v._d['doci' + i], expiry: v._d['doce' + i], later: !!v._d['docl' + i] }; }
    /* wrong = can never be saved; miss = marked mandatory in Set Properties; open = not filled yet, only used to suggest the status */
    function look(v) {
      var o = { wrong: [], miss: [], open: S[to].more ? S[to].more(v) : 0 }, off = S[to].off ? S[to].off(v, cs) : [];
      list.forEach(function (x) { if (off.indexOf(x.k) >= 0) return; /* must: asked at every save, not only when the stage is completed */ if (x.req && x.must && empty(x, v[x.k])) o.wrong.push([x.label, x.must]); else if (x.req && empty(x, v[x.k])) o.miss.push([x.label, x.type === 'legs' ? 'Add at least one flight.' : x.label + ' is required.']); else if (x.gate && empty(x, v[x.k])) o.open++; });
      if (to === 'Visa in process' && v.status && ['Applied', 'Approved', 'Issued', 'Non-Applicable'].indexOf(v.status) < 0) o.open++;
      if (v.legs && v.legs.some(function (l) { return !l.from || !l.to || !l.no || !l.dep || !l.arr; })) o.open++;
      if (v.legs && v.legs.some(function (l) { return l.arr && l.dep && l.arr <= l.dep; })) o.wrong.push([lb('legs'), 'Arrival must be after departure.']);
      if (v.allow && v.allow.some(function (a) { return !a.name || !(+a.amount > 0); })) o.wrong.push([lb('allow'), 'Write a name and an amount above zero for every allowance, or remove the row.']);
      if (S[to].docs) cs.docs.forEach(function (d, i) { var n = docV(v, d, i); if (isPass(d) && !String(n.file || '').trim()) o.wrong.push(['doc' + i, 'Upload the passport.', i]); if (n.expiry && n.issue && n.expiry <= n.issue) o.wrong.push(['doc' + i, d.type + ': The expiry date must be after the issue date.', i]); else if (n.status !== 'Non-Applicable' && !n.later && n.status !== 'Verified') o.open++; });
      return o;
    }
    /* until the status is picked by hand it follows what is filled in */
    function follow() {
      if (MD !== md) return; if (!touched) { var o = look(readForm(to, list)), t = o.open || o.miss.length || o.wrong.length ? 'In Progress' : 'Completed'; if (ss.value !== t) { ss.value = t; enhance(md); } }
      var na = ss.value === 'Non-Applicable', b = md.querySelector('[data-act="mok"]'); md.querySelector('.cpx-sf').hidden = na; md.querySelector('.cpx-na').hidden = !na;
      if (two) pane(na); b.textContent = two && !na && !step ? 'Next' : to === 'Joined' && ss.value === 'Completed' && cs.stage !== 'Joined' ? 'Confirm Joined' : 'Save'; note();
    }
    /* step 2 is only there while the stage applies */
    function pane(na) {
      if (na) step = 0; var c = md.querySelector('.hx-modal [data-act="mclose"].hx-btn,.hx-modal [data-act="stgBack"]');
      md.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = +p.dataset.pane !== step; }); md.querySelector('.cpx-steps').hidden = na;
      md.querySelectorAll('.cpx-steps li').forEach(function (l, i) { l.className = i < step ? 'done' : i === step ? 'on' : ''; if (i === step) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
      if (c) { c.dataset.act = step ? 'stgBack' : 'mclose'; c.textContent = step ? 'Back' : 'Cancel'; }
    }
    function go(n) { step = n; follow(); md.querySelector('.cpx-fb').scrollTop = 0; }
    UI.stgBack = function () { go(0); };
    function note() { var g = md.querySelector('.cpx-gate'), l = to === 'Joined' && ss.value === 'Completed' && cs.stage !== 'Joined' ? SL.filter(function (s) { return s !== to && ['Completed', 'Non-Applicable'].indexOf(sstat(cs, s)) < 0; }) : []; g.hidden = !l.length; if (l.length) g.innerHTML = '<b>Other stages are still open</b><ul>' + l.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul><span>You can confirm now and finish them later.</span>'; }
    md.addEventListener('change', function (e) { if (e.target === ss) { touched = true; clearErr(md); } setTimeout(follow, 0); }); md.addEventListener('input', function () { setTimeout(follow, 0); }); md.addEventListener('click', function () { setTimeout(follow, 0); }); follow();
    UI.mok = function () {
      clearErr(MD); var v = readForm(to, list), stt = ss.value, o = look(v), bad = stt === 'Non-Applicable' ? [] : o.wrong.concat(stt === 'Completed' ? o.miss : []), al = list.filter(late2).map(function (x) { return x.label; });
      if (two && stt !== 'Non-Applicable') { var one = bad.filter(function (x) { return al.indexOf(x[0]) < 0; }); if (!step) { if (!one.length) { go(1); return false; } bad = one; } else if (one.length) go(0); }
      if (bad.length) { bad.forEach(function (x) { setErr(MD, x[0], x[1]); if (x[2] != null) MD.querySelector('details[data-d="' + x[2] + '"]').open = true; }); var e = [].find.call(MD.querySelectorAll('.hx-err'), function (n) { return n.textContent; }); if (e) e.scrollIntoView({ block: 'center' }); return false; }
      if (stt !== 'Non-Applicable') {
        if (S[to].docs) cs.docs.forEach(function (d, i) { var n = docV(v, d, i), was = d.status; if (n.file && n.status === 'Pending') n.status = 'Received'; Object.assign(d, n); if (d.status !== was) d.verified = d.status === 'Verified' ? iso(today()) : ''; });
        if (v.allow) v.allow = v.allow.map(function (a) { return { name: a.name, amount: Math.round(+a.amount * 100) / 100 }; });
        list.forEach(function (x) { x.set(cs, x.type === 'check' ? !!v[x.k] : v[x.k]); }); if (!cs.visa.status) cs.visa.status = 'Not started';
      }
      var was = sstat(cs, to), fwd = STAGES.indexOf(to) > STAGES.indexOf(cs.stage), on = stt === 'Completed' || (stt === 'In Progress' && to !== 'Joined'); stages(cs)[to] = stt;
      P(cs, to).at = iso(today()); P(cs, to).by = 'Sanya Patel (HR)'; if (was !== stt) log(cs, to + ': ' + stt); closeModal();
      if (on && cs.stage !== 'Joined' && cs.stage !== to && (move || fwd)) joinOrMove(cs, to); else { save(); render(); toast(to + ' saved: ' + stt); }
      return false;
    };
  }
  function joinOrMove(cs, to) { doMove(cs, to); if (to === 'Joined') { var c = caseCand(cs); c.history.push({ date: iso(today()), text: 'Joined. Employee ' + c.empId + ' is Active' }); save(); toast(cname(c) + ' joined as ' + c.empId); } }

  /* ---------- checklist: a task is done by itself once its proof is in the case ---------- */
  function docOk(cs, type) { return cs.docs.some(function (d) { return d.type === type && d.status === 'Verified'; }); }
  var PROOF = {
    'Collect passport copy': function (cs) { return docOk(cs, 'Passport'); }, 'Medical fitness': function (cs) { return docOk(cs, 'Medical'); }, 'Police clearance': function (cs) { return docOk(cs, 'Police clearance'); },
    'Sign contract': function (cs) { var k = cs.contract; return !!(k.empSigned && k.coSigned && k.copy); }, 'Work permit application': function (cs) { return !!cs.visa.ref && (cs.visa.status === 'Applied' || cs.visa.status === 'Approved'); }, 'Book joining ticket': function (cs) { return !!(cs.visa.itinerary && cs.visa.legs.length); }
  };
  function sync() {
    var ch = false;
    DB.cases.forEach(function (cs) { if (match(cs)) ch = true; cs.checklist.forEach(function (k) {
      var p = PROOF[k.task]; if (!p || k.manual || k.status === 'Non-Applicable') return; var ok = p(cs);
      if (k.auto && k.status !== 'Verified') { k.auto = false; k.manual = true; ch = true; } else if (ok && k.status !== 'Verified') { k.status = 'Verified'; k.verified = iso(today()); k.auto = true; ch = true; } else if (!ok && k.auto) { k.status = 'Pending'; k.verified = ''; k.auto = false; ch = true; }
    }); });
    if (ch) save();
  }
  function late(k) { return k.status !== 'Verified' && k.status !== 'Received' && k.status !== 'Non-Applicable' && daysUntil(k.due) < 0; }

  /* ---------- board ---------- */
  var BF = { q: '', company: '', country: '', stage: '', owner: '', over: '' };
  function country(cs) { return caseVac(cs).country || caseCand(cs).country || 'Liberia'; }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }
  function pick(k, all, list) { return '<select class="hx-select" data-chg="' + k + '">' + opts(list, BF[k.slice(3)], all) + '</select>'; }
  ['company', 'country', 'stage', 'owner', 'over'].forEach(function (k) { CHANGES['cb_' + k] = function (t) { BF[k] = t.value; render(); }; });
  INPUTS.cbq = function (t) { BF.q = t.value; var p = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="cbq"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } };
  function renderOnboarding() {
    sync(); var sub = subFromHash(), one = sub && DB.cases.find(function (x) { return x.id === sub; });
    if (one) return /\/orientation$/.test(location.hash.split('?')[0]) ? orientation(one) : page(one);
    var all = DB.cases.filter(function (cs) { var v = caseVac(cs), c = caseCand(cs); return (!BF.q || norm([cname(c), c.id, c.empId, v.position].join(' ')).indexOf(norm(BF.q)) >= 0) && (!window.HXCO || window.HXCO.ok(v.company)) && (!BF.country || country(cs) === BF.country) && (!BF.owner || cs.owner === BF.owner) && (!BF.over || cs.checklist.some(late) === (BF.over === 'Overdue')); });
    var cols = STAGES.map(function (s) { return { id: s, items: all.filter(function (x) { return !x.exception && x.stage === s; }) }; });
    cols.push({ id: 'Exceptions', items: all.filter(function (x) { return x.exception && !x.closed; }), exc: true });
    if (BF.stage) cols = cols.filter(function (c) { return c.id === BF.stage; });
    AFTER.push(bindDrag);
    var tb = '<div class="hx-toolbar"><input class="hx-input" placeholder="Search candidate" value="' + esc(BF.q) + '" data-inp="cbq">' + pick('cb_country', 'All countries', uniq(DB.cases.map(country))) + pick('cb_stage', 'All stages', STAGES.concat(['Exceptions'])) + pick('cb_owner', 'All owners', uniq(DB.cases.map(function (x) { return x.owner; }))) + pick('cb_over', 'All tasks', ['Overdue', 'On time']) + (window.HXCO ? window.HXCO.sel() : '') + '</div>';
    return '<div class="hx-head cpx-hd mid"><div class="hx-head-l"><p class="hx-kicker">Onboarding</p><p class="hx-title">All companies</p></div>' + tb + '<div class="hx-actions"><button type="button" class="hx-btn pri" data-act="cpAdd">+ Add candidate</button></div></div><div class="hx-kb" id="hx-kb">' + cols.map(kcol).join('') + '</div>';
  }

  /* ---------- case page ---------- */
  var LOW = [['checklist', 'Checklist'], ['docs', 'Documents']], TABS = [['details', 'Details'], ['contract', 'Contract'], ['visa', 'Visa & Booking'], ['expenses', 'Expenses'], ['arrival', 'Arrival & Joining'], ['exceptions', 'Exceptions']];
  var CP = { q: '', open: {}, low: 'checklist', up: 'details', tg: {} };
  function isLow(t) { return LOW.some(function (x) { return x[0] === t; }); }
  /* UI.caseTab is the last tab asked for; Checklist and Documents live in the lower section, the rest in the card above */
  function tab() { var t = UI.caseTab; if (isLow(t)) { CP.low = t; UI.caseTab = CP.up || 'details'; } else if (TABS.some(function (x) { return x[0] === t; })) CP.up = t; else UI.caseTab = CP.up = 'details'; return UI.caseTab; }
  function tile(i, l, v) { v = blank(v); return '<div>' + '<i>' + ic(I[i]) + '</i><span>' + esc(l) + '</span><b title="' + esc(v) + '">' + esc(v) + '</b></div>'; }
  function tiles(a) { return '<div class="hx-kv">' + a.map(function (x) { return tile(x[0], x[1], x[2]); }).join('') + '</div>'; }
  function table(heads, rows, none) { return rows.length ? '<div class="sl-tbl"><table class="hx-table" data-sl="1"><thead><tr>' + heads.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '<p class="cpx-none">' + esc(none) + '</p>'; }
  function sech(t, right) { return '<div class="cpx-sh"><p class="hx-sub">' + esc(t) + '</p>' + (right || '') + '</div>'; }
  function tg(key, l) { var n = CP.tg[key] || 0; return '<div class="sl-tr cpx-tg"><div class="hx-tabs" role="tablist">' + l.map(function (x, i) { return '<button type="button" role="tab" aria-selected="' + (i === n) + '" class="hx-tab' + (i === n ? ' on' : '') + '" data-act="cpTg" data-k="' + key + '" data-v="' + i + '">' + esc(x[0]) + (x[1] ? ' (' + x[1] + ')' : '') + '</button>'; }).join('') + '</div></div>' + l[n][2]; }
  ACTIONS.cpTg = function (b) { CP.tg[b.dataset.k] = +b.dataset.v; render(); };
  function editBtn(t) { return '<button type="button" class="cpx-pen" data-act="cpEdit" data-v="' + t + '" aria-label="' + TITLES[t] + '" title="' + TITLES[t] + '">' + ic(I.pen, 18) + '</button>'; }
  function last(a) { return a[a.length - 1]; }
  function alerts(cs) {
    var a = [], n = itemList(cs).filter(function (x) { return x.late; }).length, L = cs.visa.legs; if (cs.exception || cs.stage === 'Joined') return '';
    if (n) a.push([n + (n === 1 ? ' item is overdue' : ' items are overdue'), 'checklist']);
    if (cs.visa.status === 'Rejected') a.push(['The visa was rejected', 'visa']);
    if (L.length && !cs.arrival.at) { var d = daysUntil(L[0].dep), r = daysUntil(last(L).arr); if (r < 0) a.push(['Arrival is not confirmed. The flight was due on ' + fmt(last(L).arr), 'arrival']); else if (d >= 0 && d <= 7) a.push([d === 0 ? 'Departs today' : 'Departs in ' + d + (d === 1 ? ' day' : ' days'), 'visa']); }
    return a.length ? '<div class="cpx-al">' + a.map(function (x) { return '<button type="button" data-act="cpTab" data-v="' + x[1] + '">' + ic(I.warn) + esc(x[0]) + '</button>'; }).join('') + '</div>' : '';
  }
  function nav(cs) {
    var q = norm(CP.q), cur = cs.exception ? 'Exceptions' : cs.stage;
    return '<aside class="sl-dir" aria-label="Candidates"><label class="sl-search">' + ic(I.search) + '<input type="text" placeholder="Search candidate" aria-label="Search candidate" value="' + esc(CP.q) + '" data-inp="cpq"></label><div class="sl-dir-l">' + STAGES.concat(['Exceptions']).map(function (s) {
      var list = DB.cases.filter(function (x) { return s === 'Exceptions' ? x.exception : !x.exception && x.stage === s; }), hit = list.filter(function (x) { return !q || norm(cname(caseCand(x))).indexOf(q) >= 0; }), open = q ? hit.length > 0 : s === (CP.at === cs.id && CP.grp || cur);
      if (q && !hit.length) return '';
      return '<div class="sl-group' + (open ? '' : ' shut') + '"><button type="button" class="sl-gh" data-act="cpGroup" data-v="' + esc(s) + '" aria-expanded="' + open + '">' + ic(I.caret, 14) + '<span>' + esc(s) + '</span><span class="sl-n">' + list.length + '</span></button><div class="sl-items">' + (hit.length ? hit.map(function (x) { return '<button type="button" class="' + (x.id === cs.id ? 'on' : '') + '" data-act="cpPick" data-id="' + x.id + '">' + esc(cname(caseCand(x))) + '</button>'; }).join('') : '<p>No candidates</p>') + '</div></div>';
    }).join('') + '</div><button type="button" class="hx-btn" data-act="cpBoard">' + ic(I.board) + ' View board</button></aside>';
  }
  function top(cs, crumb, acts) { return '<div class="sl-ph"><div><p class="hx-kicker">Onboarding</p><div class="sl-hrow"><p class="hx-title">' + 'All companies' + '</p><nav class="sl-crumb" aria-label="Breadcrumb"><button type="button" data-act="cpBoard">Onboarding</button><span>&gt;</span>' + crumb + '</nav></div></div><div class="cpx-acts">' + acts + '</div></div>'; }
  function page(cs) {
    UI.caseId = cs.id; var t = tab(), c = caseCand(cs), v = caseVac(cs), tag = statusTag(cs);
    var acts = '<button type="button" class="hx-btn" data-act="cpOrient" title="Plan of the first days: induction, site tour, training">Orientation plan</button>' + (cs.exception || cs.stage === 'Joined' ? '' : '<button type="button" class="hx-btn pri" data-act="cpMove" aria-haspopup="menu" title="Pick any stage. The earlier ones do not have to be finished first">Move to stage</button>');
    var hero = '<div class="sl-hero"><span class="sl-ava">' + esc(initials(cname(c))) + '</span><div><div class="sl-l1"><h2>' + esc(cname(c)) + '</h2>' + chip(cs.exception || cs.stage, 'c-navy') + (tag[1] !== cs.stage && tag[1] !== cs.exception && cs.stage !== 'Visa in process' && !(cs.stage === 'Joined') ? chip(tag[1], { red: 'c-red', green: 'c-green', amber: 'c-amber' }[tag[0]] || 'c-navy') : '') + '</div><div class="sl-l2">' + esc(cs.id) + '</div></div></div>';
    var tb = '<div class="hx-dtabs" role="tablist">' + TABS.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x[0] === t) + '" class="hx-dtab' + (x[0] === t ? ' on' : '') + '" data-act="cpTab" data-v="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
    AFTER.push(function () { var m = ROOT.querySelector('.cpx-main'); if (!m) return; if (CP.go) { CP.go = false; CP.at = cs.id; m.scrollTop = m.querySelector('.cpx-body').offsetTop - 12; CP.y = m.scrollTop; } else if (CP.at === cs.id) m.scrollTop = CP.y || 0; else { CP.at = cs.id; CP.y = 0; } m.addEventListener('scroll', function () { CP.y = m.scrollTop; }); });
    return '<div class="sl-page cpx">' + top(cs, '<span>' + esc(cname(c)) + '</span>', acts) + '<div class="sl-pb">' + nav(cs) + '<div class="cpx-main"><section class="sl-card">' + hero + strip(cs) + tb + '<div class="cpx-c cpx-up">' + alerts(cs) + body(cs, t) + '</div></section><section class="sl-card cpx-body"><div class="sl-band"><p class="hx-sec-t">Checklist and documents</p></div>' + items(cs) + '</section></div></div></div>';
  }
  /* one list for the checklist and the documents: a task that is about a document is the same row as that document */
  var DOCOF = { 'Collect passport copy': 'Passport', 'Medical fitness': 'Medical', 'Police clearance': 'Police clearance' }, TABOF = { 'Sign contract': ['contract', 'Contract'], 'Work permit application': ['visa', 'Visa & Booking'], 'Book joining ticket': ['visa', 'Visa & Booking'] };
  function itemList(cs) {
    var used = {}, out = cs.checklist.map(function (k, i) { var n = DOCOF[k.task], d = n && cs.docs.find(function (x) { return x.type === n; }); if (d) used[n] = 1; return { key: 't' + i, k: k, d: d, name: d ? d.type : k.task }; });
    cs.docs.forEach(function (d, i) { if (!used[d.type]) out.push({ key: 'd' + i, d: d, name: d.type }); });
    return out.map(function (x) { var k = x.k || x.d; x.owner = k.owner || cs.owner; x.due = k.due || ''; x.note = k.note || ''; x.status = x.d ? x.d.status : x.k.status; x.on = x.k ? x.k.verified : x.d.verified || ''; x.file = x.d ? x.d.file : { 'Sign contract': cs.contract.copy, 'Work permit application': cs.visa.inviteFile, 'Book joining ticket': cs.visa.itinerary }[x.name] || ''; x.no = x.d ? x.d.no : x.name === 'Work permit application' ? cs.visa.ref : ''; x.na = x.status === 'Non-Applicable'; x.ok = x.status === 'Verified'; x.late = !x.ok && !x.na && x.status !== 'Received' && x.due && !(x.d && x.d.later) && daysUntil(x.due) < 0; return x; });
  }
  function items(cs) {
    var ro = !!cs.exception, all = itemList(cs), v = caseVac(cs), F = { All: function () { return true; }, Pending: function (x) { return !x.ok && !x.na; }, Verified: function (x) { return x.ok; }, 'Non-Applicable': function (x) { return x.na; } }, f = F[CP.flt] ? CP.flt : 'All', l = all.filter(F[f]), H = ['Item', 'Owner', 'Due date', 'File', 'Document no.', 'Expiry date', 'Verified on', 'Note', 'Status'];
    var tpl = ((DB.masters || {}).checklists || []).find(function (x) { return norm(x.role) !== 'all roles' && norm([v.name, v.position].join(' ')).indexOf(norm(x.role).replace(/s$/, '')) >= 0; }) || {};
    return '<div class="cpx-sh cpx-lh"><p class="hx-sub">Item List</p><span class="cpx-lr">' + chip('Template: ' + (tpl.country || 'Liberia') + ' · ' + (tpl.role || 'All roles'), 'c-navy') + (ro ? '' : '<button type="button" class="hx-btn sm" data-act="cpDocAdd">+ Add document</button>') + '</span></div><div class="sl-tr"><div class="hx-tabs" role="tablist">' + Object.keys(F).map(function (n) { return '<button type="button" role="tab" aria-selected="' + (n === f) + '" class="hx-tab' + (n === f ? ' on' : '') + '" data-act="cpFlt" data-v="' + n + '">' + n + ' (' + all.filter(F[n]).length + ')</button>'; }).join('') + '</div></div>' +
      (l.length ? '<div class="sl-tbl"><table class="hx-table"' + (ro ? ' data-sl="1"' : '') + '><thead><tr>' + H.map(function (h) { return '<th>' + h + '</th>'; }).join('') + (ro ? '' : '<th></th>') + '</tr></thead><tbody>' + l.map(function (x) {
        return '<tr' + (ro ? '' : ' class="click" data-act="cpItem" data-id="' + x.key + '"') + '><td><b>' + esc(x.name) + '</b></td><td>' + esc(x.owner) + '</td><td>' + (x.due ? fmt(x.due) : '-') + (x.late ? ' ' + chip('Overdue', 'c-red') : '') + '</td><td>' + esc(x.file || 'Not uploaded') + '</td><td>' + esc(blank(x.no)) + '</td><td>' + (x.d && x.d.expiry ? fmt(x.d.expiry) : '-') + '</td><td>' + (x.on ? fmt(x.on) : '-') + '</td><td>' + esc(x.note || (x.d && x.d.later && !x.ok ? 'Can follow after arrival' : '-')) + '</td><td>' + st(x.status) + '</td>' + (ro ? '' : '<td><button class="hx-dots" data-act="cpItMenu" data-id="' + x.key + '" aria-label="Actions">&middot;&middot;&middot;</button></td>') + '</tr>';
      }).join('') + '</tbody></table></div>' : '<p class="cpx-none">' + (f === 'Pending' ? 'Nothing is pending.' : f === 'Verified' ? 'Nothing is verified yet.' : 'Nothing is marked Non-Applicable.') + '</p>');
  }
  function itemOf(cs, key) { return itemList(cs).find(function (x) { return x.key === key; }); }
  function setItem(cs, x, to, on) { if (x.d) { x.d.status = to; x.d.verified = to === 'Verified' ? on || iso(today()) : ''; } if (x.k) { x.k.status = to; x.k.verified = to === 'Verified' ? on || iso(today()) : ''; x.k.auto = !!x.d && to === 'Verified'; if (x.d) x.k.manual = false; } log(cs, x.name + ' ' + to.toLowerCase()); }
  ACTIONS.cpFlt = function (b) { CP.flt = b.dataset.v; render(); };
  ACTIONS.cpItem = function (b) { itemForm(b.dataset.id); };
  ACTIONS.cpItMenu = function (b, e) {
    e.stopPropagation(); var cs = curCase(), x = itemOf(cs, b.dataset.id), go = TABOF[x.name], m = [{ label: 'Edit', fn: function () { itemForm(x.key); } }];
    if (x.d) m.push({ label: x.d.file ? 'Documents: view, replace, add' : 'Upload file', fn: function () { files(cs, x); } });
    if (!x.ok) m.push({ label: 'Mark as verified', fn: function () { setItem(cs, x, 'Verified'); save(); render(); toast(x.name + ' verified'); } });
    m.push(x.na ? { label: 'Mark as pending', fn: function () { setItem(cs, x, 'Pending'); save(); render(); toast(x.name + ' is pending again'); } } : { label: 'Mark as Non-Applicable', fn: function () { setItem(cs, x, 'Non-Applicable'); save(); render(); toast(x.name + ' marked Non-Applicable'); } });
    if (x.d && x.d.extra && !x.k) m.push({ label: 'Delete document', danger: true, fn: function () { confirmBox('Delete ' + x.name + '?', 'The document and its files are removed from this case.', 'Delete', function () { cs.docs.splice(cs.docs.indexOf(x.d), 1); log(cs, x.name + ' deleted'); save(); render(); toast(x.name + ' deleted'); }, true); } });
    if (go) m.push({ label: 'Open ' + go[1], fn: function () { UI.caseTab = go[0]; CP.y = 0; render(); } });
    menu(b, m);
  };
  /* the files of one document: view, replace, add more, remove. Nothing is taken away unless it is removed here */
  function files(cs, x) {
    function put(l, what) { x.d.file = l.join(', '); if (!l.length && (x.d.status === 'Verified' || x.d.status === 'Received')) setItem(cs, x, 'Pending'); else if (l.length && (x.d.status === 'Pending' || x.d.status === 'Returned')) setItem(cs, x, 'Received'); log(cs, x.name + ': ' + what); save(); render(); }
    if (x.d.file) window.HXFILES.manage(x.name, { get: function () { return x.d.file; }, set: put }); else window.HXFILES.choose(true, function (l) { put(l, 'Added ' + l.join(', ')); toast('File added'); });
  }
  ACTIONS.cpDocAdd = function () {
    var cs = curCase(); modal('Add document', field('Document name', inp('dn', '', 'text', 'maxlength="60"'), true) + field('File', fileInp('df', ''), true) + '<div class="hx-grid2">' + field('Document no.', inp('no', '')) + field('Expiry date', inp('expiry', '', 'date')) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Add</button>');
    UI.mok = function () {
      clearErr(MD); var f = formData(MD.querySelector('.hx-modal')), n = String(f.dn || '').trim(), ok = true;
      if (!n) { setErr(MD, 'Document name', 'Required'); ok = false; } else if (itemList(cs).some(function (x) { return norm(x.name) === norm(n); })) { setErr(MD, 'Document name', 'This document is already in the list'); ok = false; } if (!f.df) { setErr(MD, 'File', 'Upload the file'); ok = false; } if (!ok) return false;
      cs.docs.push({ type: n, file: f.df, no: f.no, issue: '', expiry: f.expiry, status: 'Received', later: false, extra: true }); log(cs, n + ' added'); save(); render(); toast(n + ' added');
    };
  };
  function itemForm(key) {
    var cs = curCase(), x = itemOf(cs, key), us = users().indexOf(x.owner) < 0 ? [x.owner].concat(users()) : users(), G = '<div class="hx-grid2">';
    modal(x.name, G + field('Owner', sel('owner', us, x.owner)) + field('Due date', inp('due', x.due, 'date')) + '</div>' + (x.d ? field('File', fileInp('file', x.d.file)) + G + field('Document no.', inp('no', x.d.no)) + field('Issue date', inp('issue', x.d.issue, 'date')) + '</div>' + G + field('Expiry date', inp('expiry', x.d.expiry, 'date')) : G) + field('Status', sel('status', ['Pending', 'Received', 'Verified', 'Returned', 'Non-Applicable'], x.status)) + (x.d ? '' : field('Verified on', inp('on', x.on, 'date'))) + '</div>' + field('Note', ta('note', x.note)) + (x.d ? '<div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="later"' + (x.d.later ? ' checked' : '') + '> Can follow after arrival</label></div>' : ''), '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    UI.mok = function () {
      clearErr(MD); var f = formData(MD.querySelector('.hx-modal')), ok = true; if (x.d && f.expiry && f.issue && f.expiry <= f.issue) { setErr(MD, 'Expiry date', 'Must be after the issue date'); ok = false; } if (!ok) return false;
      var k = x.k || x.d; k.owner = f.owner; k.due = f.due; k.note = f.note; if (x.d) { x.d.file = f.file; x.d.no = f.no; x.d.issue = f.issue; x.d.expiry = f.expiry; x.d.later = !!f.later; if (f.file && f.status === 'Pending') f.status = 'Received'; }
      if (f.status !== x.status || (f.on && f.on !== x.on)) setItem(cs, x, f.status, f.on); save(); render(); toast('Saved');
    };
  }
  function body(cs, t) {
    var ro = !!cs.exception, v = caseVac(cs);
    if (t === 'details') return sech('Candidate details', ro ? '' : editBtn('details')) + tiles([['id', 'Candidate ID', caseCand(cs).id], ['id', 'Employee ID', caseCand(cs).empId], ['build', 'Company', v.company], ['pin', 'Site', v.site], ['layers', 'Department', v.dept], ['layers', 'Sub-Department', v.sub || window.HXTREE.subOf(v.company, v.site, v.dept, v.position)], ['user', 'Case owner', cs.owner], ['cal', 'Target joining date', fmt(cs.target)]]);
    if (t === 'contract') { var k = cs.contract; return sech('Contract', ro ? '' : editBtn('contract')) + tiles([['cal', 'Contract term', k.term ? k.term + ' months' : ''], ['money', 'Salary (restricted)', k.salary ? money(k.salary, k.currency) : ''], ['cal', 'Probation period', k.probation ? k.probation + ' months' : ''], ['cal', 'Paid leave days', k.paid], ['cal', 'Unpaid leave days', k.unpaid], ['cal', 'Employee signed on', fmt(k.empSigned)], ['cal', 'Company signed on', fmt(k.coSigned)], ['doc', 'Contract', k.copy], ['layers', 'Benefits', (k.benefits || []).join(', ')]]) + sech('Allowances', '') + table(['Allowance', 'Amount'], (k.allowances || []).map(function (a) { return ['<b>' + esc(a.name) + '</b>', money(a.amount, k.currency)]; }).concat((k.allowances || []).length > 1 ? [['<b>Total</b>', '<b>' + money(k.allowances.reduce(function (n, a) { return n + (+a.amount || 0); }, 0), k.currency) + '</b>']] : []), 'No allowance added. Use Edit to add one.') + sech('Assets and accommodation', '') + tiles([['pin', 'Living location', k.stay]]) + table(['Asset ID', 'Asset', 'Type'], (k.assets || []).map(function (a) { return [esc(a.tag), '<b>' + esc(a.name) + '</b>', esc(blank(a.type))]; }), 'No asset added. Use Edit to add one.'); }
    if (t === 'visa') {
      var z = cs.visa, A = Object.assign({ travelBefore: '7, 3, 1', arrivalBefore: '3, 1', sameDay: true }, (DB.masters || {}).alerts), al = [];
      if (z.legs.length) { var dep = z.legs[0].dep, arr = last(z.legs).arr; [[A.travelBefore, dep, 'departure'], [A.arrivalBefore, arr, 'arrival']].forEach(function (x) { String(x[0] || '').split(',').map(Number).filter(Boolean).forEach(function (n) { al.push([n + (n === 1 ? ' day' : ' days') + ' before ' + x[2], shift(x[1], -n)]); }); }); if (A.sameDay) al.push(['Same-day check', iso(arr)]); al.sort(function (a, b) { return a[1] < b[1] ? -1 : 1; }); }
      return sech('Visa', ro ? '' : editBtn('visa')) + tiles([['id', 'Visa / work permit ref', z.ref], ['doc', 'Visa status', z.status], ['doc', 'Invitation letter ref', z.invite], ['doc', 'Invitation letter', z.inviteFile]]) + sech('Booking', ro ? '' : editBtn('ticket')) + tiles([['doc', 'Itinerary', z.itinerary], ['doc', 'Invoice', z.invoice], ['user', 'Travel agent', z.agent], ['phone', 'Agent contact', z.agentPh], ['user', 'Pickup driver', z.pickup]]) +
        tg('visa', [['Flight legs', z.legs.length, table(['Flight no.', 'From', 'To', 'Departure (local time)', 'Arrival (local time)'], z.legs.map(function (l) { return ['<b>' + esc(l.no) + '</b>', esc(l.from), esc(l.to), dt(l.dep), dt(l.arr)]; }), 'No flight added yet.')], ['Family travelers', z.family.length, table(['Name', 'Relation', 'Passport no.'], z.family.map(function (p) { return ['<b>' + esc(p.name) + '</b>', esc(blank(p.rel)), esc(blank(p.passport))]; }), 'No family travelers.')], ['Travel alerts', al.length, table(['Alert', 'Date', 'Status'], al.map(function (x) { var d = daysUntil(x[1]); return ['<b>' + esc(x[0]) + '</b>', fmt(x[1]), d < 0 ? chip('Passed') : d === 0 ? chip('Today', 'c-red') : chip('In ' + d + (d === 1 ? ' day' : ' days'), 'c-blue')]; }), 'Alerts are set from the flight dates: ' + A.travelBefore + ' days before departure, ' + A.arrivalBefore + ' days before arrival' + (A.sameDay ? ' and on the day' : '') + '.')]]);
    }
    if (t === 'expenses') { var s = sums(cs); return sech('Expenses', cs.closed ? '' : '<button type="button" class="hx-btn cpx-eb" data-act="expAdd">' + ic(I.plus) + ' Add expense</button>') + tiles([['money', 'Total', s[0]], ['money', 'Refund / credit', s[1]], ['money', 'Net outstanding', s[2]]]).replace('hx-kv', 'hx-kv three') + table(['Expense', 'Type', 'Amount', 'Currency', 'Paid by', 'Receipt', 'Approval', 'Refund / credit', 'Net'], cs.expenses.map(function (e) { return ['<b>' + esc(e.id) + '</b>', esc(e.type) + (e.revisedOf ? ' ' + chip('Revised', 'c-blue') : ''), money(e.amount, e.currency), esc(e.currency), esc(e.paidBy), esc(blank(e.receipt)), st(e.approval), money(e.refund || 0, e.currency), money((+e.amount || 0) - (+e.refund || 0), e.currency)]; }), 'No expense added yet. Visa, ticket, housing and other costs show here.'); }
    if (t === 'arrival') { var a = cs.arrival, b = a.bank, m = a.emergency; return sech('Arrival', ro ? '' : editBtn('arrival')) + tiles([['plane', 'Actual arrival', dt(a.at)]]) + sech('Joining', ro ? '' : editBtn('join')) + tiles([ ['user', 'Reporting manager', a.manager], ['pin', 'Site / Plant', a.site], ['cal', 'Joining date', fmt(a.joinDate)], ['doc', 'Joining form', a.joinForm], ['doc', 'Departmental sign-offs', (a.signoffs || []).join(', ')]]) + tg('arrival', [['Bank details', 0, tiles([['build', 'Bank name', b.name], ['id', 'Account no.', b.acc ? '••••' + String(b.acc).slice(-4) : ''], ['pin', 'Branch', b.branch]]).replace('hx-kv', 'hx-kv three')], ['Emergency contact', 0, tiles([['user', 'Name', m.name], ['user', 'Relation', m.rel], ['phone', 'Phone', m.phone]]).replace('hx-kv', 'hx-kv three')]]); }
    var u = sums(cs), spent = cs.expenses.length > 0, bt = function (a, l, c) { return '<button type="button" class="hx-btn ' + (c || '') + '" data-act="' + a + '"' + '>' + l + '</button>'; }, mk = function (x) { return '<button type="button" class="hx-btn danger" data-act="excMark" data-v="' + x + '">' + x + '</button>'; };
    var tk = cs.expenses.filter(function (e) { return e.type === 'Ticket'; });
    return sech('Exceptions', chip(cs.closed ? cs.exception + ', closed' : cs.exception || 'No exception', cs.exception ? 'c-red' : 'c-gray')) +
      tiles([['money', 'Spend', spent ? 'Spend incurred' : 'No spend'], ['money', 'Total cost', u[0]], ['money', 'Refund / credit', u[1]], ['money', 'Net outstanding', u[2]]]) +
      (cs.closed ? '' : cs.exception ? '<div class="cpx-bt">' + bt('excRebook', 'Rebook') + (cs.exception === 'Cancelled' ? '' : '<button type="button" class="hx-btn" data-act="excMark" data-v="Cancelled">Cancel case</button>') + bt('excRefund', 'Record refund / credit') + bt('excRecovery', 'Propose recovery') + bt('excReopen', 'Reopen') + bt('excClose', 'Close', 'pri') + '</div>' : cs.stage === 'Joined' ? '' : '<div class="cpx-bt"><span>If the candidate declines or does not show up:</span>' + ['Declined', 'No-show', 'Cancelled'].map(mk).join('') + '</div>') +
      tg('exc', [['Tickets', tk.length, table(['Ticket', 'Version', 'Cost', 'File', 'Refund / credit'], tk.map(function (e) { return ['<b>' + esc(e.id) + '</b>', e.revisedOf ? 'Revised, replaces ' + esc(e.revisedOf) : 'Original', money(e.amount, e.currency), esc(blank(e.receipt)), money(e.refund || 0, e.currency)]; }), 'No ticket cost recorded.')], ['Exception log', cs.excLog.length, table(['Date', 'What happened'], cs.excLog.slice().reverse().map(function (l) { return [fmt(l.date), esc(l.text)]; }), 'Nothing recorded.')]]);
  }
  function shift(d, n) { var p = String(d).slice(0, 10).split('-'); return iso(new Date(+p[0], p[1] - 1, +p[2] + n)); }
  function sums(cs) { var by = {}; cs.expenses.forEach(function (e) { var c = e.currency || 'USD', b = by[c] = by[c] || [0, 0]; b[0] += +e.amount || 0; b[1] += +e.refund || 0; }); var ks = Object.keys(by); if (!ks.length) { ks = ['USD']; by.USD = [0, 0]; } return [0, 1, 2].map(function (i) { return ks.map(function (c) { return money(i === 2 ? by[c][0] - by[c][1] : by[c][i], c); }).join(' + '); }); }

  /* ---------- orientation schedule: /onboarding/:caseId/orientation ---------- */
  var PLAN = [['Day 1', 'Welcome, HR induction, ID card, safety briefing'], ['Day 1', 'Department introduction with reporting manager'], ['Day 2', 'Site tour and PPE issue'], ['Day 2', 'IT setup and policies'], ['Day 3', 'On-the-job training; departmental sign-offs']];
  function plan(cs) { var o = cs.orientation || {}; return { start: o.start || cs.arrival.joinDate || cs.target || '', manager: o.manager || cs.arrival.manager || '', venue: o.venue || '', rows: o.rows || (((DB.masters || {}).orientation || PLAN).map(function (r) { return { day: r[0], what: r[1], by: '' }; })) }; }
  function dayDate(o, d) { var n = parseInt(String(d).replace(/\D/g, ''), 10); return o.start && n ? fmt(shift(o.start, n - 1)) : '-'; }
  function orientation(cs) {
    UI.caseId = cs.id; var c = caseCand(cs), v = caseVac(cs), o = plan(cs);
    return '<div class="sl-page cpx">' + top(cs, '<button type="button" data-act="cpBack">' + esc(cname(c)) + '</button><span>&gt;</span><span>Orientation plan</span>', '<button type="button" class="hx-btn" data-act="cpBack">Back to case</button><button type="button" class="hx-btn" data-act="caseOrientation">' + ic(I.print) + ' Print</button><button type="button" class="hx-btn pri" data-act="cpPlan">Edit plan</button>') + '<div class="sl-pb">' + nav(cs) + '<div class="cpx-main cpx-one"><div class="cpx-c">' + sech('Orientation plan') + tiles([['user', 'Name', cname(c)], ['id', 'Employee ID', c.empId], ['pin', 'Site', v.site], ['layers', 'Department', v.dept], ['layers', 'Sub-Department', v.position], ['user', 'Reporting manager', o.manager], ['cal', 'Starts on', o.start ? fmt(o.start) : ''], ['pin', 'Meeting place', o.venue]]) +
      table(['Day', 'Date', 'Activity', 'Done by / signed by'], o.rows.map(function (r) { return ['<b>' + esc(r.day) + '</b>', dayDate(o, r.day), esc(r.what), esc(blank(r.by))]; }), 'No activity added yet. Use Edit plan.') + '</div></div></div></div>';
  }
  function planRow(r) { r = r || {}; return '<div class="sl-rp-r" data-plan><div class="sl-rp-h"><span class="sl-rp-t">Activity</span><button type="button" class="sl-bin" data-act="cpPlanDel" aria-label="Delete activity">' + ic(I.trash) + '</button></div><div class="sl-rp-g">' + field('Day', inp('pday', r.day), true) + field('Done by / signed by', inp('pby', r.by)) + '<div class="cpx-w">' + field('Activity', inp('pwhat', r.what), true) + '</div></div></div>'; }
  ACTIONS.cpPlanAdd = function () { var l = MD.querySelector('#cp-plan'), d = l.querySelectorAll('[name="pday"]'), x = d.length ? d[d.length - 1].value : 'Day 1'; l.insertAdjacentHTML('beforeend', planRow({ day: x })); l.lastElementChild.scrollIntoView({ block: 'center' }); };
  ACTIONS.cpPlanDel = function (b) { b.closest('[data-plan]').remove(); };
  ACTIONS.cpPlan = function () {
    var cs = curCase(), o = plan(cs), mg = managers(); if (o.manager && mg.indexOf(o.manager) < 0) mg = [o.manager].concat(mg);
    modal('Edit orientation plan', '<div class="cpx-fb"><div class="cpx-g">' + field('Starts on', inp('start', o.start, 'date'), true) + field('Reporting manager', sel('manager', mg, o.manager, 'Select')) + '<div class="cpx-w">' + field('Meeting place', inp('venue', o.venue)) + '</div></div><div class="sl-rp-top"><p class="hx-sub">Activities</p><button type="button" class="sl-add" data-act="cpPlanAdd" aria-label="Add activity">' + ic(I.plus) + '</button></div><div class="sl-rp" id="cp-plan">' + o.rows.map(planRow).join('') + '</div><span class="hx-err" data-err="plan"></span><div class="cpx-ck"><label class="hx-check"><input type="checkbox" name="all"> Use these activities for every new candidate</label></div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>');
    MD.querySelector('.hx-modal').classList.add('cpx-form');
    UI.mok = function () {
      clearErr(MD); var d = formData(MD.querySelector('.hx-modal')), rows = [].map.call(MD.querySelectorAll('[data-plan]'), function (r) { return { day: r.querySelector('[name="pday"]').value.trim(), what: r.querySelector('[name="pwhat"]').value.trim(), by: r.querySelector('[name="pby"]').value.trim() }; });
      if (!d.start) { setErr(MD, 'Starts on', 'Required'); return false; } if (!rows.length || rows.some(function (r) { return !r.day || !r.what; })) { setErr(MD, 'plan', rows.length ? 'Fill the day and the activity in every row.' : 'Add at least one activity.'); return false; }
      cs.orientation = { start: d.start, manager: d.manager, venue: d.venue.trim(), rows: rows }; if (d.manager) cs.arrival.manager = d.manager; if (d.all) DB.masters.orientation = rows.map(function (r) { return [r.day, r.what]; }); log(cs, 'Orientation plan updated'); save(); render(); toast('Orientation plan saved');
    };
  };
  ACTIONS.caseOrientation = function () {
    var cs = curCase(), c = caseCand(cs), v = caseVac(cs), o = plan(cs), w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to print the plan', true); return; }
    w.document.write('<html><head><title>Orientation plan</title><style>body{font-family:Montserrat,Arial;padding:32px;color:#3d3d3d}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:8px;text-align:left}</style></head><body><h2>Orientation plan</h2><p>' + esc([cname(c), c.empId, v.position, v.site].filter(Boolean).join(' · ')) + '<br>Starts on ' + fmt(o.start) + (o.manager ? ' · Manager ' + esc(o.manager) : '') + (o.venue ? ' · ' + esc(o.venue) : '') + '</p><table><tr><th>Day</th><th>Date</th><th>Activity</th><th>Signed by</th></tr>' + o.rows.map(function (r) { return '<tr><td>' + esc(r.day) + '</td><td>' + dayDate(o, r.day) + '</td><td>' + esc(r.what) + '</td><td>' + esc(r.by) + '</td></tr>'; }).join('') + '</table><script>print()<\/script></body></html>'); w.document.close();
  };
  ACTIONS.cpOrient = function () { closeOverlay(); history.replaceState(null, '', '#/onboarding/' + UI.caseId + '/orientation'); render(); };
  ACTIONS.cpBack = function () { caseView(UI.caseId); };

  /* ---------- joining: the form of the last stage ---------- */
  ACTIONS.cpJoin = ACTIONS.caseJoin = function () { var cs = curCase(); if (cs) stageForm(cs, 'Joined', true); };

  /* ---------- actions ---------- */
  function caseView(id, t) {
    var re = !UI.cpClose && OV && UI.cpEdit; if (UI.cpClose) { UI.cpClose = false; closeOverlay(); } if (!re) UI.cpEdit = null;
    UI.caseId = id; if (t) UI.caseTab = t; tab(); var want = '#/onboarding/' + id;
    if (ROUTE === 'onboarding') { if (location.hash !== want) history.replaceState(null, '', want); render(); } else location.hash = want;
    if (re) cpEdit(re);
  }
  var TITLES = { details: 'Edit case details', checklist: 'Edit checklist', docs: 'Edit documents', contract: 'Edit contract', visa: 'Edit visa', ticket: 'Edit booking', arrival: 'Edit arrival', join: 'Edit joining details' };
  var FORMOF = { contract: 'Contract signed', visa: 'Visa in process', ticket: 'Ticketed', arrival: 'Arrived', join: 'Joined' };
  function cpEdit(t) {
    var cs = curCase(); if (!cs || !TITLES[t]) return; if (FORMOF[t]) return stageForm(cs, FORMOF[t]);
    if (t === 'details') { modal(TITLES[t], '<div class="hx-grid2">' + field('Case owner', sel('owner', users().indexOf(cs.owner) < 0 ? [cs.owner].concat(users()) : users(), cs.owner), true) + field('Target joining date', inp('target', cs.target, 'date'), true) + '</div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">Save</button>'); UI.mok = function () { var d = formData(MD.querySelector('.hx-modal')); if (!d.target) { setErr(MD, 'Target joining date', 'Required'); return false; } cs.owner = d.owner; cs.target = d.target; log(cs, 'Case details edited'); save(); render(); toast('Details saved'); }; return; } UI.cpEdit = t; UI.cpClose = false; var wide = t === 'checklist' || t === 'docs';
    var h = caseTabBody(cs, t).replace(/<div class="hx-row" style="justify-content:flex-end"><button class="hx-btn pri" data-act="(contractSave|visaSave|arrSave)">[^<]*<\/button><\/div>/, '').replace(/<div class="hx-row"><span class="hx-tag"[^>]*>[^<]*<\/span><\/div>/, '');
    var act = t === 'contract' ? 'contractSave' : t === 'visa' ? 'visaSave' : t === 'arrival' ? 'arrSave' : 'cpDone';
    drawer(TITLES[t], '', h, (wide ? '' : '<button class="hx-btn" data-act="close">Cancel</button>') + '<button class="hx-btn pri" data-act="' + act + '">' + (wide ? 'Done' : 'Save') + '</button>', wide ? ' ' : '');
  }
  ['contractSave', 'visaSave', 'arrSave'].forEach(function (k) { var o = ACTIONS[k]; if (o && !o.cp) { ACTIONS[k] = function (b, e) { UI.cpClose = true; o(b, e); UI.cpClose = false; }; ACTIONS[k].cp = 1; } });
  /* add from the board: only candidates finalised in Recruitment (selected, or every offer approval done) who have no case yet */
  function finals() {
    return DB.candidates.filter(function (c) {
      if (DB.cases.some(function (x) { return x.cand === c.id; })) return false; if (c.status === 'Selected') return true;
      var o = (DB.offers || []).find(function (x) { return x.cand === c.id; }); return ['New', 'Shortlisted', 'On hold'].indexOf(c.status) >= 0 && !!o && o.status !== 'Declined' && o.chain.every(function (s) { return s.done; });
    });
  }
  function openVac(v, c) { return !!v && !v.deleted && v.status !== 'Closed' && ((c.status === 'Selected' && c.vacancy === v.id) || filled(v) < v.openings); }
  /* two ways in: someone already selected in Recruitment (details fill themselves) or a new person typed in here */
  var CA = null, CAS = ['Vacancy', 'Personal', 'CV and salary'], CAN = [[['company', 'Company'], ['vacancy', 'Vacancy'], ['owner', 'Case owner'], ['target', 'Target joining date']], [['first', 'First name'], ['dob', 'Date of birth'], ['phone', 'Phone'], ['email', 'Email']], [['cvStatus', 'CV status']]];
  function kvs(l) { return '<div class="hx-kv">' + l.map(function (x) { return '<div><span>' + x[0] + '</span><b title="' + esc(blank(x[1])) + '">' + esc(blank(x[1])) + '</b></div>'; }).join('') + '</div>'; }
  /* only companies that have an open vacancy */
  function caCos() { return uniq(DB.vacancies.filter(function (v) { return openVac(v, {}) && v.status !== 'On hold'; }).map(function (v) { return v.company; })); }
  function caVacs(co) { return DB.vacancies.filter(function (v) { return openVac(v, {}) && v.status !== 'On hold' && (!co || v.company === co); }).map(function (v) { return [v.id, v.name + ' (' + (v.openings - filled(v)) + ' left)']; }); }
  /* first popup: only the choice. Continue opens the form for it, Back in the form returns here */
  ACTIONS.cpAdd = function () { var n = finals().length; CA = { m: n ? 'rec' : 'man', n: 0 }; caPick(n); };
  function caPick(n) {
    drawer('Add candidate', '', '<div class="ca-ts" role="radiogroup" aria-label="Add candidate from">' + [['rec', 'Offer Accepted in Recruitment', n ? 'Pick a candidate who accepted the offer. The details come in with them.' : 'No candidate is waiting right now.'], ['man', 'Add manually', 'Enter the details of a new person yourself.']].map(function (x) { return '<label class="ca-t' + (x[0] === 'rec' && !n ? ' off' : '') + '"><input type="radio" name="caMode" value="' + x[0] + '" data-chg="caMode"' + (x[0] === CA.m ? ' checked' : '') + (x[0] === 'rec' && !n ? ' disabled' : '') + '><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></label>'; }).join('') + '</div>', '<button class="hx-btn" data-act="close">Cancel</button><button class="hx-btn pri" data-act="caGo">Continue</button>');
  }
  CHANGES.caMode = function (t) { CA.m = t.value; };
  ACTIONS.caGo = function () {
    CA.n = 0; drawer(CA.m === 'rec' ? 'Add candidate from Recruitment' : 'Add candidate manually', '', '<div class="ca-b rec-st"></div>', '<button class="hx-btn" data-act="caBack">Back</button><button class="hx-btn pri" data-act="caNext">Add</button>'); caDraw();
  };
  function caDraw() {
    var l = finals(), G = '<div class="hx-grid2">', co = window.HXCO ? window.HXCO.v : '', cos = caCos(), h; if (cos.indexOf(co) < 0) co = '';
    if (CA.m === 'rec') h = l.length ? field('Candidate', sel('cand', l.map(function (c) { return [c.id, c.id + ' · ' + cname(c)]; }), '', 'Select', 'data-chg="cpCand"'), true) + '<div id="cp-new"></div>' : '<p class="rec-none">No candidate is waiting. Everyone in Offer Accepted is already on this board. Choose Add manually to add a new person.</p>';
    else h = '<ol class="sl-steps">' + CAS.map(function (n) { return '<li><i></i><span>' + n + '</span></li>'; }).join('') + '</ol>' + [
      field('Company', sel('company', cos, co, 'Select', 'data-chg="caCo"'), true) + field('Vacancy', sel('vacancy', caVacs(co), '', 'Select', 'data-chg="caVac"'), true) + (cos.length ? '' : '<p class="rec-none ca-nv">No company has an open vacancy. <button type="button" class="rec-new" data-act="caNewVac">Create vacancy</button></p>') + '<div id="ca-v" class="rec-st"></div>' + G + field('Case owner', sel('owner', users(), users()[0]), true) + field('Target joining date', inp('target', '', 'date'), true) + '</div>',
      G + field('First name', inp('first', ''), true) + field('Middle name', inp('middle', '')) + '</div>' + G + field('Last name', inp('last', '')) + field('Date of birth', inp('dob', '', 'date'), true) + '</div>' + G + field('Phone', inp('phone', '', 'tel'), true) + field('Nationality', window.HXCC.nat('')) + '</div>' + field('Email', inp('email', '', 'email'), true) + field('Education', ta('education', '')),
      G + field('CV', fileInp('cv', '')) + field('CV status', sel('cvStatus', ['Received', 'Pending'], 'Pending'), true) + '</div>' + field('Total experience', inp('exp', '', 'number')) + G + K.curField('salCur', 'USD') + K.payField('Approved salary', 'offSal', '', 'USD') + '</div>' + field('Remarks', ta('remarks', ''))
    ].map(function (x, i) { return '<div class="rec-st" data-st="' + i + '">' + x + '</div>'; }).join('');
    OV.querySelector('.ca-b').innerHTML = h; if (CA.m === 'man') CHANGES.caCo(OV.querySelector('[name="company"]')); caStep(0); enhance(OV);
  }
  function caStep(n) {
    var o = OV, man = CA.m === 'man'; CA.n = n;
    o.querySelectorAll('.rec-st[data-st]').forEach(function (d) { d.hidden = +d.dataset.st !== n; });
    o.querySelectorAll('.sl-steps li').forEach(function (l, i) { l.className = i < n ? 'done' : i === n ? 'on' : ''; if (i === n) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    var b = o.querySelector('[data-act="caNext"]'); b.textContent = man && n < 2 ? 'Next' : 'Add'; b.disabled = !man && !finals().length; o.querySelector('.hx-drawer-b').scrollTop = 0;
  }
  CHANGES.caCo = function (t) { var s = OV.querySelector('[name="vacancy"]'), l = caVacs(t.value), was = s.value, keep = l.some(function (x) { return x[0] === was; }) ? was : ''; s.innerHTML = opts(l, keep, 'Vacancy*'); clearErr(OV); enhance(OV); caInfo(); };
  CHANGES.caVac = function (t) { var v = vac(t.value), c = OV.querySelector('[name="company"]'), d = OV.querySelector('[name="target"]'), o = OV.querySelector('[name="owner"]'); clearErr(OV); if (v) { if (c.value !== v.company) { c.value = v.company; CHANGES.caCo(c); } if (v.targetJoin && !d.value) d.value = v.targetJoin; if (users().indexOf(v.owner) >= 0) o.value = v.owner; } enhance(OV); caInfo(); };
  ACTIONS.caNewVac = function () { window.HXREC.detour(OV, OV.querySelector('[name="company"]').value, function (f, v) { CA.m = 'man'; ACTIONS.caGo(); window.HXREC.refill(OV, f, ['company', 'vacancy']); var c = OV.querySelector('[name="company"]'), s; c.value = v ? v.company : f.company; CHANGES.caCo(c); s = OV.querySelector('[name="vacancy"]'); s.value = v ? v.id : f.vacancy; CHANGES.caVac(s); }); };
  function caInfo() { var v = vac(OV.querySelector('[name="vacancy"]').value); OV.querySelector('#ca-v').innerHTML = v ? kvs([['Site', v.site], ['Department', v.dept], ['Sub-Department', v.position], ['Openings left', (v.openings - filled(v)) + ' of ' + v.openings]]) : ''; }
  function caOk(n) {
    var f = formData(OV.querySelector('.hx-drawer-b')), ok = true; clearErr(OV);
    CAN[n].forEach(function (p) { if (!String(f[p[0]] || '').trim()) { setErr(OV, p[1], 'Required'); ok = false; } });
    if (n === 1 && f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) { setErr(OV, 'Email', 'Enter a valid email'); ok = false; } if (n === 1 && f.dob && f.dob >= iso(today())) { setErr(OV, 'Date of birth', 'Must be a past date'); ok = false; } return ok;
  }
  ACTIONS.caBack = function () { if (CA.n) caStep(CA.n - 1); else caPick(finals().length); };
  ACTIONS.caNext = function () {
    if (CA.m === 'rec') return ACTIONS.cpAddSave(); for (var i = 0; i <= CA.n; i++) if (!caOk(i)) { caStep(i); return; } if (CA.n < 2) return caStep(CA.n + 1);
    /* the Recruitment save also checks for the same person, then the candidate is selected and the case opens */
    var f = formData(OV.querySelector('.hx-drawer-b')), old = {}; DB.candidates.forEach(function (c) { old[c.id] = Object.assign({}, c); }); UI.candEditing = null;
    UI.candSaved = function (c) {
      var o = old[c.id] || {}, v = vac(c.vacancy); Object.keys(c).concat(['relExp', 'source', 'notice', 'curSal', 'expSal']).forEach(function (k) { if (c[k] == null || c[k] === '') c[k] = o[k] == null ? (k === 'vacancy' ? null : '') : o[k]; });
      c.history.push({ date: iso(today()), text: 'Added directly in Onboarding for ' + v.name }); doSelect(c, v); var cs = DB.cases.find(function (x) { return x.cand === c.id; }); if (cs) { cs.owner = f.owner; cs.target = f.target; } save(); render();
    };
    ACTIONS.candSave();
  };
  CHANGES.cpCand = function (t) {
    clearErr(OV); var c = cand(t.value), v = vac(c.vacancy), ok = openVac(v, c), o = (DB.offers || []).find(function (x) { return x.cand === c.id; }) || {}, sal = o.salary || c.offSal, own = (v && v.owner) || users()[0], us = users().indexOf(own) < 0 ? [own].concat(users()) : users();
    var vs = DB.vacancies.filter(function (x) { return openVac(x, c); }).map(function (x) { return [x.id, x.id + ' · ' + x.name]; });
    OV.querySelector('#cp-new').innerHTML = '<div class="hx-kv">' + [['Candidate ID', c.id], ['Phone', c.phone], ['Vacancy', v ? v.name : 'Not linked'], ['Company', v && v.company], ['Site', v && v.site], ['Department', v && v.dept], ['Sub-Department', v && v.position], ['Approved salary', sal ? money(sal, window.HXCUR.offer(c)) : '']].map(function (x) { return '<div><span>' + x[0] + '</span><b title="' + esc(blank(x[1])) + '">' + esc(blank(x[1])) + '</b></div>'; }).join('') + '</div>' +
      (ok ? '' : field(v ? 'Vacancy (the linked one is full or closed)' : 'Vacancy', sel('vacancy', vs, '', 'Select'), true)) + '<div class="hx-grid2">' + field('Case owner', sel('owner', us, own), true) + field('Target joining date', inp('target', v && v.targetJoin ? v.targetJoin : '', 'date'), true) + '</div>';
    enhance(OV);
  };
  ACTIONS.cpAddSave = function () {
    var f = formData(OV.querySelector('.hx-drawer-b')); clearErr(OV); if (!f.cand) { setErr(OV, 'Candidate', 'Choose a candidate'); return; }
    var c = cand(f.cand), ok = true, n = OV.querySelector('[name="vacancy"]'); if (n && !f.vacancy) { setErr(OV, vac(c.vacancy) ? 'Vacancy (the linked one is full or closed)' : 'Vacancy', 'Required'); ok = false; } if (!f.target) { setErr(OV, 'Target joining date', 'Required'); ok = false; } if (!ok) return;
    if (f.vacancy) c.vacancy = f.vacancy; doSelect(c, vac(c.vacancy)); var cs = DB.cases.find(function (x) { return x.cand === c.id; }); if (cs) { cs.owner = f.owner; cs.target = f.target; } closeOverlay(); save(); render();
  };
  ACTIONS.cpDone = function () { closeOverlay(); UI.cpEdit = null; render(); };
  ACTIONS.cpEdit = function (b) { cpEdit(b.dataset.v); };
  ACTIONS.cpTab = function (b) { if (isLow(b.dataset.v) && b.closest('.cpx-al')) CP.go = true; UI.caseTab = b.dataset.v; render(); };
  ACTIONS.cpPick = function (b) { caseView(b.dataset.id); };
  ACTIONS.cpGroup = function (b) { CP.at = curCase().id; CP.grp = b.dataset.v; render(); };
  ACTIONS.cpBoard = function () { closeOverlay(); history.replaceState(null, '', '#/onboarding'); render(); };
  INPUTS.cpq = function (t) { CP.q = t.value; var p = t.selectionStart; render(); var n = ROOT.querySelector('[data-inp="cpq"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } };
  ACTIONS.cardTab = function (b, e) { e.stopPropagation(); caseView(b.dataset.id, b.dataset.v); };
  ACTIONS.caseOpen = function (b) { if (DRAG) return; CP.up = 'details'; caseView(b.dataset.id, 'checklist'); };

  /* ---------- Set Properties: field types, the form as it will look, and the settings of the chosen field ---------- */
  var FT = [['text', 'Text', 'M4 6h10M9 6v13M14 11h7M17.500 11v8'], ['textarea', 'Text Area', 'M4 7h16M4 12h16M4 17h10'], ['phone', 'Phone Number', I.phone], ['number', 'Number', 'M9 4 7 20M17 4l-2 16M4 9h16M3 15h16'], ['dropdown', 'Dropdown', I.caret], ['checkbox', 'Checkbox', 'M5 5h14v14H5zM8.500 12l2.500 2.500 4.500-5'], ['radio', 'Radio', 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z'], ['date', 'Date Picker', I.cal], ['time', 'Time Picker', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'], ['file', 'File Upload', I.up]];
  var KIND = { select: 'dropdown', check: 'checkbox', 'datetime-local': 'date', multi: 'dropdown', tel: 'phone' }, SB = null;
  function kind(t) { return KIND[t] || t; }
  function kname(t) { return t === 'legs' ? 'Flights' : t === 'family' ? 'Travelers' : t === 'allow' ? 'Allowances' : t === 'assets' ? 'Asset list' : t === 'datetime-local' ? 'Date and time' : t === 'multi' ? 'Dropdown, more than one' : (FT.find(function (x) { return x[0] === kind(t); }) || [0, 'Field'])[1]; }
  function pv(f, i) {
    var t = kind(f.type), icn = t === 'dropdown' ? I.caret : t === 'date' ? I.cal : t === 'file' ? I.up : t === 'time' ? FT[8][2] : t === 'phone' ? I.phone : f.type === 'legs' ? I.plane : f.type === 'family' ? I.user : '';
    var lab = '<span data-lb>' + esc(f.label || 'Untitled') + '</span><span data-rq>' + (f.req ? '*' : '') + '</span>', bx = t === 'checkbox' || t === 'radio' ? '<i class="' + t + '"></i>' + lab : lab + (icn ? ic(icn, 18) : '');
    return '<div class="sb-f ' + widthOf(f) + '" draggable="true" data-i="' + i + '"><span class="sb-g" title="Drag to move">' + ic('M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01', 18) + '</span><button type="button" class="sb-b ' + t + (i === SB.sel ? ' on' : '') + '" data-act="sbSel" data-i="' + i + '">' + bx + '</button></div>';
  }
  function sbRight() {
    var f = SB.f[SB.sel]; if (!f) return '<p class="sb-n">Select a field to change its settings, or add one from the left.</p>';
    function rd(n, v, l, on) { return '<label class="hx-check"><input type="radio" name="' + n + '" value="' + v + '" data-chg="' + n + '"' + (on ? ' checked' : '') + '> ' + l + '</label>'; }
    return '<p class="sb-t">' + esc(kname(f.type)) + '</p>' + field('Write Label', '<input class="hx-input" name="sbLabel" data-inp="sbLabel" value="' + esc(f.label) + '">') + ((kind(f.type) === 'dropdown' || f.type === 'radio') && !f.builtin ? field('Options, one in each line', '<textarea class="hx-ta" name="sbOpts" data-inp="sbOpts">' + esc((f.opts || []).join('\n')) + '</textarea>') : '') +
      (f.type === 'legs' || f.type === 'family' || f.type === 'allow' || f.type === 'assets' ? '' : '<p class="sb-h">Field Width</p>' + rd('sbW', 'full', 'Full length', widthOf(f) === 'full') + rd('sbW', 'half', 'Half length', widthOf(f) === 'half')) + '<p class="sb-h">Mandatory Field</p>' + rd('sbR', 'yes', 'Yes', f.req) + rd('sbR', 'no', 'No', !f.req) + '<button type="button" class="hx-btn sb-del" data-act="sbDel">' + ic(I.trash) + ' Remove field</button>';
  }
  function sbSame() { return JSON.stringify(SB.f) === SB.was; }
  function sbDraw(keepRight) {
    MD.querySelector('.sb-l').innerHTML = (S[SB.s].docs ? '<div class="sb-f full"><span class="sb-g"></span><div class="sb-b lock"><span>All required documents: file, number, dates, status</span>' + ic(I.doc, 18) + '</div></div>' : '') + SB.f.map(pv).join('');
    if (!keepRight) { MD.querySelector('.sb-r').innerHTML = sbRight(); enhance(MD); } MD.querySelector('[data-act="mok"]').disabled = sbSame();
  }
  ACTIONS.colMenu = function (b, e) { e.stopPropagation(); var s = b.dataset.col; cfgSync(); menu(b, [{ label: 'Set Properties', fn: function () { sbOpen(s); } }]); };
  function sbOpen(s) {
    SB = { s: s, f: JSON.parse(JSON.stringify(DB.stageProps[s] || [])), sel: 0 }; SB.was = JSON.stringify(SB.f);
    modal('Set Properties', '<div class="sb"><div class="sb-p"><p>Field Setting</p>' + FT.map(function (t) { return '<button type="button" data-act="sbAdd" data-v="' + t[0] + '">' + ic(t[2]) + '<span>' + t[1] + '</span>' + ic(I.plus) + '</button>'; }).join('') + '</div><div class="sb-m"><div class="sb-mh"><p>' + esc(s) + '</p></div><div class="sb-mb"><div class="sb-l"></div><div class="sb-r"></div></div></div></div>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok" disabled>Update</button>');
    MD.querySelector('.hx-modal').classList.add('sbm'); sbDraw(); var from = null, L = MD.querySelector('.sb-l');
    L.addEventListener('dragstart', function (e) { var r = e.target.closest('[data-i]'); if (!r) return; from = +r.dataset.i; e.dataTransfer.effectAllowed = 'move'; r.classList.add('drag'); });
    L.addEventListener('dragover', function (e) { var r = e.target.closest('.sb-f[data-i]'); if (from == null) return; e.preventDefault(); [].forEach.call(L.children, function (x) { x.classList.toggle('over', x === r); }); });
    L.addEventListener('drop', function (e) { e.preventDefault(); var r = e.target.closest('.sb-f[data-i]'); if (from == null) return; var x = SB.f.splice(from, 1)[0], to = r ? +r.dataset.i : SB.f.length; SB.f.splice(to, 0, x); SB.sel = SB.f.indexOf(x); from = null; sbDraw(); });
    L.addEventListener('dragend', function () { from = null; sbDraw(true); });
    UI.mok = function () { if (SB.f.some(function (f) { return !String(f.label || '').trim(); })) { toast('Every field needs a label', true); return false; } var seen = {}; if (SB.f.some(function (f) { var k = norm(f.label), d = seen[k]; seen[k] = 1; return d; })) { toast('Two fields have the same label', true); return false; } DB.stageProps[s] = SB.f; audit('Set properties: ' + s); save(); render(); toast('Properties updated for ' + s); };
  }
  ACTIONS.sbAdd = function (b) { var t = b.dataset.v, n = (FT.find(function (x) { return x[0] === t; }) || [0, 'Field'])[1], l = n, c = 2; while (SB.f.some(function (f) { return f.label === l; })) l = n + ' ' + c++; SB.f.push({ k: 'cf' + Date.now().toString(36), label: l, type: t, req: false, opts: t === 'dropdown' || t === 'radio' ? ['Option 1', 'Option 2'] : undefined }); SB.sel = SB.f.length - 1; sbDraw(); var L = MD.querySelector('.sb-l'); L.scrollTop = L.scrollHeight; var i = MD.querySelector('[name="sbLabel"]'); if (i) i.select(); };
  ACTIONS.sbSel = function (b) { SB.sel = +b.dataset.i; sbDraw(); };
  ACTIONS.sbDel = function () { SB.f.splice(SB.sel, 1); SB.sel = Math.min(SB.sel, SB.f.length - 1); sbDraw(); };
  INPUTS.sbLabel = function (t) { SB.f[SB.sel].label = t.value; sbDraw(true); };
  INPUTS.sbOpts = function (t) { SB.f[SB.sel].opts = t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); sbDraw(true); };
  CHANGES.sbW = function (t) { SB.f[SB.sel].w = t.value; sbDraw(true); }; CHANGES.sbR = function (t) { SB.f[SB.sel].req = t.value === 'yes'; sbDraw(true); };

  /* bottom of a board card: who owns the case and how much of the checklist and documents is done */
  function foot(cs) {
    var l = itemList(cs).filter(function (x) { return !x.na; }), p = prog(cs), n = l.filter(function (x) { return x.ok; }).length, o = String(cs.owner || '').replace(/\s*\(.*$/, '') || 'No owner', all = l.length && n === l.length;
    var R = 9, C = 2 * Math.PI * R, left = l.length - n, ring = '<svg class="kf-r" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-width="3.500" aria-hidden="true"><circle cx="12" cy="12" r="9" class="t"/>' + (n ? '<circle cx="12" cy="12" r="9" class="p" stroke-linecap="round" transform="rotate(-90 12 12)" stroke-dasharray="' + (C * n / l.length).toFixed(2) + ' ' + C.toFixed(2) + '"/>' : '') + (all ? '<path d="m8.500 12.200 2.400 2.400 4.600-4.900" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '</svg>';
    return '<div class="hx-kfoot kf"><span class="kf-o" title="Case owner: ' + esc(cs.owner || '-') + '"><span class="hx-kav sm">' + initials(o) + '</span><span><small>Stages ' + p.done + ' of ' + p.all + '</small>' + esc(o) + '</span></span><span class="kf-n' + (all ? ' ok' : '') + '" title="Checklist and documents: ' + n + ' of ' + l.length + ' verified">' + ring + (all ? 'All done' : left + ' pending') + '</span></div>';
  }
  /* hx-onb.js adds the travel, reminder, expense and report parts through this */
  window.HXONB = { stageForm: function (a, b, c) { return stageForm(a, b, c); }, foot: function (a) { return foot(a); }, S: S, PROOF: PROOF, CP: CP, finals: finals,
    h: { f: f, own: own, P: P, log: log, ic: ic, I: I, chip: chip, blank: blank, dt: dt, tiles: tiles, table: table, sech: sech, tg: tg, editBtn: editBtn, last: last, shift: shift, users: users, readForm: readForm, itemList: itemList, itemOf: itemOf, sstat: sstat, country: function (x) { return country(x); }, put: function (x) { return { k: x.k, label: x.label, type: x.type, req: false, builtin: true }; } },
    swap: { body: function (g) { body = g(body); }, alerts: function (g) { alerts = g(alerts); }, items: function (g) { items = g(items); }, itemForm: function (g) { itemForm = g(itemForm); }, setItem: function (g) { setItem = g(setItem); }, stageForm: function (g) { stageForm = g(stageForm); }, foot: function (g) { foot = g(foot); }, country: function (g) { country = g(country); }, legRow: function (g) { legRow = g(legRow); }, caDraw: function (g) { caDraw = g(caDraw); }, render: function (g) { renderOnboarding = g(renderOnboarding); K.set('renderOnboarding', renderOnboarding); } } };
  cfgSync(); sync(); K.set('renderOnboarding', renderOnboarding); K.set('caseView', caseView);
    })();
  }
})();
