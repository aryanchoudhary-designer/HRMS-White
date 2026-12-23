/* Admin Expenses → Facilities: inventory (mess items, toiletries, cleaning), stock in and issue, the mess menu, meals served
   and toiletry issues. Connected to Admin Expenses: every stock purchase is an expense (Pending, paid by the company),
   and anything charged to an employee is a recovery. It only fills the Facilities section drawn by hx.js. */
(function () {
  'use strict';
  var K = window.__HXK; if (!K) { console.error('[Facilities] core not loaded'); return; }
  var A = K.ACTIONS, C = K.CHANGES, I = K.INPUTS, esc = K.esc;
  function q(r, s) { return r ? r.querySelector(s) : null; }
  function qa(r, s) { return r ? [].slice.call(r.querySelectorAll(s)) : []; }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
  function today() { return K.iso(K.today()); }
  function usd(v) { return K.money(Math.round((+v || 0) * 100) / 100); }
  function chip(t, c) { return '<span class="hx-chip ' + (c || 'c-gray') + '">' + esc(t) + '</span>'; }
  function day(n) { var d = new Date(K.today()); d.setDate(d.getDate() + n); return K.iso(d); }
  function companies() { return window.HXCO ? window.HXCO.list() : K.M.companies; }
  function coOk(n) { return !window.HXCO || window.HXCO.ok(n); }
  var CATS = ['Mess', 'Toiletries', 'Cleaning'], MEALS = ['Breakfast', 'Lunch', 'Dinner'], DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  /* ---------- data, kept with the rest of the add-on data ---------- */
  function FD() {
    var D = K.DB; if (D.fac) return D.fac;
    var co = (companies()[0]) || 'Liberia Steel Works', it = function (id, name, cat, unit, qty, re, cost, loc) { return { id: id, name: name, cat: cat, unit: unit, qty: qty, reorder: re, cost: cost, loc: loc, company: co }; };
    D.fac = { seq: 12, items: [
      it('FI-0001', 'Rice (50 kg bag)', 'Mess', 'bag', 14, 6, 38, 'Kitchen store'), it('FI-0002', 'Cooking oil (20 L)', 'Mess', 'can', 3, 4, 42, 'Kitchen store'),
      it('FI-0003', 'Sugar (25 kg bag)', 'Mess', 'bag', 5, 2, 30, 'Kitchen store'), it('FI-0004', 'Eggs (tray of 30)', 'Mess', 'tray', 0, 10, 6.5, 'Kitchen store'),
      it('FI-0005', 'Bath soap', 'Toiletries', 'piece', 120, 50, 0.6, 'Main store'), it('FI-0006', 'Toothpaste', 'Toiletries', 'tube', 40, 30, 1.2, 'Main store'),
      it('FI-0007', 'Toilet paper', 'Toiletries', 'roll', 22, 60, 0.45, 'Main store'), it('FI-0008', 'Shampoo', 'Toiletries', 'bottle', 18, 15, 2.1, 'Main store'),
      it('FI-0009', 'Laundry detergent (5 kg)', 'Cleaning', 'bag', 9, 4, 11, 'Main store'), it('FI-0010', 'Floor cleaner (5 L)', 'Cleaning', 'can', 2, 3, 7.5, 'Main store')],
      moves: [
        { id: 'FM-0001', item: 'FI-0001', kind: 'in', qty: 10, cost: 38, date: day(-12), vendor: 'Monrovia Wholesale', company: co, by: 'Sanya Patel (HR)' },
        { id: 'FM-0002', item: 'FI-0001', kind: 'out', qty: 4, date: day(-6), to: 'Kitchen', note: 'Weekly mess use', company: co, by: 'Sanya Patel (HR)' },
        { id: 'FM-0003', item: 'FI-0005', kind: 'out', qty: 12, date: day(-3), to: 'Room', room: 'Staff block B, room 12', company: co, by: 'Sanya Patel (HR)' }],
      menu: { Monday: ['Bread, eggs, tea', 'Jollof rice, chicken', 'Rice, potato greens'], Tuesday: ['Porridge, fruit', 'Rice, cassava leaf, fish', 'Fufu, pepper soup'], Wednesday: ['Bread, beans, tea', 'Rice, palm butter', 'Rice, chicken stew'], Thursday: ['Oats, banana', 'Rice, okra soup', 'Spaghetti, meat sauce'], Friday: ['Bread, eggs, coffee', 'Fried rice, fish', 'Rice, beef stew'], Saturday: ['Pancakes, tea', 'Rice, groundnut soup', 'Dumboy, soup'], Sunday: ['Bread, sardines, tea', 'Rice, roast chicken', 'Rice, bitter ball'] },
      meals: [{ id: 'ML-0001', date: day(-1), meal: 'Lunch', served: 86, company: co }, { id: 'ML-0002', date: day(-1), meal: 'Dinner', served: 64, company: co }, { id: 'ML-0003', date: today(), meal: 'Breakfast', served: 71, company: co }] };
    K.save(); return D.fac;
  }
  function nid(p) { var f = FD(); f.seq = (f.seq || 0) + 1; return p + '-' + String(f.seq).padStart(4, '0'); }
  function item(id) { return FD().items.find(function (x) { return x.id === id; }); }
  function stat(x) { return x.qty <= 0 ? ['Out of stock', 'c-red'] : x.qty <= x.reorder ? ['Low stock', 'c-amber'] : ['In stock', 'c-green']; }
  function emps() { return (K.DB.employees || []).map(function (e) { return [e.id, e.name + ' · ' + e.id]; }); }
  function ename(id) { var e = (K.DB.employees || []).find(function (x) { return x.id === id; }); return e ? e.name : id; }
  function rooms() { return (K.DB.assets || []).filter(function (a) { return a.category === 'Immovable' && a.type === 'Unit / Room' || /room/i.test(a.desc || ''); }).map(function (a) { return a.desc || a.tag; }); }
  /* Admin Expenses records, in the same shape the Expenses list reads */
  function expId() { var s = K.DB.seq; s.EXPA = (s.EXPA || 0) + 1; return 'EXP-' + String(s.EXPA).padStart(4, '0'); }
  function addExpense(m, x) {
    var r = { id: expId(), forT: 'External', who: '', whoName: 'Facilities · ' + (m.vendor || 'Vendor'), company: m.company, person: { name: m.vendor || 'Vendor', type: 'Vendor', org: m.vendor || '', phone: '', purpose: 'Facilities stock' }, name: x.name + ' × ' + m.qty + ' ' + x.unit, type: 'Facilities · ' + x.cat, amount: Math.round(m.qty * m.cost * 100) / 100, currency: 'USD', pay: 'Bank transfer', covered: 'Company', receipt: m.bill || '', refund: 0, rcType: '', rcWho: '', rcOn: '', approval: 'Pending', date: m.date, note: 'Stock in ' + m.id, linked: 'Facilities · ' + m.id };
    K.DB.expenses.push(r); m.expense = r.id; return r;
  }
  function addRecovery(m, x) {
    var amt = Math.round(m.qty * (x.cost || 0) * 100) / 100; if (!(amt > 0)) return null;
    var r = { id: K.next('REC'), who: m.emp, amount: amt, reason: 'Facilities: ' + x.name + ' × ' + m.qty, source: m.id, approvedBy: '', method: 'Payroll deduction', status: 'Pending' };
    K.DB.recov = K.DB.recov || []; K.DB.recov.push(r); m.recovery = r.id; return r;
  }

  /* ---------- the page ---------- */
  var S = { tab: 'inv', q: '', cat: '' };
  function sec(title, tools, html, tabsH) { return '<section class="hx-sec fac-sec" data-list="Facilities"><div class="hx-sec-h"><p class="hx-sec-t">' + title + '</p>' + (tabsH || '') + '</div><div class="hx-sec-b">' + (tools ? '<div class="hx-toolbar">' + tools + '</div>' : '') + html + '</div></section>'; }
  function tabs() { var f = FD(), low = f.items.filter(function (x) { return coOk(x.company) && x.qty <= x.reorder; }).length; return '<div class="hx-tabs" role="tablist">' + [['inv', 'Inventory' + (low ? ' · ' + low + ' low' : '')], ['mess', 'Mess & menu'], ['toi', 'Toiletries']].map(function (t) { var on = t[0] === S.tab; return '<button type="button" role="tab" aria-selected="' + on + '" class="hx-tab' + (on ? ' on' : '') + '" data-act="facTab" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>'; }
  function table(h, rows) { return '<table class="hx-table"><thead><tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>'; }
  function dots(act, id) { return '<td><button class="hx-dots" data-act="' + act + '" data-id="' + esc(id) + '" aria-label="Actions">&middot;&middot;&middot;</button></td>'; }
  function none(t) { return '<div class="hx-empty">' + esc(t) + '</div>'; }
  function search(ph) { return '<input class="hx-input" type="search" placeholder="' + ph + '" value="' + esc(S.q) + '" data-inp="facQ" aria-label="' + ph + '">'; }
  function inv() {
    var nq = K.norm(S.q), l = FD().items.filter(function (x) { return coOk(x.company) && (!S.cat || x.cat === S.cat) && (!nq || K.norm(x.id + ' ' + x.name + ' ' + x.loc).indexOf(nq) >= 0); });
    var tools = search('Search item, ID or store') + '<select class="hx-select" data-chg="facCat" aria-label="Category">' + K.opts(CATS, S.cat, 'All categories') + '</select>' + (window.HXCO ? window.HXCO.sel() : '');
    return sec('Facilities', tools, l.length ? table(['Item ID', 'Item', 'Category', 'Store', 'In stock', 'Reorder at', 'Unit cost', 'Status', ''], l.map(function (x) { var s = stat(x); return '<tr class="click" data-act="facView" data-id="' + x.id + '"><td>' + x.id + '</td><td><b>' + esc(x.name) + '</b></td><td>' + esc(x.cat) + '</td><td>' + esc(x.loc) + '</td><td>' + x.qty + ' ' + esc(x.unit) + (x.qty === 1 ? '' : 's') + '</td><td>' + x.reorder + '</td><td>' + usd(x.cost) + '</td><td>' + chip(s[0], s[1]) + '</td>' + dots('facMenu', x.id) + '</tr>'; })) : none('No item matches. Add one with + Add item.'), tabs());
  }
  function mess() {
    var f = FD(), menu = '<div class="fac-menu"><div class="fac-mh"><span></span>' + MEALS.map(function (m) { return '<b>' + m + '</b>'; }).join('') + '<span></span></div>' + DAYS.map(function (d) { var r = f.menu[d] || ['', '', '']; return '<div class="fac-mr"><b>' + d + '</b>' + r.map(function (x) { return '<span>' + esc(x || '-') + '</span>'; }).join('') + '<button type="button" class="fac-pen" data-act="facMenuDay" data-id="' + d + '" aria-label="Edit ' + d + ' menu"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/></svg></button></div>'; }).join('') + '</div>';
    var ml = f.meals.filter(function (m) { return coOk(m.company); }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var used = f.moves.filter(function (m) { return m.kind === 'out' && m.to === 'Kitchen' && coOk(m.company); });
    return sec('Facilities', '', '<p class="hx-sub fac-h">This week\'s menu</p>' + menu +
      '<div class="fac-2"><div><div class="fac-sh"><p class="hx-sub">Meals served</p><button type="button" class="hx-btn sm" data-act="facMeal">+ Log meals</button></div>' + (ml.length ? table(['Date', 'Meal', 'Served'], ml.slice(0, 8).map(function (m) { return '<tr><td>' + K.fmt(m.date) + '</td><td>' + esc(m.meal) + '</td><td>' + m.served + ' people</td></tr>'; })) : none('No meals logged yet.')) + '</div>' +
      '<div><div class="fac-sh"><p class="hx-sub">Stock used by the kitchen</p><button type="button" class="hx-btn sm" data-act="facIssue" data-v="Kitchen">+ Issue to kitchen</button></div>' + (used.length ? table(['Date', 'Item', 'Quantity'], used.slice().reverse().slice(0, 8).map(function (m) { var x = item(m.item) || {}; return '<tr><td>' + K.fmt(m.date) + '</td><td>' + esc(x.name || m.item) + '</td><td>' + m.qty + ' ' + esc(x.unit || '') + '</td></tr>'; })) : none('Nothing issued to the kitchen yet.')) + '</div></div>', tabs());
  }
  function toi() {
    var nq = K.norm(S.q), l = FD().moves.filter(function (m) { var x = item(m.item) || {}; return m.kind === 'out' && x.cat === 'Toiletries' && coOk(m.company) && (!nq || K.norm([x.name, m.room, ename(m.emp)].join(' ')).indexOf(nq) >= 0); }).slice().reverse();
    return sec('Facilities', search('Search item, room or employee'), l.length ? table(['Issue ID', 'Date', 'Item', 'Quantity', 'Given to', 'Charged to employee'], l.map(function (m) { var x = item(m.item) || {}; return '<tr><td>' + m.id + '</td><td>' + K.fmt(m.date) + '</td><td><b>' + esc(x.name || m.item) + '</b></td><td>' + m.qty + ' ' + esc(x.unit || '') + '</td><td>' + esc(m.to === 'Employee' ? ename(m.emp) : m.to === 'Room' ? m.room : m.to) + '</td><td>' + (m.recovery ? chip('Yes · ' + m.recovery, 'c-amber') : chip('No', 'c-gray')) + '</td></tr>'; })) : none('No toiletries issued yet. Use + Issue toiletries.'), tabs());
  }
  function page(root) {
    var ph = qa(root, 'section.hx-sec').find(function (s) { return txt(q(s, '.hx-sec-t')) === 'Facilities' && !s.classList.contains('fac-sec'); }); if (!ph) return;
    var w = document.createElement('div'); w.innerHTML = S.tab === 'mess' ? mess() : S.tab === 'toi' ? toi() : inv(); ph.replaceWith(w.firstElementChild);
    var act = q(root, '.hx-head .hx-actions'); if (!act) { var h = q(root, '.hx-head'); if (h) { act = document.createElement('div'); act.className = 'hx-actions'; h.appendChild(act); } }
    if (act && !q(act, '[data-act^="fac"]')) act.innerHTML = S.tab === 'toi' ? '<button class="hx-btn pri" data-act="facIssue" data-v="Toiletries">+ Issue toiletries</button>' : S.tab === 'mess' ? '<button class="hx-btn pri" data-act="facMeal">+ Log meals</button>' : '<button class="hx-btn" data-act="facNew">+ Add item</button><button class="hx-btn pri" data-act="facIn">+ Stock in</button>';
    K.enhance && K.enhance(root);
  }
  function onFac() { return /^#\/admin-expenses\/facilities/.test(location.hash); }
  A.facTab = function (b) { S.tab = b.dataset.v; S.q = ''; K.render(); };
  C.facCat = function (t) { S.cat = t.value; K.render(); };
  I.facQ = function (t) { var p = t.selectionStart; S.q = t.value; K.render(); var n = K.ROOT && q(K.ROOT, '[data-inp="facQ"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } };

  /* ---------- forms: the app's own fields, normal form width, Submit only when ready ---------- */
  function val(md, n) { var e = q(md, '[name="' + n + '"]'); return e ? String(e.value || '').trim() : ''; }
  function form(title, sub, body, ready, save, okLabel) {
    K.modal(esc(title), (sub ? '<p class="cpx-sub">' + esc(sub) + '</p>' : '') + body + '<span class="hx-err" data-err="fac"></span>', '<button class="hx-btn" data-act="mclose">Cancel</button><button class="hx-btn pri" data-act="mok">' + (okLabel || 'Submit') + '</button>');
    var md = K.MD, m = q(md, '.hx-modal'); m.classList.add('apx-m', 'fac-m'); m.dataset.ux2 = '1';
    function chk() { var r = ready(md), b = q(md, '[data-act="mok"]'); if (b) { b.disabled = r !== true; b.title = r === true ? '' : r; } }
    md.addEventListener('input', chk); md.addEventListener('change', function () { setTimeout(chk, 0); });
    K.UI.mok = function () { K.clearErr(md); var r = ready(md); if (r !== true) { K.setErr(md, 'fac', r); return false; } return save(md); };
    K.enhance(m); chk(); return md;
  }
  function itemOpts(cat) { return FD().items.filter(function (x) { return coOk(x.company) && (!cat || x.cat === cat); }).map(function (x) { return [x.id, x.name + ' · ' + x.qty + ' ' + x.unit + ' left']; }); }
  function G(a, b) { return '<div class="hx-grid2">' + a + b + '</div>'; }

  A.facNew = function (b) { itemForm(null); };
  function itemForm(x) {
    form(x ? 'Edit item' : 'Add item', x ? x.id : '', K.field('Item name', K.inp('fName', x ? x.name : ''), true) + G(K.field('Category', K.sel('fCat', CATS, x ? x.cat : '', 'Select'), true), K.field('Unit', K.inp('fUnit', x ? x.unit : '', 'text', 'placeholder=" "'), true)) +
      G(K.field('Store', K.sel('fLoc', ['Kitchen store', 'Main store', 'Staff block store'], x ? x.loc : '', 'Select'), true), K.field('Reorder at', K.inp('fRe', x ? x.reorder : '', 'number', 'min="0"'), true)) +
      G(K.field('Unit cost (USD)', K.inp('fCost', x ? x.cost : '', 'number', 'min="0" step="0.01"'), true), K.field('Company', K.sel('fCo', companies(), x ? x.company : (window.HXCO && window.HXCO.v) || '', 'Select'), true)) + (x ? '' : K.field('Opening stock', K.inp('fQty', '0', 'number', 'min="0"'))),
      function (md) { if (!val(md, 'fName')) return 'Enter the item name'; if (!val(md, 'fCat')) return 'Choose the category'; if (!val(md, 'fUnit')) return 'Enter the unit, e.g. bag or piece'; if (!val(md, 'fLoc')) return 'Choose the store'; if (val(md, 'fRe') === '' || +val(md, 'fRe') < 0) return 'Enter the reorder level'; if (!(+val(md, 'fCost') >= 0) || val(md, 'fCost') === '') return 'Enter the unit cost'; if (!val(md, 'fCo')) return 'Choose the company'; return true; },
      function (md) {
        var y = x || { id: nid('FI'), qty: +val(md, 'fQty') || 0 }; Object.assign(y, { name: val(md, 'fName'), cat: val(md, 'fCat'), unit: val(md, 'fUnit'), loc: val(md, 'fLoc'), reorder: +val(md, 'fRe'), cost: +val(md, 'fCost'), company: val(md, 'fCo') });
        if (!x) FD().items.push(y); K.audit && K.audit((x ? 'Edited' : 'Added') + ' facility item ' + y.id); K.save(); K.render(); K.toast(x ? 'Item saved' : 'Item added');
      }, x ? 'Save' : 'Add item');
  }
  A.facIn = function (b) { stockIn(b && b.dataset && b.dataset.id); };
  function stockIn(id) {
    var md = form('Stock in', 'A purchase. It is added to Admin Expenses for approval.', K.field('Item', K.sel('sItem', itemOpts(), id || '', 'Select'), true) + G(K.field('Quantity', K.inp('sQty', '', 'number', 'min="1"'), true), K.field('Unit cost (USD)', K.inp('sCost', id ? item(id).cost : '', 'number', 'min="0" step="0.01"'), true)) +
      '<div class="fac-tot" id="fac-tot"></div>' + G(K.field('Purchase date', K.inp('sDate', today(), 'date', 'max="' + today() + '"'), true), K.field('Vendor', K.inp('sVen', ''), true)) + K.field('Bill / receipt', K.fileInp ? K.fileInp('sBill', '') : K.inp('sBill', '')),
      function (md) { tot(md); if (!val(md, 'sItem')) return 'Choose the item'; if (!(+val(md, 'sQty') > 0)) return 'Enter the quantity'; if (val(md, 'sCost') === '' || +val(md, 'sCost') < 0) return 'Enter the unit cost'; if (!val(md, 'sDate')) return 'Enter the purchase date'; if (val(md, 'sDate') > today()) return 'The date cannot be in the future'; if (!val(md, 'sVen')) return 'Enter the vendor'; return true; },
      function (md) {
        var x = item(val(md, 'sItem')), m = { id: nid('FM'), item: x.id, kind: 'in', qty: +val(md, 'sQty'), cost: +val(md, 'sCost'), date: val(md, 'sDate'), vendor: val(md, 'sVen'), bill: val(md, 'sBill'), company: x.company, by: (K.ME && K.ME.name) || 'HR' };
        x.qty += m.qty; x.cost = m.cost; FD().moves.push(m); var e = addExpense(m, x); K.audit && K.audit('Stock in ' + m.id + ', expense ' + e.id); K.save(); K.render(); K.toast(m.qty + ' ' + x.unit + (m.qty === 1 ? '' : 's') + ' added · expense ' + e.id + ' sent for approval');
      }, 'Add stock');
    q(md, '[name="sItem"]').addEventListener('change', function (e) { var x = item(e.target.value); if (x) { var c = q(md, '[name="sCost"]'); if (!c.value) c.value = x.cost; } tot(md); });
  }
  function tot(md) { var t = q(md, '#fac-tot'); if (!t) return; var n = (+val(md, 'sQty') || 0) * (+val(md, 'sCost') || 0); t.innerHTML = n > 0 ? '<span>Total</span><b>' + usd(n) + '</b>' : ''; t.hidden = !(n > 0); }
  A.facIssue = function (b) { issue(b && b.dataset && b.dataset.id, b && b.dataset && b.dataset.v); };
  function issue(id, mode) {
    var cat = mode === 'Toiletries' ? 'Toiletries' : mode === 'Kitchen' ? 'Mess' : '', to = mode === 'Kitchen' ? 'Kitchen' : '';
    var md = form(mode === 'Toiletries' ? 'Issue toiletries' : mode === 'Kitchen' ? 'Issue to kitchen' : 'Issue stock', 'Stock goes out of the store. Charge it to the employee to add a recovery.', K.field('Item', K.sel('iItem', itemOpts(cat), id || '', 'Select'), true) + G(K.field('Quantity', K.inp('iQty', '', 'number', 'min="1"'), true), K.field('Date', K.inp('iDate', today(), 'date', 'max="' + today() + '"'), true)) +
      K.field('Given to', K.sel('iTo', ['Kitchen', 'Room', 'Employee'], to, 'Select'), true) + '<div id="fac-to"></div>' + K.field('Note', K.inp('iNote', '')),
      function (md) {
        var x = item(val(md, 'iItem')), n = +val(md, 'iQty'); if (!x) return 'Choose the item'; if (!(n > 0)) return 'Enter the quantity'; if (n > x.qty) return 'Only ' + x.qty + ' ' + x.unit + ' left in stock'; if (!val(md, 'iDate')) return 'Enter the date'; if (val(md, 'iDate') > today()) return 'The date cannot be in the future';
        var t = val(md, 'iTo'); if (!t) return 'Choose who it is given to'; if (t === 'Room' && !val(md, 'iRoom')) return 'Choose the room'; if (t === 'Employee' && !val(md, 'iEmp')) return 'Choose the employee'; return true;
      },
      function (md) {
        var x = item(val(md, 'iItem')), t = val(md, 'iTo'), m = { id: nid('FM'), item: x.id, kind: 'out', qty: +val(md, 'iQty'), date: val(md, 'iDate'), to: t, room: t === 'Room' ? val(md, 'iRoom') : '', emp: t === 'Employee' ? val(md, 'iEmp') : '', note: val(md, 'iNote'), company: x.company, by: (K.ME && K.ME.name) || 'HR' };
        x.qty -= m.qty; FD().moves.push(m); var r = t === 'Employee' && val(md, 'iCharge') === 'Yes' ? addRecovery(m, x) : null;
        K.audit && K.audit('Issued ' + m.id); K.save(); K.render(); K.toast(m.qty + ' ' + x.unit + (m.qty === 1 ? '' : 's') + ' issued' + (r ? ' · recovery ' + r.id + ' added' : ''));
      }, 'Issue');
    function draw() {
      var b = q(md, '#fac-to'), t = val(md, 'iTo');
      b.innerHTML = t === 'Room' ? K.field('Room', K.sel('iRoom', rooms(), '', 'Select'), true) : t === 'Employee' ? G(K.field('Employee', K.sel('iEmp', emps(), '', 'Select'), true), K.field('Charge to the employee', K.sel('iCharge', ['No', 'Yes'], 'No'), true)) + '<p class="hx-help fac-rh">Yes adds a recovery in Admin Expenses at the item\'s unit cost, taken from payroll.</p>' : '';
      K.enhance(md);
    }
    q(md, '[name="iTo"]').addEventListener('change', draw); draw();
  }
  A.facMeal = function () {
    form('Log meals', 'How many people ate at the mess.', G(K.field('Date', K.inp('mDate', today(), 'date', 'max="' + today() + '"'), true), K.field('Meal', K.sel('mMeal', MEALS, '', 'Select'), true)) + G(K.field('People served', K.inp('mN', '', 'number', 'min="1"'), true), K.field('Company', K.sel('mCo', companies(), (window.HXCO && window.HXCO.v) || '', 'Select'), true)),
      function (md) { if (!val(md, 'mDate')) return 'Enter the date'; if (val(md, 'mDate') > today()) return 'The date cannot be in the future'; if (!val(md, 'mMeal')) return 'Choose the meal'; if (!(+val(md, 'mN') > 0)) return 'Enter how many people ate'; if (!val(md, 'mCo')) return 'Choose the company'; return true; },
      function (md) { FD().meals.push({ id: nid('ML'), date: val(md, 'mDate'), meal: val(md, 'mMeal'), served: +val(md, 'mN'), company: val(md, 'mCo') }); K.save(); K.render(); K.toast('Meals logged'); }, 'Log meals');
  };
  A.facMenuDay = function (b) {
    var d = b.dataset.id, r = FD().menu[d] || ['', '', ''];
    form(d + ' menu', 'What the mess serves on ' + d + '.', MEALS.map(function (m, n) { return K.field(m, K.inp('md' + n, r[n] || '')); }).join(''),
      function () { return true; }, function (md) { FD().menu[d] = MEALS.map(function (m, n) { return val(md, 'md' + n); }); K.save(); K.render(); K.toast(d + ' menu saved'); }, 'Save');
  };
  A.facMenu = function (b, e) {
    if (e) e.stopPropagation(); var x = item(b.dataset.id); if (!x) return;
    K.menu(b, [{ label: 'View', fn: function () { view(x); } }, { label: 'Stock in', fn: function () { stockIn(x.id); } }, { label: 'Issue', fn: function () { issue(x.id, x.cat === 'Toiletries' ? 'Toiletries' : ''); } }, { label: 'Edit', fn: function () { itemForm(x); } }]);
  };
  A.facView = function (b) { var x = item(b.dataset.id); if (x) view(x); };
  function view(x) {
    var s = stat(x), mv = FD().moves.filter(function (m) { return m.item === x.id; }).slice().reverse();
    K.modal(esc(x.name), '<p class="cpx-sub">' + esc(x.id + ' · ' + x.cat + ' · ' + x.loc) + '</p><div class="apx-st"><div><b>' + x.qty + '</b><span>In stock (' + esc(x.unit) + ')</span></div><div><b>' + x.reorder + '</b><span>Reorder at</span></div><div><b>' + usd(x.cost) + '</b><span>Unit cost</span></div></div><p class="fac-vs">' + chip(s[0], s[1]) + '</p>' +
      '<p class="hx-sub apx-hs">Stock movements</p>' + (mv.length ? '<div class="apx-hl">' + mv.map(function (m) { var inn = m.kind === 'in'; return '<div class="apx-hc fac-mv"><div class="apx-hc-h"><span><b>' + (inn ? 'Stock in · ' : 'Issued · ') + m.qty + ' ' + esc(x.unit) + '</b><small>' + esc(m.id + ' · ' + K.fmt(m.date) + (inn ? ' · ' + (m.vendor || '') : ' · ' + (m.to === 'Employee' ? ename(m.emp) : m.to === 'Room' ? m.room : m.to))) + '</small></span>' + (inn ? (m.expense ? chip('Expense ' + m.expense, 'c-blue') : chip('Purchase', 'c-blue')) : m.recovery ? chip('Recovery ' + m.recovery, 'c-amber') : chip('Out', 'c-gray')) + '</div></div>'; }).join('') + '</div>' : '<p class="ux2-none">No movement yet.</p>'),
      '<button class="hx-btn" data-act="mclose">Close</button><button class="hx-btn pri" data-act="mok">Stock in</button>');
    var m = q(K.MD, '.hx-modal'); m.classList.add('apx-m', 'apx-hm'); K.UI.mok = function () { setTimeout(function () { stockIn(x.id); }, 0); };
  }

  var T = 0; new MutationObserver(function () { if (!onFac() || !K.ROOT) return; clearTimeout(T); T = setTimeout(function () { try { page(K.ROOT); } catch (e) { console.error('[Facilities]', e); } }, 0); }).observe(document.body, { childList: true, subtree: true });
})();
