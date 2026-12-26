/* The words of a recording: they light up as it plays, and each one can be tapped and heard on its own.
   Only the whole duaa is ever recorded. The device finds where every word starts and ends by itself: follow-model.json knows
   the sound of each Arabic letter (learned from the site's own 2,744 clips and tuned to the teacher's voice), and the written
   words are matched to the recording letter by letter. If that can't load, the loudness of the voice is used instead.
   Words that are read into each other (the next one starts with hamzat wasl, a sukoon or a shaddah, or a noon or tanween
   merges into it) make one group, unless the voice paused between them.
   Follow.get(address, words) → { buf, T: [[start, end], …], g: [group of each word] }
   Follow.run(audio, address, words, elements) → stop();   Follow.play(info, group, done) → stop() */
window.Follow = (function () {
  // how long a word takes to say, from its letters and marks
  function weight(w, first) {
    var t = 0, L = [...String(w).normalize('NFC')], V = /[\u064e\u064f\u0650]/, i, c, p;
    for (i = 0; i < L.length; i++) { c = L[i]; p = L[i - 1] || '';
      if (/[\u064b\u064c\u064d]/.test(c)) t += 0.9; else if (V.test(c)) t += 0.5; else if (c === '\u0651') t += 0.55; else if (c === '\u0670') t += 0.6; else if (c === '\u0653') t += 0.8; else if (c === '\u0652') t += 0.1;
      else if (c === 'آ') t += 1.4; else if (/[اىٱ]/.test(c)) t += i ? 0.6 : first ? 0.6 : 0.15; else if (/[وي]/.test(c) && V.test(p) && !/[\u064e-\u0652]/.test(L[i + 1] || '')) t += 0.65; else if (/[\u0621-\u064a]/.test(c)) t += 0.5; }
    return Math.max(0.8, t + 0.2);
  }
  function level(data, rate) {   // loudness every 10 ms, 0 (quiet) to 1 (loud)
    var n = Math.round(rate / 100), m = Math.floor(data.length / n), e = new Float32Array(m), i, j, s, x, p = 0;
    for (i = 0; i < m; i++) { s = 0; for (j = 0; j < n; j++) { x = data[i * n + j]; s += (x - 0.9 * p) * (x - 0.9 * p); p = x; } e[i] = 10 * Math.log10(s / n + 1e-9); }
    var o = Array.from(e).sort(function (a, b) { return a - b; }), hi = o[Math.floor(m * 0.95)] || 0, lo = Math.max(o[Math.floor(m * 0.04)] || 0, hi - 45);
    var r = new Float32Array(m); for (i = 0; i < m; i++) { s = 0; j = 0; for (var k = Math.max(0, i - 1); k <= Math.min(m - 1, i + 1); k++) { s += e[k]; j++; } r[i] = Math.max(0, Math.min(1, (s / j - lo) / Math.max(6, hi - lo))); }
    return r;
  }
  function times(data, rate, words) {
    var E = level(data, rate), m = E.length, Q = 0.32, N = words.length, i, j, k; if (!N || m < 10) return null;
    var a = 0, b = m - 1; while (a < m - 3 && !(E[a] > Q && E[a + 1] > Q && E[a + 2] > Q)) a++; while (b > a + 3 && !(E[b] > Q && E[b - 1] > Q && E[b - 2] > Q)) b--; b++;
    var hush = new Uint8Array(m); for (i = a; i < b;) { if (E[i] > Q) { i++; continue; } j = i; while (j < b && E[j] <= Q) j++; if (j - i >= 17) for (k = i; k < j; k++) hush[k] = 1; i = j; }   // pauses of 0.17 s or more
    var st = Math.max(2, Math.ceil((b - a) / 1500)), T = Math.floor((b - a) / st), on = [0], gap = [0], dip = [];   // time spoken, and time paused, up to each step
    for (i = 0; i <= T; i++) { var f = a + i * st, s = 0, h = 0; for (k = f; k < f + st && k < b; k++) { if (hush[k]) h++; else s++; } on.push(on[i] + s); gap.push(gap[i] + h); dip.push(f >= b ? 0 : hush[f] ? 0 : E[Math.min(f, m - 1)]); }
    var W = words.map(function (w, x) { return weight(w, !x); }), sum = W.reduce(function (x, y) { return x + y; }, 0), all = on[T], D = W.map(function (w) { return Math.max(6, w / sum * all); });
    // the best place for every word to end: near its expected length, at a dip in the voice, and never with a pause inside a word
    var best = [new Float64Array(T + 1).fill(1e9)], from = []; best[0][0] = 0; var cum = 0;
    for (i = 0; i < N; i++) { var P = best[i], C = new Float64Array(T + 1).fill(1e9), F = new Int32Array(T + 1); cum += D[i]; from.push(F); best.push(C);
      for (j = i + 1; j <= T; j++) { if (i === N - 1 && j !== T) continue; var lim = D[i] * 3.2 + 12;
        for (k = j - 1; k >= 0; k--) { var sp = on[j] - on[k]; if (sp > lim) break; if (P[k] >= 1e9 || sp < 3) continue;
          var ln = Math.log(sp / D[i]), c = P[k] + ln * ln * 3 + dip[j] * 1.6, x = k, y = j; while (x < j && hush[a + x * st]) x++; while (y > x && hush[a + (y - 1) * st]) y--; c += (gap[y] - gap[x]) * 0.12;
          if (c < C[j]) { C[j] = c; F[j] = k; } } }
      for (j = 0; j <= T; j++) if (C[j] < 1e9) { var off = (on[j] - cum) / Math.max(60, all) * 4; C[j] += off * off * 0.15; } }
    if (best[N][T] >= 1e9) { var t = a, out = []; for (i = 0; i < N; i++) { var q = W[i] / sum * (b - a); out.push([t / 100, (t + q) / 100]); t += q; } return out; }
    var R = []; j = T; for (i = N - 1; i >= 0; i--) { k = from[i][j]; var u = a + k * st, v = a + j * st; while (u < v && hush[u]) u++; while (v > u && hush[v - 1]) v--; R.unshift([u / 100, v / 100]); j = k; }
    return R;
  }

  // ---------- the sounds of a word, as it is read joined to the words around it ----------
  var CON = {}; 'ب b,ت t,ث th,ج j,ح H,خ kh,د d,ذ dh,ر r,ز z,س s,ش sh,ص S,ض D,ط T,ظ Z,ع E,غ gh,ف f,ق q,ك k,ل l,م m,ن n,ه h,و w,ي y,ء \',أ \',إ \',ؤ \',ئ \',ة t'.split(',').forEach(function (x) { x = x.split(' '); CON[x[0]] = x[1]; });
  var has = function (m, c) { return m.indexOf(c) >= 0; }, FA = '\u064e', DA = '\u064f', KA = '\u0650', SH = '\u0651', SU = '\u0652', FN = '\u064b', DN = '\u064c', KN = '\u064d', SM = '\u0670';
  function units(w) {
    w = String(w).normalize('NFC').replace(/\u0640\u064e?\u0654\u064e?\u0627/g, 'آ').replace(/\u0640\u0654/g, 'ئ').replace(/\u0653/g, '').replace(/[^\u0621-\u0652\u0670\u0671]/g, '').replace(/\u0640/g, ''); var U = [];
    [...w].forEach(function (c) { if (/[\u064b-\u0652\u0670]/.test(c)) { if (U.length) U[U.length - 1][1] += c; } else U.push([c, '']); }); return U;
  }
  var vow = function (m) { return has(m, FA) ? 'a' : has(m, DA) ? 'u' : has(m, KA) ? 'i' : ''; };
  function phones(words) {
    return words.map(function (w, wi) {
      var U = units(w), P = [], n = U.length, last = wi === words.length - 1;
      U.forEach(function (x, i) { var c = x[0], m = x[1], nx = U[i + 1], e = P[P.length - 1];
        if ((c === 'ا' || c === 'ٱ') && !vow(m) && !has(m, FN)) {
          if (i === 0 || (i === 1 && /[وفبكل]/.test(U[0][0]) && nx && nx[0] === 'ل')) { if (i === 0 && wi === 0) P.push("'", nx && nx[0] === 'ل' ? 'a' : 'i'); return; }
          if (e === 'a') P[P.length - 1] = 'aa'; return; }
        if (c === 'ى' && !vow(m) && !has(m, SH)) { if (e === 'a') P[P.length - 1] = 'aa'; else if (e === 'i') P[P.length - 1] = 'ii'; return; }
        if (c === 'ا' || c === 'ٱ') c = 'أ'; if (c === 'ى') c = 'ي';
        if (c === 'ل' && !has(m, SU) && !vow(m) && !has(m, SH) && nx && has(nx[1], SH)) return;   // sun letters
        if ((c === 'و' || c === 'ي') && !vow(m) && !has(m, SH) && !/[\u064b-\u064d]/.test(m) && e === (c === 'و' ? 'u' : 'i')) { P[P.length - 1] = c === 'و' ? 'uu' : 'ii'; return; }
        if (c === 'آ') { P.push("'", 'aa'); return; }
        if (c === 'ة' && last && i === n - 1) { P.push('h'); return; }
        var p = CON[c]; if (!p) return; P.push(p); if (has(m, SH)) P.push(p);
        if (last && i === n - 1) { if (has(m, FN)) P.push('aa'); return; }
        if (has(m, SM)) P.push('aa'); else if (vow(m)) P.push(vow(m)); else if (has(m, FN)) P.push('a', 'n'); else if (has(m, DN)) P.push('u', 'n'); else if (has(m, KN)) P.push('i', 'n'); });
      if (/(الله|لله|اللهم)$/.test(String(w).normalize('NFC').replace(/ٱ/g, 'ا').replace(/[^\u0621-\u064a]/g, ''))) for (var q = P.length - 1; q > 0; q--) if (P[q] === 'h' && P[q - 1] === 'a') { P[q - 1] = 'aa'; break; }
      if (last && P.length > 1 && P[P.length - 1] === P[P.length - 2]) P.pop();
      if (!last && /^(aa|ii|uu)$/.test(P[P.length - 1] || '')) { var u = units(words[wi + 1])[0]; if (u && /[اٱ]/.test(u[0]) && !vow(u[1])) P[P.length - 1] = P[P.length - 1][0]; }
      return P.length ? P : ['a']; });
  }
  // ---------- the recording as numbers the model understands (13 cepstra and how they change, every 10 ms, 16 kHz) ----------
  var TB = null;
  function tables() { if (TB) return TB; var m = function (f) { return 2595 * Math.log10(1 + f / 700); }, NB = 24, lo = m(80), hi = m(7600), pt = [], B = [], C = [], H = [], i, k; for (i = 0; i < NB + 2; i++) pt.push(700 * (Math.pow(10, (lo + (hi - lo) * i / (NB + 1)) / 2595) - 1) / 16000 * 512);
    for (i = 0; i < NB; i++) { var a = pt[i], b = pt[i + 1], c = pt[i + 2], row = []; for (k = 0; k < 257; k++) { var v = Math.max(0, Math.min((k - a) / (b - a), (c - k) / (c - b))); if (v > 0) row.push([k, v]); } B.push(row); }
    for (i = 0; i < 13; i++) { C.push([]); for (k = 0; k < NB; k++) C[i].push(Math.cos(Math.PI / NB * (k + 0.5) * i) * Math.sqrt(2 / NB)); } for (i = 0; i < 400; i++) H.push(0.54 - 0.46 * Math.cos(2 * Math.PI * i / 399)); return TB = { B: B, C: C, H: H }; }
  function fft(re, im) { var n = 512, i, j = 0, k, l; for (i = 1; i < n; i++) { var b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; } }
    for (l = 2; l <= n; l <<= 1) { var an = -2 * Math.PI / l, wr = Math.cos(an), wi = Math.sin(an); for (i = 0; i < n; i += l) { var cr = 1, ci = 0; for (k = 0; k < l / 2; k++) { var p = i + k, q = p + l / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; var z = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = z; } } } }
  function feats(x) { var t = tables(), n = Math.max(1, Math.floor((x.length - 400) / 160) + 1), L = [], mx = -99, i, j, k, re = new Float64Array(512), im = new Float64Array(512);
    for (i = 0; i < n; i++) { re.fill(0); im.fill(0); for (j = 0; j < 400; j++) { k = i * 160 + j; re[j] = ((x[k] || 0) - (k ? 0.97 * (x[k - 1] || 0) : 0)) * t.H[j]; } fft(re, im); var r = t.B.map(function (b) { var s = 0; for (var q = 0; q < b.length; q++) { var z = b[q][0]; s += (re[z] * re[z] + im[z] * im[z]) * b[q][1]; } return Math.log(s + 1e-8); }); for (j = 0; j < 24; j++) if (r[j] > mx) mx = r[j]; L.push(r); }
    var c = L.map(function (r) { return t.C.map(function (w) { var s = 0; for (var q = 0; q < 24; q++) s += Math.max(r[q], mx - 16) * w[q]; return s; }); });
    for (k = 0; k < 13; k++) { var u = 0, v = 0; for (i = 0; i < n; i++) u += c[i][k]; u /= n; for (i = 0; i < n; i++) v += (c[i][k] - u) * (c[i][k] - u); v = Math.sqrt(v / n) + 1e-3; for (i = 0; i < n; i++) c[i][k] = (c[i][k] - u) / v; }
    var at = function (q) { return c[Math.max(0, Math.min(n - 1, q))]; }; return c.map(function (r, q) { var a = at(q + 2), b = at(q - 2), d = at(q + 1), e = at(q - 1); return r.concat(r.map(function (_, z) { return ((a[z] - b[z]) * 0.2 + (d[z] - e[z]) * 0.1) * 2.5; })); }); }
  // ---------- matching the letters to the recording: the best path through them ----------
  function align(x16, words, M) {   // x16: 16 kHz sound
    var E = level(x16, 16000), Q = 0.32, a = 0, b = E.length - 1, i, j, t, k; while (a < b - 3 && !(E[a] > Q && E[a + 1] > Q && E[a + 2] > Q && E[a + 6] > Q)) a++; while (b > a + 3 && !(E[b] > Q && E[b - 1] > Q && E[b - 2] > Q)) b--; b++;
    var o = Math.max(0, a - 30) * 160, F = feats(x16.subarray(o, Math.min(x16.length, (b + 25) * 160))), T = F.length, S = [[M.ix['sil|0'], -1, 1]];
    phones(words).forEach(function (P, w) { P.forEach(function (p) { for (var q = 0; q < (/^[aiu]$/.test(p) ? 2 : 3); q++) S.push([M.ix[p + '|' + q], w, 0]); }); S.push([M.ix['sil|0'], -1, 1]); });
    var N = S.length; if (S.some(function (s) { return s[0] == null; }) || T < N * 0.6) return null;
    var use = Array.from(new Set(S.map(function (s) { return s[0]; }))), K = M.K, ll = new Float32Array(M.st.length), D = new Float64Array(N).fill(-1e9), BP = []; 
    for (t = 0; t < T; t++) { var f = F[t];
      for (i = 0; i < use.length; i++) { var u = use[i], g = [], top = -1e9; for (k = 0; k < K; k++) { var z = (u * K + k), s = M.g[z], y = z * 26; for (j = 0; j < 26; j++) { var df = f[j] - M.mu[y + j]; s -= 0.5 * df * df * M.iv[y + j]; } g.push(s); if (s > top) top = s; } var sm = 0; for (k = 0; k < K; k++) sm += Math.exp(g[k] - top); ll[u] = (top + Math.log(sm)) * 0.35; }
      if (!t) { D[0] = ll[S[0][0]]; D[1] = ll[S[1][0]]; BP.push(null); continue; }
      var bp = new Uint8Array(N), G = new Float64Array(N); for (i = 0; i < N; i++) { var m = D[i] - 0.3, w = 0; if (i && D[i - 1] - 1.2 > m) { m = D[i - 1] - 1.2; w = 1; } if (i > 1 && S[i - 1][2] && D[i - 2] - 1.2 > m) { m = D[i - 2] - 1.2; w = 2; } G[i] = m + ll[S[i][0]]; bp[i] = w; } D = G; BP.push(bp); }
    j = D[N - 1] >= D[N - 2] ? N - 1 : N - 2; if (D[j] < -1e8) return null; var R = words.map(function () { return [1e9, -1]; });
    for (t = T - 1; t >= 0; t--) { var W = S[j][1]; if (W >= 0) { R[W][0] = Math.min(R[W][0], t); R[W][1] = Math.max(R[W][1], t); } if (t) j -= BP[t][j]; }
    var off = o / 16000 + 0.0125; R = R.map(function (r) { return [off + r[0] * 0.01, off + r[1] * 0.01 + 0.01]; });
    R[0][0] = Math.max(R[0][0], Math.min(a / 100 - 0.06, R[0][1] - 0.1)); var z1 = R[R.length - 1]; z1[1] = Math.max(Math.min(z1[1], b / 100 + 0.22), b / 100); return R;
  }
  function joins(w, p) {   // is this word read into from the one before it?
    var u = units(w), q = units(p); if (!u.length || !q.length) return false; var f = u[0], l = q[q.length - 1], k = q[q.length - 2];
    if (/[اٱ]/.test(f[0]) && !vow(f[1]) && !has(f[1], FN)) return true; if (has(f[1], SH) || has(f[1], SU)) return true;
    return ((l[0] === 'ن' && has(l[1], SU)) || /[\u064b-\u064d]/.test(l[1]) || (/[اى]/.test(l[0]) && k && has(k[1], FN))) && /[يرملون]/.test(f[0]);
  }
  function groups(words, T) { var g = [0]; for (var i = 1; i < words.length; i++) g.push(joins(words[i], words[i - 1]) && (!T || T[i][0] - T[i - 1][1] < 0.12) ? g[i - 1] : g[i - 1] + 1); return g; }
  var here = document.currentScript && document.currentScript.src || location.href, MODEL = null, kept = {};
  function model() { return MODEL = MODEL || fetch(new URL('follow-model.json?v=1', here).href).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) { m.ix = {}; m.st.forEach(function (s, i) { m.ix[s] = i; }); m.mu = Float32Array.from(m.mu); m.iv = Float32Array.from(m.iv); m.g = Float32Array.from(m.g); return m; }).catch(function () { MODEL = null; return null; }); }
  var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  function to16(d) { var n = Math.ceil(d.duration * 16000), slow = function () { var x = d.getChannelData(0), r = d.sampleRate / 16000, y = new Float32Array(Math.floor(x.length / r)); for (var i = 0; i < y.length; i++) { var s = 0, c = 0; for (var k = Math.floor(i * r); k < (i + 1) * r; k++) { s += x[k] || 0; c++; } y[i] = s / c; } return y; };
    try { var o = new OAC(1, n, 16000), s = o.createBufferSource(); s.buffer = d; s.connect(o.destination); s.start(); return new Promise(function (ok, no) { o.oncomplete = function (e) { ok(e.renderedBuffer.getChannelData(0)); }; var p = o.startRendering(); if (p && p.catch) p.catch(no); }).catch(slow); } catch (e) { return Promise.resolve(slow()); } }
  function get(url, words) {
    return kept[url] = kept[url] || Promise.all([model(), fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { var c = new OAC(1, 1, 44100); return new Promise(function (ok, no) { var p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }); })]).then(function (r) {
      var d = r[1]; return to16(d).then(function (x) { var T = null; try { T = r[0] && align(x, words, r[0]); } catch (e) {} T = T || times(x, 16000, words); if (!T) throw 0; return { buf: d, T: T, g: groups(words, T) }; }); })
      .catch(function () { delete kept[url]; return null; });
  }
  // ---------- playing one word (or a few joined ones) out of the recording ----------
  var AC = null, now = null;
  var tap = function () { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(function () {}); };   // inside a tap, or phones keep it silent
  function quiet() { var n = now; if (!n) return; now = null; try { n.s.stop(); } catch (e) {} clearTimeout(n.t); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) {} n.done(); }
  function play(info, group, done) {
    quiet(); tap(); var I = []; info.g.forEach(function (g, i) { if (g === group) I.push(i); }); var N = info.T.length, z = I[I.length - 1], a = Math.max(0, info.T[I[0]][0] - 0.015), b = Math.min(info.buf.duration, info.T[z][1] + (z === N - 1 ? 0.08 : 0.015)), s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime + 0.03, l = b - a;
    s.buffer = info.buf; s.connect(v); v.connect(AC.destination); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + 0.012); v.gain.setValueAtTime(1, t + Math.max(0.02, l - 0.04)); v.gain.linearRampToValueAtTime(0, t + l); s.start(t, a, l + 0.01);
    var me = now = { s: s, done: done, t: setTimeout(function () { if (now === me) quiet(); }, l * 1000 + 700) }; s.onended = function () { if (now === me) quiet(); }; return function () { if (now === me) quiet(); };
  }
  function run(audio, url, words, els) {
    var R = null, off = false, at = -1, raf = 0; get(url, words).then(function (r) { R = r && r.T; });
    function set(n) { if (n === at) return; at = n; els.forEach(function (el, i) { el.classList.toggle('fwNow', i === n); el.classList.toggle('fwDone', i < n); });
      var el = els[n]; if (el) { var b = el.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } }
    function tick() { if (off) return; if (R && !audio.paused) { var t = audio.currentTime + 0.04, n = -1; for (var i = 0; i < R.length; i++) if (t >= R[i][0]) n = i; if (n >= 0) set(n); } raf = requestAnimationFrame(tick); }
    tick();
    return function () { if (off) return; off = true; cancelAnimationFrame(raf); els.forEach(function (el) { el.classList.remove('fwNow', 'fwDone'); }); };
  }
  return { get: get, run: run, play: play, tap: tap, quiet: quiet, groups: groups, _align: align, _phones: phones, _times: times };
})();
