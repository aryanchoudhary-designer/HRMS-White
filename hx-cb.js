/* Contact book (#/contact-book): categories, list and map views, favourites, sort, filter, a contact panel with
   details and call history, add / edit / share / call log / delete, import and export. Employees and candidates
   come in from HRMS on their own; anyone else (vendors, visitors, agents) is added here. */
(function () {
  'use strict';
  var K = window.__HXK, X = window.HXCX; if (!K || !X) { console.error('[Contact book] core not loaded'); return; }
  var A = K.ACTIONS, I = K.INPUTS, esc = K.esc, IC = X.IC, q = X.q, qa = X.qa, val = X.val, G = X.G, F = X.F;
  var TYPES = ['Employee', 'Candidate', 'Vendor', 'Visitor', 'Agent', 'Other'];
  var TONE = { Employee: 'c-blue', Candidate: 'c-green', Vendor: 'c-amber', Visitor: 'c-purple', Agent: 'c-navy', Other: 'c-gray' };
  var CODES = ['+231', '+91', '+1', '+44', '+234', '+233', '+971', '+225'];
  var PH_T = ['Mobile', 'Work', 'Home', 'WhatsApp'], EM_T = ['Work', 'Personal'], DT_T = ['Birthday', 'Anniversary', 'Joining date', 'Other'], AD_T = ['Home', 'Work', 'Office', 'Site'];
  var COUNTRIES = ['Liberia', 'India', 'Ghana', 'Nigeria', 'Côte d\'Ivoire', 'United Kingdom', 'United States', 'United Arab Emirates'];

  function CB() {
    var D = K.DB; if (D.cb) return D.cb;
    var mk = function (id, type, name, company, job, phone, email, addr, lat, lng, days, extra) { return Object.assign({ id: id, type: type, name: name, foreign: '', company: company, job: job, phones: phone ? [{ type: 'Mobile', code: '+231', num: phone }] : [], emails: email ? [{ type: 'Work', v: email }] : [], urls: [], dates: [], addrs: addr ? [{ type: 'Office', country: 'Liberia', addr: addr, lat: lat, lng: lng }] : [], note: '', fav: false, by: X.me(), created: X.addD(X.today(), -days), calls: [] }, extra || {}); };
    D.cb = { seq: 9, meta: {}, items: [
      mk('CT-0001', 'Vendor', 'Monrovia Wholesale', 'Monrovia Wholesale Ltd', 'Sales desk', '886 412 300', 'orders@monroviawholesale.lr', 'Randall Street, Monrovia', 6.3005, -10.7969, 40, { fav: true, calls: [{ id: 'CL-1', date: X.addD(X.today(), -3), time: '10:20', dir: 'Outgoing', dur: 6, note: 'Rice and oil order for the mess.', by: X.me() }] }),
      mk('CT-0002', 'Vendor', 'Samuel Tokpa', 'Monrovia Auto Works', 'Workshop manager', '777 520 118', 'samuel@monrovia-auto.lr', 'Bushrod Island, Monrovia', 6.3398, -10.7880, 30),
      mk('CT-0003', 'Agent', 'Grace Wleh', 'Liberia Immigration Services', 'Visa agent', '886 300 921', 'grace.wleh@lis.gov.lr', 'Broad Street, Monrovia', 6.3106, -10.8047, 22),
      mk('CT-0004', 'Visitor', 'Dr. Anita Rao', 'SafeWork Audits', 'Safety auditor', '', 'anita.rao@safework.in', 'Sinkor, Monrovia', 6.2850, -10.7660, 15, { phones: [{ type: 'Mobile', code: '+91', num: '98140 22113' }] }),
      mk('CT-0005', 'Vendor', 'Bright Stationers', 'Bright Stationers', 'Accounts', '555 019 442', 'accounts@brightstat.lr', 'Carey Street, Monrovia', 6.3150, -10.8010, 9),
      mk('CT-0006', 'Other', 'Abu Kamara', 'JFK Medical Center', 'Occupational doctor', '886 701 455', '', 'Sinkor 21st Street, Monrovia', 6.2770, -10.7590, 6, { fav: true }),
      mk('CT-0007', 'Agent', 'Rohit Malhotra', 'Skyline Travels', 'Ticketing', '', 'rohit@skylinetravels.in', '', 0, 0, 3, { phones: [{ type: 'WhatsApp', code: '+91', num: '99880 41207' }] }),
      mk('CT-0008', 'Vendor', 'Buchanan Fuel Station', 'Total Energies Buchanan', 'Station manager', '770 118 902', '', 'Buchanan, Grand Bassa', 5.8808, -10.0467, 1)] };
    K.save(); return D.cb;
  }
  function nid() { var c = CB(); c.seq = (c.seq || 0) + 1; return 'CT-' + String(c.seq).padStart(4, '0'); }
  function meta(id) { var m = CB().meta; return m[id] || (m[id] = { fav: false, calls: [] }); }
  /* HRMS people as contacts; an edit here is kept as an override on top */
  function fromHrms() {
    var out = [];
    (K.DB.employees || []).forEach(function (e) {
      var m = CB().meta['E:' + e.id] || {};
      out.push(Object.assign({ id: 'E:' + e.id, ref: e.id, src: 'Employee', type: 'Employee', name: e.name, foreign: '', company: e.company, job: e.designation || '', phones: e.phone ? [{ type: 'Mobile', code: '', num: e.phone }] : [], emails: e.email ? [{ type: 'Work', v: e.email }] : [], urls: [], dates: e.doj ? [{ type: 'Joining date', v: e.doj }] : [], addrs: e.site ? [{ type: 'Work', country: 'Liberia', addr: e.site, lat: '', lng: '' }] : [], note: e.dept ? e.dept + ' department' : '', by: 'HRMS', created: e.doj || '2026-01-01' }, m.over || {}, { fav: !!m.fav, calls: m.calls || [] }));
    });
    (K.DB.candidates || []).filter(function (c) { return !c.deleted; }).forEach(function (c) {
      var m = CB().meta['C:' + c.id] || {}, v = (K.vac && K.vac(c.vacancy)) || {};
      out.push(Object.assign({ id: 'C:' + c.id, ref: c.id, src: 'Candidate', type: 'Candidate', name: K.cname(c), foreign: '', company: v.company || '', job: v.title || v.position || '', phones: c.phone ? [{ type: 'Mobile', code: '', num: c.phone }] : [], emails: c.email ? [{ type: 'Personal', v: c.email }] : [], urls: [], dates: c.dob ? [{ type: 'Birthday', v: c.dob }] : [], addrs: [], note: c.status ? 'Recruitment: ' + c.status : '', by: 'HRMS', created: (c.history && c.history[0] && c.history[0].date) || '2026-01-01' }, m.over || {}, { fav: !!m.fav, calls: m.calls || [] }));
    });
    return out;
  }
  function all() { return CB().items.filter(function (c) { return X.coOk(c.coOf); }).concat(fromHrms()); }
  function get(id) { return all().find(function (c) { return c.id === id; }); }
  function phone(c) { var p = (c.phones || [])[0]; return p ? ((p.code ? p.code + ' ' : '') + p.num) : ''; }
  window.HXCB = { people: function () { return CB().items.map(function (c) { return { id: c.id, name: c.name, sub: c.type, company: c.company }; }); } };

  var S = { cat: '', q: '', view: 'list', fav: false, sort: 'az', sel: '', tab: 'det', f: { company: [], country: [], owner: [] } };
  function list() {
    var nq = K.norm(S.q), f = S.f;
    var l = all().filter(function (c) {
      if (S.cat && c.type !== S.cat) return false; if (S.fav && !c.fav) return false;
      if (f.company.length && f.company.indexOf(c.company) < 0) return false;
      if (f.country.length && !(c.addrs || []).some(function (a) { return f.country.indexOf(a.country) >= 0; })) return false;
      if (f.owner.length && f.owner.indexOf(c.by) < 0) return false;
      return !nq || K.norm([c.name, c.foreign, c.company, c.job, phone(c), (c.emails || []).map(function (e) { return e.v; }).join(' ')].join(' ')).indexOf(nq) >= 0;
    });
    var by = { az: function (a, b) { return a.name.localeCompare(b.name); }, za: function (a, b) { return b.name.localeCompare(a.name); }, new: function (a, b) { return (b.created || '').localeCompare(a.created || ''); }, old: function (a, b) { return (a.created || '').localeCompare(b.created || ''); } };
    return l.sort(by[S.sort]);
  }
  function avatar(c, cls) { return c.photo ? '<span class="cx-av ' + (cls || '') + ' img" style="background-image:url(' + esc(c.photo) + ')"></span>' : X.av(c.name, cls); }
  function row(c) {
    return '<div class="cb-row' + (c.id === S.sel ? ' on' : '') + '" data-act="cbSel" data-id="' + esc(c.id) + '" role="button" tabindex="0">' + avatar(c) + '<div class="cb-rt"><p>' + esc(c.name) + '</p>' + (phone(c) ? '<span>' + esc(phone(c)) + '</span>' : '') + '</div>' +
      '<div class="cb-re">' + (c.fav ? '<i class="cb-hf" title="Favourite">' + IC.heart + '</i>' : '') + '<span class="hx-chip ' + TONE[c.type] + '">' + esc(c.type) + '</span><button type="button" class="cb-dots" data-act="cbMenu" data-id="' + esc(c.id) + '" aria-label="Open actions menu">' + IC.dots + '</button></div></div>';
  }
  function grouped(l) {
    if (S.sort !== 'az' && S.sort !== 'za') return '<div class="cb-g">' + l.map(row).join('') + '</div>';
    var h = '', cur = null; l.forEach(function (c) { var L = (c.name[0] || '#').toUpperCase(); if (!/[A-Z]/.test(L)) L = '#'; if (L !== cur) { if (cur !== null) h += '</div>'; h += '<p class="cb-l">' + L + '</p><div class="cb-g">'; cur = L; } h += row(c); });
    return h + (cur !== null ? '</div>' : '');
  }
  function mapView(l) {
    var pts = l.filter(function (c) { return (c.addrs || []).some(function (a) { return a.lat !== '' && a.lat != null && +a.lat && +a.lng; }); });
    var la = pts.map(function (c) { return +c.addrs.find(function (a) { return +a.lat; }).lat; }), lo = pts.map(function (c) { return +c.addrs.find(function (a) { return +a.lat; }).lng; });
    function pc(a, f) { var b = a.slice().sort(function (x, y) { return x - y; }); return b.length ? b[Math.min(b.length - 1, Math.max(0, Math.round(f * (b.length - 1))))] : 0; }
    var mnA = pc(la, .1), mxA = pc(la, .9), mnO = pc(lo, .1), mxO = pc(lo, .9), sa = (mxA - mnA) || .02, so = (mxO - mnO) || .02, cl = function (v) { return Math.max(0, Math.min(1, v)); };
    var pins = pts.map(function (c, i) { var y = 12 + 74 * (1 - cl((la[i] - mnA) / sa)), x = 52 + 40 * cl((lo[i] - mnO) / so); return '<button type="button" class="cb-pin' + (c.id === S.sel ? ' on' : '') + '" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%" data-act="cbSel" data-id="' + esc(c.id) + '" title="' + esc(c.name + ' · ' + c.addrs.find(function (a) { return +a.lat; }).addr) + '">' + IC.pin + '</button>'; }).join('');
    return '<div class="cb-map"><div class="cb-mapbg" aria-hidden="true"></div>' + pins + '<div class="cb-ml">' + (l.length ? grouped(l) : '') + '</div>' + (pts.length ? '' : '<p class="cb-mapn">No contact has map coordinates yet</p>') + '</div>';
  }
  function detail() {
    var c = S.sel && get(S.sel);
    if (!c) return '<aside class="cb-det"><div class="cb-none"><svg width="120" height="84" viewBox="0 0 120 84" aria-hidden="true"><rect x="22" y="14" width="76" height="56" rx="8" fill="#fff" stroke="#b9c8e4"/><rect x="40" y="8" width="40" height="6" rx="3" fill="#b9c8e4"/><circle cx="40" cy="34" r="8" fill="#b9c8e4"/><rect x="54" y="29" width="30" height="4" rx="2" fill="#b9c8e4"/><rect x="54" y="37" width="22" height="4" rx="2" fill="#dbe4f3"/><path d="M22 48h76" stroke="#b9c8e4"/><path d="M34 58h10M52 58h10M70 58h10" stroke="#dbe4f3" stroke-width="2"/><circle cx="12" cy="40" r="2" fill="#9fb4d8"/><circle cx="108" cy="12" r="2" fill="#9fb4d8"/><circle cx="64" cy="80" r="2" fill="#9fb4d8"/></svg><p>No Contact Selected</p></div></aside>';
    var info = function (ic, k, v, extra) { return '<div class="cb-ir"><div><span>' + esc(k) + '</span><p>' + v + '</p></div>' + (extra || '<i>' + ic + '</i>') + '</div>'; };
    var det = (c.phones || []).map(function (p) { return info(IC.phone, p.type, esc((p.code ? p.code + ' ' : '') + p.num)); }).concat(
      (c.emails || []).map(function (e) { return info(IC.mail, e.type + ' email', '<a href="mailto:' + esc(e.v) + '">' + esc(e.v) + '</a>'); }),
      (c.urls || []).map(function (u) { return info(IC.link, 'URL', '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + '</a>'); }),
      (c.dates || []).map(function (d) { return info(IC.cal, d.type, esc(K.fmt(d.v))); }),
      (c.addrs || []).map(function (a) { return info(IC.pin, a.type, esc([a.addr, a.country].filter(Boolean).join(', '))); }),
      c.job ? [info(IC.book, 'Job title', esc(c.job))] : [], c.note ? [info(IC.note, 'Quick note', esc(c.note))] : []);
    var calls = (c.calls || []).slice().sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
    var body = S.tab === 'call' ? (calls.length ? '<div class="cb-cl">' + calls.map(function (l) { return '<div class="cb-ci"><span class="cb-cd ' + (l.dir === 'Missed' ? 'r' : l.dir === 'Incoming' ? 'g' : 'b') + '">' + IC.callp + '</span><div><p><b>' + esc(l.dir) + '</b>' + (l.dur ? ' · ' + l.dur + ' min' : '') + '</p><span>' + esc(K.fmt(l.date) + ', ' + X.t12(l.time)) + '</span>' + (l.note ? '<em>' + esc(l.note) + '</em>' : '') + '</div></div>'; }).join('') + '</div>' : '<div class="cb-emp"><svg width="70" height="56" viewBox="0 0 70 56" aria-hidden="true"><path d="M10 14h18l4 5h28v28a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3Z" fill="#e6ecf7"/><circle cx="28" cy="34" r="1.6" fill="#9fb4d8"/><circle cx="42" cy="34" r="1.6" fill="#9fb4d8"/><path d="M29 43c3-3 9-3 12 0" stroke="#9fb4d8" fill="none" stroke-width="1.4"/></svg><p>No call history yet.</p></div>') + '<button type="button" class="hx-btn cb-addcl" data-act="cbCall" data-id="' + esc(c.id) + '">' + IC.plus + 'Add call log</button>'
      : (det.length ? '<div class="cb-info">' + det.join('<hr>') + '</div>' : '<div class="cb-emp"><p>No details added yet.</p></div>');
    return '<aside class="cb-det"><div class="cb-top"><div class="cb-tt"><button type="button" class="cb-tb" data-act="cbEdit" data-id="' + esc(c.id) + '" aria-label="Edit Contact" title="Edit">' + IC.edit + '</button><button type="button" class="cb-tb" data-act="cbFull" data-id="' + esc(c.id) + '" aria-label="Expand Contact" title="Expand">' + IC.expand + '</button></div>' +
      avatar(c, 'xl') + '<div class="cb-tc"><span class="hx-chip ' + TONE[c.type] + '">' + esc(c.type) + '</span>' + (c.company ? '<span class="cb-co">' + IC.book + esc(c.company) + '</span>' : '') + '</div><h2>' + esc(c.name) + '</h2>' + (c.foreign ? '<p class="cb-fn">' + esc(c.foreign) + '</p>' : '') + '</div>' +
      '<div class="cb-tabs" role="tablist"><button type="button" role="tab" aria-selected="' + (S.tab === 'det') + '" class="' + (S.tab === 'det' ? 'on' : '') + '" data-act="cbTab" data-v="det">Details</button><button type="button" role="tab" aria-selected="' + (S.tab === 'call') + '" class="' + (S.tab === 'call' ? 'on' : '') + '" data-act="cbTab" data-v="call">Call History</button></div><div class="cb-tp">' + body + '</div></aside>';
  }
  function fN() { var f = S.f; return f.company.length + f.country.length + f.owner.length; }
  K.ACTIONS.__noop = function () {};
  window.HXPAGES.contactBook = function () {
    var l = list(), cats = [['', 'All']].concat(TYPES.map(function (t) { return [t, t]; })), n = fN();
    if (S.sel && !get(S.sel)) S.sel = '';
    var acts = '<button type="button" class="hx-btn" data-act="cbExport">' + IC.up + 'Export Contact</button><button type="button" class="hx-btn" data-act="cbImport">' + IC.down + 'Import Contact</button><button type="button" class="hx-btn pri" data-act="cbAdd">' + IC.plus + 'Add Contact</button>';
    var side = '<aside class="hx-side cb-side"><div class="hx-side-g"><p class="hx-side-t"><svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3h8L5 8z" fill="currentColor"/></svg>Categories</p>' + cats.map(function (t) { return '<button class="' + (t[0] === S.cat ? 'on' : '') + '" data-act="cbCat" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div></aside>';
    var tools = '<div class="cb-tools"><p class="cb-h">Contacts</p><label class="cx-srch cb-q">' + IC.search + '<input placeholder="Search" data-inp="cbQ" value="' + esc(S.q) + '" aria-label="Search contacts"></label>' +
      '<div class="cx-seg" role="group" aria-label="Contact view"><button type="button" class="' + (S.view === 'list' ? 'on' : '') + '" data-act="cbView" data-v="list" title="List view" aria-pressed="' + (S.view === 'list') + '">' + IC.list + '</button><button type="button" class="' + (S.view === 'map' ? 'on' : '') + '" data-act="cbView" data-v="map" title="Map view" aria-pressed="' + (S.view === 'map') + '">' + IC.map + '</button></div>' +
      '<button type="button" class="cx-ib cb-tool' + (S.fav ? ' on' : '') + '" data-act="cbFav" title="Show favourite contacts" aria-pressed="' + S.fav + '">' + IC.heart + '</button><button type="button" class="cx-ib cb-tool' + (S.sort !== 'az' ? ' on' : '') + '" data-act="cbSort" title="Sort">' + IC.sort + '</button><button type="button" class="cx-ib cb-tool' + (n ? ' on' : '') + '" data-act="cbFilter" title="Filter">' + IC.filter + (n ? '<i>' + n + '</i>' : '') + '</button></div>';
    var body = S.view === 'map' ? mapView(l) : (l.length ? '<div class="cb-list">' + grouped(l) + '</div>' : '<div class="hx-empty">' + (S.q || n || S.fav ? 'No contact matches.' : 'No contacts in this category yet.') + '</div>');
    var catName = S.cat || 'All';
    return X.head('Contact Book', acts) + '<div class="hx-body cb-body">' + side + '<section class="hx-sec cb-main"><div class="cb-bar">' + esc(catName) + '<span>' + l.length + ' contact' + (l.length === 1 ? '' : 's') + '</span></div><div class="cb-in"><div class="cb-lc">' + tools + body + '</div>' + detail() + '</div></section></div>';
  };
  function rr() { K.render(); }
  A.cbCat = function (b) { S.cat = b.dataset.v; rr(); };
  A.cbView = function (b) { S.view = b.dataset.v; rr(); };
  A.cbFav = function () { S.fav = !S.fav; rr(); };
  A.cbTab = function (b) { S.tab = b.dataset.v; rr(); };
  A.cbSel = function (b, e) { if (e && e.target.closest('.cb-dots')) return; S.sel = b.dataset.id; rr(); };
  I.cbQ = function (t) { var p = t.selectionStart; S.q = t.value; rr(); X.refocus('cbQ', p); };
  A.cbSort = function (b, e) { if (e) e.stopPropagation(); K.menu(b, [['az', 'A to Z'], ['za', 'Z to A'], ['new', 'Newest'], ['old', 'Oldest']].map(function (s) { return { label: (S.sort === s[0] ? '✓ ' : '') + s[1], fn: function () { S.sort = s[0]; rr(); } }; })); };
  A.cbMenu = function (b, e) {
    if (e) { e.stopPropagation(); } var c = get(b.dataset.id); if (!c) return;
    var it = [{ label: 'View', fn: function () { S.sel = c.id; S.tab = 'det'; rr(); } }, { label: 'Edit', fn: function () { contactForm(c); } }, { label: 'Share', fn: function () { share(c); } }, { label: 'Add Call Log', fn: function () { callForm(c); } }, { label: c.fav ? 'Remove from Favourites' : 'Add to Favourites', fn: function () { setFav(c, !c.fav); } }];
    if (!c.src) it.push({ label: 'Delete', danger: true, fn: function () { del(c); } });
    K.menu(b, it);
  };
  function setFav(c, v) { if (c.src) meta(c.id).fav = v; else CB().items.find(function (x) { return x.id === c.id; }).fav = v; K.save(); rr(); K.toast(v ? 'Added to favourites' : 'Removed from favourites'); }
  function share(c) {
    var t = [c.name, c.job && c.company ? c.job + ', ' + c.company : c.company || c.job].concat((c.phones || []).map(function (p) { return p.type + ': ' + (p.code ? p.code + ' ' : '') + p.num; }), (c.emails || []).map(function (e) { return e.type + ' email: ' + e.v; }), (c.addrs || []).map(function (a) { return a.type + ': ' + [a.addr, a.country].filter(Boolean).join(', '); })).filter(Boolean).join('\n');
    var okT = function () { K.toast('Contact details copied, ready to paste'); };
    try { navigator.clipboard.writeText(t).then(okT, function () { fallback(t); okT(); }); } catch (e) { fallback(t); okT(); }
  }
  function fallback(t) { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  function del(c) { K.confirmBox('Delete contact?', c.name + ' and the call history will be removed from the contact book.', 'Delete', function () { var d = CB(); d.items = d.items.filter(function (x) { return x.id !== c.id; }); if (S.sel === c.id) S.sel = ''; K.audit && K.audit('Contact book: deleted ' + c.id); K.save(); rr(); K.toast('Contact deleted'); }, true); }
  A.cbEdit = function (b) { var c = get(b.dataset.id); if (c) contactForm(c); };
  A.cbCall = function (b) { var c = get(b.dataset.id); if (c) callForm(c); };
  A.cbAdd = function () { contactForm(null); };
  A.cbFull = function (b) {
    var c = get(b.dataset.id); if (!c) return; S.sel = c.id;
    var r = function (k, v) { return v ? '<div class="cx-ro"><span>' + esc(k) + '</span><p>' + v + '</p></div>' : ''; };
    K.modal(esc(c.name), '<div class="cpx-fb cx-fb2"><div class="cb-fh">' + avatar(c, 'lg') + '<div><span class="hx-chip ' + TONE[c.type] + '">' + esc(c.type) + '</span>' + (c.src ? ' <span class="hx-chip c-gray">From HRMS</span>' : '') + '<p>' + esc([c.job, c.company].filter(Boolean).join(' · ')) + '</p></div></div><div class="cb-fg">' +
      r('Foreign name', esc(c.foreign)) + (c.phones || []).map(function (p) { return r(p.type + ' phone', esc((p.code ? p.code + ' ' : '') + p.num)); }).join('') + (c.emails || []).map(function (e) { return r(e.type + ' email', esc(e.v)); }).join('') + (c.urls || []).map(function (u) { return r('URL', esc(u)); }).join('') +
      (c.dates || []).map(function (d) { return r(d.type, esc(K.fmt(d.v))); }).join('') + (c.addrs || []).map(function (a) { return r(a.type + ' address', esc([a.addr, a.country].filter(Boolean).join(', ')) + (+a.lat ? '<em class="cb-crd">' + (+a.lat).toFixed(4) + ', ' + (+a.lng).toFixed(4) + '</em>' : '')); }).join('') +
      r('Quick note', esc(c.note)) + r('Contact created by', esc(c.by)) + r('Calls logged', String((c.calls || []).length)) + '</div></div>',
      '<button class="hx-btn" data-act="mclose">Close</button><button class="hx-btn pri" data-act="mok">Edit</button>');
    var m = q(K.MD, '.hx-modal'); m.classList.add('apx-m', 'cx-m', 'cpx-form'); K.UI.mok = function () { setTimeout(function () { contactForm(c); }, 0); };
  };

  /* ---------- filter ---------- */
  var FT = null;
  A.cbFilter = function (b, e) { if (e) e.stopPropagation(); FT = { cat: 'company', q: '', f: JSON.parse(JSON.stringify(S.f)) }; drawF(b); };
  function drawF(anchor) {
    var c = FT.cat, pool = all(), uniq = function (a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); };
    var opts = uniq(c === 'company' ? pool.map(function (x) { return x.company; }) : c === 'country' ? [].concat.apply([], pool.map(function (x) { return (x.addrs || []).map(function (a) { return a.country; }); })) : pool.map(function (x) { return x.by; }));
    var lab = { company: 'Company Name', country: 'Country Name', owner: 'Contact Owner' }, ph = { company: 'Search company', country: 'Search country', owner: 'Search owner' }, cur = FT.f[c], tot = FT.f.company.length + FT.f.country.length + FT.f.owner.length;
    var sh = opts.filter(function (o) { return !FT.q || K.norm(o).indexOf(K.norm(FT.q)) >= 0; });
    var html = '<div class="cx-ph"><b>Filter</b><button type="button" class="cx-lk" data-act="cbFClr" data-v="all"' + (tot ? '' : ' disabled') + '>Clear all</button></div><div class="cx-fb"><nav>' +
      [['company', IC.book], ['country', IC.pin], ['owner', IC.inter]].map(function (k) { var n = FT.f[k[0]].length; return '<button type="button" class="' + (k[0] === c ? 'on' : '') + '" data-act="cbFCat" data-v="' + k[0] + '">' + k[1] + '<span>' + lab[k[0]] + '</span>' + (n ? '<i>' + n + '</i>' : IC.right) + '</button>'; }).join('') +
      '</nav><div class="cx-fo"><div class="cx-fs r"><button type="button" class="cx-lk" data-act="cbFClr" data-v="' + c + '"' + (cur.length ? '' : ' disabled') + '>Clear ' + lab[c] + '</button></div><label class="cx-srch">' + IC.search + '<input placeholder="' + ph[c] + '" data-inp="cbFQ" value="' + esc(FT.q) + '"></label>' +
      '<div class="cx-fl">' + sh.map(function (o) { return '<button type="button" class="cx-fi2' + (cur.indexOf(o) >= 0 ? ' on' : '') + '" data-act="cbFTog" data-v="' + esc(o) + '"><i class="cx-rd"></i><span>' + esc(o) + '</span></button>'; }).join('') + (sh.length ? '' : '<p class="cx-none">No match</p>') + '</div></div></div>' +
      '<div class="cx-pfb"><button type="button" class="hx-btn" data-act="calPopX">Cancel</button><button type="button" class="hx-btn pri" data-act="cbFApply"' + (JSON.stringify(FT.f) === JSON.stringify(S.f) ? ' disabled' : '') + '>Apply</button></div>';
    var P = document.querySelector('.cx-pop.cx-fp'); if (P && !anchor) { P.innerHTML = html; return; }
    X.pop(anchor, html, 'cx-fp', 'right');
  }
  A.cbFCat = function (b) { FT.cat = b.dataset.v; FT.q = ''; drawF(); };
  A.cbFTog = function (b) { var l = FT.f[FT.cat], v = b.dataset.v, i = l.indexOf(v); if (i >= 0) l.splice(i, 1); else l.push(v); drawF(); };
  A.cbFClr = function (b) { if (b.dataset.v === 'all') FT.f = { company: [], country: [], owner: [] }; else FT.f[b.dataset.v] = []; drawF(); };
  A.cbFApply = function () { S.f = FT.f; X.closePop(); rr(); };
  I.cbFQ = function (t) { FT.q = t.value; var p = t.selectionStart; drawF(); var n = document.querySelector('.cx-fp [data-inp="cbFQ"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } };

  /* ---------- add / edit contact ---------- */
  var GROUPS = {
    phone: function (v) { v = v || {}; return '<div class="cx-row cb-r3">' + F('Type', K.sel('phType', PH_T, v.type || '', 'Select'), true) + F('Code', K.sel('phCode', CODES, v.code || '+231')) + F('Phone Number', K.inp('phNum', v.num || '', 'tel'), true) + '<button type="button" class="cx-rx" data-cb-del aria-label="Remove">' + IC.del + '</button></div>'; },
    email: function (v) { v = v || {}; return '<div class="cx-row cb-r2">' + F('Type', K.sel('emType', EM_T, v.type || '', 'Select')) + F('Email', K.inp('emV', v.v || '', 'email')) + '<button type="button" class="cx-rx" data-cb-del aria-label="Remove">' + IC.del + '</button></div>'; },
    url: function (v) { return '<div class="cx-row">' + F('URL', K.inp('urlV', v || '', 'url', 'placeholder="https://"')) + '<button type="button" class="cx-rx" data-cb-del aria-label="Remove">' + IC.del + '</button></div>'; },
    date: function (v) { v = v || {}; return '<div class="cx-row cb-r2">' + F('Type', K.sel('dtType', DT_T, v.type || '', 'Select')) + F('Date', K.inp('dtV', v.v || '', 'date')) + '<button type="button" class="cx-rx" data-cb-del aria-label="Remove">' + IC.del + '</button></div>'; },
    addr: function (v) { v = v || {}; return '<div class="cx-row cb-ad"><div class="cb-adb">' + G(F('Type', K.sel('adType', AD_T, v.type || '', 'Select')), F('Country', K.sel('adCountry', COUNTRIES, v.country || '', 'Select'))) + F('Address', K.ta('adV', v.addr || '')) + '<div class="cb-crh"><b>Coordinates</b><button type="button" class="cx-lk" data-cb-map>Use a sample point</button></div>' + G(F('Latitude', K.inp('adLat', v.lat || '', 'number', 'step="any" min="-90" max="90"')), F('Longitude', K.inp('adLng', v.lng || '', 'number', 'step="any" min="-180" max="180"'))) + '</div><button type="button" class="cx-rx" data-cb-del aria-label="Remove">' + IC.del + '</button></div>'; }
  };
  function grp(key, title, list) { return X.sec(title).replace('</div>', '<button type="button" class="cx-gadd" data-cb-add="' + key + '" aria-label="Add ' + esc(title) + '">' + IC.plus + '</button></div>') + '<div class="cx-rows" data-cb-rows="' + key + '">' + (list && list.length ? list : [null]).map(GROUPS[key]).join('') + '</div>'; }
  function rowsOf(md, key) { return qa(md, '[data-cb-rows="' + key + '"] > .cx-row'); }
  function rv(r, n) { var e = q(r, '[name="' + n + '"]'); return e ? String(e.value || '').trim() : ''; }
  function companies() { var l = (window.HXCO ? window.HXCO.list() : K.M.companies).slice(); all().forEach(function (c) { if (c.company && l.indexOf(c.company) < 0) l.push(c.company); }); return l.sort(); }
  function contactForm(c) {
    var md = X.form(c ? 'Edit Contact' : 'Add Contact',
      '<div class="cx-pick dis has cx-static"><div class="cx-pk-b"><span class="cx-pk-l">Contact Created By</span><span class="cx-pk-c"><span class="cx-pc">' + X.av(c ? c.by : X.me(), 'xs') + esc(c ? c.by : X.me()) + '</span></span></div></div>' +
      (c && c.src ? '<p class="cx-hint cb-src">From HRMS · ' + esc(c.src) + ' ' + esc(c.ref) + '. Changes here stay in the contact book.</p>' : '') +
      F('Contact Type', K.sel('type', TYPES, c ? c.type : (S.cat || ''), 'Select', c && c.src ? 'disabled' : ''), true) + F('Full Name', K.inp('name', c ? c.name : ''), true) + F('Foreign Name', K.inp('foreign', c ? c.foreign : '')) +
      G(F('Company Name', K.inp('company', c ? c.company : '', 'text', 'list="cb-cos" autocomplete="off"')), F('Job Title', K.inp('job', c ? c.job : ''))) + '<datalist id="cb-cos">' + companies().map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' +
      grp('phone', 'Phone Number', c && c.phones) + grp('email', 'Email', c && c.emails) + grp('url', 'URL', c && c.urls) + grp('date', 'Date', c && c.dates) + grp('addr', 'Address', c && c.addrs) +
      F('Quick Note', K.ta('note', c ? c.note : '')),
      function (md) {
        if (!val(md, 'type')) return 'Choose the contact type'; if (!val(md, 'name')) return 'Enter the full name';
        var ph = rowsOf(md, 'phone'); if (!ph.some(function (r) { return rv(r, 'phNum'); })) return 'Add at least one phone number';
        for (var i = 0; i < ph.length; i++) { var n = rv(ph[i], 'phNum'); if (n && !rv(ph[i], 'phType')) return 'Choose the type for each phone number'; if (n && !/^[\d\s()-]{5,}$/.test(n)) return 'Check the phone number: digits only'; }
        var em = rowsOf(md, 'email'); for (var j = 0; j < em.length; j++) { var v = rv(em[j], 'emV'); if (v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return 'Check the email address'; }
        var ad = rowsOf(md, 'addr'); for (var k = 0; k < ad.length; k++) { var la = rv(ad[k], 'adLat'), lo = rv(ad[k], 'adLng'); if ((la === '') !== (lo === '')) return 'Enter both latitude and longitude, or neither'; }
        return true;
      },
      function (md) {
        var y = {
          type: val(md, 'type') || (c && c.type), name: val(md, 'name'), foreign: val(md, 'foreign'), company: val(md, 'company'), job: val(md, 'job'), note: val(md, 'note'),
          phones: rowsOf(md, 'phone').map(function (r) { return { type: rv(r, 'phType'), code: rv(r, 'phCode'), num: rv(r, 'phNum') }; }).filter(function (p) { return p.num; }),
          emails: rowsOf(md, 'email').map(function (r) { return { type: rv(r, 'emType') || 'Work', v: rv(r, 'emV') }; }).filter(function (e) { return e.v; }),
          urls: rowsOf(md, 'url').map(function (r) { return rv(r, 'urlV'); }).filter(Boolean),
          dates: rowsOf(md, 'date').map(function (r) { return { type: rv(r, 'dtType') || 'Other', v: rv(r, 'dtV') }; }).filter(function (d) { return d.v; }),
          addrs: rowsOf(md, 'addr').map(function (r) { return { type: rv(r, 'adType') || 'Office', country: rv(r, 'adCountry'), addr: rv(r, 'adV'), lat: rv(r, 'adLat'), lng: rv(r, 'adLng') }; }).filter(function (a) { return a.addr || a.country || a.lat; })
        };
        if (c && c.src) { delete y.type; meta(c.id).over = y; }
        else if (c) Object.assign(CB().items.find(function (x) { return x.id === c.id; }), y);
        else { y.id = nid(); y.by = X.me(); y.created = X.today(); y.fav = false; y.calls = []; y.coOf = X.co(); CB().items.push(y); S.sel = y.id; S.tab = 'det'; }
        K.audit && K.audit('Contact book: ' + (c ? 'edited ' + c.id : 'added ' + y.id)); K.save(); rr(); K.toast(c ? 'Contact saved' : 'Contact added');
      }, c ? 'Save' : 'Add');
    md.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cb-add]'); if (a) { var box = q(md, '[data-cb-rows="' + a.dataset.cbAdd + '"]'), w = document.createElement('div'); w.innerHTML = GROUPS[a.dataset.cbAdd](null); box.appendChild(w.firstElementChild); K.enhance(box); md.cxChk(); return; }
      var d = e.target.closest('[data-cb-del]'); if (d) { var r = d.closest('.cx-row'), bx = r.parentNode; if (bx.children.length > 1) r.remove(); else qa(r, 'input,select,textarea').forEach(function (x) { if (x.name !== 'phCode') x.value = ''; }); K.enhance(md); md.cxChk(); return; }
      var m = e.target.closest('[data-cb-map]'); if (m) { var b2 = m.closest('.cb-adb'); ['adLat', 'adLng'].forEach(function (n, i) { var e = q(b2, '[name="' + n + '"]'); e.value = (i ? -10.80 : 6.30) + Math.random() * 0.05; e.value = (+e.value).toFixed(5); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); K.enhance(b2); md.cxChk(); }
    });
  }
  function callForm(c) {
    var now = new Date().toTimeString().slice(0, 5);
    X.form('Add Call Log', '<p class="cx-hint cb-cfor">' + X.av(c.name, 'xs') + esc(c.name) + (phone(c) ? ' · ' + esc(phone(c)) : '') + '</p>' +
      G(F('Date', K.inp('date', X.today(), 'date', 'max="' + X.today() + '"'), true), F('Time', K.inp('time', now, 'time'), true)) + G(F('Call Type', K.sel('dir', ['Outgoing', 'Incoming', 'Missed'], '', 'Select'), true), F('Duration (minutes)', K.inp('dur', '', 'number', 'min="0"'))) + F('Note', K.ta('note', '')),
      function (md) { if (!val(md, 'date') || !val(md, 'time')) return 'Enter the date and time'; if (val(md, 'date') > X.today()) return 'The date cannot be in the future'; if (!val(md, 'dir')) return 'Choose the call type'; if (val(md, 'dur') !== '' && +val(md, 'dur') < 0) return 'Check the duration'; return true; },
      function (md) {
        var l = { id: 'CL-' + Date.now(), date: val(md, 'date'), time: val(md, 'time'), dir: val(md, 'dir'), dur: val(md, 'dir') === 'Missed' ? 0 : +val(md, 'dur') || 0, note: val(md, 'note'), by: X.me() };
        if (c.src) { var m = meta(c.id); (m.calls = m.calls || []).push(l); } else { var x = CB().items.find(function (i) { return i.id === c.id; }); (x.calls = x.calls || []).push(l); }
        S.sel = c.id; S.tab = 'call'; K.save(); rr(); K.toast('Call log added');
      }, 'Add');
  }

  /* ---------- import / export (CSV) ---------- */
  var COLS = ['Type', 'Full name', 'Foreign name', 'Company', 'Job title', 'Phone', 'Email', 'Address', 'Country', 'Latitude', 'Longitude', 'Note'];
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  A.cbExport = function () {
    var l = list(); if (!l.length) { K.toast('No contacts to export', true); return; }
    var rows = [COLS].concat(l.map(function (c) { var a = (c.addrs || [])[0] || {}; return [c.type, c.name, c.foreign, c.company, c.job, phone(c), ((c.emails || [])[0] || {}).v, a.addr, a.country, a.lat, a.lng, c.note]; }));
    var blob = new Blob(['\ufeff' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n')], { type: 'text/csv' }), u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = 'Contacts ' + (S.cat || 'All') + ' ' + X.today() + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
    K.toast(l.length + ' contact' + (l.length === 1 ? '' : 's') + ' exported');
  };
  function parseCsv(t) {
    var out = [], row = [], cell = '', qd = false;
    for (var i = 0; i < t.length; i++) { var ch = t[i];
      if (qd) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else qd = false; } else cell += ch; }
      else if (ch === '"') qd = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; } else cell += ch; }
    if (cell || row.length) { row.push(cell); out.push(row); } return out.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
  }
  A.cbImport = function () {
    K.modal('Import Contact', '<div class="cpx-fb cx-fb2"><p class="hx-help">Choose a CSV file with these columns: ' + esc(COLS.join(', ')) + '. Full name and phone are needed on each row. Use Export Contact to get a sample file.</p>' + F('CSV file', K.fileInp('csv', '')) + '<div id="cb-imp"></div></div>',
      '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok" disabled>Import</button>');
    var md = K.MD; q(md, '.hx-modal').classList.add('apx-m', 'cx-m', 'cpx-form'); var rows = [];
    var inp = q(md, '[name="csv"]'); inp.removeAttribute('data-act');
    inp.addEventListener('click', function () {
      var pk = document.createElement('input'); pk.type = 'file'; pk.accept = '.csv,text/csv';
      pk.onchange = function () {
        var f = pk.files[0]; if (!f) return; inp.value = f.name; K.enhance(md);
        f.text().then(function (t) {
          var r = parseCsv(t.replace(/^\ufeff/, '')), h = (r.shift() || []).map(function (x) { return K.norm(x); }), ix = function (n) { return h.indexOf(K.norm(n)); };
          rows = r.map(function (x) { var g = function (n) { var i = ix(n); return i >= 0 ? String(x[i] || '').trim() : ''; }; return { type: TYPES.indexOf(g('Type')) >= 0 ? g('Type') : 'Other', name: g('Full name'), foreign: g('Foreign name'), company: g('Company'), job: g('Job title'), phone: g('Phone'), email: g('Email'), addr: g('Address'), country: g('Country'), lat: g('Latitude'), lng: g('Longitude'), note: g('Note') }; });
          var ok = rows.filter(function (x) { return x.name && x.phone; }), bad = rows.length - ok.length; rows = ok;
          q(md, '#cb-imp').innerHTML = '<div class="cb-impr"><b>' + ok.length + '</b> contact' + (ok.length === 1 ? '' : 's') + ' ready to import' + (bad ? '<span class="hx-err">' + bad + ' row' + (bad === 1 ? '' : 's') + ' skipped: full name or phone missing</span>' : '') + '</div>';
          q(md, '[data-act="mok"]').disabled = !ok.length;
        });
      }; pk.click();
    });
    K.UI.mok = function () {
      rows.forEach(function (x) { var m = /^(\+\d{1,3})\s*(.*)$/.exec(x.phone); CB().items.push({ id: nid(), type: x.type, name: x.name, foreign: x.foreign, company: x.company, job: x.job, phones: [{ type: 'Mobile', code: m ? m[1] : '+231', num: m ? m[2] : x.phone }], emails: x.email ? [{ type: 'Work', v: x.email }] : [], urls: [], dates: [], addrs: x.addr || x.country ? [{ type: 'Office', country: x.country, addr: x.addr, lat: x.lat, lng: x.lng }] : [], note: x.note, fav: false, by: X.me(), created: X.today(), calls: [], coOf: X.co() }); });
      K.audit && K.audit('Contact book: imported ' + rows.length); K.save(); rr(); K.toast(rows.length + ' contact' + (rows.length === 1 ? '' : 's') + ' imported');
    };
  };
})();
