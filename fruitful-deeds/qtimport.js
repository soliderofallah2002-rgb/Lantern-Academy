/* Converts a backup from the earlier "Lantern Academy Quraan and Behaviour tracker" build (format "qt-backup")
   into this tracker's own backup layout, so Restore can bring it in. */
(function (root) {
  // The earlier tracker stored each pupil's fruit as a number. This is that list, in the same order, as this tracker's fruit keys.
  const ORIG_FRUITS = ["apple", "banana", "grape", "strawberry", "orange", "watermelon", "pineapple", "kiwi", "cherry", "grapefruit",
    "mango", "lemon", "pear", "coconut", "blueberry", "honeydew", "gapple", "dragon", "pomegranate", "starfruit",
    "fig", "papaya", "passion", "lychee", "durian", "persimmon", "guava", "mangosteen", "rambutan", "jackfruit",
    "plum", "apricot", "lime", "kiwano", "redcurrant", "custard", "blackberry", "raspberry", "pomelo", "date",
    "peach", "gooseberry"];
  // the same rule the earlier tracker used to pick the fruit it showed
  const qtFruit = s => { const i = +s.fr >= 0 && +s.fr < ORIG_FRUITS.length ? +s.fr : ((+s.k || 0) % ORIG_FRUITS.length + ORIG_FRUITS.length) % ORIG_FRUITS.length; return ORIG_FRUITS[i]; };
  root.qtFruit = qtFruit; root.QT_FRUITS = ORIG_FRUITS;
  function convertQT(d, FRUIT_KEYS) {
    const C = d.collections || {}, S = C.students || {}, EV = C.ev || {}, CF = (C.config || {}).main || {};
    const out = { app: "lantern-tracker", v: 1, at: d.exported || new Date().toISOString(), from: "qt-backup", classes: {}, pupils: {}, cred: {}, roles: {}, setup: null, settings: {} };
    const now = Date.now();
    // skills and behaviours
    let n = 0; const item = x => ({ id: "q" + (++n), e: String(x.i || "⭐"), n: String(x.n || "").slice(0, 40), p: Math.max(1, Math.min(100, Math.abs(+x.p || 1))) });
    const skills = (CF.g || []).map(item), beh = (CF.b || []).map(item);
    const emoji = {}; [...(CF.g || []), ...(CF.b || [])].forEach(x => emoji[x.n] = x.i);
    // classes with their groups
    for (const [cid, c] of Object.entries(C.classes || {})) {
      out.classes[cid] = { name: String(c.n || "Class"), created: now, lessonStart: (C.lessons || {})[cid]?.t || now,
        groups: ((CF.grp || {})[cid] || []).map(g => ({ id: String(g.id), name: String(g.n || "Group"), m: (g.m || []).filter(id => S[id]) })) };
    }
    // events grouped by pupil (events for deleted pupils are left out)
    const by = {}; for (const [id, e] of Object.entries(EV)) { if (!S[e.sid]) continue; (by[e.sid] = by[e.sid] || []).push([id, e]); }
    const pageOf = t => { const m = String(t || "").match(/\b(?:page|pg|p)\.?\s*(\d+)/i) || String(t || "").match(/^qa+i?dah\s*:?\s*(\d+)\s*$/i); return m && +m[1] <= 99 ? +m[1] : 0; };
    const boxOf = t => { const m = String(t || "").match(/box\s*(\d+)/i); return m ? +m[1] : 0; };
    const qTitles = {};
    const noteQ = t => { const m = String(t || "").match(/page\s*(\d+)\s*:\s*([^·]+?)(?:\s*·\s*box\s*(\d+))?\s*$/i); if (m) { const p = +m[1]; qTitles[p] = qTitles[p] || { t: m[2].trim(), b: 0 }; if (m[3]) qTitles[p].b = Math.max(qTitles[p].b, +m[3]); } };
    const usedFruit = {};
    for (const [sid, s] of Object.entries(S)) {
      const cid = s.cl; usedFruit[cid] = usedFruit[cid] || new Set();
      let fk = qtFruit(s);
      if (!FRUIT_KEYS.includes(fk) || usedFruit[cid].has(fk)) fk = FRUIT_KEYS.find(k => !usedFruit[cid].has(k) && !ORIG_FRUITS.includes(k)) || FRUIT_KEYS.find(k => !usedFruit[cid].has(k)) || fk;
      usedFruit[cid].add(fk);
      const yr = /^r/i.test(String(s.y)) ? 0 : Math.max(0, Math.min(6, parseInt(s.y, 10) || 0));
      const p = { cid, first: String(s.f || "").slice(0, 40), last: String(s.l || "").slice(0, 40), email: String(s.em || "").slice(0, 120), yr, fruit: fk,
        base: 0, resetAt: 0, created: +s.ct || now, log: [], tests: [], known: (s.kn || []).map(x => +x + 1).filter(x => x >= 1 && x <= 114),
        cm: [], pcm: [], pace: +s.lw || 5, paceMode: s.lu === "d" ? "day" : "week", hidePos: !!s.hp,
        lv: { q: { on: !!s.q1, pg: pageOf(s.qt) || 1, bx: boxOf(s.qt) }, b: { on: !!s.b1, l: s.bt ? String(s.bt) + " words" : "" }, r: { on: !!s.rc } } };
      noteQ(s.qt);
      for (const [id, e] of (by[sid] || []).sort((a, b) => (a[1].o || 0) - (b[1].o || 0))) {
        const x = e.x || {}, imp = e.imp ? { src: "upload" } : {};
        if (e.k === "p") {
          const name = String(x.n || "").replace(/\s*\(whole class\)\s*$/, "");
          const k = x.w ? (x.v >= 0 ? "c+" : "c-") : x.lk ? "test" : x.gr ? "grp" : "ind";
          p.log.push({ i: id, t: +x.t || +e.o || now, v: +x.v || 0, r: String(x.n || ""), e: emoji[name] || (x.lk ? "📖" : x.v >= 0 ? "⭐" : "⚠"), k, by: "", ...(x.lk ? { x: x.lk } : {}) });
        } else if (e.k === "e" || e.k === "r") {
          const t = { i: id, ty: e.k === "e" ? "memo" : "recit", d: String(x.d || ""), ab: !!x.a, g: x.a ? 0 : +x.g || 0, ...imp };
          if (!x.a && x.s != null) { t.s = +x.s + 1; t.a = 1; t.b = +x.v || 1; }
          if (x.g3 != null) t.g3 = +x.g3;
          if (x.f) t.rule = String(x.f);
          p.tests.push(t);
        } else if (e.k === "t") {
          const isQ = x.l !== "b", t = { i: id, ty: isQ ? "qaidah" : "bridge", d: String(x.d || ""), ab: !!x.a, g: x.a ? 0 : +x.g || 0, lv: String(x.t || ""), ...imp };
          if (isQ) { t.pg = pageOf(x.t); t.bx = boxOf(x.t); noteQ(x.t); } else if (/^\d+$/.test(t.lv)) t.lv += " words";
          p.tests.push(t);
        } else if (e.k === "c") {
          p.cm.push({ i: id, t: +x.t || +e.o || now, x: String(x.x || "").slice(0, 600), by: "" });
        }
      }
      out.pupils[sid] = p;
    }
    // parent logins: keep each parent's email and password so the same details still work
    const repToSid = {}; for (const [sid, s] of Object.entries(S)) if (s.t) repToSid[s.t] = sid;
    for (const [hid, par] of Object.entries(C.parents || {})) {
      const pw = (C.pw || {})[hid]; if (!pw?.e) continue;
      for (const rk of par.k || []) { const sid = repToSid[rk]; if (!sid || !out.pupils[sid]) continue;
        out.cred[sid] = { email: String(pw.e).trim().toLowerCase(), pass: String(pw.p || ""), cid: out.pupils[sid].cid, name: `${out.pupils[sid].first} ${out.pupils[sid].last}` };
        if (!out.pupils[sid].email) out.pupils[sid].email = out.cred[sid].email; }
    }
    // Qaaidah page titles seen in the data
    const qaidah = Array.from({ length: 51 }, (_, i) => ({ n: i + 1, t: qTitles[i + 1]?.t || "Page " + (i + 1), b: qTitles[i + 1]?.b || 0 }));
    out.setup = { skills, beh, ...(CF.qc?.length ? { comments: CF.qc.map(String) } : {}), qaidah };
    const tp = CF.tp || {};
    const addD = (s, n) => { const [y, m, dd] = s.split("-").map(Number); const x = new Date(y, m - 1, dd + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
    out.settings = { ptsMemo: tp.e !== 0, ptsRecit: tp.r !== 0, ptsQaidah: tp.q !== 0, ptsBridge: tp.b !== 0, ptsVerse: true,
      holidays: (CF.h || []).filter(w => /^\d{4}-\d\d-\d\d$/.test(w)).map(w => ({ l: "Holiday", s: w, e: addD(w, 4) })), targets: [] };
    return out;
  }
  root.convertQT = convertQT;
  if (typeof module !== "undefined") module.exports = convertQT;
})(typeof window !== "undefined" ? window : globalThis);
