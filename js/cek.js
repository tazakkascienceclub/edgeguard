/* Hasil kalkulator ketidakseimbangan yang dibagikan pengunjung (Supabase, tabel edgeguard_cek). */
window.EGCek = (function () {
  var st = { rows: [], loading: true, err: false, busy: false, fetched: false, msg: '', bad: false }, root = null, dash = null;
  var TX = {
    id: { kick: 'Data pengunjung', title: 'Hasil cek dari panel lain', lead: 'Simpan hasil kalkulator ketidakseimbangan di atas (nilai R, S, T) untuk panel Anda, lalu bandingkan dengan hasil pengunjung lain. Ketuk "Muat" untuk mencobanya di kalkulator.',
      name: 'Nama panel', namePh: 'mis. Panel asrama putra', loc: 'Lokasi (opsional)', locPh: 'mis. Buton, Sulawesi Tenggara', save: 'Simpan hasil ini', saving: 'Menyimpan…',
      ok: 'Hasil tersimpan. Terima kasih!', bad: 'Nama panel minimal 2 huruf.', fail: 'Gagal menyimpan: ', loading: 'Memuat hasil…', empty: 'Belum ada hasil. Simpan yang pertama!', loadFail: 'Hasil belum bisa dimuat.',
      load: 'Muat', note: 'Nama dan lokasi tampil untuk umum.' },
    en: { kick: 'Visitor data', title: 'Checks from other panels', lead: 'Save the unbalance calculator result above (R, S, T values) for your panel and compare it with other visitors\' results. Tap "Load" to try one in the calculator.',
      name: 'Panel name', namePh: 'e.g. Boys\' dormitory panel', loc: 'Location (optional)', locPh: 'e.g. Buton, Southeast Sulawesi', save: 'Save this result', saving: 'Saving…',
      ok: 'Result saved. Thank you!', bad: 'Panel name needs at least 2 letters.', fail: 'Could not save: ', loading: 'Loading results…', empty: 'No results yet. Save the first one!', loadFail: 'Results could not be loaded.',
      load: 'Load', note: 'Name and location are public.' },
    ar: { kick: 'بيانات الزوار', title: 'نتائج من لوحات أخرى', lead: 'احفظ نتيجة حاسبة عدم التوازن أعلاه (قيم R وS وT) للوحتك، ثم قارنها بنتائج الزوار الآخرين. اضغط "تحميل" لتجربتها في الحاسبة.',
      name: 'اسم اللوحة', namePh: 'مثلاً: لوحة سكن البنين', loc: 'الموقع (اختياري)', locPh: 'مثلاً: بوتون، سولاويسي الجنوبية الشرقية', save: 'احفظ هذه النتيجة', saving: 'جارٍ الحفظ…',
      ok: 'تم حفظ النتيجة. شكراً لك!', bad: 'يجب أن يتكون اسم اللوحة من حرفين على الأقل.', fail: 'تعذّر الحفظ: ', loading: 'جارٍ تحميل النتائج…', empty: 'لا توجد نتائج بعد. احفظ الأولى!', loadFail: 'تعذّر تحميل النتائج.',
      load: 'تحميل', note: 'الاسم والموقع يظهران للجميع.' }
  };
  var CLS = { ok: 'ok', warn: 'w', crit: 'c', skip: 's' }, LBL = { ok: 'd_ok', warn: 'd_warn', crit: 'd_crit', skip: 'd_skip' };
  function t(k) { return (TX[EG.lang] || TX.id)[k]; }
  function esc(s) { return EG.esc(s == null ? '' : s); }
  function nf(x, d) { var s = (+x).toFixed(d); return EG.lang === 'id' ? s.replace('.', ',') : s; }
  function list() {
    if (st.loading) return '<p class="muted">' + t('loading') + '</p>';
    if (st.err) return '<p class="muted">' + t('loadFail') + '</p>';
    if (!st.rows.length) return '<p class="muted">' + t('empty') + '</p>';
    return '<div class="cklist">' + st.rows.map(function (r, i) {
      var u = r.metode === 'I' ? ' A' : ' V';
      return '<article class="dc ckc"><div class="ckh"><b dir="auto">' + esc(r.nama) + '</b>' + (r.lokasi ? '<small dir="auto">' + esc(r.lokasi) + '</small>' : '') + '</div>' +
        '<dl><div><dt>R</dt><dd dir="ltr">' + nf(r.r, 1) + u + '</dd></div><div><dt>S</dt><dd dir="ltr">' + nf(r.s, 1) + u + '</dd></div><div><dt>T</dt><dd dir="ltr">' + nf(r.t, 1) + u + '</dd></div></dl>' +
        '<div>%Unbalance <b dir="ltr">' + nf(r.unbalance_persen, 2) + '%</b> <span class="st ' + CLS[r.status] + '">' + esc(EG.t(LBL[r.status])) + '</span></div>' +
        '<button type="button" class="btn" data-ckload="' + i + '">' + t('load') + '</button></article>';
    }).join('') + '</div>';
  }
  function refresh() { var b = root && root.querySelector('#ckList'); if (b) b.innerHTML = list(); }
  function load() {
    Backend.list('edgeguard_cek', 'id,nama,lokasi,metode,r,s,t,unbalance_persen,status,created_at', 'created_at.desc', 60)
      .then(function (r) { st.rows = r || []; st.err = false; }, function () { st.err = true; })
      .then(function () { st.loading = false; refresh(); });
  }
  function mount(el, dashBox) {
    root = el; dash = dashBox;
    el.innerHTML = '<h2 class="dtitle">' + t('title') + '</h2><p class="src" style="color:var(--muted)">' + t('kick') + ' · ' + t('lead') + '</p>' +
      '<form class="dc ckform" id="ckForm" novalidate><label>' + t('name') + '<input id="ckNama" maxlength="60" placeholder="' + esc(t('namePh')) + '" required></label>' +
      '<label>' + t('loc') + '<input id="ckLok" maxlength="80" placeholder="' + esc(t('locPh')) + '"></label>' +
      '<button class="btn pri" id="ckSave" type="submit"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? t('saving') : t('save')) + '</button>' +
      '<p class="muted small">' + t('note') + '</p><p class="tout' + (st.msg ? (st.bad ? ' bad' : ' good') : '') + '" role="status" aria-live="polite">' + esc(st.msg) + '</p></form>' +
      '<div id="ckList">' + list() + '</div><div style="height:40px"></div>';
    if (!st.fetched) { st.fetched = true; load(); }
    var f = el.querySelector('#ckForm');
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (st.busy) return;
      var nama = f.querySelector('#ckNama').value.trim(), lok = f.querySelector('#ckLok').value.trim(), u = EG.unb;
      var setMsg = function (m, bad) { st.msg = m; st.bad = bad; var o = f.querySelector('.tout'); o.textContent = m; o.className = 'tout ' + (bad ? 'bad' : 'good'); };
      if (nama.length < 2) { setMsg(t('bad'), true); return; }
      if (!u || [u.r, u.s, u.t].some(function (x) { return !isFinite(x) || x < 0 || x > 1000; })) { setMsg(t('fail') + 'R/S/T 0–1000', true); return; }
      var btn = f.querySelector('#ckSave'); st.busy = true; btn.disabled = true; btn.textContent = t('saving');
      Backend.insert('edgeguard_cek', { nama: nama, lokasi: lok || null, metode: u.m, r: +u.r.toFixed(1), s: +u.s.toFixed(1), t: +u.t.toFixed(1),
        unbalance_persen: +Math.min(200, u.unb).toFixed(2), status: u.code })
        .then(function () { f.reset(); setMsg(t('ok'), false); load(); }, function (err) { setMsg(t('fail') + (err.message || err), true); })
        .then(function () { st.busy = false; btn.disabled = false; btn.textContent = t('save'); });
    });
    el.querySelector('#ckList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ckload]'); if (!b) return;
      var r = st.rows[+b.dataset.ckload]; if (!r || !dash) return;
      dash.querySelector('#uM').value = r.metode;
      dash.querySelector('#uR').value = +r.r; dash.querySelector('#uS').value = +r.s; dash.querySelector('#uT').value = +r.t;
      dash.querySelector('#uM').dispatchEvent(new Event('change'));
      dash.querySelector('#uR').closest('.dc').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
  return { mount: mount };
})();
