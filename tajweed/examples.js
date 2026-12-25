/* The examples of the tajweed lessons: whole short verses recited by al-Husary, used by the Tajweed page and by the tajweed
   book in The Quran. The rules are marked as in the mushaf (a patch behind the letters, or a ring round them), but only once a
   verse is played: each mark appears when al-Husary reaches it and then stays. A verse is always played from its start to its end.
   data/tjbook.json: e = verses {s, a, n: surah, w: words, m: [rule, word, from, to, time in ms]} in the order they are heard.
   Word times: quran-align by Colin Fair (CC BY 4.0), for EveryAyah's recordings; the times inside a word are worked out from the
   length of each letter and madd. */
(function () {
  const CSS = `
.txB{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.txB button{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:6px 16px;border-radius:999px;border:2px solid var(--txc,#1b7f43);background:#fff;color:var(--txc,#1b7f43);font:700 15px/1.2 system-ui,sans-serif;cursor:pointer}
.txB .txAll{background:var(--txc,#1b7f43);color:#fff}
.txB button[hidden]{display:none}
.txB [aria-pressed=true]{background:color-mix(in srgb,var(--txc,#1b7f43) 14%,#fff)}
.txG{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px;margin:8px 0}
.txE{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:4px;min-width:0;margin:0;padding:10px 14px 8px;border:2px solid #d9d4c7;border-radius:16px;background:#fff;color:#1d1a16;cursor:pointer;font:inherit;text-align:center;-webkit-tap-highlight-color:transparent}
.txE:hover{border-color:var(--txc,#1b7f43)}.txE:focus-visible{outline:3px solid #f2b632;outline-offset:2px}
.txE.on{border-color:var(--txc,#1b7f43);box-shadow:0 0 0 3px color-mix(in srgb,var(--txc,#1b7f43) 25%,transparent)}
.txV{position:relative;display:block;isolation:isolate;margin:auto 0;padding:4px 2px;font-family:'KFGQPC Uthmanic Hafs','Amiri','Noto Naskh Arabic',serif;font-size:var(--txs,32px);line-height:2;direction:rtl;font-weight:400}
.txV s{text-decoration:none;white-space:nowrap;position:relative}
.txF{display:flex;align-items:center;justify-content:space-between;gap:8px;font:600 13px/1.3 system-ui,sans-serif;color:#6b6457;direction:ltr}
.txF b{color:var(--txc,#1b7f43);font-weight:700}
.txM{position:absolute;display:block;border-radius:6px;pointer-events:none;box-sizing:border-box;animation:txIn .22s ease-out}
.txM.f{background:var(--c);opacity:.5;mix-blend-mode:multiply;z-index:-1}
.txM.r{border:2.2px solid var(--c);border-radius:50%;opacity:var(--tjRo,.85)}
@keyframes txIn{from{opacity:0;transform:scale(1.35)}}
@media (prefers-reduced-motion:reduce){.txM{animation:none}}`;
  const S3 = (n) => String(n).padStart(3, '0'), REC = 'Husary_128kbps';
  // one player for every verse, started inside the tap: iPhones and iPads then let Play all go on to the next verse by itself
  let A = null; const HUSH = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
  let P = null;                                       // what is playing: {au, el, st, tm, id}
  let id = 0;
  function css() { if (document.getElementById('txCss')) return; const s = document.createElement('style'); s.id = 'txCss'; s.textContent = CSS; document.head.appendChild(s); }
  function stop() { id++; if (!P) return; const p = P; P = null; clearInterval(p.tm); if (p.au) { p.au.onended = p.au.onerror = p.au.onplaying = null; p.au.pause(); } p.el.classList.remove('on'); p.lab(false); }
  // where the letters of a mark are, on the line of the verse
  function box(v, sp, a, b) {
    const n = sp.firstChild, r = document.createRange(); r.setStart(n, Math.min(a, n.length)); r.setEnd(n, Math.min(b, n.length));
    const q = r.getBoundingClientRect(), w = sp.getBoundingClientRect(), o = v.getBoundingClientRect(), k = o.width / v.offsetWidth || 1;
    let x0 = q.left, x1 = q.right; if (!(q.width > .5)) { x0 = w.right - w.width * b / n.length; x1 = w.right - w.width * a / n.length; }
    return { l: (x0 - o.left) / k, w: (x1 - x0) / k, t: (w.top - o.top) / k, h: w.height / k };
  }
  function draw(st, all) {                            // the marks reached so far
    const R = st.R, v = st.v; v.querySelectorAll('.txM').forEach((m) => { if (all) m.remove(); });
    st.e.m.forEach((m, i) => {
      if (i >= st.n || (st.only() && m[0] !== st.rule)) return; if (!all && v.querySelector(`.txM[data-i="${i}"]`)) return;
      const T = R[m[0]], sp = v.querySelectorAll('s')[m[1]]; if (!T || !sp) return;
      const q = box(v, sp, m[2], m[3]), pad = T[1] === 'r' ? 3 : 0, w = Math.max(7, q.w), fs = parseFloat(getComputedStyle(v).fontSize), h = Math.min(q.h, fs * 1.62), t = q.t + (q.h - h) / 2;
      const el = document.createElement('i'); el.className = 'txM ' + T[1]; el.dataset.i = i; el.dataset.r = m[0]; el.style.setProperty('--c', T[0]); if (all) el.style.animation = 'none';
      Object.assign(el.style, { left: (q.l + q.w / 2 - w / 2 - pad) + 'px', width: (w + 2 * pad) + 'px', top: (t - pad) + 'px', height: (h + 2 * pad) + 'px' });
      v.appendChild(el);
    });
  }
  /* host: the element to fill; L: the lesson from tjbook.json; o: {base: path to the app's folder, toast(text)} */
  function show(host, D, rule, o) {
    css(); stop(); const L = D[rule], R = {}; for (const k in D) R[k] = D[k].r;
    let only = false, stage = null; try { only = localStorage.getItem('la.tjOnly') === '1'; const rg = JSON.parse(localStorage.getItem('la.tjRing')); if (rg != null) host.style.setProperty('--tjRo', (rg / 100).toFixed(2)); } catch (e) {}
    host.innerHTML = `<div class="txB"><button type="button" class="txAll"></button><button type="button" class="txOnly" aria-pressed="${only}">Only this rule</button><button type="button" class="txClr" hidden>Hide the marks</button></div><div class="txG"></div>`;
    const G = host.querySelector('.txG'), bAll = host.querySelector('.txAll'), bClr = host.querySelector('.txClr'), bOnly = host.querySelector('.txOnly');
    let queue = false;
    const lab = () => { bAll.textContent = queue ? '■ Stop' : '▶ Play all'; sts.forEach((s) => { s.b.textContent = P && P.st === s ? '■ Stop' : s.n ? '↻ Again' : '▶ Listen'; }); bClr.hidden = !sts.some((s) => s.n); };
    const sts = L.e.map((e) => {
      const el = document.createElement('button'); el.type = 'button'; el.className = 'txE'; el.setAttribute('aria-label', `Listen to ${e.n} ${e.a}`);
      el.innerHTML = '<span class="txV" lang="ar"></span><span class="txF"><span></span><b></b></span>'; const v = el.firstChild;
      e.w.forEach((w, i) => { if (i) v.append(' '); const s = document.createElement('s'); s.textContent = w.replace(/\u06DF/g, '\u06E0'); v.append(s); });
      el.querySelector('.txF span').textContent = `${e.n} ${e.a}`; G.appendChild(el);
      return { e, el, v, b: el.querySelector('.txF b'), n: 0, R, rule: +rule, only: () => only };
    });
    async function play(st, next) {
      stop(); const me = id; const fn = `${S3(st.e.s)}${S3(st.e.a)}.mp3`, url = `https://everyayah.com/data/${REC}/${fn}`, rel = `${o.base}audio/ev_${REC}/${fn}`;
      if (!A) { A = new Audio(); A.preload = 'auto'; A.src = HUSH; A.play().catch(() => {}); }
      P = { au: null, el: st.el, st, tm: 0, lab }; st.el.classList.add('on'); lab(true);
      let src = url; try { const r = await fetch(rel + '?dl=' + encodeURIComponent(url)); if (r.ok && /audio|octet|mpeg/.test(r.headers.get('content-type') || 'audio')) src = rel; } catch (e) {}   // kept in the app, so it works offline later
      if (me !== id) return;
      const au = P.au = A; let live = false; au.src = src;
      const tick = () => { if (me !== id || !live) return; const t = au.currentTime * 1000; let n = 0; while (n < st.e.m.length && st.e.m[n][4] <= t) n++; if (t > 0 && n > st.n) { st.n = n; draw(st); } };
      const fail = () => { if (me !== id) return; queue = false; stop(); o.toast && o.toast('Could not play al-Husary. It needs the internet the first time.'); };
      au.onplaying = () => { live = true; };
      au.onended = () => { if (me !== id || !live) return; st.n = st.e.m.length; draw(st); const q = queue; stop(); if (next && q) { queue = true; next(); } else { queue = false; lab(false); } };
      au.onerror = () => { if (me !== id) return; if (src !== url) { src = url; au.src = url; au.play().catch(() => {}); } else fail(); };
      P.tm = setInterval(tick, 25); au.play().catch((e) => { if (e && e.name === 'NotAllowedError') fail(); });
    }
    function from(i) { if (i >= sts.length) { queue = false; stop(); lab(false); return; } const s = sts[i]; s.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); play(s, () => { const me = id; setTimeout(() => { if (me === id && queue) from(i + 1); }, 700); }); }
    sts.forEach((s) => { s.el.onclick = () => { const was = P && P.st === s; queue = false; stop(); if (!was) play(s); else lab(false); }; });
    bAll.onclick = () => { const was = queue; queue = false; stop(); if (!was) { queue = true; from(0); } lab(!was); };
    bOnly.onclick = () => { only = !only; bOnly.setAttribute('aria-pressed', only); try { localStorage.setItem('la.tjOnly', only ? '1' : '0'); } catch (e) {} sts.forEach((s) => draw(s, true)); };
    bClr.onclick = () => { queue = false; stop(); sts.forEach((s) => { s.n = 0; draw(s, true); }); lab(false); };
    const re = () => { if (host.isConnected) sts.forEach((s) => s.n && draw(s, true)); };
    if (host.txRO) host.txRO.disconnect(); if (window.ResizeObserver) { host.txRO = new ResizeObserver(re); host.txRO.observe(G); }
    if (document.fonts && document.fonts.load) document.fonts.load("32px 'KFGQPC Uthmanic Hafs'").then(re).catch(() => {});
    lab(false); return { stop: () => { queue = false; stop(); } };
  }
  const key = (T) => `<i class="txK ${T[1]}" style="--c:${T[0]}"></i>`;
  window.TjEx = { show, stop, key };
})();
