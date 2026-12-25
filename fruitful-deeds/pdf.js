/* PDF reports for the As-Suffa Institute tracker (jsPDF, loaded from the artifact's own files) */
window.PDF = (() => {
  const A = window.APP, N = window.SCHL, R = window.ART;
  const PUR = [106, 27, 154], PINK = [194, 24, 91], ORG = [255, 143, 0], GREY = [110, 96, 128];
  const ready = () => { if (!window.jspdf) { A.toast("The PDF maker is still loading. Try again in a moment."); return null; } return new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true }); };
  const cache = {};
  function fruitPNG(key, px = 160) {
    if (cache[key]) return Promise.resolve(cache[key]);
    return new Promise(res => {
      const svg = R.fruit(key).replace("<svg ", `<svg width="${px}" height="${px}" `);
      const img = new Image(); img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = px; c.getContext("2d").drawImage(img, 0, 0, px, px); res(cache[key] = c.toDataURL("image/png")); };
      img.onerror = () => res(null); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }
  const logo = () => (A.brand?.logoAt && /^data:image\/png/.test(A.brand.logo || '') ? A.brand.logo : A.defLogo || null);
  function header(doc, title, sub) {
    const w = doc.internal.pageSize.getWidth();
    for (let i = 0; i < 40; i++) { const t = i / 39, c = t < .5 ? PUR.map((v, k) => v + (PINK[k] - v) * t * 2) : PINK.map((v, k) => v + (ORG[k] - v) * (t - .5) * 2); doc.setFillColor(...c); doc.rect(w * i / 40, 0, w / 40 + .3, 24, "F"); }
    const lg = A.defLogoW || A.brand?.logoW; let tx = 10; if (lg) { try { const ip = doc.getImageProperties(lg), w = Math.min(42, 20 * ip.width / ip.height), h = w * ip.height / ip.width; doc.addImage(lg, "PNG", 6, 12 - h / 2, w, h, "logoW"); tx = 6 + w + 5; } catch (e) { } }
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.text("As-Suffa Institute Quraan and behaviour tracker", tx, 10);
    doc.setFontSize(11); doc.setFont("helvetica", "normal"); doc.text(title + (sub ? "  ·  " + sub : ""), tx, 17);
    doc.setTextColor(40, 24, 64); return 32;
  }
  const out = (doc, name) => A.save(name, doc.output("blob"));
  // ---- view a PDF on screen (pdf.js draws each page), with a button to save it
  const addScript = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Could not load " + src)); document.head.appendChild(s); });
  async function pdfLib() {
    if (!window.pdfjsWorker) await addScript("vendor/pdf.worker.min.js");
    if (!window.pdfjsLib) await addScript("vendor/pdf.min.js");
    try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdf.worker.min.js"; } catch (e) {}
    return window.pdfjsLib; }
  async function view(doc, name, title) {
    const old = document.getElementById("pdfview"); if (old) old.remove();
    const ov = document.createElement("div"); ov.id = "pdfview";
    ov.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(40,24,64,.94);display:flex;flex-direction:column";
    ov.innerHTML = `<div style="display:flex;gap:8px;align-items:center;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top));background:#5b2a9e;color:#fff;flex-wrap:wrap">
      <b style="flex:1;min-width:140px;font:700 17px system-ui,sans-serif">${A.esc ? A.esc(title || name) : (title || name)}</b><span id="pvn" style="font:14px system-ui,sans-serif;opacity:.85"></span>
      <button class="btn" id="pvsave" style="padding:6px 12px;font-size:14px">⬇️ Save as PDF</button><button class="btn" id="pvx" style="padding:6px 12px;font-size:14px">✕ Close</button></div>
      <div id="pvpages" style="flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 8px 40px;display:flex;flex-direction:column;align-items:center;gap:14px"><div style="color:#fff;font:16px system-ui,sans-serif;margin-top:20vh">Getting the reports ready…</div></div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); removeEventListener("keydown", key); }, key = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", key); ov.querySelector("#pvx").onclick = close;
    ov.querySelector("#pvsave").onclick = () => out(doc, name);
    const box = ov.querySelector("#pvpages");
    let pdf; try { const lib = await pdfLib(); pdf = await lib.getDocument({ data: new Uint8Array(doc.output("arraybuffer")), isEvalSupported: false }).promise; }
    catch (e) { box.innerHTML = `<div style="color:#fff;font:16px system-ui,sans-serif;margin-top:20vh;text-align:center">These reports can't be shown here (${String(e.message || e).replace(/[<&]/g, "")}).<br>Press <b>Save as PDF</b> instead.</div>`; return; }
    box.innerHTML = ""; ov.querySelector("#pvn").textContent = `${pdf.numPages} page${pdf.numPages === 1 ? "" : "s"}`;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) { const c = document.createElement("canvas"); c.dataset.n = i;
      c.style.cssText = "width:min(100%,900px);aspect-ratio:210/297;background:#fff;border-radius:6px;box-shadow:0 4px 18px rgba(0,0,0,.35)"; box.appendChild(c); pages.push(c); }
    const done = new Set(), draw = async (c) => { const n = +c.dataset.n; if (done.has(n) || !ov.isConnected) return; done.add(n);
      const pg = await pdf.getPage(n), w = c.clientWidth || 800, v1 = pg.getViewport({ scale: 1 }); c.style.aspectRatio = `${v1.width}/${v1.height}`;
      const sc = Math.min(3, (w * Math.min(2, window.devicePixelRatio || 1)) / v1.width), vp = pg.getViewport({ scale: sc });
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise; };
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) draw(e.target); }), { root: box, rootMargin: "800px 0px" }); pages.forEach(c => io.observe(c)); }
    else for (const c of pages) await draw(c);
  }
  const clip = (doc, s, w) => { s = String(s ?? ""); if (doc.getTextWidth(s) <= w) return s; while (s.length > 1 && doc.getTextWidth(s + "…") > w) s = s.slice(0, -1); return s + "…"; };

  // Hifdth mode: new juz every day, last juz a quarter a day, old hifdh by juz
  async function hifzBlock(doc, p, y0, h) {
    const w = doc.internal.pageSize.getWidth(), H = A.hifzPlan(p);
    const fp = await fruitPNG(p.fruit); if (fp) doc.addImage(fp, "PNG", 12, y0 + 2, 16, 16, "f_" + p.fruit);
    doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(...PUR); doc.text(A.nm(p) + " — hifdth revision plan", 32, y0 + 9);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...GREY);
    doc.text(`New juz every day · last juz a quarter a day · old hifdh ${A.AMT_TXT[H.amt]} a day${H.op.length ? ` (${H.op.length}-day round)` : ""}`, 32, y0 + 15);
    let y = y0 + 22; doc.setTextColor(40, 24, 64);
    if (H.nw) { doc.setFillColor(255, 244, 214); doc.roundedRect(12, y, w - 24, 9, 2, 2, "F"); doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.text(clip(doc, `Every day — New juz: Juz ${H.nw.j}` + (H.nw.all ? " (the part memorised so far)" : ` (${A.rangeTxt(H.nw.items)})`), w - 30), 15, y + 6); y += 12; }
    const boxes = (list, cols, title) => {
      if (!list.length) return; doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor(...PUR); doc.text(title, 12, y + 4); y += 7; doc.setTextColor(40, 24, 64);
      const cw = (w - 24) / cols, bh = 15;
      list.forEach((o, i) => { const x = 12 + (i % cols) * cw, yy = y + Math.floor(i / cols) * (bh + 2); if (yy + bh > y0 + h) return;
        doc.setDrawColor(229, 217, 245); doc.setFillColor(246, 240, 255); doc.roundedRect(x + 1, yy, cw - 2, bh, 2, 2, "FD");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.text(clip(doc, o.t, cw - 10), x + 3, yy + 5); doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...GREY);
        doc.text(clip(doc, A.rangeTxt(o.items), cw - 6), x + 3, yy + 10); doc.setTextColor(40, 24, 64); doc.setDrawColor(180, 160, 210); doc.rect(x + cw - 7, yy + 2, 3.5, 3.5); });
      y += Math.ceil(list.length / cols) * (bh + 2) + 2;
    };
    boxes(H.lq.map((q, i) => ({ t: `Juz ${q.j}` + A.partName(4, i), items: q.items })), 4, `Last juz — Juz ${H.last}, a quarter a day`);
    boxes(H.op.map((o, i) => ({ t: `Day ${i + 1}: Juz ${o.j}` + A.partName(o.k, o.i), items: o.items })), 4, `Old hifdh — ${A.AMT_TXT[H.amt]} a day`);
  }
  async function revBlock(doc, p, y0, h) {
    if (p.hifz && A.hifzPlan) return hifzBlock(doc, p, y0, h);
    const w = doc.internal.pageSize.getWidth(), rv = A.revision(p, A.revDays ? A.revDays(p) : (p.rev14 ? 14 : 7)), tg = A.target(p);
    const fp = await fruitPNG(p.fruit); if (fp) doc.addImage(fp, "PNG", 12, y0 + 2, 16, 16, "f_" + p.fruit);
    doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(...PUR); doc.text(A.nm(p) + " — revision plan", 32, y0 + 9);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...GREY);
    const days = rv.days.length || 7;
    doc.text(`${Math.round(rv.total)} lines memorised · ${days}-day cycle · about ${Math.round(rv.total / days)} lines a day`, 32, y0 + 15);
    if (tg) doc.text(`Target this week: ${N.SURAH[tg.s - 1][0]} verse ${tg.v}  ·  pace ${Math.round(tg.perWeek)} lines a week`, 32, y0 + 20);
    doc.setTextColor(40, 24, 64);
    const cols = days > 7 ? 7 : days, rows = Math.ceil(days / cols), cw = (w - 24) / cols, top = y0 + 25, ch = (h - 30) / rows;
    rv.days.forEach((d, i) => {
      const x = 12 + (i % cols) * cw, y = top + Math.floor(i / cols) * ch;
      doc.setDrawColor(229, 217, 245); doc.setFillColor(246, 240, 255); doc.roundedRect(x + 1, y, cw - 2, ch - 3, 2, 2, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.text(`Day ${i + 1}`, x + 3, y + 5); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...GREY); doc.text(`${Math.round(d.lines)} lines`, x + cw - 4, y + 5, { align: "right" }); doc.setTextColor(40, 24, 64);
      let yy = y + 10; doc.setFontSize(8.5);
      d.items.forEach(it => { if (yy > y + ch - 6) return; const full = it.a === 1 && it.b === N.SURAH[it.s - 1][2]; doc.text(clip(doc, N.SURAH[it.s - 1][0] + (full ? "" : ` ${it.a}-${it.b}`), cw - 6), x + 3, yy); yy += 4; });
      doc.setDrawColor(180, 160, 210); doc.rect(x + cw - 8, y + ch - 9, 4, 4); // tick box
    });
    if (!rv.days.length) { doc.setFontSize(11); doc.text("No surahs memorised yet.", 12, top + 8); }
  }
  async function revision(list) {
    const doc = ready(); if (!doc) return; const p = list[0]; const y = header(doc, "Revision plan", A.nm(p));
    await revBlock(doc, p, y, 130); out(doc, `Revision plan ${A.nm(p)}.pdf`);
  }
  async function classRevision(list) {
    if (!list.length) return A.toast("No pupils in this class."); const doc = ready(); if (!doc) return;
    const H = doc.internal.pageSize.getHeight(), w = doc.internal.pageSize.getWidth();
    for (let i = 0; i < list.length; i++) {
      if (i && i % 2 === 0) doc.addPage();
      const top = i % 2 ? H / 2 + 4 : 6; await revBlock(doc, list[i], top, H / 2 - 12);
      if (i % 2 === 0) { doc.setLineDashPattern([2, 2], 0); doc.setDrawColor(150); doc.line(6, H / 2, w - 6, H / 2); doc.setLineDashPattern([], 0); doc.setFontSize(7); doc.setTextColor(150); doc.text("cut here", w - 8, H / 2 - 1, { align: "right" }); doc.setTextColor(40, 24, 64); }
    }
    out(doc, `Revision plans ${A.classes[A.cid]?.name || "class"}.pdf`);
  }
  async function progress(c, list) {
    const doc = ready(); if (!doc) return; let y = header(doc, "Class progress report", `${c.name} · ${A.fmtD(A.today())}`);
    const w = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    const help = list.map(p => ({ p, h: A.needsHelp(p) })), nh = t => help.filter(x => x.h.includes(t)).length;
    doc.setFontSize(10.5);
    doc.text(`${list.length} pupils · average points ${(A.sum(list.map(A.pts)) / (list.length || 1)).toFixed(1)} · read this week ${list.filter(A.readThisWeek).length}/${list.length} · average Qur'an memorised ${(A.sum(list.map(A.qPct)) / (list.length || 1)).toFixed(1)}%`, 10, y); y += 6;
    doc.setTextColor(198, 40, 40); doc.text(`Needing help — Memorisation: ${nh("Memorisation")} · Qaaidah: ${nh("Qaaidah")} · Bridge: ${nh("Bridge")} · Recitation: ${nh("Recitation")}`, 10, y); doc.setTextColor(40, 24, 64); y += 8;
    const cols = [["Pupil", 42], ["Points", 14], ["Qur'an", 15], ["Last memorisation", 38], ["Qaaidah", 22], ["Bridge", 18], ["Recitation", 18], ["Needs help", 23]];
    const head = () => { doc.setFillColor(239, 230, 251); doc.rect(8, y - 4.5, w - 16, 7, "F"); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); let x = 10; cols.forEach(([t, cw]) => { doc.text(t, x, y); x += cw; }); doc.setFont("helvetica", "normal"); y += 6; };
    head();
    help.sort((a, b) => b.h.length - a.h.length || A.nm(a.p).localeCompare(A.nm(b.p))).forEach(({ p, h }) => {
      if (y > H - 12) { doc.addPage(); y = 14; head(); }
      if (h.length) { doc.setFillColor(255, 235, 235); doc.rect(8, y - 4.2, w - 16, 6, "F"); }
      const lm = A.lastTest(p, "memo"), lq = A.lastTest(p, "qaidah"), lb = A.lastTest(p, "bridge"), lr = A.lastTest(p, "recit"), mx = A.gmax(A.yearP(p));
      const cells = [A.nm(p), String(A.pts(p)), A.qPct(p).toFixed(1) + "%", lm ? `${N.SURAH[lm.s - 1]?.[0] || ""} ${lm.g}/${mx}` : "none", p.lv?.q?.on ? `p${p.lv.q.pg || 1}${p.lv.q.bx ? " b" + p.lv.q.bx : ""}${lq ? " " + lq.g + "/" + mx : ""}` : "", p.lv?.b?.on ? (lb ? lb.g + "/" + mx : "none") : "", p.lv?.r?.on ? (lr ? lr.g + "/" + mx : "none") : "", h.join(", ")];
      let x = 10; doc.setFontSize(8.5); cells.forEach((t, i) => { if (i === 7 && h.length) doc.setTextColor(198, 40, 40); doc.text(clip(doc, t, cols[i][1] - 2), x, y); doc.setTextColor(40, 24, 64); x += cols[i][1]; }); y += 6;
    });
    out(doc, `Progress report ${c.name}.pdf`);
  }
  async function students(sel, all, info) {
    const REL = (info && info.rel) || null; let DU = []; try { DU = await A.duaas(); } catch (e) { }
    const doc = ready(); if (!doc) return; const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    const INK = [40, 24, 64], GREEN = [26, 162, 81], RED = [217, 48, 59], AMB = [224, 138, 0], BLUE = [63, 81, 181], LINE = [214, 204, 232];
    const dateLong = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const gcol = (g, m) => g / m >= .8 ? GREEN : g / m >= .55 ? AMB : RED;
    const sec = (y, t, note) => { doc.setFillColor(232, 226, 246); doc.rect(12, y - 5, W - 24, 7.5, "F"); doc.setFillColor(...PUR); doc.rect(12, y - 5, 2.2, 7.5, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(...PUR); doc.text(t, 17, y); if (note) { doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...GREY); doc.text(note, W - 14, y, { align: "right" }); } doc.setTextColor(...INK); return y + 7; };
    const box = (x, y, w, h, col) => { doc.setDrawColor(...(col || LINE)); doc.setLineWidth(col ? .6 : .35); doc.roundedRect(x, y, w, h, 2.5, 2.5, "S"); };
    const medal = (x, y, r, col, n) => { doc.setFillColor(...col); doc.circle(x, y, r, "F"); doc.setDrawColor(255, 255, 255); doc.setLineWidth(.5); doc.circle(x, y, r * .78, "S"); doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(255, 255, 255); doc.text(String(n), x, y + 1.2, { align: "center" }); };
    for (let k = 0; k < sel.length; k++) {
      const p = sel[k]; if (k) doc.addPage();
      const mx = A.gmax(A.yearP(p)), cl = A.classes[p.cid]?.name || "", ri = A.rankInfo(p, all);
      // ---- header band: purple with logo and title, pink→orange with the name
      const split = W * .6; doc.setFillColor(...PUR); doc.rect(0, 0, split, 34, "F");
      for (let i = 0; i < 30; i++) { const t = i / 29, c = PINK.map((v, j) => v + (ORG[j] - v) * t); doc.setFillColor(...c); doc.rect(split + (W - split) * i / 30, 0, (W - split) / 30 + .3, 34, "F"); }
      const lg = A.defLogoW || A.brand?.logoW; let tx = 12; if (lg) { try { const ip = doc.getImageProperties(lg), lw = Math.min(36, 26 * ip.width / ip.height), lh = lw * ip.height / ip.width; doc.addImage(lg, "PNG", 8, 17 - lh / 2, lw, lh, "logoW"); tx = 8 + lw + 6; } catch (e) { } }
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(17); doc.text("Student Progress Report", tx, 20);
      doc.setFontSize(16); doc.text(clip(doc, A.nm(p), W - split - 12), W - 8, 13, { align: "right" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.text(`Year ${A.yearP(p)} | ${cl}`, W - 8, 20, { align: "right" }); doc.text(`Report date: ${dateLong}`, W - 8, 26, { align: "right" });
      doc.setTextColor(...INK); let y = 40;
      // ---- number tiles
      const T = (p.tests || []), ok = T.filter(t => !t.ab), absN = T.length - ok.length, avg = ok.length ? A.sum(ok.map(t => t.g)) / ok.length : null;
      const rw = A.readWeeks(p); let streak = 0;
      { let d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const key = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
        if (!rw.has(key(d))) d.setDate(d.getDate() - 7);
        for (let i = 0; i < 80; i++) { const kk = key(d); if (A.holiday(kk)) { d.setDate(d.getDate() - 7); continue; } if (!rw.has(kk)) break; streak++; d.setDate(d.getDate() - 7); } }
      const tiles = [
        ["Points", String(A.pts(p)), ri.bottomThird || p.hidePos ? "keep going!" : `${ri.pos} of ${ri.n} in class`, INK],
        ["Average score", avg == null ? "–" : avg.toFixed(1), `out of ${mx}`, avg == null ? GREY : gcol(avg, mx)],
        ["Reading streak", String(streak), `weeks in a row | ${A.weeksUnread(p)} not read`, INK],
        ["Tests", String(ok.length), `${absN} absent`, INK],
        ["Qur'an memorised", A.qPct(p).toFixed(1) + "%", `${A.versesKnown(p)} of ${N.TOTAL_VERSES.toLocaleString("en-GB")} verses`, BLUE]];
      const tw = (W - 24 - 4 * 4) / 5;
      tiles.forEach(([a, b, c, col], i) => { const x = 12 + i * (tw + 4); box(x, y, tw, 22); doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...GREY); doc.text(a, x + 3, y + 5.5); doc.setFontSize(17); doc.setTextColor(...col); doc.text(b, x + 3, y + 14); doc.setFont("helvetica", "normal"); doc.setFontSize(6.8); doc.setTextColor(...GREY); doc.text(clip(doc, c, tw - 5), x + 3, y + 19.5); });
      y += 27;
      // ---- finale placings
      const fin = p.fin || {}, L3 = fin.l || [0, 0, 0], W3 = fin.w || [0, 0, 0], MC = [[230, 178, 20], [160, 170, 182], [190, 112, 50]];
      const fw = (W - 24 - 4) / 2;
      [["End of lesson finale", L3], ["End of week finale (whole school)", W3]].forEach(([t, a], i) => { const x = 12 + i * (fw + 4); box(x, y, fw, 15); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...PUR); doc.text(t, x + 3, y + 5.2);
        ["1st", "2nd", "3rd"].forEach((pl, j) => { const cx = x + 8 + j * (fw - 10) / 3; medal(cx, y + 10.3, 3.3, MC[j], a[j] || 0); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...INK); doc.text(`${pl} place ×${a[j] || 0}`, cx + 5, y + 11.3); }); });
      y += 21;
      // ---- Qur'an progress
      y = sec(y, "Qur'an progress"); const colR = W / 2 + 4, lw2 = W / 2 - 16;
      const pct = A.qPct(p), m = A.memMap(p), done = N.ORDER.filter(s => m[s] >= N.SURAH[s - 1][2]), part = N.ORDER.filter(s => m[s] && m[s] < N.SURAH[s - 1][2]);
      let yl = y; doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.text(`Memorised: ${pct.toFixed(1)}% of the Qur'an (${A.versesKnown(p)} of ${N.TOTAL_VERSES.toLocaleString("en-GB")} verses)`, 12, yl); yl += 3;
      doc.setFillColor(232, 226, 246); doc.rect(12, yl, lw2, 3.6, "F"); doc.setFillColor(...BLUE); doc.rect(12, yl, Math.max(1.5, lw2 * pct / 100), 3.6, "F"); yl += 9;
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...GREEN); doc.text(`Complete (${done.length})`, 12, yl); yl += 4; doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(...INK);
      const dl = doc.splitTextToSize(done.map(s => N.SURAH[s - 1][0]).join(", ") || "None yet.", lw2).slice(0, 9); doc.text(dl, 12, yl); yl += dl.length * 3.4 + 4;
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...AMB); doc.text(`In progress (${part.length})`, 12, yl); yl += 4; doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(...INK);
      const pl2 = doc.splitTextToSize(part.map(s => `${N.SURAH[s - 1][0]} (${m[s]}/${N.SURAH[s - 1][2]})`).join(", ") || "None.", lw2).slice(0, 5); doc.text(pl2, 12, yl); yl += pl2.length * 3.4 + 2;
      // right column: recent tests, trend, levels and goals
      let yr = y - 1; doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...PUR); doc.text("Recent tests", colR, yr); yr += 2;
      const recent = T.slice().sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 5);
      const lab = t => (t.ty === "memo" || t.ty === "recit") && t.s ? `${N.SURAH[t.s - 1][0]}, verse ${t.b || t.a || ""}${t.ty === "recit" ? " (recitation)" : ""}` : t.ty === "qaidah" ? `Qaaidah page ${t.pg || 1}${t.bx ? ", box " + t.bx : ""}` : `Bridge: ${t.lv || ""}`;
      doc.setFontSize(8); recent.forEach((t, i) => { if (i % 2 === 0) { doc.setFillColor(243, 239, 250); doc.rect(colR, yr, W - 12 - colR, 4.6, "F"); }
        doc.setFont("helvetica", "normal"); doc.setTextColor(...INK); doc.text(new Date(t.d + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }), colR + 1.5, yr + 3.3); doc.text(clip(doc, lab(t), W - colR - 42), colR + 17, yr + 3.3);
        doc.setFont("helvetica", "bold"); doc.setTextColor(...(t.ab ? GREY : gcol(t.g, mx))); doc.text(t.ab ? "absent" : `${t.g}/${mx}`, W - 14, yr + 3.3, { align: "right" }); yr += 4.8; });
      if (!recent.length) { doc.setFont("helvetica", "normal"); doc.setTextColor(...GREY); doc.text("No tests yet.", colR, yr + 3); yr += 5; }
      yr += 4; doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...PUR); doc.text("Score trend (last 10 tests)", colR, yr); yr += 2;
      const last10 = ok.slice().sort((a, b) => a.d < b.d ? -1 : 1).slice(-10), chW = W - 12 - colR, bw = chW / 10, chH = 20;
      doc.setDrawColor(...LINE); doc.setLineWidth(.3); doc.line(colR, yr + chH, colR + chW, yr + chH);
      last10.forEach((t, i) => { const h = Math.max(1.2, chH * t.g / mx); doc.setFillColor(...gcol(t.g, mx)); doc.rect(colR + i * bw + 1, yr + chH - h, bw - 2, h, "F"); });
      if (!last10.length) { doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...GREY); doc.text("No scores yet.", colR, yr + 10); }
      yr += chH + 6; doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...PUR); doc.text("Reading levels and goals", colR, yr); yr += 4; doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(...INK);
      const lt = ty => A.lastTest(p, ty), gl = [];
      if (p.lv?.q?.on) { const t = lt("qaidah"), qp = A.SET().qaidah?.find?.(x => x.n == (p.lv.q.pg || 1)); gl.push(`Qaaidah: Page ${p.lv.q.pg || 1}${qp?.t && !/^page\s*\d+$/i.test(qp.t.trim()) ? ": " + qp.t : ""}${p.lv.q.bx ? " · Box " + p.lv.q.bx : ""}${t ? ` (latest score ${t.g}/${mx})` : ""}`); }
      if (p.lv?.b?.on) { const t = lt("bridge"); gl.push(`Bridge to Qur'an: ${p.lv.b.l || ""}${t ? ` (latest score ${t.g}/${mx})` : ""}`); }
      if (p.lv?.r?.on) { const t = lt("recit"); gl.push(`Qur'an recitation: ${p.lv.r.l || ""}${t ? ` (latest score ${t.g}/${mx})` : ""}`); }
      const tg = A.target(p); if (tg) gl.push(`Memorisation target this week: ${N.SURAH[tg.s - 1][0]}, verse ${tg.v}`);
      const ts = A.targetStatus(p); if (ts?.txt && ts.s !== "none") gl.push(`Half-term target: ${ts.txt}`);
      if (p.goal) gl.push(`Weekly goal: ${p.goal}`);
      const glines = doc.splitTextToSize(gl.join("\n") || "No levels switched on.", W - 12 - colR).slice(0, 8); doc.text(glines, colR, yr); yr += glines.length * 3.4;
      y = Math.max(yl, yr) + 6;
      // ---- Behaviour
      y = sec(y, "Behaviour", "Whole-class penalties are not counted here.");
      const LG = A.logNow(p), S = A.SET();
      const pos = LG.filter(l => l.v > 0 && l.k !== "test"), neg = LG.filter(l => l.v < 0 && l.k !== "c-" && l.k !== "test"), tst = LG.filter(l => l.k === "test");
      const bw3 = (W - 24 - 8) / 3;
      [["Praised", `${pos.length} times  |  +${A.sum(pos.map(l => l.v))} points`, GREEN], ["Penalised", `${neg.length} times  |  ${A.sum(neg.map(l => l.v))} points`, RED], ["Points from tests", `${new Set(tst.map(l => l.x)).size} tests  |  +${A.sum(tst.map(l => l.v))} points`, BLUE]]
        .forEach(([a, b, col], i) => { const x = 12 + i * (bw3 + 4); box(x, y, bw3, 12, col); doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(...col); doc.text(a, x + 3, y + 4.5); doc.setFontSize(10.5); doc.text(b, x + 3, y + 9.8); });
      y += 17;
      const group = (arr, names) => { const g = {}; arr.forEach(l => { const r = l.r || "Points"; g[r] = g[r] || { r, n: 0, v: 0 }; g[r].n++; g[r].v += l.v; }); names.forEach(n => { if (!g[n]) g[n] = { r: n, n: 0, v: 0 }; }); return Object.values(g).sort((a, b) => b.n - a.n || Math.abs(b.v) - Math.abs(a.v)); };
      const gp = group(pos, (S.skills || []).map(x => x.n)), gn = group(neg, (S.beh || []).map(x => x.n));
      const colW = (W - 24 - 6) / 2, maxRows = Math.max(6, Math.floor((H - 52 - y) / 4.4));
      const table = (x, title, rows, col, light) => { let yy = y; doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...INK); doc.text(title, x, yy); yy += 2;
        const top = Math.max(1, ...rows.map(r => r.n)), show = rows.slice(0, maxRows);
        show.forEach(r => { if (r.n) { doc.setFillColor(...light); doc.rect(x, yy, (colW - 26) * r.n / top + 0.5, 4, "F"); }
          doc.setFont("helvetica", r.n ? "bold" : "normal"); doc.setFontSize(7.8); doc.setTextColor(...(r.n ? INK : GREY)); doc.text(clip(doc, r.r, colW - 30), x + 1.2, yy + 3);
          doc.setFont("helvetica", "normal"); doc.text(`x ${r.n}`, x + colW - 22, yy + 3); doc.setTextColor(...(r.n ? col : GREY)); doc.text(`${r.v >= 0 ? "+" : ""}${r.v} pts`, x + colW, yy + 3, { align: "right" }); yy += 4.4; });
        if (rows.length > show.length) { doc.setTextColor(...GREY); doc.text(`+ ${rows.length - show.length} more`, x + 1.2, yy + 3); yy += 4.4; }
        return yy; };
      const y1 = table(12, "Praised for", gp, GREEN, [186, 226, 196]), y2 = table(12 + colW + 6, "Penalised for", gn, RED, [240, 196, 199]);
      y = Math.max(y1, y2) + 6;
      // ---- time in SchoolTilaawah, altogether: only what is switched on for this pupil, plus Arabic and Islamic Studies
      if (p.stt && y < H - 40) { const T = p.stt.all || p.stt.mo || {}, hm = (m) => m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m || 0}m`, lv = p.lv || {};
        const qd = !!lv.q?.on, br = !!lv.b?.on, qu = !!(lv.r?.on || p.hifz || (!qd && !br));
        const parts = []; if (qu) parts.push(`Qur'an ${hm(T.q)}`); if (qd) parts.push(`Audio Qaaidah ${hm(T.qd)}`); if (br) parts.push(`Bridge ${hm(T.br)}`);
        parts.push(`Arabic ${hm(T.ar)}`, `Islamic Studies ${hm(T.is)}`);
        y = sec(y, "Time in SchoolTilaawah"); doc.setFontSize(8.3); doc.setTextColor(...INK);
        doc.setFont("helvetica", "bold"); doc.text("Altogether", 12, y + 3); doc.setFont("helvetica", "normal"); doc.text(parts.join("  ·  "), 46, y + 3); y += 10; }
      // ---- online Arabic and Islamic Studies: topics passed out of topics released, and the duaas learnt in class
      const online = !!(p.slq || REL); if ((online || DU.length) && y < H - 40) { const S = p.slq || {}, PS = (p.slqt && p.slqt.ps) || null;
        y = sec(y, online ? "Arabic, Islamic Studies & Duaas" : "Duaas"); doc.setFontSize(8.3); doc.setTextColor(...INK);
        const row = (lab, k) => { const o = S[k] || {}, rel = REL && Array.isArray(REL[k]) ? REL[k] : null;
          const passed = rel && PS ? rel.filter(id => PS.includes(id)).length : (o.n || 0);
          const txt = rel ? `${passed} of ${rel.length} topic${rel.length === 1 ? "" : "s"} passed` : `${passed} topic${passed === 1 ? "" : "s"} passed`;
          const extra = o.t ? `  ·  average Topic Challenge score ${o.b || 0}%` : "";
          doc.setFont("helvetica", "bold"); doc.text(lab, 12, y + 3); doc.setFont("helvetica", "normal");
          doc.text(rel && !rel.length ? "No topics released yet" : (o.p || o.n || o.t || rel ? `${txt}  ·  ${o.p || 0} points${extra}` : "Not started yet"), 46, y + 3); y += 5; };
        if (online) { row("Arabic", "ar"); row("Islamic Studies", "is"); }
        if (DU.length) { const yr = A.duYear(p), c = A.duCount(p, DU.filter(t => t.year === yr)), o = A.duCount(p, DU.filter(t => t.year !== yr)), when = t => String((p.du[t.id] || {}).d || "");
          doc.setFont("helvetica", "bold"); doc.text("Duaas", 12, y + 3); doc.setFont("helvetica", "normal");
          doc.text(`${c.l.length} of ${c.n} Year ${yr} duaas learnt${o.l.length ? `  ·  ${o.l.length} from other years` : ""}`, 46, y + 3); y += 5;
          const names = (lab, L) => { if (!L.length) return; const most = L.slice().sort((a, b) => when(b).localeCompare(when(a)) || b.year - a.year || b.n - a.n); let n = most.length, ln;   // the newest first, two lines at most
            do { ln = doc.splitTextToSize(`${lab}: ${most.slice(0, n).map(t => t.title.replace(/\s*ﷺ/g, "")).join(", ")}${n < most.length ? ` and ${most.length - n} more` : ""}`, W - 60); } while (ln.length > 2 && --n > 0);
            if (y + ln.length * 3.6 > H - 41) return;   // always leave room for the teacher's comments
            doc.setFontSize(7.8); doc.setTextColor(...GREY); doc.text(ln, 46, y + 3); y += ln.length * 3.6 + .8; doc.setFontSize(8.3); doc.setTextColor(...INK); };
          names("Learnt", c.l.concat(o.l)); names("Learning now", c.g.concat(o.g)); }
        y += 6.5; }
      // ---- comments
      if (y < H - 30) { y = sec(y, "Teacher comments"); doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...INK);
        const cm = (p.cm || []).slice().reverse(); if (!cm.length) { doc.setTextColor(...GREY); doc.text("No comments yet.", 14, y); }
        for (const c of cm) { const lines = doc.splitTextToSize(`${new Date(c.t).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${c.x}`, W - 72); if (y + lines.length * 3.8 > H - 14) break; doc.text(lines, 14, y); y += lines.length * 3.8 + .8; } }
      // ---- the school's stamp, bottom right, at a slight angle like a real one
      const stp = await A.stampOf(A.classes[p.cid]); if (stp) { try { const ip = doc.getImageProperties(stp), sw = 46, sh = sw * ip.height / ip.width; doc.addImage(stp, "PNG", W - 14 - sw, H - 12 - sh, sw, sh, "stamp_" + (p.cid || ""), "MEDIUM", 6); } catch (e) { } }
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...GREY); doc.text(`Quraan and Behaviour tracker  |  As-Suffa Institute  |  ${dateLong}`, W / 2, H - 7, { align: "center" }); doc.setTextColor(...INK);
    }
    const fname = sel.length === 1 ? `Student report ${A.nm(sel[0])}.pdf` : `Student reports ${A.classes[A.cid]?.name || ""}.pdf`;
    if (info && info.view) return view(doc, fname, sel.length === 1 ? `Student report · ${A.nm(sel[0])}` : `Student reports · ${A.classes[A.cid]?.name || ""}`);
    out(doc, fname);
  }
  async function classList(c, ps) {
    const doc = ready(); if (!doc) return; let y = header(doc, "Class list", c.name);
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), cols = 3, cw = (W - 20) / cols;
    ps = ps.slice().sort((a, b) => (a.first + a.last).localeCompare(b.first + b.last));
    for (let i = 0; i < ps.length; i++) {
      const col = i % cols; if (col === 0 && i) y += 16; if (y > H - 20) { doc.addPage(); y = 14; }
      const x = 10 + col * cw, fp = await fruitPNG(ps[i].fruit, 96);
      if (fp) doc.addImage(fp, "PNG", x, y - 6, 12, 12, "g_" + ps[i].fruit);
      doc.setFontSize(11.5); doc.text(clip(doc, A.nm(ps[i]), cw - 16), x + 14, y + 1); doc.setFontSize(8); doc.setTextColor(...GREY); doc.text(R.BY[ps[i].fruit]?.n || "", x + 14, y + 5); doc.setTextColor(40, 24, 64);
    }
    out(doc, `Class list ${c.name}.pdf`);
  }
  return { revision, classRevision, progress, students, classList, fruitPNG };
})();
