/* Fruity Flight: a reading reward. Opens after 1 hour of reading today, then 15 minutes of flying a day.
   Teachers and the Ex-Students group: no lock and no limit.
   Kept on the device in la.fly: { "<class>/<pupil>": { d: day, s: seconds flown that day, n: name, stars, best, top: [{ s, at }], pl: places, pw: { power: level }, tr: trails, trail }, set: sound settings }
   Time here is never added to the reading log. The best score is sent to the class league by the app (app.js, flySync). */
import { FRUITS, PLACES, NIGHTY, POWERS, TRAILS, TAU, clamp, lerp, mix, rgba, backdrop, ground, hero, loadFruit, DRAW, devil, star, starPath, drop, bubble, bomb, rescale } from './world.js';
import { sound } from './sound.js';

const NEED = 3600, LIMIT = 900, PLACE_T = 32, FADE = 4;
const $ = (s) => document.querySelector(s), J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const today = () => { const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); };
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ---------- who is playing (the app's own sign-in) ----------
const cls = J('la.cls', {}), opt = J('la.opt', {}), fbs = J('la.fbS', {});
const TEACHER = opt.role === 'teacher' || (!!fbs.tch && !cls.cid), EX = !!cls.cid && /ex[\s-]*students?/i.test(cls.cname || ''), FREE = TEACHER || EX;
const KEY = cls.cid && !TEACHER ? cls.cid + '/' + cls.sid : 'me';
const readToday = () => { const d = J('la.log', {})[today()] || {}; return Math.max(0, (d.t || 0) - (d.qg || 0)); };
const FK = Object.keys(FRUITS), FRUIT = FRUITS[cls.fruit] ? cls.fruit : cls.sid && !TEACHER ? FK[[...String(cls.sid)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % FK.length] : 'strawberry';   // no avatar yet: always the same one for the same pupil
let ALL = J('la.fly', {}); const nm = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
if (!ALL[KEY] && KEY !== 'me') { const o = Object.keys(ALL).find((k) => k !== 'set' && k !== 'me' && nm(ALL[k].n) && nm(ALL[k].n) === nm(cls.name)); if (o) ALL[KEY] = ALL[o]; }   // moved to a new class: the stars and scores come along
const ME = ALL[KEY] = Object.assign({ stars: 0, best: 0, top: [], pl: [], pw: {}, tr: [], trail: 'glow' }, ALL[KEY]); if (KEY !== 'me') ME.n = cls.name || ME.n;
const SET = ALL.set = Object.assign({ fx: true, mode: 'all', song: '', vol: .5 }, ALL.set);
function save() { const a = J('la.fly', {}); if (a[KEY]) ME.best = Math.max(ME.best, a[KEY].best || 0); a[KEY] = ME; a.set = SET; try { localStorage.setItem('la.fly', JSON.stringify(a)); } catch (e) {} }
const left = () => { if (FREE) return Infinity; if (ME.d !== today()) { ME.d = today(); ME.s = 0; } return Math.max(0, LIMIT - (ME.s || 0)); };
const owned = () => PLACES.filter((p) => !p.p || ME.pl.includes(p.id));
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
const S = sound(SET), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- the picture ----------
const cv = $('#cv'), c = cv.getContext('2d', { alpha: false }); let W = 960, H = 540, gy = 470, K = 1, dpr = 1, top2 = 2;
function size() {
  const w = innerWidth, h = innerHeight, a = w / h; H = a >= 1 ? 540 : clamp(500 / a, 540, 860); W = H * a; gy = H - (a >= 1 ? 66 : 96); dpr = Math.min(top2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); K = cv.height / H; rescale(K); document.body.classList.toggle('tall', a < .9);
}
addEventListener('resize', size); size();

let G = null, state = 'menu', T = 0, hold = false, paused = false, idle = 0;   // state: menu, fly, fall, land, over
const hx = () => (W > 700 ? W * .22 : W * .27);
function fresh() {
  const lv = ME.pw.battery || 0, P = owned();
  return { y: H * .42, vy: 0, r: 25, got: 0, score: 0, t: 0, dist: 0, max: 100 + 25 * lv, en: 100 + 25 * lv, safe: 0, hurt: 0, spin: 0, tilt: 0, P, pi: 0, a: P[0], b: P[0], k: 0, pt: 0, obs: [], stars: [], items: [], dev: [], bombs: [], parts: [], text: [], pow: {}, next: 520, dn: 5, pn: 9, wn: 13, fn: 20, zn: 13, reload: 0, shake: 0, flash: 0, paid: 0, at: Date.now(), best0: ME.best, hits: 0, blown: 0, why: '', last: '' };
}
const speed = (g) => 205 * (1 + 1.5 * clamp(g.t / 180, 0, 1)) * (W < 520 ? .8 : 1) * (g.pow.rocket ? 2.3 : 1);
const R = (g) => g.r * (1 + clamp(g.got / 80, 0, 1)) * (g.shk == null ? 1 : g.shk);

// ---------- the score is saved as it is won, so nothing is lost if the page is left in the middle ----------
function bank(g) {
  if (!g) return; const n = g.score - g.paid; if (n > 0) { ME.stars += n; g.paid = g.score; }
  if (g.score > 0) { ME.top = ME.top.filter((x) => x.at !== g.at).concat({ s: g.score, at: g.at }).sort((a, b) => b.s - a.s || a.at - b.at).slice(0, 5); if (g.score > ME.best) ME.best = g.score; } save();
}
function add(g, n, x, y, big) { const v = g.pow.double ? n * 2 : n; g.score += v; if (big) g.text.push({ x, y, t: 0, s: `+${v} ★` + big }); return v; }

// ---------- what comes next ----------
const AIR = { bird: [16, 26, -45], gull: [16, 27, -45], parrot: [18, 27, -55], pigeon: [15, 25, -40], vulture: [20, 34, -30], owl: [17, 28, -35], balloon: [20, 50, -8], storm: [20, 44, -14], bees: [18, 42, -20], leaf: [15, 25, -12], kite: [16, 34, -6], snowball: [18, 24, 0] };
function obstacle(g, k, x) {
  const o = { k, x, y: gy, ph: rand(0, 6), v: Math.floor(rand(0, 99)), vx: 0, vy: 0, dmg: 20, hit: null }, room = gy;
  if (['palm', 'pine', 'tree', 'autumn', 'cactus', 'rock', 'roof', 'minaret'].includes(k)) {
    const m = { palm: [130, 215], pine: [130, 220], tree: [130, 210], autumn: [130, 210], cactus: [85, 135], rock: [100, 195], roof: [75, 130], minaret: [170, 235] }[k]; o.h = Math.min(rand(m[0], m[1]) * (1 + clamp(g.t / 240, 0, .12)), room * .52); o.dmg = ['palm', 'pine', 'tree', 'autumn'].includes(k) ? 25 : k === 'cactus' ? 15 : 20; const h = o.h;
    o.hit = { palm: [[0, -h * .3, 13], [0, -h * .58, 13], [3, -h * .84, 34]], pine: [[0, -h * .22, h * .22], [0, -h * .5, h * .16], [0, -h * .78, h * .1]], tree: [[0, -h * .2, 11], [0, -h * .6, h * .26], [0, -h * .8, h * .21]], cactus: [[0, -h * .3, 18], [0, -h * .75, 15], [-32, -h * .6, 13], [32, -h * .48, 13]], rock: [[0, -h * .2, 40], [0, -h * .55, 38], [0, -h * .8, 32]], roof: [[-32, -h * .55, 32], [32, -h * .55, 32], [0, -h - 14, 30]], minaret: [[0, -h * .2, 18], [0, -h * .5, 18], [0, -h * .72, 21], [0, -h + 20, 11]] }[k === 'autumn' ? 'tree' : k];
  } else if (k === 'vine') { o.y = 0; o.h = Math.min(rand(150, 260), room * .52); o.dmg = 15; o.hit = []; for (let y = 10; y < o.h; y += 30) o.hit.push([0, y, y < o.h * .75 ? 26 : 14]); }
  else if (k === 'fish') { o.y = gy + 30; o.x = x + rand(0, 60); o.vy = 0; o.wait = 1; o.hit = [[0, 0, 24]]; o.dmg = 15; }
  else if (k === 'tumble') { o.r = rand(26, 36); o.y = gy - o.r; o.vx = -70; o.hit = [[0, 0, o.r]]; o.dmg = 15; o.bounce = 1; }
  else { const a = AIR[k]; o.dmg = a[0]; o.vx = a[2]; o.y = rand(room * .12, room * .74); if (k === 'snowball') { o.r = rand(20, 30); o.y = -40 - rand(0, 60); o.vy = rand(70, 110); o.hit = [[0, 0, o.r]]; } else o.hit = k === 'storm' ? [[-26, 0, 24], [22, 0, 26]] : k === 'balloon' ? [[0, -12, 46], [0, 74, 16]] : [[0, 0, a[1]]]; if (k === 'leaf') { o.y = rand(-20, room * .3); o.vy = rand(45, 80); } o.y0 = o.y; }
  g.obs.push(o); return o;
}
function pattern(g, x0) {   // small stars in arcs and zigzags, with a big one now and then; fireflies at night
  const n = 6 + Math.floor(rand(0, 4)), y = rand(gy * .2, gy * .68), k = Math.floor(rand(0, 4)), amp = rand(35, 75) * pick([1, -1]), night = NIGHTY(g.k > .5 ? g.b : g.a), big = Math.random() < .42 ? Math.floor(n / 2) : -1;
  for (let i = 0; i < n; i++) { const u = i / (n - 1), dy = k === 0 ? -Math.sin(u * Math.PI) * amp * 1.3 : k === 1 ? (i % 2 ? amp * .45 : -amp * .45) : k === 2 ? Math.sin(u * TAU) * amp : (Math.abs(((u * 2) % 2) - 1) - .5) * amp * 1.6; const o = { x: x0 + i * 40, y: clamp(y + dy, 40, gy - 40), v: i === big ? 3 : 1, ph: rand(0, 6) }; if (o.v === 1 && night && Math.random() < .55) o.fly = 1;
    for (const b of g.obs) if (b.hit && Math.abs(b.x - o.x) < 95 && ['palm', 'pine', 'tree', 'autumn', 'cactus', 'rock', 'roof', 'minaret', 'vine'].includes(b.k)) o.y = b.k === 'vine' ? Math.max(o.y, b.h + 45) : Math.min(o.y, gy - b.h - (b.k === 'roof' ? 105 : 45)); o.y = clamp(o.y, 34, gy - 34); g.stars.push(o); }
}
function spawn(g, dt) {
  const sp = speed(g);
  if (g.dist > g.next) {
    const p = g.k > .5 ? g.b : g.a, X = W + 130; let k = pick(p.obs); if (k === g.last) k = pick(p.obs); g.last = k;
    if (g.t > 12 && g.t > g.zn && !g.pow.rocket) { g.zn = g.t + rand(9, 16); const a = pick([0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]), L = rand(52, 72), sn = g.t > 25 && Math.random() < .4 ? pick([1, -1]) * rand(.9, 1.5) : 0; g.obs.push({ k: 'zapper', x: X, y: rand(gy * .24, gy * .7), a, L, sn, ph: 0, v: 0, vx: 0, vy: 0, dmg: 20, line: 1 }); } else obstacle(g, k, X);
    const gap = Math.max(330, 480 - g.t * .7) * (W < 520 ? .92 : 1); g.next = g.dist + gap; pattern(g, X + gap * .28);
  }
  if (g.t > g.dn) { g.dn = g.t + rand(5, 9); const n = Math.random() < .5 ? 1 : Math.random() < .65 ? 2 : 3; for (let i = 0; i < n; i++) g.dev.push({ x: W + 90 + i * 52, vx: -22, ph: rand(0, 6), hop: 0, hv: 0, hn: rand(.4, 2) }); }
  if (g.t > g.wn) { g.wn = g.t + rand(13, 19); g.items.push({ k: 'drop', x: W + 60, y: rand(gy * .2, gy * .7), ph: rand(0, 6) }); }
  const pw = Object.keys(POWERS).filter((k) => k !== 'battery' && ME.pw[k]); if (g.t > g.pn && pw.length) { g.pn = g.t + rand(13, 19); let k = pick(pw); if (k === g.lp) k = pick(pw); g.lp = k; g.items.push({ k, x: W + 60, y: rand(gy * .2, gy * .7), ph: rand(0, 6), pw: 1 }); }
  if (g.t > g.fn) { g.fn = g.t + Math.max(6.5, rand(10, 15) - g.t * .02); g.obs.push({ k: 'fireball', warn: 1.5, x: W + 60, y: g.y, ph: 0, v: 0, vx: 0, vy: 0, dmg: 20, hit: [[0, 0, 19]] }); S.play('warn'); }
}

// ---------- things that happen ----------
function puff(g, x, y, n, cols, sp, o = {}) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(.2, 1) * sp; g.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), r: rand(3, 9) * (o.z || 1), t: 0, l: rand(.4, .9) * (o.l || 1), c: pick(cols), k: o.k, g: o.g || 0 }); } if (g.parts.length > 260) g.parts.splice(0, g.parts.length - 260); }
function bump(g, dmg, o) {
  if (g.safe > 0 || g.pow.shield || g.pow.rocket) return false; g.en = Math.max(0, g.en - dmg); g.safe = 1.6; g.hurt = .6; g.shake = 1; g.flash = 1; g.hits++; g.vy = o && o.y > g.y ? -190 : 150; puff(g, hx(), g.y, 10, ['#fff', '#ffd23c', '#ff5a6e'], 190); S.play(o && o.k === 'zapper' ? 'zap' : 'bump'); if (o && o.k !== 'zapper') { /* thud */ }
  g.text.push({ x: hx(), y: g.y - 50, t: 0, s: `−${dmg}`, c: '#ff4d5e' }); if (g.en <= 0) tumble(g); return true;
}
function tumble(g) { state = 'fall'; g.vy = -260; g.wait = 0; g.why = 'Out of energy!'; hold = false; S.play('out'); }
function boom(g, x, y) {
  g.shake = .8; S.play('boom'); puff(g, x, y, 22, ['#ffcf3c', '#ff8a1a', '#ff4a1c', '#fff2a8'], 330, { z: 1.5, g: 200 }); puff(g, x, y, 14, ['#8b86a3', '#a9a5bd', '#6f6a88'], 120, { z: 3, l: 1.7, up: 50, k: 'smoke' }); g.parts.push({ x, y, vx: 0, vy: 0, r: 20, t: 0, l: .35, c: '#fff6c8', k: 'ring' });
  const hit = g.dev.filter((d) => Math.abs(d.x - x) < 112), n = hit.length; if (!n) return; g.dev = g.dev.filter((d) => !hit.includes(d)); g.blown += n; const v = 5 * n * n;   // 1 → 5, 2 → 20, 3 → 45
  for (const d of hit) puff(g, d.x, gy - 24, 9, ['#f5293d', '#ff8a92', '#ffd98a'], 260, { g: 500, up: 120 }); add(g, v, x, y - 46, n > 1 ? `  ×${n} combo!` : ''); if (n === 1) { const w = g.pow.double ? 10 : 5; g.text.push({ x, y: y - 46, t: 0, s: `+${w} ★` }); } S.play('big');
}
function drop1() { const g = G; if (state !== 'fly' || paused || !g || g.reload > 0) return; g.reload = 1.5; g.bombs.push({ x: hx() + 8, y: g.y + R(g) * .8, vx: 165, vy: Math.max(g.vy * .4, -60), a: 0 }); S.play('throw'); }
function burst(g, o) { puff(g, o.x, o.hit ? o.y + (o.h ? (o.k === 'vine' ? o.h / 2 : -o.h / 2) : 0) : o.y, 16, ['#ffcf3c', '#ff8a1a', '#fff', '#c9c4de'], 300, { g: 300 }); g.shake = Math.max(g.shake, .4); S.play('smash'); }

