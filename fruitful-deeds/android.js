/* Android extras: offline cache, install button, back button, keep the screen on in lessons. */
(() => {
  // 1. Offline cache so the app opens instantly and works without signal (Firebase also keeps its own offline copy).
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => { }));
    // A home-screen app can stay open for days: look for a new version whenever it is opened again, and change over to it.
    // Straight away if it has only just been opened and nothing is being done; otherwise there is a button to press.
    const SW = navigator.serviceWorker, had = !!SW.controller; let seen = Date.now(), gone = false;
    const look = () => SW.getRegistration().then(r => r && r.update()).catch(() => { });
    const busy = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") || !!document.querySelector("#finale.show,#ov.show,#detail.show,#sheet.show,.modal-bg") || document.body.classList.contains("fs");
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { seen = Date.now(); look(); } });
    setInterval(look, 30 * 60000);
    SW.addEventListener("controllerchange", () => {
      if (!had || gone) return; gone = true;
      if (Date.now() - seen < 15000 && !busy()) { location.reload(); return; }
      const b = document.createElement("button"); b.type = "button"; b.id = "newVer"; b.textContent = "🔄 New version ready. Tap to update";
      b.style.cssText = "position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:10080;border:0;border-radius:999px;padding:13px 22px;background:#5b1f99;color:#fff;font:800 16px/1.2 system-ui,sans-serif;box-shadow:0 6px 20px #0006;cursor:pointer;white-space:nowrap";
      b.onclick = () => location.reload(); document.body.appendChild(b);
    });
  }

  // 2. Install support for the Admin page's "Install the app on this device" card.
  let deferred = null;
  const ICO = `<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v7.5M8.8 11.5L12 14.7l3.2-3.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 18.6h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const drop = () => document.querySelectorAll(".installbtn,#ninst").forEach(b => b.remove());
  const show = () => { }; // the install button now lives only on the Admin page

  addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); deferred = e;
    show(() => NI.run()); NI.onchange && NI.onchange();
  });
  addEventListener("appinstalled", () => { drop(); deferred = null; NI.got = true; NI.onchange && NI.onchange(); });
  // Used by the Admin page's "Install the app on this device" card.
  const iosTip = () => { const t = document.querySelector(".toast"), msg = "To install: tap the Share button (square with an arrow) at the top, then “Add to Home Screen”."; if (t) { t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 6000); } else alert(msg); };
  const NI = window.SchlInstall = {
    state: () => (standalone() || NI.got) ? "done" : deferred ? "ready" : ios ? "ios" : "wait",
    run: async () => { if (deferred) { deferred.prompt(); try { const c = await deferred.userChoice; if (c && c.outcome === "accepted") { drop(); NI.got = true; } } catch (x) { } deferred = null; NI.onchange && NI.onchange(); } else if (ios) iosTip(); },
    onchange: null
  };
  // iPad / iPhone: Safari has no install prompt, so the icon explains the two taps instead.
  if (ios && !standalone() && location.protocol === "https:") addEventListener("load", () => show(iosTip));

  // 3. Android back button: close what is open, then go back to the Class page, then leave the app.
  const arm = () => { try { history.pushState({ schl: 1 }, "", location.href); } catch (e) { } };
  addEventListener("load", arm);
  addEventListener("popstate", () => {
    const $ = s => document.querySelector(s);
    const A = window.APP || {};
    if ($("#finale.show")) { $("#finx")?.click(); return arm(); }
    if ($("#ov.show")) { $("#ov").click(); return arm(); }
    if ($("#detail.show")) { $("#detail").classList.remove("show"); return arm(); }
    if ($("#sheet.show")) { $("#sheet").classList.remove("show"); return arm(); }
    if (document.body.classList.contains("fs")) { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); return arm(); }
    if (window.schlNavBack && window.schlNavBack()) { return arm(); }
    if (A.go && A.page && A.page !== "class" && !A.parent) { A.go("class"); return arm(); }
    // On the Class page: the next back press leaves the app.
  });

  // 4. Keep the screen awake while the Class page is showing (tablet on the desk during a lesson).
  let lock = null;
  async function wake() {
    const want = document.visibilityState === "visible" && document.body.classList.contains("cls");
    try {
      if (want && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); }
      else if (!want && lock) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }
  document.addEventListener("visibilitychange", wake);
  new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();
