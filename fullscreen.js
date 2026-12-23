/* Qaaidah and Bridge pages: full screen (the browser's own bar at the top goes away). Browsers only allow it after a tap,
   so every tap puts it back if it was left (another page, the back gesture, a phone call). */
(function () {
  function full() {
    var d = document, e = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) return;
    if (matchMedia('(display-mode: fullscreen)').matches || navigator.standalone) return;
    try { var r = (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' }); if (r && r.catch) r.catch(function () {}); } catch (x) {}
  }
  addEventListener('pointerup', full, { capture: true });
  addEventListener('keydown', full, { capture: true, once: true });
})();