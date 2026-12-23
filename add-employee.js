/* Employees route: "Add Employee" in steps, built from the app's own form components.
   The app passes its components in (L) and opens the returned component through its overlay manager.
   Source is manual entry or a candidate in the Joined stage of the Onboarding board. */
(function () {
  'use strict';
  var DATA = 'hx-data-v1', LINKS = 'hx-emp-links', SEQ = 'hx-emp-seq', MENU_Z = 1100;
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function norm(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
  function phone(s) { return String(s || '').replace(/[^\d+]/g, '').slice(0, 15); }
  function clean(o) { var r = {}; Object.keys(o).forEach(function (k) { if (o[k]) r[k] = o[k]; }); return r; }
  function why(e) { return (e && e.message) || 'Please try again'; }
  function joined() {
    var db = read(DATA, {}), links = read(LINKS, {});
    return (db.cases || []).filter(function (c) { return c.stage === 'Joined' && !c.exception && !links[c.cand]; }).map(function (cs) {
      var c = (db.candidates || []).find(function (x) { return x.id === cs.cand; });
      return c && { id: c.id, cs: cs, c: c, v: (db.vacancies || []).find(function (x) { return x.id === c.vacancy; }) || {} };
    }).filter(Boolean);
  }
  function intl(n, key) {
    var p = phone(n); if (!p) return {}; var r = {}, m = [['+231', 'Liberia'], ['+971', 'UAE'], ['+973', 'Bahrain'], ['+91', 'India'], ['+1', 'Canada']].find(function (x) { return p.indexOf(x[0]) === 0; });
    r[key.num] = m ? p.slice(m[0].length) : p; if (m) { r[key.ext] = m[0]; r[key.ext + 'CountryName'] = m[1]; } return r;
  }
  var EMPTY = { newEmployeeId: '', oldEmployeeId: '', photo: null, firstName: '', middleName: '', lastName: '', dateOfBirth: null, email: '', contact: '', companyId: '',
    workerCategoryId: '', branchId: '', departmentId: '', positionId: '', dateOfJoining: null, employmentDate: null,
    gender: '', nationality: '', countryOfOrigin: '', religion: '', maritalStatus: '', previousEmployer: '', qualification: '', resume: null, employmentForm: null, medicalCertificate: null, residentialAddress: '',
    docs: [], spouseName: '', spouseMobile: '', fatherName: '', motherName: '', emName: '', emRelation: '', emNumber: '' };
  var STEPS = ['Personal Details', 'Job Details', 'Documents and Contact'], SHORT = ['Personal', 'Job', 'Documents'], LAST = STEPS.length - 1;
  var DOCS = [['national_identification', 'National Identification No'], ['voter_registration_id', 'Voter Registration ID'], ['nasscorp_id', 'NASSCORP ID'], ['passport', 'Passport No']];
  function opt(v, l) { return { _id: v, value: v, label: l || v }; }
  var RELATIONS = ['Mother', 'Father', 'Spouse', 'Brother', 'Sister', 'Son', 'Daughter', 'Other'].map(function (x) { return opt(x); });
  var REQUIRED = [['companyId', 'firstName', 'middleName', 'lastName', 'dateOfBirth', 'contact'], ['newEmployeeId', 'workerCategoryId', 'branchId', 'departmentId', 'positionId', 'dateOfJoining', 'employmentDate'], []];

  function check(step, f, src, cand) {
    var e = {}, now = new Date(), today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    REQUIRED[step].forEach(function (k) { if (!String(f[k] || '').trim()) e[k] = 'Required'; });
    if (step === 0) {
      if (!src) e.source = 'Required';
      if (src === 'joined' && !cand) e.candidate = 'Choose a joined candidate';
      ['contact'].forEach(function (k) { if (f[k] && !/^\+?\d{7,15}$/.test(phone(f[k]))) e[k] = 'Enter a valid number'; });
      if (f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = 'Enter a valid email';
      if (f.dateOfBirth && f.dateOfBirth >= today) e.dateOfBirth = 'Must be a past date';
    }
    if (step === 2) f.docs.forEach(function (d) { if (!d.number.trim()) e['n_' + d.key] = 'Required'; });
    if (step === 2) ['emNumber'].forEach(function (k) { if (f[k] && !/^\+?\d{7,15}$/.test(phone(f[k]))) e[k] = 'Enter a valid number'; });
    return e;
  }

  window.HRMSAddEmployeeForm = function (L) {
    var R = L.React, jsx = L.jsx, get = L.get, post = L.post;
    function h(type, props) { var kids = Array.prototype.slice.call(arguments, 2); return R.createElement.apply(R, [type, props].concat(kids)); }
    async function pages(path, key) {
      var out = [], c = '';
      for (var i = 0; i < 20; i++) { var r = await get(path + (path.indexOf('?') < 0 ? '?' : '&') + 'limit=25' + (c ? '&cursor=' + encodeURIComponent(c) : '')); ((r && r[key]) || []).forEach(function (x) { if (x && x.id && x.name) out.push(opt(x.id, x.name)); }); c = r && r.hasMore && r.nextCursor; if (!c) break; }
      return out;
    }
    function useList(path, key, on) {
      var s = R.useState({ path: '', list: [], loading: false, error: '' }), st = s[0], set = s[1];
      R.useEffect(function () {
        if (!on) return; var live = true; set({ path: path, list: [], loading: true, error: '' });
        pages(path, key).then(function (l) { if (live) set({ path: path, list: l, loading: false, error: '' }); }, function (e) { if (live) set({ path: path, list: [], loading: false, error: 'Could not load the list. ' + why(e) }); });
        return function () { live = false; };
      }, [path, on]);
      return on && st.path === path ? st : { path: path, list: [], loading: !!on, error: '' };
    }

    return function AddEmployee(p) {
      var open = p.open, fs = R.useState(EMPTY), f = fs[0], setF = fs[1], ss = R.useState(''), src = ss[0], setSrc = ss[1], cs = R.useState(''), candId = cs[0], setCand = cs[1];
      var es = R.useState({}), err = es[0], setErr = es[1], ps = R.useState(0), step = ps[0], setStep = ps[1], bs = R.useState(false), busy = bs[0], setBusy = bs[1];
      var ds = R.useState(null), dup = ds[0], setDup = ds[1], ks = R.useState(false), skip = ks[0], setSkip = ks[1], ws = R.useState(null), want = ws[0], setWant = ws[1];
      var list = R.useMemo(joined, [open, src]), cand = list.find(function (x) { return x.id === candId; }) || null, box = R.useRef(null);
      var enc = encodeURIComponent;
      var AL = window.HXALL || {}, cl = R.useState([]), cos = cl[0], setCos = cl[1], cw = R.useState(true), coLoad = cw[0], setCoLoad = cw[1];
      R.useEffect(function () { if (!open || !AL.load) return; var live = true, t = 0; (function ask(n) { AL.load().then(function (l) { if (!live) return; if (!(l || []).length && n < 5) { t = setTimeout(function () { ask(n + 1); }, 1200); return; } setCoLoad(false); setCos((l || []).map(function (c) { return opt(c.id, c.name); })); var cur = AL.empCo && AL.empCo(); if (cur) setF(function (x) { return x.companyId ? x : Object.assign({}, x, { companyId: cur }); }); }, function (e) { if (!live) return; if (n < 5) t = setTimeout(function () { ask(n + 1); }, 1200); else { setCoLoad(false); L.toast.error(why(e)); } }); })(0); return function () { live = false; clearTimeout(t); }; }, [open]);
      var co = f.companyId, hx = '?hxco=' + enc(co), on = open && !!co;
      var cats = useList('org/worker-categories' + hx, 'workerCategories', on), branches = useList('org/branches' + hx, 'branches', on);
      var depts = useList('org/departments' + hx + '&branchId=' + enc(f.branchId), 'departments', on && !!f.branchId), poss = useList('org/positions' + hx + '&branchId=' + enc(f.branchId) + '&departmentId=' + enc(f.departmentId), 'positions', on && !!f.departmentId);
      function setCompany(v) { if (v && v !== f.companyId) put({ companyId: v, workerCategoryId: '', branchId: '', departmentId: '', positionId: '' }); }
      function put(o) { setF(function (x) { return Object.assign({}, x, o); }); setErr(function (x) { var y = Object.assign({}, x); Object.keys(o).forEach(function (k) { delete y[k]; }); return y; }); }

      /* defaults, and the names coming from Onboarding matched to the company lists */
      R.useEffect(function () {
        var o = {}; function hit(l, name) { var x = name && l.list.find(function (i) { return norm(i.label) === norm(name); }); return x && x.value; }
        function has(l, id) { return l.list.some(function (i) { return i.value === id; }); }
        if (!f.workerCategoryId && cats.list.length) o.workerCategoryId = has(cats, p.workerCategoryId) ? p.workerCategoryId : hit(cats, 'Contractual') || cats.list[0].value;
        if (!f.branchId && branches.list.length) { var b = hit(branches, want && want.branch) || (has(branches, p.branchId) && p.branchId) || (branches.list.length === 1 && branches.list[0].value); if (b) o.branchId = b; }
        if (want && !f.departmentId) { var d = hit(depts, want.dept); if (d) o.departmentId = d; }
        if (want && !f.positionId) { var s = hit(poss, want.pos); if (s) o.positionId = s; }
        if (Object.keys(o).length) put(o);
      }, [cats, branches, depts, poss, want, f.branchId, f.departmentId]);
      R.useEffect(function () { if (box.current) box.current.scrollTop = 0; }, [step]);

      function chooseSource(v) {
        if (!v || v === src) return; var keep = !candId; setSrc(v); setCand(''); setDup(null); setSkip(false); setErr({}); setWant(null);
        var base = keep ? f : Object.assign({}, EMPTY, { companyId: f.companyId });
        setF(Object.assign({}, base, { newEmployeeId: v === 'manual' ? 'EMP-' + (Math.max(1000, +read(SEQ, 1000)) + 1) : '' }));
      }
      function chooseCand(id) {
        var x = list.find(function (i) { return i.id === id; }); if (!x) return;
        var a = x.cs.arrival || {}, k = x.cs.contract || {}, em = a.emergency || {}, pass = (x.cs.docs || []).find(function (d) { return d.type === 'Passport' && d.no; });
        setSrc('joined'); setCand(id); setDup(null); setErr({}); setWant({ branch: a.site || x.v.site, dept: x.v.dept, pos: x.v.position });
        var cn = a.company || x.v.company || x.c.company, cm = cn && cos.find(function (c) { return norm(c.label) === norm(cn); });
        setF(Object.assign({}, EMPTY, { companyId: cm ? cm.value : f.companyId, newEmployeeId: x.c.empId || '', firstName: x.c.first || '', middleName: x.c.middle || '', lastName: x.c.last || '', dateOfBirth: x.c.dob || null, email: x.c.email || '', contact: phone(x.c.phone), qualification: x.c.education || '',
          dateOfJoining: a.joinDate || null, employmentDate: k.start || a.joinDate || null, emName: em.name || '', emNumber: phone(em.phone), emRelation: (RELATIONS.find(function (r) { return norm(r.value) === norm(em.rel) || (norm(em.rel).match(/^(wife|husband)$/) && r.value === 'Spouse'); }) || { value: em.rel ? 'Other' : '' }).value,
          docs: pass ? [{ key: 'passport', number: pass.no, expiryDate: pass.expiry || null, file: null }] : [] }));
      }
      function next(force) {
        if (busy) return; var e = check(step, f, src, cand); setErr(e); if (Object.keys(e).length) return;
        if (step === 0 && src === 'manual' && !skip && force !== true) { var m = list.find(function (x) { return norm(x.c.first) === norm(f.firstName) && x.c.dob === f.dateOfBirth; }); if (m) { setDup(m); return; } }
        setDup(null); if (step < LAST) setStep(step + 1); else save();
      }
      async function save() {
        for (var s = 0; s <= LAST; s++) { var e = check(s, f, src, cand); if (Object.keys(e).length) { setStep(s); setErr(e); return; } }
        setBusy(true); if (AL.load) AL.force = co;
        try {
          var found = null;
          try {
            var r = await get('employees' + hx + '&limit=25&branchId=' + enc(f.branchId) + '&workerCategoryId=' + enc(f.workerCategoryId) + '&search=' + enc(f.firstName.trim()));
            found = ((r && (r.employees || r.items)) || []).find(function (x) { return norm(x.firstName || String(x.name || '').split(' ')[0]) === norm(f.firstName) && String(x.dateOfBirth || '').slice(0, 10) === f.dateOfBirth; });
          } catch (x) { /* the server still checks on save */ }
          if (found) { setStep(0); setErr({ firstName: 'Employee already exists' }); return; }
          var photo = f.photo ? (await L.upload({ file: f.photo, purpose: 'employee-photo' })).storageUploadId : '';
          var res = await post('employees' + hx, Object.assign({ firstName: f.firstName.trim(), middleName: f.middleName.trim(), dateOfBirth: f.dateOfBirth, branchId: f.branchId, departmentId: f.departmentId, positionId: f.positionId, workerCategoryId: f.workerCategoryId, newEmployeeId: f.newEmployeeId.trim(), phone: phone(f.contact), employmentDate: f.employmentDate, dateOfJoining: f.dateOfJoining },
            clean({ lastName: f.lastName.trim(), email: f.email.trim(), oldEmployeeId: f.oldEmployeeId.trim(), photo: photo })));
          var id = res && res.personId; if (!id) throw new Error('The employee could not be created');
          if (cand) { var l = read(LINKS, {}); l[cand.id] = id; write(LINKS, l); }
          var m = /^EMP-(\d+)$/.exec(f.newEmployeeId.trim()); if (src === 'manual' && m && +m[1] > 1000) write(SEQ, Math.max(+m[1], +read(SEQ, 1000)));
          var fail = [];
          async function part(name, fn) { try { await fn(); } catch (x) { fail.push(name + ' (' + why(x) + ')'); } }
          async function up(file, purpose) { return file ? (await L.upload({ file: file, purpose: purpose, entityId: id })).storageUploadId : ''; }
          await part('Personal Details', async function () {
            var b = clean({ gender: f.gender ? norm(f.gender).replace(/ /g, '_') : '', nationality: f.nationality.trim(), countryOfOrigin: f.countryOfOrigin.trim(), religion: f.religion.trim(), maritalStatus: norm(f.maritalStatus), previousEmployer: f.previousEmployer.trim(), qualification: f.qualification.trim(), residentialAddress: f.residentialAddress.trim(), resume: await up(f.resume, 'employee-resume'), employmentForm: await up(f.employmentForm, 'employee-employment-form'), medicalCertificate: await up(f.medicalCertificate, 'employee-medical-certificate') });
            if (Object.keys(b).length) await post('employees/personal-details' + hx, Object.assign({ personId: id }, b));
          });
          await part('Identity Documents', async function () {
            if (!f.docs.length) return; var d = []; for (var i = 0; i < f.docs.length; i++) d.push(clean({ key: f.docs[i].key, number: f.docs[i].number.trim(), expiryDate: f.docs[i].expiryDate, upload: await up(f.docs[i].file, 'identity-document') }));
            await post('employees/identity-documents' + hx, { personId: id, documents: d });
          });
          await part('Family Details', async function () {
            var b = Object.assign(clean({ spouseName: f.spouseName.trim(), fatherName: f.fatherName.trim(), motherName: f.motherName.trim(), emergencyContactPersonName: f.emName.trim(), emergencyContactPersonRelation: norm(f.emRelation) }), intl(f.spouseMobile, { num: 'spouseMobile', ext: 'spouseMobileExtension' }), intl(f.emNumber, { num: 'emergencyContactPersonNumber', ext: 'emergencyContactNumberExtension' }));
            if (Object.keys(b).length) await post('employees/family-details' + hx, Object.assign({ personId: id }, b));
          });
          L.toast.success('Employee added'); if (fail.length) L.toast.error('Not saved: ' + fail.join(', ') + '. Add it from the employee profile.');
          if (p.onCreated) p.onCreated(); p.onClose();
        } catch (x) { L.toast.error(why(x)); } finally { if (AL.load) AL.force = ''; setBusy(false); }
      }

      var gs = R.useState(false), gone = gs[0], setGone = gs[1], ks2 = R.useState('manual'), kind = ks2[0], setKind = ks2[1];
      var dirty = !!(candId || f.firstName || f.middleName || f.lastName || f.contact || f.email || f.dateOfBirth), lo = L.useForm({ open: open, isDirty: dirty, onClose: p.onClose, overlayId: p.overlayId, onSubmit: next, busy: busy });
      function msg(k) { return err[k] ? { isError: true, errorMessage: err[k], clearErrorOnChange: false } : {}; }
      function text(k, label, more) { return h(L.Input, Object.assign({ label: label, value: f[k], onChange: function (e) { var o = {}; o[k] = e.target.value; put(o); }, containerWidth: 'full', size: 'md', isDisabled: busy }, msg(k), more)); }
      function select(k, label, options, more) { return h(L.Select, Object.assign({ label: label, options: options, value: f[k] || '', size: 'md', containerWidth: 'full', menuZIndex: MENU_Z, isDisabled: busy, onChange: function (v) { if (v) { var o = {}; o[k] = v; put(o); } } }, msg(k), more)); }
      function date(k, label, value, set) { return h('div', { className: 'min-w-0' }, h(L.DateField, { label: label, value: value === undefined ? f[k] : value, onChange: set || function (v) { var o = {}; o[k] = v || null; put(o); }, fullWidth: true, size: 'md', returnFormat: 'YYYY-MM-DD', disabled: busy }), err[k] ? note(err[k]) : null); }
      function file(k, label, value, set, accept) { return h(L.File, { label: label, fileName: value ? value.name : null, value: value, isDisabled: busy, onChange: set, containerWidth: 'full', size: 'md', accept: accept || '.pdf,image/*' }); }
      function fileOf(k, label, accept) { return file(k, label, f[k], function (x) { var o = {}; o[k] = x || null; put(o); }, accept); }
      function note(t) { return h('p', { role: 'alert', className: '!m-0 px-3 text-label-xs text-color-red-700' }, t); }
      function two(a, b) { return h('div', { className: 'grid grid-cols-2 gap-3' }, a, b); }
      function btn(label, variant, onClick, more) { return h(L.Button, Object.assign({ type: 'button', variant: variant, size: 'md', label: label, onClick: onClick }, more)); }
      function lists(l) { return l.error ? note(l.error) : null; }

      /* Next stays off until every required field of this step is filled */
      var ready = !!src && !(step === 0 && src === 'joined' && !cand) && REQUIRED[step].every(function (k) { return String(f[k] || '').trim(); }) && (step !== 2 || f.docs.every(function (d) { return d.number.trim(); }));
      var body;
      if (step === 0) body = [
        src === 'joined' ? h(L.Select, Object.assign({ key: 'c', label: 'Joined Candidate*', options: list.map(function (x) { return opt(x.id, x.c.first + ' ' + x.c.last + (x.v.position ? ' - ' + x.v.position : '')); }), value: candId, size: 'md', containerWidth: 'full', menuZIndex: MENU_Z, isDisabled: busy, onChange: chooseCand }, msg('candidate'))) : null,
        src === 'joined' && !list.length ? h('p', { key: 'n', className: '!m-0 px-3 text-label-xs text-color-gray-500' }, 'No candidate is in the Joined stage yet.') : null,
        src === 'manual' || cand ? h(R.Fragment, { key: 'f' },
          select('companyId', 'Company*', cos, { isLoading: coLoad, itemLoading: coLoad, onChange: setCompany }),
          two(text('firstName', 'First Name*'), text('middleName', 'Middle Name*')),
          two(text('lastName', 'Last Name*'), date('dateOfBirth', 'Date Of Birth*')),
          two(text('contact', 'Contact Number*', { type: 'phone', maxLength: 15 }), text('email', 'Email Address', { type: 'email', maxLength: 254 })),
          two(select('gender', 'Gender', ['Male', 'Female', 'Prefer not to say'].map(function (x) { return opt(x); })), text('nationality', 'Nationality')),
          fileOf('photo', 'Employee Photo', 'image/*')) : null,
        dup ? h('div', { key: 'd', className: 'flex w-full flex-col gap-3 rounded-[20px] bg-color-primary-50 p-3' },
          h('p', { className: '!m-0 text-label-sm font-medium text-color-primary-900' }, dup.c.first + ' ' + dup.c.last + ' is in Joined Candidates with the same first name and date of birth.'),
          h('div', { className: 'flex w-full items-center justify-center gap-3' }, btn('Different Person', 'secondary', function () { setSkip(true); next(true); }), btn('Use Those Details', 'primary', function () { chooseCand(dup.id); }))) : null
      ];
      if (step === 1) body = [
        h(R.Fragment, { key: 1 },
          two(text('newEmployeeId', 'Employee ID*'), text('oldEmployeeId', 'Old Employee ID')),
          branches.list.length > 1 ? select('branchId', 'Branch*', branches.list, { onChange: function (v) { if (v && v !== f.branchId) put({ branchId: v, departmentId: '', positionId: '' }); } }) : null,
          two(select('departmentId', 'Department*', depts.list, { isLoading: depts.loading, itemLoading: depts.loading, isDisabled: busy || !f.branchId, onChange: function (v) { if (v && v !== f.departmentId) put({ departmentId: v, positionId: '' }); } }), select('positionId', 'Position*', poss.list, { isLoading: poss.loading, itemLoading: poss.loading, isDisabled: busy || !f.departmentId })),
          two(date('dateOfJoining', 'Date Of Joining*'), date('employmentDate', 'Employment Date*')),
          lists(cats), lists(branches), lists(depts), lists(poss),
          cand && want && ((want.dept && !f.departmentId && !depts.loading) || (want.pos && !f.positionId && f.departmentId && !poss.loading)) ? h('p', { className: '!m-0 px-3 text-label-xs text-color-gray-500' }, 'From Onboarding: ' + [want.dept, want.pos].filter(Boolean).join(', ') + '. Choose the matching department and position.') : null,
          two(text('qualification', 'Qualification'), text('previousEmployer', 'Previous Employer')),
          fileOf('resume', 'Resume'))
      ];
      if (step === 2) {
        var setDoc = function (key, o) { setF(function (x) { return Object.assign({}, x, { docs: x.docs.map(function (d) { return d.key === key ? Object.assign({}, d, o) : d; }) }); }); if ('number' in o) setErr(function (x) { var y = Object.assign({}, x); delete y['n_' + key]; return y; }); };
        body = [h(L.MultiSelect, { key: 'm', label: 'Identity Documents', options: DOCS.map(function (d) { return opt(d[0], d[1]); }), value: f.docs.map(function (d) { return d.key; }), size: 'md', containerWidth: 'full', maxVisibleChips: 2, chipStroke: false, menuZIndex: MENU_Z, isDisabled: busy, onChange: function (v) { put({ docs: DOCS.filter(function (d) { return v.indexOf(d[0]) >= 0; }).map(function (d) { return f.docs.find(function (x) { return x.key === d[0]; }) || { key: d[0], number: '', expiryDate: null, file: null }; }) }); } })]
          .concat(f.docs.map(function (d) {
            return h('div', { key: d.key, className: 'flex w-full flex-col gap-3' }, h('p', { className: '!m-0 text-label-sm font-semibold text-color-gray-900' }, DOCS.find(function (x) { return x[0] === d.key; })[1]),
              two(h(L.Input, Object.assign({ label: 'No*', value: d.number, onChange: function (e) { setDoc(d.key, { number: e.target.value }); }, containerWidth: 'full', size: 'md', isDisabled: busy }, msg('n_' + d.key))), date('', 'Expiry Date', d.expiryDate, function (v) { setDoc(d.key, { expiryDate: v || null }); })),
              file('', 'Upload', d.file, function (x) { setDoc(d.key, { file: x || null }); }));
          }), [h(R.Fragment, { key: 'e' },
            h(L.TextArea, { label: 'Residential Address', value: f.residentialAddress, onChange: function (e) { put({ residentialAddress: e.target.value }); }, containerWidth: 'full', size: 'md', rows: 3 }),
            h('p', { className: '!m-0 text-label-sm font-semibold text-color-gray-900' }, 'Emergency Contact'),
            text('emName', 'Name'),
            two(select('emRelation', 'Relation', RELATIONS), text('emNumber', 'Contact Number', { type: 'phone', maxLength: 15 })))]);
      }

      /* first the question, the same way as New expense: who is being added */
      if (!gone) return h(L.Dialog, Object.assign({}, L.layer(p), { open: lo.formOpen, title: 'Add Employee', width: '480px', backdrop: 'dim', onClose: lo.requestClose, submitOnEnter: false,
        footer: h('div', { className: 'flex w-full items-center justify-center gap-3' }, btn('Cancel', 'secondary', lo.requestClose), btn('Continue', 'primary', function () { chooseSource(kind); setGone(true); })) }),
        h('div', { className: 'em-ts', role: 'radiogroup', 'aria-label': 'Add employee from' }, [['manual', 'New person', 'Enter the details yourself.'], ['joined', 'Joined candidate', list.length ? 'Bring in the details of a candidate who has finished onboarding.' : 'No candidate is in the Joined stage yet.']].map(function (x) {
          var off = x[0] === 'joined' && !list.length;
          return h('label', { key: x[0], className: 'em-t' + (kind === x[0] ? ' on' : '') + (off ? ' off' : '') }, h('input', { type: 'radio', name: 'em-kind', value: x[0], checked: kind === x[0], disabled: off, onChange: function () { setKind(x[0]); } }), h('span', null, h('b', null, x[1]), h('small', null, x[2])));
        })));

      return h(L.Dialog, Object.assign({}, L.layer(p), { open: lo.formOpen, title: 'Add Employee', width: '480px', backdrop: 'dim', loading: busy, onClose: lo.requestClose, submitOnEnter: false,
        footer: h('div', { className: 'flex w-full items-center justify-center gap-3' },
          step ? btn('Back', 'secondary', function () { setErr({}); setStep(step - 1); }, { disabled: busy }) : btn('Back', 'secondary', function () { setErr({}); setGone(false); }, { disabled: busy }),
          btn(step < LAST ? 'Next' : 'Add', 'primary', function () { next(); }, { disabled: busy || !ready, loading: busy })) }),
        h('ol', { className: 'sl-steps', 'aria-label': 'Steps' }, SHORT.map(function (s, i) { return h('li', { key: s, className: i < step ? 'done' : i === step ? 'on' : '', 'aria-current': i === step ? 'step' : undefined }, h('i', { 'aria-hidden': true }), h('span', null, s)); })),
        h('div', { ref: box, className: 'sl-step-b -mx-6 flex w-[calc(100%+3rem)] flex-col gap-3 overflow-y-auto overscroll-contain px-6' },
          h('p', { className: 'sl-step-t' }, STEPS[step]),
          body));
    };
  };
})();
