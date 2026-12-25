/* 8-Ball Pool: the table, how the balls move, the rules and the computer player. No drawing here, so it can be tested on its own.
   The table is 100 across (x) and 200 long (y). The break is played from the far end, y = 150, towards y = 0. */
export const W = 100, L = 200, R = 3.1, HEAD = 150, STEP = 1 / 240, MAX = 430;
export const POCK = [[-2, -2, 6.9], [W + 2, -2, 6.9], [-4, L / 2, 6], [W + 4, L / 2, 6], [-2, L + 2, 6.9], [W + 2, L + 2, 6.9]];   // x, y, how near a ball must be to fall
const C = 8.6, M = 6.8, D = 5;
export const RAILS = [   // the cushions' noses, each with its two slanted ends at the pockets
  [[-D, C - D], [0, C], [0, L / 2 - M], [-D, L / 2 - M + 1.8]], [[-D, L / 2 + M - 1.8], [0, L / 2 + M], [0, L - C], [-D, L - C + D]],
  [[W + D, C - D], [W, C], [W, L / 2 - M], [W + D, L / 2 - M + 1.8]], [[W + D, L / 2 + M - 1.8], [W, L / 2 + M], [W, L - C], [W + D, L - C + D]],
  [[C - D, -D], [C, 0], [W - C, 0], [W - C + D, -D]], [[C - D, L + D], [C, L], [W - C, L], [W - C + D, L + D]]];
const SEG = RAILS.flatMap((r) => [0, 1, 2].map((i) => { const [a, b] = [r[i], r[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1]; return [a[0], a[1], dx, dy, dx * dx + dy * dy]; }));
export const kind = (n) => (n === 8 ? '8' : n < 8 ? 's' : 't');   // s: solids 1–7, t: stripes 9–15

export function rack(rnd = Math.random) {
  const sh = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, s = sh([1, 2, 3, 4, 5, 6, 7]), t = sh([9, 10, 11, 12, 13, 14, 15]), o = new Array(15);
  o[4] = 8; const [a, b] = sh([s.pop(), t.pop()]); o[10] = a; o[14] = b; const rest = sh([...s, ...t]); for (let i = 0; i < 15; i++) if (!o[i]) o[i] = rest.pop();   // the 8 in the middle, one of each kind in the back corners
  const B = [{ n: 0, x: W / 2, y: HEAD, vx: 0, vy: 0, on: true }]; let k = 0; for (let r = 0; r < 5; r++) for (let i = 0; i <= r; i++) B.push({ n: o[k++], x: W / 2 + (i - r / 2) * (R * 2 + .06) + (rnd() - .5) * .03, y: 50 - r * R * 1.742 + (rnd() - .5) * .03, vx: 0, vy: 0, on: true });
  return B.sort((p, q) => p.n - q.n);
}
export const copy = (B) => B.map((b) => ({ n: b.n, x: b.x, y: b.y, vx: b.vx, vy: b.vy, on: b.on }));
export const moving = (B) => B.some((b) => b.on && (b.vx || b.vy));
export const log = () => ({ first: null, pots: [], hits: [] });
export const strike = (B, a, pw) => { const v = 34 + (MAX - 34) * Math.pow(pw, 1.35); B[0].vx = Math.cos(a) * v; B[0].vy = Math.sin(a) * v; };

// one 240th of a second. E: what happened (first ball touched, balls potted); E.hits is only filled when it is an array (sounds)
export function step(B, E) {
  for (const b of B) { if (!b.on || !(b.vx || b.vy)) continue; const s = Math.hypot(b.vx, b.vy), n = s - (30 + s * .32) * STEP; if (n <= .6) { b.vx = b.vy = 0; continue; } b.vx *= n / s; b.vy *= n / s; b.x += b.vx * STEP; b.y += b.vy * STEP; }
  for (let i = 0; i < 16; i++) {
    const a = B[i]; if (!a.on) continue; const am = a.vx || a.vy;
    for (let j = i + 1; j < 16; j++) {
      const b = B[j]; if (!b.on || !(am || b.vx || b.vy)) continue; const dx = b.x - a.x; if (dx > R * 2 || dx < -R * 2) continue; const dy = b.y - a.y, q = dx * dx + dy * dy; if (q >= R * R * 4 || !q) continue;
      const d = Math.sqrt(q), nx = dx / d, ny = dy / d, o = (R * 2 - d) / 2 + 1e-4; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (i === 0 && E.first == null) E.first = b.n;
      const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v > 0) { const p = v * .975; a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; if (E.hits) E.hits.push(['ball', v]); }
    }
  }
  for (const b of B) {
    if (!b.on || !(b.vx || b.vy)) continue; if (b.x > R + .5 && b.x < W - R - .5 && b.y > R + .5 && b.y < L - R - .5) continue;
    for (const p of POCK) { const dx = b.x - p[0], dy = b.y - p[1]; if (dx * dx + dy * dy < p[2] * p[2]) { b.on = false; b.pk = p; b.vx = b.vy = 0; E.pots.push(b.n); if (E.hits) E.hits.push(['pot', 1]); break; } }
    if (!b.on) continue;
    for (const s of SEG) { let u = ((b.x - s[0]) * s[2] + (b.y - s[1]) * s[3]) / s[4]; u = u < 0 ? 0 : u > 1 ? 1 : u; const dx = b.x - s[0] - s[2] * u, dy = b.y - s[1] - s[3] * u, q = dx * dx + dy * dy; if (q >= R * R || !q) continue; const d = Math.sqrt(q), nx = dx / d, ny = dy / d; b.x += nx * (R - d); b.y += ny * (R - d); const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx = (b.vx - v * nx) * .985 - v * nx * .8; b.vy = (b.vy - v * ny) * .985 - v * ny * .8; if (E.hits) E.hits.push(['rail', -v]); } }
    if (b.x < -12 || b.x > W + 12 || b.y < -12 || b.y > L + 12 || b.x !== b.x) { b.on = false; b.pk = POCK[0]; b.vx = b.vy = 0; E.pots.push(b.n); }
  }
}
export function run(B, a, pw) { const Q = copy(B), E = { first: null, pots: [] }; strike(Q, a, pw); for (let i = 0; i < 240 * 14 && moving(Q); i++) step(Q, E); return { B: Q, E }; }

