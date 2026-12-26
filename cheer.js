/* Passing: the teacher's stamp comes down with a thump, then a congratulations sound and confetti.
   Used by duaas/heart.js (sound, confetti) and learn/index.html (the whole window). Call Cheer.sound.ready() inside a tap first. */
window.Cheer = (function () {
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
  function confetti(c) {
    const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, C = ['#f7a833', '#a41930', '#19528e', '#1f8a4c', '#ffd76a', '#5cb8ff'], A = Array.from({ length: 130 }, () => ({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.42, u: (Math.random() - 0.5) * 15, v: -5 - Math.random() * 13, r: Math.random() * 6, w: 6 + Math.random() * 8, c: C[Math.floor(Math.random() * C.length)] })); let t = 0;
    const f = () => { if (!c.isConnected || t++ > 260) return x.clearRect(0, 0, W, H); x.clearRect(0, 0, W, H); for (const p of A) { p.v += 0.28; p.u *= 0.99; p.x += p.u; p.y += Math.min(p.v, 5); p.r += 0.12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); x.restore(); } requestAnimationFrame(f); }; setTimeout(f, 700);
  }
  const css = `#chWin{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;overflow:auto;padding:18px;background:rgba(14,28,52,.82);font-family:Lexend,system-ui,sans-serif}#chWin canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
#chWin>div{position:relative;box-sizing:border-box;width:min(460px,100%);padding:26px 22px 22px;border-radius:24px;background:#fff;color:#15243f;text-align:center;animation:chUp .4s}#chWin h2{margin:0 0 4px;font:600 27px/1.25 Lexend,system-ui,sans-serif;color:#19528e;text-wrap:balance}#chWin p{margin:8px auto;font-size:18px;line-height:1.45;text-wrap:balance}#chWin .t{color:#475670;font-size:16px}
#chWin .s{position:relative;z-index:3;width:min(340px,96%);height:auto;aspect-ratio:960/699;object-fit:contain;margin:0 auto 10px;display:block;transform:rotate(-5deg);animation:chStamp .5s .45s backwards}#chWin .s.on{animation:none}.chRow{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px}.chRow button{min-height:48px;padding:8px 20px;border:0;border-radius:14px;background:#dce9f7;color:#19528e;font:600 17px Lexend,system-ui,sans-serif;cursor:pointer}.chRow button.p{background:#f7a833;color:#2b1a00}.chRow button:focus-visible{outline:3px solid #19528e;outline-offset:2px}
@keyframes chUp{from{transform:translateY(40px);opacity:0}}@keyframes chStamp{0%{transform:scale(3) rotate(12deg);opacity:0;animation-timing-function:cubic-bezier(.6,0,.9,.6)}44%{transform:scale(.93) rotate(-5deg);opacity:1}100%{transform:scale(1) rotate(-5deg);opacity:1}}@media(max-height:560px){#chWin>div{padding:12px 18px;width:min(640px,100%)}#chWin .s{width:min(230px,60%)}}
@media(prefers-reduced-motion:reduce){#chWin *{animation-duration:.01s!important}}`;
  // { title, text, small, stamp, buttons: [[label, what it does], …] }: words are plain text
  function win(o) {
    if (!document.getElementById('chCss')) { const s = document.createElement('style'); s.id = 'chCss'; s.textContent = css; document.head.appendChild(s); }
    const old = document.getElementById('chWin'); if (old) old.remove();
    const w = document.createElement('div'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; w.id = 'chWin'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Passed');
    w.innerHTML = '<canvas></canvas><div><img class="s" alt="Your teacher’s stamp"><h2></h2><p class="m"></p><p class="t"></p><div class="chRow"></div></div>';
    const $ = (x) => w.querySelector(x); $('h2').textContent = o.title; $('.m').textContent = o.text; $('.t').textContent = o.small || ''; $('.s').src = o.stamp;
    o.buttons.forEach(([t, f], i) => { const b = document.createElement('button'); b.textContent = t; if (!i) b.className = 'p'; b.onclick = () => { w.remove(); f(); }; $('.chRow').appendChild(b); });
    $('.s').addEventListener('animationstart', () => { const hit = calm ? 10 : 220; Thud.play(hit); try { if (navigator.vibrate) setTimeout(() => navigator.vibrate(60), hit); } catch (e) {} }, { once: true });
    // the stamp's picture is ready before the window opens, and stays put once it has landed whatever the phone does with the animation
    const im = $('.s'); let open = false; im.addEventListener('animationend', () => im.classList.add('on'));
    const show = () => { if (open) return; open = true; document.body.appendChild(w); $('.chRow button').focus({ preventScroll: true }); if (!calm) confetti($('canvas')); setTimeout(() => im.classList.add('on'), 1300); };
    let again = 0; im.onerror = () => { if (!again++ && !/^data:/.test(o.stamp)) im.src = o.stamp + '?r=' + Date.now(); };
    setTimeout(show, 1500); (im.decode ? im.decode() : Promise.resolve()).then(show, () => setTimeout(show, 400));
  }
  return { sound: Thud, confetti, win };
})();
