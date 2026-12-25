/* 8-Ball Pool: against the computer (three levels) or two players on one device. Opens after 30 minutes of reading today (the shared rules are in games/kit.js).
   table.js: the balls, the rules and the computer player. This file: the picture, aiming and turns. Best scores stay on the device (la.pool). */
import { kit } from '../games/kit.js?v=162';
import { FRUITS, TAU, clamp, rgba, mix, kufi, fruitPic } from '../flight/world.js';
import * as P from './table.js';
const { W, L, R, HEAD } = P, INK = '#2b1a3a', FRAME = 9.5;
const COL = ['#ffffff', '#f7c21a', '#1e5fd6', '#e02a2a', '#6a2fb0', '#ff7a1a', '#12924a', '#8c1f2b', '#1b1b22']; const col = (n) => COL[n > 8 ? n - 8 : n];
const CLOTH = [{ id: 'green', n: 'Emerald', p: 0, c: '#12875a' }, { id: 'blue', n: 'Ocean', p: 60, c: '#1a72b8' }, { id: 'plum', n: 'Plum', p: 60, c: '#7a3b9c' }, { id: 'red', n: 'Ruby', p: 120, c: '#a82a3c' }, { id: 'sand', n: 'Desert sand', p: 200, c: '#b8884a' }, { id: 'night', n: 'Midnight', p: 300, c: '#26305e' }];
const CUE = [{ id: 'wood', n: 'Wooden cue', p: 0, a: '#e8bf7e', b: '#7a4422' }, { id: 'sky', n: 'Sky cue', p: 50, a: '#d8f0ff', b: '#2b8bf0' }, { id: 'rose', n: 'Rose cue', p: 50, a: '#ffe3ec', b: '#d8335e' }, { id: 'jade', n: 'Jade cue', p: 150, a: '#d4f5e2', b: '#0f8a5c' }, { id: 'gold', n: 'Golden cue', p: 400, a: '#fff3b0', b: '#d99a16' }];
for (const x of CLOTH) x.st = `background:radial-gradient(circle,${mix(x.c, '#ffffff', .2)},${x.c})`; for (const x of CUE) x.st = `background:linear-gradient(135deg,${x.a} 45%,${x.b} 55%)`;
const PW = { line: { n: 'Longer aim line', i: '📏', p: [40, 100, 200], say: (l) => ['Shows more of where the ball will go', 'Longer', 'Even longer', 'As long as it gets'][l] } };
const LV = { e: 'Easy', m: 'Medium', h: 'Hard' };

// ---------- how the table sits on the screen: standing up on a phone held upright, lying down on a wide screen ----------
let V = { s: 3, x: 0, y: 0, side: false, bar: [0, 0, 0, 0] };
function place(K) {
  const side = K.W > K.H * 1.05, hud = document.querySelector('.hud'), top = hud && hud.offsetHeight > 20 ? (hud.offsetHeight + 18) * K.H / innerHeight : side ? 66 : 128, pw = 54, gap = 10, bot = side ? 10 : 22;
  const w = (side ? L : W) + FRAME * 2, h = (side ? W : L) + FRAME * 2, s = Math.min((K.W - pw - gap * 3) / w, (K.H - top - bot) / h), tw = w * s, th = h * s, x = Math.max(gap, (K.W - tw - pw - gap) / 2), y = top + Math.max(0, (K.H - top - bot - th) / 2);
  V = { s, x: x + FRAME * s, y: y + FRAME * s, side, top, bar: [x + tw + gap, y + th * .06, pw - 8, th * .88] }; bg = null; tex.clear();
}
const toT = (X, Y) => { const u = (X - V.x) / V.s, v = (Y - V.y) / V.s; return V.side ? [v, L - u] : [u, v]; };
const enter = (c) => { c.save(); c.translate(V.x, V.y); c.scale(V.s, V.s); if (V.side) c.transform(0, 1, -1, 0, L, 0); };

