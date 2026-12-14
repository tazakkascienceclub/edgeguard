/* Tim Peneliti: gaya "starting line-up", 6 detik per anggota.
   Bila anggota punya `video` (MP4 720x2560: warna di atas, mask abu-abu di bawah) dan `poster` (WebP transparan),
   video diputar tersembunyi dan digabung di kanvas WebGL. Bila hanya `photo` (WebP transparan, w x h), tampil foto itu.
   Tanpa keduanya, tampil siluet pengganti. */
(function () {
  var DUR = 6000;
  var MEMBERS = [
    { ac: '#fde047', e: 1, photo: 'assets/team/nazallul.webp', w: 639, h: 718, video: null, poster: null },
    { ac: '#38bdf8', e: 2, photo: 'assets/team/yusuf.webp', w: 584, h: 718, video: null, poster: null },
    { ac: '#6ee7b7', e: 3, photo: 'assets/team/wildan.webp', w: 445, h: 718, video: null, poster: null },
    { ac: '#fda4af', e: 4, photo: 'assets/team/alfian.webp', w: 425, h: 718, video: null, poster: null },
    { ac: '#c4b5fd', e: 5, photo: 'assets/team/zidan.webp', w: 558, h: 718, video: null, poster: null },
    { ac: '#fdba74', e: 6, photo: 'assets/team/daffa.webp', w: 348, h: 718, video: null, poster: null }
  ];
  var idx = 0, playing = true, t0 = 0, elapsed = 0, raf, stageOn = false, parts = [], pcv, pctx, vidRaf;
  var $ = function (id) { return document.getElementById(id); };
  var ICON = {
    prev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M15 5l-8 7 8 7z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M9 5l8 7-8 7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>'
  };
  function initials(i) { var m = EG.dict().members[i]; return (m[0].replace(/^(Muh\.|M)\s/, '').charAt(0) + m[1].charAt(0)).toUpperCase(); }
  function silhouette(i, thumb) {
    var c = MEMBERS[i].ac;
    return '<svg class="sil" viewBox="0 0 360 640" role="img" aria-label="' + EG.esc(EG.t('t_ph_note')) + '" preserveAspectRatio="xMidYMax meet">' +
      '<defs><linearGradient id="sg' + i + (thumb ? 't' : '') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3b63"/><stop offset="1" stop-color="#0b1c33"/></linearGradient></defs>' +
      '<path d="M40 640 C40 520 80 450 150 425 L210 425 C280 450 320 520 320 640Z" fill="url(#sg' + i + (thumb ? 't' : '') + ')" stroke="' + c + '" stroke-width="3"/>' +
      '<path d="M150 425 L180 500 L210 425Z" fill="#f4f7fb"/><path d="M172 480 L180 500 L188 480 L186 440 L174 440Z" fill="' + c + '"/>' +
      '<rect x="162" y="370" width="36" height="62" rx="14" fill="#c9a37d"/>' +
      '<ellipse cx="180" cy="300" rx="64" ry="78" fill="#d9b48f"/>' +
      '<path d="M114 290 C112 210 160 190 184 192 C230 194 250 236 246 292 C236 252 214 238 180 238 C148 238 124 256 114 290Z" fill="#14100e"/>' +
      '<path d="M138 300 q10 -8 20 0M202 300 q10 -8 20 0" stroke="#3a2b20" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      (thumb ? '' : '<circle cx="180" cy="560" r="44" fill="' + c + '"/><text class="sil-ini" x="180" y="580" text-anchor="middle">' + initials(i) + '</text>') + '</svg>';
  }
  /* ---- pemutar video transparan (WebGL) ---- */
  function glPlayer(box, m) {
    var v = document.createElement('video'); v.src = m.video; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    var cv = document.createElement('canvas'); cv.className = 'pv'; cv.width = 720; cv.height = 1280;
    var gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    var fallback = function () { cv.remove(); v.className = 'pp'; v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border-radius:18px'; box.appendChild(v); v.play().catch(function () {}); };
    if (m.poster) { var p = document.createElement('img'); p.className = 'pp'; p.src = m.poster; p.alt = ''; box.appendChild(p); v.addEventListener('playing', function () { p.remove(); }, { once: true }); }
    if (!gl) { fallback(); return; }
    var vs = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var fs = 'precision mediump float;uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,vec2(u.x,u.y*.5)).rgb;float a=texture2D(t,vec2(u.x,.5+u.y*.5)).r;float f=smoothstep(1.,.94,u.y);a*=f;gl_FragColor=vec4(c*a,a);}';
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    box.appendChild(cv); var alive = true;
    function frame() { if (!alive) return; if (v.readyState >= 2) { gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } vidRaf = requestAnimationFrame(frame); }
    v.addEventListener('error', function () { alive = false; fallback(); });
    v.play().then(function () { frame(); }).catch(function () { alive = false; fallback(); });
  }
  function photo(m, thumb) {
    var img = document.createElement('img'); img.className = thumb ? 'tp' : 'pp'; img.src = m.photo; img.alt = ''; img.decoding = 'async';
    if (!thumb) { img.width = m.w; img.height = m.h; }
    return img;
  }
  function show(i, fromUser) {
    idx = (i + MEMBERS.length) % MEMBERS.length; elapsed = 0; t0 = 0;
    cancelAnimationFrame(vidRaf);
    var m = MEMBERS[idx], nm = EG.dict().members[idx], tm = EG.dict().team[idx], st = $('stage'), pr = $('person');
    st.style.setProperty('--ac', m.ac);
    pr.dataset.e = m.e; pr.innerHTML = ''; var box = document.createElement('div'); box.className = 'fig-box';
    if (m.video) glPlayer(box, m);
    else if (m.photo) { box.classList.add('photo'); box.style.aspectRatio = m.w + '/' + m.h; box.appendChild(photo(m)); }
    else box.innerHTML = silhouette(idx);
    pr.appendChild(box); void pr.offsetWidth;
    var info = $('tInfo'); info.style.animation = 'none'; void info.offsetWidth; info.style.animation = '';
    info.innerHTML = '<span class="lab">' + EG.esc(EG.t('t_label')) + '</span><p class="fn">' + EG.esc(nm[0]) + '</p><h2 class="ln">' + EG.esc(nm[1]) + '</h2>' +
      '<div class="card"><dl><dt>' + EG.esc(EG.t('t_role_lbl')) + '</dt><dd>' + EG.esc(tm.role) + '</dd><dt>' + EG.esc(EG.t('t_inst').split(' ')[0]) + '</dt><dd>' + EG.esc(EG.t('t_inst')) + '</dd></dl><p>' + EG.esc(tm.bio) + '</p></div>';
    $('tCount').textContent = (idx + 1) + ' / ' + MEMBERS.length;
    document.querySelectorAll('#tThumbs button').forEach(function (b, k) { b.classList.toggle('on', k === idx); });
    $('tBar').style.width = '0%';
  }
  function tick(ts) {
    if (!stageOn) return;
    if (playing) { if (!t0) t0 = ts - elapsed; elapsed = ts - t0; $('tBar').style.width = Math.min(100, elapsed / DUR * 100) + '%'; if (elapsed >= DUR) { show(idx + 1); } } else t0 = 0;
    drawParts(); raf = requestAnimationFrame(tick);
  }
  function drawParts() {
    var cv = pcv, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w) { cv.width = w; cv.height = h; }
    pctx.clearRect(0, 0, w, h); var ac = MEMBERS[idx].ac;
    if (!parts.length) for (var i = 0; i < 70; i++) parts.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, s: 0.0004 + Math.random() * 0.0008 });
    parts.forEach(function (p) { p.y -= p.s * 16; if (p.y < 0) { p.y = 1; p.x = Math.random(); } pctx.globalAlpha = 0.25 + 0.5 * Math.sin(p.y * 7); pctx.fillStyle = ac; pctx.beginPath(); pctx.arc(p.x * w, p.y * h, p.r, 0, 7); pctx.fill(); });
  }
  function buildThumbs() {
    var th = $('tThumbs'); th.innerHTML = '';
    MEMBERS.forEach(function (m, i) { var b = document.createElement('button'); b.style.setProperty('--c', m.ac); b.setAttribute('aria-label', EG.dict().members[i].join(' ')); if (m.photo) b.appendChild(photo(m, true)); else b.innerHTML = silhouette(i, true); b.onclick = function () { show(i); }; th.appendChild(b); });
  }
  function labels() {
    $('tPrev').innerHTML = ICON.prev; $('tNext').innerHTML = ICON.next; $('tPrev').setAttribute('aria-label', EG.t('t_prev')); $('tNext').setAttribute('aria-label', EG.t('t_next'));
    $('tPause').innerHTML = playing ? ICON.pause : ICON.play; $('tPause').setAttribute('aria-label', EG.t(playing ? 't_pause' : 't_play'));
    $('tThumbs').setAttribute('aria-label', EG.t('t_thumbs')); $('stage').setAttribute('aria-label', EG.t('t_stage'));
  }
  function key(e) {
    if (EG.current !== 'tim') return; var rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowRight') show(idx + (rtl ? -1 : 1)); else if (e.key === 'ArrowLeft') show(idx + (rtl ? 1 : -1)); else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggle(); }
  }
  function toggle() { playing = !playing; labels(); }
  pcv = $('stageCv'); pctx = pcv.getContext('2d');
  $('tPrev').onclick = function () { show(idx - 1); }; $('tNext').onclick = function () { show(idx + 1); }; $('tPause').onclick = toggle;
  document.addEventListener('keydown', key);
  EG.on(function () { buildThumbs(); labels(); show(idx); });
  EG.pages.tim = { enter: function () { stageOn = true; show(idx); t0 = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }, leave: function () { stageOn = false; cancelAnimationFrame(raf); cancelAnimationFrame(vidRaf); } };
})();
