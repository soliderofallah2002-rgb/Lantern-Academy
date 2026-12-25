/* What Fruity Slice, Fruity Dash and 8-Ball Pool share (Fruity Flight was built first and has its own copy in flight/game.js):
   who is playing, the reading lock, the 15 minutes a day, saving, sound, pausing, the menu, the Star Shop and the end screen.
   Teachers and the Ex-Students group: no lock and no limit.
   Kept on the device in la.<id>: { "<class>/<pupil>": { d: day, s: seconds played that day, n: name, stars, best: { mode: n }, top: { mode: [{ s, at }] }, own: [bought], use: { kind: id }, pw: { power: level } } }
   Sound settings are shared by all the games (la.fly, set). Time here is never added to the reading log. Best scores go to the class league through app.js (rewardSync). */
import { FRUITS, loadFruit, clamp } from '../flight/world.js';
import { sound } from '../flight/sound.js';
export const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const LIMIT = 900, FONT = '"Baloo 2",Nunito,system-ui,sans-serif';
const today = () => { const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); };
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* cfg: { id, name, title, icon, need (seconds of reading), needText, unit, modes: [{ id, n, d }], hud (html), help, endName, shop: (K) => [{ h, p, items }], buy: (K, id) => price or false,
          size(K), fresh(K, mode) → { score, stars }, step(K, dt), draw(K), bars(K), idle(K, dt), started(K), extra(K) → text } */
