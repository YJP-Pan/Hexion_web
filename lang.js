(function () {
  var PATH = window.location.pathname;
  var IS_EN = PATH === '/en' || PATH.startsWith('/en/');
  var IS_JA = PATH === '/ja' || PATH.startsWith('/ja/');

  var basePath = IS_EN ? (PATH.replace(/^\/en/, '') || '/')
               : IS_JA ? (PATH.replace(/^\/ja/, '') || '/')
               : PATH;

  var zhPath = basePath;
  var enPath = '/en' + (basePath === '/' ? '/' : basePath);
  var jaPath = '/ja' + (basePath === '/' ? '/' : basePath);

  document.addEventListener('DOMContentLoaded', function () {
    var zhBtn = document.getElementById('zh-toggle');
    var enBtn = document.getElementById('en-toggle');
    var jaBtn = document.getElementById('ja-toggle');
    var legacyBtn = document.getElementById('lang-toggle');

    if (zhBtn) { zhBtn.href = zhPath; zhBtn.addEventListener('click', function(){ localStorage.setItem('hexion-lang','zh'); }); }
    if (enBtn) { enBtn.href = enPath; enBtn.addEventListener('click', function(){ localStorage.setItem('hexion-lang','en'); }); }
    if (jaBtn) { jaBtn.href = jaPath; jaBtn.addEventListener('click', function(){ localStorage.setItem('hexion-lang','ja'); }); }

    // Legacy: keep existing id="lang-toggle" working for zh↔en pages
    if (legacyBtn) {
      legacyBtn.href = IS_EN ? zhPath : enPath;
      legacyBtn.addEventListener('click', function () {
        localStorage.setItem('hexion-lang', IS_EN ? 'zh' : 'en');
      });
    }
  });
})();

// Menu button for phones: the desktop menu opens on hover, which a phone does not have
document.addEventListener('DOMContentLoaded', function () {
  var nav = document.querySelector('nav'), links = nav && nav.querySelector('.nav-links');
  if (!links) return;
  var lang = document.documentElement.lang || '';
  var label = lang.indexOf('en') === 0 ? 'Menu' : lang.indexOf('ja') === 0 ? 'メニュー' : '選單';
  links.id = 'site-menu';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-burger';
  btn.setAttribute('aria-label', label);
  btn.setAttribute('aria-controls', 'site-menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg class="nb-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
    '<svg class="nb-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  (nav.querySelector('.nav-cta') || nav).appendChild(btn);

  function setMenu(open) {
    nav.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('nav-open')); });
  links.addEventListener('click', function (e) {
    var head = e.target.closest('.nav-item > button');
    if (!head || !nav.classList.contains('nav-open')) return;
    head.setAttribute('aria-expanded', String(head.parentNode.classList.toggle('is-open')));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('nav-open')) { setMenu(false); btn.focus(); }
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });
});