// ---------- the rules ----------
// S: { turn: 0 or 1, brk: is this the break, grp: [kind or null, kind or null] }
export const left = (B, k) => B.filter((b) => b.on && b.n && kind(b.n) === k).length;
export function target(B, S) { const k = S.grp[S.turn]; return !k ? 'open' : left(B, k) ? k : '8'; }   // what the player must hit first
export const legal = (n, tg) => (tg === 'open' ? n !== 8 : kind(n) === tg);
// what a finished shot means. tg: target() from before the shot
export function judge(S, tg, E) {
  const o = { foul: '', again: false, win: null, take: null, spot: false }, me = S.turn, cue = E.pots.includes(0), eight = E.pots.includes(8), balls = E.pots.filter((n) => n && n !== 8);
  if (cue) o.foul = 'The white ball went in'; else if (E.first == null) o.foul = 'No ball was hit'; else if (!S.brk && !legal(E.first, tg)) o.foul = tg === '8' ? 'The black ball must be hit first' : E.first === 8 ? 'The black ball was hit first' : `${tg === 's' ? 'A solid' : 'A striped'} ball must be hit first`;
  if (eight) { if (S.brk) o.spot = true; else { o.win = tg === '8' && !o.foul ? me : 1 - me; return o; } }   // potted on the break: it is put back
  if (S.brk) { o.again = !o.foul && (balls.length > 0 || eight); return o; }
  if (o.foul) return o; if (tg === 'open') { if (balls.length) { o.take = kind(balls[0]); o.again = true; } } else o.again = balls.some((n) => kind(n) === tg); return o;
}
export const free = (B, x, y, own = 0) => x >= R && x <= W - R && y >= R && y <= L - R && !B.some((b) => b.on && b.n !== own && Math.hypot(b.x - x, b.y - y) < R * 2 + .05);
export function spot(B, n, x, y) { const b = B[n]; for (let d = 0; d < 150; d += .8) for (const s of [-1, 1]) if (free(B, x, y + d * s, n)) { Object.assign(b, { x, y: y + d * s, vx: 0, vy: 0, on: true, pk: null }); return; } }

// ---------- the line shown when aiming: where the white ball will touch first ----------
export function look(B, a) {
  const c = B[0], dx = Math.cos(a), dy = Math.sin(a); let t = 1e9, hit = null;
  for (const b of B) { if (!b.on || !b.n) continue; const ex = b.x - c.x, ey = b.y - c.y, p = ex * dx + ey * dy; if (p <= 0) continue; const q = ex * ex + ey * ey - p * p; if (q >= R * R * 4) continue; const k = p - Math.sqrt(R * R * 4 - q); if (k < t) { t = k; hit = b; } }
  if (!hit) { const f = (o, d, m) => (d > 1e-9 ? (m - R - o) / d : d < -1e-9 ? (R - o) / d : 1e9); t = Math.min(f(c.x, dx, W), f(c.y, dy, L)); }
  t = Math.max(0, t); const o = { x: c.x + dx * t, y: c.y + dy * t, hit }; if (hit) { const n = Math.atan2(hit.y - o.y, hit.x - o.x); o.obj = n; const s = Math.sin(a - n); o.cue = n + (s >= 0 ? Math.PI / 2 : -Math.PI / 2); o.full = Math.cos(a - n); } return o;
}