export function kit(cfg) {
  const $ = (s) => document.querySelector(s), cls = J('la.cls', {}), opt = J('la.opt', {}), fbs = J('la.fbS', {}), LS = 'la.' + cfg.id;
  const TEACHER = opt.role === 'teacher' || (!!fbs.tch && !cls.cid), EX = !!cls.cid && /ex[\s-]*students?/i.test(cls.cname || ''), FREE = TEACHER || EX, IN = TEACHER || !!cls.cid;
  const KEY = cls.cid && !TEACHER ? cls.cid + '/' + cls.sid : 'me', FK = Object.keys(FRUITS);
  const FRUIT = FRUITS[cls.fruit] ? cls.fruit : cls.sid && !TEACHER ? FK[[...String(cls.sid)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % FK.length] : 'strawberry';   // the same rule as Fruity Flight
  const all = J(LS, {}), nm = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!all[KEY] && KEY !== 'me') { const o = Object.keys(all).find((k) => k !== 'me' && nm(all[k].n) && nm(all[k].n) === nm(cls.name)); if (o) all[KEY] = all[o]; }   // moved to a new class: the stars and scores come along
  const ME = Object.assign({ stars: 0, best: {}, top: {}, own: [], use: {}, pw: {} }, all[KEY]); if (KEY !== 'me') ME.n = cls.name || ME.n;
  const SET = Object.assign({ fx: true, mode: 'all', song: '', vol: .5 }, J('la.fly', {}).set);
  const save = () => { const a = J(LS, {}), o = a[KEY]; if (o && o.best) for (const k in o.best) ME.best[k] = Math.max(ME.best[k] || 0, o.best[k]); a[KEY] = ME; try { localStorage.setItem(LS, JSON.stringify(a)); } catch (e) {} };
  const saveSet = () => { const a = J('la.fly', {}); a.set = SET; try { localStorage.setItem('la.fly', JSON.stringify(a)); } catch (e) {} };
  const read = () => { const d = J('la.log', {})[today()] || {}; return Math.max(0, (d.t || 0) - (d.qg || 0)); };
  const left = () => { if (FREE) return Infinity; if (ME.d !== today()) { ME.d = today(); ME.s = 0; } return Math.max(0, LIMIT - (ME.s || 0)); };
  const locked = () => !FREE && IN && read() < cfg.need && !(ME.d === today() && ME.s > 0), can = () => IN && !locked() && left() > 0;
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  const S = sound(SET), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, DAY = `That's your 15 minutes of ${cfg.name} today – come back tomorrow`;

  // ---------- the page ----------
  document.title = 'SchoolTilaawah · ' + cfg.name; document.body.dataset.s = 'menu';
  document.body.innerHTML = `<canvas id="cv" aria-label="${cfg.name}"></canvas><div id="say" aria-live="polite"></div><div id="tip"><span>${cfg.help}</span></div>
  <div class="hud"><div class="bar"><div class="bar in">${cfg.hud}</div><div class="bar rt"><span class="pill" id="hClk"></span><button class="sm" id="bEar"></button><button class="sm pz" data-a="pause" aria-label="Pause"></button></div></div><div id="hPow"></div></div>
  <section class="panel" id="menu"><div class="ttl"><h1 class="${cfg.id}">${cfg.title}</h1></div><div class="box"><div id="mWho"><img id="mFruit" alt=""><div><span id="mName"></span><div>⭐ <span id="mStars"></span> to spend<br><span id="mBest"></span></div></div></div><p id="mInfo"></p><div id="mGo">${cfg.modes.map((m) => `<button class="btn go${cfg.modes.length > 1 ? ' md' : ''}" data-m="${m.id}">${m.n}${m.d ? `<small>${m.d}</small>` : ''}</button>`).join('')}</div><div class="two"><button class="btn" data-a="shop">⭐ Star Shop</button><button class="btn alt" data-a="sounds">🔊 Sound</button></div><button class="btn alt" data-a="app">‹ Back to the app</button><p class="now"></p></div></section>
  <section class="panel" id="over" hidden><div class="box"><div><p id="oWhy"></p><p class="lb" id="oLab"></p><p id="oScore">0</p><span id="oHi" hidden>🏆 New high score!</span><p>Best ever: <b id="oBest"></b></p><p id="oMore"></p></div><div><h2 id="oTopH">Top 5 games</h2><ol id="oTop"></ol><button class="btn go" id="bAgain" data-a="again">Play again</button><div class="two"><button class="btn" data-a="shop">⭐ Shop</button><button class="btn alt" data-a="menu">Menu</button></div><button class="btn alt" data-a="app">‹ Back to the app</button></div></div></section>
  <section class="panel" id="shop" hidden><div class="inn"><div class="hd"><button class="sm" data-a="menu">‹ Back</button><h2>Star Shop</h2><span class="pill">⭐ <span id="sStars"></span></span></div><div id="sList"></div></div></section>
  <section class="panel" id="pause" hidden><div class="box"><h2>Paused</h2><button class="btn go" data-a="go">Carry on</button><div class="two"><button class="btn" data-a="stop">End game</button><button class="btn alt" data-a="sounds">🔊 Sound</button></div><button class="btn alt" data-a="app">‹ Back to the app</button><p class="now"></p></div></section>
  <section class="panel" id="sound" hidden><div class="box"><h2>🔊 Sound</h2><label class="row"><span>Sound effects</span><input type="checkbox" id="xFx"></label><div class="row col"><label for="xSong">Background nasheeds</label><select id="xSong"></select></div><label class="row"><span>Nasheed volume</span><input type="range" id="xVol" min="0" max="100"></label><p class="now"></p><button class="btn go" data-a="back">Done</button></div></section>`;
  const cv = $('#cv'), c = cv.getContext('2d', { alpha: false });
  const K = { $, cv, c, ME, SET, S, FRUIT, FREE, TEACHER, calm, FONT, state: 'menu', paused: false, G: null, T: 0, mode: cfg.modes[0].id, W: 0, H: 0, scale: 1, q: 2, save, left, over, say, own: (id) => ME.own.includes(id), txt };
  function size() { const w = innerWidth, h = innerHeight, r = Math.min(K.q, devicePixelRatio || 1); cv.width = Math.round(w * r); cv.height = Math.round(h * r); const H = cfg.size(w / h); K.H = H; K.W = H * w / h; K.scale = cv.height / H; K.tall = w / h < .9; if (cfg.sized) cfg.sized(K); } addEventListener('resize', size); size();
  // words on the picture, with an outline so they can be read on anything
  function txt(s, x, y, z, col = '#ffdf4a', line = '#3a1a00') { c.font = `900 ${z}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const hw = c.measureText(s).width / 2 + 8; x = clamp(x, hw, Math.max(hw, K.W - hw)); c.lineWidth = z * .26; c.strokeStyle = line; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
  // the score is saved as it is won, so nothing is lost if the page is left in the middle
  function bank(g) {
    if (!g || !g.mode) return; const n = g.stars - (g.paid || 0); if (n > 0) { ME.stars += n; g.paid = g.stars; } const m = g.mode;
    if (g.score > 0) { ME.top[m] = (ME.top[m] || []).filter((x) => x.at !== g.at).concat({ s: g.score, at: g.at }).sort((a, b) => b.s - a.s || a.at - b.at).slice(0, 5); if (g.score > (ME.best[m] || 0)) ME.best[m] = g.score; } save();
  }
  function panel(id) { document.querySelectorAll('.panel').forEach((x) => { x.hidden = x.id !== id; }); document.body.dataset.s = id || 'play'; const f = id && $('#' + id); if (f) f.scrollTop = 0; }
  let sayT = 0; function say(t) { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 2400); }
  const multi = cfg.modes.length > 1, name = (m) => cfg.modes.find((x) => x.id === m).n;
  function menu() {
    K.state = 'menu'; K.paused = false; K.G = cfg.fresh(K, null); const l = left(), need = Math.ceil((cfg.need - read()) / 60);
    $('#mInfo').innerHTML = !IN ? `${cfg.name} is a reward for pupils in a class. Join your class in the app first.` : locked() ? `🔒 <b>${need} min to read</b><br>Read for ${cfg.needText} today, then come back and play!` : !l ? `🌙 <b>Done today</b><br>${DAY}` : FREE ? `${TEACHER ? '👩‍🏫 Teacher' : '🎓 Ex-Students'}: no time limit` : `⏱ <b>${mmss(l)}</b> left today`;
    $('#mGo').hidden = !can(); $('#mStars').textContent = ME.stars; $('#mBest').innerHTML = '🏆 Best ever: ' + (multi ? '<br>' + cfg.modes.filter((m) => !m.nb).map((m) => `${m.n} ${ME.best[m.id] || '–'}`).join(' · ') : ME.best[cfg.modes[0].id] || '–'); panel('menu');
  }
  function start(m) { if (!can()) return menu(); S.start(); K.mode = m; K.G = Object.assign(cfg.fresh(K, m), { mode: m, at: Date.now(), best0: ME.best[m] || 0, paid: 0 }); K.state = 'play'; K.paused = false; panel(''); cfg.started && cfg.started(K); bars(); const t = $('#tip'); t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 4200); }
  function over(why, day) {
    if (K.state !== 'play') return; const g = K.G; K.state = 'over'; K.paused = false; bank(g); const hi = g.score > g.best0, done = !left(), m = g.mode;
    $('#oWhy').textContent = day ? DAY : why; $('#oWhy').classList.toggle('long', !!day); $('#oLab').textContent = (multi ? name(m) + ' · ' : '') + 'Score'; $('#oScore').textContent = g.score; $('#oHi').hidden = !hi; $('#oBest').textContent = ME.best[m] || 0; $('#oMore').textContent = `${cfg.extra(K)} · +${g.stars} ★ · ⭐ ${ME.stars} to spend`; $('#oTopH').textContent = 'Top 5 games' + (multi ? ' · ' + name(m) : '');
    $('#oTop').innerHTML = (ME.top[m] || []).map((x, i) => `<li class="${x.at === g.at ? 'me' : ''}"><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${x.s}</b><small>${x.at === g.at ? 'this game' : new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('') || '<li><small>Score some points to get on the list!</small></li>';
    $('#bAgain').hidden = done; panel('over'); if (hi) S.play('win'); else S.play('out');
  }
  function pause(on) { if (on && (K.state !== 'play' || K.paused)) return; K.paused = on; cfg.let && cfg.let(K); panel(on ? 'pause' : ''); if (on) bank(K.G); else { was = performance.now(); ear(); } }
  // ---------- the shop ----------
  function shop() {
    $('#sStars').textContent = ME.stars; $('#sList').innerHTML = cfg.shop(K).map((s) => `<h3>${s.h}</h3><p>${s.p}</p><div class="its">${s.items.map((o) => `<div class="it ${o.on ? 'on' : ''}"><i style="${o.st || ''}">${o.i || ''}</i><div><b>${o.n}</b><small>${o.d}</small>${o.lv == null ? '' : `<em aria-label="Level ${o.lv} of ${o.mx}">${Array.from({ length: o.mx }, (_, x) => `<u class="${x < o.lv ? 'f' : ''}"></u>`).join('')}</em>`}</div>${o.done ? `<span class="own">${o.done}</span>` : `<button data-buy="${o.id}" ${o.p > ME.stars ? 'disabled' : ''}>${o.act || ''}${o.p != null ? `⭐ ${o.p}` : ''}</button>`}</div>`).join('')}</div>`).join(''); panel('shop');
  }
  // items: power-ups bought and upgraded level by level; things owned or not; things owned and chosen between
  K.levels = (P) => Object.entries(P).map(([k, p]) => { const l = ME.pw[k] || 0, mx = p.p.length; return { id: 'pw:' + k, i: p.i, n: p.n, d: p.say ? p.say(l) : p.d + (l ? ` · ${p.t[l - 1]} s${l < mx ? ` → ${p.t[l]} s` : ''}` : ` · ${p.t[0]} s`), lv: l, mx, p: p.p[l], act: l ? 'Upgrade ' : '', done: l >= mx ? '✓ Top level' : '' }; });
  K.places = (L) => L.map((p) => ({ id: 'own:' + p.id, st: p.st, n: p.n, d: p.d, p: p.p, done: !p.p || ME.own.includes(p.id) ? '✓ Yours' : '' }));
  K.choose = (kind, L) => L.map((p) => { const h = !p.p || ME.own.includes(p.id), on = (ME.use[kind] || L[0].id) === p.id; return { id: 'use:' + kind + ':' + p.id, st: p.st, i: p.i, n: p.n, d: h ? 'Yours' : p.d || 'New', on, p: h ? null : p.p, act: h ? 'Use' : '', done: on ? '✓ On' : '' }; });
  function buy(id) { const [t, a, b] = id.split(':'), L = cfg.prices(); let p = 0; if (t === 'pw') { const l = ME.pw[a] || 0; p = L.pw[a].p[l]; if (p == null || p > ME.stars) return; ME.pw[a] = l + 1; } else if (t === 'own') { p = L.own[a]; if (ME.own.includes(a) || p > ME.stars) return; ME.own.push(a); } else { p = ME.own.includes(b) ? 0 : L.own[b] || 0; if (p > ME.stars) return; if (p) ME.own.push(b); ME.use[a] = b; } ME.stars -= p; save(); S.play(p ? 'buy' : 'tap'); const e = $('#shop'), y = e.scrollTop; shop(); e.scrollTop = y; }
  // ---------- sound ----------
  let from = 'menu'; const now = (t) => document.querySelectorAll('.now').forEach((e) => { e.textContent = t ? '🎧 Now playing: ' + t : ''; }); S.onNow(now);
  function sounds() { from = K.paused ? 'pause' : K.state === 'over' ? 'over' : 'menu'; $('#xFx').checked = SET.fx; $('#xVol').value = SET.vol * 100; panel('sound'); now(S.title()); S.songs.then((l) => { const s = $('#xSong'); s.innerHTML = l.length ? `<option value="all">🔀 Shuffle all</option>${l.map((x) => `<option value="one:${esc(x.f)}">🔁 ${esc(x.t || x.f)}</option>`).join('')}<option value="off">🔇 Off</option>` : '<option value="off">Nasheeds are coming soon</option>'; s.disabled = !l.length; s.value = !l.length ? 'off' : SET.mode === 'one' && l.some((x) => x.f === SET.song) ? 'one:' + SET.song : SET.mode === 'off' ? 'off' : 'all'; }); }
  const ear = () => { const b = $('#bEar'), on = SET.mode !== 'off'; b.textContent = on ? '🎧' : '🔇'; b.setAttribute('aria-label', on ? 'Turn the nasheeds off' : 'Turn the nasheeds on'); }; ear();
  $('#bEar').onclick = () => { if (SET.mode === 'off') SET.mode = SET.was || 'all'; else { SET.was = SET.mode; SET.mode = 'off'; } saveSet(); S.start(); S.apply(); ear(); };
  $('#xFx').onchange = (e) => { SET.fx = e.target.checked; saveSet(); S.apply(); S.play('star'); }; $('#xVol').oninput = (e) => { SET.vol = e.target.value / 100; saveSet(); S.apply(); };
  $('#xSong').onchange = (e) => { const v = e.target.value; if (v.startsWith('one:')) { SET.mode = 'one'; SET.song = v.slice(4); } else SET.mode = v; saveSet(); S.apply(); ear(); };
  // ---------- buttons ----------
  const leave = () => { if (K.state !== 'menu') bank(K.G); save(); location.href = '../index.html'; };
  document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; S.start(); if (b.dataset.buy) return buy(b.dataset.buy); if (b.dataset.m) return start(b.dataset.m); const a = b.dataset.a; if (!a) return; if (a !== 'again') S.play('tap');
    ({ again: () => start(K.mode), menu, shop, sounds, app: leave, pause: () => pause(true), go: () => pause(false), back: () => (from === 'menu' ? menu() : panel(from)), stop: () => { K.paused = false; over('Good game!'); } })[a](); });
  addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('touchmove', (e) => { if (!e.target.closest('.panel')) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', (e) => { if (e.code === 'Escape' && K.state === 'play') pause(!K.paused); else if (K.state === 'play' && !K.paused && cfg.key && !e.target.matches('input,select') && cfg.key(K, e, true)) e.preventDefault(); }); addEventListener('keyup', (e) => { if (cfg.key) cfg.key(K, e, false); });
  const away = () => { if (K.state === 'play' && !K.paused) pause(true); else if (K.state !== 'menu') bank(K.G); }; document.addEventListener('visibilitychange', () => { if (document.hidden) away(); else was = performance.now(); }); addEventListener('pagehide', away);   // off the screen: save, and wait with a "Carry on" button
  // ---------- the clock ----------
  let was = 0, slow = 0, hud = 0, sv = 0;
  function bars() { const l = left(), k = $('#hClk'); k.hidden = FREE; if (!FREE) { k.textContent = '⏱ ' + mmss(l); k.classList.toggle('low', l < 60); } cfg.bars(K); }
  function tick(dt) {   // one step of play; the day's 15 minutes run only here
    if (!FREE) { left(); ME.s = Math.min(LIMIT, (ME.s || 0) + dt); if (ME.s >= LIMIT) return over('', true); } if ((sv += dt) > 2) { sv = 0; bank(K.G); } cfg.step(K, dt);
  }
  function frame(t) {
    requestAnimationFrame(frame); const raw = (t - was) / 1000; was = t; if (document.hidden || K.paused) return; let dt = clamp(raw, 0, .05); K.T += dt;
    if (K.state === 'play' && K.q > 1) { slow += ((raw > .024 && raw < .2 ? 1 : 0) - slow) * .02; if (slow > .6) { K.q = Math.max(1, K.q - .5); slow = 0; size(); } }   // a slow device: fewer dots, same game
    if (K.state === 'play') for (; dt > 1e-4 && K.state === 'play'; dt -= 1 / 60) tick(Math.min(dt, 1 / 60)); else cfg.idle(K, dt);
    c.setTransform(K.scale, 0, 0, K.scale, 0, 0); cfg.draw(K); if ((hud += raw) > .08) { hud = 0; if (K.state === 'play') bars(); }
  }
  K.tick = tick; K.menu = menu; K.start = start; K.pause = pause; K.bank = bank; K.barsNow = bars;
  loadFruit(FRUIT).then((k) => { const m = $('#mFruit'); m.src = `../flight/fruit/${k}.webp`; m.alt = FRUITS[k][0]; $('#mName').textContent = cls.cid && !TEACHER ? cls.name || '' : ''; menu(); requestAnimationFrame((t) => { was = t; frame(t); }); });
  return K;
}
