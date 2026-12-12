/* Galeri: semua gambar dari artikel, filter kategori, lightbox dengan panah dan keyboard */
(function () {
  var IMGS = [['assets/fig/fig1.jpg', 'fig1', 'arch'], ['assets/fig/fig3.jpg', 'fig3', 'arch'], ['assets/fig/fig2a.jpg', 'fig2', 'field', 'a'], ['assets/fig/fig2b_map.jpg', 'fig2', 'field', 'b'], ['assets/fig/fig4.jpg', 'fig4', 'res'], ['assets/fig/fig5.jpg', 'fig5', 'res']];
  var cat = 'all', cur = 0, list = [];
  var $ = function (id) { return document.getElementById(id); };
  function cap(im) { var c = EG.dict().figs[im[1]]; if (im[3]) { var m = c.match(/\(a\)[^;]*|\(b\)[^;]*/g); } return c; }
  function render() {
    var F = $('gFilters'); F.innerHTML = '';
    [['all', 'g_all'], ['arch', 'g_arch'], ['field', 'g_field'], ['res', 'g_res']].forEach(function (c) { var b = document.createElement('button'); b.textContent = EG.t(c[1]); b.classList.toggle('on', cat === c[0]); b.onclick = function () { cat = c[0]; render(); }; F.appendChild(b); });
    list = IMGS.filter(function (i) { return cat === 'all' || i[2] === cat; });
    $('gGrid').innerHTML = '';
    list.forEach(function (im, k) {
      var b = document.createElement('button'); b.className = 'gi rv'; b.innerHTML = '<img loading="lazy" src="' + im[0] + '" alt="' + EG.esc(cap(im)) + '"><div class="c">' + EG.txt(cap(im)) + '</div>'; b.onclick = function () { open(k); }; $('gGrid').appendChild(b);
    });
    $('lbX').textContent = '×'; $('lbX').setAttribute('aria-label', EG.t('g_close')); $('lbP').textContent = '‹'; $('lbN').textContent = '›';
    $('lbP').setAttribute('aria-label', EG.t('g_prev')); $('lbN').setAttribute('aria-label', EG.t('g_next')); $('lbH').textContent = EG.t('g_hint');
    EG.observe();
  }
  function open(k) { cur = (k + list.length) % list.length; var im = list[cur]; $('lbImg').src = im[0]; $('lbImg').alt = cap(im); $('lbCap').textContent = cap(im); $('lb').hidden = false; }
  function close() { $('lb').hidden = true; }
  $('lbX').onclick = close; $('lbP').onclick = function () { open(cur - 1); }; $('lbN').onclick = function () { open(cur + 1); };
  $('lb').addEventListener('click', function (e) { if (e.target === $('lb')) close(); });
  document.addEventListener('keydown', function (e) {
    if ($('lb').hidden) return; var rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') open(cur + (rtl ? -1 : 1)); else if (e.key === 'ArrowLeft') open(cur + (rtl ? 1 : -1));
  });
  EG.on(render);
  EG.pages.galeri = { leave: close };
})();