// ---------- the balls: small pictures worked out dot by dot, so the numbers and stripes really roll ----------
const DEC = {}, tex = new Map(), Q = 52; let dots = null, dctx = null;
function decal(n) { if (DEC[n]) return DEC[n]; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#14141c'; g.font = `900 ${n > 9 ? 19 : 23}px Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 16, 17.5); if (n === 6 || n === 9) g.fillRect(10, 27, 12, 2.4); const d = g.getImageData(0, 0, 32, 32).data, o = new Uint8Array(1024); for (let i = 0; i < 1024; i++) o[i] = d[i * 4]; return (DEC[n] = o); }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const spinM = (M, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 1e-6) return M; const a = d / R, kx = -dy / d, ky = dx / d, s = Math.sin(a), t = 1 - Math.cos(a), r = [1 - t * ky * ky, t * kx * ky, s * ky, t * kx * ky, 1 - t * kx * kx, -s * kx, -s * ky, s * kx, Math.cos(a)], o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = r[i * 3] * M[j] + r[i * 3 + 1] * M[3 + j] + r[i * 3 + 2] * M[6 + j]; return o; };
const start3 = (n) => { let M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; if (V.side) M = [0, 1, 0, -1, 0, 0, 0, 0, 1]; return spinM(M, ((n * 37) % 11 - 5) * .28, ((n * 53) % 9 - 4) * .3); };
function picture(b) {
  const M = b.M; let e = tex.get(b.n); if (e && e.M === M) return e.c; if (!e) { const c = document.createElement('canvas'); c.width = c.height = Q; e = { c, g: c.getContext('2d') }; tex.set(b.n, e); } e.M = M;
  dots = dots || new ImageData(Q, Q); const D = dots.data, n = b.n, [cr, cg, cb] = hex(col(n)), dec = n ? decal(n) : null, H = Q / 2, lx = V.side ? -.52 : -.42, ly = V.side ? .42 : -.52, lz = .74;
  for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) {
    const k = (j * Q + i) * 4, x = (i + .5 - H) / (H - 1), y = (j + .5 - H) / (H - 1), q = x * x + y * y; if (q > 1) { D[k + 3] = 0; continue; } const z = Math.sqrt(1 - q);
    const bx = M[0] * x + M[3] * y + M[6] * z, by = M[1] * x + M[4] * y + M[7] * z, bz = M[2] * x + M[5] * y + M[8] * z; let r = cr, g = cg, u = cb;
    if (n > 8 && Math.abs(by) > .56) r = g = u = 250; if (n) { if (bx * bx + by * by < .24) { const f = bz > 0 ? 1 : -1, t = dec[((by / .98 + .5) * 32 | 0) * 32 + ((bx * f / .98 + .5) * 32 | 0)]; r = g = u = t; } } else if (bx * bx + by * by < .02 || bx * bx + bz * bz < .02 || by * by + bz * bz < .02) { r = 224; g = 60; u = 60; }
    const d = Math.max(0, x * lx + y * ly + z * lz), hz = 2 * d * z - lz, sp = Math.pow(Math.max(0, hz), 26) * 190 * (d > 0 ? 1 : 0), w = .4 + .68 * d; D[k] = r * w + sp; D[k + 1] = g * w + sp; D[k + 2] = u * w + sp; D[k + 3] = 255 * clamp((1 - Math.sqrt(q)) * (H - 1) + .2, 0, 1);
  }
  e.g.putImageData(dots, 0, 0); return e.c;
}