// ---------- the computer: lists shots worth trying, tries each on a copy of the table, and keeps the best ----------
const AIM = [[5, 5], [W - 5, 5], [0, L / 2], [W, L / 2], [5, L - 5], [W - 5, L - 5]].map(([x, y], i) => (i === 2 ? [-1, y] : i === 3 ? [W + 1, y] : [x < 50 ? 1 : W - 1, y < 100 ? 1 : L - 1]));
export const LEVEL = { e: { err: .034, tries: 14, soft: .5 }, m: { err: .011, tries: 40, soft: .15 }, h: { err: .0022, tries: 110, soft: 0 } };
const clear = (B, x0, y0, x1, y1, not) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; return !B.some((b) => { if (!b.on || not.includes(b.n)) return false; const u = Math.max(0, Math.min(l, ((b.x - x0) * dx + (b.y - y0) * dy) / l)); return Math.hypot(b.x - x0 - dx / l * u, b.y - y0 - dy / l * u) < R * 2 - .05; }); };
export function shots(B, S, hand, lv, rnd = Math.random) {
  const tg = target(B, S), O = [], c = B[0], V = LEVEL[lv];
  if (S.brk) return [{ x: W / 2 + (rnd() - .5) * 30, y: HEAD + 2, a: null, pw: .97, brk: 1, w: 1 }].map((o) => ({ ...o, a: Math.atan2(50 - o.y, W / 2 - o.x) }));
  const T = B.filter((b) => b.on && b.n && legal(b.n, tg));
  for (const b of T) for (const [i, p] of AIM.entries()) {
    const dx = p[0] - b.x, dy = p[1] - b.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d; if ((i === 2 || i === 3) && Math.abs(ux) < .5) continue; const gx = b.x - ux * R * 2, gy = b.y - uy * R * 2; if (gx < R || gx > W - R || gy < R || gy > L - R || !clear(B, b.x, b.y, p[0], p[1], [0, b.n])) continue;
    const from = hand ? [18, 34, 55].flatMap((k) => [0, .35, -.35].map((q) => { const a = Math.atan2(uy, ux) + q; return [gx - Math.cos(a) * k, gy - Math.sin(a) * k]; })).filter(([x, y]) => free(B, x, y)) : [[c.x, c.y]];
    for (const [x, y] of from) { const a = Math.atan2(gy - y, gx - x), cut = Math.cos(a) * ux + Math.sin(a) * uy, e = Math.hypot(gx - x, gy - y); if (cut < .22 || !clear(B, x, y, gx, gy, [0, b.n])) continue; const need = Math.min(.95, .1 + Math.sqrt((d / cut + e) / 200) * .34 / Math.sqrt(cut)); for (const k of [1, 1.35, 1.8]) O.push({ x, y, a, pw: Math.min(.98, need * k), w: cut * 2 - (d + e) / 260 - (k - 1) * .2 }); }
  }
  O.sort((p, q) => q.w - p.w); const out = O.slice(0, V.tries);
  for (const b of T) { const x = hand && !free(B, c.x, c.y) ? null : c.x; if (x == null) break; const a = Math.atan2(b.y - c.y, b.x - c.x); if (clear(B, c.x, c.y, b.x, b.y, [0, b.n])) for (const pw of [.22, .5]) out.push({ x: c.x, y: c.y, a: a + (rnd() - .5) * .04, pw, w: -1 }); }   // just hitting the right ball
  if (!hand && (out.length < 4 || lv === 'h')) for (let i = 0; i < (lv === 'e' ? 12 : 40); i++) out.push({ x: c.x, y: c.y, a: rnd() * Math.PI * 2, pw: .3 + rnd() * .5, w: -2 });   // off the cushions
  if (!out.length) { for (let i = 0; i < 300; i++) { const x = R + rnd() * (W - R * 2), y = R + rnd() * (L - R * 2); if (free(B, x, y)) { const b = T[0] || c; out.push({ x, y, a: Math.atan2(b.y - y, b.x - x), pw: .5, w: -2 }); if (out.length > 9) break; } } if (!out.length) out.push({ x: c.x, y: c.y, a: 0, pw: .4, w: -3 }); }
  return out;
}
export function worth(B, S, o) {   // how good a shot turns out to be for the one who plays it
  const Q = copy(B); Q[0].x = o.x; Q[0].y = o.y; Q[0].on = true; const tg = target(Q, S), r = run(Q, o.a, o.pw), j = judge(S, tg, r.E); if (j.win != null) return j.win === S.turn ? 1000 : -1000; let v = o.w * 3; if (j.foul) v -= 120;
  const k = S.grp[S.turn] || j.take; if (j.again) { v += 60; const T = { ...S, grp: j.take ? (S.turn ? [j.take === 's' ? 't' : 's', j.take] : [j.take, j.take === 's' ? 't' : 's']) : S.grp }, t2 = target(r.B, T), c = r.B[0]; let e = 0; for (const b of r.B) if (b.on && b.n && legal(b.n, t2) && clear(r.B, c.x, c.y, b.x, b.y, [0, b.n])) e++; v += Math.min(4, e) * 4; }
  for (const n of r.E.pots) if (n && n !== 8 && k) v += kind(n) === k ? 9 : -14; return v;
}