function step(g, dt) {
  const X = hx(), sp = speed(g), dx = sp * dt; g.dist += dx; const fly = state === 'fly';
  if (fly) {
    g.t += dt; if (!FREE) { left(); ME.s = Math.min(LIMIT, (ME.s || 0) + dt); if (ME.s >= LIMIT) { g.why = "That's your 15 minutes of Fruity Flight today – come back tomorrow"; g.time = 1; return over(g); } }
    if ((g.sv = (g.sv || 0) + dt) > 2) { g.sv = 0; bank(g); }
    const a = hold ? -980 : 640; g.vy = clamp((g.vy + a * dt) * Math.exp(-1.35 * dt), -330, 300); g.y += g.vy * dt;
  } else if (state === 'fall') { g.vy += 900 * dt; g.y += g.vy * dt; g.spin += dt * 9; }
  else if (state === 'land') { g.vy = lerp(g.vy, 210, dt * 3); g.y += g.vy * dt; }
  const r = R(g); g.shk = lerp(g.shk == null ? 1 : g.shk, g.pow.shrink ? .5 : 1, 1 - Math.exp(-6 * dt)); const hiY = r * .95 + 6, loY = gy - r * .92;
  if (g.y < hiY) { g.y = hiY; if (g.vy < 0) g.vy = 0; } if (g.y > loY) { g.y = loY; if (state === 'fall') { if (Math.abs(g.vy) > 160) { g.vy *= -.42; S.play('bump'); g.shake = .5; } else g.vy = 0; } else if (g.vy > 0) g.vy = 0; }
  if (!fly) { g.wait = (g.wait || 0) + dt; if (g.wait > (state === 'fall' ? 1.9 : 1.5)) return over(g); }
  g.tilt = lerp(g.tilt, clamp(g.vy * .0011, -.34, .3), 1 - Math.exp(-7 * dt)); g.safe = Math.max(0, g.safe - dt); g.hurt = Math.max(0, g.hurt - dt); g.shake = Math.max(0, g.shake - dt * 2.4); g.flash = Math.max(0, g.flash - dt * 2.6); g.reload = Math.max(0, g.reload - dt);
  for (const k in g.pow) if ((g.pow[k] -= dt) <= 0) { delete g.pow[k]; if (k === 'rocket' || k === 'shield') g.safe = Math.max(g.safe, .9); S.play('end'); }
  // the places
  if (g.P.length > 1) { g.pt += dt; if (g.k > 0) { g.k += dt / FADE; if (g.k >= 1) { g.a = g.b; g.k = 0; g.pt = 0; } } else if (g.pt > PLACE_T && fly) { g.pi = (g.pi + 1) % g.P.length; g.b = g.P[g.pi]; g.k = .001; arrive(g.b); } }
  if (fly) spawn(g, dt);
  // obstacles
  const hr = r * .74, near = (x, y, q) => (x - X) ** 2 + (y - g.y) ** 2 < (q + hr) ** 2;
  for (const o of g.obs) {
    if (o.k === 'fireball') { if (o.warn > 0) { o.warn -= dt; o.y = lerp(o.y, g.y, 1 - Math.exp(-(o.warn > .35 ? 5 : 0) * dt)); o.x = W + 60; if (o.warn <= 0) S.play('whoosh'); continue; } o.x -= (sp * .5 + 620) * dt; }
    else o.x -= dx - o.vx * dt * (fly ? 1 : .3);
    if (o.y0 != null) { if (o.k === 'leaf') { o.y += o.vy * dt; o.x += Math.sin(T * 1.8 + o.ph) * 60 * dt; } else if (o.k === 'snowball') o.y += o.vy * dt; else o.y = o.y0 + Math.sin(T * (o.k === 'balloon' ? .9 : 1.7) + o.ph) * (o.k === 'balloon' ? 34 : o.k === 'storm' ? 12 : 26); if ((o.k === 'leaf' || o.k === 'snowball') && o.y > gy - 14) { puff(g, o.x, gy - 8, 6, [o.k === 'leaf' ? '#ff8a1a' : '#ffffff'], 90, { up: 40 }); o.dead = 1; } }
    if (o.k === 'snowball' && o.wt == null) { o.wt = 1; o.x -= 0; }
    if (o.k === 'fish') { if (o.wait) { if (o.x < W * .82) { o.wait = 0; o.vy = -Math.sqrt(2 * 620 * rand(gy * .35, gy * .72)); puff(g, o.x, gy, 8, ['#bfe6ff', '#fff'], 140, { up: 120, g: 500 }); } } else { o.vy += 620 * dt; o.y += o.vy * dt; if (o.y > gy + 40) o.dead = 1; } }
    if (o.k === 'tumble') { o.hy = (o.hy || 0) + (o.hv || 0) * dt; o.hv = (o.hv || 0) - 900 * dt; if (o.hy <= 0) { o.hy = 0; o.hv = rand(200, 460); } o.y = gy - o.r - o.hy; }
    if (o.sn) o.a += o.sn * dt;
    if (fly && !o.gone) { let h = false; if (o.line) { const ax = Math.cos(o.a) * o.L, ay = Math.sin(o.a) * o.L, u = clamp(((X - o.x) * ax + (g.y - o.y) * ay) / (o.L * o.L), -1, 1); h = near(o.x + ax * u, o.y + ay * u, Math.abs(u) === 1 ? 13 : 7); } else for (const [a, b, q] of o.hit) if (near(o.x + a, o.y + b, q * .9)) { h = true; break; }
      if (h) { if (g.pow.rocket) { burst(g, o); o.dead = 1; add(g, 1, o.x, o.y); } else if (bump(g, o.dmg, o)) { if (o.k === 'fireball' || o.k === 'snowball' || o.k === 'leaf') o.dead = 1; o.gone = 1; } } }
  }
  g.obs = g.obs.filter((o) => !o.dead && o.x > -160 && !(o.k === 'fireball' && o.x < -120));
  // stars
  const m = g.pow.magnet;
  for (const s of g.stars) { s.x -= dx; const ax = X - s.x, ay = g.y - s.y, d = Math.hypot(ax, ay); if (m && fly && d < 250) { const v = (620 + sp) * dt; s.x += ax / d * Math.min(v, d); s.y += ay / d * Math.min(v, d); } if (fly && d < r * .95 + (s.v > 1 ? 24 : 15)) { s.dead = 1; g.got += s.v; const v = add(g, s.v); if (s.v > 1) g.text.push({ x: s.x, y: s.y - 20, t: 0, s: `+${v} ★` }); puff(g, s.x, s.y, s.v > 1 ? 9 : 4, ['#fff3a0', '#ffd23c', '#fff'], 120, { k: 'star', z: .8 }); S.play(s.v > 1 ? 'big' : 'star'); } }
  g.stars = g.stars.filter((s) => !s.dead && s.x > -50);
  for (const i of g.items) { i.x -= dx * .92; i.yy = i.y + Math.sin(T * 2 + i.ph) * 16; if (fly && near(i.x, i.yy, 34)) { i.dead = 1; if (i.pw) { g.pow[i.k] = POWERS[i.k].t[ME.pw[i.k] - 1]; S.play(i.k === 'rocket' ? 'whoosh' : 'power'); S.play('power'); g.text.push({ x: X, y: g.y - 60, t: 0, s: POWERS[i.k].n + '!', c: '#fff' }); puff(g, i.x, i.yy, 14, [POWERS[i.k].c, '#fff'], 200); } else { const e = Math.min(25, g.max - g.en); g.en += e; S.play('drop'); g.text.push({ x: X, y: g.y - 60, t: 0, s: '+25 energy', c: '#8fe3ff' }); puff(g, i.x, i.yy, 10, ['#8fe3ff', '#fff'], 150); } } }
  g.items = g.items.filter((i) => !i.dead && i.x > -60);
  // the little devils
  for (const d of g.dev) { d.x -= dx - d.vx * dt; d.hn -= dt; if (d.hop <= 0 && d.hn <= 0) { d.hv = rand(150, 270); d.hn = rand(.8, 2.4); } if (d.hv || d.hop > 0) { d.hop += d.hv * dt; d.hv -= 720 * dt; if (d.hop <= 0) { d.hop = 0; d.hv = 0; } } if (fly && near(d.x, gy - 26 - d.hop, 19)) { if (g.pow.rocket) { d.dead = 1; puff(g, d.x, gy - 24, 9, ['#f5293d', '#ff8a92'], 260); add(g, 5, d.x, gy - 60, ' '); S.play('smash'); } else bump(g, 15, { y: gy }); } }
  g.dev = g.dev.filter((d) => !d.dead && d.x > -70);
  for (const b of g.bombs) { b.vy += 760 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 5; if (b.y > gy - 14 || g.dev.some((d) => Math.abs(d.x - b.x) < 30 && Math.abs(gy - 24 - d.hop - b.y) < 34)) { b.dead = 1; boom(g, b.x, Math.min(b.y, gy - 12)); } } g.bombs = g.bombs.filter((b) => !b.dead);
  fx(g, dt, dx, X, r); S.breeze(fly ? .35 + .65 * clamp((sp - 160) / 420, 0, 1) : .2);
}
function fx(g, dt, dx, X, r) {   // sparks, smoke, trails
  for (const p of g.parts) { p.t += dt; p.x += p.vx * dt - (p.w ? 0 : dx * .5); p.y += p.vy * dt; p.vy += p.g * dt; if (p.k === 'smoke') p.r += dt * 16; } g.parts = g.parts.filter((p) => p.t < p.l); for (const t of g.text) { t.t += dt; t.y -= dt * 46; } g.text = g.text.filter((t) => t.t < 1.25);
  g.tr = (g.tr || 0) + dt; const k = ME.trail, ev = g.pow.rocket ? .012 : { glow: .05, sparkle: .045, petal: .085, dust: .03, bubble: .1 }[k] || .05;
  if (g.tr > ev && state !== 'fall') { g.tr = 0; const F = FRUITS[FRUIT], q = { x: X - r * 1.7 + rand(-4, 4), y: g.y + rand(-.4, .5) * r, vx: -40, vy: rand(-16, 16), t: 0, g: 0 };
    if (g.pow.rocket) Object.assign(q, { r: rand(8, 17), l: .4, c: pick(['#ffcf3c', '#ff8a1a', '#ff4a1c']), vx: -260 }); else if (k === 'sparkle') Object.assign(q, { r: rand(4, 8), l: .8, c: pick(['#fff', '#fff3a0', '#ffd23c']), k: 'star' }); else if (k === 'petal') Object.assign(q, { r: rand(6, 9), l: 1.3, c: pick(['#ffb3d1', '#ff8fbd', '#fff']), k: 'petal', vy: rand(8, 40) }); else if (k === 'dust') Object.assign(q, { r: rand(2, 4.5), l: 1, c: pick(['#b8a3ff', '#8fe3ff', '#ffd1f3', '#fff']), k: 'glow' }); else if (k === 'bubble') Object.assign(q, { r: rand(5, 11), l: 1.3, c: '#d8f6ff', k: 'bub', vy: rand(-50, -14) }); else Object.assign(q, { r: rand(12, 20) * r / 30, l: .55, c: F[2], k: 'soft' }); g.parts.push(q); }
}

