/* Words light up as a recording of them is played. The timing is worked out on the device from the sound itself: where the
   voice pauses and dips, and how long each word should take to say. So every new recording follows along by itself.
   Follow.times(sound data, words) → [[start, end], …] in seconds; Follow.run(audio, address, words, elements) → stop() */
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
  var kept = {};
  function load(url, words) {
    return kept[url] = kept[url] || fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (b) {
      var C = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new C(1, 1, 22050); return new Promise(function (ok, no) { var p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }); })
      .then(function (d) { return times(d.getChannelData(0), d.sampleRate, words); }).catch(function () { delete kept[url]; return null; });
  }
  function run(audio, url, words, els) {
    var R = null, off = false, at = -1, raf = 0; load(url, words).then(function (r) { R = r; });
    function set(n) { if (n === at) return; at = n; els.forEach(function (el, i) { el.classList.toggle('fwNow', i === n); el.classList.toggle('fwDone', i < n); });
      var el = els[n]; if (el) { var b = el.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } }
    function tick() { if (off) return; if (R && !audio.paused) { var t = audio.currentTime + 0.04, n = -1; for (var i = 0; i < R.length; i++) if (t >= R[i][0]) n = i; if (n >= 0) set(n); } raf = requestAnimationFrame(tick); }
    tick();
    return function () { if (off) return; off = true; cancelAnimationFrame(raf); els.forEach(function (el) { el.classList.remove('fwNow', 'fwDone'); }); };
  }
  return { times: times, run: run, weight: weight };
})();
