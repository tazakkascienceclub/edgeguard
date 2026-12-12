/* Dashboard: grafik SVG (tooltip, animasi saat terlihat) dan kalkulator dari tabel/persamaan artikel */
(function () {
  var W = 520, H = 312, PAD = { l: 46, r: 14, t: 14, b: 80 };
  var C1 = 'var(--c1)', C2 = 'var(--c2)', C3 = 'var(--c3)';
  var KEYS = ['undervoltage', 'overvoltage', 'phaseloss', 'vunb', 'iunb', 'overcurrent'];
  function T5() { return window.ARTDATA.TB.t5; }
  function nf(x, d) { var s = (+x).toFixed(d == null ? 1 : d); return EG.lang === 'id' ? s.replace('.', ',') : s; }
  function short(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function sy(v, lo, hi) { return PAD.t + (H - PAD.t - PAD.b) * (1 - (v - lo) / (hi - lo)); }
  function axisY(lo, hi, step, unit) {
    var g = '';
    for (var v = lo; v <= hi + 1e-9; v += step) { var y = sy(v, lo, hi); g += '<line class="ax" x1="' + PAD.l + '" x2="' + (W - PAD.r) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (PAD.l - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + nf(v, step < 1 ? 1 : 0) + '</text>'; }
    return g + (unit ? '<text x="' + PAD.l + '" y="9" text-anchor="start">' + EG.esc(unit) + '</text>' : '');
  }
  function catX(i, n) { var w = (W - PAD.l - PAD.r) / n; return PAD.l + w * (i + 0.5); }
  var ROT = false;
  function catLabel(x, txt) { var y = H - PAD.b + 16; if (ROT) return '<text transform="translate(' + (x + 4) + ' ' + y + ') rotate(-32)" text-anchor="end">' + EG.esc(short(txt, 24)) + '</text>'; return '<text x="' + x + '" y="' + y + '" text-anchor="middle">' + EG.esc(short(txt, 14)) + '</text>'; }
  function legend(items) { return '<div class="leg">' + items.map(function (i) { return '<span><i style="background:' + i[1] + '"></i>' + EG.esc(i[0]) + '</span>'; }).join('') + '</div>'; }
  function wrap(svg, leg) { return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + svg + '</svg><div class="tip"></div></div>' + (leg || ''); }

  function bars(cats, series, lo, hi, step, unit, dec, extra) {
    ROT = cats.length >= 5; var n = cats.length, bw = Math.min(34, (W - PAD.l - PAD.r) / n / (series.length + 0.8)), s = axisY(lo, hi, step, unit);
    cats.forEach(function (c, i) {
      var cx = catX(i, n); s += catLabel(cx, c);
      series.forEach(function (se, j) {
        var v = se.v[i]; if (v == null) return;
        var x = cx - bw * series.length / 2 + j * bw + 1, y = sy(v, lo, hi), h = sy(lo, lo, hi) - y;
        s += '<rect class="cb" x="' + x + '" y="' + y + '" width="' + (bw - 2) + '" height="' + Math.max(0, h) + '" rx="3" fill="' + se.c + '" style="transition-delay:' + (i * 70) + 'ms" data-tip="' + EG.esc(c + ' · ' + se.n + ': ' + nf(v, dec) + (se.u || '')) + '"/>';
        if (se.sd && se.sd[i]) { var y1 = sy(v + se.sd[i], lo, hi), y2 = sy(v - se.sd[i], lo, hi), mx = x + (bw - 2) / 2; s += '<path class="pt" stroke="var(--ink)" stroke-width="1.4" d="M' + mx + ' ' + y1 + 'V' + y2 + 'M' + (mx - 4) + ' ' + y1 + 'H' + (mx + 4) + 'M' + (mx - 4) + ' ' + y2 + 'H' + (mx + 4) + '"/>'; }
      });
    });
    ROT = false; return wrap(s + (extra || ''), legend(series.map(function (x) { return [x.n, x.c]; })));
  }
  function hline(v, lo, hi, label, col) { var y = sy(v, lo, hi); return '<line x1="' + PAD.l + '" x2="' + (W - PAD.r) + '" y1="' + y + '" y2="' + y + '" stroke="' + col + '" stroke-dasharray="5 4" stroke-width="1.5"/><text x="' + (W - PAD.r - 2) + '" y="' + (y - 4) + '" text-anchor="end" style="fill:' + col + '">' + EG.esc(label) + '</text>'; }

  function chartDR() {
    var d = T5().slice(0, 6), cats = KEYS.map(function (k) { return EG.c(k); });
    return bars(cats, [{ n: EG.t('d_dr'), c: C1, v: d.map(function (r) { return r[3]; }), u: '%' }], 0, 100, 25, '%', 0);
  }
  function chartDT() {
    var d = T5().slice(0, 6), cats = KEYS.map(function (k) { return EG.c(k); });
    var sd = [0.3, 0.4, 0.5, 0.4, 0.6, 0.3];
    var a = bars(cats, [{ n: EG.t('d_dtime'), c: C2, v: d.map(function (r) { return parseFloat(r[4]); }), sd: sd, u: ' s' }], 0, 6, 1, 's', 1);
    var b = bars(cats, [{ n: EG.t('d_lt'), c: C1, v: d.map(function (r) { var x = parseFloat(r[5]); return isNaN(x) ? null : x; }), u: ' min' }], 0, 15, 5, EG.t('d_unit_min'), 1);
    return a + b;
  }
  function chartLora() {
    var d = window.ARTDATA.TB.t6, n = d.length, s = axisY(-130, -50, 20, 'dBm'), lo = -130, hi = -50;
    var pts = function (i) { return d.map(function (r, k) { return [catX(k, n), sy(r[i], lo, hi), r]; }); };
    [[2, C1, 'd_mean'], [3, C2, 'd_min']].forEach(function (z) {
      var p = pts(z[0]), path = p.map(function (q, i) { return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join('');
      s += '<path class="ln" style="--len:700" fill="none" stroke="' + z[1] + '" stroke-width="2.6" d="' + path + '"/>';
      p.forEach(function (q) { s += '<circle class="pt" cx="' + q[0] + '" cy="' + q[1] + '" r="5" fill="' + z[1] + '" data-tip="' + EG.esc(q[2][0] + ' m (' + EG.c(q[2][1].slice(1)) + ') · ' + EG.t(z[2]) + ' RSSI: ' + q[2][z[0]] + ' dBm · PDR ' + q[2][4] + '%') + '"/>'; });
    });
    s += hline(-127, lo, hi, '−127 dBm', 'var(--ink)');
    d.forEach(function (r, i) { var x = catX(i, n); s += catLabel(x, r[0] + ' m').replace('</text>', '</text><text x="' + x + '" y="' + (H - PAD.b + 32) + '" text-anchor="middle" style="fill:var(--acc2)">' + EG.esc(r[1] === '~los' ? 'LOS' : 'NLOS') + ' · ' + r[4] + '%</text>'); });
    return wrap(s, legend([[EG.t('d_mean') + ' RSSI', C1], [EG.t('d_min') + ' RSSI', C2], ['PDR (%) / ' + EG.t('d_dist'), 'var(--muted)']]));
  }
  function chartVolt() {
    var d = window.ARTDATA.TB.t7, lo = 200, hi = 245, n = 3, s = axisY(lo, hi, 5, 'V');
    [[207.0, 'var(--c1)', '207.0 V'], [213.9, C2, '213.9 V'], [236.9, C2, '236.9 V'], [241.5, 'var(--c1)', '241.5 V']].forEach(function (t) { s += hline(t[0], lo, hi, t[2], t[1]); });
    d.forEach(function (r, i) {
      var x = catX(i, n), y1 = sy(r[3], lo, hi), y2 = sy(r[1], lo, hi), ym = sy(r[2], lo, hi);
      s += catLabel(x, EG.t('d_phase') + ' ' + r[0]);
      s += '<rect class="cb" x="' + (x - 22) + '" y="' + y1 + '" width="44" height="' + (y2 - y1) + '" rx="6" fill="' + C3 + '" opacity=".75" data-tip="' + EG.esc(EG.t('d_phase') + ' ' + r[0] + ' · ' + EG.t('d_min') + ' ' + nf(r[1]) + ' / ' + EG.t('d_mean') + ' ' + nf(r[2]) + ' / ' + EG.t('d_max') + ' ' + nf(r[3]) + ' V') + '"/>';
      s += '<line class="pt" x1="' + (x - 22) + '" x2="' + (x + 22) + '" y1="' + ym + '" y2="' + ym + '" stroke="var(--bg)" stroke-width="3"/>';
    });
    return wrap(s, legend([['min–max (' + EG.t('d_mean') + ' —)', C3], [EG.t('d_critS'), C1], [EG.t('d_warnS'), C2]]));
  }
  function chartCur() {
    var d = window.ARTDATA.TB.t7, cats = d.map(function (r) { return EG.t('d_phase') + ' ' + r[0]; });
    var ex = hline(50.4, 0, 70, '0.8 In = 50.4 A', C1) + hline(63, 0, 70, 'In = 63 A', C2);
    return bars(cats, [{ n: EG.t('d_curmean'), c: C2, v: d.map(function (r) { return r[4]; }), u: ' A' }, { n: EG.t('d_curmax'), c: C1, v: d.map(function (r) { return r[5]; }), u: ' A' }], 0, 70, 10, 'A', 1, ex);
  }
  function chartEv() {
    var d = window.ARTDATA.TB.t8, num = function (v) { return typeof v === 'number' ? v : 0; }, cats = KEYS.map(function (k) { return EG.c(k); });
    return bars(cats, [{ n: EG.t('d_warnS'), c: C2, v: d.map(function (r) { return num(r[1]); }) }, { n: EG.t('d_critS'), c: C1, v: d.map(function (r) { return num(r[2]); }) }, { n: EG.t('d_early'), c: C3, v: d.map(function (r) { return num(r[3]); }) }], 0, 30, 10, EG.t('d_count'), 0);
  }

  /* ---------- kalkulator ---------- */
  function status(cls, txt) { return '<span class="st ' + cls + '">' + EG.esc(txt) + '</span>'; }
  function calcUnb(root) {
    var m = root.querySelector('#uM').value, r = +root.querySelector('#uR').value, s = +root.querySelector('#uS').value, t = +root.querySelector('#uT').value, out = root.querySelector('#uOut');
    var avg = (r + s + t) / 3, unb = avg > 0 ? Math.max(Math.abs(r - avg), Math.abs(s - avg), Math.abs(t - avg)) / avg * 100 : 0;
    var inn = Math.sqrt(Math.max(0, r * r + s * s + t * t - r * s - s * t - t * r)), th = m === 'I' ? [10, 20] : [1, 3], st;
    if (m === 'I' && avg < 6.3) st = status('s', EG.t('d_skip')); else st = unb > th[1] ? status('c', EG.t('d_crit')) : unb > th[0] ? status('w', EG.t('d_warn')) : status('ok', EG.t('d_ok'));
    EG.unb = { m: m, r: r, s: s, t: t, unb: unb, code: (m === 'I' && avg < 6.3) ? 'skip' : unb > th[1] ? 'crit' : unb > th[0] ? 'warn' : 'ok' };
    out.innerHTML = '<div>X<sub>avg</sub> = <b>' + nf(avg, 2) + '</b></div><div>%Unbalance = <b>' + nf(unb, 2) + '%</b> &nbsp; ' + st + '</div>' + (m === 'I' ? '<div>I<sub>N</sub> ≈ <b>' + nf(inn, 2) + ' A</b></div>' : '') + '<div style="color:var(--muted);font-size:12.5px">' + th[0] + '% / ' + th[1] + '%</div>';
  }
  function calcV(root) {
    var v = +root.querySelector('#vIn').value, o = root.querySelector('#vOut'), st;
    if (v < 115) st = status('c', EG.c('phaseloss') + ' – ' + EG.t('d_crit')); else if (v < 207) st = status('c', EG.c('undervoltage') + ' – ' + EG.t('d_crit')); else if (v < 213.9) st = status('w', EG.c('undervoltage') + ' – ' + EG.t('d_warn'));
    else if (v > 241.5) st = status('c', EG.c('overvoltage') + ' – ' + EG.t('d_crit')); else if (v > 236.9) st = status('w', EG.c('overvoltage') + ' – ' + EG.t('d_warn')); else st = status('ok', EG.t('d_ok'));
    o.innerHTML = '<b>' + nf(v) + ' V</b> &nbsp; ' + st + '<div style="color:var(--muted);font-size:12.5px;margin-top:4px">207.0 / 213.9 · 236.9 / 241.5 V (Vn = 230 V)</div>';
  }
  function rng(seed) { var a = seed >>> 0; return function () { a += 0x6D2B79F5; var t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var seed = 7;
  function calcHolt(root) {
    var rate = +root.querySelector('#hR').value, sg = +root.querySelector('#hN').value, r = rng(seed), al = 0.3, be = 0.1, Hh = 90, M = 6, crit = 207;
    var x = [], tEnd = Math.ceil((224 - 195) / rate * 60) + 60, buf = [], L = null, b = 0, cnt = 0, tw = null, tc = null, proj = [], meas = [];
    for (var s = 0; s < tEnd; s++) {
      var v = 224 - rate * s / 60 + sg * gauss(r); x.push(v); buf.push(v);
      if (tc == null && v <= crit && (x.slice(Math.max(0, s - 9), s + 1).reduce(function (a, c) { return a + c; }, 0) / Math.min(10, s + 1)) <= crit) tc = s;
      if ((s + 1) % 10 === 0) {
        var m = buf.reduce(function (a, c) { return a + c; }, 0) / buf.length; buf = [];
        if (L == null) { L = m; b = 0; } else { var Lp = L; L = al * m + (1 - al) * (L + b); b = be * (L - Lp) + (1 - be) * b; }
        var p = L + Hh * b; proj.push([s / 60, p]); meas.push([s / 60, m]);
        if (tw == null) { if (p < crit && m > crit) { cnt++; if (cnt >= M) tw = s / 60; } else cnt = 0; }
      }
    }
    var tcross = (224 - crit) / rate, out = root.querySelector('#hOut');
    out.innerHTML = tw != null ? EG.esc(EG.t('d_lead_out')).replace('{x}', '<b>' + nf(tcross - tw) + '</b>') : EG.esc(EG.t('d_none'));
    var lo = 190, hi = 230, tmax = tEnd / 60, X = function (t) { return PAD.l + (W - PAD.l - PAD.r) * t / tmax; };
    var svg = axisY(lo, hi, 10, 'V');
    svg += '<text x="' + (W - PAD.r) + '" y="' + (H - PAD.b + 30) + '" text-anchor="end">min</text>';
    for (var k = 0; k <= tmax; k += Math.ceil(tmax / 6)) svg += '<text x="' + X(k) + '" y="' + (H - PAD.b + 16) + '" text-anchor="middle">' + k + '</text>';
    svg += '<path d="' + x.map(function (v, i) { return (i ? 'L' : 'M') + X(i / 60).toFixed(1) + ' ' + sy(Math.max(lo, v), lo, hi).toFixed(1); }).join('') + '" fill="none" stroke="var(--muted)" stroke-width="1" opacity=".7"/>';
    svg += '<path d="' + proj.map(function (q, i) { return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + sy(Math.max(lo, Math.min(hi, q[1])), lo, hi).toFixed(1); }).join('') + '" fill="none" stroke="' + C2 + '" stroke-width="2.4"/>';
    svg += hline(crit, lo, hi, '207 V', C1);
    if (tw != null) svg += '<line x1="' + X(tw) + '" x2="' + X(tw) + '" y1="' + PAD.t + '" y2="' + (H - PAD.b) + '" stroke="' + C2 + '" stroke-dasharray="3 3"/><text x="' + X(tw) + '" y="' + (PAD.t + 10) + '" text-anchor="middle" style="fill:' + C2 + '">' + EG.esc(EG.t('d_early')) + '</text>';
    svg += '<line x1="' + X(tcross) + '" x2="' + X(tcross) + '" y1="' + PAD.t + '" y2="' + (H - PAD.b) + '" stroke="' + C1 + '" stroke-dasharray="3 3"/>';
    root.querySelector('#hChart').innerHTML = '<div class="chart go"><svg viewBox="0 0 ' + W + ' ' + H + '">' + svg + '</svg></div>' + legend([[EG.t('d_v'), 'var(--muted)'], ['x̄(k+H), H = 15 min', C2], [EG.t('d_critS'), C1]]);
  }
  function calcLink(root) {
    var g = function (id) { return +root.querySelector(id).value; }, o = root.querySelector('#lOut');
    var tol = g('#lP') + g('#lGt') + g('#lGr') - g('#lS'), margin = -108 - g('#lS'), pf = Math.pow(1 - g('#lPdr') / 100, g('#lN'));
    o.innerHTML = '<div>' + EG.esc(EG.t('d_tol')) + ': <b>' + nf(tol, 0) + ' dB</b></div><div>' + EG.esc(EG.t('d_margin')) + ': <b>' + nf(margin, 0) + ' dB</b></div><div>' + EG.esc(EG.t('d_fail')) + ': <b dir="ltr">' + pf.toExponential(1).replace('e-', ' × 10^−').replace('e+', ' × 10^') + '</b></div>';
  }
  function inp(id, lbl, val, extra) { return '<label>' + EG.esc(lbl) + '<input id="' + id + '" type="number" step="any" value="' + val + '" ' + (extra || '') + '></label>'; }
  function card(title, src, body) { return '<div class="dc rv"><h3>' + EG.esc(title) + '</h3><p class="src">' + EG.esc(EG.t('d_src')) + ': ' + EG.esc(src) + '</p>' + body + '</div>'; }

  function render() {
    var box = document.getElementById('dashBox'), a = EG.t;
    var unbBody = '<div class="calc"><p class="src" style="margin:0">' + EG.esc(a('d_unb_h')) + '</p><label>' + EG.esc(a('d_sel_met')) + '<select id="uM"><option value="I">I (A)</option><option value="V">V (V)</option></select></label><div class="row3">' + inp('uR', 'R', 50) + inp('uS', 'S', 25) + inp('uT', 'T', 25) + '</div><div class="out" id="uOut"></div></div>';
    var holtBody = '<div class="calc"><div class="row2"><label>' + EG.esc(a('d_rate')) + '<select id="hR"><option>0.5</option><option selected>1</option><option>2</option></select></label>' + inp('hN', a('d_noise'), 0.8, 'min="0" max="3" step="0.1"') + '</div><button class="btn" id="hGo" type="button">' + EG.esc(a('d_run')) + '</button><div class="out" id="hOut"></div><div id="hChart"></div><p class="src">' + EG.esc(a('d_holt_note')) + '</p></div>';
    var linkBody = '<div class="calc"><div class="row2">' + inp('lP', a('d_ptx'), 10) + inp('lS', a('d_sens'), -127) + inp('lGt', a('d_gtx'), 3) + inp('lGr', a('d_grx'), 3) + inp('lPdr', a('d_pdr'), 98.6, 'min="0" max="100"') + inp('lN', a('d_try'), 4, 'min="1" max="10"') + '</div><div class="out" id="lOut"></div></div>';
    box.innerHTML = '<div class="d-h"><h1>' + EG.esc(a('d_title')) + '</h1><p>' + EG.esc(a('d_sub')) + '</p></div><div class="dgrid">' +
      card(a('d_det'), EG.dict().art.tables.t5.cap.split('.')[0], chartDR()) + card(a('d_dt'), EG.dict().art.tables.t5.cap.split('.')[0], chartDT()) +
      card(a('d_lora'), EG.dict().art.tables.t6.cap.split('.')[0], chartLora()) + card(a('d_volt'), EG.dict().art.tables.t7.cap.split('.')[0] + ' + ' + EG.dict().art.tables.t3.cap.split('.')[0], chartVolt()) +
      card(a('d_cur'), EG.dict().art.tables.t7.cap.split('.')[0], chartCur()) + card(a('d_ev'), EG.dict().art.tables.t8.cap.split('.')[0], chartEv()) + '</div>' +
      '<h2 class="dtitle">' + EG.esc(a('d_calc')) + '</h2><div class="dgrid">' + card(a('d_unb'), 'Eq. (1), (2); ' + EG.dict().art.tables.t3.cap.split('.')[0], unbBody) +
      card(a('d_vstat'), EG.dict().art.tables.t3.cap.split('.')[0], '<div class="calc">' + inp('vIn', a('d_v'), 225) + '<div class="out" id="vOut"></div></div>') +
      card(a('d_holt'), 'Eq. (3), (4); ' + EG.dict().art.h_m4d.replace(/^d\) /, ''), holtBody) + card(a('d_link'), (EG.dict().art.h_m5 || '') + '; ' + EG.dict().art.tables.t6.cap.split('.')[0], linkBody) + '</div>';
    box.querySelectorAll('.chart').forEach(function (c) {
      var tip = c.querySelector('.tip');
      c.addEventListener('mousemove', function (e) { var t = e.target.closest('[data-tip]'); if (!t) { tip.classList.remove('on'); return; } var r = c.getBoundingClientRect(); tip.textContent = t.getAttribute('data-tip'); tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.classList.add('on'); });
      c.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
      c.addEventListener('click', function (e) { var t = e.target.closest('[data-tip]'); if (!t) return; var r = c.getBoundingClientRect(); tip.textContent = t.getAttribute('data-tip'); tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.classList.add('on'); });
      if (!c.classList.contains('go')) EG.onSeen(c);
    });
    ['uM', 'uR', 'uS', 'uT'].forEach(function (id) { box.querySelector('#' + id).addEventListener('input', function () { calcUnb(box); }); });
    box.querySelector('#uM').addEventListener('change', function () { calcUnb(box); });
    box.querySelector('#vIn').addEventListener('input', function () { calcV(box); });
    ['lP', 'lS', 'lGt', 'lGr', 'lPdr', 'lN'].forEach(function (id) { box.querySelector('#' + id).addEventListener('input', function () { calcLink(box); }); });
    box.querySelector('#hGo').addEventListener('click', function () { seed = (seed * 7919 + 13) % 100000; calcHolt(box); });
    ['hR', 'hN'].forEach(function (id) { box.querySelector('#' + id).addEventListener('change', function () { calcHolt(box); }); });
    calcUnb(box); calcV(box); calcLink(box); calcHolt(box);
    if (window.EGCek) { var ck = document.createElement('div'); box.appendChild(ck); EGCek.mount(ck, box); }
    EG.observe();
  }
  EG.on(function (e) { if (e !== 'theme') render(); });
  EG.pages.dashboard = { enter: function () { EG.observe(); } };
  var sty = document.createElement('style');
  sty.textContent = '[data-theme=dark]{--c1:#fde68a;--c2:#7dd3fc;--c3:#c7d2fe}[data-theme=light]{--c1:#d99a00;--c2:#0b83c0;--c3:#64748b}';
  document.head.appendChild(sty);
})();
