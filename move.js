/* Quick, smooth movement between pages (with move.css).
   mvIn(element or list, back): slides in what has just been drawn. A shallower address (the menu) counts as going back. */
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  window.mvIn = function (els, back) {
    if (!els || (still && still.matches) || !Element.prototype.animate) return;
    [].concat(els).forEach(function (el, i) {
      if (!el) return;
      if (el._mv) el._mv.cancel();
      el._mv = el.animate([{ opacity: 0, transform: 'translateX(' + (back ? -32 : 32) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 35, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      var h = document.documentElement; h.style.overflowX = 'clip'; clearTimeout(window._mvT); window._mvT = setTimeout(function () { h.style.overflowX = ''; }, 420);   // no sideways scroll bar while it slides
    });
  };
  function deep(u) { return new URL(u).pathname.replace(/index\.html$/, '').split('/').length; }
  addEventListener('pagereveal', function (e) {
    var a = window.navigation && navigation.activation; if (!e.viewTransition) return;
    e.viewTransition.ready.catch(function () {});
    try { if (a && a.from && e.viewTransition.types && deep(a.entry.url) < deep(a.from.url)) e.viewTransition.types.add('back'); } catch (x) {}
  });
})();
