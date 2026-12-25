/* Reading timer for the Audio Qaaidah and Bridge to Quraan pages.
   The microphone listens for the child's voice; every second their voice is heard
   (with a short allowance for pauses between words) counts as reading time.
   The time is added to the same daily log the Qur'an part of the app uses (localStorage "la.log"),
   so it shows in "Reading time today", the statistics and the class league.
   Usage: Reading.init({ book: 'qd', name: 'Qaaidah', mount: element, refs: 'vref.json' }) — with refs, the Qur'an model
   checks each phrase against the box's recording (a green tick, or 'try again'), and the highlight moves on when it matches. */
(function () {
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const getLog = () => { try { return JSON.parse(localStorage.getItem('la.log')) || {}; } catch (e) { return {}; } };
  function addSecs(book, n) {
    if (!n) return;
    const log = getLog(), k = today(), d = log[k] || (log[k] = { t: 0, v: [] });
    d.t = (d.t || 0) + n; d[book] = (d[book] || 0) + n;
    try { localStorage.setItem('la.log', JSON.stringify(log)); } catch (e) {}
  }
  const todayOf = (book) => { const d = getLog()[today()] || {}; return { book: d[book] || 0, all: d.t || 0 }; };
  const fmt = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

  const css = `
#rdBtn{display:inline-flex;align-items:center;gap:6px;font-weight:600;background:#19528e;color:#fff;border-color:#19528e}
#rdBtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
#rdBtn.on{background:#b3261e;border-color:#b3261e}
#rdBar{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:10px;
 padding:9px 16px 9px 12px;border-radius:999px;background:#fffdf6;color:#1b1b1b;border:1px solid #d9d3c2;box-shadow:0 6px 24px #0003;font:600 14px system-ui,sans-serif;white-space:nowrap}
#rdBar[hidden]{display:none}
#rdBar .dot{width:14px;height:14px;border-radius:50%;background:#b9b3a2;transition:background .15s,box-shadow .15s}
#rdBar.heard .dot{background:#2e9e5b;box-shadow:0 0 0 6px #2e9e5b33}
#rdBar small{font-weight:500;color:#6c6656}
#rdBar b{font-variant-numeric:tabular-nums;font-size:16px}
.hs.rdOn{background:rgba(255,196,0,.38)!important;outline:3px solid #e89a00!important;outline-offset:-1px;box-shadow:0 0 0 4px #ffd34d66;transition:background .15s}
.hs.rdNext{outline:2px dashed #e89a00!important;outline-offset:-1px}
.hs.rdOk{box-shadow:inset 0 0 0 3px #2e9e5b!important}.hs.rdOk::after{content:'✓';position:absolute;top:2px;left:5px;font:700 15px system-ui;color:#2e9e5b}
.hs.rdUnsure::after{content:'?';position:absolute;top:2px;left:5px;font:700 14px system-ui;color:#b08a3e}
.hs.rdTry{animation:rdTry .5s;outline:3px solid #d94a38!important;outline-offset:-1px}@keyframes rdTry{20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}
#rdBar .vr{font-weight:500;color:#6c6656;max-width:46vw;overflow:hidden;text-overflow:ellipsis}
#rdToast{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:60;background:#222;color:#fff;padding:9px 14px;border-radius:10px;font:14px system-ui,sans-serif;max-width:90vw;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none}
#rdToast.show{opacity:1}
@media (prefers-color-scheme:dark){#rdBar{background:#1f2522;color:#eee;border-color:#3a443f}#rdBar small{color:#a9a492}}`;

  function toast(msg, ms) {
    let t = document.getElementById('rdToast'); if (!t) { t = document.createElement('div'); t.id = 'rdToast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms || 3500);
  }

  // ---- voice recognition: the app's Qur'an model listens to each phrase and checks it against the box's own recording ----
  // vref.json (next to the page) holds what the model heard in each box's recording; boxes without one (single
  // letters and short syllables, which the model can't read) keep the simple "moves on when your voice starts" highlight.
  const DIAC = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
  const norm = (t) => String(t || '').replace(DIAC, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '').replace(/[^ء-ي\s]/g, ' ').replace(/\s+/g, ' ').trim();
  function dedupe(t) {   // the model sometimes repeats a short phrase: keep it once
    const w = norm(t).split(' ').filter(Boolean);
    for (let p = 1; p < w.length; p++) { let ok = true; for (let i = p; i < w.length; i++) { const a = w[i - p], b = w[i]; if (b !== a && !(i === w.length - 1 && a.startsWith(b))) { ok = false; break; } } if (ok) return w.slice(0, p).join(' '); }
    for (let p = 1; p * 2 <= w.length; p++) { let reps = 1; while ((reps + 1) * p <= w.length && w.slice(reps * p, (reps + 1) * p).join(' ') === w.slice(0, p).join(' ')) reps++; if (reps >= 2) return w.slice(0, p).join(' '); }   // repeated, then a stray word
    return w.join(' ');
  }
  function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let prev = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; }
  const sim = (heard, ref) => { const a = dedupe(heard).replace(/ /g, ''), b = ref.replace(/ /g, ''); if (!a || !b) return 0; return 1 - lev(a, b) / Math.max(a.length, b.length); };
  // the settings chosen on the opening menu (Microphone and voice recognition)
  const WEBSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const CFG = () => { let c = {}; try { c = JSON.parse(localStorage.getItem('la.vr')) || {}; } catch (e) {} if (c.v !== 3) c = { v: 3, st: c.st };   // once: everyone on the larger Qur'an model
    c = Object.assign({ eng: 'model', q: 'accurate', st: 5 }, c); if (c.eng === 'web' && !WEBSR) c.eng = 'model'; return c; };
  const VR = { w: null, state: 'none', id: 0, cb: {}, pc: 0,
    load(onState) {
      if (this.w) return; this.onState = onState;
      try { this.w = new Worker(new URL('../verify-worker.js', location.href), { type: 'module' }); } catch (e) { this.state = 'error'; return; }
      const dl = {}; this.state = 'loading';
      this.w.onmessage = (ev) => { const m = ev.data;
        if (m.type === 'progress') { dl[m.file] = [m.loaded, m.total]; let a = 0, b = 0; for (const k in dl) { a += dl[k][0]; b += dl[k][1]; } this.pc = b ? Math.round(a / b * 100) : 0; this.onState && this.onState(); }
        else if (m.type === 'ready') { this.state = 'ready'; this.onState && this.onState(); }
        else if (m.type === 'error') { this.state = 'error'; this.onState && this.onState(); }
        else if (m.type === 'checked' && this.cb[m.id]) { this.cb[m.id](m); delete this.cb[m.id]; } };
      this.w.postMessage({ type: 'load', device: 'wasm', quality: CFG().q === 'accurate' ? 'accurate' : 'fast', threads: /iPhone|iPad|iPod/.test(navigator.userAgent) ? 1 : 0 });
    },
    check(audio, cands) { return new Promise((res) => { const id = ++this.id; this.cb[id] = res; this.w.postMessage({ type: 'check', id, audio, cands }, [audio.buffer]); }); }
  };

  const Reading = {
    init(o) {
      this.book = o.book; this.name = o.name || 'Reading'; this.o = o; this.refs = {};
      if (o.refs) fetch(o.refs).then((r) => r.json()).then((j) => { for (const k in j) this.refs[k] = norm(j[k]); }).catch(() => {});
      this.raw = {}; if (o.raw) fetch(o.raw).then((r) => r.json()).then((j) => { this.raw = j; }).catch(() => {});
      // while reading, tapping a box chooses where the highlight starts (it does not play the sound)
      document.addEventListener('click', (e) => {
        if (!this.on || !this.o.seq) return; const b = e.target.closest && e.target.closest('.hs'); if (!b) return;
        e.stopPropagation(); e.preventDefault(); this.setNext(b);
      }, true);
      const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      const b = document.createElement('button'); b.id = 'rdBtn'; b.type = 'button';
      b.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Read</span>';
      b.title = 'Read aloud: the time you spend reading is counted for today';
      b.onclick = () => (this.on ? this.stop() : this.start());
      (o.mount || document.body).appendChild(b); this.btn = b;
      const bar = document.createElement('div'); bar.id = 'rdBar'; bar.hidden = true;
      bar.innerHTML = '<span class="dot"></span><span><small>' + this.name + ' today</small> <b class="t">0:00</b></span><small class="vr"></small>';
      document.body.appendChild(bar); this.bar = bar;
      addEventListener('pagehide', () => this.flush());
      // time also counts without the microphone: tapping boxes to hear them (and the sound playing) keeps the clock going;
      // after 20 s with no tap and nothing playing it stops
      this.act = 0; this.actEl = null; this.playing = 0;
      const touch = (e) => { if (e.target.closest && e.target.closest('#rdBar, #rdBtn, .rdBtn, header, #bar, nav, .dySide')) return; this.act = performance.now(); this.actEl = e.target; };
      document.addEventListener('pointerdown', touch, true);
      const R = this, pl = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { R.act = performance.now(); if (!this._rdHook) { this._rdHook = 1; this.addEventListener('playing', () => { R.playing++; }); const off = () => { R.playing = Math.max(0, R.playing - 1); R.act = performance.now(); }; this.addEventListener('pause', off); this.addEventListener('ended', off); } return pl.apply(this, arguments); };
      setInterval(() => {
        if (this.on || document.hidden || !this.act || document.querySelector('#qg.open')) return;   // while Read is on, the voice counts the time instead; the games count their own time
        if (!this.playing && performance.now() - this.act > 20000) return;
        this.pending = (this.pending || 0) + 1;
        const sec = this.actEl && this.actEl.closest && this.actEl.closest('section[id]'), pg = sec ? sec.id : this.pageNow();
        if (pg) { this.pgPend = this.pgPend || {}; this.pgPend[pg] = (this.pgPend[pg] || 0) + 1; }
        if (this.pending >= 5) this.flush();
      }, 1000);
      document.addEventListener('visibilitychange', () => { if (document.hidden && this.on) this.stop(true); });
    },
    async start() { if (this.on || this.starting) return; this.starting = true; try { await this.start1(); } finally { this.starting = false; } },   // one start at a time: a second tap while the microphone opens must not start a second clock
    async start1() {
      this.cfg = CFG(); if (!this.o.refs) this.cfg.eng = 'off';
      if (this.cfg.eng === 'web') return this.startWeb();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('This browser cannot use the microphone.'); return; }
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      } catch (e) { toast('Please allow the microphone so your reading time can be counted.', 4500); return; }
      const AC = window.AudioContext || window.webkitAudioContext; this.ac = new AC();
      if (this.ac.state === 'suspended') try { await this.ac.resume(); } catch (e) {}
      const src = this.ac.createMediaStreamSource(this.stream), an = this.ac.createAnalyser();
      an.fftSize = 2048; src.connect(an); this.an = an;
      this.buf = new Float32Array(an.fftSize); this.freq = new Float32Array(an.frequencyBinCount);
      this.floor = 0.004; this.lastVoice = 0; this.started = performance.now(); this.pending = 0; this.acc = 0; this.voicedRun = 0;
      this.seq = o_seq(this.o); this.idx = -1; this.cur = null;
      // continuous audio for the recogniser: the last 0.4 s is kept so the start of a phrase isn't lost
      this.pcm = []; this.pre = []; this.inSeg = false; this.segEnd = 0; this.busy = false;
      if (this.o.refs && this.cfg.eng === 'model' && this.ac.createScriptProcessor) {
        const sp = this.ac.createScriptProcessor(4096, 1, 1), mute = this.ac.createGain(); mute.gain.value = 0;
        src.connect(sp); sp.connect(mute); mute.connect(this.ac.destination); this.sp = sp;
        sp.onaudioprocess = (e) => { const c = new Float32Array(e.inputBuffer.getChannelData(0)); if (this.inSeg) this.pcm.push(c); else { this.pre.push(c); while (this.pre.length * 4096 > this.ac.sampleRate * 0.4) this.pre.shift(); } };
        VR.load(() => this.vrState()); this.vrState();
      }
      this.noHl = false; if (this.seq.length) { const st = this.o.startAt ? this.o.startAt() : this.seq[0]; if (st || !this.o.startAt) this.setNext(st || this.seq[0]); else this.noHl = true; }   // nothing to highlight on this page: no highlight at all
      this.on = true; this.btn.classList.add('on'); this.btn.querySelector('span').textContent = 'Done';
      this.bar.hidden = false; this.show();
      this.loop = setInterval(() => this.tick(), 100);
      this.sec = setInterval(() => this.second(), 1000);
      toast('Listening — read aloud. Your time counts while your voice is heard.', 3000);
    },
    // the browser's own speech recognition (Chrome, Edge, Safari): it has the microphone, and its results also count the reading time
    startWeb() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition, r = new SR(); this.sr = r;
      r.lang = 'ar-SA'; r.continuous = true; r.interimResults = false; r.maxAlternatives = 3;
      r.onspeechstart = () => { this.speaking = true; }; r.onspeechend = () => { this.speaking = false; };
      r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) {
        this.lastVoice = performance.now(); const alts = [...e.results[i]].map((a) => a.transcript);
        if (this.checkable()) this.match(alts); else { this.lastHeard = dedupe(alts[0]).slice(0, 40); this.vrState(); this.advance(); } } };
      r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.stop(true); toast('Please allow the microphone so your reading can be heard.', 4500); } else if (e.error === 'network') { this.netErr = true; this.vrState(); } };
      r.onend = () => { const again = (n) => { if (!this.on || this.sr !== r) return; try { r.start(); } catch (x) { if (n < 10) setTimeout(() => again(n + 1), 300 * (n + 1)); } }; setTimeout(() => again(0), 250); };   // keep listening: try again if Chrome isn't ready
      try { r.start(); } catch (e) { toast('Speech recognition could not start in this browser.'); return; }
      this.lastVoice = 0; this.started = performance.now(); this.pending = 0; this.seq = o_seq(this.o); this.idx = -1; this.cur = null;
      this.noHl = false; if (this.seq.length) { const st = this.o.startAt ? this.o.startAt() : this.seq[0]; if (st || !this.o.startAt) this.setNext(st || this.seq[0]); else this.noHl = true; }   // nothing to highlight on this page: no highlight at all
      this.on = true; this.btn.classList.add('on'); this.btn.querySelector('span').textContent = 'Done';
      this.bar.hidden = false; this.show(); this.vrState();
      this.loop = setInterval(() => { if (this.speaking) this.lastVoice = performance.now(); this.bar.classList.toggle('heard', !!this.speaking || performance.now() - this.lastVoice < 400); }, 100);
      this.sec = setInterval(() => this.second(), 1000);
      toast('Listening — read aloud. Your time counts while your voice is heard.', 3000);
    },
    stop(quiet) {
      if (!this.on) return;
      this.on = false; clearInterval(this.loop); clearInterval(this.sec);
      if (this.sr) { const r = this.sr; this.sr = null; try { r.abort(); } catch (e) {} } this.speaking = false;
      try { this.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
      try { this.ac.close(); } catch (e) {} this.sp = null; this.inSeg = false;
      this.flush(); this.btn.classList.remove('on'); this.btn.querySelector('span').textContent = 'Read';
      if (window.dayGoalCheck) setTimeout(() => window.dayGoalCheck(true), 700);   // daily reading fireworks the moment Read is stopped
      this.bar.classList.remove('heard'); this.mark(null); this.markNext(null);
      const s = todayOf(this.book).book;
      if (!quiet) toast(`Well done! ${this.name} time today: ${fmt(s)}`, 3500);
      setTimeout(() => { if (!this.on) this.bar.hidden = true; }, 2500);
    },
    // voice check every 100 ms: loud enough above the room's noise, and with most energy in the voice range (not a clap or a hum)
    tick() {
      const an = this.an; an.getFloatTimeDomainData(this.buf);
      let s = 0; for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
      const rms = Math.sqrt(s / this.buf.length);
      an.getFloatFrequencyData(this.freq);   // power, not decibels: room hiss spread over the high frequencies no longer hides a voice
      const hz = this.ac.sampleRate / an.fftSize; let voice = 0, all = 0;
      for (let i = 1; i < this.freq.length; i++) { const f = i * hz; if (f < 70 || f > 8000) continue; const e = Math.pow(10, this.freq[i] / 10); all += e; if (f >= 90 && f <= 3500) voice += e; }
      const voiceShare = all ? voice / all : 0;
      const loud = rms > Math.max(this.floor * 2.6, 0.006);
      if (!loud) this.floor = this.floor * 0.97 + rms * 0.03;          // learn the room's background noise while quiet
      else this.floor = Math.min(this.floor * 1.002, 0.05);
      const voiced = loud && voiceShare > 0.6;
      if (rms > Math.max(this.floor * 1.8, 0.004)) this.lastLoud = performance.now();   // any sound above the room's noise keeps a phrase going
      this.voicedRun = voiced ? this.voicedRun + 1 : 0;
      if (this.voicedRun >= 2) {                                        // at least 0.2 s of voice, so a knock or a clap is ignored
        const now = performance.now();
        if (this.sp && !this.inSeg) { this.inSeg = true; this.pcm = this.pre.slice(); this.pre = []; }
        // a new word or letter starts after a short silence: the highlight moves on one box (a rough guide, not a check)
        // — unless the next box can be checked by voice recognition, which moves it instead
        if (now - this.lastVoice > 300 && now - (this.movedAt || 0) > 450 && !this.checkable()) { this.movedAt = now; this.advance(); }
        this.lastVoice = now;
      }
      if (this.inSeg) { const quiet = performance.now() - Math.max(this.lastVoice, this.lastLoud || 0), len = this.pcm.length * 4096 / this.ac.sampleRate;
        if (quiet > 800 || len > 12) { this.inSeg = false; const chunks = this.pcm; this.pcm = []; if (len > 0.35) this.heard(chunks); } }
      this.bar.classList.toggle('heard', performance.now() - this.lastVoice < 400);
    },
    second() {
      const now = performance.now(), since = now - this.lastVoice;
      if (this.lastVoice && since < 2500) { this.pending++; this.show(); const pg = this.pageNow(); if (pg) { this.pgPend = this.pgPend || {}; this.pgPend[pg] = (this.pgPend[pg] || 0) + 1; } }   // pauses of up to 2.5 s between words still count
      if (this.pending >= 5) this.flush();
      if ((this.lastVoice ? since : now - this.started) > 30000) {
        this.stop(true); toast('Microphone switched off: no reading heard for 30 seconds. Tap Read to carry on.', 4500);
      }
    },
    // ---- voice recognition ----
    keyOf(el) { return el && (this.o.keyOf ? this.o.keyOf(el) : el.dataset.k); },
    refOf(el) { const k = this.keyOf(el); return k && this.refs[k]; },
    rawOf(el) { const k = this.keyOf(el); return k && this.raw[k]; },
    checkable() { if (this.noHl) return false; const e = this.cfg && this.cfg.eng, nx = this.seq[this.idx + 1]; return e === 'web' ? !!this.sr && !!this.refOf(nx) : e === 'model' && VR.state === 'ready' && !!this.rawOf(nx); },
    vrState() { const v = this.bar.querySelector('.vr'); if (!v) return;
      v.textContent = this.cfg && this.cfg.eng === 'web' ? (this.netErr ? '· speech recognition needs the internet' : this.lastHeard ? '· ' + this.lastHeard : '· listening') : VR.state === 'loading' ? `· getting voice recognition ready${VR.pc ? ' ' + VR.pc + '%' : ''}` : VR.state === 'error' ? '· voice recognition could not start' : this.lastHeard ? '· ' + this.lastHeard : '· listening'; },
    async heard(chunks) {
      if (VR.state !== 'ready' || this.noHl) return; if (this.busy) { (this.queue = this.queue || []).push(chunks); return; }
      const first = this.idx + 1, cands = [];
      for (let i = Math.max(0, first - 1); i <= Math.min(this.seq.length - 1, first + 4); i++) { const r = this.rawOf(this.seq[i]); if (r) cands.push([i, r]); }
      if (!cands.length || !this.rawOf(this.seq[first])) return;
      const n = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
      let out;
      try { const sr = this.ac.sampleRate, oc = new OfflineAudioContext(1, Math.ceil(n * 16000 / sr), 16000), ab = oc.createBuffer(1, n, sr); ab.copyToChannel(all, 0); const bs = oc.createBufferSource(); bs.buffer = ab; bs.connect(oc.destination); bs.start(); out = (await oc.startRendering()).getChannelData(0).slice(); }
      catch (e) { const r = this.ac.sampleRate / 16000; out = new Float32Array(Math.floor(n / r)); for (let i = 0; i < out.length; i++) out[i] = all[Math.floor(i * r)]; }
      this.busy = true; let res = null; try { res = await VR.check(out, cands.map((c) => c[1])); } catch (e) {} this.busy = false;
      if (this.queue && this.queue.length) setTimeout(() => this.heard(this.queue.shift()), 0);
      if (!this.on || !res) return;
      this.lastHeard = dedupe(res.text).slice(0, 40); this.vrState();
      // the model scores how well the reading fits each expected phrase; the best one counts if it fits about as well as what the model itself heard
      let bi = 0; res.scores.forEach((v, i) => { if (v - (cands[i][0] === first ? 0 : 0.15) > res.scores[bi] - (cands[bi][0] === first ? 0 : 0.15)) bi = i; });
      const st = Math.min(10, Math.max(1, +((this.cfg && this.cfg.st) || 5))), margin = 1.8 - (st - 1) * 0.18;
      this.decide(res.scores[bi] >= res.free - margin && res.scores[bi] >= -(0.6 + margin) ? cands[bi][0] : null, first);   // and never a poor fit (a cough, a noise)
    },
    // a box was read (i), or nothing matched (null)
    decide(i, first) {
      if (i != null) {
        const el = this.seq[i]; el.classList.remove('rdTry', 'rdUnsure'); el.classList.add('rdOk');
        this.idx = i; this.mark(el); const nx = this.seq[i + 1]; this.markNext(nx || null);
        if (nx) { const rr = nx.getBoundingClientRect(); if (rr.top < 70 || rr.bottom > innerHeight - 80) nx.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        if (this.o.onMove) try { this.o.onMove(el, true); } catch (e) {}
      } else if (this.o.lenient) {   // (Qaaidah) its checking is only a guide: an unsure one gets a quiet "?" and the highlight moves on
        const el = this.seq[first]; el.classList.add('rdUnsure'); this.idx = first; this.mark(el); this.markNext(this.seq[first + 1] || null);
      } else {
        const el = this.seq[first]; el.classList.remove('rdTry'); void el.offsetWidth; el.classList.add('rdTry');
        toast('Not quite — try that one again', 1600);
      }
    },
    // compare what was heard (one or more guesses) with the next few boxes; the strictness slider sets how close it must be
    match(texts) {
      const first = this.idx + 1, cands = [];
      for (let i = Math.max(0, first - 1); i <= Math.min(this.seq.length - 1, first + 3); i++) { const r = this.refOf(this.seq[i]); if (r) cands.push([i, r]); }
      if (!cands.length || !this.refOf(this.seq[first])) return;
      this.lastHeard = dedupe(texts[0]).slice(0, 40); this.vrState();
      let best = null, bs = 0; for (const text of texts) for (const [i, ref] of cands) { const sc = sim(text, ref) - (i === first ? 0 : 0.05); if (sc > bs) { bs = sc; best = i; } }
      const st = Math.min(10, Math.max(1, +((this.cfg && this.cfg.st) || 5))), base = 0.25 + st * 0.07;   // 1 = easy (about a third right) … 10 = strict (almost exact)
      const need = (ref) => Math.min(0.97, base + (ref.replace(/ /g, '').length < 5 ? 0.1 : 0));
      this.decide(best != null && bs >= need(cands.find((c) => c[0] === best)[1]) ? best : null, first);
    },
    // ---- the highlight that follows the reading ----
    setNext(el) { if (!this.seq) return; const i = this.seq.indexOf(el); if (i < 0) return; this.idx = i - 1; this.mark(null); this.markNext(el); },
    advance() {
      if (!this.seq || !this.seq.length || this.noHl) return;
      this.idx = Math.min(this.idx + 1, this.seq.length - 1);
      const el = this.seq[this.idx]; this.mark(el); this.markNext(null);
      const r = el.getBoundingClientRect(), top = 70, bot = innerHeight - 80;
      if (r.top < top || r.bottom > bot) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (this.o.onMove) try { this.o.onMove(el); } catch (e) {}
    },
    mark(el) { if (this.cur) this.cur.classList.remove('rdOn'); this.cur = el; if (el) el.classList.add('rdOn'); },
    markNext(el) { if (this.nx) this.nx.classList.remove('rdNext'); this.nx = el; if (el) el.classList.add('rdNext'); },
    flush() {
      if (this.pending) { addSecs(this.book, this.pending); this.pending = 0; }
      if (this.pgPend && Object.keys(this.pgPend).length) {   // the reading diary: time on each page, day by day
        let L = {}; try { L = JSON.parse(localStorage.getItem('la.pglog')) || {}; } catch (e) {}
        const b = L[this.book] || (L[this.book] = {}), k = today();
        for (const pg in this.pgPend) { const d = b[pg] || (b[pg] = {}); d[k] = (d[k] || 0) + this.pgPend[pg]; }
        this.pgPend = {}; try { localStorage.setItem('la.pglog', JSON.stringify(L)); } catch (e) {}
        try { dispatchEvent(new Event('reading-diary')); } catch (e) {}
      }
    },
    // the page being read: the one with the highlighted box, or the one most in view
    pageNow() {
      const el = this.cur || this.nx, sec = el && el.closest && el.closest('section[id]'); if (sec) return sec.id;
      let best = null, bv = 0; for (const s of document.querySelectorAll('section[id]')) { const r = s.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (v > bv) { bv = v; best = s; } }
      return best ? best.id : null;
    },
    show() { const t = todayOf(this.book).book + (this.pending || 0); this.bar.querySelector('.t').textContent = fmt(t); }
  };
  function o_seq(o) { try { return o.seq ? Array.from(o.seq()) : []; } catch (e) { return []; } }
  window.Reading = Reading;
})();
