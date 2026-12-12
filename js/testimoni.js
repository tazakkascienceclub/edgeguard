/* Halaman Testimoni: pengunjung mengirim kesan; tampil setelah disetujui admin di Supabase (tabel edgeguard_testimoni). */
(function () {
  var st = { rows: [], loading: true, err: false, busy: false, fetched: false, msg: '', bad: false };
  var TX = {
    id: {
      kicker: 'Testimoni', title: 'Kata pengunjung',
      lead: 'Bagikan pendapat Anda tentang penelitian deteksi dini anomali listrik tiga fasa ini. Testimoni akan tampil setelah diperiksa tim kami.',
      form: 'Tulis testimoni', name: 'Nama', role: 'Peran atau asal (opsional)', rolePh: 'mis. Teknisi listrik, Santri kelas 5',
      msg: 'Pesan', msgPh: 'Apa yang menarik atau bermanfaat dari penelitian ini?', send: 'Kirim testimoni', sending: 'Mengirim…',
      ok: 'Terima kasih! Testimoni Anda sudah diterima dan akan tampil setelah disetujui.',
      bad: 'Nama minimal 2 huruf dan pesan 10–600 huruf.', fail: 'Gagal mengirim: ',
      list: 'Testimoni pengunjung', empty: 'Belum ada testimoni yang ditampilkan. Jadilah yang pertama!',
      loading: 'Memuat testimoni…', loadFail: 'Testimoni belum bisa dimuat. Coba muat ulang halaman.', note: 'Nama dan pesan akan tampil untuk umum. Jangan menulis data pribadi.'
    },
    en: {
      kicker: 'Testimonials', title: 'What visitors say',
      lead: 'Share your thoughts on this three-phase electrical anomaly detection research. Testimonials appear after our team reviews them.',
      form: 'Write a testimonial', name: 'Name', role: 'Role or origin (optional)', rolePh: 'e.g. Electrician, Grade 5 student',
      msg: 'Message', msgPh: 'What did you find interesting or useful in this research?', send: 'Send testimonial', sending: 'Sending…',
      ok: 'Thank you! Your testimonial was received and will appear once approved.',
      bad: 'Name needs at least 2 letters and the message 10–600 characters.', fail: 'Could not send: ',
      list: 'Visitor testimonials', empty: 'No testimonials shown yet. Be the first!',
      loading: 'Loading testimonials…', loadFail: 'Testimonials could not be loaded. Try reloading the page.', note: 'Your name and message will be public. Do not include personal data.'
    },
    ar: {
      kicker: 'الشهادات', title: 'ماذا يقول الزوار',
      lead: 'شارِك رأيك في هذا البحث عن الكشف المبكر عن الشذوذ في الأنظمة الكهربائية ثلاثية الأطوار. تظهر الشهادات بعد مراجعة فريقنا لها.',
      form: 'اكتب شهادة', name: 'الاسم', role: 'الصفة أو البلد (اختياري)', rolePh: 'مثلاً: فني كهرباء، طالب في الصف الخامس',
      msg: 'الرسالة', msgPh: 'ما الذي وجدته مثيراً أو مفيداً في هذا البحث؟', send: 'إرسال الشهادة', sending: 'جارٍ الإرسال…',
      ok: 'شكراً لك! وصلت شهادتك وستظهر بعد الموافقة عليها.',
      bad: 'يجب أن يتكون الاسم من حرفين على الأقل والرسالة من 10 إلى 600 حرف.', fail: 'تعذّر الإرسال: ',
      list: 'شهادات الزوار', empty: 'لا توجد شهادات معروضة بعد. كن الأول!',
      loading: 'جارٍ تحميل الشهادات…', loadFail: 'تعذّر تحميل الشهادات. أعد تحميل الصفحة.', note: 'سيظهر اسمك ورسالتك للجميع. لا تكتب بيانات شخصية.'
    }
  };
  function t(k) { return (TX[EG.lang] || TX.id)[k]; }
  var esc = function (s) { return EG.esc(s == null ? '' : s); };
  function box() { return document.getElementById('testiBox'); }

  function cards() {
    if (st.loading) return '<p class="muted">' + t('loading') + '</p>';
    if (st.err) return '<p class="muted">' + t('loadFail') + '</p>';
    if (!st.rows.length) return '<p class="muted">' + t('empty') + '</p>';
    return st.rows.map(function (r) {
      var d = new Date(r.created_at).toLocaleDateString(EG.lang, { year: 'numeric', month: 'short', day: 'numeric' });
      var ini = (r.nama || '?').trim().charAt(0).toUpperCase();
      return '<article class="ts-card"><div class="ts-h"><span class="ts-av" aria-hidden="true">' + esc(ini) + '</span><div><b dir="auto">' + esc(r.nama) + '</b><small dir="auto">' + esc(r.peran || '') + (r.peran ? ' · ' : '') + esc(d) + '</small></div></div>' +
        '<blockquote dir="auto">' + esc(r.pesan) + '</blockquote></article>';
    }).join('');
  }
  function render() {
    var b = box(); if (!b) return;
    b.innerHTML = '<div class="d-h"><p class="kicker">' + t('kicker') + '</p><h1>' + t('title') + '</h1><p>' + t('lead') + '</p></div>' +
      '<div class="ts-grid"><form class="ts-form" id="tForm" novalidate><h2>' + t('form') + '</h2>' +
      '<label>' + t('name') + '<input id="tNama" maxlength="60" autocomplete="name" required></label>' +
      '<label>' + t('role') + '<input id="tPeran" maxlength="60" placeholder="' + esc(t('rolePh')) + '"></label>' +
      '<label>' + t('msg') + '<textarea id="tPesan" rows="5" maxlength="600" placeholder="' + esc(t('msgPh')) + '" required></textarea></label>' +
      '<p class="muted small">' + t('note') + '</p><p id="tOut" class="tout' + (st.msg ? (st.bad ? ' bad' : ' good') : '') + '" role="status" aria-live="polite">' + esc(st.msg) + '</p>' +
      '<button class="btn pri" id="tSend" type="submit"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? t('sending') : t('send')) + '</button></form>' +
      '<div><h2>' + t('list') + (st.rows.length ? ' <small class="muted">(' + st.rows.length + ')</small>' : '') + '</h2><div class="ts-list" aria-live="polite">' + cards() + '</div></div></div>' +
      '<div style="height:60px"></div>';
  }
  function load() {
    Backend.list('edgeguard_testimoni', 'id,nama,peran,pesan,bahasa,created_at', 'created_at.desc', 100)
      .then(function (r) { st.rows = r || []; st.err = false; }, function () { st.err = true; })
      .then(function () { st.loading = false; render(); });
  }
  function out(m, bad) { st.msg = m; st.bad = bad; var o = box().querySelector('#tOut'); o.textContent = m; o.className = 'tout ' + (bad ? 'bad' : 'good'); }
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'tForm') return;
    e.preventDefault(); if (st.busy) return;
    var f = e.target, nama = f.querySelector('#tNama').value.trim(), peran = f.querySelector('#tPeran').value.trim(), pesan = f.querySelector('#tPesan').value.trim();
    if (nama.length < 2 || pesan.length < 10 || pesan.length > 600) { out(t('bad'), true); return; }
    var b = f.querySelector('#tSend'); st.busy = true; b.disabled = true; b.textContent = t('sending');
    Backend.insert('edgeguard_testimoni', { nama: nama, peran: peran || null, pesan: pesan, bahasa: EG.lang })
      .then(function () { f.reset(); out(t('ok'), false); }, function (err) { out(t('fail') + (err.message || err), true); })
      .then(function () { st.busy = false; b.disabled = false; b.textContent = t('send'); });
  });
  EG.on(function (e) { if (e !== 'theme') render(); });
  EG.pages.testimoni = { enter: function () { render(); if (!st.fetched) { st.fetched = true; load(); } } };
})();