// ---------- the room and the table (drawn once, then kept) ----------
let bg = null;
function room(K) {
  const o = document.createElement('canvas'); o.width = K.cv.width; o.height = K.cv.height; const c = o.getContext('2d'); c.scale(K.scale, K.scale); const g = c.createRadialGradient(K.W / 2, K.H * .45, 40, K.W / 2, K.H * .5, Math.max(K.W, K.H) * .75); g.addColorStop(0, '#5a3d7e'); g.addColorStop(1, '#22143a'); c.fillStyle = g; c.fillRect(0, 0, K.W, K.H);
  c.strokeStyle = 'rgba(255,214,120,.11)'; c.lineWidth = 1.6; const z = 64; for (let y = 0; y < K.H + z; y += z) for (let x = 0; x < K.W + z; x += z) for (const t of [0, Math.PI / 4]) { c.save(); c.translate(x, y); c.rotate(t); c.strokeRect(-z * .3, -z * .3, z * .6, z * .6); c.restore(); }   // eight-pointed stars
  const cl = (CLOTH.find((x) => x.id === (K.ME.use.cloth || 'green')) || CLOTH[0]).c, F = FRAME; enter(c);
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26 * K.scale; c.shadowOffsetY = 8 * K.scale; c.beginPath(); c.roundRect(-F, -F, W + F * 2, L + F * 2, 7); const wd = c.createLinearGradient(-F, 0, W + F, L); wd.addColorStop(0, '#a8602e'); wd.addColorStop(.5, '#7a3f1a'); wd.addColorStop(1, '#93511f'); c.fillStyle = wd; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = .9; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.roundRect(-F + 1.3, -F + 1.3, W + F * 2 - 2.6, L + F * 2 - 2.6, 6); c.lineWidth = .5; c.strokeStyle = 'rgba(255,214,140,.5)'; c.stroke();
  const f = c.createRadialGradient(W / 2, L / 2, 10, W / 2, L / 2, 130); f.addColorStop(0, mix(cl, '#ffffff', .16)); f.addColorStop(1, mix(cl, '#000000', .18)); c.fillStyle = f; c.fillRect(-4.6, -4.6, W + 9.2, L + 9.2);
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = .45; c.beginPath(); c.moveTo(0, HEAD); c.lineTo(W, HEAD); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; for (const y of [50, HEAD]) { c.beginPath(); c.arc(W / 2, y, .8, 0, TAU); c.fill(); }
  for (const r of P.RAILS) { c.beginPath(); r.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = mix(cl, '#000000', .3); c.fill(); c.beginPath(); c.moveTo(...r[1]); c.lineTo(...r[2]); c.strokeStyle = mix(cl, '#ffffff', .35); c.lineWidth = .7; c.stroke(); }
  for (const [x, y, q] of P.POCK) { const a = q * .84; c.beginPath(); c.arc(x, y, a + 1.1, 0, TAU); c.fillStyle = '#d9a441'; c.fill(); const h = c.createRadialGradient(x, y, 1, x, y, a); h.addColorStop(0, '#000'); h.addColorStop(1, '#1c1420'); c.beginPath(); c.arc(x, y, a, 0, TAU); c.fillStyle = h; c.fill(); }
  c.fillStyle = '#ffe6a8'; for (const i of [1, 2, 3]) for (const [x, y] of [[-7, i * 25], [-7, 100 + i * 25], [W + 7, i * 25], [W + 7, 100 + i * 25], [i * 25, -7], [i * 25, L + 7]]) { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-.85, -.85, 1.7, 1.7); c.restore(); }
  c.restore(); return o;
}

