/* The reward games (Fruity Slice, Fruity Flight, Fruity Dash): sounds. Wind, chimes and bumps are made in code. The background nasheeds are the MP3s in nasheeds/ (vocals only). */
const BASE = new URL('nasheeds/', import.meta.url).href;   // one set of nasheeds for all the games
export function sound(set) {   // set: { fx, mode: 'all' | 'one' | 'off', song, vol }, saved by the game
  let ctx = null, fx, bed, wind, windG, dip, gain, el, live = false, list = [], order = [], now = -1, flying = 0, noise, onNow = () => {};
  function start() {   // only after a tap: browsers don't allow sound before one
    if (ctx) return wake(); const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const lim = ctx.createDynamicsCompressor(); lim.connect(ctx.destination); fx = ctx.createGain(); fx.gain.value = set.fx ? .8 : 0; fx.connect(lim);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; wind = ctx.createBiquadFilter(); wind.type = 'bandpass'; wind.frequency.value = 380; wind.Q.value = .6; windG = ctx.createGain(); windG.gain.value = 0; s.connect(wind); wind.connect(windG); windG.connect(fx); s.start();
    el = new Audio(); el.preload = 'auto'; el.onended = () => next(1); el.onerror = () => { if (el.getAttribute('src')) skip(); }; gain = ctx.createGain(); dip = ctx.createGain(); gain.gain.value = set.vol; bed = ctx.createMediaElementSource(el); bed.connect(gain); gain.connect(dip); dip.connect(lim);
    live = !document.hidden; if (!live) ctx.suspend(); else music();
  }
  let bad = 0; const skip = () => { if (++bad < list.length + 1) next(1); };
  // the game off the screen: everything stops; back again: it carries on
  function sleep() { live = false; if (el) el.pause(); if (ctx) ctx.suspend(); }
  function wake() { live = true; if (!ctx) return; const go = () => { if (live) music(); }; const p = ctx.resume(); p && p.then ? p.then(go, () => {}) : go(); }
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake())); addEventListener('pagehide', sleep); addEventListener('freeze', sleep); addEventListener('pageshow', () => { if (!document.hidden) wake(); });
  const songs = fetch(BASE + 'list.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : [])).catch(() => []).then((l) => { list = (Array.isArray(l) ? l : []).filter((x) => x && x.f); if (ctx && live) music(); return list; });
  function shuffle() { order = list.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } if (order.length > 1 && order[0] === now) order.push(order.shift()); }
  function play(i) { now = i; el.loop = set.mode === 'one'; el.src = BASE + encodeURIComponent(list[i].f); const p = el.play(); if (p) p.then(() => { bad = 0; }, () => {}); onNow(title()); }
  function next() { if (set.mode === 'off' || !list.length) return; if (set.mode === 'one') return play(now); if (!order.length) shuffle(); play(order.shift()); }
  function music() {
    if (!ctx || !el) return; if (set.mode === 'off' || !list.length) { el.pause(); now = -1; onNow(''); return; }
    if (set.mode === 'one') { let i = list.findIndex((x) => x.f === set.song); if (i < 0) i = 0; if (now !== i) return play(i); el.loop = true; } else { el.loop = false; if (now < 0) return next(); }
    if (live && el.paused) { const p = el.play(); if (p) p.catch(() => {}); } onNow(title());
  }
  const title = () => (set.mode !== 'off' && now >= 0 && list[now] ? list[now].t || list[now].f : '');
  // ---- effects ----
  const on = () => ctx && live && set.fx && ctx.state === 'running';
  function tone(f, t0, len, v, type = 'sine', to) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(fx); o.start(t); o.stop(t + len + .02); }
  function hiss(t0, len, v, f, to, q = .8, type = 'lowpass') { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + t0; s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(fx); s.start(t, Math.random()); s.stop(t + len + .02); }
  function duck() { if (!ctx || !live) return; const t = ctx.currentTime, g = dip.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.25, t + .05); g.setValueAtTime(.25, t + .35); g.linearRampToValueAtTime(1, t + 1.1); }
  const P = [784, 880, 988, 1175, 1319, 1568, 1760]; let run = 0, last = 0;
  const FX = {
    star() { const t = ctx.currentTime; run = t - last < .7 ? Math.min(run + 1, P.length - 1) : 0; last = t; tone(P[run], 0, .5, .11); tone(P[run] * 2, .01, .3, .035); }, big() { [0, 2, 4].forEach((i, j) => tone(P[i], j * .06, .6, .11)); },
    drop() { tone(520, 0, .18, .14, 'sine', 1040); tone(780, .09, .25, .1, 'sine', 1300); }, power() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .35, .1, 'triangle')); }, end() { tone(700, 0, .25, .06, 'triangle', 420); },
    bump() { tone(170, 0, .28, .5, 'sine', 55); hiss(0, .16, .35, 900, 180); }, zap() { for (let i = 0; i < 5; i++) hiss(i * .035, .04, .3, 3500, 1800, 3, 'bandpass'); }, warn() { tone(880, 0, .1, .09, 'square'); }, whoosh() { hiss(0, .7, .35, 500, 2600, 1.2, 'bandpass'); },
    throw() { tone(620, 0, .22, .1, 'sine', 240); }, boom() { tone(120, 0, .5, .6, 'sine', 34); hiss(0, .55, .6, 1800, 90); }, smash() { hiss(0, .2, .35, 2400, 300); tone(220, 0, .15, .25, 'triangle', 80); }, place() { [659, 988, 1319].forEach((f, i) => tone(f, i * .12, .9, .06)); },
    swish() { hiss(0, .16, .16, 1400, 4200, 1.4, 'bandpass'); }, squish() { hiss(0, .13, .4, 2600, 500, 1.2); tone(300, 0, .12, .16, 'sine', 130); }, combo() { [659, 880, 1109, 1319].forEach((f, i) => tone(f, i * .055, .32, .1, 'triangle')); }, toss() { tone(260, 0, .2, .05, 'sine', 430); }, miss() { tone(330, 0, .3, .12, 'triangle', 190); }, ice() { [1568, 2093, 2637].forEach((f, i) => tone(f, i * .06, .7, .06)); }, fire() { hiss(0, .5, .3, 500, 2600); [392, 523, 659].forEach((f, i) => tone(f, i * .06, .3, .08, 'triangle')); },
    click(v = 1) { tone(1900, 0, .045, .16 * v + .02, 'triangle', 1300); hiss(0, .03, .25 * v, 5200, 2600, 1, 'bandpass'); }, rail(v = 1) { tone(150, 0, .1, .3 * v, 'sine', 80); }, cue() { tone(900, 0, .05, .2, 'triangle', 500); hiss(0, .04, .3, 3000, 1200); }, pot() { tone(230, 0, .16, .34, 'sine', 95); hiss(.03, .18, .25, 1300, 260); tone(988, .1, .3, .07); },
    jump() { tone(330, 0, .2, .12, 'sine', 700); }, slide() { hiss(0, .32, .2, 1700, 500, 1, 'bandpass'); }, lane() { hiss(0, .1, .08, 900, 1900, 1.2, 'bandpass'); }, step() { tone(150, 0, .05, .05, 'sine', 90); }, tick() { tone(1047, 0, .08, .08, 'triangle'); },
    out() { [440, 370, 294, 220].forEach((f, i) => tone(f, i * .16, .4, .12, 'triangle')); }, win() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .11, .7, .12)); tone(2093, .5, 1, .05); }, tap() { tone(660, 0, .09, .07, 'triangle'); }, buy() { tone(988, 0, .15, .1); tone(1319, .08, .4, .1); }
  };
  return {
    start, songs, title, play: (n, v) => { if (on()) try { FX[n](v); } catch (e) {} if (n === 'bump' || n === 'boom' || n === 'smash' || n === 'zap') duck(); },
    breeze(v) { if (!ctx) return; const t = ctx.currentTime; windG.gain.setTargetAtTime(v * .16, t, .25); wind.frequency.setTargetAtTime(300 + v * 420, t, .3); },
    apply() { if (!ctx) return; fx.gain.setTargetAtTime(set.fx ? .8 : 0, ctx.currentTime, .02); gain.gain.setTargetAtTime(+set.vol, ctx.currentTime, .03); music(); }, onNow: (f) => { onNow = f; },
    state: () => ({ ctx: ctx && ctx.state, live, playing: !!el && !el.paused, now: title(), t: el && el.currentTime, dip: dip && dip.gain.value, wind: windG && windG.gain.value })
  };
}
