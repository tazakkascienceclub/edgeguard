/* Inti: bahasa, tema, rute hash, animasi muncul saat gulir */
(function () {
  var EG = window.EG = { lang: 'id', pages: {}, listeners: [], current: null };
  var ROUTES = ['beranda', 'artikel', 'tim', 'institusi', 'galeri', 'dashboard', 'testimoni'];
  var DIRS = { id: 'ltr', en: 'ltr', ar: 'rtl' };

  EG.dict = function () { return window.L[EG.lang]; };
  EG.t = function (k) { var v = EG.dict().ui[k]; return v == null ? k : v; };
  EG.c = function (k) { var v = EG.dict().c[k]; return v == null ? k : v; };
  EG.esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  /* Arab: bungkus runtun Latin/angka dalam <bdi dir=ltr> supaya urutannya tidak terbalik */
  var LAT = /([A-Za-z0-9\[][A-Za-z0-9À-ɏ.,%±≥≤≈×−\-–\/()\[\]+_:'’°αβσΩΦ=·^ ]*[A-Za-z0-9)\]%°])/g;
  EG.txt = function (s) {
    s = EG.esc(s);
    if (EG.lang !== 'ar') return s;
    return s.replace(LAT, function (m) {
      var post = '';
      while (/[)\]]$/.test(m)) { var o = m.slice(-1) === ')' ? '(' : '[', c = m.slice(-1); if (m.split(o).length >= m.split(c).length) break; post = c + post; m = m.slice(0, -1); }
      return '<bdi dir="ltr">' + m + '</bdi>' + post;
    });
  };
  EG.on = function (fn) { EG.listeners.push(fn); };

  function applyStatic() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n'), v = EG.t(k);
      if (Array.isArray(v)) return;
      if (EG.lang === 'ar') el.innerHTML = EG.txt(v); else el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', EG.t(el.getAttribute('data-i18n-aria'))); });
    document.querySelectorAll('.langs button').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === EG.lang); });
  }

  EG.setLang = function (l) {
    if (!window.L[l]) l = 'id';
    EG.lang = l;
    var h = document.documentElement; h.lang = l; h.dir = DIRS[l];
    try { localStorage.setItem('eg-lang', l); } catch (e) {}
    document.title = EG.t('brand') + ' – ' + EG.dict().art.title.slice(0, 60);
    applyStatic();
    EG.listeners.forEach(function (fn) { try { fn(l); } catch (e) { console.error(e); } });
    EG.observe();
  };

  EG.setTheme = function (t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('eg-theme', t); } catch (e) {}
    EG.listeners.forEach(function (fn) { try { fn('theme'); } catch (e) {} });
  };

  var io;
  EG.observe = function () {
    if (!('IntersectionObserver' in window)) { document.documentElement.classList.add('rv-all'); return; }
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target._seen) e.target._seen(); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.rv:not(.in),[data-seen]:not(.go)').forEach(function (el) { io.observe(el); });
  };
  EG.onSeen = function (el, fn) { el._seen = function () { el.classList.add('go'); fn && fn(); }; el.setAttribute('data-seen', ''); EG.observe(); };

  EG.route = function () {
    var h = (location.hash || '').replace('#', '');
    if (ROUTES.indexOf(h) < 0) h = 'beranda';
    if (EG.current && EG.pages[EG.current] && EG.pages[EG.current].leave) EG.pages[EG.current].leave();
    EG.current = h;
    document.querySelectorAll('.page').forEach(function (p) { p.hidden = p.dataset.page !== h; });
    document.querySelectorAll('[data-route]').forEach(function (a) { a.classList.toggle('on', a.dataset.route === h); });
    document.getElementById('nav').classList.remove('open');
    document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
    var pg = EG.pages[h]; if (pg && pg.enter) pg.enter();
    window.scrollTo(0, 0);
    EG.observe();
  };

  EG.init = function () {
    var l = 'id';
    try { l = localStorage.getItem('eg-lang') || 'id'; } catch (e) {}
    document.querySelectorAll('.langs button').forEach(function (b) { b.addEventListener('click', function () { EG.setLang(b.dataset.lang); }); });
    document.getElementById('themeBtn').addEventListener('click', function () { EG.setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });
    var mb = document.getElementById('menuBtn'), nav = document.getElementById('nav');
    mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    EG.setLang(l);
    window.addEventListener('hashchange', EG.route);
    EG.route();
  };
})();