// ---------- a game ----------
function fresh(K, mode) {
  const B = P.rack(); for (const b of B) b.M = start3(b.n);
  return { score: 0, stars: 0, two: mode === 't', lv: mode, B, S: { turn: mode && mode !== 't' && K.vsLast === 0 ? 1 : 0, brk: true, grp: [null, null] }, st: 'aim', a: -Math.PI / 2, pw: 0, hand: true, E: null, tg: 'open', acc: 0, drop: [], ai: null, wait: 0, mine: 0, shotT: 0, note: '' };
}
const bot = (g) => !g.two && g.S.turn === 1, human = (K) => K.state === 'play' && !K.paused && K.G.st === 'aim' && !bot(K.G);
const who = (g, t) => (g.two ? 'Player ' + (t + 1) : t ? 'Computer' : 'You'), GN = { s: 'solids', t: 'stripes' };
function tell(K, t) { K.G.note = t; K.say(t); }
function shoot(K, pw) { const g = K.G; if (pw < .03 || g.st !== 'aim') return; const b = g.B[0]; if (!P.free(g.B, b.x, b.y, 0)) return; g.tg = P.target(g.B, g.S); g.E = P.log(); g.st = 'swing'; g.shotT = 0; g.pw = pw; g.hand = false; g.grab = null; }
function settle(K) {
  const g = K.G, S = g.S, me = S.turn, j = P.judge(S, g.tg, g.E); g.pw = 0;
  if (!g.two && me === 0) { const n = g.E.pots.filter((x) => x && x !== 8 && (j.take || S.grp[0] ? P.kind(x) === (j.take || S.grp[0]) : S.brk)).length; if (!j.foul) { g.mine += n; g.stars += n; } }
  const rate = () => { if (!g.two) g.score = g.mine * 10 + (j.win === 0 ? 100 + P.left(g.B, S.grp[1] || 't') * 10 : 0); }; rate();
  if (j.win != null) { g.won = j.win; if (!g.two && j.win === 0) g.stars += { e: 10, m: 20, h: 35 }[g.lv] || 10; g.st = 'end'; g.wait = 1.5; K.vsLast = j.win; const bad = j.win !== me; g.why = g.two ? `Player ${j.win + 1} wins!` : j.win === 0 ? (bad ? 'You win! The computer lost the black ball' : 'You win! Mā shā’ Allāh!') : bad ? 'The black went in too soon' : 'The computer wins this time'; K.S.play(j.win === 0 || g.two ? 'win' : 'out'); return tell(K, g.why.split('!')[0] + (j.win === 0 || g.two ? '!' : '')); }
  if (j.spot) P.spot(g.B, 8, W / 2, 50); if (j.take) { S.grp[me] = j.take; S.grp[1 - me] = j.take === 's' ? 't' : 's'; } S.brk = false; if (!j.again) S.turn = 1 - me;
  if (!g.B[0].on) { P.spot(g.B, 0, W / 2, HEAD); } g.hand = !!j.foul; g.st = 'aim'; g.ai = null; g.wait = 0; for (const b of g.B) if (!b.M) b.M = start3(b.n);
  const nx = who(g, S.turn), my = nx === 'You' ? 'Your turn' : nx + '’s turn'; tell(K, j.foul ? `Foul! ${my}` : j.take ? `${who(g, me)}: ${GN[j.take]}!` : j.again ? (P.target(g.B, S) === '8' ? 'Now the black!' : 'Go again!') : my); if (j.foul) { K.S.play('miss'); g.foul = j.foul; g.foulT = 3.6; }
  const c = g.B[0], tg = P.target(g.B, S); let best = null, d = 1e9; for (const b of g.B) if (b.on && b.n && P.legal(b.n, tg)) { const q = Math.hypot(b.x - c.x, b.y - c.y); if (q < d) { d = q; best = b; } } if (best) g.a = Math.atan2(best.y - c.y, best.x - c.x); panel(K);
}
function think(K, dt) {   // the computer's turn: look for a shot, turn the cue, pull it back, play
  const g = K.G; if (!g.ai) g.ai = { L: P.shots(g.B, g.S, g.hand, g.lv), i: 0, best: null, t: 0 }; const A = g.ai; A.t += dt;
  if (A.i < A.L.length) { const t0 = performance.now(); while (A.i < A.L.length && performance.now() - t0 < 5) { const o = A.L[A.i++]; o.v = g.S.brk ? 0 : P.worth(g.B, g.S, o); if (!A.best || o.v > A.best.v) A.best = o; } return; }
  const o = A.best, b = g.B[0]; if (A.aim == null) { const V2 = P.LEVEL[g.lv]; A.aim = o.a + V2.err * (Math.random() + Math.random() + Math.random() - 1.5) * 1.6; A.fx = b.x; A.fy = b.y; A.fa = g.a; A.s = 0; if (!P.free(g.B, o.x, o.y, 0)) { o.x = b.x; o.y = b.y; } }
  if (A.t < .7) return; A.s += dt; const u = clamp(A.s / .7, 0, 1), e = u * u * (3 - 2 * u); if (g.hand) { b.x = A.fx + (o.x - A.fx) * e; b.y = A.fy + (o.y - A.fy) * e; } let d = (A.aim - A.fa) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const v = clamp((A.s - .5) / .7, 0, 1); g.a = A.fa + d * v * v * (3 - 2 * v); if (A.s > 1.3) g.pw = o.pw * clamp((A.s - 1.3) / .5, 0, 1); if (A.s > 2) { g.a = A.aim; b.x = o.x; b.y = o.y; g.ai = null; shoot(K, o.pw); }
}
function step(K, dt) {
  const g = K.G; g.drop = g.drop.filter((d) => (d.t += dt) < .28); if (g.foulT > 0) g.foulT -= dt;
  if (g.st === 'end') { if ((g.wait -= dt) <= 0) finish(K); return; }
  if (g.st === 'aim') { if (bot(g)) think(K, dt); else keys(K, dt); return; }
  if (g.st === 'swing') { if ((g.shotT += dt) > .07) { P.strike(g.B, g.a, g.pw); g.st = 'roll'; g.acc = 0; K.S.play('cue'); } return; }
  g.acc += dt; g.shotT += dt; g.E.hits = []; const was = g.B.map((b) => [b.x, b.y, b.on]); while (g.acc >= P.STEP) { g.acc -= P.STEP; P.step(g.B, g.E); }
  g.B.forEach((b, i) => { if (b.on) b.M = spinM(b.M, b.x - was[i][0], b.y - was[i][1]); else if (was[i][2]) g.drop.push({ n: b.n, M: b.M, x: b.x, y: b.y, p: b.pk, t: 0 }); });
  let k = 0; for (const [t, v] of g.E.hits) { if (t === 'pot') K.S.play('pot'); else if (v > 10 && k++ < 3) K.S.play(t === 'rail' ? 'rail' : 'click', clamp(v / 200, .08, 1)); } if (!P.moving(g.B) && !g.drop.length) settle(K);
}
function finish(K) { const g = K.G; document.body.classList.toggle('two', g.two); K.over(g.why); if (g.two) { K.$('#oLab').textContent = 'Well played, both of you'; K.$('#oScore').textContent = `🏆 Player ${g.won + 1}`; } }