// ---------- drawing ----------
const amb = Array.from({ length: 46 }, (_, i) => [Math.random(), Math.random(), Math.random()]);
function ambient(p, al, dist) {
  if (!p.amb || p.amb === 'aurora' || al <= 0) return; const w = W + 80; for (let i = 0; i < (p.amb === 'snow' ? 46 : 18); i++) { const [a, b, z] = amb[i]; let x = ((a * w - dist * (.3 + z * .5) + Math.sin(T + i) * 14) % w + w) % w - 40, y = p.amb === 'glow' ? b * gy + Math.sin(T * .8 + i) * 18 : ((b * gy + T * (24 + z * 40)) % (gy + 20)); c.globalAlpha = al * (p.amb === 'glow' ? .3 + .3 * Math.sin(T * 2.5 + i * 2) : p.amb === 'mist' ? .12 : .75);
    if (p.amb === 'snow') { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.6 + z * 2.4, 0, TAU); c.fill(); } else if (p.amb === 'glow') { c.fillStyle = '#e6ff8a'; c.beginPath(); c.arc(x, y, 2 + z * 1.6, 0, TAU); c.fill(); } else if (p.amb === 'mist') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, gy - 30 - b * 150, 90 + z * 60, 12 + z * 10, 0, 0, TAU); c.fill(); } else { c.fillStyle = ['#d9662b', '#e8a53a', '#b8452a'][i % 3]; c.save(); c.translate(x, y); c.rotate(T * (1 + z) + i); c.beginPath(); c.ellipse(0, 0, 5, 2.6, 0, 0, TAU); c.fill(); c.restore(); } } c.globalAlpha = 1;
}
const at = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
function draw(g) {
  const X = hx(), r = R(g), sh = calm ? 0 : g.shake * g.shake * 11; c.setTransform(K, 0, 0, K, (Math.random() - .5) * sh * K, (Math.random() - .5) * sh * K); const V = { W, H, gy, dist: g.dist, T, hs: H > 600 ? 1.25 : 1 };
  backdrop(c, V, g.a, g.b, g.k); ambient(g.a, 1 - g.k, g.dist); if (g.k) ambient(g.b, g.k, g.dist); ground(c, V, g.a, g.b, g.k); const sea = (g.k > .5 ? g.b : g.a).sh === 'wave';
  for (const o of g.obs) { if (o.warn > 0 || o.wait) continue; if (o.x < -150 || o.x > W + 170) continue; at(o.x, o.y, () => DRAW[o.k](c, o, T)); } if (sea) ground(c, V, g.a, g.b, g.k);
  for (const d of g.dev) at(d.x, gy, () => devil(c, d, T, sea));
  for (const s of g.stars) if (s.x < W + 40) at(s.x, s.y, () => star(c, s, T)); for (const i of g.items) at(i.x, i.yy || i.y, () => (i.pw ? bubble(c, i.k, T) : drop(c, T)));
  for (const p of g.parts) { const u = 1 - p.t / p.l; c.fillStyle = p.c; if (p.k === 'ring') { c.globalAlpha = u; c.beginPath(); c.arc(p.x, p.y, 20 + (1 - u) * 105, 0, TAU); c.fill(); } else if (p.k === 'smoke') { c.globalAlpha = u * .55; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); } else if (p.k === 'soft') { c.globalAlpha = u * .32; c.beginPath(); c.arc(p.x, p.y, p.r * (.5 + u * .6), 0, TAU); c.fill(); } else if (p.k === 'bub') { c.globalAlpha = u * .9; c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.stroke(); c.globalAlpha = u * .3; c.fill(); } else if (p.k === 'star') { c.globalAlpha = u; at(p.x, p.y, () => { c.rotate(p.t * 4); starPath(c, p.r, .35, 4); c.fill(); }); } else if (p.k === 'petal') { c.globalAlpha = u; at(p.x, p.y, () => { c.rotate(p.t * 3 + p.r); c.beginPath(); c.ellipse(0, 0, p.r, p.r * .55, 0, 0, TAU); c.fill(); }); } else { c.globalAlpha = u; c.beginPath(); c.arc(p.x, p.y, p.r * (p.k === 'glow' ? 1 : .4 + u * .6), 0, TAU); c.fill(); if (p.k === 'glow') { c.globalAlpha = u * .3; c.beginPath(); c.arc(p.x, p.y, p.r * 2.6, 0, TAU); c.fill(); } } } c.globalAlpha = 1;
  for (const b of g.bombs) at(b.x, b.y, () => bomb(c, b.a));
  if (g.pow.magnet) { c.strokeStyle = 'rgba(255,92,108,.5)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const q = 1 - ((T * .8 + i / 3) % 1); c.globalAlpha = 1 - q; c.beginPath(); c.arc(X, g.y, r + q * 150, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
  if (!(g.safe > 0 && state === 'fly' && Math.sin(T * 32) > .35)) hero(c, FRUIT, X, g.y, r, { T, sp: clamp((speed(g) - 200) / 330, 0, 1), tilt: g.tilt, hurt: g.hurt > 0 || state === 'fall', spin: g.spin, up: g.vy < -40 });
  if (g.pow.shield) { const q = r * 1.55, e = g.pow.shield < 1.5 && Math.sin(T * 18) > 0 ? .3 : 1, s = c.createRadialGradient(X, g.y, q * .5, X, g.y, q); s.addColorStop(0, 'rgba(120,215,255,.05)'); s.addColorStop(1, `rgba(90,200,255,${.45 * e})`); c.fillStyle = s; c.beginPath(); c.arc(X, g.y, q, 0, TAU); c.fill(); c.lineWidth = 3.5; c.strokeStyle = `rgba(255,255,255,${.85 * e})`; c.stroke(); }
  for (const o of g.obs) if (o.warn > 0 && Math.sin(o.warn * 22) > -.35) at(W - 40, o.y, () => { c.beginPath(); c.moveTo(-30, 0); c.lineTo(-12, -9); c.lineTo(-12, 9); c.fillStyle = '#ff1f3d'; c.fill(); c.beginPath(); c.arc(4, 0, 23, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.font = '900 32px "Baloo 2",Nunito,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 4, 2); });
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const t of g.text) { c.globalAlpha = clamp((1.25 - t.t) * 3, 0, 1); const z = 27 * Math.min(1, .5 + t.t * 5); c.font = `900 ${z}px "Baloo 2",Nunito,system-ui,sans-serif`; const hw = c.measureText(t.s).width / 2 + 8, x = clamp(t.x, hw, W - hw); c.lineWidth = 7; c.strokeStyle = '#3a1a00'; c.strokeText(t.s, x, Math.max(24, t.y)); c.fillStyle = t.c || '#ffdf4a'; c.fillText(t.s, x, Math.max(24, t.y)); } c.globalAlpha = 1;
  if (g.flash > 0) { c.fillStyle = `rgba(255,30,50,${g.flash * (calm ? .15 : .34)})`; c.fillRect(-20, -20, W + 40, H + 40); }
}

// ---------- the clock ----------
let was = 0, slow = 0, hud = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - was) / 1000; was = now; if (document.hidden || paused) return; const dt = clamp(raw, 0, .05); T += dt;
  if (state === 'fly' && top2 > 1) { slow = lerp(slow, raw > .024 && raw < .2 ? 1 : 0, .02); if (slow > .6) { top2 = Math.max(1, top2 - .5); slow = 0; size(); } }   // a slow device: fewer dots, same game
  if (G && (state === 'fly' || state === 'fall' || state === 'land')) { let l = dt; while (l > 0 && (state === 'fly' || state === 'fall' || state === 'land')) { const q = Math.min(l, 1 / 60); step(G, q); l -= q; } }
  else { if (!G) G = fresh(); G.dist += dt * 70; if (state === 'menu') G.y = H * .36 + Math.sin(T * 1.3) * 16; G.tilt = Math.sin(T * 1.3 + 1.4) * .07; fx(G, dt, dt * 70, hx(), R(G)); S.breeze(.18); }
  draw(G); if ((hud += dt) > .08) { hud = 0; if (state !== 'menu' && state !== 'over') bars(); }
}

