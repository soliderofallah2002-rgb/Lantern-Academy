/* Keep the screen on while SchoolTilaawah is open (Qur'an, Qaaidah, Bridge): no dimming or locking mid-recitation.
   The browser drops the lock when the page is hidden, so it is asked for again when it comes back. */
(function () {
  if (!('wakeLock' in navigator)) return;
  var lock = null;
  function on() {
    if (document.visibilityState !== 'visible' || lock) return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () {});
  }
  document.addEventListener('visibilitychange', on);
  addEventListener('pointerup', on, { capture: true });   // some phones only allow it after a tap
  on();
})();
