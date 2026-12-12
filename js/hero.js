/* Beranda: animasi kanvas (tiga gelombang fasa + paket LoRa node → gateway), angka kunci, daftar fitur */
(function () {
  var cv = document.getElementById('heroCv'), ctx = cv.getContext('2d'), raf, t0 = 0, W = 0, H = 0, dpr = 1, vis = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function size() {
    var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw(ts) {
    if (!t0) t0 = ts; var t = (ts - t0) / 1000, rtl = document.documentElement.dir === 'rtl';
    ctx.clearRect(0, 0, W, H);
    var main = css('--main') || '#fde68a', side = css('--side') || '#7dd3fc', dark = document.documentElement.dataset.theme === 'dark';
    var cols = [main, side, dark ? '#ffffff' : '#0f2a44'];
    var base = H - 62, amp = Math.min(44, H * 0.07);
    var fl = rtl ? -1 : 1;
    ctx.lineWidth = 2.2; ctx.globalAlpha = dark ? 0.85 : 0.7;
    /* gelombang R, S, T (selisih 120°); fasa R sesekali membesar = anomali */
    var surge = 1 + 0.35 * Math.max(0, Math.sin(t * 0.5 - 0.5));
    for (var k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.strokeStyle = cols[k];
      for (var x = 0; x <= W; x += 6) {
        var u = rtl ? W - x : x;
        var a = amp * (k === 0 ? surge : 1);
        var y = base + (k - 1) * 4 + Math.sin(u / 70 - t * 2.2 - k * 2.094) * a;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    /* node (MDP) dan gateway (BLK) */
    var nx = rtl ? W - 70 : 70, gx = rtl ? 70 : W - 70, ny = H - 168, ph = (t * 0.28) % 1;
    function pin(x, y, label) {
      ctx.fillStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(15,42,68,.08)'; ctx.strokeStyle = side; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = main; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
      ctx.fillStyle = dark ? '#cfe3f5' : '#335574'; ctx.font = '600 11px Inter,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, x, y + 30);
    }
    ctx.setLineDash([4, 6]); ctx.strokeStyle = dark ? 'rgba(125,211,252,.35)' : 'rgba(11,106,154,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(gx, ny); ctx.stroke(); ctx.setLineDash([]);
    pin(nx, ny, 'MDP · ESP32-C3'); pin(gx, ny, 'BLK · gateway');
    /* paket LoRa: lingkaran memancar bergerak */
    var px = nx + (gx - nx) * ph;
    for (var r = 0; r < 3; r++) {
      var rr = 6 + ((t * 30 + r * 10) % 30); ctx.globalAlpha = 1 - rr / 36; ctx.strokeStyle = main; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(px, ny, rr, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = main; ctx.beginPath(); ctx.arc(px, ny, 5, 0, 7); ctx.fill();
    /* ambang kritis */
    ctx.setLineDash([2, 5]); ctx.strokeStyle = dark ? 'rgba(253,230,138,.4)' : 'rgba(138,103,0,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, base - amp * 1.3); ctx.lineTo(W, base - amp * 1.3); ctx.stroke(); ctx.setLineDash([]);
    if (surge > 1.28) { ctx.fillStyle = main; ctx.font = '700 12px Inter,sans-serif'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillText('⚠ early warning', rtl ? W - 16 : 16, base - amp * 1.3 - 8); }
    if (!reduce && vis) raf = requestAnimationFrame(draw);
  }
  function start() { cancelAnimationFrame(raf); size(); if (reduce) { draw(1); } else { t0 = 0; raf = requestAnimationFrame(draw); } }
  window.addEventListener('resize', function () { if (EG.current === 'beranda') start(); });

  var K = [['98.3', '%', 'k_dr', 1], ['3.7', ' s', 'k_time', 1], ['11.8', ' min', 'k_lead', 1], ['98.6–99.4', '%', 'k_pdr', 1], ['50.0', '%', 'k_unb', 1], ['≈350', ' m', 'k_dist', 0]];
  function fmtNum(v, dec, lang) { var s = v.toFixed(dec); return lang === 'id' ? s.replace('.', ',') : s; }
  function render() {
    var box = document.getElementById('kpis'); box.innerHTML = '';
    K.forEach(function (k) {
      var d = document.createElement('div'); d.className = 'kpi rv';
      d.innerHTML = '<b></b><span>' + EG.esc(EG.t(k[2])) + '</span>'; box.appendChild(d);
      var b = d.firstChild, final = k[0], unit = k[1], lang = EG.lang;
      var show = function (f) {
        if (final.indexOf('–') > 0) { var p = final.split('–').map(parseFloat); b.textContent = fmtNum(p[0] * f, 1, lang) + '–' + fmtNum(p[1] * f, 1, lang) + unit; }
        else if (final.charAt(0) === '≈') b.textContent = '≈' + Math.round(350 * f) + unit;
        else { var n = parseFloat(final), dec = (final.split('.')[1] || '').length; b.textContent = fmtNum(n * f, dec, lang) + unit; }
      };
      show(reduce ? 1 : 0);
      d._seen = function () {
        if (reduce) return; var s = performance.now();
        (function step(now) { var f = Math.min(1, (now - s) / 1300); show(1 - Math.pow(1 - f, 3)); if (f < 1) requestAnimationFrame(step); })(s);
      };
    });
    var ul = document.getElementById('feat'); ul.innerHTML = '';
    EG.t('home_features').forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
    EG.observe();
  }
  EG.on(function (e) { render(); });
  EG.pages.beranda = { enter: function () { vis = true; start(); }, leave: function () { vis = false; cancelAnimationFrame(raf); } };
})();
