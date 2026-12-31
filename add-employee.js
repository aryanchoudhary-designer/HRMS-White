/* Employees route: "Add Employee" as one short form with only the details an employee record needs; the rest is added from the
   employee's View details page. Built from the app's own form components.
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
  var EMPTY = { newEmployeeId: '', oldEmployeeId: '', photo: null, firstName: '', middleName: '', lastName: '', dateOfBirth: null, email: '', contact: '', localNo: '', companyId: '',
    workerCategoryId: '', branchId: '', departmentId: '', subId: '', positionId: '', dateOfJoining: null, employmentDate: null,
    gender: '', nationality: '', countryOfOrigin: '', religion: '', maritalStatus: '', previousEmployer: '', qualification: '', resume: null, employmentForm: null, medicalCertificate: null, residentialAddress: '',
    docs: [], spouseName: '', spouseMobile: '', fatherName: '', motherName: '', emName: '', emRelation: '', emNumber: '' };
  function opt(v, l) { return { _id: v, value: v, label: l || v }; }
  var RELATIONS = ['Mother', 'Father', 'Spouse', 'Brother', 'Sister', 'Son', 'Daughter', 'Other'].map(function (x) { return opt(x); });
  var NATIONS = ['Liberian', 'Ghanaian', 'Sierra Leonean', 'Guinean', 'Indian', 'Nigerian', 'Ivorian', 'Lebanese', 'Pakistani', 'Bangladeshi', 'Nepali', 'Sri Lankan', 'Filipino', 'Chinese', 'Egyptian', 'Kenyan', 'South African', 'Turkish', 'British', 'American', 'Other'].map(function (x) { return opt(x); }); window.HXNATIONS = NATIONS.map(function (x) { return x.label || x; });
  var REQUIRED = ['companyId', 'firstName', 'dateOfBirth', 'contact', 'newEmployeeId', 'workerCategoryId', 'branchId', 'departmentId', 'positionId', 'dateOfJoining'];

  function check(f, src, cand) {
    var e = {}, now = new Date(), today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    REQUIRED.forEach(function (k) { if (!String(f[k] || '').trim()) e[k] = 'Required'; });
    if (!src) e.source = 'Required';
    if (src === 'joined' && !cand) e.candidate = 'Choose a joined candidate';
    if (f.contact && !/^\+?\d{7,15}$/.test(phone(f.contact))) e.contact = 'Enter a valid number';
    if (f.localNo && !/^\+?\d{6,15}$/.test(phone(f.localNo))) e.localNo = 'Enter a valid number';
    if ((f.email || '').trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = 'Enter a valid email';
    if (f.dateOfBirth && f.dateOfBirth >= today) e.dateOfBirth = 'Must be a past date';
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
      var es = R.useState({}), err = es[0], setErr = es[1], bs = R.useState(false), busy = bs[0], setBusy = bs[1];
      var ds = R.useState(null), dup = ds[0], setDup = ds[1], ks = R.useState(false), skip = ks[0], setSkip = ks[1], ws = R.useState(null), want = ws[0], setWant = ws[1];
      var list = R.useMemo(joined, [open, src]), cand = list.find(function (x) { return x.id === candId; }) || null;
      var enc = encodeURIComponent;
      var AL = window.HXALL || {}, cl = R.useState([]), cos = cl[0], setCos = cl[1], cw = R.useState(true), coLoad = cw[0], setCoLoad = cw[1];
      R.useEffect(function () { if (!open || !AL.load) return; var live = true, t = 0; (function ask(n) { AL.load().then(function (l) { if (!live) return; if (!(l || []).length && n < 5) { t = setTimeout(function () { ask(n + 1); }, 1200); return; } setCoLoad(false); setCos((l || []).map(function (c) { return opt(c.id, c.name); })); var cur = AL.empCo && AL.empCo(); if (cur) setF(function (x) { return x.companyId ? x : Object.assign({}, x, { companyId: cur }); }); }, function (e) { if (!live) return; if (n < 5) t = setTimeout(function () { ask(n + 1); }, 1200); else { setCoLoad(false); L.toast.error(why(e)); } }); })(0); return function () { live = false; clearTimeout(t); }; }, [open]);
      var co = f.companyId, hx = '?hxco=' + enc(co), on = open && !!co;
      var cats = useList('org/worker-categories' + hx, 'workerCategories', on), T0 = window.HXTREE, tk = R.useState(0), tick = tk[1];
      /* sites, departments and sub-departments: the organization chart, read again each time the form opens */
      R.useEffect(function () { if (open) T0.load().then(function () { tick(function (n) { return n + 1; }); }, function (e) { L.toast.error(why(e)); }); }, [open]);
      function kids(l) { return (l || []).map(function (x) { return opt(x.id, x.name); }); } function byId(l, id) { return (l || []).find(function (x) { return x.id === id; }) || {}; }
      var nC = byId(T0.raw(), co), nS = byId(nC.sites, f.branchId), nD = byId(nS.departments, f.departmentId), subs = kids(nD.subs), ver = tk[0];
      var branches = R.useMemo(function () { return { list: kids(nC.sites) }; }, [nC, ver]), depts = R.useMemo(function () { return { list: kids(nS.departments) }; }, [nS, ver]), poss = R.useMemo(function () { return { list: kids((nD.positions || []).filter(function (x) { return !f.subId || x.sub === f.subId; })) }; }, [nD, f.subId, ver]);
      function setCompany(v) { if (v && v !== f.companyId) put({ companyId: v, workerCategoryId: '', branchId: '', departmentId: '', subId: '', positionId: '' }); }
      function put(o) { setF(function (x) { return Object.assign({}, x, o); }); setErr(function (x) { var y = Object.assign({}, x); Object.keys(o).forEach(function (k) { delete y[k]; }); return y; }); }

      /* defaults, and the names coming from Onboarding matched to the company lists */
      R.useEffect(function () {
        var o = {}; function hit(l, name) { var x = name && l.list.find(function (i) { return norm(i.label) === norm(name); }); return x && x.value; }
        function has(l, id) { return l.list.some(function (i) { return i.value === id; }); }
        if (!f.workerCategoryId && cats.list.length) o.workerCategoryId = has(cats, p.workerCategoryId) ? p.workerCategoryId : hit(cats, 'Contractual') || cats.list[0].value;
        if (!f.branchId && branches.list.length) { var b = hit(branches, want && want.branch) || (has(branches, p.branchId) && p.branchId) || (branches.list.length === 1 && branches.list[0].value); if (b) o.branchId = b; }
        if (want && !f.departmentId) { var d = hit(depts, want.dept); if (d) o.departmentId = d; }
        if (want && !f.positionId) { var s = hit(poss, want.pos); if (s) { o.positionId = s; o.subId = byId(nD.positions, s).sub || ''; } }
        if (Object.keys(o).length) put(o);
      }, [cats, branches, depts, poss, want, f.branchId, f.departmentId]);

      function chooseSource(v) {
        if (!v || v === src) return; var keep = !candId; setSrc(v); setCand(''); setDup(null); setSkip(false); setErr({}); setWant(null);
        var base = keep ? f : Object.assign({}, EMPTY, { companyId: f.companyId });
        setF(Object.assign({}, base, { newEmployeeId: v === 'manual' ? 'EMP-' + (Math.max(1000, +read(SEQ, 1000)) + 1) : '' }));
      }
      function chooseCand(id) {
        var x = list.find(function (i) { return i.id === id; }); if (!x) return;
        var a = x.cs.arrival || {}, k = x.cs.contract || {}, em = a.emergency || {}, pass = (x.cs.docs || []).find(function (d) { return d.type === 'Passport' && d.no; });
        setSrc('joined'); setCand(id); setDup(null); setErr({}); setWant({ branch: a.site || x.v.site, dept: x.v.dept, sub: x.v.sub, pos: x.v.position });
        var cn = a.company || x.v.company || x.c.company, cm = cn && cos.find(function (c) { return norm(c.label) === norm(cn); });
        setF(Object.assign({}, EMPTY, { companyId: cm ? cm.value : f.companyId, newEmployeeId: x.c.empId || '', firstName: x.c.first || '', middleName: x.c.middle || '', lastName: x.c.last || '', nationality: x.c.nationality || '', dateOfBirth: x.c.dob || null, email: x.c.email || '', contact: phone(x.c.phone), qualification: x.c.education || '',
          dateOfJoining: a.joinDate || null, employmentDate: k.start || a.joinDate || null, emName: em.name || '', emNumber: phone(em.phone), emRelation: (RELATIONS.find(function (r) { return norm(r.value) === norm(em.rel) || (norm(em.rel).match(/^(wife|husband)$/) && r.value === 'Spouse'); }) || { value: em.rel ? 'Other' : '' }).value,
          docs: pass ? [{ key: 'passport', number: pass.no, expiryDate: pass.expiry || null, file: null }] : [] }));
      }
      function next(force) {
        if (busy) return; var e = check(f, src, cand); setErr(e); if (Object.keys(e).length) return;
        if (src === 'manual' && !skip && force !== true) { var m = list.find(function (x) { return norm(x.c.first) === norm(f.firstName) && x.c.dob === f.dateOfBirth; }); if (m) { setDup(m); return; } }
        setDup(null); save();
      }
      async function save() {
        setBusy(true); if (AL.load) AL.force = co;
        try {
          var found = null;
          try {
            var r = await get('employees' + hx + '&limit=25&branchId=' + enc(f.branchId) + '&workerCategoryId=' + enc(f.workerCategoryId) + '&search=' + enc(f.firstName.trim()));
            found = ((r && (r.employees || r.items)) || []).find(function (x) { return norm(x.firstName || String(x.name || '').split(' ')[0]) === norm(f.firstName) && String(x.dateOfBirth || '').slice(0, 10) === f.dateOfBirth; });
          } catch (x) { /* the server still checks on save */ }
          if (found) { setErr({ firstName: 'Employee already exists' }); return; }
          var photo = f.photo ? (await L.upload({ file: f.photo, purpose: 'employee-photo' })).storageUploadId : '';
          var res = await post('employees' + hx, Object.assign({ firstName: f.firstName.trim(), middleName: f.middleName.trim(), dateOfBirth: f.dateOfBirth, branchId: f.branchId, departmentId: f.departmentId, positionId: f.positionId, workerCategoryId: f.workerCategoryId, newEmployeeId: f.newEmployeeId.trim(), phone: phone(f.contact).replace(/\D/g, ''), employmentDate: f.employmentDate || f.dateOfJoining, dateOfJoining: f.dateOfJoining },
            clean({ lastName: f.lastName.trim(), email: f.email.trim(), oldEmployeeId: f.oldEmployeeId.trim(), photo: photo })));
          var id = res && res.personId; if (!id) throw new Error('The employee could not be created');
          if (cand) { var l = read(LINKS, {}); l[cand.id] = id; write(LINKS, l); }
          var m = /^EMP-(\d+)$/.exec(f.newEmployeeId.trim()); if (src === 'manual' && m && +m[1] > 1000) write(SEQ, Math.max(+m[1], +read(SEQ, 1000)));
          /* what the employee record itself has no place for: shown in the employee's View details */
          if (window.HXMORE) { var bk = (cand && (cand.cs.arrival || {}).bank) || {}; window.HXMORE.set(id, clean({ localNo: phone(f.localNo), country: cand ? (cand.cs.country || cand.c.country || '') : '', status: 'Active', bankHolder: bk.name && cand.c.legal ? cand.c.legal : '', bankName: bk.name || '', bankAcc: bk.acc || '', bankAddr: bk.branch || '' })); }
          var fail = [];
          async function part(name, fn) { try { await fn(); } catch (x) { fail.push(name + ' (' + why(x) + ')'); } }
          async function up(file, purpose) { return file ? (await L.upload({ file: file, purpose: purpose, entityId: id })).storageUploadId : ''; }
          if (cand) await part('Salary', async function () {
            var k = cand.cs.contract || {}, sal = +k.salary; if (!(sal > 0)) return;
            await post('payroll/employees/' + enc(id) + '/basic-salary' + hx, { currency: k.currency || 'USD', basicSalary: sal, transport: 0, allowances: (k.allowances || []).filter(function (a) { return a.name && +a.amount > 0; }).map(function (a) { return { name: a.name, amount: +a.amount }; }) });
          });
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
          L.toast.success('Employee added. Add the other details from View details.'); if (fail.length) L.toast.error('Not saved: ' + fail.join(', ') + '. Add it from the employee profile.');
          if (p.onCreated) p.onCreated(); p.onClose();
        } catch (x) { L.toast.error(why(x)); } finally { if (AL.load) AL.force = ''; setBusy(false); }
      }

      var gs = R.useState(false), gone = gs[0], setGone = gs[1], ks2 = R.useState('manual'), kind = ks2[0], setKind = ks2[1];
      var dirty = !!(candId || f.photo || f.firstName || f.middleName || f.lastName || f.contact || f.email || f.dateOfBirth), lo = L.useForm({ open: open, isDirty: dirty, onClose: p.onClose, overlayId: p.overlayId, onSubmit: next, busy: busy });
      function msg(k) { return err[k] ? { isError: true, errorMessage: err[k], clearErrorOnChange: false } : {}; }
      function text(k, label, more) { return h(L.Input, Object.assign({ label: label, value: f[k], onChange: function (e) { var o = {}; o[k] = e.target.value; put(o); }, containerWidth: 'full', size: 'md', isDisabled: busy }, msg(k), more)); }
      function select(k, label, options, more) { return h(L.Select, Object.assign({ label: label, options: options, value: f[k] || '', size: 'md', containerWidth: 'full', menuZIndex: MENU_Z, isDisabled: busy, onChange: function (v) { if (v) { var o = {}; o[k] = v; put(o); } } }, msg(k), more)); }
      function date(k, label, value, set) { return h('div', { className: 'min-w-0' }, h(L.DateField, { label: label, value: value === undefined ? f[k] : value, onChange: set || function (v) { var o = {}; o[k] = v || null; put(o); }, fullWidth: true, size: 'md', returnFormat: 'YYYY-MM-DD', disabled: busy }), err[k] ? note(err[k]) : null); }
      function note(t) { return h('p', { role: 'alert', className: '!m-0 px-3 text-label-xs text-color-red-700' }, t); }
      function two(a, b) { return h('div', { className: 'grid grid-cols-2 gap-3' }, a, b); }
      function btn(label, variant, onClick, more) { return h(L.Button, Object.assign({ type: 'button', variant: variant, size: 'md', label: label, onClick: onClick }, more)); }
      function lists(l) { return l.error ? note(l.error) : null; }

      /* photo: a file, or taken with the camera; both go through the app's crop window */
      var cam = R.useState(false), camOn = cam[0], setCam = cam[1], sh = R.useRef(null), rs = R.useState(false), camOk = rs[0], setCamOk = rs[1], cr = R.useState(false), cropping = cr[0], setCropping = cr[1], pe = R.useState(''), photoErr = pe[0], setPhotoErr = pe[1];
      var onShutter = R.useCallback(function (fn) { sh.current = fn; setCamOk(fn !== null); }, []);
      function pickPhoto(file) {
        setCam(false); setPhotoErr(''); if (!file) { put({ photo: null }); return; } if (!/^image\/(jpe?g|png|webp)$/.test(file.type)) return setPhotoErr('Only .jpg, .jpeg, .png and .webp images are allowed.'); if (file.size > 10 * 1048576) return setPhotoErr('The photo must be 10 MB or smaller.');
        var rd = new FileReader(); rd.onload = function () { setCropping(true); L.crop({ imageSrc: rd.result, fileName: file.name, onApply: function (x) { put({ photo: x }); }, onClosed: function () { setCropping(false); } }); }; rd.onerror = function () { setPhotoErr('The photo could not be read. Try again.'); }; rd.readAsDataURL(file);
      }
      function photoRow() {
        return h('div', { className: 'flex items-start gap-2' }, h('div', { className: 'min-w-0 flex-1' }, h(L.File, { label: 'Photo', value: f.photo, fileName: f.photo ? f.photo.name : null, accept: '.jpg,.jpeg,.png,.webp', containerWidth: 'full', size: 'md', isDisabled: busy, isError: !!photoErr, errorMessage: photoErr || undefined, clearErrorOnChange: false, onChange: pickPhoto })),
          h('button', { type: 'button', disabled: busy, onClick: function () { setPhotoErr(''); setCam(true); }, 'aria-label': 'Take photo', title: 'Take photo', className: 'flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-2xl border-0 bg-bg-primary bg-color-primary-50 text-color-primary-900 transition-colors hover:bg-color-primary-100', dangerouslySetInnerHTML: { __html: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.500"/></svg>' } }));
      }

      /* Add stays off until every required field is filled */
      var ready = !!src && !(src === 'joined' && !cand) && REQUIRED.every(function (k) { return String(f[k] || '').trim(); });
      var body = [
        src === 'joined' ? h(L.Select, Object.assign({ key: 'c', label: 'Joined Candidate*', options: list.map(function (x) { return opt(x.id, [x.c.first, x.c.middle, x.c.last].filter(Boolean).join(' ') + (x.v.position ? ' - ' + x.v.position : '')); }), value: candId, size: 'md', containerWidth: 'full', menuZIndex: MENU_Z, isDisabled: busy, onChange: chooseCand }, msg('candidate'))) : null,
        src === 'manual' || cand ? h(R.Fragment, { key: 'f' },
          text('newEmployeeId', 'Employee ID*'),
          photoRow(),
          two(text('firstName', 'First Name*'), text('middleName', 'Middle Name')),
          two(text('lastName', 'Last Name'), date('dateOfBirth', 'Date Of Birth*')),
          two(select('nationality', 'Nationality', NATIONS), text('email', 'Email', { maxLength: 120 })),
          two(text('contact', 'Contact Number*', { type: 'phone', maxLength: 15 }), text('localNo', 'Local Number', { type: 'phone', maxLength: 15 })),
          select('companyId', 'Company*', cos, { isLoading: coLoad, itemLoading: coLoad, onChange: setCompany }),
          select('branchId', 'Site / Plant*', branches.list, { isDisabled: busy || !co, onChange: function (v) { if (v && v !== f.branchId) put({ branchId: v, departmentId: '', subId: '', positionId: '' }); } }),
          two(select('departmentId', 'Department*', depts.list, { isDisabled: busy || !f.branchId, onChange: function (v) { if (v && v !== f.departmentId) put({ departmentId: v, subId: '', positionId: '' }); } }),
            select('subId', 'Sub-Department*', subs, Object.assign({ placeholder: f.departmentId && !subs.length ? 'Add one in the organization chart' : undefined, isDisabled: busy || !subs.length, onChange: function (v) { if (v && v !== f.subId) put({ subId: v, positionId: ((nD.positions || []).find(function (x) { return x.sub === v; }) || {}).id || '' }); } }, msg('positionId')))),
          f.departmentId && !subs.length ? h('p', { className: '!m-0 px-3 text-label-xs text-color-gray-500' }, 'No sub-department in this department yet. Add it in Settings, Organization Chart.') : null,
          date('dateOfJoining', 'Date Of Joining*'),
          lists(cats),
          cand && want && ((want.dept && !f.departmentId) || (want.pos && !f.positionId && f.departmentId)) ? h('p', { className: '!m-0 px-3 text-label-xs text-color-gray-500' }, 'From Onboarding: ' + [want.dept, want.pos].filter(Boolean).join(', ') + '. Choose the matching department and sub-department.') : null) : null,
        dup ? h('div', { key: 'd', className: 'flex w-full flex-col gap-3 rounded-[20px] bg-color-primary-50 p-3' },
          h('p', { className: '!m-0 text-label-sm font-medium text-color-primary-900' }, [dup.c.first, dup.c.middle, dup.c.last].filter(Boolean).join(' ') + ' is in Joined Candidates with the same first name and date of birth.'),
          h('div', { className: 'flex w-full items-center justify-center gap-3' }, btn('Different Person', 'secondary', function () { setSkip(true); next(true); }), btn('Use Those Details', 'primary', function () { chooseCand(dup.id); }))) : null
      ];

      /* first the question, the same way as New expense: who is being added */
      if (!gone) return h(L.Dialog, Object.assign({}, L.layer(p), { open: lo.formOpen, title: 'Add Employee', width: '480px', backdrop: 'dim', onClose: lo.requestClose, submitOnEnter: false,
        footer: h('div', { className: 'flex w-full items-center justify-center gap-3' }, btn('Cancel', 'secondary', lo.requestClose), btn('Continue', 'primary', function () { chooseSource(kind); setGone(true); })) }),
        h('div', { className: 'em-ts', role: 'radiogroup', 'aria-label': 'Add employee from' }, [['manual', 'New person', 'Enter the details yourself.'], ['joined', 'Joined candidate', list.length ? 'Bring in the details of a candidate who has finished onboarding.' : 'No candidate is in the Joined stage yet.']].map(function (x) {
          var off = x[0] === 'joined' && !list.length;
          return h('label', { key: x[0], className: 'em-t' + (kind === x[0] ? ' on' : '') + (off ? ' off' : '') }, h('input', { type: 'radio', name: 'em-kind', value: x[0], checked: kind === x[0], disabled: off, onChange: function () { setKind(x[0]); } }), h('span', null, h('b', null, x[1]), h('small', null, x[2])));
        })));

      if (camOn) return h(L.Dialog, Object.assign({}, L.layer(p), { open: lo.formOpen, title: 'Add Employee', width: '480px', backdrop: 'dim', onClose: function () { setCam(false); }, submitOnEnter: false,
        footer: h('div', { className: 'flex w-full items-center justify-center gap-3' }, btn('Back', 'secondary', function () { setCam(false); }), btn('Capture', 'primary', function () { if (sh.current) sh.current(); }, { disabled: !camOk })) }),
        h(L.Camera, { kind: 'photo', onCaptured: pickPhoto, onShutterChange: onShutter }));

      return h(L.Dialog, Object.assign({}, L.layer(p), { open: lo.formOpen && !cropping, title: 'Add Employee', width: '480px', backdrop: 'dim', loading: busy, onClose: lo.requestClose, submitOnEnter: false,
        footer: h('div', { className: 'flex w-full items-center justify-center gap-3' },
          btn('Back', 'secondary', function () { setErr({}); setGone(false); }, { disabled: busy }),
          btn('Add', 'primary', function () { next(); }, { disabled: busy || !ready, loading: busy })) }),
        h('div', { className: 'sl-step-b -mx-6 flex w-[calc(100%+3rem)] flex-col gap-3 overflow-y-auto overscroll-contain px-6' }, body));
    };
  };
})();