// ---------- drawing ----------
function ball(c, b, x, y, z = 1) { const r = R * z; c.drawImage(picture(b), x - r, y - r, r * 2, r * 2); }
function draw(K) {
  const { c, T } = K, g = K.G; if (!bg || bg.k !== K.scale || bg.cl !== K.ME.use.cloth) { const o = room(K); bg = { o, k: K.scale, cl: K.ME.use.cloth }; } c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg.o, 0, 0); c.restore();
  enter(c); const sx = V.side ? 1.1 : .7, sy = V.side ? -.7 : 1.1; c.fillStyle = 'rgba(0,0,0,.28)'; for (const b of g.B) if (b.on) { c.beginPath(); c.arc(b.x + sx, b.y + sy, R, 0, TAU); c.fill(); }
  const aim = K.state === 'play' && g.st === 'aim', b0 = g.B[0], me = aim && !bot(g), tg = aim ? P.target(g.B, g.S) : null;
  if (me && !g.S.brk && tg !== 'open') { c.lineWidth = .55; c.strokeStyle = `rgba(255,236,150,${.45 + .3 * Math.sin(T * 4)})`; for (const b of g.B) if (b.on && b.n && P.legal(b.n, tg)) { c.beginPath(); c.arc(b.x, b.y, R + .9, 0, TAU); c.stroke(); } }   // the balls this player may hit
  for (const b of g.B) if (b.on) ball(c, b, b.x, b.y); for (const d of g.drop) { const u = d.t / .28; c.globalAlpha = 1 - u * u; ball(c, d, d.x + (d.p[0] - d.x) * u, d.y + (d.p[1] - d.y) * u, 1 - u * .45); c.globalAlpha = 1; }
  if (aim && b0.on) {
    if (g.hand && me) { c.lineWidth = .7; c.strokeStyle = P.free(g.B, b0.x, b0.y, 0) ? 'rgba(255,255,255,.9)' : '#ff4d5e'; c.setLineDash([2, 1.6]); c.lineDashOffset = -T * 5; c.beginPath(); c.arc(b0.x, b0.y, R + 2.2, 0, TAU); c.stroke(); c.setLineDash([]); }
    if (me) { const o = P.look(g.B, g.a), ok = !o.hit || g.S.brk || P.legal(o.hit.n, tg), n = K.ME.pw.line || 0, len = [15, 27, 45, 80][n]; c.lineCap = 'round'; c.lineWidth = .7; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(b0.x + Math.cos(g.a) * R, b0.y + Math.sin(g.a) * R); c.lineTo(o.x, o.y); c.stroke(); c.strokeStyle = ok ? '#fff' : '#ff4d5e'; c.beginPath(); c.arc(o.x, o.y, R - .3, 0, TAU); c.stroke(); if (!ok) { c.beginPath(); c.moveTo(o.x - 1.5, o.y - 1.5); c.lineTo(o.x + 1.5, o.y + 1.5); c.moveTo(o.x + 1.5, o.y - 1.5); c.lineTo(o.x - 1.5, o.y + 1.5); c.stroke(); } else if (o.hit) { const l1 = len * Math.max(.25, o.full), l2 = len * .5 * Math.sqrt(Math.max(0, 1 - o.full * o.full)); c.strokeStyle = '#ffe14a'; c.lineWidth = .9; c.beginPath(); c.moveTo(o.hit.x + Math.cos(o.obj) * R, o.hit.y + Math.sin(o.obj) * R); c.lineTo(o.hit.x + Math.cos(o.obj) * (R + l1), o.hit.y + Math.sin(o.obj) * (R + l1)); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .7; if (l2 > 1) { c.beginPath(); c.moveTo(o.x + Math.cos(o.cue) * R, o.y + Math.sin(o.cue) * R); c.lineTo(o.x + Math.cos(o.cue) * (R + l2), o.y + Math.sin(o.cue) * (R + l2)); c.stroke(); } } }
  }
  if ((aim && b0.on && !(bot(g) && g.ai && g.ai.aim == null)) || g.st === 'swing') { const Cq = CUE.find((x) => x.id === (K.ME.use.cue || 'wood')) || CUE[0], pull = R + 1.6 + (g.st === 'swing' ? g.pw * 24 * (1 - g.shotT / .07) : g.pw * 24); c.save(); c.translate(b0.x, b0.y); c.rotate(g.a + Math.PI); c.beginPath(); c.moveTo(pull + 1, 2.2); c.lineTo(pull + 112, 3.4); c.lineTo(pull + 112, 6); c.closePath(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill(); const cue = (x0, x1, f) => { const h = (x) => .75 + x / 112 * .95; c.beginPath(); c.moveTo(pull + x0, -h(x0)); c.lineTo(pull + x1, -h(x1)); c.lineTo(pull + x1, h(x1)); c.lineTo(pull + x0, h(x0)); c.closePath(); c.fillStyle = f; c.fill(); }; cue(-.25, 112.4, INK); const gr = c.createLinearGradient(0, -1.4, 0, 1.4); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, Cq.a); gr.addColorStop(1, mix(Cq.a, '#000000', .3)); cue(0, 1.5, '#4aa3e0'); cue(1.5, 4, '#fff'); cue(4, 70, gr); cue(70, 72, '#ffd23c'); cue(72, 108, Cq.b); cue(108, 112, '#ffd23c'); c.restore(); }
  c.restore(); if (K.state !== 'play') return;
  // the power bar: pull down, let go
  const [x, y, w, h] = V.bar, on = me, q = g.pw; c.globalAlpha = on ? 1 : .4; c.beginPath(); c.roundRect(x, y, w, h, w / 2); c.fillStyle = '#1a1030'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); const G = c.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, '#3ad67e'); G.addColorStop(.5, '#ffd23c'); G.addColorStop(1, '#ff3d3d'); const k0 = y + w / 2, k1 = y + h - w / 2, ky = k0 + (k1 - k0) * q; c.save(); c.beginPath(); c.roundRect(x + 5, y + 5, w - 10, ky - y + w / 2 - 10, (w - 10) / 2); c.clip(); c.fillStyle = G; c.fillRect(x, y, w, h); c.restore();
  c.beginPath(); c.arc(x + w / 2, ky, w / 2 - 4, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; for (const d of [-5, 0, 5]) c.fillRect(x + w / 2 - 8, ky + d - 1, 16, 2.4); if (on && !q) { c.globalAlpha = .55 + .45 * Math.sin(T * 5); c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; for (const d of [0, 14]) { c.beginPath(); c.moveTo(x + w / 2 - 8, ky + 34 + d); c.lineTo(x + w / 2, ky + 42 + d); c.lineTo(x + w / 2 + 8, ky + 34 + d); c.stroke(); } } c.globalAlpha = 1;
  if (g.foulT > 0 && g.foul) { c.globalAlpha = clamp(g.foulT, 0, 1); K.txt(g.foul, V.x + (V.side ? L : W) * V.s / 2, V.y + (V.side ? W : L) * V.s * .72, 19, '#fff', '#a01028'); c.globalAlpha = 1; }
  if (me && g.hand && !g.foulT && !g.S.brk) K.txt('Drag the white ball', V.x + (V.side ? L : W) * V.s / 2, V.y + (V.side ? W : L) * V.s - 14, 16, '#fff', INK);
}

