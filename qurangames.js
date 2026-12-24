/* Qur'an Games: Next Āyah Race, Which Surah? and Missing Word.
   - only āyāt the pupil knows: recited from memory in the app, or marked as already known in the hifdh plan
   - opens after 30 minutes of reading today; then 10 minutes a day, counted only while a round is on screen
   - the time played is kept in la.qgm, never in the reading log, so it does not count as reading
   - la.qgm: { "<class>/<pupil>": { d: day, s: seconds played that day, m: month, b: { n, w, g } best scores that month, r: right answers ever } }
   app.js hands over what is needed (words, mushaf fonts, names …) in setup(). */
const NEED = 1800, LIMIT = 600, ROUND = 10;
const GAMES = {
  n: { t: 'Next Āyah Race', i: '🏁', s: 12, d: 'Which āyah comes next?', c: 'o' },
  w: { t: 'Which Surah?', i: '🕌', s: 12, d: 'Find the surah the āyah is from', c: 'g' },
  g: { t: 'Missing Word', i: '🧩', s: 15, d: 'Fill the gap in the āyah', c: 'p' }
};
const rnd = (n) => Math.floor(Math.random() * n);
const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function setup(A) {
  // ---------- what is kept on the device ----------
  const key = () => (A.cls().cid ? A.cls().cid + '/' + A.cls().sid : 'me');
  function rec() {
    const all = A.store.get('qgm', {}), x = all[key()] || {};
    if (x.d !== A.today()) { x.d = A.today(); x.s = 0; }
    if (x.m !== A.month()) { x.m = A.month(); x.b = {}; }
    x.b = x.b || {}; x.r = x.r || 0; return x;
  }
  function save(f) { const all = A.store.get('qgm', {}), x = rec(); f(x); all[key()] = x; A.store.set('qgm', all); return x; }
  const own = () => { const x = rec(); return { m: x.m, b: { n: x.b.n || 0, w: x.b.w || 0, g: x.b.g || 0 }, r: x.r }; };   // for the class league and the points
  const bestOf = (k) => { const x = rec(), o = A.merged(); return Math.max(x.b[k] || 0, (o && o.m === x.m && o.b[k]) || 0); };   // … on any of the pupil's devices
  const left = () => (A.teacher() ? Infinity : Math.max(0, LIMIT - rec().s));
  const toRead = () => (A.teacher() ? 0 : Math.max(0, NEED - A.read()));

  // ---------- the āyāt ----------
  let TXT = null, SAME = null;   // every āyah's wording (without marks), and where each wording comes
  function texts() {
    if (TXT) return; TXT = new Array(6236).fill(''); SAME = new Map();
    for (const w of A.W) if (w.n) TXT[w.v] += (TXT[w.v] ? ' ' : '') + w.n;
    TXT.forEach((t, v) => { const l = SAME.get(t); if (l) l.push(v); else SAME.set(t, [v]); });
  }
  const wordsOf = (v) => { const o = []; for (let k = A.firstK(v); k >= 0 && k < A.W.length && A.W[k].v === v; k++) if (A.W[k].n) o.push(k); return o; };   // (without the āyah number, which in some āyāt is a "word" of its own)
  // a word's letters in the mushaf font. The mark kept beside a word is the āyah number after an āyah's last word (left off here: it would give the answer away);
  // after a ۞ sign it is the word itself, and in 37:130 it is half the word and then the number
  const glyphs = (k) => { const w = A.W[k], end = k + 1 >= A.W.length || A.W[k + 1].v !== w.v; return w.g + (end ? w.m.slice(0, -1).trimEnd() : w.m); };
  const plain = (k) => A.W[k].n.length >= 3 && glyphs(k) === A.W[k].g;   // a word of 3 letters or more, with no ۞ sign on it
  const len = (v) => TXT[v].split(' ').length;
  let KN = [], KSET = new Set(), KS = [], WORDS = null;   // known āyāt, known surahs, known words
  function known() {
    texts(); KN = A.known(); KSET = new Set(KN); const by = new Map();
    for (const v of KN) { const s = A.surahOf(v); if (!by.has(s)) by.set(s, []); by.get(s).push(v); }
    KS = [...by].sort((a, b) => a[0] - b[0]).map(([s, vs]) => ({ s, vs })); WORDS = null;
  }
  const inSurah = (v) => A.surahOf(v) === A.surahOf(v + 1) && v + 1 < 6236;
  // choices all worded differently from each other and from everything in "not"
  function pick(from, n, not) { const seen = new Set(not), out = []; for (const v of mix(from)) { if (seen.has(TXT[v])) continue; seen.add(TXT[v]); out.push(v); if (out.length === n) break; } return out; }
  const MAKE = {
    n(v) {
      if (!KSET.has(v + 1) || !inSurah(v)) return null;
      const not = [TXT[v], TXT[v + 1]]; for (const x of SAME.get(TXT[v])) if (inSurah(x)) not.push(TXT[x + 1]);   // a repeated āyah: anything that can follow it is not a wrong answer
      const cap = Math.max(16, len(v + 1) * 2), s = A.surahOf(v), mine = KN.filter((x) => A.surahOf(x) === s), short = mine.filter((x) => len(x) <= cap);
      let bad = pick(short, 2, not); if (bad.length < 2) bad = bad.concat(pick(mine, 2 - bad.length, not.concat(bad.map((x) => TXT[x]))));
      if (bad.length < 2) { const o = KN.filter((x) => A.surahOf(x) !== s); for (const l of [o.filter((x) => len(x) <= cap), o]) if (bad.length < 2) bad = bad.concat(pick(l, 2 - bad.length, not.concat(bad.map((x) => TXT[x])))); }
      return bad.length < 2 ? null : { v, opts: mix([v + 1, ...bad]), ans: v + 1, vs: [v, v + 1, ...bad] };
    },
    w(v) {
      const has = new Set(SAME.get(TXT[v]).map(A.surahOf)), s = A.surahOf(v), bad = mix(KS.map((x) => x.s).filter((x) => !has.has(x))).slice(0, 2);
      return bad.length < 2 ? null : { v, opts: mix([s, ...bad]), ans: s, vs: [v] };
    },
    g(v) {
      if (!WORDS) { WORDS = new Map(); for (const x of KN) for (const k of wordsOf(x)) if (plain(k) && !WORDS.has(A.W[k].n)) WORDS.set(A.W[k].n, k); }
      const ks = wordsOf(v), here = new Set(ks.map((k) => A.W[k].n)), can = mix(ks.filter(plain)); if (ks.filter((k) => A.W[k].n).length < 2) return null;
      for (const a of can.slice(0, 4)) {
        const other = (n) => ks.filter((k) => A.W[k].n).map((k) => (k === a ? n : A.W[k].n)).join(' '), bad = [];
        for (const n of mix([...WORDS.keys()])) { if (here.has(n) || SAME.has(other(n))) continue; bad.push(WORDS.get(n)); if (bad.length === 3) break; }   // (never a word that makes another real āyah)
        if (bad.length === 3) return { v, opts: mix([a, ...bad]), ans: a, vs: [v], ks: bad };
      }
      return null;
    }
  };
  // questions for a round: shorter āyāt first where there are enough (whole āyāt are always shown), spread over the surahs, no repeats until all are used
  function deck(g) {
    const ok = KN.filter((v) => (g !== 'n' || (KSET.has(v + 1) && inSurah(v)))), size = (v) => (g === 'n' ? Math.max(len(v), len(v + 1)) : len(v));
    let use = ok; for (const cap of [14, 24, 40]) { const l = ok.filter((v) => size(v) <= cap); if (l.length >= 20) { use = l; break; } }
    let by = null, last = -1; const fill = () => { by = new Map(); for (const v of mix(use)) { const s = A.surahOf(v); if (!by.has(s)) by.set(s, []); by.get(s).push(v); } };
    return () => {
      for (let turn = 0; turn < 2; turn++) {
        if (!by || !by.size) fill();
        while (by.size) { const ss = [...by.keys()], s = ss[rnd(ss.length)], l = by.get(s); let v = l.pop(); if (v === last && l.length) { l.unshift(v); v = l.pop(); } if (!l.length) by.delete(s);
          if (v === last && (by.size || !turn)) continue; const q = MAKE[g](v); if (q) { last = v; return q; } }
      }
      return null;
    };
  }

  // ---------- drawing ----------
  let ov = null, R = null, T = 0, was = 0, hist = false;
  const $ = (s) => ov.querySelector(s);
  const word = (k, c) => { const w = A.W[k]; return `<span class="w${c ? ' ' + c : ''}" style="font-family:qpc${w.p15},serif">${glyphs(k)}</span>`; };
  const ayah = (v) => wordsOf(v).map((k) => word(k)).join(' ');
  const loaded = (p) => [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'qpc' + p && f.status === 'loaded');
  async function fonts(q) {
    const ps = [...new Set([...q.vs.flatMap(wordsOf), ...(q.ks || [])].map((k) => A.W[k].p15))]; await Promise.all(ps.map(A.pageFont));
    for (const p of ps) if (!loaded(p)) { try { const f = new FontFace('qpc' + p, `url(fonts/p${String(p).padStart(3, '0')}.woff2)`); document.fonts.add(await f.load()); } catch (e) { return false; } }
    return true;
  }
  const clock = () => (A.teacher() ? '👩‍🏫 Teacher: no time limit' : `⏱️ ${mmss(left())} left today`);
  function build() {
    if (ov) return; css(); ov = document.createElement('div'); ov.id = 'quranGames'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', "Qur'an Games"); document.body.appendChild(ov);
    ov.addEventListener('click', click); ov.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') back(); });
  }
  const bar = (t) => `<div class="hd" role="banner"><button data-x="back" class="ib" aria-label="Back">‹</button><h1>${t}</h1><span class="clk">${clock()}</span></div>`;
  function menu() {
    R = null; known(); const out = !left(), b = own().b;
    if (!KN.length) { ov.innerHTML = bar("🎮 Qur'an Games") + `<div class="mn"><div class="card empty"><div class="big">📖✨</div><h2>No surahs here yet</h2><p>These games only use surahs and āyāt you know by heart. Here is how to add them:</p>
      <ol><li><b>Recite from memory.</b> Open <b>The Quran</b>, tap <b>Memorise</b>, turn on the microphone and recite. Every āyah you get right is added here.</li>
      <li><b>Tell the app what you know already.</b> In <b>The Quran</b>, open <b>Plan</b>, then <b>Hifdth</b>, and tap the surahs or juz you know.</li></ol><button class="go" data-x="close">OK</button></div></div>`; return; }
    const can = {}; for (const g in GAMES) can[g] = !!deck(g)();
    const why = { n: 'Learn a few āyāt in a row to play this one', w: `Learn ${3 - KS.length > 1 ? 3 - KS.length + ' more surahs' : 'one more surah'} to play this one`, g: 'Learn a few more āyāt to play this one' };
    ov.innerHTML = bar("🎮 Qur'an Games") + `<div class="mn">${out ? `<p class="done">That's your 10 minutes of games for today – come back tomorrow.</p>` : ''}
      <div class="gs">${Object.entries(GAMES).map(([k, G]) => `<button class="gm ${G.c}" data-g="${k}"${out || !can[k] ? ' disabled' : ''}><i>${G.i}</i><b>${G.t}</b><span>${can[k] ? G.d : why[k]}</span><small>🏆 Best this month: ${bestOf(k) || '–'}</small></button>`).join('')}</div>
      <p class="pts">✅ <b>${own().r}</b> right answer${own().r === 1 ? '' : 's'} so far. Every 5 right answers earn 1 point when your teacher approves it.</p>
      <section class="card"><h2>📖 Surahs in your games <em>${KS.length}</em></h2><div class="sl">${KS.map((x) => { const all = A.VC[x.s - 1]; return `<span><b lang="ar" dir="rtl">${A.AR[x.s - 1]}</b>${esc(A.NAMES[x.s - 1])}<small>${x.vs.length === all ? 'whole surah' : `${x.vs.length} of ${all} āyāt`}</small></span>`; }).join('')}</div>
      <p class="hint">Recite more from memory, or mark more surahs as known in Plan → Hifdth, and they are added here.</p></section></div>`;
    ov.scrollTop = 0;
  }
  async function start(g) {
    if (toRead() || !left()) return menu();
    known(); R = { g, n: 0, ok: 0, score: 0, next: deck(g), st: 'load' }; const r = R;
    ov.innerHTML = bar(GAMES[g].i + ' ' + GAMES[g].t) + `<div class="play ${GAMES[g].c}"><div class="top"><span class="qn"></span><span class="msg" role="status" aria-live="polite"></span><span class="sc">⭐ <b>0</b></span></div><div class="tb"><i></i></div><p class="ask"></p><div class="ay" dir="rtl" lang="ar"></div><div class="ops k${g}"></div></div>`;
    r.q = r.next(); r.f = r.q && fonts(r.q); show(r);
  }
  async function show(r) {
    if (R !== r) return; r.st = 'load'; if (!r.q) return menu();
    if (!(await r.f)) { if (R === r) { R = null; ov.innerHTML = bar("🎮 Qur'an Games") + `<div class="mn"><div class="card empty"><div class="big">📡</div><h2>The Qur'an letters couldn't load</h2><p>Check the internet, then try again.</p><button class="go" data-x="menu">OK</button></div></div>`; } return; }
    if (R !== r) return; const q = r.q, G = GAMES[r.g];
    $('.qn').textContent = `${r.n + 1} / ${ROUND}`; $('.msg').textContent = ''; $('.msg').className = 'msg';
    $('.ask').textContent = { n: 'Which āyah comes next?', w: 'Which surah is this from?', g: 'Which word is missing?' }[r.g];
    $('.ay').innerHTML = r.g === 'g' ? wordsOf(q.v).map((k) => (k === q.ans ? '<span class="gap" aria-label="missing word"></span>' : word(k))).join(' ') : ayah(q.v);
    $('.ops').innerHTML = q.opts.map((o, i) => `<button data-o="${i}" ${r.g === 'w' ? '' : 'dir="rtl" lang="ar"'}>${r.g === 'n' ? ayah(o) : r.g === 'w' ? `<b lang="ar" dir="rtl">${A.AR[o - 1]}</b><span>${esc(A.NAMES[o - 1])}</span>` : word(o)}</button>`).join('');
    fit(); r.left = G.s; r.st = 'ask'; was = performance.now();
    if (r.n + 1 < ROUND) { r.nq = r.next(); r.nf = r.nq && fonts(r.nq); }
  }
  function fit() {   // as big as the screen allows, always the whole āyah
    const p = $('.play'); if (!p) return; let z = Math.min(innerWidth >= 700 && innerHeight >= 700 ? 62 : 46, innerWidth / 11); p.style.setProperty('--z', z + 'px');
    while (z > 17 && p.scrollHeight > p.clientHeight + 1) { z -= 1.5; p.style.setProperty('--z', z + 'px'); }
  }
  addEventListener('resize', () => { if (ov && ov.classList.contains('on') && R) fit(); });
  function answer(i) {
    const r = R; if (!r || r.st !== 'ask') return; r.st = 'tell'; const q = r.q, good = i >= 0 && q.opts[i] === q.ans, m = $('.msg');
    ov.querySelectorAll('.ops button').forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.ans) b.classList.add('ok'); else if (j === i) b.classList.add('no'); else b.classList.add('dim'); });
    if (r.g === 'g') { const s = $('.gap'); if (s) s.outerHTML = word(q.ans, 'fill'); fit(); }
    if (good) { const p = 10 + Math.max(0, Math.floor(r.left)); r.ok++; r.score += p; save((x) => { x.r++; }); m.textContent = `✓ Correct! +${p}`; m.className = 'msg y'; $('.sc b').textContent = r.score; stars(ov.querySelector('.ops .ok')); }
    else { m.textContent = i < 0 ? "✗ Time's up" : '✗ Not quite'; m.className = 'msg n'; }
    r.wait = good ? 1.5 : 2.6;
  }
  function stars(el) {
    if (!el || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const b = el.getBoundingClientRect();
    for (let i = 0; i < 14; i++) { const s = document.createElement('span'), a = i / 14 * 6.283, d = 60 + rnd(70); s.className = 'star'; s.textContent = ['⭐', '🌟', '✨'][i % 3]; s.style.left = b.left + b.width / 2 + 'px'; s.style.top = b.top + b.height / 2 + 'px'; ov.appendChild(s);
      s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1.2) rotate(${rnd(180)}deg)`, opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => s.remove(); }
  }
  // one clock for everything: the question's bar, the pause after an answer and the day's 10 minutes. It stands still while the page is hidden
  function beat() {
    const now = performance.now(), dt = Math.min(1, (now - was) / 1000); was = now; const r = R;
    if (!r || document.hidden || r.st === 'load' || r.st === 'end') return;
    if (!A.teacher()) { r.day = (r.day || 0) + dt; if (r.day >= 0.5) { const d = r.day; r.day = 0; save((x) => { x.s = Math.min(LIMIT, x.s + d); }); $('.clk').textContent = clock(); $('.clk').classList.toggle('low', left() <= 60); if (!left()) return finish(true); } }
    if (r.st === 'ask') { r.left -= dt; const G = GAMES[r.g], i = $('.tb i'); i.style.width = Math.max(0, r.left / G.s * 100) + '%'; i.classList.toggle('low', r.left < 4); if (r.left <= 0) answer(-1); }
    else if (r.st === 'tell') { r.wait -= dt; if (r.wait <= 0) { r.n++; if (r.n >= ROUND) return finish(); r.q = r.nq; r.f = r.nf; show(r); } }
  }
  function keep(r) {   // the round's score, if it is the best this month
    const best = bestOf(r.g), hi = r.score > best; if (hi) save((x) => { x.b[r.g] = r.score; }); if (r.ok) A.changed(); return hi;
  }
  function finish(up) {
    const r = R; if (!r || r.st === 'end') return; const done = Math.min(ROUND, r.n + (r.st === 'tell' ? 1 : 0)), hi = keep(r); r.st = 'end';
    ov.innerHTML = bar(GAMES[r.g].i + ' ' + GAMES[r.g].t) + `<div class="mn"><div class="card end"><div class="big">${r.ok >= 8 ? '🌟🌟🌟' : r.ok >= 5 ? '🌟🌟' : '🌟'}</div>${hi ? '<p class="hi">🏆 New high score!</p>' : ''}<h2 class="score">${r.score}</h2><p class="of"><b>${r.ok}</b> right out of ${up ? done : ROUND}</p>
      ${up ? `<p class="done">That's your 10 minutes of games for today – come back tomorrow.</p>` : `<p class="hint">${r.ok >= 8 ? 'Mashaa Allah, excellent!' : r.ok >= 5 ? 'Well done, keep revising!' : 'Good try! Revise your surahs and play again.'}</p>`}
      <div class="row">${up ? '' : `<button class="go" data-g="${r.g}">Play again</button>`}<button class="go alt" data-x="menu">Other games</button></div></div></div>`;
    if (hi) stars($('.score')); ov.scrollTop = 0;
  }
  function leave() { if (R && R.st !== 'end') keep(R); R = null; }   // left in the middle: what was won is kept
  function click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.o != null) return answer(+b.dataset.o);
    if (b.dataset.g) return start(b.dataset.g);
    if (b.dataset.x === 'menu') { leave(); menu(); } else if (b.dataset.x === 'back') back(); else if (b.dataset.x === 'close') close();
  }
  function back() { if (R) { leave(); menu(); } else close(); }
  function shut() { leave(); clearInterval(T); T = 0; if (ov) { ov.classList.remove('on'); ov.innerHTML = ''; } if (window.hubRefill) window.hubRefill(); }
  function close() { shut(); if (hist) { hist = false; try { history.back(); } catch (e) {} } }
  addEventListener('popstate', (e) => { if (!ov || !ov.classList.contains('on')) return; e.stopImmediatePropagation(); if (R) { leave(); menu(); try { history.pushState({ qgm: 1 }, ''); } catch (x) {} } else { hist = false; shut(); } }, true);   // the phone's Back button
  function open() {
    if (toRead()) return false; A.stop(); build(); ov.classList.add('on'); menu(); was = performance.now(); if (!T) T = setInterval(beat, 100);
    if (!hist) { try { history.pushState({ qgm: 1 }, ''); hist = true; } catch (e) {} } return true;
  }
  window.QuranGames = { open, own };
  return { own };
}

function css() {
  if (document.getElementById('qgmCss')) return; const s = document.createElement('style'); s.id = 'qgmCss';
  s.textContent = `
#quranGames{position:fixed;inset:0;z-index:100002;display:none;flex-direction:column;overflow:auto;color:#16324f;color-scheme:light;background:radial-gradient(circle at 12% 8%,#fff8 0 60px,transparent 62px),radial-gradient(circle at 88% 16%,#fff7 0 44px,transparent 46px),linear-gradient(#4db8f5,#a9e2fb 55%,#d5f5c9);font-family:'Baloo 2',Nunito,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-tap-highlight-color:transparent}
#quranGames.on{display:flex}
#quranGames .mn>*{max-width:100%}#quranGames section{display:block}
#quranGames *{box-sizing:border-box}
#quranGames button{font:inherit;color:inherit;border:0;cursor:pointer;min-height:44px}
#quranGames .hd{flex:none;position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:max(8px,env(safe-area-inset-top)) 12px 8px;background:#0d3b78;color:#fff;box-shadow:0 3px 10px #0004}
#quranGames .hd h1{flex:1;min-width:0;margin:0;font:800 clamp(16px,4.6vw,22px)/1.15 'Baloo 2',Nunito,system-ui,sans-serif}
#quranGames .ib{flex:none;width:44px;height:44px;border-radius:50%;background:#fff3;color:#fff;font-size:28px;line-height:1;padding:0 0 4px}
#quranGames .clk{flex:none;background:#ffd75e;color:#3b2a00;border-radius:99px;padding:6px 12px;font-weight:800;font-size:clamp(12.5px,3.4vw,16px);font-variant-numeric:tabular-nums;white-space:nowrap}
#quranGames .clk.low{background:#d32f2f;color:#fff}
#quranGames .mn{width:min(100%,900px);margin:0 auto;padding:16px 14px max(24px,env(safe-area-inset-bottom))}
#quranGames .gs{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
#quranGames .gm{display:grid;grid-template-columns:auto 1fr;column-gap:12px;align-items:center;text-align:left;padding:14px;border-radius:22px;color:#fff;box-shadow:0 6px 0 #0003,inset 0 3px 0 #fff5;transition:transform .12s}
#quranGames .gm:active{transform:translateY(4px)}
#quranGames .gm i{grid-row:1/4;font-style:normal;font-size:38px;width:64px;height:64px;display:grid;place-items:center;background:#fff;border-radius:18px}
#quranGames .gm b{font-size:20px;line-height:1.15}#quranGames .gm span{font-size:15px;line-height:1.25;font-weight:600}#quranGames .gm small{font-size:14px;font-weight:700}
#quranGames .o{--c:#c2410c;--l:#fff1e2}#quranGames .g{--c:#0b7a4b;--l:#e4f8ea}#quranGames .p{--c:#b3176b;--l:#ffe8f4}
#quranGames .gm{background:var(--c)}#quranGames .gm[disabled]{filter:saturate(.35);opacity:.8;cursor:default}
#quranGames .card{background:#fff;border-radius:22px;padding:16px;margin-top:14px;box-shadow:0 4px 14px #0002}
#quranGames h2{margin:0 0 10px;font-size:20px;line-height:1.2}#quranGames h2 em{font-style:normal;background:#0d3b78;color:#fff;border-radius:99px;padding:1px 10px;font-size:15px}
#quranGames .sl{display:flex;flex-wrap:wrap;gap:8px;max-height:46vh;overflow:auto}
#quranGames .sl span{background:#eaf6ff;border-radius:14px;padding:6px 12px;font-weight:700;font-size:15px;line-height:1.25;text-align:center}
#quranGames .sl b{display:block;font:700 20px/1.6 Amiri,serif;color:#0b5d3b}#quranGames .sl small{display:block;font-size:12.5px;font-weight:600;color:#44607a}
#quranGames .pts{background:#fffbe6;border-radius:16px;padding:10px 14px;margin:14px 0 0;font-size:16px;line-height:1.35}
#quranGames .hint{margin:12px 0 0;font-size:15px;line-height:1.4;color:#44607a}
#quranGames .done{background:#0d3b78;color:#fff;border-radius:16px;padding:12px 16px;margin:0 0 14px;font-weight:800;font-size:17px;line-height:1.35;text-align:center}
#quranGames .empty,#quranGames .end{max-width:560px;margin:14px auto 0;text-align:center}
#quranGames .empty ol{text-align:left;padding-left:24px;line-height:1.45;font-size:16px}#quranGames .empty li{margin:10px 0}
#quranGames .big{display:block;width:100%;text-align:center;font-size:52px;line-height:1.2}
#quranGames .score{font-size:72px;line-height:1;margin:6px 0;color:#0b7a4b;font-weight:900}#quranGames .of{font-size:20px;margin:4px 0 12px}
#quranGames .hi{display:inline-block;margin:4px 0;background:#ffd75e;color:#3b2a00;border-radius:99px;padding:6px 18px;font-weight:900;font-size:20px}
#quranGames .row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px}
#quranGames .go{background:#0b7a4b;color:#fff;border-radius:99px;padding:12px 26px;font-weight:800;font-size:18px;box-shadow:0 4px 0 #0003}#quranGames .go.alt{background:#0d3b78}
#quranGames .play{flex:1 1 0;min-height:0;overflow:auto;width:min(100%,860px);margin:0 auto;padding:10px 12px max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}
#quranGames .top{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px;min-height:38px}
#quranGames .top .qn,#quranGames .top .sc{flex:none;background:#fff;border-radius:99px;padding:5px 12px;font-variant-numeric:tabular-nums}
#quranGames .msg{flex:1;text-align:center;border-radius:99px;padding:5px 8px;font-size:clamp(15px,4.4vw,19px);white-space:nowrap}
#quranGames .msg.y{background:#0b7a4b;color:#fff}#quranGames .msg.n{background:#b3261e;color:#fff}
#quranGames .tb{flex:none;height:14px;border-radius:99px;background:#fff9;overflow:hidden;box-shadow:inset 0 1px 3px #0003}
#quranGames .tb i{display:block;height:100%;width:100%;border-radius:99px;background:var(--c)}#quranGames .tb i.low{background:#d32f2f}
#quranGames .ask{margin:0;text-align:center;font-weight:800;font-size:clamp(17px,4.8vw,22px)}
#quranGames .ay{background:#fffdf3;border:3px solid var(--c);border-radius:20px;padding:.25em .4em;text-align:center;font-size:var(--z);line-height:1.75;color:#111}
#quranGames .w{display:inline-block;white-space:nowrap;padding:0 .04em}
#quranGames .gap{display:inline-block;vertical-align:middle;width:2.6em;height:1.25em;border:3px dashed var(--c);border-radius:12px;background:var(--l)}
#quranGames .fill{color:#0b7a4b}
#quranGames .ops{display:grid;gap:10px}
#quranGames .ops button{background:#fff;border:3px solid transparent;border-radius:18px;padding:6px 10px;box-shadow:0 4px 0 #0002;font-size:calc(var(--z)*.86);line-height:1.6;color:#111;text-align:center}
#quranGames .ops button:hover:not(:disabled){border-color:var(--c)}#quranGames button:focus-visible{outline:3px solid #0d3b78;outline-offset:2px}
#quranGames .ops button:disabled{cursor:default}
#quranGames .ops .ok{background:#c9f2d3!important;border-color:#0b7a4b!important}#quranGames .ops .no{background:#ffd6d2!important;border-color:#b3261e!important}#quranGames .ops .dim{opacity:.55}
#quranGames .kw b{display:block;font:700 max(24px,calc(var(--z)*.72))/1.5 Amiri,serif;color:#0b5d3b}#quranGames .kw span{font:800 18px/1.2 'Baloo 2',Nunito,system-ui,sans-serif}
#quranGames .kg{grid-template-columns:1fr 1fr}
@media (min-width:700px){#quranGames .kw{grid-template-columns:repeat(3,1fr)}#quranGames .kg{grid-template-columns:repeat(4,1fr)}#quranGames .kw button{padding:16px 10px}#quranGames .play{padding-top:18px;gap:16px}}
@media (max-height:500px){#quranGames .hd{padding:max(3px,env(safe-area-inset-top)) 10px 3px}#quranGames .ib{height:40px;width:40px;min-height:40px}#quranGames .play{padding:5px 10px;gap:6px;width:100%}#quranGames .ask{font-size:16px;line-height:1.2}#quranGames .top{min-height:30px;font-size:15px}#quranGames .top>*{padding-top:3px!important;padding-bottom:3px!important}#quranGames .tb{height:8px}#quranGames .ay{padding:0 .4em;line-height:1.6}#quranGames .ops{gap:7px}#quranGames .ops button{padding:2px 8px;line-height:1.45}#quranGames .kn{grid-template-columns:repeat(3,1fr)}#quranGames .kw{grid-template-columns:repeat(3,1fr)}#quranGames .kg{grid-template-columns:repeat(4,1fr)}}
#quranGames .star{position:fixed;z-index:9;font-size:24px;pointer-events:none}
`; document.head.appendChild(s);
}
