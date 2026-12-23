/* Qaaidah games: a candy button at the top of the Audio Qaaidah. The page spins round into a games room built from the
   page the child is on (its own boxes and their sounds): Sound Catch (falling boxes collected in reading order),
   Match Pairs (each box with its sound), Masjid Rush (run to the masjid collecting the box called out) and
   Balloon Pop (pop the box you hear).
   5 minutes of play, then the room spins away; 10 more minutes of reading the Qaaidah unlocks another 5 minutes.
   Game time counts as reading time (the daily log the league uses). Pupils in a class get it when their teacher has switched
   the Qaaidah on for them in Fruitful Deeds; teachers and ordinary users (not in a class) always have it. */
(function () {
  const PLAY = 300, UNLOCK = 600;
  const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const S = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const allowed = () => { const o = J('la.opt', {}), ps = J('la.passes', null), fb = J('la.fbS', {}), c = J('la.cls', {}); return !!((ps && ps.qd) || o.role === 'teacher' || (fb && fb.tch) || !(c && c.cid)); };   // pupils in a class: only when their teacher has the Qaaidah on; everyone not in a class can play
  const readSecs = () => { const L = J('la.log', {}); let n = 0; for (const k in L) n += (L[k] && L[k].qd) || 0; return n; };   // all the Qaaidah reading so far
  function addPlay(n) {   // game time counts towards the day's reading time (and so the league)
    const L = J('la.log', {}), k = today(), d = L[k] || (L[k] = { t: 0, v: [] }); d.t = (d.t || 0) + n; d.qg = (d.qg || 0) + n; S('la.log', L);
  }
  const G = Object.assign({ left: PLAY, lock: null }, J('la.qgame', {}));   // lock: the reading total when the last 5 minutes ran out
  const save = () => S('la.qgame', G);
  const unlockedIn = () => G.lock == null ? 0 : Math.max(0, UNLOCK - (readSecs() - G.lock));
  if (G.lock != null && unlockedIn() === 0) { G.lock = null; G.left = PLAY; save(); }
  const R = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0], shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- the boxes of the page the child is on ----------
  const IMGS = {};
  function pageNow() { const j = document.getElementById('jump'); return j ? +j.value || 1 : 1; }
  function boxesFrom(pg) {
    const sec = document.getElementById('p' + pg); if (!sec || typeof ordered !== 'function') return [];
    return ordered(sec).map((b) => ({ pg, k: b.dataset.k, x: parseFloat(b.style.left), y: parseFloat(b.style.top), w: parseFloat(b.style.width), h: parseFloat(b.style.height) })).filter((b) => b.k && b.w > 0 && b.h > 0);
  }
  function loadImg(pg) {
    if (IMGS[pg]) return IMGS[pg];
    return (IMGS[pg] = new Promise((res) => { const i = new Image(); i.onload = () => res({ src: i.src, r: i.naturalHeight / i.naturalWidth }); i.onerror = () => res(null); i.src = Live.ip ? 'img-ip/p' + String(pg).padStart(2, '0') + '.webp' : 'img/p' + String(pg).padStart(2, '0') + '.jpg'; }));
  }
  let POOL = [], PG = 1;
  async function gather() {
    PG = pageNow(); let list = boxesFrom(PG);
    for (let d = 1; list.length < 6 && d < 4; d++) list = list.concat(boxesFrom(PG + d));   // a page with few boxes: take the next ones too
    for (let d = 1; list.length < 6 && d < 4 && PG - d >= 1; d++) list = boxesFrom(PG - d).concat(list);
    const imgs = {}; for (const b of list) if (!imgs[b.pg]) imgs[b.pg] = await loadImg(b.pg);
    POOL = list.filter((b) => imgs[b.pg]).map((b, i) => Object.assign(b, { i, src: imgs[b.pg].src, ar: (b.h * imgs[b.pg].r) / b.w }));
    // very wide boxes (whole lines) are hard to fit: prefer the shorter ones when there are enough
    const small = POOL.filter((b) => b.ar > 0.28); if (small.length >= 5) POOL = small;
  }
  function crop(b, hpx, maxw) {   // the box cut out of the page picture, hpx high
    let h = hpx, w = h / b.ar; if (maxw && w > maxw) { w = maxw; h = w * b.ar; }
    const el = document.createElement('div'); el.className = 'qgCrop';
    el.style.cssText = `width:${w}px;height:${h}px;background-image:url("${b.src}");background-size:${(10000 / b.w).toFixed(2)}% auto;background-position:${(b.x / Math.max(0.01, 100 - b.w) * 100).toFixed(2)}% ${(b.y / Math.max(0.01, 100 - b.h) * 100).toFixed(2)}%`;
    return el;
  }
  const AUD = {};
  function say(b) { if (!b) return; const f = Live.src('qd', b.k, 'audio/' + b.k + '.mp3'); let a = AUD[f]; if (!a) a = AUD[f] = new Audio(f); try { a.currentTime = 0; a.play().catch(() => {}); } catch (e) {} }
  // little sounds made on the spot
  let AC = null; const ac = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function blip(f, d = 0.12, type = 'sine', v = 0.15, slide) { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02); }
  const yay = () => { blip(660, 0.1, 'triangle'); setTimeout(() => blip(880, 0.12, 'triangle'), 90); setTimeout(() => blip(1320, 0.18, 'triangle'), 180); };
  const boo = () => blip(220, 0.25, 'sawtooth', 0.08, 140);
  const pop = () => blip(900, 0.08, 'square', 0.08, 300);

  // ---------- the look ----------
  const css = `
#qgCandy{position:relative;width:46px;height:34px;border:0;background:none;padding:0;margin:0 4px;cursor:pointer;flex:none;animation:qgBob 2.4s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
#qgCandy .b{position:absolute;left:9px;top:3px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 9%,transparent 10%),repeating-conic-gradient(from 20deg,#ff2d7a 0 30deg,#ffd23f 30deg 60deg,#2ec4ff 60deg 90deg);box-shadow:inset -3px -4px 6px #0004,0 2px 4px #0005}
#qgCandy .w1,#qgCandy .w2{position:absolute;top:8px;width:0;height:0;border-top:9px solid transparent;border-bottom:9px solid transparent}
#qgCandy .w1{left:0;border-right:12px solid #ff6aa8}#qgCandy .w2{right:0;border-left:12px solid #ff6aa8}
#qgCandy.locked{filter:grayscale(.8) brightness(.95);animation:none}
#qgCandy .lk{position:absolute;right:-2px;bottom:-4px;font-size:14px}
@keyframes qgBob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-3px) rotate(6deg)}}
.qgSpin{animation:qgSpin .9s cubic-bezier(.6,0,.4,1) forwards}
@keyframes qgSpin{to{transform:rotate(720deg) scale(.05);opacity:0}}
.qgBack{animation:qgBackA .9s cubic-bezier(.6,0,.4,1)}
@keyframes qgBackA{from{transform:rotate(-720deg) scale(.05);opacity:0}to{transform:none;opacity:1}}
#qg{position:fixed;inset:0;z-index:900;display:none;font-family:'Baloo 2','Comic Sans MS','Segoe UI Rounded',system-ui,sans-serif;color:#fff;overflow:hidden;
 background:radial-gradient(circle at 20% 15%,#ff9ad5 0,transparent 35%),radial-gradient(circle at 85% 80%,#7fd6ff 0,transparent 40%),linear-gradient(160deg,#7b2ff7,#f107a3 60%,#ff9a3c);user-select:none;-webkit-user-select:none;touch-action:none}
#qg.open{display:block;animation:qgBackA .9s cubic-bezier(.6,0,.4,1)}
#qg.out{animation:qgSpin .9s cubic-bezier(.6,0,.4,1) forwards}
#qg .top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 14px 8px;z-index:5}
#qg .top h2{margin:0;font-size:22px;text-shadow:0 2px 0 #0003;flex:1}
#qg .clock{background:#fff;color:#c2185b;border-radius:999px;padding:4px 14px;font-weight:800;font-size:20px;box-shadow:0 3px 0 #0003;font-variant-numeric:tabular-nums}
#qg .clock.low{animation:qgPulse .6s infinite alternate}@keyframes qgPulse{to{transform:scale(1.12);background:#ffe0ec}}
#qg .x{border:0;background:#fff3;color:#fff;border-radius:12px;padding:6px 12px;font:700 16px inherit;cursor:pointer}
#qg .stage{position:absolute;left:0;right:0;top:58px;bottom:0}
#qg .menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;max-width:760px;margin:20px auto;padding:0 16px}
#qg .menu button{border:0;border-radius:26px;padding:18px 10px 14px;font:800 19px inherit;color:#fff;cursor:pointer;box-shadow:0 7px 0 #0004,inset 0 -6px 0 #0002,inset 0 6px 0 #fff4;transition:transform .1s;display:flex;flex-direction:column;align-items:center;gap:6px}
#qg .menu button:active{transform:translateY(5px);box-shadow:0 2px 0 #0004}
#qg .menu button i{font-style:normal;font-size:44px;filter:drop-shadow(0 3px 0 #0003)}
#qg .menu button small{font:600 13px inherit;opacity:.9}
#qg .hud{position:absolute;left:12px;right:12px;top:6px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:20px;z-index:4;pointer-events:none}
#qg .hud .pill{background:#0003;border-radius:999px;padding:3px 12px}
#qg .qgCrop{background-repeat:no-repeat;background-color:#fffdf3;border-radius:10px;box-shadow:0 0 0 3px #fff,0 4px 10px #0004}
#qg .tile{position:absolute;cursor:pointer;transition:transform .12s}
#qg .tile:active{transform:scale(.92)}
#qg .slots{position:absolute;left:0;right:0;bottom:14px;display:flex;flex-direction:row-reverse;justify-content:center;gap:10px;padding:10px;z-index:3}
#qg .slot{border-radius:12px;padding:4px;background:#fff3;outline:3px dashed #fff9}
#qg .slot .qgCrop{opacity:.35;filter:grayscale(1)}
#qg .slot.done .qgCrop{opacity:1;filter:none}
#qg .slot.next{outline:3px solid #ffeb3b;animation:qgPulse .7s infinite alternate}
#qg .shake{animation:qgShake .4s}@keyframes qgShake{25%,75%{transform:translateX(-7px)}50%{transform:translateX(7px)}}
#qg .cards{display:grid;gap:10px;margin:10px auto;padding:8px;max-width:640px;grid-template-columns:repeat(4,1fr)}
#qg .card{aspect-ratio:3/4;perspective:600px;cursor:pointer}
#qg .card .in{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d}
#qg .card.up .in{transform:rotateY(180deg)}
#qg .card .f,#qg .card .bk{position:absolute;inset:0;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 0 #0003}
#qg .card .bk{background:repeating-linear-gradient(45deg,#ff4f9a 0 14px,#ff77b3 14px 28px);font-size:34px}
#qg .card .f{background:#fffdf3;transform:rotateY(180deg);color:#7b2ff7;font-size:46px;padding:6px}
#qg .card.got .f{box-shadow:0 0 0 4px #4caf50,0 5px 0 #0003}
#qg .lanes{position:absolute;left:50%;transform:translateX(-50%);top:40px;bottom:0;width:min(560px,96vw);perspective:420px}
#qg .road{position:absolute;inset:0;transform:rotateX(52deg);transform-origin:50% 100%;background:repeating-linear-gradient(90deg,transparent 0 32.6%,#fff8 32.6% 33.4%),repeating-linear-gradient(0deg,#ffcf6b 0 60px,#ffbf3f 60px 120px);border-radius:12px 12px 0 0;box-shadow:inset 0 0 0 4px #fff6}
#qg .masjid{position:absolute;left:50%;top:-6px;transform:translateX(-50%);font-size:58px;filter:drop-shadow(0 4px 0 #0003)}
#qg .runner{position:absolute;bottom:18px;font-size:56px;transition:left .15s;transform:translateX(-50%) scaleX(-1);filter:drop-shadow(0 4px 0 #0003)}
#qg .want{position:absolute;right:14px;top:44px;background:#fff;border-radius:16px;padding:6px 10px 8px;color:#7b2ff7;font-weight:800;text-align:center;box-shadow:0 5px 0 #0003;z-index:4}
#qg .want small{display:block;font-size:13px}
#qg .bal{position:absolute;cursor:pointer;display:flex;flex-direction:column;align-items:center}
#qg .bal .bb{border-radius:50% 50% 46% 46%;padding:16px 12px 22px;box-shadow:inset -8px -10px 0 #0002,inset 6px 8px 0 #fff5}
#qg .bal .st{width:2px;height:60px;background:#fff9}
#qg .big{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:20px}
#qg .big h3{font-size:34px;margin:0;text-shadow:0 3px 0 #0003}
#qg .big p{font-size:19px;margin:0;max-width:520px}
#qg .bar{width:min(420px,80vw);height:22px;border-radius:999px;background:#fff4;overflow:hidden;box-shadow:inset 0 2px 4px #0003}
#qg .bar i{display:block;height:100%;background:linear-gradient(90deg,#ffeb3b,#ff9800);border-radius:999px}
#qg .go{border:0;border-radius:999px;padding:12px 28px;font:800 20px inherit;color:#7b2ff7;background:#fff;box-shadow:0 6px 0 #0003;cursor:pointer}
#qg .burst{position:absolute;pointer-events:none;font-size:26px;animation:qgUp 0.9s ease-out forwards;z-index:9}
@keyframes qgUp{to{transform:translateY(-70px) scale(1.4);opacity:0}}
#qg .jar{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:6;background:#0003;border-radius:18px;padding:6px 12px 4px;text-align:center;pointer-events:none}
#qg .coins{display:flex;gap:4px;justify-content:center}
#qg .cn{width:22px;height:22px;border-radius:50%;background:#ffffff40;box-shadow:inset 0 2px 3px #0003}
#qg .cn.on{background:radial-gradient(circle at 35% 30%,#fff7c2,#ffd54f 45%,#f9a825);box-shadow:0 2px 0 #c77c00,inset 0 -2px 0 #e69500}
#qg .cn.new{animation:qgCoin .5s}@keyframes qgCoin{from{transform:scale(2)}}
#qg .jl{font-size:13px;font-weight:800;margin-top:2px}
#qg .x2{background:#ffeb3b;color:#c2185b;border-radius:999px;padding:0 8px;font-size:12px;margin-left:4px}
#qg .coinF{position:absolute;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#ffd54f 45%,#f9a825);box-shadow:0 2px 0 #c77c00;z-index:8;pointer-events:none;animation:qgFly .9s ease-in forwards}
@keyframes qgFly{to{left:50%;top:10px;transform:scale(.6);opacity:.3}}
#qg .big.done{background:#0005;z-index:20}
#qg .card2{background:#fff;color:#7b2ff7;border-radius:26px;padding:20px 26px;box-shadow:0 10px 0 #0003;display:flex;flex-direction:column;align-items:center;gap:12px;animation:qgBackA .6s}
#qg .card2 h3{color:#e91e63;text-shadow:none}
#qg .card2 p{color:#555}#qg .stk{font-size:40px;vertical-align:middle}
#qg .row2{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#qg .row2 .nx{background:linear-gradient(#66bb6a,#2e9d5b);color:#fff;font-size:24px;padding:14px 34px}
#qg .row2 .ag{font-size:15px}
#qg .trophy{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0 6px;font-size:18px;font-weight:800}
#qg .trophy span{background:#0003;border-radius:999px;padding:4px 14px}
#qg .shelf{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:620px;margin:0 auto;font-size:28px;background:#fff2;border-radius:18px;padding:6px 10px}
#qg .hint{text-align:center;opacity:.9;margin:4px}
#qg .lvt{font-style:normal;font-size:12px;background:#0003;border-radius:999px;padding:1px 9px}
#qg .listen{border:0;border-radius:999px;background:#fff;color:#7b2ff7;font-size:30px;width:64px;height:64px;box-shadow:0 5px 0 #0003;cursor:pointer}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- the button ----------
  let btn = null;
  function addButton() {
    if (!allowed() || btn) return;
    btn = document.createElement('button'); btn.id = 'qgCandy'; btn.title = 'Qaaidah games'; btn.setAttribute('aria-label', 'Qaaidah games');
    btn.innerHTML = '<span class="w1"></span><span class="b"></span><span class="w2"></span>';
    const h1 = document.querySelector('header h1'); if (h1 && h1.parentNode) h1.parentNode.insertBefore(btn, h1.nextSibling); else document.body.appendChild(btn);
    btn.onclick = open; refreshBtn(); setInterval(refreshBtn, 15000);
  }
  function refreshBtn() { if (!btn) return; const l = unlockedIn() > 0; btn.classList.toggle('locked', l); btn.innerHTML = '<span class="w1"></span><span class="b"></span><span class="w2"></span>' + (l ? '<span class="lk">🔒</span>' : ''); }

  // ---------- the games room ----------
  let ov = null, timer = 0, game = null, running = false;
  const spinTargets = () => [document.querySelector('main') || document.body.firstElementChild, document.querySelector('header')].filter(Boolean);
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  async function open() {
    ac();
    if (unlockedIn() > 0) return lockedScreen();
    await gather(); if (POOL.length < 3) { alert('There are not enough sounds on this page for the games — try another page.'); return; }
    spinTargets().forEach((e) => { e.classList.remove('qgBack'); e.classList.add('qgSpin'); });
    blip(300, 0.7, 'sine', 0.12, 1200);
    setTimeout(() => {
      if (!ov) { ov = document.createElement('div'); ov.id = 'qg'; document.body.appendChild(ov); }
      ov.className = 'open'; ov.innerHTML = `<div class="top"><h2>🍬 Qaaidah Fun · page ${PG}</h2><span class="clock">${fmt(G.left)}</span><button class="x">Back to the page</button></div><div class="stage"></div>`;
      ov.querySelector('.x').onclick = () => close(false);
      menu(); running = true; let last = performance.now();
      clearInterval(timer); timer = setInterval(() => {
        const now = performance.now(), dt = Math.min(2, (now - last) / 1000); last = now; if (document.hidden) return;
        G.left -= dt; acc += dt; if (acc >= 5) { addPlay(Math.round(acc)); acc = 0; } save();
        const c = ov.querySelector('.clock'); if (c) { c.textContent = fmt(G.left); c.classList.toggle('low', G.left <= 30); }
        if (G.left <= 0) timeUp();
      }, 250);
    }, 850);
  }
  let acc = 0;
  function close(spent) {
    running = false; clearInterval(timer); if (acc > 0) { addPlay(Math.round(acc)); acc = 0; } if (game && game.stop) game.stop(); game = null;
    if (spent) { G.lock = readSecs(); G.left = PLAY; } save(); refreshBtn();
    if (ov) { ov.className = 'open out'; setTimeout(() => { ov.className = ''; ov.innerHTML = ''; }, 880); }
    spinTargets().forEach((e) => { e.classList.remove('qgSpin'); void e.offsetWidth; e.classList.add('qgBack'); setTimeout(() => e.classList.remove('qgBack'), 950); });
    blip(1200, 0.7, 'sine', 0.12, 300);
  }
  function timeUp() {
    clearInterval(timer); if (game && game.stop) game.stop(); game = null;
    const s = stage(); s.innerHTML = `<div class="big"><h3>⏰ Time's up!</h3><p>Well played! Now back to your Qaaidah.<br>Read for <b>10 more minutes</b> to unlock the games again.</p></div>`; yay();
    setTimeout(() => close(true), 2600);
  }
  function lockedScreen() {
    if (!ov) { ov = document.createElement('div'); ov.id = 'qg'; document.body.appendChild(ov); }
    const left = unlockedIn(), done = UNLOCK - left;
    ov.className = 'open'; ov.innerHTML = `<div class="top"><h2>🍬 Qaaidah Fun</h2><button class="x">Close</button></div><div class="stage"><div class="big"><h3>🔒 Read to unlock!</h3>
      <p>Read your Qaaidah for <b>${Math.ceil(left / 60)} more minute${Math.ceil(left / 60) === 1 ? '' : 's'}</b> to unlock 5 minutes of games.</p>
      <div class="bar"><i style="width:${(done / UNLOCK * 100).toFixed(0)}%"></i></div><p style="font-size:15px">Tap the boxes to hear them and read along, or press Read so the time is counted.</p>
      <button class="go">Back to reading</button></div></div>`;
    const shut = () => { ov.className = 'open out'; setTimeout(() => { ov.className = ''; ov.innerHTML = ''; }, 880); };
    ov.querySelector('.x').onclick = shut; ov.querySelector('.go').onclick = shut;
  }
  const stage = () => ov.querySelector('.stage');

  // ---------- coins, levels and the double boost ----------
  // Every game works the same way: one target at a time ("the word"); each right answer adds a coin, a wrong one takes a
  // coin away (never below 0); 10 coins finishes the word, wins a sticker, and the game waits for the child to press Next.
  // Each game has its own level for this child: it starts slow and gentle and speeds up only as right answers come.
  // A child getting fewer than 6 in 10 right (or still on the first levels) gets double coins and points.
  const GOAL = 10, LVMAX = 10;
  const ST = Object.assign({ lv: {}, acc: [], coins: 0, stickers: [], pts: 0 }, J('la.qgst', {}));
  const saveST = () => S('la.qgst', ST);
  const lvOf = (g) => ST.lv[g] || 1;
  const boost = () => { const a = ST.acc.slice(-20); const r = a.length >= 6 ? a.reduce((x, y) => x + y, 0) / a.length : 0; return a.length < 6 || r < 0.6 || Math.min(...Object.values(ST.lv).concat(9)) < 2.5 && r < 0.75; };
  const STICK = ['🍭', '🍬', '🧁', '🍩', '🍪', '🍫', '🎂', '🍓', '🍉', '🍒', '⭐', '🌟', '🏆', '🎈', '🦄', '🐬', '🦋', '🐢', '🦁', '🐼', '🚀', '🌈', '💎', '👑'];
  function answer(g, ok) { ST.acc.push(ok ? 1 : 0); if (ST.acc.length > 40) ST.acc.shift(); ST.lv[g] = Math.max(1, Math.min(LVMAX, lvOf(g) + (ok ? 0.18 : -0.35))); saveST(); }
  // the coin jar at the top of every game
  function jar(s) {
    const j = document.createElement('div'); j.className = 'jar'; s.appendChild(j); let n = 0;
    const draw = (pulse) => { const b = boost(); j.innerHTML = `<div class="coins">${Array.from({ length: GOAL }, (_, i) => `<span class="cn${i < n ? ' on' : ''}${pulse && i === n - 1 ? ' new' : ''}"></span>`).join('')}</div><div class="jl">${n} / ${GOAL} coins${b ? ' <b class="x2">×2 boost</b>' : ''}</div>`; };
    draw();
    return {
      get n() { return n; },
      add(k, x, y) { const b = boost() ? 2 : 1; const was = n; n = Math.max(0, Math.min(GOAL, n + k * (k > 0 ? b : 1))); const got = n - was; if (got > 0) { ST.coins += got; ST.pts += got * 10; saveST(); coinFly(s, x, y, got); } draw(got > 0); return n >= GOAL; },
      reset() { n = 0; draw(); }, redraw: draw,
    };
  }
  function coinFly(s, x, y, k) { for (let i = 0; i < k; i++) { const c = document.createElement('div'); c.className = 'coinF'; c.style.left = (x || s.clientWidth / 2) + 'px'; c.style.top = (y || s.clientHeight / 2) + 'px'; c.style.animationDelay = i * 0.12 + 's'; s.appendChild(c); setTimeout(() => c.remove(), 1000 + i * 120); } blip(1300, 0.08, 'square', 0.06); setTimeout(() => blip(1760, 0.12, 'square', 0.06), 70); }
  // the word is done: a sticker, and the child decides when to go on
  function wordDone(s, word, onNext, onAgain) {
    const st = pick(STICK); ST.stickers.push(st); if (ST.stickers.length > 200) ST.stickers.shift(); saveST(); yay(); confetti(s);
    const o = document.createElement('div'); o.className = 'big done'; o.innerHTML = `<div class="card2"><h3>🎉 10 coins!</h3><div class="wd"></div><p>You won a sticker <span class="stk">${st}</span></p>
      <div class="row2"><button class="go nx">Next ▶</button><button class="go ag">Play this one again</button></div></div>`;
    if (word) o.querySelector('.wd').appendChild(crop(word, 70, 220)); s.appendChild(o);
    o.querySelector('.nx').onclick = () => { pop(); o.remove(); onNext(); };
    o.querySelector('.ag').onclick = () => { pop(); o.remove(); (onAgain || onNext)(true); };
  }
  function hud(s) { const h = document.createElement('div'); h.className = 'hud'; h.innerHTML = `<span class="pill">🪙 <b class="tc">${ST.coins}</b></span><button class="go hm" style="pointer-events:auto;font-size:15px;padding:6px 14px">Games</button>`; s.appendChild(h); h.querySelector('.hm').onclick = () => { pop(); menu(); }; return h; }
  const hudTick = (s) => { const t = s.querySelector('.hud .tc'); if (t) t.textContent = ST.coins; };
  function burst(s, x, y, txt) { const e = document.createElement('div'); e.className = 'burst'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.textContent = txt; s.appendChild(e); setTimeout(() => e.remove(), 900); }
  function confetti(s) { for (let i = 0; i < 18; i++) burst(s, R(0, s.clientWidth), R(s.clientHeight * 0.3, s.clientHeight * 0.8), pick(['🍬', '⭐', '🍭', '✨', '🎉', '🪙'])); }

  function menu() {
    if (game && game.stop) game.stop(); game = null;
    const s = stage(), shelf = ST.stickers.slice(-24);
    s.innerHTML = `<div class="trophy"><span>🪙 <b>${ST.coins}</b> coins</span><span>🏷️ <b>${ST.stickers.length}</b> stickers</span>${boost() ? '<span class="x2">×2 boost on</span>' : ''}</div>
      ${shelf.length ? `<div class="shelf">${shelf.map((x) => `<span>${x}</span>`).join('')}</div>` : '<p class="hint">Win 10 coins on a word to get a sticker for your collection!</p>'}
      <div class="menu">
      <button data-g="catch" style="background:linear-gradient(#ff5fa2,#e91e63)"><i>🍭</i>Sound Catch<small>Catch the falling boxes in order</small>${lvTag('catch')}</button>
      <button data-g="match" style="background:linear-gradient(#5fd0ff,#2196f3)"><i>🃏</i>Match Pairs<small>Find each box and its sound</small>${lvTag('match')}</button>
      <button data-g="rush" style="background:linear-gradient(#ffd54f,#ff9800)"><i>🕌</i>Masjid Rush<small>Run and collect the right box</small>${lvTag('rush')}</button>
      <button data-g="pop" style="background:linear-gradient(#9cff7a,#43a047)"><i>🎈</i>Balloon Pop<small>Pop the box you hear</small>${lvTag('pop')}</button></div>`;
    s.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { pop(); start(b.dataset.g); });
  }
  const lvTag = (g) => `<em class="lvt">Level ${Math.floor(lvOf(g))}</em>`;
  function start(g) { const s = stage(); s.innerHTML = ''; game = ({ catch: gCatch, match: gMatch, rush: gRush, pop: gPop })[g](s); }
  // the words to practise: taken in the page's order, one at a time
  let WI = 0; const nextWord = () => POOL[(WI++) % POOL.length];

  // 1. Sound Catch: a short run of boxes waits at the bottom; the boxes fall slowly, the child taps them in reading order.
  //    Each right box is a coin; the same run comes again until the jar has 10, then the child presses Next.
  function gCatch(s) {
    hud(s); const J2 = jar(s); let tiles = [], need = [], idx = 0, raf = 0, last = 0, spawnT = 0, alive = true, paused = false, st0 = 0;
    const slots = document.createElement('div'); slots.className = 'slots'; s.appendChild(slots);
    const TH = Math.max(50, Math.min(84, s.clientHeight / 8));
    const sp = () => 22 + lvOf('catch') * 9, gap = () => Math.max(1.1, 3.2 - lvOf('catch') * 0.22);   // level 1: about 30 px a second, a new box every 3 seconds
    function pickRun(again) { const n = Math.min(POOL.length, lvOf('catch') < 3 ? 2 : lvOf('catch') < 6 ? 3 : 4); if (!again) st0 = (WI++ * n) % Math.max(1, POOL.length - n + 1); need = POOL.slice(st0, st0 + n); }
    function run() {
      idx = 0; slots.innerHTML = ''; need.forEach((b) => { const d = document.createElement('div'); d.className = 'slot'; d.appendChild(crop(b, TH * 0.8, 160)); d.onclick = () => say(b); slots.appendChild(d); }); mark();
      tiles.forEach((t) => t.el.remove()); tiles = []; spawnT = 0.6; setTimeout(() => say(need[0]), 400);
    }
    function mark() { [...slots.children].forEach((d, i) => { d.classList.toggle('done', i < idx); d.classList.toggle('next', i === idx); }); }
    function spawn() {
      const easy = lvOf('catch') < 4 ? 0.7 : 0.55, b = Math.random() < easy ? need[idx] : pick(POOL);
      const el = crop(b, TH, 180); el.classList.add('tile'); s.appendChild(el);
      const w = parseFloat(el.style.width), t = { b, el, x: R(8, Math.max(9, s.clientWidth - w - 8)), y: 70, w };
      el.style.left = t.x + 'px'; el.style.top = t.y + 'px';
      el.onpointerdown = (e) => { e.preventDefault(); if (!alive || paused) return;
        if (need[idx] && t.b.k === need[idx].k) { say(t.b); answer('catch', true); el.remove(); tiles = tiles.filter((x) => x !== t); idx++; mark(); const full = J2.add(1, t.x + w / 2, t.y); hudTick(s);
          if (full) { paused = true; tiles.forEach((x) => x.el.remove()); tiles = []; wordDone(s, need[0], () => { J2.reset(); paused = false; pickRun(false); run(); }, () => { J2.reset(); paused = false; pickRun(true); run(); }); }
          else if (idx >= need.length) { burst(s, s.clientWidth / 2, s.clientHeight - TH * 2.4, '✨ Again!'); setTimeout(() => !paused && run(), 900); }
          else setTimeout(() => say(need[idx]), 600); }
        else { boo(); answer('catch', false); J2.add(-1); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); say(need[idx]); } };
      tiles.push(t);
    }
    function loop(t) { if (!alive) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!paused) { spawnT -= dt; if (spawnT <= 0 && idx < need.length && tiles.length < 6) { spawn(); spawnT = gap(); }
        const floor = s.clientHeight - TH * 1.7 - 30;
        for (const x of tiles.slice()) { x.y += sp() * dt; x.el.style.top = x.y + 'px'; if (x.y > floor) { x.el.remove(); tiles = tiles.filter((y) => y !== x); } } }
      raf = requestAnimationFrame(loop); }
    pickRun(false); run(); raf = requestAnimationFrame(loop);
    return { stop() { alive = false; cancelAnimationFrame(raf); } };
  }
  // 2. Match Pairs: each box and its 🔊 twin; every pair found is a coin. Small boards to start, bigger as the level grows.
  function gMatch(s) {
    hud(s); const J2 = jar(s); let open = [], lock = false, set = [];
    const grid = document.createElement('div'); grid.className = 'cards'; grid.style.marginTop = '96px'; s.appendChild(grid);
    function deal(again) {
      const n = Math.min(POOL.length, lvOf('match') < 3 ? 2 : lvOf('match') < 6 ? 3 : 4);
      if (!again || !set.length) set = Array.from({ length: n }, () => nextWord()); let got = 0;
      const cards = shuffle(set.flatMap((b) => [{ b, kind: 'pic' }, { b, kind: 'snd' }])); grid.innerHTML = '';
      const cw = Math.min(140, (Math.min(s.clientWidth, 640) - 60) / 4);
      cards.forEach((c) => {
        const el = document.createElement('div'); el.className = 'card'; el.innerHTML = '<div class="in"><div class="bk">🍬</div><div class="f"></div></div>';
        const f = el.querySelector('.f'); if (c.kind === 'pic') f.appendChild(crop(c.b, cw * 0.6, cw * 0.86)); else f.textContent = '🔊';
        el.onclick = () => { if (lock || el.classList.contains('up')) return; el.classList.add('up'); say(c.b); open.push({ c, el });
          if (open.length === 2) { lock = true; const [a, b] = open;
            if (a.c.b.k === b.c.b.k && a.c.kind !== b.c.kind) setTimeout(() => { a.el.classList.add('got'); b.el.classList.add('got'); answer('match', true); open = []; lock = false; const r = a.el.getBoundingClientRect(), sr = s.getBoundingClientRect(); const full = J2.add(1, r.left - sr.left + r.width / 2, r.top - sr.top); hudTick(s); got++;
              if (full) wordDone(s, a.c.b, () => { J2.reset(); deal(false); }, () => { J2.reset(); deal(true); });
              else if (got === set.length) setTimeout(() => deal(true), 900); }, 500);   // same boxes again, shuffled, until the jar is full
            else setTimeout(() => { if (a.c.b.k !== b.c.b.k) answer('match', false); a.el.classList.remove('up'); b.el.classList.remove('up'); open = []; lock = false; }, 1300); } };   // no coin lost for a miss: turning cards is how this game is played
        grid.appendChild(el);
      });
    }
    deal(false); return { stop() {} };
  }
  // 3. Masjid Rush: run along three lanes to the masjid; collect the box shown and heard at the top (a coin each), a wrong one
  //    takes a coin. Slow to start; no lives to lose.
  function gRush(s) {
    hud(s); const J2 = jar(s); let lane = 1, items = [], want = null, raf = 0, last = 0, spT = 0, alive = true, paused = false;
    const L = document.createElement('div'); L.className = 'lanes'; L.innerHTML = '<div class="road"></div><div class="masjid">🕌</div><div class="runner">🏃</div>'; s.appendChild(L);
    const W2 = document.createElement('div'); W2.className = 'want'; s.appendChild(W2);
    const road = L.querySelector('.road'), masj = L.querySelector('.masjid'), runner = L.querySelector('.runner'), lx = (i) => (i * 33.3 + 16.7) + '%';
    const setLane = (i) => { lane = Math.max(0, Math.min(2, i)); runner.style.left = lx(lane); };
    const speed = () => 0.09 + lvOf('rush') * 0.025;   // level 1: about 9 seconds from the masjid to the runner
    function showWant(w) { want = w; W2.innerHTML = '<small>Collect</small>'; W2.appendChild(crop(want, 54, 140)); const b = document.createElement('button'); b.className = 'listen'; b.style.cssText = 'width:38px;height:38px;font-size:18px;margin-top:4px'; b.textContent = '🔊'; b.onclick = () => say(want); W2.appendChild(b); say(want); }
    setLane(1); showWant(nextWord());
    const key = (e) => { if (e.key === 'ArrowLeft') setLane(lane + 1); if (e.key === 'ArrowRight') setLane(lane - 1); };   // right to left, like the Arabic
    addEventListener('keydown', key);
    L.onpointerdown = (e) => { const r = L.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; setLane(x < 0.33 ? 0 : x < 0.66 ? 1 : 2); };
    function spawn() { const b = Math.random() < (lvOf('rush') < 4 ? 0.6 : 0.45) ? want : pick(POOL.filter((x) => x.k !== want.k).concat(want)); const el = crop(b, 40, 110); el.style.position = 'absolute'; L.appendChild(el); items.push({ b, el, ln: (Math.random() * 3) | 0, z: 0 }); }
    function loop(t) { if (!alive) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!paused) { spT -= dt; if (spT <= 0) { spawn(); spT = Math.max(0.9, 2.6 - lvOf('rush') * 0.18); }
        const H = L.clientHeight, top = road.offsetTop + road.offsetHeight - road.getBoundingClientRect().height, y0 = Math.max(30, top - 10);
        masj.style.top = (y0 - 66) + 'px';
        for (const it of items.slice()) { it.z += speed() * dt; const sc = 0.45 + it.z * 1.25, y = y0 + it.z * (H - y0 - 110), wf = 0.43 + 0.57 * it.z; it.el.style.left = `${50 + (it.ln - 1) * 33.3 * wf}%`; it.el.style.top = y + 'px'; it.el.style.transform = `translateX(-50%) scale(${sc.toFixed(2)})`; it.el.style.zIndex = Math.round(it.z * 10);
          if (it.z >= 0.92 && !it.done) { it.done = 1;
            if (it.ln === lane) { const sr = s.getBoundingClientRect(), r = it.el.getBoundingClientRect();
              if (it.b.k === want.k) { say(it.b); answer('rush', true); const full = J2.add(1, r.left - sr.left + r.width / 2, r.top - sr.top); hudTick(s);
                if (full) { paused = true; items.forEach((x) => x.el.remove()); items = []; wordDone(s, want, () => { J2.reset(); paused = false; showWant(nextWord()); }, () => { J2.reset(); paused = false; showWant(want); }); } }
              else { boo(); answer('rush', false); J2.add(-1); runner.classList.remove('shake'); void runner.offsetWidth; runner.classList.add('shake'); say(want); }
              it.el.remove(); items = items.filter((x) => x !== it); } }
          if (it.z > 1.05) { it.el.remove(); items = items.filter((x) => x !== it); } } }
      raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    return { stop() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', key); } };
  }
  // 4. Balloon Pop: listen, then pop the balloon with that box (a coin). Few, slow balloons to start; the same sound until
  //    the jar is full, then Next.
  function gPop(s) {
    hud(s); const J2 = jar(s); let want = null, bals = [], raf = 0, last = 0, alive = true, paused = false;
    const lb = document.createElement('button'); lb.className = 'listen'; lb.textContent = '🔊'; lb.style.cssText += ';position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:5'; s.appendChild(lb); lb.onclick = () => say(want);
    const COLS = ['#ff4f9a', '#ffb300', '#29b6f6', '#66bb6a', '#ab47bc', '#ff7043'];
    function wave() {
      bals.forEach((b) => b.el.remove()); bals = []; const n = Math.min(POOL.length, lvOf('pop') < 3 ? 2 : lvOf('pop') < 6 ? 3 : 4);
      const set = shuffle([want].concat(shuffle(POOL.filter((x) => x.k !== want.k)).slice(0, n - 1)));
      set.forEach((b, i) => { const el = document.createElement('div'); el.className = 'bal'; const bb = document.createElement('div'); bb.className = 'bb'; bb.style.background = COLS[i % COLS.length]; bb.appendChild(crop(b, 50, 130)); el.appendChild(bb); el.insertAdjacentHTML('beforeend', '<div class="st"></div>'); s.appendChild(el);
        const o = { b, el, x: (i + 0.5) / n * s.clientWidth, y: s.clientHeight + R(10, 80), v: 16 + lvOf('pop') * 5 + R(0, 6), ph: R(0, 6) }; bals.push(o);
        el.onpointerdown = (e) => { e.preventDefault(); if (paused) return;
          if (o.b.k === want.k) { pop(); answer('pop', true); const full = J2.add(1, o.x, o.y); hudTick(s); el.remove(); bals = bals.filter((x) => x !== o);
            if (full) { paused = true; bals.forEach((x) => x.el.remove()); bals = []; wordDone(s, want, () => { J2.reset(); paused = false; want = nextWord(); wave(); say(want); }, () => { J2.reset(); paused = false; wave(); say(want); }); }
            else setTimeout(() => { if (alive && !paused) { wave(); setTimeout(() => say(want), 300); } }, 700); }
          else { boo(); answer('pop', false); J2.add(-1); say(want); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } }; });
    }
    function loop(t) { if (!alive) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!paused) for (const o of bals) { o.y -= o.v * dt; o.ph += dt * 2; const w = o.el.offsetWidth; o.el.style.left = (o.x - w / 2 + Math.sin(o.ph) * 12) + 'px'; o.el.style.top = o.y + 'px'; if (o.y < 70) o.y = s.clientHeight + 30; }
      raf = requestAnimationFrame(loop); }
    want = nextWord(); wave(); setTimeout(() => say(want), 400); raf = requestAnimationFrame(loop);
    return { stop() { alive = false; cancelAnimationFrame(raf); } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addButton); else addButton();
  window.QGames = { open, unlockedIn };
})();
