/* The owner's secret 🎙 buttons on the lesson pages. Nothing at all is added for anybody else: the signed-in email is compared, as a SHA-256
   fingerprint, with SCHOOL.ownerHash. (The recorder itself asks the database who is signed in, and the database rules refuse everyone else.) */
(function () {
  'use strict';
  var J = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, S = window.SCHOOL || {}, HERE = document.currentScript.src;
  var hex = function (alg, t) { return crypto.subtle.digest(alg, new TextEncoder().encode(t)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); };
  // the owner is signed in on this device: as a teacher in SchoolTilaawah, or in Fruitful Deeds (which leaves the fingerprint in la.recOwn until they sign out)
  window.RecOwn = function () {
    if (!S.ownerHash || !window.crypto || !crypto.subtle) return Promise.resolve(false); if (J('la.recOwn') === S.ownerHash) return Promise.resolve(true);
    var m = ''; try { var t = ((J('la.fbS') || {}).tch || {}).id.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); m = String(JSON.parse(atob(t)).email || '').trim().toLowerCase(); } catch (e) {}
    return m ? hex('SHA-256', m).then(function (h) { return h === S.ownerHash; }) : Promise.resolve(false);
  };
  window.RecOwn.hash = function (m) { return hex('SHA-256', String(m || '').trim().toLowerCase()); };
  var KIND = document.currentScript.dataset.book; if (!KIND) return;
  window.RecOwn().then(function (yes) { if (yes && !J('la.micOff')) begin(); }).catch(function () {});

  function begin() {
    var st = document.createElement('style'); st.textContent = '.recMic{position:absolute;z-index:6;display:grid;place-items:center;width:26px;height:26px;padding:0;border:2px solid #fff;border-radius:50%;background:#7b2fbe;box-shadow:0 1px 4px #0006;cursor:pointer;font-size:0;-webkit-tap-highlight-color:transparent}.recMic svg{width:14px;height:14px;fill:#fff;pointer-events:none}.recMic.has{background:#1f8a4c}.recMic:focus-visible{outline:3px solid #f2b632}.recMic.in{position:static;display:inline-grid;vertical-align:middle;margin:4px;width:34px;height:34px}.recMic.in svg{width:18px;height:18px}.recMic.lab{position:static;display:flex;align-items:center;justify-content:center;gap:10px;width:fit-content;max-width:100%;height:auto;margin:8px auto 14px;padding:7px 16px 7px 10px;border:2px dashed #7b2fbe;border-radius:12px;background:#f7f0ff;color:#4e1a80;box-shadow:none;font:600 15px/1.25 Lexend,system-ui,sans-serif;text-align:left}.recMic.lab svg{flex:none;width:30px;height:30px;padding:6px;border-radius:50%;background:#7b2fbe}.recMic.lab.has{border-color:#1f8a4c;background:#eefaf2;color:#175c33}.recMic.lab.has svg{background:#1f8a4c}.recMic.lab small{display:block;font-weight:400;font-size:12.5px;opacity:.85}.recRel{position:relative}.recMic.co{left:3px;top:3px}'
      + '#recBox{position:fixed;inset:0;z-index:2147483000;background:rgba(20,8,40,.6);display:flex;align-items:center;justify-content:center}#recBox[hidden]{display:none}#recBox>div{position:relative;width:min(480px,100vw);height:min(720px,100dvh);background:#f6f0ff;border-radius:20px;overflow:hidden;box-shadow:0 12px 50px #000a}#recBox iframe{width:100%;height:100%;border:0}#recBox button{position:absolute;right:10px;top:10px;z-index:2;width:44px;height:44px;border:0;border-radius:50%;background:#4a1580;color:#fff;font:700 20px system-ui;cursor:pointer}@media(max-width:520px){#recBox>div{border-radius:0;height:100dvh}}';
    document.head.appendChild(st);
    var make = function (id, cls) { var b = document.createElement('span'); b.className = 'recMic ' + (cls || ''); b.dataset.rec = id; b.setAttribute('role', 'button'); b.tabIndex = 0; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm7-4a7 7 0 0 1-6 6.9V22h-2v-4.1A7 7 0 0 1 5 11h2a5 5 0 0 0 10 0z"/></svg>'; paint(b); return b; };
    var paint = function (b) { var i = b.dataset.rec, has = !!(window.Live && Live.at(i.slice(0, 2), i.slice(3))); b.classList.toggle('has', has); b.title = has ? 'Recorded by you. Record it again' : 'Record this'; var tx = b.querySelector('.tx'); if (tx) tx.innerHTML = (has ? '✓ Your recording is live. Record again' : 'Record and upload your voice') + '<small>Only you can see this</small>'; b.setAttribute('aria-label', b.title); };
    var all = function () { document.querySelectorAll('.recMic').forEach(paint); };
    if (window.Live) Live.on(all);
    // ---- the recorder, in a window over the page ----
    var box = null, fr = null, was = null;
    var open = function (id) {
      was = document.activeElement; document.querySelectorAll('audio').forEach(function (a) { a.pause(); }); if (window.RecStop) window.RecStop();
      if (!box) { box = document.createElement('div'); box.id = 'recBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Record'); box.innerHTML = '<div><button aria-label="Close">✕</button></div>'; fr = document.createElement('iframe'); fr.allow = 'microphone; autoplay'; fr.title = 'Recorder'; fr.src = new URL('recordings/#one=' + id, HERE).href; box.firstChild.appendChild(fr); document.body.appendChild(box); box.onclick = function (e) { if (e.target === box || e.target.tagName === 'BUTTON') close(); }; }
      else fr.contentWindow.postMessage({ recOpen: id }, location.origin);
      box.hidden = false; setTimeout(function () { fr.focus(); }, 50);
    };
    var close = function () { if (!box || box.hidden) return; fr.contentWindow.postMessage({ recOpen: '' }, location.origin); box.hidden = true; if (was && was.focus) was.focus({ preventScroll: true }); };
    addEventListener('message', function (e) { if (e.origin !== location.origin || !fr || e.source !== fr.contentWindow || !e.data) return; if (e.data.recClose) close(); if (e.data.recIds && window.Live && Live.set) { var y = scrollY; Live.set(e.data.recIds, e.data.t); all(); scrollTo(0, y); } });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    // the buttons sit on things that can be tapped themselves, so their taps are taken first
    ['click', 'keydown'].forEach(function (t) { document.addEventListener(t, function (e) { var b = e.target.closest && e.target.closest('.recMic'); if (!b || (t === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); e.stopImmediatePropagation(); open(b.dataset.rec); }, true); });
    // ---- where they go ----
    if (KIND === 'qd') { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (!x.isIntersecting) return; io.unobserve(x.target); x.target.querySelectorAll('.hs').forEach(function (h) { var b = make('qd_' + h.dataset.k); b.style.left = 'calc(' + h.style.left + ' - 7px)'; b.style.top = 'calc(' + h.style.top + ' - 7px)'; x.target.appendChild(b); }); }); }, { rootMargin: '600px' }); document.querySelectorAll('.page').forEach(function (p) { io.observe(p); }); return; }
    if (KIND === 'br') { document.querySelectorAll('.cell').forEach(function (c) { c.classList.add('recRel'); c.appendChild(make('br_' + c.dataset.k, 'co')); }); return; }
    var add = function () {
      if (KIND === 'du') document.querySelectorAll('.a[data-r]:not([data-m])').forEach(function (a) { a.dataset.m = 1; var b = make('du_' + a.dataset.r, 'lab'); b.insertAdjacentHTML('beforeend', '<span class="tx"></span>'); paint(b); a.after(b); });
      else document.querySelectorAll('[data-say]:not([data-m])').forEach(function (a) { a.dataset.m = 1; var c = a.dataset.say.replace(/[….]+/g, ' ').trim(); if (!/[\u0600-\u06FF]/.test(c) || /[A-Za-z]/.test(c)) return; hex('SHA-1', c).then(function (h) { a.classList.add('recRel'); a.appendChild(make('ar_' + h.slice(0, 12), 'co')); }); });
    };
    add(); new MutationObserver(add).observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
  }
})();