// ---------- the two players at the top ----------
let sig = '';
function panel(K) {
  const g = K.G, S = g.S, row = (t) => { const k = S.grp[t], n = k ? g.B.filter((b) => b.on && b.n && P.kind(b.n) === k) : []; return `<div class="pl ${S.turn === t && g.st !== 'end' ? 'on' : ''}">${t && !g.two ? '<em>🤖</em>' : g.two ? `<em>${t ? '🧑🏽' : '🧒🏽'}</em>` : `<img alt="" src="${face(K)}">`}<div><b>${g.two || t ? who(g, t) : K.name1 || 'You'}</b><u>${!k ? 'any colour' : n.length ? n.map((b) => `<s class="${k === 't' ? 't' : ''}" style="--c:${col(b.n)}"></s>`).join('') : `<s style="--c:${COL[8]};box-shadow:0 0 0 1.5px #fff"></s>&nbsp;the black!`}</u></div></div>`; };
  const h = row(0) + row(1); if (h !== sig) { sig = h; K.$('#hPow').innerHTML = h; }
}
let faceU = ''; function face(K) { if (faceU) return faceU; const im = fruitPic(K.FRUIT); if (!im) return `../flight/fruit/${K.FRUIT}.webp`; const c = document.createElement('canvas'), F = FRUITS[K.FRUIT]; c.width = c.height = 96; const g = c.getContext('2d'), s = 32 / F[6]; g.save(); g.beginPath(); g.rect(0, 38, 96, 60); g.clip(); g.drawImage(im, 48 - F[4] * s, 60 - F[5] * s, s, s); g.restore(); g.translate(48, 42); kufi(g, 24, false); return (faceU = c.toDataURL()); }

