/* Fields that depend on another one stay off until that one is chosen, in every form of the add-on pages:
   company first, then vacancy and candidate; country, company, site, department, sub-department; company, department, employee.
   The forms fill and clear their own lists; this only switches the fields on and off. */
(function () {
  'use strict';
  function c(n) { return '[data-chg="' + n + '"]'; }
  /* field, the one it needs, what to say */
  var RULES = [
    [c('recCompany'), c('recCountry'), 'Choose the country first'], [c('recSite'), c('recCompany'), 'Choose the company first'], [c('recDept'), c('recSite'), 'Choose the site first'], [c('recSub'), c('recDept'), 'Choose the department first'],
    [c('csVa'), c('csCo'), 'Choose the company first'], [c('siVa'), c('siCo'), 'Choose the company first'], ['#si-who', c('siCo'), 'Choose the company first'], [c('caVac'), c('caCo'), 'Choose the company first'],
    [c('trnDe'), c('trnCo'), 'Choose the company first'], ['#as-who,#as-mem', c('trnCo'), 'Choose the company first'], ['select[name="site"]:not([data-chg])', c('acof'), 'Choose the company first']];
  var ANY = RULES.map(function (r) { return r[0]; }).join(',');
  function set(f, off, why) {
    var w = f.closest('.hx-field') || f, was = w.hasAttribute('data-dep'), isSel = f.tagName === 'SELECT'; if (off === was && (!off || !isSel || f.disabled)) { if (!off) return; }
    if (!off && !was) return; if (off) { w.setAttribute('data-dep', ''); w.title = why; } else { w.removeAttribute('data-dep'); w.title = ''; }
    /* a list that is still empty stays off */
    var no = off || (isSel && f.options.length < 2 && !f.value); if (isSel) f.disabled = no; w.classList.toggle('is-off', no); w.inert = off;
    [].forEach.call(w.querySelectorAll('.hx-dd,.sl-add'), function (b) { b.disabled = no; });
  }
  function sync() {
    [].forEach.call(document.querySelectorAll('.hx-modal,.hx-drawer'), function (m) {
      if (!m.querySelector(ANY)) return;
      RULES.forEach(function (r) {
        var p = m.querySelector(r[1]); if (!p) return; var ready = !!p.value && !(p.closest('.hx-field') || p).hasAttribute('data-dep');
        if (ready) { var e = (p.closest('.hx-field') || p).querySelector('.hx-err'); if (e && /first$|^Required$/.test(e.textContent)) e.textContent = ''; }
        [].forEach.call(m.querySelectorAll(r[0]), function (f) { set(f, !ready, r[2]); });
      });
    });
  }
  var T = 0; function soon() { if (T) return; T = setTimeout(function () { T = 0; try { sync(); } catch (e) { console.error('[Dependent fields]', e); } }, 0); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  ['change', 'input', 'click'].forEach(function (n) { document.addEventListener(n, soon); });
})();
