/* Duaas by heart. The words are hidden; the pupil says the duaa and the Qur'an voice model (on the device, nothing is sent anywhere) checks each
   word: right words appear, a wrong or missed one is asked for again. A try with too many mistakes, or with a word shown, does not pass: the pupil
   reads the duaa a few times while looking, then tries again. A pass gives the class teacher's stamp.
   Kept on the device in localStorage "la.duh": { "<class>/<pupil>": { p: { "<part>": 1 }, d: { "<duaa>": "<date>" } } } (app.js sends the passes with the pupil's record). */
(function () {
  'use strict';
  const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const who = () => { const c = J('la.cls', {}); return c.cid ? c.cid + '/' + (c.sid || '') : 'me'; };
  const mine = () => { const m = (J('la.duh', {}) || {})[who()] || {}; return { p: m.p || {}, d: m.d || {} }; };
  const keep = (m) => { const a = J('la.duh', {}) || {}; a[who()] = m; try { localStorage.setItem('la.duh', JSON.stringify(a)); } catch (e) {} };
  const parts = (d) => d.b.filter((x) => x[0] === 'a');

  // ---------- the text: which words are said, and how the voice model spells them ----------
  const LET = /[\u0621-\u064a\u0671]/;
  function spell(w) {
    w = w.normalize('NFC').replace(/[^\u0621-\u0652\u0670\u0671\u0654\u0653]/g, '').replace(/\u0640\u064e?\u0654\u0627/g, 'آ').replace(/\u0640?\u064e\u0654\u0627/g, 'آ').replace(/\u0640\u0654/g, 'ئ').replace(/\u0671/g, 'ا').replace(/\u0653/g, '');
    w = w.replace(/ى[َ]?\u0670/g, 'ى').replace(/و\u0670/g, 'ا');
    w = /^(ال|لل|و?ب?ال)?رَّ?ّ?َ?حْمَ\u0670ن|ه[َ]?\u0670ذ|ذ[َ]?\u0670ل|ل[َ]?\u0670ك|إِل[َ]?\u0670ه|ل[َ]?\u0670ئ|الل/.test(w) ? w.replace(/\u0670/g, '') : w.replace(/\u064e?(\u0651?)\u0670/g, '\u064e$1ا');
    w = w.replace(/\u064eآ/g, '\u064eا').replace(/\u0650ى$/, '\u0650ي');
    w = w.replace(/^ءَا/, 'آ').replace(/^([\u0621-\u064a])([\u064b-\u0650])?\u0651/, '$1$2');       // no doubling on the first letter
    return w.replace(/([\u064b-\u0650])\u0651/g, '\u0651$1');                                           // the model writes the shaddah before its vowel
  }
  function words(text) {   // [{ t: as shown, s: for the model, or '' when it is not said (an alternative in brackets, a number, "or he said") }] and '\n'
    const out = []; let off = 0, dash = false;
    for (const line of text.split('\n')) {
      if (out.length) out.push('\n');
      for (const t of line.trim().split(/\s+/)) {
        if (!t) continue; if (t === '–') { dash = !dash; out.push({ t, s: '' }); continue; }
        if (/^[([]/.test(t)) off = 1; out.push({ t, s: !off && !dash && LET.test(t) ? spell(t) : '' }); if (/[)\]][،.:؛]*$/.test(t)) off = 0;
      }
    }
    return out;
  }

  // ---------- the voice model (the one the Qaaidah and Bridge pages use) ----------
  const CFG = () => { const c = J('la.vr', {}) || {}; return { q: c.v === 3 && c.q === 'fast' ? 'fast' : 'accurate', st: Math.min(10, Math.max(1, +(c.st || 5))) }; };
  const V = { w: null, st: 'none', pc: 0, id: 0, cb: {}, on: null,
    load() {
      if (this.w) return; this.st = 'loading'; const dl = {}, tell = () => this.on && this.on();
      try { this.w = new Worker(new URL('../verify-worker.js', location.href), { type: 'module' }); } catch (e) { this.st = 'error'; return tell(); }
      const fail = () => { this.st = 'error'; for (const k in this.cb) this.cb[k](null); this.cb = {}; try { this.w.terminate(); } catch (e) {} this.w = null; tell(); };
      this.w.onerror = fail;
      this.w.onmessage = (ev) => { const m = ev.data;
        if (m.type === 'progress') { dl[m.file] = [m.loaded, m.total]; let a = 0, b = 0; for (const k in dl) { a += dl[k][0] || 0; b += dl[k][1] || 0; } this.pc = b ? Math.min(99, Math.round(a / b * 100)) : 0; tell(); }
        else if (m.type === 'ready') { this.st = 'ready'; tell(); } else if (m.type === 'error') fail();
        else if (m.type === 'checked' && this.cb[m.id]) { const f = this.cb[m.id]; delete this.cb[m.id]; f(m); } };
      this.w.postMessage({ type: 'load', quality: CFG().q, threads: /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? 1 : 0 });
    },
    align(audio, tries) { return new Promise((ok) => { if (!this.w) return ok(null); const id = ++this.id; this.cb[id] = ok; this.w.postMessage({ type: 'align', id, audio, tries }, [audio.buffer]); }); } };

  // how far the reading went from this starting word, and which words were not right
  function judge(t, thr) {
    let best = -1e9, at = 0, sum = 0; const ok = []; const E = (i) => Math.max(-12, t.e[i]);
    best = E(0); t.w.forEach((lp, i) => { const s = lp.reduce((a, b) => a + b, 0), g = s / Math.max(1, lp.length) > thr; ok.push(g); sum += g ? Math.max(-3, s) : -6; if (sum + E(i + 1) > best) { best = sum + E(i + 1); at = i + 1; } });
    return { n: at, ok: ok.slice(0, at), score: best, more: at < t.w.length && t.e[at] < -11 };   // more: something else was said after the last word that fits
  }

  // ---------- the microphone: speech cut into phrases at the pauses ----------
  function Mic(cb) {
    let st, ac, sp, src, on = true, floor = 0.004, run = 0, seg = null, pre = [], quiet = 0, last = performance.now(), looked = 0;
    const len = (s) => s.c.reduce((a, c) => a + c.length, 0) / ac.sampleRate, close = (rest) => { const s = seg; seg = rest ? { c: rest } : null; quiet = 0; looked = 0; if (len(s) > 0.35) cb.phrase(s, !!rest); };
    const M = { get rate() { return ac.sampleRate; },
      async open() {
        st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); if (!on) { st.getTracks().forEach((t) => t.stop()); return; }
        ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') try { await ac.resume(); } catch (e) {}
        src = ac.createMediaStreamSource(st); sp = ac.createScriptProcessor(4096, 1, 1); const mute = ac.createGain(); mute.gain.value = 0; src.connect(sp); sp.connect(mute); mute.connect(ac.destination);
        sp.onaudioprocess = (e) => { if (!on) return; const c = new Float32Array(e.inputBuffer.getChannelData(0)), dt = c.length / ac.sampleRate; let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i]; c.r = Math.sqrt(s / c.length);
          const loud = c.r > Math.max(floor * 2.6, 0.006); if (!loud) floor = floor * 0.95 + c.r * 0.05; else floor = Math.min(floor * 1.003, 0.05); run = loud ? run + 1 : 0; cb.level(c.r, loud); if (run >= 2) last = performance.now();
          if (!seg) { pre.push(c); while (pre.length * dt > 0.45) pre.shift(); if (run >= 2) { seg = { c: pre }; pre = []; quiet = 0; } }
          else { seg.c.push(c); quiet = c.r > Math.max(floor * 1.8, 0.004) ? 0 : quiet + dt; const L = len(seg);
            if (quiet > 0.8) close(); else if (L > 11) { const n = seg.c.length, k = Math.ceil(3 / dt); let m = n - 1; for (let i = n - 2; i > n - k; i--) if (seg.c[i].r < seg.c[m].r) m = i; const rest = seg.c.splice(m); close(rest); }   // a long breath: cut at its quietest moment
            else if (L - looked > 1.6) { looked = L; cb.look(seg); } }
          if (performance.now() - last > 25000) cb.idle(); };
      },
      close() { on = false; if (seg && ac && len(seg) > 0.6) cb.phrase(seg, false); seg = null; try { sp.disconnect(); src.disconnect(); } catch (e) {} try { st.getTracks().forEach((t) => t.stop()); } catch (e) {} try { ac.close(); } catch (e) {} } };
    return M;
  }
  async function to16k(chunks, rate) {
    const n = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
    try { const oc = new OfflineAudioContext(1, Math.ceil(n * 16000 / rate), 16000), b = oc.createBuffer(1, n, rate); b.copyToChannel(all, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(); return (await oc.startRendering()).getChannelData(0).slice(); }
    catch (e) { const r = rate / 16000, y = new Float32Array(Math.floor(n / r)); for (let i = 0; i < y.length; i++) y[i] = all[Math.floor(i * r)]; return y; }
  }

  // ---------- the sound of the stamp coming down on the page (made here, so there is no file to load) ----------
  const Thud = (() => {
    let c;
    function draw(x, t, out) {
      const N = x.createBuffer(1, x.sampleRate * 0.4, x.sampleRate), d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const amp = (at, v, len) => { const g = x.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, at + len); g.connect(out); return g; };
      const tone = (at, a, b, v, len) => { const o = x.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(a, at); o.frequency.exponentialRampToValueAtTime(b, at + len * 0.6); o.connect(amp(at, v, len)); o.start(at); o.stop(at + len + 0.02); };
      const hiss = (at, type, f, q, v, len) => { const s = x.createBufferSource(), k = x.createBiquadFilter(); s.buffer = N; k.type = type; k.frequency.value = f; k.Q.value = q; s.connect(k); k.connect(amp(at, v, len)); s.start(at); s.stop(at + len + 0.02); };
      tone(t, 180, 70, 0.5, 0.2); tone(t, 480, 250, 0.42, 0.1);           // the desk under the page: a deep thump and a knock small speakers can play
      hiss(t, 'bandpass', 800, 0.8, 1.5, 0.085); hiss(t, 'highpass', 2600, 0.7, 0.3, 0.03);   // rubber hitting paper
      hiss(t + 0.21, 'bandpass', 1900, 1.1, 0.16, 0.05);                    // and lifting off again
    }
    function joy(x, t, out) {   // well done! five quick rising notes, a bright finish, and sparkles
      const note = (at, f, v, len) => [[1, 1, 'triangle'], [2, 0.28, 'sine'], [3, 0.1, 'sine']].forEach(([m, k, type]) => { const o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.value = f * m;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v * k, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len / Math.sqrt(m)); o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.02); });
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => note(t + i * 0.09, f, 0.3, 0.4));
      [523.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f) => note(t + 0.52, f, 0.17, 1.5));
      [2093, 2637, 3136, 2793.8, 3520, 4186].forEach((f, i) => note(t + 0.66 + i * 0.075, f, 0.055, 0.35));
    }
    const session = (k) => { try { if (navigator.audioSession) navigator.audioSession.type = k; } catch (e) {} };
    return { draw, joy,
      ready() { session('auto'); try { c = c || new (window.AudioContext || window.webkitAudioContext)(); if (c.state !== 'running') c.resume().catch(() => {}); } catch (e) {} },   // must be inside a tap, or phones keep it silent
      async play(wait) { if (!c) return; const at = performance.now() + wait; session('playback'); try { if (c.state !== 'running') await c.resume(); const g = c.createGain(); g.gain.value = 0.9; const lim = c.createDynamicsCompressor(); g.connect(lim); lim.connect(c.destination); draw(c, c.currentTime + Math.max(0.01, (at - performance.now()) / 1000), g); joy(c, c.currentTime + Math.max(0.01, (at + 430 - performance.now()) / 1000), g); } catch (e) {} setTimeout(() => session('auto'), wait + 2900); } };
  })();

  // ---------- the screen ----------
  const css = `
.hvTop{display:grid;grid-template-columns:1fr 1.25fr;gap:6px;margin:0 0 16px;padding:6px;border-radius:16px;background:#e3ebf5}.hvTop button{min-height:52px;padding:6px 8px;border-radius:12px;background:none;color:var(--ink);font-size:16.5px;font-weight:600;line-height:1.2}.hvTop [data-heart]{background:#f7a833;color:#2b1a00}.hvTop [data-learn][aria-pressed=true]{background:#fff;box-shadow:0 1px 4px #15243f33}.hvTop [data-heart][aria-pressed=true]{box-shadow:inset 0 0 0 3px #b86c00}.hvTip{margin:0 0 14px;padding:12px 14px;border-radius:14px;background:#fff3dc;color:#5a3a00;font-size:15.5px}.hvTip b{font-weight:600}
.hvGo{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:58px;margin-top:16px;padding:10px 18px;border-radius:16px;background:#f7a833;color:#2b1a00;font-size:19px;font-weight:600}.hvGo:active{transform:scale(.985)}.hvGo small{display:block;font-weight:400;font-size:14.5px}
.card{position:relative}.hvSt{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:10px 14px;border-radius:14px;background:#e6f5eb;color:#175c33}.hvSt img{width:104px;margin:-6px 0;transform:rotate(-5deg);mix-blend-mode:multiply}.hvSt b{font-weight:600}
.ls img.hvMini{width:62px;height:44px;object-fit:contain;transform:rotate(-6deg);mix-blend-mode:multiply}
.hvBox{margin:14px 0 6px;padding:16px 12px;border-radius:16px;background:#f3f8fd;border:1.5px solid #d6e1ee;direction:rtl;text-align:center;font:600 33px/1.95 Duaa,serif;color:#160d2b}
.hvW{display:inline-block;margin:3px 4px;padding:0 9px;border-radius:12px;transition:background .25s,color .25s}.hvX{color:#6b7c96;font-size:.72em;margin:0 4px}
.hvBox.hide .hvW{background:#c9d8ea;color:transparent;user-select:none;-webkit-user-select:none}.hvBox.hide .hvW *{visibility:hidden}
.hvBox .hvW.ok{background:#dff3e5!important;color:#14532d!important;animation:hvPop .35s}.hvBox .hvW.now{box-shadow:0 0 0 3px #f7a833}.hvBox .hvW.bad{background:#ffe7c7!important;color:#7a3b00!important}.hvBox .hvW.shake{animation:hvSh .5s}
@keyframes hvPop{0%{transform:scale(.8)}60%{transform:scale(1.08)}}@keyframes hvSh{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.hvMsg{min-height:54px;margin:12px 0;font-size:18px;font-weight:500;text-align:center;text-wrap:balance}.hvMsg small{display:block;font-weight:400;font-size:15px;color:var(--mut)}
.hvMic{display:grid;place-items:center;width:92px;height:92px;margin:0 auto;border-radius:50%;background:var(--pu);color:#fff;box-shadow:0 6px 18px #19528e44;position:relative}.hvMic svg{width:42px;height:42px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.hvMic.on{background:#a41930}.hvMic.on::after{content:"";position:absolute;inset:-7px;border-radius:50%;border:5px solid #a4193055;transform:scale(calc(1 + var(--l,0)*.35));transition:transform .1s}.hvMic:disabled{background:#a9b7c9;box-shadow:none}
.hvCap{margin:8px 0 0;text-align:center;font-weight:500}.hvRow{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px}.hvRow button{min-height:46px;padding:8px 18px;border-radius:14px;background:#dce9f7;color:#19528e;font-weight:600}.hvRow button.p{background:#f7a833;color:#2b1a00}
.hvDots{display:flex;justify-content:center;gap:10px;margin:4px 0 12px}.hvDots i{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#e3ebf5;color:#475670;font-style:normal;font-weight:600}.hvDots i.y{background:#1f8a4c;color:#fff}
.hvTabs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}.hvTabs button{min-height:40px;padding:6px 14px;border-radius:99px;background:#e3ebf5;color:var(--ink);font-weight:500}.hvTabs button[aria-pressed=true]{background:var(--pu);color:#fff}
.hvBar{height:8px;border-radius:9px;background:#e3ebf5;overflow:hidden;max-width:300px;margin:10px auto 0}.hvBar i{display:block;height:100%;background:var(--pu)}
#hvWin{position:fixed;inset:0;z-index:50;display:grid;place-items:center;overflow:auto;padding:18px;background:rgba(14,28,52,.82)}#hvWin canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
#hvWin>div{position:relative;width:min(460px,100%);padding:26px 22px 22px;border-radius:24px;background:#fff;text-align:center;animation:hvUp .4s}#hvWin h2{margin:0 0 4px;font-size:27px;color:var(--pu)}#hvWin p{margin:8px auto;font-size:18px;text-wrap:balance}#hvWin .s{width:min(300px,80%);margin:8px auto 2px;display:block;mix-blend-mode:multiply;animation:hvStamp .5s .45s both}#hvWin .t{color:var(--mut);font-size:16px}
@keyframes hvUp{from{transform:translateY(40px);opacity:0}}@keyframes hvStamp{0%{transform:scale(3) rotate(12deg);opacity:0;animation-timing-function:cubic-bezier(.6,0,.9,.6)}44%{transform:scale(.93) rotate(-5deg);opacity:1}100%{transform:scale(1) rotate(-5deg);opacity:1}}
@media(max-width:480px){.hvBox{font-size:29px;margin-inline:-8px}}@media(prefers-reduced-motion:reduce){.hvBox *,#hvWin *{animation-duration:.01s!important}}`;
  { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.500" fill="currentColor"/></svg>';
  const stamp = () => { const f = window.SCHOOL && SCHOOL.myStamp ? SCHOOL.myStamp() : 'img/stamp.png'; return /^data:/.test(f) ? f : '../' + f; };
  const day = (d) => { try { return new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); } catch (e) { return d; } };
  const first = () => { const n = String(J('la.cls', {}).name || '').trim().split(/\s+/)[0]; return n && n.length < 16 ? n : ''; };
  const WELL = [
    (n) => [`Mā shā’ Allāh${n}!`, 'You said the whole duaa by heart. Keep saying it every day so you never forget it.'],
    (n) => [`Excellent${n}!`, 'You worked hard and you remembered every word. May Allah bless you and increase you in knowledge.'],
    (n) => [`Well done${n}!`, 'Another duaa is in your heart now. Teach it to someone at home today.'],
    (n) => [`Tabārak Allāh${n}!`, 'That was beautiful. Now use this duaa whenever it is time for it.'],
    (n) => [`Amazing effort${n}!`, 'You did not give up, and you passed. Which duaa will you learn next?'],
    (n) => [`Al-ḥamdu lillāh${n}!`, 'You know this duaa by heart. Say it to your parents tonight and make them smile.']];

  let S = null;   // the duaa being said now
  function stop() { if (S && S.mic) { const m = S.mic; S.mic = null; m.close(); } }
  function leave() { stop(); S = null; V.on = null; const w = document.getElementById('hvWin'); if (w) w.remove(); }

  function open(d, main, nav) {   // the by-heart screen for one duaa
    leave(); const P = parts(d), m = mine(); let i = P.findIndex((x) => !m.p[x[2]]); if (i < 0) i = 0;
    S = { d, P, i, main, nav, mode: 'heart' }; V.on = () => { if (S) paint(); }; V.load(); begin(i);
  }
  function begin(i, mode) {
    stop(); S.i = i; S.mode = mode || 'heart'; S.all = words(S.P[i][1]); S.W = S.all.filter((w) => w.s); S.pos = 0; S.miss = {}; S.shown = {}; S.garble = 0; S.q = []; S.busy = false; S.run = (S.run || 0) + 1; S.done = false;
    if (S.mode === 'heart') S.reads = 0; S.need = S.W.length > 40 ? 1 : S.W.length > 20 ? 2 : 3;
    S.msg = S.mode === 'heart' ? ['Tap the microphone and say the duaa by heart.', 'The words are hidden. Each word you say right will appear.'] : S.msg; draw();
  }
  const nWord = (n) => n + ' word' + (n === 1 ? '' : 's');
  function draw() {
    const { d, P, i, main } = S, m = mine(); let k = 0;
    main.innerHTML = `<article class="card hv">${tabs(d, 1)}<h2>${esc(d.title)}</h2>
      ${P.length > 1 ? `<div class="hvTabs" role="group" aria-label="Parts of the duaa">${P.map((x, j) => `<button data-hp="${j}" aria-pressed="${j === i}">Part ${j + 1}${m.p[x[2]] ? ' ✓' : ''}</button>`).join('')}</div>` : ''}
      <div class="hvBox" lang="ar" role="group" aria-label="The words of the duaa">${S.all.map((w) => w === '\n' ? '<br>' : w.s ? `<span class="hvW" data-w="${k++}">${esc(w.t)}</span>` : `<span class="hvX">${esc(w.t)}</span>`).join(' ')}</div>
      <div class="hvDots" id="hvDots"></div><div class="hvMsg" id="hvMsg" role="status" aria-live="polite"></div>
      <button class="hvMic" id="hvMic"></button><p class="hvCap" id="hvCap"></p><div class="hvBar" id="hvBar" hidden><i></i></div><div class="hvRow" id="hvRow"></div></article>`;
    paint();
  }
  function paint() {
    if (!S || !S.main.querySelector('.hv')) return; const $ = (x) => S.main.querySelector(x), heart = S.mode === 'heart', read = S.mode === 'read', on = !!S.mic;
    $('.hvBox').classList.toggle('hide', heart && !S.done);
    S.main.querySelectorAll('.hvW').forEach((el, i) => { const c = el.classList; c.toggle('ok', i < S.pos && !(S.shown[i] || (S.done && S.miss[i]))); c.toggle('bad', !!(S.shown[i] && i <= S.pos) || !!(S.done && S.miss[i]) || (read && !!S.miss[i] && i >= S.pos)); c.toggle('now', on && i === S.pos);
      el.setAttribute('aria-hidden', String(heart && !S.done && i >= S.pos && !S.shown[i])); });
    $('#hvMsg').innerHTML = `${esc(S.msg[0])}<small>${esc(S.msg[1] || '')}</small>`;
    $('#hvDots').innerHTML = read ? Array.from({ length: S.need }, (_, j) => `<i class="${j < S.reads ? 'y' : ''}">${j < S.reads ? '✓' : j + 1}</i>`).join('') : ''; $('#hvDots').hidden = !read;
    const b = $('#hvMic'), ready = V.st === 'ready', ld = V.st === 'loading'; b.hidden = V.st === 'error' || (read && S.reads >= S.need); b.disabled = !ready || !!S.opening; b.classList.toggle('on', on); b.innerHTML = on ? STOP : MIC; b.setAttribute('aria-label', on ? 'Stop' : 'Start');
    $('#hvCap').textContent = V.st === 'error' ? 'The voice checker could not start on this device. Connect to the internet and try again, or say the duaa to your teacher.' : ld ? `Getting the voice checker ready${V.pc ? ` ${V.pc}%` : ''}. This takes longest the first time.` : S.opening ? 'Starting the microphone…' : on ? 'Listening… tap to stop' : read ? (S.reads >= S.need ? '' : 'Tap and read it out loud') : 'Tap to start';
    $('#hvBar').hidden = !ld; $('#hvBar i').style.width = V.pc + '%';
    $('#hvRow').innerHTML = V.st === 'error' ? '<button data-h="again">Try again</button><button data-h="look">Back to the duaa</button>' : read ? (S.reads >= S.need ? '<button class="p" data-h="heart">🧠 Now say it by heart</button>' : (window.Live && Live.at('du', S.P[S.i][2]) && !on ? '<button data-h="hear">🔊 Listen</button>' : '')) : on || S.pos ? `<button data-h="help">👀 Show me the next word</button>${on ? '' : '<button data-h="start">Start again</button>'}` : '<button data-h="look">Look at the duaa again</button>';
  }
  const say = (a, b) => { S.msg = [a, b || '']; paint(); };

  async function mic() {
    Thud.ready();
    if (S.mic) return stopped(); if (S.opening || V.st !== 'ready') return; const me = S, run = S.run; document.querySelectorAll('audio').forEach((a) => a.pause()); if (S.hear) { S.hear.pause(); S.hear = null; }
    if (S.done) begin(S.i, S.mode); S.opening = true; paint();
    const M = Mic({ level(r) { const b = S === me && S.main.querySelector('#hvMic'); if (b) b.style.setProperty('--l', Math.min(1, r * 9).toFixed(2)); },
      phrase(s, cut) { if (S !== me || S.run !== run) return; S.q.push({ s, cut, rate: M.rate }); next(); }, look(s) { if (S === me && S.run === run && !S.busy && !S.q.length) next({ s, rate: M.rate, look: true }); },
      idle() { if (S === me && S.mic === M) { stopped(); say('I can’t hear you, so I switched the microphone off.', 'Tap it when you are ready to carry on.'); } } });
    try { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('none'); await M.open(); }
    catch (e) { M.close(); if (S === me) { S.opening = false; say(/none/.test(e.message) ? 'This browser can’t use the microphone.' : 'The microphone is not allowed yet.', 'Allow the microphone for this website, then tap again.'); } return; }
    if (S !== me || S.run !== run) return M.close(); S.opening = false; S.mic = M;
    say(S.mode === 'read' ? 'Read it out loud, looking at the words.' : S.pos ? 'Carry on from the orange box.' : 'I’m listening. Say it from the beginning.', S.mode === 'read' ? 'Read it all the way to the end.' : 'Take your time. You can pause between the words.');
  }
  function stopped() { stop(); if (S && !S.done) say(S.mode === 'heart' && S.pos ? 'Paused.' : 'Tap the microphone when you are ready.', S.mode === 'heart' && S.pos ? 'Tap the microphone to carry on from here.' : ''); }

  async function next(look) {   // one phrase at a time goes to the voice model
    if (S.busy) return; const j = look || S.q.shift(); if (!j || S.done) return; const me = S, run = S.run; S.busy = true;
    const s = j.s; if (s.p0 == null) s.p0 = S.pos; const pcm = await to16k(s.c, j.rate), max = Math.min(44, Math.ceil(pcm.length / 16000 * 4) + 4);
    const from = [s.p0]; if (!look) { for (const b of [0, s.p0 - 1, s.p0 - 2]) if (b >= 0 && !from.includes(b)) from.push(b); }   // or the pupil went back to the beginning, or a word or two
    const r = await V.align(pcm, from.map((a) => S.W.slice(a, a + max).map((w) => w.s)));
    if (S !== me || S.run !== run) return; S.busy = false;
    if (r && r.tries) { const thr = -(3.3 - CFG().st * 0.2); let b = null; r.tries.forEach((t, i) => { const g = judge(t, thr); g.a = from[i]; g.score -= i ? 0.6 : 0; if (!b || g.score > b.score) b = g; }); (S.mode === 'read' ? reading : reciting)(b, j); }
    if (S === me && S.run === run && !S.done) next();
  }
  function reciting(g, j) {
    let p = S.pos, bad = -1; for (let i = 0; i < g.n; i++) { const w = g.a + i; if (w < p) continue; if (g.ok[i]) p++; else { bad = w; break; } }
    if (j.look) { if (bad >= 0) p = Math.min(p, bad); p = Math.min(p, g.a + g.n - 1); if (p > S.pos) { S.pos = p; S.garble = 0; paint(); } return; }   // while still speaking: only show what is surely right
    if (bad < 0 && g.more && !j.cut) bad = p < S.W.length ? p : -1; const got = p > S.pos; if (got) { S.pos = p; S.garble = 0; }
    if (p >= S.W.length) return finish();
    if (bad >= 0 && !got && !g.ok.some(Boolean) && !S.garble) { S.garble = 1; return say('I didn’t catch that.', 'Say it again, loud and clear, from the orange box.'); }
    if (bad >= 0) { S.garble = 0; const n = S.miss[bad] = (S.miss[bad] || 0) + 1, el = S.main.querySelector(`[data-w="${bad}"]`);
      if (n >= 3) { show(); return; } say('Not quite. Try again from the orange box.', n === 2 ? 'Think of the meaning. It will help you remember.' : ''); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } return; }
    if (got) say('Good! Carry on.', `${nWord(S.W.length - p)} to go.`); else say('I didn’t catch that.', 'Say it again, loud and clear, from the orange box.');
  }
  function show() { if (S.pos >= S.W.length) return; S.shown[S.pos] = 1; S.miss[S.pos] = S.miss[S.pos] || 1; say('Here is the word. Say it and carry on.', 'Finish the duaa, then we will practise this word.'); }
  function reading(g, j) {
    if (j.look) return; const right = g.ok.filter(Boolean).length; if (!g.n || right < g.n * 0.5) return say('I didn’t catch that.', 'Read it again, loud and clear.');
    S.pos = Math.max(S.pos, g.a + g.n); paint(); if (S.pos < S.W.length) return say('Good! Keep reading.', 'All the way to the end.');
    S.reads++; if (S.reads >= S.need) { stop(); S.done = true; S.miss = {}; return say('Well done for practising!', 'Now try it again without looking.'); }
    say(`That’s ${S.reads}! ${S.need - S.reads} more to go.`, 'Read it again from the beginning.'); const me = S, run = S.run; setTimeout(() => { if (S === me && S.run === run && !S.done) { S.pos = 0; S.q = []; paint(); } }, 700);
  }
  function finish() {
    S.pos = S.W.length; S.done = true; stop(); const n = Object.values(S.miss).reduce((a, b) => a + b, 0), shown = Object.keys(S.shown).length;
    if (shown || n > Math.max(1, Math.round(S.W.length * 0.12))) {
      const miss = S.miss, bad = Object.keys(miss).length; S.mode = 'read'; S.reads = 0; begin(S.i, 'read'); S.miss = miss;
      return say('Nearly there! You got to the end.', `Practise the orange word${bad === 1 ? '' : 's'}: read the duaa ${S.need === 1 ? 'once' : S.need === 2 ? 'twice' : '3 times'} while looking, then try again.`);
    }
    const m = mine(); m.p[S.P[S.i][2]] = 1; const left = S.P.findIndex((x) => !m.p[x[2]]); if (left < 0 && !m.d[S.d.id]) m.d[S.d.id] = today(); keep(m);
    if (left >= 0) { S.msg = [`Mā shā’ Allāh! Part ${S.i + 1} is done.`, `${S.P.filter((x) => !m.p[x[2]]).length} more to go for your stamp.`]; draw(); S.main.querySelector('#hvRow').innerHTML = `<button class="p" data-hp="${left}">Go to part ${left + 1} ›</button>`; return; }
    S.msg = ['Passed!', '']; draw(); win();
  }
  function win() {
    const d = S.d, nm = first(), t = WELL[Math.floor(Math.random() * WELL.length)](nm ? ', ' + esc(nm) : ''), nx = S.nav && S.nav.next, w = document.createElement('div'); w.id = 'hvWin'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Passed');
    w.innerHTML = `<canvas></canvas><div><h2>${t[0]}</h2><img class="s" src="${esc(stamp())}" alt="Your teacher’s stamp"><p>${t[1]}</p><p class="t">${esc(d.title)} · learnt by heart</p><div class="hvRow">${nx ? `<button class="p" data-w="next">Next duaa ›</button>` : ''}<button data-w="ok">${nx ? 'Done' : 'Close'}</button></div></div>`;
    document.body.appendChild(w); const nav = S.nav, me = S; w.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; w.remove(); if (S === me) leave(); location.hash = b.dataset.w === 'next' ? nx : d.id; if (nav && nav.back) nav.back(); }; w.querySelector('button').focus();
    const im = w.querySelector('.s'); im.addEventListener('animationstart', () => { const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hit = calm ? 10 : 220; Thud.play(hit); try { if (navigator.vibrate) setTimeout(() => navigator.vibrate(60), hit); } catch (e) {} }, { once: true });   // 220 ms: the moment it touches the page
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) confetti(w.querySelector('canvas'));
  }
  function confetti(c) {
    const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, C = ['#f7a833', '#a41930', '#19528e', '#1f8a4c', '#ffd76a', '#5cb8ff'], A = Array.from({ length: 130 }, () => ({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.42, u: (Math.random() - 0.5) * 15, v: -5 - Math.random() * 13, r: Math.random() * 6, w: 6 + Math.random() * 8, c: C[Math.floor(Math.random() * C.length)] })); let t = 0;
    const f = () => { if (!c.isConnected || t++ > 260) return x.clearRect(0, 0, W, H); x.clearRect(0, 0, W, H); for (const p of A) { p.v += 0.28; p.u *= 0.99; p.x += p.u; p.y += Math.min(p.v, 5); p.r += 0.12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); x.restore(); } requestAnimationFrame(f); }; setTimeout(f, 700);
  }
  function click(b) {   // a button on the by-heart screen; true if it was one of ours
    if (!S) return false; if (b.id === 'hvMic') { mic(); return true; } if (b.dataset.hp) { begin(+b.dataset.hp); return true; } const h = b.dataset.h; if (!h) return false;
    if (h === 'help') show(); else if (h === 'start' || h === 'heart') begin(S.i); else if (h === 'look') location.hash = S.d.id; else if (h === 'again') { V.load(); paint(); }
    else if (h === 'hear') { if (S.hear) { S.hear.pause(); S.hear = null; b.textContent = '🔊 Listen'; } else { const a = S.hear = new Audio(Live.src('du', S.P[S.i][2], 'none.mp3')); b.textContent = '■ Stop'; a.onended = a.onerror = () => { if (S && S.hear === a) S.hear = null; b.textContent = '🔊 Listen'; }; a.play().catch(() => {}); } }
    return true;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && S && S.mic) stopped(); }); addEventListener('pagehide', stop);
  const tabs = (d, on) => `<div class="hvTop" role="group" aria-label="Learn it or say it by heart"><button data-learn="${esc(d.id)}" aria-pressed="${!on}">📖 Learn it</button><button data-heart="${esc(d.id)}" aria-pressed="${!!on}">🧠 Say it by heart</button></div>`;   // at the top of every duaa
  window.Heart = { tabs, can: (d) => parts(d).some((x) => words(x[1]).some((w) => w.s)), passed: (d) => mine().d[d.id] || '', open, leave, click, stamp, day, _thud: Thud.draw, _joy: Thud.joy, _words: words, _judge: judge };
})();
