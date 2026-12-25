/* Keeps the app up to date by itself. A home-screen app can stay open in the phone's memory for days, still showing an old page: whenever it is
   opened again it looks for a new version and changes over, straight away if nothing is being done, otherwise with a button to press. */
(function () {
  var SW = navigator.serviceWorker; if (!SW || location.protocol !== 'https:' && location.hostname !== 'localhost') return;
  var had = !!SW.controller, seen = Date.now(), last = 0, gone = false;
  var look = function () { if (!navigator.onLine || Date.now() - last < 20000) return; last = Date.now(); SW.getRegistration().then(function (r) { return r && r.update(); }).catch(function () {}); };
  // reading, reciting, recording, playing, typing or a celebration: never interrupted
  var busy = function () { var a = document.activeElement; return /^(INPUT|TEXTAREA|SELECT)$/.test(a ? a.tagName : '') || !!document.querySelector('#mic.on,#mic.starting,#recBtn.on,#rdBtn.on,.hv,#hvWin,#recBox:not([hidden]),#qg.open,.sheet.open,.pl.on') || Array.prototype.some.call(document.querySelectorAll('audio,video'), function (m) { return !m.paused; }); };
  addEventListener('pageshow', look); document.addEventListener('visibilitychange', function () { if (!document.hidden) { seen = Date.now(); look(); } }); setInterval(function () { if (!document.hidden) look(); }, 20 * 60000);
  SW.addEventListener('controllerchange', function () {
    if (!had) { had = true; return; } if (gone) return; gone = true;
    if (Date.now() - seen < 15000 && !busy()) { location.reload(); return; }
    var b = document.createElement('button'); b.type = 'button'; b.id = 'newVer'; b.textContent = '🔄 New version ready. Tap to update';
    b.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147482000;border:0;border-radius:999px;padding:13px 22px;background:#19528e;color:#fff;font:600 16px/1.2 Lexend,system-ui,sans-serif;box-shadow:0 6px 20px #0006;cursor:pointer;white-space:nowrap';
    b.onclick = function () { location.reload(); }; document.body.appendChild(b);
  });
})();
