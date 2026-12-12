/* Halaman Institusi: logo, ringkasan + tautan sumber, fakta dari artikel, label sistem/objek */
(function () {
  var SRC1 = 'https://tazakka.or.id/sejarah-tazakka/', SRC2 = 'https://www.tazakka.or.id/profil/';
  function render() {
    var f = EG.t('i_fact'), tags = EG.t('i_tags');
    document.getElementById('instBox').innerHTML = '<div class="inst">' +
      '<div class="inst-top"><img src="assets/logo.png" width="200" height="200" alt="' + EG.esc(EG.t('i_logo_alt')) + '"><div><h1>' + EG.esc(EG.t('i_name')) + '</h1><p>' + EG.txt(EG.t('i_sum')) + '</p>' +
      '<div class="inst-meta"><div><b>' + EG.esc(EG.t('i_addr_l')) + ':</b> <bdi dir="ltr">' + EG.esc(EG.t('i_addr')) + '</bdi></div><div><b>' + EG.esc(EG.t('i_src_l')) + ':</b> <a href="' + SRC1 + '" target="_blank" rel="noopener">' + EG.esc(EG.t('i_src1')) + '</a> · <a href="' + SRC2 + '" target="_blank" rel="noopener">' + EG.esc(EG.t('i_src2')) + '</a> · <a href="https://tazakka.or.id/" target="_blank" rel="noopener">tazakka.or.id</a></div></div>' +
      '<p class="note">' + EG.esc(EG.t('i_note')) + '</p></div></div>' +
      '<h2>' + EG.esc(EG.t('i_facts')) + '</h2><div class="facts">' + f.map(function (x) { return '<div class="fact rv"><b>' + EG.esc(x[0]) + '</b><span>' + EG.txt(x[1]) + '</span></div>'; }).join('') + '</div>' +
      '<h2>' + EG.esc(EG.t('i_sys')) + '</h2><div class="tags">' + tags.map(function (x) { return '<span class="rv">' + EG.txt(x) + '</span>'; }).join('') + '</div></div>';
    EG.observe();
  }
  EG.on(render);
})();
