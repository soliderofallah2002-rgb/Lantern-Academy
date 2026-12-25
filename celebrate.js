// Fireworks celebration — its own full screen (the mushaf is hidden while it plays).
// Celebrate.show(level, info): level 'plan' | 'surah' | 'juz'; info { title, ar, sub, line }
(function () {
  const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];
  const PAL = {
    gold: ['#ffd76a', '#ffcf40', '#fff2b0', '#f6b93b'], white: ['#ffffff', '#fff7e0', '#e8f0ff'],
    red: ['#ff4d4d', '#ff7a5c', '#ffd0c0'], green: ['#4cff8a', '#2ee59d', '#c8ffd9'], blue: ['#5cb8ff', '#8fd3ff', '#d6efff'],
    purple: ['#c77dff', '#e0aaff', '#ff9ff3'], pink: ['#ff7eb6', '#ffb3d1', '#fff'], teal: ['#3ff0e0', '#a0fff4', '#fff'],
  };
  const COLS = ['gold', 'red', 'green', 'blue', 'purple', 'pink', 'teal', 'white'];
  const BK = new Map(); let Q = 1, qn = 0, qt = 0; let wfr = 0, root, cv, cx, bg, bgx, bl, blx, wt, wtx, sk, skx, GY = 0, smoke = [], W = 0, H = 0, dpr = 1, P = [], rockets = [], emit = [], raf = 0, t0 = 0, events = [], ei = 0, flash = 0, running = false, idle = 0, card;
  let AC = null, master = null, noiseBuf = null;

  // ---------- sound ----------
  function audio() {
    if (AC) return AC;
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = 0.55;
      const comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { AC = null; }
    return AC;
  }
  function noise(dur, f0, f1, vol, type = 'bandpass', q = 1, delay = 0) {
    if (!AC) return; const t = AC.currentTime + delay;
    const s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = AC.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function thump(vol, delay = 0) {
    if (!AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.8);
  }
  const sLaunch = () => noise(R(0.8, 1.2), R(900, 1400), R(2500, 4000), 0.06, 'bandpass', 6);
  const sBoom = (big) => { const d = R(0.04, 0.12); noise(big ? 1.6 : 1.1, 1800, 60, big ? 0.9 : 0.55, 'lowpass', 0.7, d); thump(big ? 0.9 : 0.5, d); };
  const sCrackle = (n = 14) => { for (let i = 0; i < n; i++) noise(0.03, 4000, 3000, R(0.08, 0.2), 'highpass', 1, 0.5 + Math.random() * 1.1); };
  const sWhistle = () => { if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(700, t + 1.1); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.2); };
  const sHiss = (dur) => noise(dur, 5000, 3000, 0.05, 'highpass', 0.5);
  function sDrumroll(dur) { for (let t = 0; t < dur; t += 0.05) noise(0.06, 260, 160, 0.05 + 0.3 * (t / dur) ** 2, 'lowpass', 1, t); }
  function sChime() { if (!AC) return; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { const t = AC.currentTime + i * 0.12, o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.7); }); }

  // ---------- particles ----------
  const HUES = { gold: 45, red: 0, green: 135, blue: 210, purple: 280, pink: 330, teal: 175, white: 50, orange: 25, lime: 90 };
  PAL.orange = ['#ff9a3c', '#ffb86b', '#ffe1b8']; PAL.lime = ['#b6ff3c', '#e0ff9a', '#fff'];
  COLS.push('orange', 'lime');
  const hsl = (h, l = 62) => `hsl(${((h % 360) + 360) % 360},100%,${l}%)`;
  const glows = [];
  let tintR = 255, tintG = 236, tintB = 190;
  function spark(x, y, vx, vy, col, o = {}) {
    if (P.length > 5200 * Q && !o.keep) return;          // (the logo's sparks are always drawn in full)
    P.push({ x, y, vx, vy, c: col, c2: o.c2, cc: o.cc || 0.45, hue: o.hue, life: o.life || R(1.1, 1.8), age: 0, g: o.g == null ? 60 : o.g, drag: o.drag || 0.985, size: o.size || R(1.6, 2.6), trail: o.trail || 0, tw: o.tw || 0, split: o.split || 0, splitCol: o.splitCol, tx: o.tx, ty: o.ty, hold: o.hold || 0, px: x, py: y, strobe: o.strobe || 0, spin: o.spin || 0 });
  }
  const sc = () => Math.min(W * 0.95, H * 1.25) / 600;           // burst size follows the screen
  const hex = (c) => { const m = /^#(..)(..)(..)/.exec(c); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 230, 180]; };
  function glow(x, y, col, big) {
    const [r, g, b] = typeof col === 'string' && col[0] === '#' ? hex(col) : [255, 220, 160];
    glows.push({ x, y, r: 150 * sc() * big, c: `${r},${g},${b}`, age: 0, life: 0.9 });
    tintR = r; tintG = g; tintB = b;
  }
  const sphere = (x, y, n, vmax, fn) => { for (let i = 0; i < n; i++) { const a = R(0, TAU), v = R(0.35, 1) ** 0.5 * vmax; fn(Math.cos(a) * v, Math.sin(a) * v, i, a); } };
  function burst(x, y, type, col, big = 1) {
    const C = PAL[col] || PAL.gold, s = sc() * big, n = Math.round(240 * Math.min(1.6, big) * Q), V = 300 * s;
    for (let i = 0; i < 7 && smoke.length < 70; i++) smoke.push({ x: x + R(-60, 60) * s, y: y + R(-50, 60) * s, r: R(40, 80) * s, vr: R(14, 26) * s, vy: R(-4, 6), age: 0, life: R(5, 8), c: hex(C[0]) });
    if (['peony', 'chrys', 'change', 'glitter', 'willow'].includes(type)) { const PC = PAL[pick(COLS.filter((c) => c !== col))]; sphere(x, y, Math.round(n * 0.22), V * 0.32, (vx, vy) => spark(x, y, vx, vy, pick(PC), { life: R(0.9, 1.3), size: 2.4 })); }
    flash = Math.max(flash, 0.3 * big); glow(x, y, C[0], big);
    switch (type) {
      case 'peony': sphere(x, y, n, V, (vx, vy) => spark(x, y, vx, vy, pick(C), { life: R(1.3, 2.1) })); break;
      case 'chrys': sphere(x, y, n, V, (vx, vy) => spark(x, y, vx, vy, pick(C), { trail: 1, life: R(1.4, 2.2) })); break;
      case 'change': { const C2 = PAL[pick(COLS.filter((c) => c !== col))]; sphere(x, y, n, V, (vx, vy) => spark(x, y, vx, vy, pick(C), { c2: pick(C2), cc: R(0.35, 0.5), trail: 1, life: R(1.6, 2.3) })); break; }
      case 'rainbow': { const h0 = R(0, 360); sphere(x, y, n * 1.2, V * 1.05, (vx, vy, i, a) => spark(x, y, vx, vy, null, { hue: h0 + a / TAU * 360, trail: 1, life: R(1.5, 2.3) })); break; }
      case 'dahlia': { const k = 8, cs = Array.from({ length: k }, () => pick(PAL[pick(COLS)])); for (let i = 0; i < k; i++) for (let j = 0; j < 22; j++) { const a = i / k * TAU + R(-0.12, 0.12), v = R(0.75, 1) * V; spark(x, y, Math.cos(a) * v, Math.sin(a) * v, cs[i], { trail: 1, size: 2.6, life: R(1.5, 2) }); } break; }
      case 'willow': sphere(x, y, n * 0.8, V * 0.75, (vx, vy) => spark(x, y, vx, vy, pick(PAL.gold), { trail: 1, life: R(3, 4.2), g: 42, drag: 0.972, size: R(1.3, 2.1), tw: Math.random() < 0.15 ? 1 : 0 })); break;
      case 'kamuro': sphere(x, y, n, V * 0.85, (vx, vy) => spark(x, y, vx, vy, pick(['#ffd76a', '#fff2b0', '#ffe9a8']), { trail: 1, life: R(3.6, 4.6), g: 38, drag: 0.968, size: 2, tw: 1 })); break;
      case 'ring': { const tilt = R(0.3, 1), rot = R(0, TAU), m = n * 0.8; for (let i = 0; i < m; i++) { const a = i / m * TAU, ux = Math.cos(a) * V, uy = Math.sin(a) * V * tilt; spark(x, y, ux * Math.cos(rot) - uy * Math.sin(rot), ux * Math.sin(rot) + uy * Math.cos(rot), pick(C), { life: R(1.4, 1.8), size: 2.4 }); } break; }
      case 'saturn': { burst(x, y, 'ring', pick(COLS), big * 1.25); sphere(x, y, n * 0.5, V * 0.45, (vx, vy) => spark(x, y, vx, vy, pick(C), { life: R(1.2, 1.7), size: 2.6 })); return; }
      case 'heart': for (let i = 0; i < n; i++) { const a = i / n * TAU, hx = 16 * Math.sin(a) ** 3, hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); spark(x, y, hx * 14 * s, hy * 14 * s, pick(col === 'gold' ? PAL.pink : C), { life: 1.9, g: 22, size: 2.4 }); } break;
      case 'star': { const m = n; for (let i = 0; i < m; i++) { const a = i / m * TAU, rr = 0.55 + 0.45 * Math.abs(Math.cos(a * 2.5)) ** 3; spark(x, y, Math.cos(a - Math.PI / 2) * V * rr, Math.sin(a - Math.PI / 2) * V * rr, pick(C), { life: 1.8, g: 22, size: 2.4 }); } break; }
      case 'spiral': { const arms = 5, cs = [pick(COLS), pick(COLS)]; for (let i = 0; i < arms; i++) for (let j = 0; j < 26; j++) { const a = i / arms * TAU + j * 0.11, v = (0.25 + j / 26 * 0.8) * V; spark(x, y, Math.cos(a) * v, Math.sin(a) * v, pick(PAL[cs[i % 2]]), { trail: 1, life: R(1.5, 2), size: 2.3, spin: 1.6 }); } break; }
      case 'palm': for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * 0.36; for (let j = 0; j < 15; j++) { const v = (150 + j * 10) * s; spark(x, y, Math.cos(a) * v + R(-8, 8), Math.sin(a) * v, pick(j > 10 ? C : PAL.gold), { trail: 1, life: R(2, 2.8), g: 70, size: 2.4 }); } } break;
      case 'cross': for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, v = 210 * s; spark(x, y, Math.cos(a) * v, Math.sin(a) * v, pick(C), { split: 1, splitCol: pick(PAL[pick(COLS)]), life: 0.75, size: 2.8 }); } break;
      case 'multi': { sphere(x, y, n * 0.6, V * 0.7, (vx, vy) => spark(x, y, vx, vy, pick(C), { life: R(0.9, 1.2) })); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = 90 * s; events.push({ at: now() + 0.45 + i * 0.06, fn: () => burst(x + Math.cos(a) * d, y + Math.sin(a) * d, pick(['peony', 'ring', 'glitter', 'change']), pick(COLS), big * 0.45) }); } events.sort((p, q) => p.at - q.at); break; }
      case 'strobe': sphere(x, y, n, V * 0.9, (vx, vy) => spark(x, y, vx, vy, pick(PAL.white), { strobe: 1, life: R(1.9, 2.7), g: 32 })); break;
      case 'double': burst(x, y, 'peony', col, big * 0.55); burst(x, y, 'ring', pick(COLS), big * 1.15); return;
      case 'crackle': sphere(x, y, n, V * 0.85, (vx, vy) => spark(x, y, vx, vy, pick(PAL.gold), { tw: 1, life: R(1, 1.6), split: Math.random() < 0.3 ? 1 : 0, splitCol: '#fff' })); sCrackle(22); break;
      case 'glitter': sphere(x, y, n, V * 0.85, (vx, vy) => spark(x, y, vx, vy, pick(C), { tw: 1, trail: 1, life: R(2, 3), g: 40 })); break;
      default: sphere(x, y, n, V, (vx, vy) => spark(x, y, vx, vy, pick(C)));
    }
    sBoom(big > 1.2);
    if (type === 'strobe') sCrackle(10);
  }
  const TYPES = ['peony', 'chrys', 'change', 'rainbow', 'dahlia', 'ring', 'saturn', 'star', 'spiral', 'multi', 'double', 'crackle', 'glitter', 'cross', 'willow', 'kamuro', 'heart', 'strobe'];
  function rocket(x, ty, type, col, big = 1, delay = 0, fromX) {
    events.push({ at: now() + delay, fn: () => {
      if (now() < band.until && Math.abs(ty - band.y) < band.h) ty = Math.max(H * 0.07, band.y - band.h - R(10, 40) * sc());   // keep clear of words being shown
      rockets.push({ x: fromX == null ? x : fromX, y: GY, sx: fromX == null ? x : fromX, tx: x, ty, t: 0, dur: R(1, 1.35), type, col, big, tc: pick((PAL[col] || PAL.gold)) }); sLaunch(); if (Math.random() < 0.25) sWhistle(); } });
    events.sort((a, b) => a.at - b.at);
  }
  // a low colourful burst fired straight from the ground
  function mine(x, col) {
    const C = PAL[col] || PAL.gold; glow(x, GY - 6, C[0], 0.6);
    for (let i = 0; i < 70; i++) { const a = -Math.PI / 2 + R(-0.5, 0.5), v = R(250, 520) * sc(); spark(x, GY - 2, Math.cos(a) * v, Math.sin(a) * v, pick(C), { trail: 1, life: R(1.2, 1.8), g: 220, size: 2.4 }); }
    thump(0.5); noise(0.5, 2000, 200, 0.3, 'lowpass', 0.7);
  }
  // sparks fly into the shape of some text, twinkle, then fall
  const band = { until: 0, y: 0, h: 0 };
  // fx: 'spin' — once formed, the word turns about its centre, slowly then faster, throwing off more and more sparks,
  // then fizzles out; 'roam' — the same while the spinning word travels around the sky
  const groups = [];
  function textBurst(txt, y, col, sizePx, holdS = 3.5, font, fx) {
    for (const p of P) if (p.tx != null && p.age < p.hold) { p.hold = p.age; p.life = p.age + 0.45; }   // the words before make way
    const oc = document.createElement('canvas'), ox = oc.getContext('2d'), fs = sizePx;
    const F = () => (ox.font = font ? `${font === 'surahs' ? '' : 'bold '}${fs}px ${font}` : `bold ${fs}px 'Noto Naskh Arabic','Amiri','Scheherazade New',serif`);
    F(); const tw = Math.ceil(ox.measureText(txt).width) + 20, th = Math.ceil(fs * 1.6);
    oc.width = tw; oc.height = th; F();
    ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.fillStyle = '#fff'; ox.direction = /[؀-ۿ]/.test(txt) ? 'rtl' : 'ltr'; ox.fillText(txt, tw / 2, th / 2);
    const d = ox.getImageData(0, 0, tw, th).data, step = Math.max(2, Math.round(fs / (font ? 45 : 26))), pts = [];
    for (let yy = 0; yy < th; yy += step) for (let xx = 0; xx < tw; xx += step) if (d[(yy * tw + xx) * 4 + 3] > 128) pts.push([xx, yy]);
    const k = Math.min(1, (W * (fx === 'roam' ? 0.5 : fx ? 0.8 : 0.92)) / tw, (fx ? GY * (fx === 'roam' ? 0.55 : 0.8) : H * 0.3) / (fx ? tw : th), fx ? 9 : 1), cxp = W / 2, ox0 = cxp - tw * k / 2, oy0 = y - th * k / 2;
    band.until = now() + holdS + 0.8; band.y = y; band.h = fx === 'roam' ? H : fx ? tw * k * 0.5 + 60 * sc() : th * k * 0.5 + 60 * sc();
    const i0 = P.length;
    const use = pts.length > 2400 ? pts.filter((_, i) => i % Math.ceil(pts.length / 2400) === 0) : pts;
    burst(cxp, y, 'peony', col === 'rainbow' ? 'gold' : col, 0.8);
    const C = PAL[col] || PAL.gold;
    for (const [px, py] of use) { const tx = ox0 + px * k; spark(cxp, y, R(-40, 40), R(-40, 40), col === 'rainbow' ? null : pick(C), { hue: col === 'rainbow' ? (tx / W) * 300 : undefined, tx, ty: oy0 + py * k, hold: fx ? 99 : holdS, life: fx ? 99 : holdS + 1.6, g: 0, size: R(1.8, 2.6) * Math.max(0.8, Math.min(k, 1.3)), keep: 1 }); }
    if (fx) { const ps = P.slice(i0); for (const p of ps) { p.ox = p.tx - cxp; p.oy = p.ty - y; }
      groups.push({ ps, t0: now(), form: 1.3, spin: holdS - 1.3, cx: cxp, cy: y, a: 0, ph: 0, roam: fx === 'roam', done: false }); }
  }
  function fountain(x, dur, col = 'gold') { emit.push({ kind: 'f', x, y: H, until: now() + dur, col, rate: 110 }); sHiss(dur); }
  function rainbowFountains(dur) { const n = 6; for (let i = 0; i < n; i++) emit.push({ kind: 'f', x: X(0.08 + i * 0.168), y: H, until: now() + dur, col: ['red', 'orange', 'gold', 'green', 'blue', 'purple'][i], rate: 100 }); sHiss(dur); }
  function waterfall(dur, rainbow) { emit.push({ kind: 'w', until: now() + dur, rate: 240, rainbow }); sHiss(dur); }
  function comets(n, rtl) { for (let i = 0; i < n; i++) at(now() + i * 0.09, () => { const f = i / (n - 1), x0 = X(rtl ? 0.95 : 0.05), a = -Math.PI / 2 + (rtl ? -1 : 1) * (0.15 + f * 0.9), v = R(520, 640) * sc(); spark(x0, GY, Math.cos(a) * v, Math.sin(a) * v, pick(PAL[COLS[i % COLS.length]]), { trail: 1, life: 1.6, g: 160, size: 3.2 }); if (i % 3 === 0) sLaunch(); }); }

  // ---------- loop ----------
  const now = () => (performance.now() - t0) / 1000;
  let last = 0;
  // the school's logo drawn in sparks, each in its own colour (the dark trunk is lit silver so it shows at night)
  let logoImg = null, logoPts = null;
  const wallLogo = new Image(); wallLogo.src = (window.SCHOOL || {}).logoLight || 'img/school-logo-white.png';   // on the wall of the school building
  function logoLoad() {
    if (!window.Celebrate || !Celebrate.logo || logoImg) return;
    logoImg = new Image(); logoImg.onload = () => {
      const oc = document.createElement('canvas'), w = 170, h = Math.round(170 * logoImg.height / logoImg.width); oc.width = w; oc.height = h;
      const ox = oc.getContext('2d'); ox.drawImage(logoImg, 0, 0, w, h); const d = ox.getImageData(0, 0, w, h).data, pts = [];
      const Q6 = [[230, 70, 80, '#ff5a64'], [215, 110, 175, '#ff8fd0'], [60, 175, 220, '#5cc8ff'], [140, 195, 80, '#8fef6a'], [240, 180, 60, '#ffd04a'], [75, 78, 88, '#dfe6f5']];
      for (let y = 0; y < h; y += 1.5) for (let x = 0; x < w; x += 1.5) { const i = ((y | 0) * w + (x | 0)) * 4; if (d[i + 3] < 110) continue;
        let best = Q6[0], bd = 1e9; for (const q of Q6) { const e = (d[i] - q[0]) ** 2 + (d[i + 1] - q[1]) ** 2 + (d[i + 2] - q[2]) ** 2; if (e < bd) { bd = e; best = q; } }
        pts.push([x / w, y / h, best[3]]); }
      logoPts = { pts, ar: h / w };
    }; logoImg.src = Celebrate.logo;
  }
  function logoBurst(y, holdS = 4) {
    if (!logoPts) return;
    const hgt = Math.min(H * 0.5, W * 0.6 * logoPts.ar), wid = hgt / logoPts.ar, x0 = W / 2 - wid / 2, y0 = y - hgt / 2;
    P = P.filter((p) => p.tx == null); rockets = []; sChime();             // a clear sky, so the whole logo shows
    const cap = Math.round(5200 * Math.max(0.6, Q)), use = logoPts.pts.length > cap ? logoPts.pts.filter((_, i) => i % Math.ceil(logoPts.pts.length / cap) === 0) : logoPts.pts;
    const dot = Math.max(2.2, wid / 150 * 1.6);
    for (const [px, py, c] of use) spark(W / 2 + R(-20, 20), y + R(-20, 20), 0, 0, c, { tx: x0 + px * wid, ty: y0 + py * hgt, hold: holdS, life: holdS + 1.6, g: 0, size: dot * R(0.9, 1.15), keep: 1 });
  }
  // ---------- green fighter jets towing a banner with the student's name ----------
  let jc, jx; const jets = [];
  function banner(txt, bh) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), fs = Math.round(bh * 0.58), F = () => (x.font = `800 ${fs}px system-ui,'Segoe UI',Roboto,sans-serif`);
    F(); const w = Math.ceil(x.measureText(txt).width + bh * 1.1); c.width = w; c.height = Math.ceil(bh); F();
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, bh); x.strokeStyle = '#1f7a3a'; x.lineWidth = Math.max(2, bh * 0.07); x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, w - x.lineWidth, bh - x.lineWidth);
    x.fillStyle = '#1f6b3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = /[؀-ۿ]/.test(txt) ? 'rtl' : 'ltr'; x.fillText(txt, w / 2, bh / 2 + 1);
    return c;
  }
  function jetSound(dur) { noise(dur, 260, 90, 0.32, 'lowpass', 0.8); noise(dur * 0.8, 1400, 500, 0.07, 'bandpass', 2, dur * 0.15); }
  function flyJet(dir, yf, txt, dur = 6.5) {
    const L = Math.max(90, Math.min(W * 0.17, 210)), ban = banner(txt, L * 0.42);
    jets.push({ dir, yf, t0: now(), dur, L, ban }); jetSound(dur * 0.9);
  }
  function drawJet(x, y, L, dir, t) {
    const g = jx; g.save(); g.translate(x, y); g.scale(dir * L / 2, L / 2);
    const fl = 0.75 + 0.25 * Math.sin(t * 60);                                    // afterburner flicker
    let rg = g.createRadialGradient(-1.05, 0, 0, -1.05, 0, 0.45 * fl); rg.addColorStop(0, 'rgba(255,250,210,1)'); rg.addColorStop(0.35, 'rgba(255,170,60,.9)'); rg.addColorStop(1, 'rgba(255,80,20,0)');
    g.fillStyle = rg; g.beginPath(); g.ellipse(-1.2, 0, 0.42 * fl, 0.1, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#145c2c'; g.beginPath(); g.moveTo(-0.55, 0.03); g.lineTo(0.18, 0.04); g.lineTo(-0.5, 0.42); g.lineTo(-0.72, 0.42); g.closePath(); g.fill();   // far wing
    rg = g.createLinearGradient(0, -0.14, 0, 0.12); rg.addColorStop(0, '#3fbf63'); rg.addColorStop(0.55, '#1f8a40'); rg.addColorStop(1, '#0f5a26');
    g.fillStyle = rg; g.beginPath(); g.moveTo(1.08, 0.02); g.quadraticCurveTo(0.75, -0.1, 0.4, -0.12); g.lineTo(-0.85, -0.1); g.lineTo(-1.04, -0.07); g.lineTo(-1.04, 0.07); g.lineTo(-0.7, 0.1); g.lineTo(0.5, 0.1); g.quadraticCurveTo(0.85, 0.08, 1.08, 0.02); g.fill();   // fuselage
    g.fillStyle = '#1f8a40'; g.beginPath(); g.moveTo(-0.6, -0.09); g.lineTo(-0.92, -0.5); g.lineTo(-1.03, -0.5); g.lineTo(-0.98, -0.08); g.closePath(); g.fill();   // tail fin
    g.fillStyle = '#0f5a26'; g.beginPath(); g.moveTo(-0.75, 0.02); g.lineTo(-1.02, 0.2); g.lineTo(-1.08, 0.2); g.lineTo(-1.0, 0.0); g.closePath(); g.fill();       // tailplane
    g.fillStyle = '#2aa04f'; g.beginPath(); g.moveTo(-0.45, 0.06); g.lineTo(0.25, 0.06); g.lineTo(-0.42, 0.5); g.lineTo(-0.62, 0.5); g.closePath(); g.fill();      // near wing
    rg = g.createLinearGradient(0.25, -0.22, 0.6, -0.08); rg.addColorStop(0, '#e8fbff'); rg.addColorStop(1, '#4aa8d8');
    g.fillStyle = rg; g.beginPath(); g.ellipse(0.42, -0.11, 0.2, 0.075, 0, Math.PI, 0); g.fill();                                                                // canopy
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-0.83, -0.3, 0.07, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1f8a40'; g.beginPath(); g.arc(-0.8, -0.32, 0.06, 0, Math.PI * 2); g.fill();   // crescent on the fin
    g.restore();
  }
  function drawJets(dt) {
    if (!jx) return; jx.clearRect(0, 0, W, H); const t = now();
    for (let i = jets.length - 1; i >= 0; i--) {
      const j = jets[i], f = (t - j.t0) / j.dur; if (f > 1) { jets.splice(i, 1); continue; }
      const L = j.L, gap = L * 0.45, bw = j.ban.width, bh = j.ban.height, span = W + bw + gap + L * 2.4;
      const x = j.dir > 0 ? -bw - gap - L * 1.2 + f * span : W + bw + gap + L * 1.2 - f * span, y = GY * j.yf + Math.sin(f * 7) * L * 0.06;
      // banner on a tow line behind the jet, waving
      const bx0 = j.dir > 0 ? x - L * 1.05 - gap - bw : x + L * 1.05 + gap, by = y + L * 0.08;
      jx.strokeStyle = 'rgba(230,230,230,.8)'; jx.lineWidth = 1.2; jx.beginPath(); jx.moveTo(x - j.dir * L * 0.52, y + L * 0.02); jx.lineTo(j.dir > 0 ? bx0 + bw : bx0, by); jx.stroke();
      const cols = Math.max(12, Math.round(bw / 6)), cw = bw / cols;
      for (let c = 0; c < cols; c++) { const from = j.dir > 0 ? cols - 1 - c : c, dy = Math.sin(t * 9 - c * 0.35) * bh * 0.12 * (c / cols + 0.15);
        const sx = from * cw; jx.drawImage(j.ban, sx, 0, cw + 0.6, bh, bx0 + sx, by - bh / 2 + dy, cw + 0.6, bh); }
      drawJet(x, y, L, j.dir, t);
      if (Math.random() < 0.9) for (let k = 0; k < 3; k++) spark(x - j.dir * L * 0.62, y + R(-2, 2), -j.dir * R(10, 50), R(-8, 8), Math.random() < 0.5 ? '#eafff1' : '#7dffb0', { life: R(1.2, 2.2), g: -4, drag: 0.97, size: R(1.6, 2.8) });   // vapour trail
    }
  }
  // a fighter jet drawn in fireworks, towing the student's name in sparks
  const fws = [];
  const KEY = [[30, 90, 55, ['#138a48', '#1aa85a', '#22c06a'], 1], [46, 224, 122, ['#4cff8a', '#2ee59d', '#8fffb8']], [16, 120, 60, ['#2ee59d', '#1fd18a', '#4cff8a']], [143, 211, 255, ['#8fd3ff', '#d6efff', '#ffffff']],
    [255, 255, 255, ['#ffffff', '#fff7e0']], [255, 215, 106, ['#ffd76a', '#fff2b0', '#ffcf40']], [200, 200, 200, ['#e8f0ff', '#ffffff']], [255, 120, 40, ['#ff9a3c', '#ffd27a']]];
  function jetPath(g) {                                 // side view of a modern fighter, nose to the right, in a 420 × 150 box
    const B = '#2ee07a', D = '#10783c', C = '#8fd3ff';
    g.fillStyle = D; g.beginPath(); g.moveTo(250, 86); g.lineTo(150, 86); g.lineTo(96, 128); g.lineTo(130, 128); g.closePath(); g.fill();   // far wing
    g.fillStyle = B; g.beginPath();                                                    // fuselage
    g.moveTo(418, 78); g.lineTo(380, 72); g.quadraticCurveTo(330, 62, 300, 60); g.lineTo(250, 58); g.lineTo(120, 62); g.lineTo(60, 64); g.lineTo(34, 66);
    g.lineTo(30, 90); g.lineTo(70, 92); g.lineTo(150, 94); g.lineTo(240, 96); g.lineTo(300, 92); g.quadraticCurveTo(360, 88, 418, 78); g.fill();
    g.fillStyle = D; g.beginPath(); g.moveTo(250, 94); g.lineTo(290, 94); g.lineTo(286, 106); g.lineTo(244, 106); g.closePath(); g.fill();   // air intake
    g.fillStyle = B; g.beginPath(); g.moveTo(120, 62); g.lineTo(70, 6); g.lineTo(48, 6); g.lineTo(58, 64); g.closePath(); g.fill();          // tail fin
    g.fillStyle = D; g.beginPath(); g.moveTo(90, 84); g.lineTo(36, 108); g.lineTo(22, 108); g.lineTo(44, 84); g.closePath(); g.fill();       // tailplane
    g.fillStyle = B; g.beginPath(); g.moveTo(240, 92); g.lineTo(140, 92); g.lineTo(78, 140); g.lineTo(118, 140); g.closePath(); g.fill();    // near wing
    g.fillStyle = D; g.fillRect(16, 68, 20, 20);                                                                                             // nozzle
    g.fillStyle = C; g.beginPath(); g.moveTo(352, 66); g.quadraticCurveTo(320, 40, 276, 46); g.quadraticCurveTo(254, 50, 248, 60); g.closePath(); g.fill();   // canopy
    g.fillStyle = '#fff'; g.beginPath(); g.arc(80, 32, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = B; g.beginPath(); g.arc(85, 29, 11, 0, Math.PI * 2); g.fill();   // crescent on the fin
  }
  function flyFw(dir, yf, txt, dur = 8) {
    const L = Math.max(150, Math.min(W * 0.32, 420)), k = L / 420, bh = Math.round(L * 0.2), fs = Math.round(bh * 0.95);
    const tc = document.createElement('canvas'), tx = tc.getContext('2d'), TF = () => (tx.font = `800 ${fs}px system-ui,'Segoe UI',Roboto,sans-serif`);
    TF(); const tw = Math.ceil(tx.measureText(txt).width) + Math.round(fs * 1.6), gap = L * 0.22, Wd = Math.ceil(L + gap + tw), Ht = Math.ceil(150 * k);
    const oc = document.createElement('canvas'); oc.width = Wd; oc.height = Ht; const g = oc.getContext('2d');
    // jet on the leading side, the name trailing on its tow line (the words never mirrored)
    g.save(); if (dir > 0) { g.translate(Wd - L, 0); g.scale(k, k); } else { g.translate(L, 0); g.scale(-k, k); } jetPath(g); g.restore();
    const jy = Ht * 0.52, tx0 = dir > 0 ? 0 : L + gap;
    // the banner itself: a swallow-tailed flag of green sparks with a white sparkling border, towed by two lines from its front corners
    const bH = Math.round(fs * 1.7), bT = jy - bH / 2, bB = jy + bH / 2, nt = fs * 0.55, front = dir > 0 ? tx0 + tw : tx0, back = dir > 0 ? tx0 : tx0 + tw, hook = dir > 0 ? Wd - L + 20 * k : L - 20 * k;
    const flag = () => { g.beginPath(); g.moveTo(front, bT); g.lineTo(back, bT); g.lineTo(back + dir * nt, jy); g.lineTo(back, bB); g.lineTo(front, bB); g.closePath(); };
    g.fillStyle = 'rgb(30,90,55)'; flag(); g.fill();
    g.strokeStyle = 'rgb(255,255,255)'; g.lineWidth = Math.max(2.5, 3.2 * k); flag(); g.stroke();
    g.strokeStyle = 'rgb(200,200,200)'; g.lineWidth = Math.max(1.5, 2 * k); g.beginPath(); g.moveTo(front, bT + 2); g.lineTo(hook, jy); g.moveTo(front, bB - 2); g.lineTo(hook, jy); g.stroke();
    g.font = `800 ${fs}px system-ui,'Segoe UI',Roboto,sans-serif`; g.fillStyle = 'rgb(255,215,106)'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.direction = /[؀-ۿ]/.test(txt) ? 'rtl' : 'ltr';
    const ttx = tx0 + tw / 2 - dir * nt * 0.35, tty = jy + fs * 0.04;
    g.globalCompositeOperation = 'destination-out'; g.lineJoin = 'round'; g.lineWidth = fs * 0.3; g.strokeText(txt, ttx, tty); g.globalCompositeOperation = 'source-over';   // a clear halo round each letter
    g.fillText(txt, ttx, tty); g.strokeStyle = 'rgb(255,215,106)'; g.lineWidth = Math.max(1, fs * 0.05); g.strokeText(txt, ttx, tty);
    const d = g.getImageData(0, 0, Wd, Ht).data, st = Math.max(3, Math.round(3.2 * Math.max(1, k))), pts = [];
    for (let y = 0; y < Ht; y += st) for (let x = 0; x < Wd; x += st) { const i = (y * Wd + x) * 4; if (d[i + 3] < 120) continue;
      let best = KEY[0], bd = 1e9; for (const q of KEY) { const e = (d[i] - q[0]) ** 2 + (d[i + 1] - q[1]) ** 2 + (d[i + 2] - q[2]) ** 2; if (e < bd) { bd = e; best = q; } }
      if (best[4] && Math.random() > 0.38) continue;                 // the flag's cloth is a lighter scatter so the gold name stands out
      pts.push([x, y, pick(best[3]), x >= (dir > 0 ? Wd - L : 0) && x <= (dir > 0 ? Wd : L) && !(x >= tx0 - 2 && x <= tx0 + tw + 2)]); }
    const use = pts.length > 5200 ? pts.filter((_, i) => i % Math.ceil(pts.length / 5200) === 0) : pts;
    const cy0 = GY * yf, i0 = P.length, x0 = dir > 0 ? -Wd : W;
    for (const [px, py, c] of use) spark(x0 + px, cy0 - Ht / 2 + py, 0, 0, c, { tx: x0 + px, ty: cy0 - Ht / 2 + py, hold: 99, life: 99, g: 0, size: R(1.9, 2.4) * Math.max(0.9, k * 1.1), keep: 1 });
    const ps = P.slice(i0); ps.forEach((p, n) => { p.ox = use[n][0]; p.oy = use[n][1] - Ht / 2; p.jet = use[n][3]; });
    fws.push({ ps, dir, t0: now(), dur, Wd, Ht, L, cy0, k, nose: dir > 0 ? Wd : 0, tail: dir > 0 ? Wd - L + 22 * k : L - 22 * k, tw0: tx0, tw });
    noise(dur * 0.9, 260, 90, 0.34, 'lowpass', 0.8); noise(dur * 0.7, 1400, 500, 0.07, 'bandpass', 2, dur * 0.2); sCrackle(30);
  }
  // a caped hero drawn in fireworks (an original figure: green cape, white suit, a gold crescent and star on the chest), fist first, in a 400 × 170 box
  const HKEY = [[20, 120, 60, ['#22c06a', '#2ee59d', '#4cff8a'], 'cape'], [10, 70, 35, ['#138a48', '#1aa85a'], 'cape'], [232, 240, 255, ['#ffffff', '#e8f0ff', '#d6efff']], [150, 170, 210, ['#8fd3ff', '#c9e6ff']],
    [255, 210, 168, ['#ffd2a8', '#ffe0c2', '#ffc890']], [60, 40, 20, ['#c98a3c', '#a86a28', '#e0a050']], [255, 207, 64, ['#ffd76a', '#ffcf40', '#fff2b0']], [255, 140, 40, ['#ff9a3c', '#ffd27a']]];
  function heroPath(g) {
    const CAPE = 'rgb(20,120,60)', CAPE2 = 'rgb(10,70,35)', SUIT = 'rgb(232,240,255)', SH = 'rgb(150,170,210)', SKIN = 'rgb(255,210,168)', HAIR = 'rgb(60,40,20)', GOLD = 'rgb(255,207,64)', BOOT = 'rgb(255,140,40)';
    g.fillStyle = CAPE2; g.beginPath(); g.moveTo(250, 62); g.bezierCurveTo(190, 30, 120, 10, 40, 20); g.quadraticCurveTo(70, 34, 30, 50); g.quadraticCurveTo(80, 58, 40, 78); g.bezierCurveTo(120, 84, 190, 86, 240, 82); g.closePath(); g.fill();   // the cape, streaming back
    g.fillStyle = CAPE; g.beginPath(); g.moveTo(256, 66); g.bezierCurveTo(200, 44, 130, 30, 56, 40); g.quadraticCurveTo(86, 52, 52, 66); g.bezierCurveTo(130, 76, 200, 80, 246, 80); g.closePath(); g.fill();
    g.fillStyle = SUIT; g.beginPath(); g.ellipse(232, 86, 56, 19, -0.05, 0, Math.PI * 2); g.fill();                         // body
    g.beginPath(); g.moveTo(186, 80); g.lineTo(110, 76); g.lineTo(96, 86); g.lineTo(186, 98); g.closePath(); g.fill();              // near leg
    g.fillStyle = SH; g.beginPath(); g.moveTo(186, 92); g.lineTo(118, 100); g.lineTo(108, 112); g.lineTo(190, 104); g.closePath(); g.fill();   // far leg
    g.fillStyle = BOOT; g.beginPath(); g.moveTo(110, 75); g.lineTo(70, 72); g.lineTo(66, 84); g.lineTo(98, 88); g.closePath(); g.fill(); g.beginPath(); g.moveTo(118, 99); g.lineTo(80, 104); g.lineTo(78, 116); g.lineTo(108, 113); g.closePath(); g.fill();   // boots
    g.fillStyle = SUIT; g.beginPath(); g.moveTo(268, 74); g.lineTo(350, 62); g.lineTo(354, 72); g.lineTo(272, 88); g.closePath(); g.fill();     // the arm, reaching forward
    g.fillStyle = SKIN; g.beginPath(); g.arc(362, 66, 11, 0, Math.PI * 2); g.fill();                                                      // fist
    g.fillStyle = SH; g.beginPath(); g.moveTo(262, 96); g.lineTo(300, 110); g.lineTo(296, 118); g.lineTo(256, 104); g.closePath(); g.fill();    // far arm, by the side
    g.fillStyle = SKIN; g.beginPath(); g.arc(298, 64, 15, 0, Math.PI * 2); g.fill();                                                      // head
    g.fillStyle = HAIR; g.beginPath(); g.arc(294, 58, 15, Math.PI * 0.95, Math.PI * 1.95); g.fill();                                      // hair
    g.fillStyle = BOOT; g.fillRect(196, 80, 8, 18);                                                                                       // belt
    g.fillStyle = GOLD; g.beginPath(); g.arc(246, 84, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = SUIT; g.beginPath(); g.arc(250, 82, 7.5, 0, Math.PI * 2); g.fill();   // crescent
    g.fillStyle = GOLD; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2 : 4.6; g.lineTo(256 + Math.cos(a) * r, 82 + Math.sin(a) * r); } g.fill();   // star
  }
  const heroes = [];
  function flyHero(dur = 7.5, txt) {
    const L = Math.max(220, Math.min(W * 0.42, 560)), k = L / 400, Wd = Math.ceil(L), Ht = Math.ceil(170 * k);
    const oc = document.createElement('canvas'); oc.width = Wd; oc.height = Ht; const g = oc.getContext('2d'); g.scale(k, k); heroPath(g);
    const d = g.getImageData(0, 0, Wd, Ht).data, st = Math.max(3, Math.round(3 * Math.max(1, k))), pts = [];
    for (let y = 0; y < Ht; y += st) for (let x = 0; x < Wd; x += st) { const i = (y * Wd + x) * 4; if (d[i + 3] < 120) continue;
      let best = HKEY[0], bd = 1e9; for (const q of HKEY) { const e = (d[i] - q[0]) ** 2 + (d[i + 1] - q[1]) ** 2 + (d[i + 2] - q[2]) ** 2; if (e < bd) { bd = e; best = q; } }
      pts.push([x - Wd / 2, y - Ht / 2, pick(best[3]), best[4] === 'cape']); }
    const use = pts.length > 5200 ? pts.filter((_, i) => i % Math.ceil(pts.length / 5200) === 0) : pts;
    const i0 = P.length; for (const [px, py, c] of use) spark(-Wd, H + Ht, 0, 0, c, { tx: -Wd, ty: H + Ht, hold: 99, life: 99, g: 0, size: R(2, 2.6) * Math.max(0.9, k), keep: 1 });
    const ps = P.slice(i0); ps.forEach((p, n) => { p.ox = use[n][0]; p.oy = use[n][1]; p.cape = use[n][3]; });
    // from low on the left, behind the school, up to the top right
    const x0 = -Wd * 0.3, y0 = GY + Ht * 0.2, x1 = W + Wd * 0.7, y1 = -Ht * 0.8, ang = Math.atan2(y1 - y0, x1 - x0);
    heroes.push({ ps, t0: now(), dur, x0, y0, x1, y1, ang, Wd, Ht, k });
    noise(dur * 0.8, 700, 160, 0.22, 'bandpass', 0.7); noise(dur * 0.5, 2400, 900, 0.06, 'bandpass', 2, dur * 0.1); sCrackle(36);
  }
  function heroGroups(dt) {
    const t = now();
    for (let i = heroes.length - 1; i >= 0; i--) {
      const F = heroes[i], f = (t - F.t0) / F.dur;
      if (f >= 1) { for (const p of F.ps) { p.tx = null; p.hold = 0; p.life = p.age + R(0.3, 1); p.vx = R(-60, 60); p.vy = R(-60, 30); p.g = 60; } heroes.splice(i, 1); continue; }
      const e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2, ee = 0.25 * f + 0.75 * e;   // eases in, swoops, eases out
      const cx0 = F.x0 + (F.x1 - F.x0) * ee, cy0 = F.y0 + (F.y1 - F.y0) * ee + Math.sin(f * Math.PI) * -F.Ht * 0.6, a = F.ang + Math.sin(f * 7) * 0.04, c = Math.cos(a), sn = Math.sin(a);
      for (const p of F.ps) {
        let oy = p.oy; if (p.cape) { const back = Math.max(0, (60 * F.k - (p.ox + F.Wd / 2)) / (F.Wd * 0.5)); oy += Math.sin(t * 13 + p.ox * 0.06) * F.Ht * 0.07 * Math.min(1, back * 1.6 + 0.2); }   // the cape ripples
        p.lx = p.x; p.ly = p.y; p.x = p.tx = cx0 + p.ox * c - oy * sn; p.y = p.ty = cy0 + p.ox * sn + oy * c;
      }
      const bx = cx0 + (-F.Wd * 0.38) * c, by = cy0 + (-F.Wd * 0.38) * sn;                                      // a rainbow trail from the boots
      for (let n = 0; n < 10; n++) spark(bx + R(-6, 6), by + R(-6, 6), -c * R(40, 120) + R(-20, 20), -sn * R(40, 120) + R(-20, 20), null, { hue: (t * 160 + n * 30) % 360, life: R(0.8, 1.6), g: 20, drag: 0.97, size: R(1.6, 2.8), trail: 1 });
      if (Math.random() < 0.7) { const p = F.ps[(Math.random() * F.ps.length) | 0]; spark(p.x, p.y, R(-40, 40), R(10, 70), p.c, { life: R(0.5, 1.1), g: 90, size: 1.5 }); }   // glitter
    }
  }
  function fwGroups(dt) {
    const t = now();
    for (let i = fws.length - 1; i >= 0; i--) {
      const F = fws[i], f = (t - F.t0) / F.dur;
      if (f >= 1) { for (const p of F.ps) { p.tx = null; p.hold = 0; p.life = p.age + R(0.2, 0.9); p.vx = F.dir * R(40, 140); p.vy = R(-30, 30); p.g = 40; } fws.splice(i, 1); continue; }
      const span = W + F.Wd, left = F.dir > 0 ? -F.Wd + f * span : W - f * span, cy = F.cy0 + Math.sin(f * 6.5) * F.Ht * 0.12, tilt = Math.cos(f * 6.5) * 0.035;
      for (const p of F.ps) {
        let dy = p.oy + (p.ox - F.Wd / 2) * tilt;
        if (!p.jet) { const fromTow = F.dir > 0 ? (F.tw0 + F.tw - p.ox) : (p.ox - F.tw0); dy += Math.sin(t * 9 - fromTow * 0.035) * F.Ht * 0.06 * Math.min(1, fromTow / (F.tw * 0.6)); }   // the name ripples in the wind
        p.lx = p.x; p.ly = p.y; p.x = p.tx = left + p.ox; p.y = p.ty = cy + dy;
      }
      F.left = left; F.cy = cy;
      const nx = left + F.tail - F.dir * 24 * F.k, ny = cy - F.Ht * 0.02;                                     // afterburner and vapour trail
      for (let n = 0; n < 6; n++) spark(nx, ny + R(-4, 4) * F.k, -F.dir * R(30, 80) * F.k, R(-10, 10), pick(['#ffd27a', '#ff9a3c', '#fff2b0', '#ffffff']), { life: R(0.06, 0.16), g: 0, size: R(1.6, 2.6), trail: 1 });
      const vx = left + (F.dir > 0 ? F.tw0 : F.tw0 + F.tw) - F.dir * 10;   // the vapour trail streams from behind the banner, so it never crosses the name
      for (let n = 0; n < 3; n++) spark(vx, cy + R(-F.Ht * 0.1, F.Ht * 0.1), -F.dir * R(10, 40), R(-6, 6), Math.random() < 0.6 ? '#eafff1' : '#7dffb0', { life: R(1.2, 2.2), g: -4, drag: 0.97, size: R(1.5, 2.6) });
      if (Math.random() < 0.6) { const p = F.ps[(Math.random() * F.ps.length) | 0]; spark(p.x, p.y, -F.dir * R(20, 60), R(10, 60), p.c, { life: R(0.5, 1.1), g: 90, size: 1.5 }); }   // glitter falling from it
    }
  }
  function spinGroups(dt) {
    for (let gi = groups.length - 1; gi >= 0; gi--) {
      const G = groups[gi], t = now() - G.t0; if (t < G.form) continue;
      const s = Math.min(1, (t - G.form) / G.spin), w = 0.8 + 17 * s ** 1.6;              // turning speed (radians a second): slow, then very fast (almost 3 turns a second)
      G.a += w * dt;
      if (G.roam) { G.ph += dt * (0.55 + 1.1 * s); G.cx = W / 2 + W * 0.26 * Math.sin(G.ph); G.cy = GY * 0.42 + GY * 0.16 * Math.sin(G.ph * 1.7); }
      const c = Math.cos(G.a), sn = Math.sin(G.a), live = G.ps.filter((p) => p.age < p.life);
      if (!G.done && s >= 1) {                                                        // it fizzles out: every spark flies off the way it was turning
        G.done = true; sCrackle(26); sHiss(1.4);
        for (const p of live) { const rx = p.x - G.cx, ry = p.y - G.cy; const sp = Math.min(w * 0.55, 380 * sc() / Math.max(40, Math.hypot(rx, ry))); p.tx = null; p.hold = 0; p.vx = -ry * sp + R(-40, 40); p.vy = rx * sp + R(-40, 40); p.g = 50; p.drag = 0.96; p.tw = 1; p.life = p.age + R(0.6, 1.5); p.trail = 0; if (Math.random() < 0.12) p.split = 1; }
        groups.splice(gi, 1); continue;
      }
      for (const p of live) { p.x = p.tx = G.cx + p.ox * c - p.oy * sn; p.y = p.ty = G.cy + p.ox * sn + p.oy * c; }
      const n = Math.min(150, Math.round((90 + 1700 * s ** 1.5) * dt * Math.max(0.5, Q)));     // more and more sparks thrown off
      for (let i = 0; i < n && live.length; i++) {
        const p = live[(Math.random() * live.length) | 0], rx = p.x - G.cx, ry = p.y - G.cy;
        const sp = Math.min(w * 0.5, 300 * sc() / Math.max(40, Math.hypot(rx, ry))); spark(p.x, p.y, -ry * sp + R(-25, 25), rx * sp + R(-25, 25), p.c || hsl(p.hue || 40, 70), { life: R(0.35, 0.8), g: 70, size: R(1.2, 2), trail: 1 });
      }
    }
  }
  function frame() {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const t = now(); let dt = Math.min(0.05, t - last); last = t;
    qn++; if (t - qt >= 1) { const f = qn / (t - qt); if (f < 46 && Q > 0.45) Q = Math.max(0.45, Q - 0.12); else if (f > 57 && Q < 1) Q = Math.min(1, Q + 0.05); qn = 0; qt = t; }   // keep it smooth on slower phones
    events.sort((a, b) => a.at - b.at);
    while (ei < events.length && events[ei].at <= t) events[ei++].fn();
    spinGroups(dt); fwGroups(dt); heroGroups(dt); drawJets(dt);
    if (ei > 200) { events = events.slice(ei); ei = 0; }
    if (card && t > idle && rockets.length < 3 && events.length - ei < 1) { idle = t + R(0.8, 1.8); rocket(R(W * 0.12, W * 0.88), R(H * 0.15, H * 0.45), pick(TYPES), pick(COLS), R(0.8, 1.15)); }
    cx.globalCompositeOperation = 'destination-out';
    cx.fillStyle = 'rgba(0,0,0,0.24)'; cx.fillRect(0, 0, W, H);
    cx.fillStyle = '#000'; cx.beginPath();                    // the firework jet and its banner stay crisp: wipe where each spark was last frame
    for (const F of fws.concat(heroes)) for (const p of F.ps) if (p.lx != null) { const w = p.size + 2.5; cx.rect(p.lx - w / 2, p.ly - w / 2, w, w); }
    cx.fill();
    cx.globalCompositeOperation = 'source-over';
    for (let i = smoke.length - 1; i >= 0; i--) {             // smoke hangs in the air, lit by the burst at first
      const m = smoke[i]; m.age += dt; if (m.age > m.life) { smoke.splice(i, 1); continue; }
      m.r += m.vr * dt; m.y += m.vy * dt; m.x += 6 * dt;
      const f = m.age / m.life, lit = Math.max(0, 1 - m.age / 0.8), a = 0.05 * Math.sin(Math.PI * Math.min(1, f * 1.4 + 0.08)) + 0.06 * lit;
      const r = Math.round(90 + (m.c[0] - 90) * lit), g = Math.round(100 + (m.c[1] - 100) * lit), b = Math.round(130 + (m.c[2] - 130) * lit);
      const rg = cx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r); rg.addColorStop(0, `rgba(${r},${g},${b},${a})`); rg.addColorStop(1, `rgba(${r},${g},${b},0)`);
      cx.fillStyle = rg; cx.fillRect(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
    }
    cx.globalCompositeOperation = 'lighter';
    if (flash > 0.01) { cx.fillStyle = `rgba(${tintR},${tintG},${tintB},${flash * 0.07})`; cx.fillRect(0, 0, W, GY); flash *= 0.88; }
    for (let i = glows.length - 1; i >= 0; i--) {
      const g = glows[i]; g.age += dt; if (g.age > g.life) { glows.splice(i, 1); continue; }
      const a = 0.12 * (1 - g.age / g.life) ** 2, rg = cx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r * (1 + g.age));
      rg.addColorStop(0, `rgba(${g.c},${a})`); rg.addColorStop(1, `rgba(${g.c},0)`); cx.fillStyle = rg; cx.fillRect(g.x - g.r * 2, g.y - g.r * 2, g.r * 4, g.r * 4);
    }
    for (const e of emit) {
      if (t > e.until) continue;
      const n = Math.round(e.rate * dt * (e.kind === 'w' ? Math.max(1, W / 500) : 1));
      for (let i = 0; i < n; i++) {
        if (e.kind === 'f') { const a = -Math.PI / 2 + R(-0.22, 0.22), v = R(330, 490) * sc(); spark(e.x, GY - 2, Math.cos(a) * v, Math.sin(a) * v, pick(PAL[e.col]), { life: R(1.2, 1.9), g: 200, size: R(1.2, 2.2) }); }
        else { const x = R(0, W); spark(x, R(-4, 6), R(-6, 6), R(10, 40), e.rainbow ? null : pick(Math.random() < 0.7 ? PAL.gold : PAL.white), { hue: e.rainbow ? (x / W) * 330 : undefined, life: R(2.5, 3.8), g: 90, drag: 0.99, size: R(1.2, 2.1), tw: Math.random() < 0.3 ? 1 : 0 }); }
      }
    }
    emit = emit.filter((e) => t <= e.until);
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.t += dt; const f = Math.min(1, r.t / r.dur), e = 1 - (1 - f) ** 2;
      const x = r.sx + (r.tx - r.sx) * e, y = GY + (r.ty - GY) * e;
      spark(x, y, R(-15, 15), R(20, 60), Math.random() < 0.5 ? r.tc : '#ffd9a0', { life: 0.5, g: 30, size: 1.6 });
      cx.fillStyle = '#fff3d0'; cx.beginPath(); cx.arc(x, y, 2.4, 0, TAU); cx.fill();
      if (f >= 1) { rockets.splice(i, 1); burst(x, y, r.type, r.col, r.big); }
    }
    const np = [];
    for (const p of P) {
      p.age += dt; if (p.age >= p.life) { if (p.split) { const sc2 = p.splitCol || p.c; for (let j = 0; j < 7; j++) { const a = R(0, TAU), v = R(60, 130) * sc(); spark(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, sc2, { life: R(0.7, 1.1), size: 1.8 }); } } continue; }
      p.px = p.x; p.py = p.y;
      if (p.tx != null && p.age < p.hold) { const k = Math.min(1, dt * 4.2); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; }
      else if (p.tx != null) { p.x = p.tx; p.ty += 6 * dt; p.y = p.ty; }       // a word or logo fades out where it is
      else {
        if (p.spin) { const a = p.spin * dt, c = Math.cos(a), s = Math.sin(a), vx = p.vx * c - p.vy * s; p.vy = p.vx * s + p.vy * c; p.vx = vx; }
        const d = p.drag ** (dt * 60); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      }
      const fr = p.age / p.life, fade = 1 - fr; let a = Math.min(1, fade * 1.6);
      if (p.tw) a *= Math.random() < 0.5 ? 1 : 0.25;
      if (p.strobe) a *= Math.sin(p.age * 40 + p.x) > 0.3 ? 1 : 0.05;
      if (p.tx != null && p.age < p.hold) a = 0.7 + 0.3 * Math.sin(p.age * 9 + p.tx);
      const col = fr < 0.06 && p.tx == null ? '#fffbea' : p.hue != null ? hsl(p.tx != null ? p.hue : p.hue + p.age * 90, 60 + 15 * fade) : p.c2 && fr > p.cc ? p.c2 : p.c;
      // batched by colour / brightness / width: one path per group is far quicker than one per spark
      const qa = Math.ceil(a * 5) / 5; if (qa <= 0) { np.push(p); continue; }
      const lw = Math.round(p.size * 2) / 2, key = (p.trail ? 'l' : 'r') + col + qa + '|' + lw;
      let bk = BK.get(key); if (!bk) BK.set(key, (bk = { t: p.trail, c: col, a: qa, w: lw, xs: [] }));
      if (p.trail) bk.xs.push(p.px - p.vx * dt * 2.5, p.py - p.vy * dt * 2.5, p.x, p.y); else bk.xs.push(p.x - lw / 2, p.y - lw / 2);
      if (fr < 0.25 && p.size > 2.2) { const k2 = 'h' + col + Math.ceil(qa * 1.25) / 5 + '|' + lw; let h2 = BK.get(k2); if (!h2) BK.set(k2, (h2 = { t: 0, h: 1, c: col, a: Math.ceil(qa * 1.25) / 5 / 1.0 * 0.25, w: lw * 3, xs: [] })); h2.xs.push(p.x - lw * 1.5, p.y - lw * 1.5); }
      np.push(p);
    }
    P = np;
    for (const bk of BK.values()) {
      cx.globalAlpha = bk.a; const xs = bk.xs, n = xs.length; cx.beginPath();
      if (bk.t) { cx.strokeStyle = bk.c; cx.lineWidth = bk.w; for (let i = 0; i < n; i += 4) { cx.moveTo(xs[i], xs[i + 1]); cx.lineTo(xs[i + 2], xs[i + 3]); } cx.stroke(); }
      else { cx.fillStyle = bk.c; for (let i = 0; i < n; i += 2) cx.rect(xs[i], xs[i + 1], bk.w, bk.w); cx.fill(); }
    }
    BK.clear(); cx.globalAlpha = 1;
    // camera-like glow: a small blurred copy laid over the top (CSS blur + screen)
    blx.clearRect(0, 0, bl.width, bl.height); blx.drawImage(cv, 0, 0, bl.width, bl.height);
    // the show mirrored in the water, squashed, darker and broken by ripples
    if ((wfr = (wfr + 1) % 2)) return;                    // the reflection is redrawn every other frame
    wtx.setTransform(1, 0, 0, 1, 0, 0); wtx.clearRect(0, 0, wt.width, wt.height);
    const gy = GY * dpr; wtx.save(); wtx.beginPath(); wtx.rect(0, gy, wt.width, wt.height - gy); wtx.clip();
    wtx.globalAlpha = 0.5; wtx.setTransform(1, 0, 0, -0.55, 0, gy * 1.55); wtx.drawImage(cv, 0, 0);
    wtx.restore();
    wtx.globalCompositeOperation = 'destination-out';
    const ph = t * 1.6; for (let y = gy + 2; y < wt.height; y += 3 * dpr) { const w = (Math.sin(y * 0.09 + ph) + 1) * 0.5; wtx.fillStyle = `rgba(0,0,0,${0.25 + 0.4 * w})`; wtx.fillRect(0, y, wt.width, 1.4 * dpr); }
    wtx.globalCompositeOperation = 'source-over';
  }

  // ---------- the shows ----------
  function at(s, fn) { events.push({ at: s, fn }); }
  const X = (f) => W * f, Y = (f) => H * f;
  function volley(s, n, type, col, big, y0 = 0.2, y1 = 0.42) { for (let i = 0; i < n; i++) at(s, () => rocket(X(0.1 + 0.8 * (n > 1 ? i / (n - 1) : 0.5)), Y(R(y0, y1)), type === 'mix' ? pick(TYPES) : type, col === 'mix' ? pick(COLS) : col, big, i * 0.12)); }
  function sweep(s, n, type, rtl, y = 0.25) { for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 0.5; at(s, () => rocket(X(rtl ? 0.88 - 0.76 * f : 0.12 + 0.76 * f), Y(y), type, COLS[i % COLS.length], 0.9, i * 0.26)); } }
  function randomRun(s, dur, every, big = 1, types = TYPES) { for (let t = 0; t < dur; t += every) at(s + t, () => rocket(X(R(0.1, 0.9)), Y(R(0.15, 0.45)), pick(types), pick(COLS), big * R(0.85, 1.2))); }
  function mines(s, n, gap = 0.18) { for (let i = 0; i < n; i++) at(s + i * gap, () => mine(X(0.08 + 0.84 * (i / Math.max(1, n - 1))), COLS[i % COLS.length])); }

  function planShow(info) {
    at(0.2, () => sChime());
    volley(0.5, 3, 'rainbow', 'mix', 1);
    sweep(2.4, 6, 'change', false);
    mines(4.2, 6);
    at(5.2, () => { fountain(X(0.15), 4.5, 'pink'); fountain(X(0.85), 4.5, 'teal'); });
    at(5.4, () => { rocket(X(0.3), Y(0.28), 'dahlia', 'mix', 1.1); rocket(X(0.7), Y(0.28), 'spiral', 'blue', 1.1, 0.3); });
    at(7.2, () => textBurst('ما شاء الله', Y(0.45), 'rainbow', 96));
    if (info.name) at(11.2, () => textBurst(info.name.trim(), Y(0.45), 'rainbow', 84, 4.2, "system-ui,'Segoe UI',Roboto,sans-serif"));
    at(11.4, () => comets(12, false));
    randomRun(12, 4.5, 0.32);
    volley(16.6, 5, 'mix', 'mix', 1.15, 0.18, 0.35);
    at(17.6, () => rocket(X(0.5), Y(0.22), 'kamuro', 'gold', 1.5));
    if (logoPts) { at(19.6, () => logoBurst(Y(0.42), 4)); return 25; }
    return 20;
  }
  function surahShow(info) {
    at(0, () => sDrumroll(3));
    at(3, () => { rocket(X(0.25), Y(0.28), 'willow', 'gold', 1.2); rocket(X(0.75), Y(0.28), 'willow', 'gold', 1.2, 0.35); rocket(X(0.5), Y(0.2), 'rainbow', 'gold', 1.45, 0.7); });
    sweep(6.2, 7, 'dahlia', false); sweep(8.4, 7, 'saturn', true);
    at(10.6, () => { comets(14, false); comets(14, true); });
    at(11.6, () => rainbowFountains(5.5));
    at(12.2, () => { rocket(X(0.3), Y(0.3), 'palm', 'green', 1.15); rocket(X(0.7), Y(0.3), 'palm', 'purple', 1.15, 0.45); });
    at(14.8, () => textBurst(info.ar || '', Y(0.46), 'gold', info.arFont ? 130 : 190, 4, info.arFont || 'surahs'));
    at(19.8, () => { rocket(X(0.25), Y(0.3), 'heart', 'pink', 1.15); rocket(X(0.5), Y(0.24), 'star', 'gold', 1.2, 0.3); rocket(X(0.75), Y(0.3), 'heart', 'red', 1.15, 0.6); });
    mines(21.4, 8, 0.14);
    volley(22.2, 5, 'spiral', 'mix', 1.05);
    at(24, () => textBurst('ما شاء الله', Y(0.45), 'rainbow', 100));
    if (info.name) at(28.6, () => textBurst(info.name.trim(), Y(0.45), 'rainbow', 90, 9.6, "system-ui,'Segoe UI',Roboto,sans-serif", 'spin'));
    at(28.4, () => { rocket(X(0.3), Y(0.24), 'multi', 'teal', 1.2); rocket(X(0.7), Y(0.24), 'multi', 'pink', 1.2, 0.4); });
    randomRun(29.5, 5, 0.24, 1.05);
    volley(34.5, 7, 'change', 'mix', 1.3, 0.15, 0.3);
    at(35.4, () => { rocket(X(0.5), Y(0.2), 'kamuro', 'gold', 1.7); mines(0, 0); });
    if (logoPts) { at(39.6, () => logoBurst(Y(0.42), 4.2)); return 45; }
    return 40;
  }
  function juzShow(info, mega) {
    at(0, () => sDrumroll(3.5));
    const who = (info.name || '').trim() || "Masha'Allah";                       // two green jets cross the sky in opposite directions, towing the name
    at(0.4, () => flyFw(1, 0.4, who, 8.5));
    at(3.5, () => { for (let i = 0; i < 3; i++) rocket(X(0.25 + i * 0.25), Y(0.25), i === 1 ? 'rainbow' : 'willow', 'gold', 1.35, i * 0.5); });
    sweep(7, 8, 'dahlia', false); sweep(9.3, 8, 'saturn', true, 0.22);
    at(11.4, () => { comets(16, false); comets(16, true); });
    at(12.4, () => rainbowFountains(7));
    at(12.8, () => { rocket(X(0.22), Y(0.3), 'palm', 'red', 1.2); rocket(X(0.78), Y(0.3), 'palm', 'blue', 1.2, 0.4); rocket(X(0.5), Y(0.22), 'palm', 'gold', 1.35, 0.8); });
    at(16.2, () => textBurst(info.ar || '', Y(0.45), 'rainbow', 120, 4));
    at(21.2, () => { rocket(X(0.2), Y(0.3), 'heart', 'pink', 1.2); rocket(X(0.4), Y(0.24), 'star', 'gold', 1.25, 0.25); rocket(X(0.6), Y(0.24), 'star', 'teal', 1.25, 0.5); rocket(X(0.8), Y(0.3), 'heart', 'red', 1.2, 0.75); });
    volley(23, 6, 'cross', 'mix', 1.1);
    mines(23.6, 10, 0.12);
    at(25, () => textBurst('ما شاء الله', Y(0.45), 'teal', 100));
    at(29.4, () => waterfall(9, true));
    at(29.8, () => { for (let i = 0; i < 3; i++) fountain(X(0.2 + i * 0.3), 8, ['pink', 'gold', 'teal'][i]); });
    volley(30.8, 5, 'spiral', 'mix', 1.15, 0.25, 0.4);
    at(33.4, () => textBurst('بارك الله فيك', Y(0.45), 'rainbow', 96));
    if (info.name) at(37.8, () => textBurst(info.name.trim(), Y(0.45), 'gold', 96, 10.4, "system-ui,'Segoe UI',Roboto,sans-serif", 'roam'));
    at(38, () => { for (let i = 0; i < 4; i++) rocket(X(0.15 + i * 0.23), Y(0.24), 'multi', COLS[i * 2], 1.15, i * 0.3); });
    randomRun(39.5, 7, 0.16, 1.05);
    at(42, () => { comets(18, false); comets(18, true); });
    mines(45, 12, 0.08);
    volley(46.6, 7, 'rainbow', 'mix', 1.55, 0.12, 0.28);
    volley(47.6, 7, 'strobe', 'white', 1.25, 0.2, 0.35);
    at(48.6, () => { rocket(X(0.5), Y(0.18), 'kamuro', 'gold', 2); rocket(X(0.25), Y(0.22), 'kamuro', 'gold', 1.6, 0.2); rocket(X(0.75), Y(0.22), 'kamuro', 'gold', 1.6, 0.4); });
    if (mega) {   // two hours: the hero flies after the jet, then the biggest finale of all
      at(9.4, () => flyHero(7.5));
      at(10, () => { for (let i = 0; i < 5; i++) rocket(X(0.12 + i * 0.19), Y(0.3), 'rainbow', COLS[i], 1.2, i * 0.2); });
      at(52.6, () => { textBurst(info.big || '', Y(0.42), 'gold', 150, 3.6, info.arFont || 'surahs'); });
      at(53, () => { waterfall(12, true); rainbowFountains(12); comets(22, false); comets(22, true); });
      for (let w = 0; w < 4; w++) { volley(56.4 + w * 1.6, 9, 'mix', 'mix', 1.35 + w * 0.08, 0.1, 0.32); mines(56.8 + w * 1.6, 12, 0.06); }
      at(57.2, () => flyHero(6.5));
      randomRun(57, 7, 0.09, 1.2);
      at(63.4, () => { for (let i = 0; i < 9; i++) rocket(X(0.08 + i * 0.105), Y(R(0.14, 0.26)), i % 2 ? 'kamuro' : 'rainbow', i % 2 ? 'gold' : COLS[i % COLS.length], 1.9, i * 0.12); });
      at(64.4, () => { rocket(X(0.5), Y(0.16), 'kamuro', 'gold', 2.4); volley(0, 7, 'strobe', 'white', 1.4, 0.18, 0.3); });
      if (logoPts) { at(68.8, () => logoBurst(Y(0.42), 5.5)); return 76; }
      return 70;
    }
    if (logoPts) { at(52.4, () => logoBurst(Y(0.42), 4.5)); return 58.5; }
    return 52.5;
  }

  // the top class of the week: its best three readers spin slowly, then faster and faster until they vanish; then the madrasah's logo
  function weekShow(info) {
    const F = "system-ui,'Segoe UI',Roboto,sans-serif";
    at(0, () => sDrumroll(3.2));
    at(0.4, () => { rocket(X(0.3), Y(0.3), 'willow', 'gold', 1.2); rocket(X(0.7), Y(0.3), 'willow', 'gold', 1.2, 0.3); });
    at(3.2, () => textBurst('Top class of the week', Y(0.34), 'gold', 70, 2.8, F));
    sweep(3.6, 6, 'dahlia', false);
    if (info.cls) at(7.2, () => textBurst(info.cls, Y(0.48), 'rainbow', 120, 3.2, F));
    at(7.2, () => { comets(14, false); comets(14, true); });
    const names = (info.names || []).slice(0, 3), C = ['gold', 'white', 'pink'], L = ['1st', '2nd', '3rd'];
    let t = 11.2;
    for (const i of [2, 1, 0]) {
      if (!names[i]) continue;
      const hold = i === 0 ? 9.5 : 7.5;
      at(t, () => textBurst(L[i], Y(0.16), C[i], 64, 1.2, F));
      at(t + 1.8, () => textBurst(names[i], Y(0.5), C[i], 96, hold, F, 'spin'));
      at(t + 2, () => { rocket(X(0.2), Y(0.24), 'multi', C[i], 1.1); rocket(X(0.8), Y(0.24), 'multi', C[i], 1.1, 0.4); });
      randomRun(t + 3, hold - 2, 0.3, 1);
      t += 1.8 + hold + 0.3;
    }
    volley(t, 7, 'rainbow', 'mix', 1.5, 0.12, 0.28);
    at(t + 1, () => { rocket(X(0.5), Y(0.18), 'kamuro', 'gold', 1.9); rocket(X(0.25), Y(0.22), 'kamuro', 'gold', 1.5, 0.2); rocket(X(0.75), Y(0.22), 'kamuro', 'gold', 1.5, 0.4); });
    t += 3.4;
    if (logoPts) { at(t, () => logoBurst(Y(0.42), 4.5)); return t + 6; }
    return t + 1.5;
  }

  function build() {
    root = document.createElement('div'); root.id = 'celeb';
    root.innerHTML = `<canvas class="cbBg"></canvas><canvas class="cbSky"></canvas><canvas class="cbMain"></canvas><canvas class="cbBloom"></canvas><canvas class="cbWater"></canvas><canvas class="cbJet"></canvas><div class="cbTop"><b></b><span lang="ar" dir="rtl"></span></div><div class="cbCard" hidden></div><button class="cbSkip">Skip ›</button>`;
    document.body.appendChild(root);
    bg = root.querySelector('.cbBg'); bgx = bg.getContext('2d'); cv = root.querySelector('.cbMain'); cx = cv.getContext('2d');
    bl = root.querySelector('.cbBloom'); blx = bl.getContext('2d'); wt = root.querySelector('.cbWater'); wtx = wt.getContext('2d'); jc = root.querySelector('.cbJet'); jx = jc.getContext('2d'); sk = root.querySelector('.cbSky'); skx = sk.getContext('2d');
    root.querySelector('.cbSkip').onclick = () => { events = events.filter((e) => e.fn.isCard); ei = 0; showCard(); };
    addEventListener('resize', size);
  }
  function size() {
    if (!root) return; dpr = Math.min(1.25, devicePixelRatio || 1); W = root.clientWidth; H = root.clientHeight; GY = Math.round(H * 0.85);
    for (const c of [bg, cv, wt, sk, jc]) { c.width = W * dpr; c.height = H * dpr; } jx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); bgx.setTransform(dpr, 0, 0, dpr, 0, 0); skx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bl.width = Math.max(1, Math.round(W / 4)); bl.height = Math.max(1, Math.round(H / 4));
    scenery();
  }
  // night sky with stars, a crescent moon, water, and a skyline of domes and minarets
  function scenery() {
    let g = bgx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, '#02030b'); g.addColorStop(0.6, '#060b22'); g.addColorStop(1, '#141b3c');
    bgx.fillStyle = g; bgx.fillRect(0, 0, W, GY);
    g = bgx.createLinearGradient(0, GY, 0, H); g.addColorStop(0, '#0a1030'); g.addColorStop(1, '#010208');
    bgx.fillStyle = g; bgx.fillRect(0, GY, W, H - GY);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < W * GY / 2600; i++) { const x = rnd() * W, y = rnd() * GY * 0.9, a = rnd() * 0.7 + 0.15; bgx.fillStyle = `rgba(255,255,255,${a})`; bgx.fillRect(x, y, rnd() < 0.08 ? 1.6 : 0.9, rnd() < 0.08 ? 1.6 : 0.9); }
    const mx = W * 0.86, my = GY * 0.14, mr = Math.min(W, H) * 0.035;      // crescent moon
    bgx.fillStyle = 'rgba(255,244,214,.9)'; bgx.beginPath(); bgx.arc(mx, my, mr, 0, TAU); bgx.fill();
    bgx.globalCompositeOperation = 'destination-out'; bgx.beginPath(); bgx.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.88, 0, TAU); bgx.fill(); bgx.globalCompositeOperation = 'source-over';
    // skyline: the school's own building (drawn from a photograph; photo coordinates, ground at 268), its windows lit, trees around it
    skx.clearRect(0, 0, W, H); seed = 11;
    const base = GY, col = '#03050d', sc = Math.min(W * 0.94 / 1030, GY * 0.42 / 190), x0 = W / 2 - 512 * sc;
    const PX = (x) => x0 + x * sc, PY = (y) => base - (268 - y) * sc;
    const poly = (p, f, edge) => { skx.beginPath(); p.forEach(([x, y], i) => skx[i ? 'lineTo' : 'moveTo'](PX(x), PY(y))); skx.closePath(); skx.fillStyle = f; skx.fill(); if (edge) { skx.strokeStyle = edge; skx.lineWidth = Math.max(0.6, 1.1 * sc); skx.stroke(); } };
    const box = (x1, y1, x2, y2, f, edge) => poly([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], f, edge);
    skx.fillStyle = col;
    const tree = (cx, h, r) => { skx.fillStyle = col; skx.fillRect(cx - r * 0.12, base - h * 0.55, r * 0.24, h * 0.55); for (let k = 0; k < 7; k++) { skx.beginPath(); skx.arc(cx + (rnd() - 0.5) * r * 1.3, base - h * 0.62 + (rnd() - 0.5) * r * 0.9, r * (0.5 + rnd() * 0.3), 0, TAU); skx.fill(); } };
    for (let tx = -60; tx < W + 60; tx += (46 + rnd() * 34) * sc) { const u = (tx - x0) / sc; tree(tx, (u > 470 && u < 1080 ? 250 + rnd() * 50 : 175 + rnd() * 55) * sc, (44 + rnd() * 18) * sc); }
    const wall = '#0a0f20', blue = '#0c1e5c', rim = 'rgba(120,150,230,.35)';
    box(0, 205, 338, 268, wall, rim); box(908, 205, 1025, 268, wall, rim);                                       // the low buildings either side
    poly([[240, 150], [338, 143], [338, 212], [240, 212]], wall, rim); poly([[338, 143], [885, 118], [912, 132], [912, 268], [338, 268]], wall, rim);
    poly([[488, 128], [880, 83], [912, 122], [912, 140], [882, 128], [488, 152]], blue, rim);                    // the blue roof band
    poly([[696, 180], [842, 172], [842, 124], [884, 122], [914, 132], [916, 206], [696, 206]], blue, rim);
    poly([[337, 133], [430, 130], [430, 152], [382, 155], [382, 190], [364, 190], [364, 268], [337, 268]], blue, rim); box(364, 226, 428, 268, blue); box(583, 206, 690, 268, blue, rim);
    // lit windows: x from, to, top left, top right, bottom left, bottom right, how many
    for (const [a, b, t0, t1, b0, b1, n] of [[250, 336, 166, 160, 196, 193, 8], [384, 840, 154, 126, 190, 172, 22], [345, 363, 156, 156, 262, 262, 1], [430, 571, 229, 229, 262, 262, 9], [712, 868, 229, 229, 264, 264, 6], [598, 676, 229, 229, 268, 268, 4],
      [12, 34, 224, 224, 258, 258, 2], [56, 78, 224, 224, 258, 258, 2], [100, 122, 224, 224, 258, 258, 2], [166, 322, 227, 227, 268, 268, 6], [946, 996, 238, 238, 262, 262, 2]]) {
      const w = (b - a) / n; for (let i = 0; i < n; i++) { const l = a + i * w + w * 0.09, r = a + (i + 1) * w - w * 0.09, T = (x) => t0 + (t1 - t0) * (x - a) / (b - a), B = (x) => b0 + (b1 - b0) * (x - a) / (b - a), al = 0.5 + rnd() * 0.45;
        poly([[l, T(l)], [r, T(r)], [r, B(r)], [l, B(l)]], `rgba(255,${196 + (rnd() * 26 | 0)},${112 + (rnd() * 36 | 0)},${al.toFixed(2)})`); } }
    skx.save(); skx.font = `700 ${Math.max(6, 19 * sc)}px Georgia,'Times New Roman',serif`; skx.textAlign = 'center'; skx.textBaseline = 'middle';   // the name on the wall, glowing
    skx.shadowColor = 'rgba(255,230,170,.95)'; skx.shadowBlur = 8 * sc; skx.fillStyle = '#fff3d2'; if (wallLogo.naturalWidth) { const w = 116 * sc; skx.drawImage(wallLogo, PX(481) - w / 2, PY(208) - w * wallLogo.naturalHeight / wallLogo.naturalWidth / 2, w, w * wallLogo.naturalHeight / wallLogo.naturalWidth); } else skx.fillText('AS-SUFFA INSTITUTE', PX(481), PY(209), 184 * sc); skx.restore();
    skx.fillStyle = col; skx.fillRect(0, base - 1, W, 2);
  }
  let cur = null;
  function showCard() {
    if (card) return; card = true;
    const i = cur, c = root.querySelector('.cbCard');
    c.className = 'cbCard ' + i.level;
    const esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    c.innerHTML = (Celebrate.logo ? `<img class="cbLogo" src="${Celebrate.logo}" alt="">` : '') + `<div class="cbAr" lang="ar" dir="rtl">بَارَكَ ٱللَّهُ فِيكَ</div>${i.name ? `<div class="cbName">${esc(i.name)}</div>` : ''}<h2>${i.title}</h2>${i.big ? `<div class="cbBig" lang="ar" dir="rtl"${i.arFont ? ` style="font-family:${esc(i.arFont)};font-weight:700;font-size:clamp(40px,10vw,64px)"` : ''}>${i.big}</div>` : ''}<p>${i.line || ''}</p><small>${new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</small><button class="cbGo">Continue</button>`;
    c.hidden = false; root.querySelector('.cbSkip').hidden = true; root.querySelector('.cbTop').classList.add('hide');
    c.querySelector('.cbGo').onclick = close;
    sChime();
  }
  function close() {
    running = false; cancelAnimationFrame(raf); P = []; rockets = []; emit = []; events = []; ei = 0;
    root.classList.remove('on'); document.body.classList.remove('celebrating');
    const cb = cur && cur.onClose; cur = null; if (cb) cb();
  }
  function show(level, info = {}) {
    if (!root) build(); logoLoad();
    if (running) close();
    cur = Object.assign({ level }, info); card = false;
    root.classList.add('on'); document.body.classList.add('celebrating');
    root.querySelector('.cbTop b').textContent = info.top || '';
    root.querySelector('.cbTop span').textContent = '';
    root.querySelector('.cbTop').classList.remove('hide');
    root.querySelector('.cbCard').hidden = true; root.querySelector('.cbSkip').hidden = false;
    size(); cx.clearRect(0, 0, W, H); smoke = []; audio(); if (AC && AC.state === 'suspended') AC.resume();
    P = []; rockets = []; emit = []; events = []; ei = 0; groups.length = 0; jets.length = 0; fws.length = 0; heroes.length = 0; if (jx) jx.clearRect(0, 0, W, H); t0 = performance.now(); last = 0; idle = 0; flash = 0; qn = 0; qt = 0;
    const end = level === 'hero' ? juzShow(cur, true) : level === 'juz' ? juzShow(cur) : level === 'surah' ? surahShow(cur) : level === 'week' ? weekShow(cur) : planShow(cur);
    const f = () => showCard(); f.isCard = true; at(end, f);
    events.sort((a, b) => a.at - b.at);
    running = true; raf = requestAnimationFrame(frame);
  }
  window.Celebrate = { show, close, logo: '', preload: () => logoLoad(), setLogo: (u) => { window.Celebrate.logo = u || ''; logoImg = null; logoPts = null; logoLoad(); } };
})();
