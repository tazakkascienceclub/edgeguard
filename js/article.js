/* Halaman Artikel: tab, daftar isi + penanda posisi, tabel, gambar, persamaan, referensi, penampil PDF, unduh */
(function () {
  var D = window.ARTDATA, tab = 'abstract', spy, lb;
  var PDF_URL = 'assets/article.pdf', PDF_NAME = 'Early_Anomaly_Detection_System_Three-Phase_ESP32_LoRa.pdf';
  var view = { page: 1, zoom: 100 };
  function A() { return EG.dict().art; }
  function cell(v) {
    if (typeof v === 'string' && v.charAt(0) === '~') return { h: EG.txt(EG.c(v.slice(1))), lt: false };
    return { h: EG.esc(v), lt: true };
  }
  function table(id) {
    var T = A().tables[id], rows = T.rows || D.TB[id], h = '<div class="tbl"><div class="cap">' + EG.txt(T.cap) + '</div><div class="tw"><table><thead><tr>';
    T.head.forEach(function (x) { h += '<th>' + EG.txt(x) + '</th>'; });
    h += '</tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr>';
      r.forEach(function (v) { var c = cell(v); h += '<td' + (c.lt && /[0-9<>]/.test(String(v)) && EG.lang === 'ar' ? ' class="lt"' : '') + '>' + (T.rows ? EG.txt(v) : c.h) + '</td>'; });
      h += '</tr>';
    });
    h += '</tbody></table></div>';
    if (id === 't7') h += '<div class="tn">' + EG.txt(A().t7note) + '</div>';
    return h + '</div>';
  }
  function block(b) {
    var a = A(), k = b[0];
    if (k === 'h2' || k === 'h3' || k === 'h4') return '<' + k + ' id="' + b[1] + '">' + EG.txt(a[b[1]]) + '</' + k + '>';
    if (k === 'p') return '<p>' + EG.txt(a[b[1]]) + '</p>';
    if (k === 'kw') return '<p class="kw"><b>' + EG.txt(a.kwl) + ':</b> ' + EG.txt(a.kw) + '</p>';
    if (k === 'eq') return '<div class="eq"><div>' + D.EQ[b[1]] + '</div><span class="n">(' + b[1] + ')</span></div>';
    if (k === 'tbl') return table(b[1]);
    if (k === 'ul') return '<ul class="dots">' + a[b[1]].map(function (x) { return '<li>' + EG.txt(x) + '</li>'; }).join('') + '</ul>';
    if (k === 'refs') return '<ol class="refs">' + D.REFS.map(function (x) { return '<li>' + EG.esc(x) + '</li>'; }).join('') + '</ol>';
    if (k === 'fig') {
      var im = D.FIGS[b[1]].map(function (f, i) { return '<img loading="lazy" src="' + f[0] + '" alt="' + EG.esc(f[1]) + '" data-fig="' + b[1] + '">'; }).join('');
      return '<figure class="fig"><div class="imgs">' + im + '</div><figcaption>' + EG.txt(EG.dict().figs[b[1]]) + '</figcaption></figure>';
    }
    return '';
  }
  function renderTabs() {
    var a = A(), box = document.getElementById('aTabs'); box.innerHTML = '';
    D.S.forEach(function (s) { var b = document.createElement('button'); b.setAttribute('role', 'tab'); b.textContent = a.tabs[s.id]; b.classList.toggle('on', s.id === tab); b.onclick = function () { tab = s.id; render(); window.scrollTo({ top: document.getElementById('aTabs').offsetTop - 60 }); }; box.appendChild(b); });
    var p = document.createElement('button'); p.setAttribute('role', 'tab'); p.textContent = EG.t('a_tab_pdf'); p.classList.toggle('on', tab === 'pdf'); p.onclick = function () { tab = 'pdf'; render(); }; box.appendChild(p);
  }
  function renderToc(root) {
    var toc = document.getElementById('toc'); toc.innerHTML = '<h4>' + EG.esc(EG.t('a_toc')) + '</h4>';
    root.querySelectorAll('h2,h3,h4').forEach(function (h) {
      var l = document.createElement('a'); l.href = 'javascript:void 0'; l.className = 'l' + h.tagName.charAt(1); l.dataset.t = h.id; l.innerHTML = h.innerHTML;
      l.onclick = function (e) { e.preventDefault(); h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; toc.appendChild(l);
    });
    if (spy) spy.disconnect();
    var links = toc.querySelectorAll('a'), hs = root.querySelectorAll('h2,h3,h4');
    function mark() {
      var cur = null; hs.forEach(function (h) { if (h.getBoundingClientRect().top < 150) cur = h.id; });
      if (!cur && hs[0]) cur = hs[0].id;
      links.forEach(function (l) { var on = l.dataset.t === cur; l.classList.toggle('on', on); });
    }
    window.onscroll = function () { if (EG.current === 'artikel') mark(); }; mark();
  }
  function pdfHtml() {
    var h = '<h2>' + EG.esc(EG.t('a_tab_pdf')) + '</h2><p class="note">' + EG.esc(EG.t('a_pdf_note')) + '</p><div class="pdfbar">';
    h += '<button class="btn" id="pPrev" aria-label="' + EG.esc(EG.t('a_prev')) + '">‹</button><select id="pSel" aria-label="' + EG.esc(EG.t('a_page')) + '">';
    for (var i = 1; i <= D.PAGES; i++) h += '<option value="' + i + '">' + EG.esc(EG.t('a_page')) + ' ' + i + ' / ' + D.PAGES + '</option>';
    h += '</select><button class="btn" id="pNext" aria-label="' + EG.esc(EG.t('a_next')) + '">›</button><span style="flex:1"></span>';
    h += '<button class="btn" id="zOut" aria-label="' + EG.esc(EG.t('a_zout')) + '">−</button><span class="zv" id="zVal"></span><button class="btn" id="zIn" aria-label="' + EG.esc(EG.t('a_zin')) + '">+</button>';
    h += '<input type="range" id="zRng" min="50" max="300" step="10" aria-label="' + EG.esc(EG.t('a_zoom')) + '"></div><div class="pdfview" id="pView"><img id="pImg" alt=""></div>';
    return h;
  }
  function wirePdf() {
    var sel = document.getElementById('pSel'), img = document.getElementById('pImg'), z = document.getElementById('zVal'), r = document.getElementById('zRng');
    function up() {
      view.page = Math.max(1, Math.min(D.PAGES, view.page)); view.zoom = Math.max(50, Math.min(300, view.zoom));
      sel.value = view.page; r.value = view.zoom; z.textContent = view.zoom + '%';
      img.src = 'assets/pages/p-' + (view.page < 10 ? '0' : '') + view.page + '.jpg'; img.alt = EG.t('a_page') + ' ' + view.page;
      img.style.width = Math.round(Math.min(760, document.getElementById('pView').clientWidth - 28) * view.zoom / 100) + 'px';
    }
    sel.onchange = function () { view.page = +sel.value; up(); };
    document.getElementById('pPrev').onclick = function () { view.page--; up(); };
    document.getElementById('pNext').onclick = function () { view.page++; up(); };
    document.getElementById('zIn').onclick = function () { view.zoom += 10; up(); };
    document.getElementById('zOut').onclick = function () { view.zoom -= 10; up(); };
    r.oninput = function () { view.zoom = +r.value; up(); };
    up();
  }
  function render() {
    var a = A();
    document.getElementById('aTitle').innerHTML = EG.txt(a.title);
    document.getElementById('aAuth').textContent = EG.dict().members.map(function (m) { return m[0] + ' ' + m[1]; }).join(', ');
    var dl = document.getElementById('dlBtn'); dl.textContent = '⬇ ' + EG.t('a_pdf_dl'); dl.onclick = download;
    renderTabs();
    var body = document.getElementById('aBody');
    if (tab === 'pdf') { body.innerHTML = pdfHtml(); wirePdf(); renderToc(body); return; }
    var s = D.S.filter(function (x) { return x.id === tab; })[0];
    body.innerHTML = s.blocks.map(block).join('');
    body.querySelectorAll('img[data-fig]').forEach(function (im) { im.onclick = function () { window.open(im.src, '_blank'); }; });
    renderToc(body);
  }
  function download() {
    var a = document.createElement('a'); a.href = PDF_URL; a.download = PDF_NAME; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  EG.on(function () { render(); });
  EG.pages.artikel = { enter: function () { render(); } };
})();
