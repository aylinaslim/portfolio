// Case-study language toggle (EN / IT). Content carries data-l="en" or data-l="it".
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('case-lang'); } catch (e) {}
  var initial = saved || ((navigator.language || '').toLowerCase().indexOf('it') === 0 ? 'it' : 'en');
  function set(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.querySelectorAll('.lang-toggle__btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
    });
    try { localStorage.setItem('case-lang', lang); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lang-toggle__btn');
    if (b) set(b.dataset.setLang);
  });
  set(initial);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { set(root.getAttribute('data-lang')); });
})();