// ---------- aiming ----------
const held = new Set(); function keys(K, dt) { const g = K.G; if (!held.size) return; const t = held.has('Shift') ? .15 : .7; if (held.has('ArrowLeft')) g.a -= t * dt; if (held.has('ArrowRight')) g.a += t * dt; if (held.has('ArrowDown')) g.pw = clamp(g.pw + dt * .7, 0, 1); if (held.has('ArrowUp')) g.pw = clamp(g.pw - dt * .7, 0, 1); }
const K = kit({
  id: 'pool', name: '8-Ball Pool', title: '8-Ball<br>Pool', need: 1800, needText: '30 minutes', modes: [{ id: 'e', n: 'Easy', d: 'vs computer' }, { id: 'm', n: 'Medium', d: 'vs computer' }, { id: 'h', n: 'Hard', d: 'vs computer' }, { id: 't', n: '2 players', d: 'on this device', nb: 1 }],
  help: 'Drag on the table to aim · pull the white knob down and let go to shoot', hud: '', size: (a) => (a >= 1 ? 480 : clamp(400 / a, 480, 900)), sized: place, fresh, step, draw, idle() {}, let(K) { K.G.pw = 0; K.G.grab = null; held.clear(); },
  started(K) { document.body.classList.remove('two'); sig = ''; panel(K); place(K); const g = K.G; tell(K, bot(g) ? 'Computer breaks' : g.two ? 'Player 1 breaks' : 'You break!'); }, bars(K) { panel(K); const h = document.querySelector('.hud').offsetHeight; if (h !== V.h) { place(K); V.h = h; } },
  extra: (K) => (K.G.two ? '' : `${K.G.mine} ball${K.G.mine === 1 ? '' : 's'} × 10${K.G.won === 0 ? ' + 100 for winning + 10 for each ball the computer had left' : ''}`),
  shop: (K) => [{ h: '🎯 Help with aiming', p: 'A longer yellow line shows where the ball will go.', items: K.levels(PW) }, { h: '🪄 Cues', p: 'Choose the one you like best.', items: K.choose('cue', CUE) }, { h: '🎨 Table colours', p: 'Give the table a new cloth.', items: K.choose('cloth', CLOTH) }],
  prices: () => ({ pw: PW, own: Object.fromEntries([...CUE, ...CLOTH].map((x) => [x.id, x.p])) }),
  key(K, e, dn) { const k = e.key === 'Shift' ? 'Shift' : e.code; if (!/^(Arrow|Shift|Space)/.test(k)) return false; if (k === 'Space') { if (dn && !e.repeat && human(K)) shoot(K, K.G.pw || .5); } else if (dn) held.add(k); else held.delete(k); return true; }
});
const pos = (e) => [e.clientX * K.W / innerWidth, e.clientY * K.H / innerHeight];
K.cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); K.S.start(); if (!human(K) || K.G.grab) return; try { K.cv.setPointerCapture(e.pointerId); } catch (x) {} const g = K.G, [X, Y] = pos(e), [bx, by, bw, bh] = V.bar, b = g.B[0], [x, y] = toT(X, Y);
  if (X > bx - 14 && Y > by - 20 && Y < by + bh + 20) g.grab = { id: e.pointerId, k: 'pw', y: Y }; else if (g.hand && Math.hypot(x - b.x, y - b.y) < Math.max(R * 2.4, 26 / V.s)) g.grab = { id: e.pointerId, k: 'ball', dx: b.x - x, dy: b.y - y, ox: b.x, oy: b.y }; else g.grab = { id: e.pointerId, k: 'aim', x, y, a: Math.atan2(y - b.y, x - b.x), n: 0 };
});
K.cv.addEventListener('pointermove', (e) => {
  const g = K.G, G = g && g.grab; if (!G || G.id !== e.pointerId || !human(K)) return; const [X, Y] = pos(e), b = g.B[0], [x, y] = toT(X, Y);
  if (G.k === 'pw') g.pw = clamp((Y - G.y) / (V.bar[3] * .8), 0, 1); else if (G.k === 'ball') { b.x = clamp(x + G.dx, R, W - R); b.y = clamp(y + G.dy, g.S.brk ? HEAD : R, L - R); if (P.free(g.B, b.x, b.y, 0)) { G.ox = b.x; G.oy = b.y; } }
  else { G.n += Math.hypot(x - G.x, y - G.y); G.x = x; G.y = y; const a = Math.atan2(y - b.y, x - b.x); let d = a - G.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; G.a = a; if (Math.hypot(x - b.x, y - b.y) > R * 1.5) g.a += d; }   // the line turns with the finger, so the finger never has to cover the ball
});
const up = (e, off) => { const g = K.G, G = g && g.grab; if (!G || G.id !== e.pointerId) return; g.grab = null; if (!human(K)) return; const b = g.B[0]; if (G.k === 'pw') { if (off || g.pw < .04) g.pw = 0; else shoot(K, g.pw); } else if (G.k === 'ball') { b.x = G.ox; b.y = G.oy; } else if (!off && G.n < 3 && Math.hypot(G.x - b.x, G.y - b.y) > R) g.a = Math.atan2(G.y - b.y, G.x - b.x); };
K.cv.addEventListener('pointerup', (e) => up(e)); K.cv.addEventListener('pointercancel', (e) => up(e, true));
K.name1 = (() => { try { const c = JSON.parse(localStorage.getItem('la.cls')) || {}; return c.cid && !K.TEACHER ? String(c.name || '').trim().split(/\s+/)[0].replace(/[<>&"]/g, '') : ''; } catch (e) { return ''; } })();
window.POOL = { K, V: () => V };