// ---------- buttons and panels ----------
function bars() {
  const g = G; $('#hStar b').textContent = g.score; const p = g.en / g.max * 100, b = $('#hEn i'); b.style.width = p + '%'; b.className = p < 30 ? 'low' : p < 60 ? 'mid' : ''; $('#hEn span').textContent = Math.ceil(g.en);
  $('#hPow').innerHTML = Object.keys(g.pow).map((k) => `<span style="--c:${POWERS[k].c};--p:${clamp(g.pow[k] / POWERS[k].t[ME.pw[k] - 1] * 100, 0, 100)}%"><b>${k === 'double' ? '×2' : POWERS[k].i}</b>${Math.ceil(g.pow[k])}</span>`).join('');
  $('#hClk').hidden = FREE; if (!FREE) { const l = left(); $('#hClk').textContent = '⏱ ' + mmss(l); $('#hClk').classList.toggle('low', l < 60); } $('#bBomb').style.setProperty('--p', (1 - g.reload / 1.5) * 100 + '%'); $('#bBomb').classList.toggle('busy', g.reload > 0);
}
let sayT = 0; function arrive(p) { const e = $('#place'); e.textContent = p.n; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 3200); S.play('place'); }
function panel(id) { document.querySelectorAll('.panel').forEach((x) => { x.hidden = x.id !== id; }); document.body.dataset.s = id || 'fly'; const f = id && $('#' + id); if (f) f.scrollTop = 0; }
const locked = () => !FREE && !!cls.cid && readToday() < NEED && !(ME.d === today() && ME.s > 0);
function menu() {
  state = 'menu'; paused = false; G = fresh(); const l = left(), done = !l, need = Math.ceil((NEED - readToday()) / 60);
  $('#mInfo').innerHTML = !cls.cid && !TEACHER ? 'Fruity Flight is a reward for pupils in a class. Join your class in the app first.' : locked() ? `🔒 <b>${need} min to read</b><br>Read for 1 hour today, then come back and fly!` : done ? "🌙 <b>Done today</b><br>That's your 15 minutes of Fruity Flight today – come back tomorrow" : FREE ? `${TEACHER ? '👩‍🏫 Teacher' : '🎓 Ex-Students'}: no time limit` : `⏱️ <b>${mmss(l)}</b> left today`;
  $('#bFly').hidden = done || locked() || (!cls.cid && !TEACHER); $('#mStars').textContent = ME.stars; $('#mBest').textContent = ME.best || '–'; panel('menu');
}
function fly() { if (locked() || !left() || (!cls.cid && !TEACHER)) return menu(); S.start(); G = fresh(); state = 'fly'; paused = false; hold = false; panel(''); bars(); arrive(G.a); $('#tip').classList.add('on'); setTimeout(() => $('#tip').classList.remove('on'), 4200); }
function over(g) {
  if (state === 'over') return; state = 'over'; hold = false; bank(g); const hi = g.score > g.best0 && g.score > 0, done = !left();
  $('#oWhy').textContent = g.why || 'Lovely landing!'; $('#oWhy').classList.toggle('long', !!g.time); $('#oScore').textContent = g.score; $('#oHi').hidden = !hi; $('#oBest').textContent = ME.best; $('#oMore').textContent = `${g.blown} little devil${g.blown === 1 ? '' : 's'} blown up · ⭐ ${ME.stars} to spend`;
  $('#oTop').innerHTML = ME.top.map((x, i) => `<li class="${x.at === g.at ? 'me' : ''}"><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>⭐ ${x.s}</b><small>${x.at === g.at ? 'this flight' : new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('') || '<li><small>Catch some stars to get on the list!</small></li>'; $('#bAgain').hidden = done; if (done && !g.time) $('#oWhy').textContent += ' 🌙 Done today'; panel('over'); if (hi) S.play('win');
}
function pause(on) { if (state !== 'fly' && on) return; paused = on; hold = false; panel(on ? 'pause' : ''); if (!on) was = performance.now(); else bank(G); }
function shop() {
  const card = (o) => `<div class="it ${o.on ? 'on' : ''}"><i style="${o.st || ''}">${o.i}</i><div><b>${o.n}</b><small>${o.d}</small>${o.lv == null ? '' : `<em aria-label="Level ${o.lv} of 3">${[1, 2, 3].map((x) => `<u class="${x <= o.lv ? 'f' : ''}"></u>`).join('')}</em>`}</div>${o.done ? `<span class="own">${o.done}</span>` : `<button data-buy="${o.id}" ${o.p > ME.stars ? 'disabled' : ''}>${o.act || ''}${o.p != null ? `⭐ ${o.p}` : ''}</button>`}</div>`;
  $('#sStars').textContent = ME.stars;
  $('#sList').innerHTML = `<h3>🚀 Power-ups</h3><p>Once bought, they float into your flights as bubbles. Upgrade them to last longer.</p><div class="its">${Object.entries(POWERS).map(([k, P]) => { const l = ME.pw[k] || 0; return card({ id: 'pw:' + k, i: k === 'double' ? '<b>×2</b>' : P.i, n: P.n, d: P.d + (P.t && l ? ` · ${P.t[l - 1]} s${l < 3 ? ` → ${P.t[l]} s` : ''}` : P.t ? ` · ${P.t[0]} s` : l ? ` · now +${l * 25}` : ''), lv: l, p: P.p[l], act: l ? 'Upgrade ' : '', done: l >= 3 ? '✓ Top level' : '' }); }).join('')}</div>
    <h3>🗺️ Places</h3><p>New places join your flights, one after another.</p><div class="its">${PLACES.map((p) => card({ id: 'pl:' + p.id, i: '', st: `background:linear-gradient(${p.sky[0]},${p.sky[2]} 60%,${p.hill[2]} 61%,${p.g})`, n: p.n, d: p.p ? (NIGHTY(p) ? 'Fireflies come out here' : 'A daytime place') : 'Every flight starts here', p: p.p, done: !p.p || ME.pl.includes(p.id) ? '✓ Yours' : '' })).join('')}</div>
    <h3>🌈 Trails</h3><p>What streams out behind your fruit.</p><div class="its">${Object.entries(TRAILS).map(([k, t]) => { const h = !t.p || ME.tr.includes(k); return card({ id: 'tr:' + k, i: t.i, n: t.n, d: h ? 'Yours' : 'New trail', on: ME.trail === k, p: h ? null : t.p, act: h ? 'Use' : '', done: ME.trail === k ? '✓ On' : '' }); }).join('')}</div>`; panel('shop');
}
function buy(id) {
  const [t, k] = id.split(':'); let p = 0; if (t === 'pw') { const l = ME.pw[k] || 0; p = POWERS[k].p[l]; if (l >= 3 || p > ME.stars) return; ME.pw[k] = l + 1; } else if (t === 'pl') { p = PLACES.find((x) => x.id === k).p; if (ME.pl.includes(k) || p > ME.stars) return; ME.pl.push(k); } else { if (TRAILS[k].p && !ME.tr.includes(k)) { p = TRAILS[k].p; if (p > ME.stars) return; ME.tr.push(k); } ME.trail = k; }
  ME.stars -= p; save(); S.play(p ? 'buy' : 'tap'); const y = $('#shop').scrollTop; shop(); $('#shop').scrollTop = y;
}
let from = 'menu'; function sounds() {
  from = paused ? 'pause' : state === 'over' ? 'over' : 'menu'; $('#xFx').checked = SET.fx; $('#xVol').value = SET.vol * 100; panel('sound'); now(S.title());
  S.songs.then((l) => { const s = $('#xSong'); s.innerHTML = l.length ? `<option value="all">🔀 Shuffle all</option>${l.map((x) => `<option value="one:${esc(x.f)}">🔁 ${esc(x.t || x.f)}</option>`).join('')}<option value="off">🔇 Off</option>` : '<option value="off">Nasheeds are coming soon</option>'; s.disabled = !l.length; s.value = !l.length ? 'off' : SET.mode === 'one' && l.some((x) => x.f === SET.song) ? 'one:' + SET.song : SET.mode === 'off' ? 'off' : 'all'; });
}
function now(t) { $('#xNow').textContent = t ? '🎧 Now playing: ' + t : ''; $('#pNow').textContent = $('#xNow').textContent; $('#mNow').textContent = $('#xNow').textContent; } S.onNow(now);
$('#xFx').onchange = (e) => { SET.fx = e.target.checked; save(); S.apply(); S.play('star'); }; $('#xVol').oninput = (e) => { SET.vol = e.target.value / 100; save(); S.apply(); };
$('#xSong').onchange = (e) => { const v = e.target.value; if (v.startsWith('one:')) { SET.mode = 'one'; SET.song = v.slice(4); } else SET.mode = v; save(); S.apply(); ear(); };
// nasheeds on or off during a flight
const ear = () => { const b = $('#bEar'), on = SET.mode !== 'off'; b.textContent = on ? '🎧' : '🔇'; b.setAttribute('aria-label', on ? 'Turn the nasheeds off' : 'Turn the nasheeds on'); }; ear();
$('#bEar').addEventListener('click', () => { if (SET.mode === 'off') SET.mode = SET.was || 'all'; else { SET.was = SET.mode; SET.mode = 'off'; } save(); S.start(); S.apply(); ear(); });
const leave = () => { bank(state === 'menu' ? null : G); save(); location.href = '../index.html'; };
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; S.start(); if (b.dataset.buy) return buy(b.dataset.buy); const a = b.dataset.a; if (!a) return; if (a !== 'fly') S.play('tap');
  ({ fly, menu, shop, sounds, app: leave, pause: () => pause(true), go: () => pause(false), back: () => (from === 'pause' ? panel('pause') : from === 'over' ? panel('over') : menu()), land() { if (state === 'fly') { state = 'land'; paused = false; hold = false; G.wait = 0; panel(''); } } })[a]();
});
// one tap: hold anywhere to rise
const fps = new Set(); cv.addEventListener('pointerdown', (e) => { e.preventDefault(); S.start(); fps.add(e.pointerId); if (state === 'fly') hold = true; }); const up = (e) => { fps.delete(e.pointerId); if (!fps.size) hold = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('touchmove', (e) => { if (!e.target.closest('.panel')) e.preventDefault(); }, { passive: false });
$('#bBomb').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); S.start(); drop1(); });
addEventListener('keydown', (e) => { if (e.target.matches('input,select')) return; const k = e.code; if (k === 'Space' || k === 'ArrowUp') { if (state === 'fly' && !paused) { e.preventDefault(); hold = true; } } else if (k === 'KeyB') drop1(); else if (k === 'Escape' && state === 'fly') pause(!paused); }); addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') hold = false; });
// off the screen: save, and wait with a "carry on" button
const away = () => { if (state === 'fly' && !paused) pause(true); else bank(state === 'menu' ? null : G); }; document.addEventListener('visibilitychange', () => { if (document.hidden) away(); else was = performance.now(); }); addEventListener('pagehide', away); addEventListener('blur', () => { hold = false; });
loadFruit(FRUIT).then((k) => { const m = $('#mFruit'); m.src = `fruit/${k}.webp`; m.alt = FRUITS[k][0]; $('#mName').textContent = cls.cid && !TEACHER ? cls.name || '' : ''; menu(); requestAnimationFrame((t) => { was = t; frame(t); }); });
/* end */
