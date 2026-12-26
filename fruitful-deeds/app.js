/* As-Suffa Institute Quraan and Behaviour tracker — main app */
{
const N = window.SCHL, R = window.ART, SND = R.SND;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const pad = n => String(n).padStart(2, "0");
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ds(new Date());
const parseD = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const fmtD = s => { if (!s) return ""; const d = typeof s === "number" ? new Date(s) : parseD(s); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" }); };
const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const wk = d => ds(monday(typeof d === "string" ? parseD(d) : new Date(d)));
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)] || "th");
const sum = a => a.reduce((x, y) => x + y, 0);
const YEARN = ["Reception", "Year 1", "Year 2", "Year 3", "Year 4", "Year 5", "Year 6"];

const A = window.APP = {
  db: null, user: null, dl: null, sample: null, me: { id: null, name: "" }, owner: false, canWrite: true, parent: false,
  classes: {}, P: {}, cid: null, pid: null, page: "class", setup: null, set: {}, teachers: [], brand: {},
  tab: "all", selMode: false, sel: new Set(), unsubP: null, esc, fmtD, ds, today, wk, sum, ord, YEARN
};

// ---------- small UI helpers ----------
function toast(msg, ms = 2600) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), ms); }
A.toast = toast;
function dialog(html, onMount) {
  return new Promise(res => {
    const ov = $("#ov"), d = $("#dlg"); d.innerHTML = html; ov.classList.add("show");
    const close = v => { ov.classList.remove("show"); d.innerHTML = ""; res(v); };
    d.onclick = e => { const b = e.target.closest("[data-v]"); if (b) { const form = {}; d.querySelectorAll("[name]").forEach(i => form[i.name] = i.type === "checkbox" ? i.checked : i.value); close({ v: b.dataset.v, form }); } };
    ov.onclick = e => { if (e.target === ov) close({ v: null, form: {} }); };
    onMount && onMount(d, close);
  });
}
async function sure(msg, yes = "Yes, do it") {
  const r = await dialog(`<h2>Are you sure?</h2><p>${msg}</p><div class="row"><button class="btn r" data-v="y">${esc(yes)}</button><button class="btn" data-v="n">Cancel</button></div>`);
  return r.v === "y";
}
A.dialog = dialog; A.sure = sure;
async function save(filename, data) {
  try {
    const blob = data instanceof Blob ? data : new Blob([data]); const u = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
  } catch (e) { toast("Could not save the file."); return false; }
}
A.save = save;
function plus(x, y, txt, good) { const s = document.createElement("div"); s.className = "plus"; s.textContent = txt; s.style.left = x + "px"; s.style.top = y + "px"; s.style.color = good ? "#1faa59" : "#e53935"; document.body.appendChild(s); setTimeout(() => s.remove(), 1200); }

// ---------- weather art as CSS variables ----------
(function css() {
  const u = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const rain = `<svg xmlns='http://www.w3.org/2000/svg' width='30' height='44'><g stroke='rgba(210,230,255,.85)' stroke-width='1.6' stroke-linecap='round'><path d='M4 2v9'/><path d='M16 20v10'/><path d='M26 6v8'/><path d='M10 32v9'/></g></svg>`;
  const train = `<svg xmlns='http://www.w3.org/2000/svg' width='34' height='44'><g stroke='rgba(210,230,255,.85)' stroke-width='1.6' stroke-linecap='round'><path d='M8 2l-5 9'/><path d='M22 18l-5 10'/><path d='M32 4l-4 8'/><path d='M14 32l-5 9'/></g></svg>`;
  const snow = `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36'><g fill='#fff'><circle cx='6' cy='6' r='2.4'/><circle cx='24' cy='14' r='1.8'/><circle cx='14' cy='26' r='2.2'/><circle cx='32' cy='30' r='1.5'/></g></svg>`;
  const cloud = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 50'><path d='M18 44c-10 0-14-12-6-17 0-10 12-14 19-8 4-10 22-12 27 0 10-4 20 4 18 13 10 1 10 12 0 12z' fill='#f4f6f8' stroke='#c9d1da'/></svg>`;
  let rays = ""; for (let i = 0; i < 12; i++) rays += `<path d='M50 6 L54 22 L46 22Z' fill='#ffca28' transform='rotate(${i * 30} 50 50)'/>`;
  const sun = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${rays}<circle cx='50' cy='50' r='24' fill='#ffd54f' stroke='#ffb300' stroke-width='3'/></svg>`;
  const bolt = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 70'><path d='M22 0 L6 38 H18 L10 70 L36 26 H22 L30 0Z' fill='#fff59d' stroke='#fff' stroke-width='1.5'/></svg>`;
  const st = document.createElement("style");
  const sunglow = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 140 120'><defs><radialGradient id='g'><stop offset='0' stop-color='#fff8c4'/><stop offset='.25' stop-color='#ffe66a'/><stop offset='.5' stop-color='rgba(255,230,106,.35)'/><stop offset='1' stop-color='rgba(255,230,106,0)'/></radialGradient></defs><circle cx='96' cy='26' r='60' fill='url(#g)'/><g stroke='rgba(255,250,200,.75)' stroke-width='2'>${Array.from({ length: 10 }, (_, i) => { const an = Math.PI * (.45 + i * .12); return `<path d='M${96 + Math.cos(an) * 22} ${26 + Math.sin(an) * 22} L${96 + Math.cos(an) * 70} ${26 + Math.sin(an) * 70}'/>`; }).join('')}</g><circle cx='96' cy='26' r='15' fill='#fff59d'/></svg>`;
  st.textContent = `:root{--sunglow:${u(sunglow)};--ros:${u(R.ROSETTE)};--bunt:${u(R.BUNTING)};--castles:${u(R.CASTLES)};--rain:${u(rain)};--train:${u(train)};--snow:${u(snow)};--cloud:${u(cloud)};--sun:${u(sun)};--bolt:${u(bolt)}}\n${R.frameCSS()}`;
  document.head.appendChild(st);
})();

try { window.SCHL_MUTE = localStorage.getItem("schl.mute") === "1"; } catch (e) { }
// ---------- model ----------
const yearOf = name => { const s = String(name || ""); if (/rec|^\s*r\s*\d*\b|\bR[A-Z]?\b|nursery/i.test(s) && !/year\s*[1-6]/i.test(s)) return 0; const m = s.match(/(?:year|yr|y)\s*([1-6])/i) || s.match(/\b([1-6])\b/); return m ? +m[1] : 0; };
const gmax = y => y <= 2 ? 3 : 5;
const cls = () => A.classes[A.cid];
const yearP = p => p.yr ?? yearOf(A.classes[p.cid]?.name);
const pupils = () => Object.values(A.P).filter(p => p.cid === A.cid).sort((a, b) => (a.first + a.last).localeCompare(b.first + b.last));
const nm = p => `${p.first} ${p.last}`.trim();
const pts = p => (p.base ?? 30) + sum((p.log || []).filter(l => l.t >= (p.resetAt || 0)).map(l => l.v));
const logNow = p => (p.log || []).filter(l => l.t >= (p.resetAt || 0));
const holiday = w => { const mid = ds(addDays(parseD(w), 2)); return (A.set.holidays || []).some(h => h.s <= mid && mid <= h.e); };
const readWeeks = p => { const s = new Set(p.rw || []); (p.tests || []).forEach(t => { if (!t.ab) s.add(wk(t.d)); }); return s; };
const readThisWeek = p => readWeeks(p).has(wk(new Date()));
function weeksUnread(p) {
  const rw = readWeeks(p); let n = 0, w = addDays(monday(new Date()), -7); const start = monday(new Date(p.created || Date.now()));
  for (let i = 0; i < 60 && w >= start; i++, w = addDays(w, -7)) { const k = ds(w); if (holiday(k)) continue; if (rw.has(k)) break; n++; }
  return n;
}
function memMap(p) {
  const m = {}; (p.known || []).forEach(s => m[s] = N.SURAH[s - 1][2]);
  (p.tests || []).forEach(t => { if (t.ty === "memo" && !t.ab && t.s && t.b) { const full = N.SURAH[t.s - 1][2]; m[t.s] = Math.max(m[t.s] || 0, Math.min(full, t.b)); } });
  return m;
}
const versesKnown = p => sum(Object.values(memMap(p)));
const qPct = p => versesKnown(p) / N.TOTAL_VERSES * 100;
const linesKnown = m => sum(Object.entries(m).map(([s, v]) => N.LINES[s - 1] * v / N.SURAH[s - 1][2]));
function frontier(p) { const m = memMap(p); for (const s of N.ORDER) { if ((m[s] || 0) < N.SURAH[s - 1][2]) return { s, v: m[s] || 0 }; } return null; }
function target(p) {
  const f = frontier(p); if (!f) return null;
  const pace = p.pace || 5, perWeek = p.paceMode === "day" ? pace * 5 : pace;
  let L = perWeek, s = f.s, v = f.v, i = N.ORDER.indexOf(s);
  while (L > 0 && i < N.ORDER.length) {
    s = N.ORDER[i]; const tot = N.SURAH[s - 1][2], lpv = N.LINES[s - 1] / tot, need = (tot - v) * lpv;
    if (L >= need) { L -= need; v = tot; if (L <= 0.01 || i === N.ORDER.length - 1) break; i++; v = 0; } else { v += Math.max(1, Math.floor(L / lpv)); L = 0; }
  }
  const remain = N.TOTAL_LINES - linesKnown(memMap(p)), weeks = Math.ceil(remain / perWeek);
  const finish = addDays(new Date(), Math.round(weeks * 7 * 52 / 39)); // allow for school holidays
  return { from: f, s, v: Math.min(v, N.SURAH[s - 1][2]), perWeek, weeks, finish };
}
// where each juz starts (surah, verse) — for Hifdth mode
const JUZ_START = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
const juzOf = (s, a) => { let j = 0; for (let i = 0; i < 30; i++) { const [js, ja] = JUZ_START[i]; if (s > js || (s === js && a >= ja)) j = i; } return j + 1; };
// ---------- Hifdth mode ----------
// New juz (the one being memorised): recited every day · Last juz (finished just before): a quarter a day ·
// Old hifdh (every other finished juz): ¼, ½ or a whole juz a day, round and round. Shown by juz, never by surah.
const juzEnd = j => j < 30 ? JUZ_START[j] : [115, 1];
function juzSegs(j, m) {   // the surah pieces inside juz j (only the memorised verses if m is given)
  const [s0, a0] = JUZ_START[j - 1], [s1, a1] = juzEnd(j), out = [];
  for (let s = s0; s <= Math.min(s1, 114); s++) {
    const tot = N.SURAH[s - 1][2], a = s === s0 ? a0 : 1; let b = s === s1 ? a1 - 1 : tot; if (m) b = Math.min(b, m[s] || 0);
    if (b >= a) out.push({ s, a, b, lines: (b - a + 1) * N.LINES[s - 1] / tot });
  }
  return out;
}
const juzLines = j => sum(juzSegs(j).map(x => x.lines));
function juzParts(j, k) {   // juz j in k equal parts; a surah is only split when it is longer than a quarter of the juz
  const segs = juzSegs(j), total = sum(segs.map(x => x.lines)), q = total / 4, units = [];
  segs.forEach(g => { const n = g.lines > q * 1.1 ? Math.round(g.lines / q) || 1 : 1;
    for (let i = 0; i < n; i++) { const a = g.a + Math.round((g.b - g.a + 1) * i / n), b = g.a + Math.round((g.b - g.a + 1) * (i + 1) / n) - 1; if (b >= a) units.push({ s: g.s, a, b, lines: (b - a + 1) * g.lines / (g.b - g.a + 1) }); } });
  const parts = Array.from({ length: k }, () => []); let d = 0, acc = 0;
  units.forEach(u => { if (parts[d].length && acc + u.lines / 2 > total * (d + 1) / k && d < k - 1) d++; parts[d].push(u); acc += u.lines; });
  return parts.filter(x => x.length);
}
const juzDone = (j, m) => juzSegs(j).every(x => (m[x.s] || 0) >= x.b);
const QN = ["1st", "2nd", "3rd", "4th"];
const partName = (k, i) => k === 1 ? "" : k === 2 ? ` · ${QN[i]} half` : ` · ${QN[i]} quarter`;
const rangeTxt = its => { if (!its.length) return ""; const f = its[0], l = its[its.length - 1], nm = s => N.SURAH[s - 1][0];
  const one = it => nm(it.s) + (it.a === 1 && it.b === N.SURAH[it.s - 1][2] ? "" : ` ${it.a}–${it.b}`);
  return its.length === 1 ? one(f) : f.s === l.s ? `${nm(f.s)} ${f.a}–${l.b}` : `${one(f)} to ${one(l)}`; };
// the starting settings when Hifdth mode is switched on: worked out from what the pupil has memorised
function hifzGuess(p) {
  const m = memMap(p), done = []; for (let j = 1; j <= 30; j++) if (juzDone(j, m)) done.push(j);
  let cur = 0; for (const s of N.ORDER.slice(1)) if ((m[s] || 0) < N.SURAH[s - 1][2]) { cur = juzOf(s, (m[s] || 0) + 1); break; }
  if (!cur) cur = done.length ? Math.min(...done) - 1 || 1 : 30;
  const last = done.includes(cur + 1) ? cur + 1 : done.includes(cur - 1) ? cur - 1 : 0;
  return { hcur: cur, hlast: last, hold: done.filter(j => j !== cur && j !== last), hamt: 0.5 };
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const HEP = Date.UTC(2026, 0, 5);   // the same day count SchoolTilaawah uses, so "today" matches the pupil's phone
const dayNo = () => { const n = new Date(); return Math.floor((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - HEP) / 864e5); };
function hifzPlan(p) {
  const m = memMap(p), cur = +p.hcur || 0, last = +p.hlast || 0, amt = [0.25, 0.5, 1].includes(+p.hamt) ? +p.hamt : 0.5, k = Math.round(1 / amt);
  const old = (p.hold || []).map(Number).filter(j => j >= 1 && j <= 30 && j !== cur && j !== last).sort((a, b) => b - a);
  let nw = null;
  if (cur) { const mem = juzSegs(cur, m); nw = mem.length ? { j: cur, items: mem, all: false } : { j: cur, items: juzSegs(cur), all: true }; nw.lines = sum(nw.items.map(x => x.lines)); }
  const lq = last ? juzParts(last, 4).map((its, i) => ({ j: last, i, k: 4, items: its, lines: sum(its.map(x => x.lines)) })) : [];
  const op = []; old.forEach(j => juzParts(j, k).forEach((its, i, arr) => op.push({ j, i, k: arr.length, items: its, lines: sum(its.map(x => x.lines)) })));
  const a = lq.length || 1, b = op.length || 1, L = Math.min(a * b / gcd(a, b), 420), t = dayNo();
  const days = Array.from({ length: L }, (_, d) => ({ last: lq.length ? lq[d % lq.length] : null, old: op.length ? op[d % op.length] : null }));
  return { cur, last, old, amt, nw, lq, op, L, today: ((t % L) + L) % L, todayLast: lq.length ? ((t % lq.length) + lq.length) % lq.length : -1, todayOld: op.length ? ((t % op.length) + op.length) % op.length : -1, days };
}
const AMT_TXT = { 0.25: "¼ juz", 0.5: "½ juz", 1: "1 juz" };
function hifzHTML(p, id) {
  const H = hifzPlan(p), opt = (v, sel, txt) => `<option value="${v}"${v === sel ? " selected" : ""}>${txt}</option>`;
  const jOpts = sel => Array.from({ length: 30 }, (_, i) => opt(i + 1, sel, "Juz " + (i + 1))).join("");
  const box = (bg, bd, html) => `<div style="background:${bg};border:1px solid ${bd};border-radius:12px;padding:8px 10px;margin-bottom:8px">${html}</div>`;
  const card = (title, sub, its, on) => `<div style="background:${on ? "#e6f7ea" : "#eef4fb"};border:${on ? "2px solid #2fa65a" : "1px solid transparent"};border-radius:12px;padding:8px"><b>${title}</b>${on ? ` <span class="pill" style="background:#2fa65a;color:#fff;font-size:11px;padding:1px 7px;border-radius:999px">today</span>` : ""}<div class="muted" style="font-size:12px">${sub}</div><div style="font-size:13.5px">${esc(rangeTxt(its))}</div></div>`;
  return `<div class="row" style="gap:10px;flex-wrap:wrap;margin:4px 0 10px">
      <label class="sw">New juz (every day) <select id="hcur">${opt(0, H.cur, "—")}${jOpts(H.cur)}</select></label>
      <label class="sw">Last juz (¼ a day) <select id="hlast">${opt(0, H.last, "None")}${jOpts(H.last)}</select></label>
      <label class="sw">Old hifdh each day <select id="hamt">${[0.25, 0.5, 1].map(v => opt(v, H.amt, AMT_TXT[v])).join("")}</select></label></div>
    <div style="margin:-2px 0 10px"><span class="muted">Old hifdh — tick the juz they know:</span><div class="hjz">${Array.from({ length: 30 }, (_, i) => 30 - i).map(j => `<button data-hj="${j}" class="${H.old.includes(j) ? "k" : ""}" ${j === H.cur || j === H.last ? "disabled" : ""}>${j}</button>`).join("")}</div></div>
    ${H.nw ? box("#fff4d6", "#f0d27a", `<b>📖 Every day — New juz: Juz ${H.nw.j}</b> <span class="muted">${H.nw.all ? "the part memorised so far" : Math.round(H.nw.lines) + " lines memorised so far"}</span><div style="font-size:14px">${esc(H.nw.all ? "Juz " + H.nw.j : rangeTxt(H.nw.items))}</div>`) : `<p class="muted">Choose the new juz they are memorising.</p>`}
    ${H.lq.length ? `<h4 style="margin:6px 0">Last juz — Juz ${H.last}, a quarter a day</h4><div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-bottom:10px">${H.lq.map((q, i) => card(`Juz ${q.j}${partName(4, i)}`, `${Math.round(q.lines)} lines`, q.items, i === H.todayLast)).join("")}</div>` : ""}
    ${H.op.length ? `<h4 style="margin:6px 0">Old hifdh — ${AMT_TXT[H.amt]} a day · ${H.op.length}-day round</h4><div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px">${H.op.map((o, i) => card(`Day ${i + 1}: Juz ${o.j}${partName(o.k, o.i)}`, `${Math.round(o.lines)} lines`, o.items, i === H.todayOld)).join("")}</div>` : `<p class="muted">Tick the juz of old hifdh above.</p>`}`;
}
function plainRev(rv) {
  return `<p class="muted">${Math.round(rv.total)} lines memorised · about ${Math.round(rv.total / rv.days.length || 0)} lines a day</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px">${rv.days.map((d, i) => `<div style="background:#eef4fb;border-radius:12px;padding:8px"><b>Day ${i + 1}</b> <span class="muted">${Math.round(d.lines)} lines</span><div style="font-size:14px">${d.items.map(it => `${esc(N.SURAH[it.s - 1][0])} ${it.a === 1 && it.b === N.SURAH[it.s - 1][2] ? "" : it.a + "–" + it.b}`).join("<br>") || "Rest"}</div></div>`).join("") || `<span class="muted">Mark known surahs or add memorisation results to build a plan.</span>`}</div>`;
}
function wireHifz(id) {
  const set = f => { mutate(id, f); setTimeout(renderTracker, 60); };
  const c = $("#hcur"); if (!c) return;
  c.onchange = e => set(d => { d.hcur = +e.target.value; d.hold = (d.hold || []).filter(j => j !== d.hcur); });
  $("#hlast").onchange = e => set(d => { d.hlast = +e.target.value; d.hold = (d.hold || []).filter(j => j !== d.hlast); });
  $("#hamt").onchange = e => set(d => d.hamt = +e.target.value);
  document.querySelector(".hjz").onclick = e => { const b = e.target.closest("[data-hj]"); if (!b || b.disabled) return; const j = +b.dataset.hj;
    set(d => { const s = new Set((d.hold || []).map(Number)); s.has(j) ? s.delete(j) : s.add(j); d.hold = [...s]; }); };
}
// how many days the pupil's revision plan is spread over (3 to 14; set on their tracker page)
const revDays = p => Math.min(14, Math.max(3, +p.revD || (p.rev14 ? 14 : 7)));
function revision(p, days = 7) {
  const m = memMap(p), chunks = [], daily = null;
  N.ORDER.forEach(s => {
    if (!m[s]) return; const tot = N.SURAH[s - 1][2], lpv = N.LINES[s - 1] / tot;
    const cut = daily ? daily.items.find(x => x.s === s) : null;   // leave out the verses that are revised every day
    const segs = cut ? [[1, cut.a - 1], [cut.b + 1, m[s]]] : [[1, m[s]]];
    segs.forEach(([a, b]) => { if (b >= a) chunks.push({ s, a, b, lines: lpv * (b - a + 1) }); });
  });
  const total = sum(chunks.map(c => c.lines)); if (!total) return daily ? { days: Array.from({ length: days }, () => ({ items: [], lines: 0 })), total: daily.lines, daily } : { days: [], total: 0 };
  const per = total / days, parts = [];
  chunks.forEach(c => {
    const k = c.lines > Math.max(per * 1.25, 15) ? Math.round(c.lines / per) : 1, lpv = c.lines / (c.b - c.a + 1);
    for (let i = 0; i < k; i++) { const a = c.a + Math.round((c.b - c.a + 1) * i / k), b = c.a + Math.round((c.b - c.a + 1) * (i + 1) / k) - 1; if (b >= a) parts.push({ s: c.s, a, b, lines: (b - a + 1) * lpv }); }
  });
  const out = Array.from({ length: days }, () => ({ items: [], lines: 0 })); let d = 0, done = 0;
  parts.forEach((pt, i) => {
    const target = (total - done) / (days - d);
    if (out[d].items.length && out[d].lines + pt.lines / 2 > target && d < days - 1) { done += out[d].lines; d++; }
    out[d].items.push(pt); out[d].lines += pt.lines;
  });
  return { days: out, total: total + (daily ? daily.lines : 0), daily };
}
const lastTest = (p, ty) => (p.tests || []).filter(t => t.ty === ty && !t.ab).sort((a, b) => a.d < b.d ? 1 : -1)[0];
function crowns(list) {
  const ls = cls()?.lessonStart || 0;
  const r = list.map(p => ({ id: p.id, v: sum((p.log || []).filter(l => l.t >= ls).map(l => l.v)) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 3);
  const m = {}; r.forEach((x, i) => m[x.id] = i); return m;
}
function wxOf(p) { if (p < 0) return "storm"; if (p < 10) return "rain"; if (p < 20) return "tilt"; if (p < 25) return "sleet"; if (p < 30) return "snow"; if (p < 60) return "cloud"; if (p < 100) return "sun"; return "rainbow"; }
const WXN = { storm: "Thunderstorm", rain: "Rain", tilt: "Windy rain", sleet: "Sleet", snow: "Snow", cloud: "Grey cloud", sun: "Sunshine", rainbow: "Sun and rainbow" };
function rankInfo(p, list) {
  const sorted = list.map(x => ({ id: x.id, v: pts(x) })).sort((a, b) => b.v - a.v);
  const i = sorted.findIndex(x => x.id === p.id), n = sorted.length;
  return { pos: i + 1, n, bottomThird: n >= 3 && i >= Math.ceil(n * 2 / 3) };
}
const htNow = (d = new Date()) => { const m = d.getMonth(); return m === 8 || m === 9 ? 1 : m === 10 || m === 11 ? 2 : m === 0 || (m === 1 && d.getDate() < 15) ? 3 : m <= 2 ? 4 : m <= 4 ? 5 : 6; };
function targetStatus(p) {
  const y = yearP(p), t = (A.set.targets || []).find(x => +x.yr === y && +x.ht === htNow());
  if (!t || (!t.memo && !t.qp)) return { s: "none", txt: "No target" };
  const behind = [];
  if (t.memo) { const m = memMap(p); const idx = N.ORDER.indexOf(+t.memo); const need = N.ORDER.slice(0, idx + 1); if (need.some(s => (m[s] || 0) < N.SURAH[s - 1][2])) behind.push("memorisation to " + N.SURAH[t.memo - 1][0]); }
  if (t.qp && p.lv?.q?.on) { if ((p.lv.q.pg || 0) < +t.qp) behind.push("Qaaidah page " + t.qp); }
  return behind.length ? { s: "behind", txt: "Behind: " + behind.join(", ") } : { s: "ok", txt: "On track" };
}
function needsHelp(p) {
  const y = yearP(p), mx = gmax(y), low = g => g / mx <= .4, out = [];
  const lm = lastTest(p, "memo"); if (!lm || low(lm.g) || (Date.now() - parseD(lm.d)) > 21 * 864e5) out.push("Memorisation");
  if (p.lv?.q?.on) { const t = lastTest(p, "qaidah"); if (!t || low(t.g)) out.push("Qaaidah"); }
  if (p.lv?.b?.on) { const t = lastTest(p, "bridge"); if (!t || low(t.g)) out.push("Bridge"); }
  if (p.lv?.r?.on) { const t = lastTest(p, "recit"); if (!t || low(t.g)) out.push("Recitation"); }
  return out;
}
function weekSeries(list, nW = 12) {
  const weeks = []; let w = monday(new Date()); for (let i = 0; i < nW; i++) { weeks.unshift(ds(w)); w = addDays(w, -7); }
  const at = (p, end) => (p.base ?? 30) + sum((p.log || []).filter(l => l.t >= (p.resetAt || 0) && l.t < end).map(l => l.v));
  const ends = weeks.map(k => +addDays(parseD(k), 7));
  const avg = ends.map(e => list.length ? sum(list.map(p => at(p, e))) / list.length : 0);
  return { weeks, at: p => ends.map(e => at(p, e)), avg };
}
function testAvgs(p) { const o = {}; ["memo", "qaidah", "bridge", "recit"].forEach(ty => { const t = (p.tests || []).filter(x => x.ty === ty && !x.ab); if (t.length) o[ty] = sum(t.map(x => x.g / gmax(yearP(p)))) / t.length * 100; }); return o; }
const TYN = { memo: "Memorisation", recit: "Qur'an recitation", qaidah: "Qaaidah", bridge: "Bridge to Qur'an" };
Object.assign(A, { yearOf, gmax, yearP, pts, nm, memMap, versesKnown, qPct, frontier, target, revision, revDays, hifzPlan, rangeTxt, partName, AMT_TXT: { 0.25: "¼ juz", 0.5: "½ juz", 1: "1 juz" }, readThisWeek, weeksUnread, crowns, rankInfo, targetStatus, needsHelp, weekSeries, testAvgs, TYN, lastTest, logNow, readWeeks, holiday });

// ---------- writes ----------
const queue = {};
function chain(path, job) { const p = (queue[path] || Promise.resolve()).then(job, job); queue[path] = p.catch(() => { }); return p; }
function dbErr(e) {
  if (e?.code === "quota_exceeded") toast("The tracker's storage is full. Ask the owner to export and tidy old data.", 5000);
  else if (e?.code === "invalid_argument") { toast("You don't have permission to change this."); }
  else toast("Could not save just now. Please try again.");
  console.warn(e);
}
// ---------- Undo: every change to a pupil is remembered so it can be taken back, newest first ----------
const UNDO = { st: [], open: null, replay: false };
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const isObj = x => x && typeof x === "object" && !Array.isArray(x);
const ikey = x => isObj(x) ? (x.i ?? x.id ?? JSON.stringify(x)) : JSON.stringify(x);
function rvArr(c, b, a) {
  const bk = new Map(b.map(x => [ikey(x), x])), ak = new Map(a.map(x => [ikey(x), x]));
  let out = c.filter(x => { const k = ikey(x); return !(ak.has(k) && !bk.has(k)); });
  out = out.map(x => { const k = ikey(x); return bk.has(k) && ak.has(k) && !same(bk.get(k), ak.get(k)) && same(x, ak.get(k)) ? clone(bk.get(k)) : x; });
  const have = new Set(out.map(ikey));
  b.forEach(x => { const k = ikey(x); if (!ak.has(k) && !have.has(k)) out.push(clone(x)); });
  if (out.length && isObj(out[0]) && out.every(x => typeof x.t === "number")) out.sort((p, q) => p.t - q.t);
  return out;
}
function rv(c, b, a) {
  if (same(b, a)) return c;
  if (Array.isArray(b) || Array.isArray(a)) return rvArr(Array.isArray(c) ? c : [], b || [], a || []);
  if (isObj(b) && isObj(a) && isObj(c)) { const o = { ...c }; new Set([...Object.keys(b), ...Object.keys(a)]).forEach(k => { const v = rv(c[k], b[k], a[k]); if (v === undefined) delete o[k]; else o[k] = v; }); return o; }
  return same(c, a) ? clone(b) : c;
}
function undoDesc(b, a) {
  const add = (a.log || []).filter(x => !(b.log || []).some(y => ikey(y) === ikey(x)));
  if (add.length) { const v = sum(add.map(x => x.v)); return `${v >= 0 ? "+" : ""}${v} ${add.length === 1 ? (add[0].r || "points") : "points"}`; }
  if ((a.tests || []).length > (b.tests || []).length) return "test result";
  if ((a.tests || []).length < (b.tests || []).length) return "deleted test";
  if (!!a.absent !== !!b.absent) return a.absent ? "marked absent" : "marked present";
  if ((a.cm || []).length !== (b.cm || []).length) return (a.cm || []).length > (b.cm || []).length ? "comment" : "deleted comment";
  if (!same(a.lv, b.lv)) return "reading levels";
  if (!same(a.rw, b.rw)) return "reading week";
  if (!same(a.du, b.du)) return "duaas";
  return "change";
}
function undoLabel(bt) {
  if (!bt.items.length) return "";
  const names = [...new Set(bt.items.map(x => x.nm))];
  return `${bt.items[0].d} for ${names.length === 1 ? names[0] : names.length + " pupils"}`;
}
function undoBtn() {
  const u = $("#nundo"); if (!u) return; const top = UNDO.st[UNDO.st.length - 1];
  u.disabled = !top; u.dataset.tip = top ? `Undo: ${undoLabel(top) || "last change"}` : "Nothing to undo";
  const c = $("#nundo b"); if (c) c.textContent = UNDO.st.length ? UNDO.st.length : "";
}
async function undoLast() {
  const bt = UNDO.st.pop(); if (!bt) return toast("Nothing to undo.");
  undoBtn(); await Promise.all(bt.ps);
  if (!bt.items.length) return undoLast();
  const lab = undoLabel(bt); UNDO.replay = true;
  try { await Promise.all(bt.items.slice().reverse().map(it => mutate(it.pid, d => { const r = rv(d, it.b, it.a); Object.keys(d).forEach(k => delete d[k]); Object.assign(d, r); }))); }
  finally { UNDO.replay = false; }
  toast(lab ? `Undone: ${lab}` : "Undone."); undoBtn();
  if (A.page === "class") renderTilesOnly(); else if (A.page === "tracker") renderTracker();
}
A.undo = undoLast;
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !e.target.closest?.("input,textarea,select,[contenteditable]")) { e.preventDefault(); undoLast(); } });
function mutate(pid, fn) {
  let bt = null;
  if (!UNDO.replay) { bt = UNDO.open; if (!bt) { bt = UNDO.open = { items: [], ps: [] }; UNDO.st.push(bt); if (UNDO.st.length > 60) UNDO.st.shift(); setTimeout(() => { UNDO.open = null; if (!bt.ps.length) UNDO.st = UNDO.st.filter(x => x !== bt); undoBtn(); }, 0); } }
  if (A.P[pid]) { const loc = clone(A.P[pid]); fn(loc); A.P[pid] = loc; }
  const pr = chain("pupils/" + pid, async () => {
    const ref = A.db.doc("pupils/" + pid); const snap = await ref.get(); if (!snap.exists) return;
    const before = clone(snap.data()), d = clone(before); fn(d); await ref.set(d); schedulePV(pid);
    try { window.TILAAWAH_READING?.changed?.(pid); } catch (e) { }   // send their passes / stamps to SchoolTilaawah
    if (bt && !same(before, d)) { bt.items.push({ pid, b: before, a: clone(d), nm: shortName ? shortName(d) : (d.first || ""), d: undoDesc(before, d) }); undoBtn(); }
  }).catch(dbErr);
  if (bt) bt.ps.push(pr);
  return pr;
}
A.mutate = mutate;
const setDoc = (path, data) => chain(path, () => A.db.doc(path).set(data)).catch(dbErr);
const updDoc = (path, data) => chain(path, () => A.db.doc(path).update(data)).catch(dbErr);
A.setDoc = setDoc; A.updDoc = updDoc;
const by = () => A.me.name || "Teacher";

function award(pids, item, kind, ev) {
  const v = item.neg ? -Math.abs(item.p) : Math.abs(item.p), t = Date.now();
  pids.forEach(pid => mutate(pid, d => { d.log = d.log || []; d.log.push({ i: uid(), t, v, r: item.n, e: item.e, k: kind, by: by() }); }));
  v > 0 ? SND.good() : SND.bad();
  if (ev) plus(ev.clientX - 20, ev.clientY - 40, (v > 0 ? "+" : "") + v + (pids.length > 1 ? " × " + pids.length : ""), v > 0);
  setTimeout(renderTilesOnly, 30);
}
function testPoints(d, t) {
  const S = A.set, out = [];
  if (t.ab) return out;
  const sw = { memo: S.ptsMemo, recit: S.ptsRecit, qaidah: S.ptsQaidah, bridge: S.ptsBridge }[t.ty];
  if (sw !== false && t.g) out.push({ v: +t.g, r: `${TYN[t.ty]} test grade ${t.g}` });
  if (t.ty === "memo" && S.ptsVerse !== false && t.s && t.b) {
    const prev = (d.tests || []).filter(x => x.ty === "memo" && !x.ab && x.s === t.s && x.i !== t.i).reduce((m, x) => Math.max(m, x.b || 0), 0);
    const nv = Math.max(0, t.b - Math.max(prev, (t.a || 1) - 1));
    if (nv) out.push({ v: nv, r: `${nv} new verse${nv > 1 ? "s" : ""} of ${N.SURAH[t.s - 1][0]}` });
  }
  return out;
}
function addTest(pid, t, withPts = true) {
  t.i = t.i || uid(); t.by = by(); t.at = Date.now();
  mutate(pid, d => {
    d.tests = d.tests || []; d.log = d.log || [];
    const pl = withPts ? testPoints(d, t) : [];
    d.tests.push(t); pl.forEach(x => d.log.push({ i: uid(), t: Date.now(), v: x.v, r: x.r, e: "📖", k: "test", x: t.i, by: by() }));
  });
}
A.addTest = addTest;

// ---------- parent views: one document per pupil, readable only by that parent's account ----------
const pvT = {};
function schedulePV(pid) { clearTimeout(pvT[pid]); pvT[pid] = setTimeout(() => writePV(pid), 2500); }
async function writePV(pid, listArg) {
  const p = A.P[pid] || listArg?.find(x => x.id === pid); if (!p || !p.pUid) return;
  const list = listArg || Object.values(A.P).filter(x => x.cid === p.cid);
  const ri = rankInfo(p, list), c = A.classes[p.cid] || {}, ser = weekSeries(list), tg = target(p), rv = revision(p, revDays(p));
  const avgT = {}; ["memo", "qaidah", "bridge", "recit"].forEach(ty => { const v = list.map(x => testAvgs(x)[ty]).filter(x => x != null); if (v.length) avgT[ty] = sum(v) / v.length; });
  const recOn = !!p.lv?.r?.on, L = logNow(p);
  const rep = {
    v: 1, uid: p.pUid, pid: p.id, upd: Date.now(), name: nm(p), first: p.first, fruit: p.fruit, cls: c.name || "", yr: yearP(p), points: pts(p),
    pos: p.hidePos ? "" : ri.bottomThird ? "Below class average" : `${ord(ri.pos)} out of ${ri.n}`,
    pie: { pos: sum(L.filter(l => l.v > 0).map(l => l.v)), neg: -sum(L.filter(l => l.v < 0).map(l => l.v)) },
    awards: L.slice(-30).map(l => ({ t: l.t, v: l.v, r: l.r, e: l.e })),
    comments: (p.cm || []).slice(-20), pcomments: (p.pcm || []).slice(-20), goal: p.goal || "",
    tests: (p.tests || []).filter(t => recOn || t.ty !== "recit").slice(-40).map(t => ({ d: t.d, ty: t.ty, s: t.s, a: t.a, b: t.b, g: t.g, ab: t.ab, pg: t.pg, bx: t.bx, lv: t.lv })),
    lv: { q: p.lv?.q, b: p.lv?.b, r: recOn ? p.lv.r : null }, focus: p.focus || "",
    pct: qPct(p), verses: versesKnown(p), gmax: gmax(yearP(p)),
    tgt: tg ? { s: tg.s, v: tg.v, finish: ds(tg.finish), perWeek: tg.perWeek } : null,
    rev: rv.days.map(d => ({ l: Math.round(d.lines), it: d.items.map(i => [i.s, i.a, i.b]) })),
    ser: { weeks: ser.weeks, me: ser.at(p), avg: ser.avg }, tav: { me: testAvgs(p), cls: avgT },
    readNow: readThisWeek(p), unread: weeksUnread(p), target: targetStatus(p).txt
  };
  try { await A.db.doc(`pv/${p.id}`).set(rep); } catch (e) { console.warn("pv", e); }
}
A.writePV = writePV;

// ---------- connection, sign-in and boot ----------
let nav = [];
const CFG_KEY = "schl.fbconfig";
function decodeCode(code) { try { const c = JSON.parse(decodeURIComponent(escape(atob(String(code).trim().replace(/-/g, "+").replace(/_/g, "/"))))); return c?.apiKey && c?.projectId ? c : null; } catch (e) { return null; } }
A.configCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(A.cfg)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function parseConfigText(t) {
  t = String(t || "").trim(); if (!t) return null;
  const c = decodeCode(t); if (c) return c;
  const o = {}; ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"].forEach(k => { const m = t.match(new RegExp('["\']?' + k + '["\']?\\s*:\\s*["\']([^"\']+)["\']')); if (m) o[k] = m[1]; });
  return o.apiKey && o.projectId ? o : null;
}
function getConfig() {
  if (window.SCHL_CONFIG?.apiKey) { if (/c=/.test(location.hash)) try { history.replaceState(null, '', location.pathname); } catch (e) { } return window.SCHL_CONFIG; }   // always the school's own database
  const m = location.hash.match(/c=([A-Za-z0-9_-]+)/);
  if (m) { const c = decodeCode(m[1]); if (c) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) { } try { history.replaceState(null, "", location.pathname); } catch (e) { } return c; } }
  try { const c = JSON.parse(localStorage.getItem(CFG_KEY) || "null"); if (c?.apiKey) return c; } catch (e) { }
  if (window.SCHL_CONFIG?.apiKey) return window.SCHL_CONFIG;
  return null;
}
function renderConnect(msg) {
  $("#nav").innerHTML = ""; $("#inst").hidden = true;
  $("#view").innerHTML = `<div class="card" style="max-width:760px;margin:4vh auto"><h2>Connect the tracker to your school's data</h2>
   <p>The tracker keeps its data in your school's own free Firebase project, so every computer (Windows or Linux) sees the same classes and scores.</p>
   <p><b>On the first computer:</b> paste the <i>firebaseConfig</i> block from your Firebase project (Project settings → Your apps → Web app). The setup guide that came with the app shows each click.</p>
   <p><b>On another computer:</b> paste the <i>connection code</i> shown in Admin → Other computers.</p>
   <textarea id="cfgt" rows="9" placeholder="const firebaseConfig = {&#10;  apiKey: &quot;…&quot;,&#10;  authDomain: &quot;…&quot;,&#10;  projectId: &quot;…&quot;, …&#10;};&#10;&#10;or a connection code"></textarea>
   <p class="neg" id="cfgmsg">${esc(msg || "")}</p><div class="row"><button class="btn o" id="cfgpaste" style="font-size:18px">📋 Paste from clipboard</button><button class="btn p" id="cfgok">Connect</button></div><p class="muted">Copy the block in Firebase first, then press <b>Paste from clipboard</b>. Ctrl+V and right-click → Paste also work in the box.</p></div>`;
  $("#cfgpaste").onclick = async () => {
    let t = ""; try { t = window.schlDesktop ? await window.schlDesktop.readClipboard() : await navigator.clipboard.readText(); } catch (e) { }
    if (!t) { $("#cfgmsg").textContent = "The clipboard is empty. Copy the firebaseConfig block in Firebase first, then press Paste again."; return; }
    $("#cfgt").value = t;
    const c = parseConfigText(t);
    $("#cfgmsg").textContent = c ? "" : "What was copied doesn't look like the firebaseConfig block. Copy from const firebaseConfig = { down to };";
    if (c) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) { } location.reload(); }
  };
  $("#cfgok").onclick = () => { const c = parseConfigText($("#cfgt").value); if (!c) return renderConnect("That doesn't look like a Firebase config or a connection code. It needs at least apiKey and projectId."); try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) { } location.reload(); };
}
async function renderLogin(msg) {
  $("#nav").innerHTML = ""; $("#inst").hidden = true; $("#who").textContent = "";
  let noOwner = false; try { const o = await A.db.doc("meta/owner").get(); noOwner = !o.exists; } catch (e) { }
  document.body.classList.add("front");
  const FD = document.createElement("div"); FD.className = "frkids"; FD.setAttribute("aria-hidden", "true"); FD.innerHTML = ["apple", "grape", "pineapple", "orange", "kiwi", "strawberry"].map((k, i) => R.avatar(k, "", i * 7 + 3)).join("");
  $("#view").innerHTML = `<div class="frpic"><img src="../img/as-suffa-building.webp?v=4" alt="${esc(window.SCHOOL.name)}"></div>
   <div class="frbody"><h1>Fruitful Deeds</h1><p class="frsub">Every pupil’s Qur’an, duaas and good deeds in one place</p>
   <div class="frways" id="frways"><button data-who="t" class="am"><span><b>I’m a teacher</b><small>Points, tests and reports</small></span>${hIco("arrow")}</button><button data-who="p"><span><b>I’m a parent</b><small>See how your child is doing</small></span>${hIco("arrow")}</button></div>
   <div class="card login" id="frlog" hidden><h2 id="frt">Log in</h2><p class="muted" id="frm"></p>
   <form id="lf"><label class="f">Email<input type="email" id="le" autocomplete="username" required></label><label class="f" style="margin-top:8px">Password<input type="password" id="lp" autocomplete="current-password" required></label>
   <button class="btn p" style="margin-top:12px;width:100%">Log in</button></form><p class="neg" id="lmsg" role="status">${esc(msg || "")}</p>
   <div class="row"><button class="btn sm" id="lforgot">Forgot password?</button><button class="btn sm" id="frback">Back</button>${noOwner ? `<button class="btn sm o" id="lowner">First time: create the owner account</button>` : ""}</div></div>
   <p class="frhad">“The most beloved deeds to Allah are those done regularly, even if small.”<small>Bukhari and Muslim</small></p></div>`;
  $(".frpic").appendChild(FD);
  const who = w => { $("#frways").hidden = !!w; $("#frlog").hidden = !w; if (!w) return;
    $("#frt").textContent = w === "p" ? "Parent log in" : w === "t" ? "Teacher log in" : "Log in"; $("#frm").textContent = w === "p" ? "Use the email and password the school gave you for your child." : "Use the email and password the school gave you.";
    $("#frlog").scrollIntoView({ block: "nearest" }); $("#le").focus({ preventScroll: true }); };
  $("#frways").onclick = e => { const b = e.target.closest("[data-who]"); if (b) who(b.dataset.who); }; $("#frback").onclick = () => who("");
  const ib = $("#inst"); ib.hidden = false; ib.textContent = "Log in"; ib.dataset.tip = "Log in"; ib.onclick = () => who("a");
  if (msg) who("a");
  $("#lf").onsubmit = async e => { e.preventDefault(); $("#lmsg").textContent = "Logging in…"; try { await A.fb.signIn($("#le").value.trim(), $("#lp").value); } catch (x) { $("#lmsg").textContent = /network/.test(x.code) ? "Can't reach the internet. Check the connection and try again." : "That email and password didn't match. Please check them and try again."; } };
  $("#lforgot").onclick = async () => { const em = $("#le").value.trim(); if (!em) return ($("#lmsg").textContent = "Type your email first, then press Forgot password."); try { await A.fb.reset(em); $("#lmsg").textContent = "If that email has an account, a link to set a new password is on its way."; } catch (x) { $("#lmsg").textContent = "Couldn't send the email (" + (x.code || "error") + ")."; } };
  const lo = $("#lowner"); if (lo) lo.onclick = renderOwnerSignup;
}
function renderOwnerSignup() {
  document.body.classList.remove("front"); $("#inst").hidden = true;
  $("#view").innerHTML = `<div class="card login"><h2>Create the owner account</h2><p class="muted">The owner adds classes, teachers and pupils. Only one owner can be made.</p>
   <form id="of"><label class="f">Your name<input type="text" id="on" required placeholder="Ustaadh …"></label><label class="f" style="margin-top:8px">Email<input type="email" id="oe" required></label><label class="f" style="margin-top:8px">Password (at least 8 characters)<input type="password" id="op" minlength="8" required></label>
   <button class="btn p" style="margin-top:12px;width:100%">Create owner account</button></form><p class="neg" id="omsg"></p><button class="btn sm" id="oback">Back</button></div>`;
  $("#oback").onclick = () => renderLogin();
  $("#of").onsubmit = async e => { e.preventDefault(); A._ownerName = $("#on").value.trim(); try { await A.fb.signUp($("#oe").value.trim(), $("#op").value); } catch (x) { $("#omsg").textContent = x.code === "auth/email-already-in-use" ? "That email already has an account: log in with it instead." : x.code === "auth/weak-password" ? "Please choose a longer password." : "Couldn't create it (" + (x.code || "error") + ")."; } };
}
async function becomeOwner(u) {
  try {
    await A.db.doc("meta/owner").set({ uid: u.uid, at: Date.now() });
    await A.db.doc("roles/" + u.uid).set({ role: "owner", name: A._ownerName || u.email, email: u.email });
    location.reload();
  } catch (e) { $("#view").innerHTML = `<div class="card login"><h2>Couldn't make the owner</h2><p>Only the school's owner can do this, with the owner's own email. If you are the owner, check that the database rules have been published, then try again.</p><button class="btn" onclick="APP.fb.signOut()">Sign out</button></div>`; }
}
function accountMenu() {
  dialog(`<h2>${esc(A.me.name || "Account")}</h2><p class="muted">${esc(A.me.email || "")}</p>
   <label class="f">New password (at least 8 characters)<input type="password" name="np" minlength="8"></label>
   <div class="row" style="margin-top:12px"><button class="btn p" data-v="pw">Change password</button><button class="btn r" data-v="out">Sign out</button><button class="btn" data-v="x">Close</button></div>`).then(async r => {
    if (r.v === "out") { await A.fb.signOut(); location.reload(); }
    if (r.v === "pw") { if ((r.form.np || "").length < 8) return toast("Use at least 8 characters."); try { await A.fb.changePassword(r.form.np); toast("Password changed."); } catch (e) { toast(e.code === "auth/requires-recent-login" ? "Please sign out and in again, then change it." : "Couldn't change it."); } }
  });
}
async function boot() {
  loadDefaultLogos();
  if (!window.SchlFB) { $("#view").innerHTML = `<div class="card empty">Part of the app is missing. Please reinstall it.</div>`; return; }
  const cfg = getConfig(); if (!cfg) { $("#nav").innerHTML = ""; $("#inst").hidden = true; $("#view").innerHTML = `<div class="card login"><h2>Not switched on yet</h2><p>${esc(window.SCHOOL.name)}'s own online database still has to be connected.</p></div>`; return; }
  A.cfg = cfg;
  try { A.fb = window.SchlFB.start(cfg); A.db = A.fb.db; } catch (e) { try { localStorage.removeItem(CFG_KEY); } catch (x) { } return renderConnect("That connection didn't work: " + e.message); }
  A.fb.onUser(async u => {
    if (!u) { try { localStorage.removeItem("la.recOwn"); } catch (e) { } if (A.uid) location.reload(); else renderLogin(); return; }
    if (A.uid === u.uid) return; A.uid = u.uid;
    document.body.classList.remove("front"); $("#inst").hidden = true; $("#view").innerHTML = `<div class="card empty">Loading the tracker…</div>`;
    let role = null; try { const r = await A.db.doc("roles/" + u.uid).get(); role = r.exists ? r.data() : null; } catch (e) { }
    if (!role) {
      let o = null; try { o = await A.db.doc("meta/owner").get(); } catch (e) { }
      if (o && !o.exists) return becomeOwner(u);
      role = { role: "none" };
    }
    if (!["owner", "admin", "teacher", "parent"].includes(role.role)) { $("#view").innerHTML = `<div class="card login"><h2>No access yet</h2><p>${esc(u.email)} hasn't been given access to the tracker. Please ask the school.</p><button class="btn" id="so">Sign out</button></div>`; $("#so").onclick = () => A.fb.signOut(); return; }
    try { const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(u.email || "").trim().toLowerCase())))].map(b => b.toString(16).padStart(2, "0")).join(""); if (role.role === "owner" && h === SCHOOL.ownerHash) localStorage.setItem("la.recOwn", JSON.stringify(h)); else localStorage.removeItem("la.recOwn"); } catch (e) { }   // the 🎙 buttons on the lesson pages, for the owner only
    A.isOwner = role.role === "owner"; A.owner = A.isOwner || role.role === "admin"; A.role = role.role; A.me = { id: u.uid, name: role.name || u.email, email: u.email };
    const ib = $("#inst"); ib.hidden = false; ib.textContent = (A.me.name.split(" ")[0] || "Account"); ib.dataset.tip = "Account: change password or sign out"; ib.onclick = accountMenu;
    subscribeBrand();
    if (role.role === "parent") { $("#who").textContent = ""; A.parent = true; buildNav(); return showParent(); }
    A.parent = false; buildNav(); whoAmI(); listen();
  });
  window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (!A.parent && nav.some(n => n.k === h)) go(h); });
}
async function loadDefaultLogos() {
  const toData = async f => { try { const b = await (await fetch(f)).blob(); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); } catch (e) { return null; } };
  A.defLogoW = await toData("logo-banner.png"); A.defLogo = await toData("logo.png");
}
// ---------- each class has its teacher's stamp (school-config.js; or chosen, or uploaded, in Admin) ----------
const STP = {}, stampPath = c => { const f = SCHOOL.stampFile(c?.name, c?.stamp); return /^data:/.test(f) ? f : "../" + f; };
async function stampOf(c) {   // the class's stamp as picture data, for the reports
  const f = stampPath(c); if (/^data:/.test(f)) return f; if (STP[f]) return STP[f];
  try { const r = await fetch(f); if (!r.ok) return null; const b = await r.blob(); return STP[f] = await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => ok(null); fr.readAsDataURL(b); }); } catch (e) { return null; }
}
A.stampOf = stampOf;
async function stampPic(file) {   // a picture of a stamp → its ink only, cut to size, the paper made see-through
  const u = URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1400 / Math.max(im.width, im.height)), w = Math.round(im.width * k), h = Math.round(im.height * k), c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u); const D = x.getImageData(0, 0, w, h), d = D.data; let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0; const ink = [0, 0, 0], e = Math.ceil(Math.max(w, h) * .01);
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const i = (y * w + q) * 4, l = Math.min(d[i], d[i + 1], d[i + 2]), a = y < e || q < e || y >= h - e || q >= w - e ? 0 : Math.max(0, Math.min(1, (215 - l) / 130)); if (a > .9) { n++; for (let j = 0; j < 3; j++) ink[j] += d[i + j]; } if (a > .3) { x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } d[i + 3] = a * 255; }
  if (!n || n > w * h * .6) throw new Error("not a stamp"); for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = ink[j] / n; x.putImageData(D, 0, 0);
  const W = x1 - x0 + 1, H = y1 - y0 + 1; for (let m = 640; m > 200; m *= .8) { const z = Math.min(1, m / Math.max(W, H)), o = document.createElement("canvas"); o.width = Math.round(W * z); o.height = Math.round(H * z); const g = o.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, x0, y0, W, H, 0, 0, o.width, o.height); const s = o.toDataURL("image/png"); if (s.length < 70000) return s; }
  throw new Error("too big");
}
async function setStamp(cid, s) {   // here, and on the same class in SchoolTilaawah
  await updDoc("classes/" + cid, { stamp: s }); let n = 0; try { n = await window.TILAAWAH_READING.setStamp(cid, s); } catch (e) { n = -1; }
  toast(n > 0 ? "Saved. Reports have it now, and pupils get it the next time they open SchoolTilaawah." : n === 0 ? "Saved for reports. This class was not found in SchoolTilaawah, so nothing changed there." : "Saved for reports, but SchoolTilaawah could not be reached. Choose the stamp again later.", 6000); render();
}
function subscribeBrand() {
  A.db.doc("pub/brand").onSnapshot(s => { A.brand = s.exists ? s.data() : {}; paintBrand(); }, () => { });
}
function paintBrand() {
  const b = A.brand || {};
}
function listen() {
  let first = true; const t = setTimeout(() => { if (first) $("#view").innerHTML = `<div class="card empty">The tracker's data can't be reached yet. It will appear as soon as the connection returns.</div>`; }, 10000);
  A.db.collection("classes").onSnapshot(s => {
    A.classes = {}; s.docs.forEach(d => A.classes[d.id] = { id: d.id, ...d.data() });
    let saved = null; try { saved = localStorage.getItem("schl.cid"); } catch (e) { }
    if (!A.cid || !A.classes[A.cid]) A.cid = A.classes[saved] ? saved : Object.keys(A.classes).sort((a, b) => (A.classes[a].name || "").localeCompare(A.classes[b].name || ""))[0] || null;
    subPupils(); if (first) { first = false; clearTimeout(t); let h = location.hash.slice(1), on = "1"; try { on = sessionStorage.getItem("schl.on"); sessionStorage.setItem("schl.on", "1"); } catch (e) { }
      if (!on && h === "class") h = "home";   // opened afresh (home-screen icons made earlier point at the class page): start at Home
      go(nav.some(n => n.k === h) ? h : "home"); } else render();
  }, e => { clearTimeout(t); $("#view").innerHTML = `<div class="card empty">This login can't open the class data. Check the Firestore rules from the setup guide are published, or ask the owner.</div>`; });
  A.db.doc("cfg/setup").onSnapshot(s => { A.setup = s.exists ? s.data() : null; if (!first) render(); }, () => { });
  A.db.doc("adm/settings").onSnapshot(s => { A.set = s.exists ? s.data() : {}; if (!first) render(); }, () => { });
  A.db.collection("roles").where("role", "in", ["owner", "admin", "teacher"]).onSnapshot(s => { A.teachers = s.docs.map(d => ({ uid: d.id, ...d.data() })); if (!first && A.page === "admin") render(); }, () => { });
}
function whoAmI() { $("#who").textContent = (A.me.name || "") + (A.isOwner ? " · owner" : A.owner ? " · admin" : ""); }
function subPupils() {
  if (A.unsubP?.cid === A.cid) return;
  A.unsubP?.(); A.P = {}; A.sel.clear(); A.tab = "all";
  if (!A.cid) { A.unsubP = null; return; }
  const cid = A.cid;
  const u = A.db.collection("pupils").where("cid", "==", cid).onSnapshot(s => {
    if (A.cid !== cid) return; if (A.page === "home") { A.P = {}; s.docs.forEach(d => A.P[d.id] = { id: d.id, ...d.data() }); return; }
    A.P = {}; s.docs.forEach(d => A.P[d.id] = { id: d.id, ...d.data() });
    if (A.page === "class") { if (A._lc !== cid) { A._lc = cid; renderClass(); } else renderTilesOnly(); } else if (!document.activeElement || !document.activeElement.matches("input,textarea,select")) render();
  }, e => console.warn(e));
  A.unsubP = u; u.cid = cid;
}
A.setClass = cid => { A.cid = cid; try { localStorage.setItem("schl.cid", cid); } catch (e) { } subPupils(); render(); navRec(); };
const SET = () => {
  const s = A.setup || {};
  return { skills: s.skills || N.SKILLS, beh: s.beh || N.BEHAVIOURS, comments: s.comments || N.COMMENTS, tajweed: s.tajweed || N.TAJWEED, principles: s.principles || N.PRINCIPLES, bridge: s.bridge || N.BRIDGE, recit: s.recit || N.RECIT, qaidah: s.qaidah || N.QAIDAH };
};
A.SET = SET;

function buildNav() {
  nav = A.parent ? [] : [{ k: "home", n: "Home" }, { k: "class", n: "Class", i: R.ICON.apple }, { k: "tracker", n: "Tracker", i: R.ICON.book }, { k: "overview", n: "Overview", i: R.ICON.chart }, { k: "setup", n: "Setup", i: R.ICON.gear }];
  if (A.owner && !A.parent) nav.push({ k: "admin", n: "Admin", i: R.ICON.crown });
  $("#nav").innerHTML = nav.map(n => `<button data-k="${n.k}">${hIco(n.k)}${n.n}</button>`).join("");
  $("#nav").onclick = e => { const b = e.target.closest("button"); if (b) { SND.unlock(); go(b.dataset.k); } };
}
document.addEventListener("pointerover", e => { const b = e.target.closest?.("[data-tip]"); const tip = $("#tip"); if (!b) { tip.classList.remove("show"); return; } tip.textContent = b.dataset.tip; const r = b.getBoundingClientRect(); tip.style.left = Math.min(innerWidth - 120, Math.max(6, r.left + r.width / 2 - 40)) + "px"; tip.style.top = (r.bottom + 6) + "px"; tip.classList.add("show"); });
document.addEventListener("focusin", e => { if (!e.target.closest?.("[data-tip]")) $("#tip").classList.remove("show"); });
function go(k) {
  const was = A.page;
  A.page = k; $$("#nav button").forEach(b => b.classList.toggle("on", b.dataset.k === k));
  document.body.classList.add("in"); document.body.classList.toggle("cls", k === "class"); document.body.classList.toggle("home", k === "home"); if (k !== "class") $("#tools").innerHTML = "";
  try { history.replaceState(null, "", "#" + k); } catch (e) { }
  closeSheet(); render(); scrollTo(0, 0); if (window.mvIn && was && was !== k) { const o = $$("#nav button").map(b => b.dataset.k); mvIn($("main"), o.indexOf(k) < o.indexOf(was)); } navRec(); fitSoon();
}
A.go = go;

// ---------- Back and forward buttons (remember the screens you visited) ----------
const NAVH = { st: [], i: -1, lock: false };
function navRec() {
  if (NAVH.lock || !A.page) return;
  const s = { p: A.page, pid: A.pid || null, cid: A.cid || null }, c = NAVH.st[NAVH.i];
  if (c && c.p === s.p && c.cid === s.cid && (s.p !== "tracker" || c.pid === s.pid)) { NAVH.st[NAVH.i] = s; return navBtns(); }
  NAVH.st = NAVH.st.slice(0, NAVH.i + 1); NAVH.st.push(s); if (NAVH.st.length > 60) NAVH.st.shift(); NAVH.i = NAVH.st.length - 1; navBtns();
}
function navTo(i) {
  const s = NAVH.st[i]; if (!s) return false;
  NAVH.i = i; NAVH.lock = true;
  try {
    if (s.cid && s.cid !== A.cid && A.classes && A.classes[s.cid]) { A.cid = s.cid; try { localStorage.setItem("schl.cid", s.cid); } catch (e) { } subPupils(); }
    if (s.pid) A.pid = s.pid;
    go(s.p);
  } finally { NAVH.lock = false; }
  navBtns(); return true;
}
const navBack = () => NAVH.i > 0 && navTo(NAVH.i - 1);
const navFwd = () => NAVH.i < NAVH.st.length - 1 && navTo(NAVH.i + 1);
window.schlNavBack = navBack;
function navBtns() {
  const b = $("#nback"), f = $("#nfwd"); if (!b) return;
  b.disabled = NAVH.i <= 0; f.disabled = NAVH.i >= NAVH.st.length - 1;
}
(function navInit() {
  const h = $("#hist"); if (!h) return;
  h.innerHTML = `<button id="nback" aria-label="Back" data-tip="Back to the last screen" disabled><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button id="nfwd" aria-label="Forward" data-tip="Forward" disabled><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  $("#nback").onclick = navBack; $("#nfwd").onclick = navFwd;
  h.insertAdjacentHTML("beforeend", `<button id="nundo" class="undo" aria-label="Undo" data-tip="Nothing to undo" disabled><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg><b></b></button>`); $("#nundo").onclick = () => undoLast();
  addEventListener("keydown", e => { if (e.altKey && e.key === "ArrowLeft") { e.preventDefault(); navBack(); } if (e.altKey && e.key === "ArrowRight") { e.preventDefault(); navFwd(); } });
  addEventListener("mouseup", e => { if (e.button === 3) { e.preventDefault(); navBack(); } if (e.button === 4) { e.preventDefault(); navFwd(); } });
})();

// ---------- The class buttons stay just under the white bar while the pupils scroll ----------
function fitBanner() {
  const b = $("#banner"); if (!b) return;
  document.documentElement.style.setProperty("--bh", (getComputedStyle(b).position === "sticky" ? b.offsetHeight : 0) + "px");
}
let fitQ = 0; const fitSoon = () => { cancelAnimationFrame(fitQ); fitQ = requestAnimationFrame(fitBanner); };
addEventListener("resize", fitSoon);
addEventListener("scroll", () => { const t = $("#tools"); if (t) t.classList.toggle("stk", !document.body.classList.contains("fs") && scrollY > 20 && t.getBoundingClientRect().top <= (parseFloat(document.documentElement.style.getPropertyValue("--bh")) || 0) + 1); }, { passive: true });
new MutationObserver(fitSoon).observe($("#banner"), { childList: true, subtree: true });
document.fonts?.ready?.then(fitSoon);
function render() {
  if (A.parent) return;
  const v = $("#view");
  if (!Object.keys(A.classes).length && A.page !== "admin" && A.page !== "setup") {
    v.innerHTML = `<div class="card empty"><h2>Welcome!</h2><p>No classes yet. ${A.owner ? "Open Admin to add your first class and pupils." : "Ask the owner to add classes in Admin."}</p>${A.owner ? `<button class="btn p" onclick="APP.go('admin')">Go to Admin</button>` : ""}</div>`; return;
  }
  ({ home: renderHome, class: renderClass, tracker: renderTracker, overview: renderOverview, setup: renderSetup, admin: renderAdmin }[A.page] || renderClass)();
}
A.render = render;
// headings and buttons in words only: a picture in front of the words is left out (one that stands alone stays)
{ const v = $("#view"), PIC = /^\s*(?:\p{Extended_Pictographic}|[\u2190-\u21ff\u270f\u270d])[\ufe0f\u200d\p{Extended_Pictographic}\p{Emoji_Modifier}]*\s+(?=\S)/u;
  const plain = () => v.querySelectorAll("h2,h3,.btn,.ovtabs button").forEach(e => { const t = e.firstChild; if (t && t.nodeType === 3 && PIC.test(t.data)) t.data = t.data.replace(PIC, ""); });
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; plain(); }); }).observe(v, { childList: true, subtree: true }); }
const classSel = (id = "csel") => `<select id="${id}" aria-label="Class">${Object.values(A.classes).sort((a, b) => (a.name || "").localeCompare(b.name || "")).map(c => `<option value="${esc(c.id)}" ${c.id === A.cid ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>`;
A.classSel = classSel;

// ---------- HOME: the teacher's classes, who needs them, this week's top pupils ----------
function hIco(k) {
  const d = { home: "M4 11l8-7 8 7M6 9.5V20h12V9.500M10 20v-5h4v5", class: "M8 11a3.200 3.200 0 1 0 0-6.400A3.200 3.200 0 0 0 8 11zM2.500 19.500c0-3.500 2.400-5.500 5.500-5.500s5.500 2 5.500 5.500M16 11a2.800 2.800 0 1 0 0-5.600M16.500 14c2.900 0 5 1.900 5 5", tracker: "M12 7c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5.500C17 5 14 5.500 12 7zM12 7v12.500", overview: "M5 20v-8M12 20V5M19 20v-5M3.500 20h17", setup: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", admin: "M12 3.500l7.500 3v5c0 4.500-3 7.500-7.500 9-4.500-1.500-7.500-4.500-7.500-9v-5zM9 12l2.200 2.200L15 10",
    arrow: "M5 12h14M13 6l6 6-6 6", star: "M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z", cup: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6M10 17h4", rep: "M6 3.500h8l4 4V20.500H6zM14 3.500v4h4M9 12h6M9 15.500h6", hall: "M3.500 5h17v11h-17zM9 20h6M12 16v4", quran: "M6 4h12v16H6zM9.500 8h5M12 12l2 2-2 2-2-2z" }[k];
  return d ? `<svg class="hico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` : "";
}
const HM = { sub: {}, D: {}, all: false, q: 0 };   // each class shown on Home is listened to, so the figures stay right while it is open
const hmKey = () => "schl.mine." + (A.uid || "");
const hmSorted = () => Object.values(A.classes).sort((a, b) => (a.name || "").localeCompare(b.name || "", undefined, { numeric: true }));
function hmMine() { let m = null; try { m = JSON.parse(localStorage.getItem(hmKey()) || "null"); } catch (e) { } const all = hmSorted(), l = Array.isArray(m) ? all.filter(c => m.includes(c.id)) : all; return l.length ? l : all; }
function hmListen(cs) {
  const keep = new Set(cs.map(c => c.id));
  for (const id in HM.sub) if (!keep.has(id)) { try { HM.sub[id](); } catch (e) { } delete HM.sub[id]; delete HM.D[id]; }
  cs.forEach(c => { if (HM.sub[c.id]) return; HM.sub[c.id] = () => { };
    HM.sub[c.id] = A.db.collection("pupils").where("cid", "==", c.id).onSnapshot(s => { HM.D[c.id] = s.docs.map(d => ({ id: d.id, ...d.data() })); if (A.page === "home" && !HM.q) HM.q = setTimeout(() => { HM.q = 0; if (A.page === "home") renderHome(); }, 120); }, e => { console.warn(e); HM.D[c.id] = HM.D[c.id] || []; delete HM.sub[c.id]; }); });
}
// why a pupil is on the list, most pressing first
function hmWhy(p) {
  const w = weeksUnread(p); if (w >= 2 && !readThisWeek(p)) return [100 + w, `Not read for ${w} weeks`];
  if (targetStatus(p).s === "behind") return [50, "Behind the half-term target"];
  const t = (p.tests || []).filter(x => !x.ab).sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 2), mx = gmax(yearP(p));
  return t.length === 2 && t.every(x => x.g / mx <= .4) ? [40, "Last two tests were low"] : null;
}
function hmOpen(cid, page, pid) {
  if (cid && A.classes[cid] && cid !== A.cid) { A.cid = cid; try { localStorage.setItem("schl.cid", cid); } catch (e) { } subPupils(); }
  if (cid && HM.D[cid] && !Object.keys(A.P).length) HM.D[cid].forEach(p => A.P[p.id] = p);
  if (pid) A.pid = pid; go(page);
}
async function hmPick() {
  const mine = new Set(hmMine().map(c => c.id));
  const r = await dialog(`<h2>Choose my classes</h2><p class="muted">Home shows only the ones you tick, on this device. You can still open any class from the Class page.</p><div class="hmticks">${hmSorted().map(c => `<label class="sw"><input type="checkbox" name="c_${esc(c.id)}" ${mine.has(c.id) ? "checked" : ""}>${esc(c.name)}</label>`).join("")}</div><div class="row" style="margin-top:14px"><button class="btn p" data-v="ok">Save</button><button class="btn" data-v="x">Cancel</button></div>`);
  if (r.v !== "ok") return; const l = hmSorted().filter(c => r.form["c_" + c.id]).map(c => c.id); if (!l.length) return toast("Tick at least one class.");
  try { if (l.length === Object.keys(A.classes).length) localStorage.removeItem(hmKey()); else localStorage.setItem(hmKey(), JSON.stringify(l)); } catch (e) { } renderHome();
}
function renderHome() {
  const cs = hmMine(); hmListen(cs);
  const ready = cs.every(c => HM.D[c.id]), hol = holiday(wk(new Date())), mon = +monday(new Date()), D = c => HM.D[c.id] || [], n = (x, w) => `${x} ${w}${x === 1 ? "" : "s"}`;
  const P = cs.flatMap(c => D(c).map(p => ({ p, c }))), left = P.filter(x => !readThisWeek(x.p)).length;
  const who = (A.me.name || "").trim(), nmH = !who || /@/.test(who) ? "" : /^(ustaadh|ustadh|ustaad|ustadha|ustaadha|mufti|mawlana|maulana|molana|shaykh|sheikh|sh|mr|mrs|miss|ms|apa|appa|qari|hafiz|imam|dr)\b/i.test(who) ? who : who === "Hasan" || (A.isOwner && /^hasan\b/i.test(who)) ? "Ustaadh Hasan" : who;
  const line = !ready ? "Counting up the week…" : !P.length ? "No pupils in these classes yet." : hol ? "It’s a holiday week." : left ? `${n(left, "pupil")} still ${left === 1 ? "needs" : "need"} to read to you this week.` : "Every pupil has read this week, alhamdulillah.";
  const need = P.map(x => ({ ...x, w: hmWhy(x.p) })).filter(x => x.w).sort((a, b) => b.w[0] - a.w[0] || nm(a.p).localeCompare(nm(b.p))), show = HM.all ? need : need.slice(0, 4);
  const top = P.map(x => ({ ...x, v: sum((x.p.log || []).filter(l => l.t >= mon && l.t >= (x.p.resetAt || 0)).map(l => l.v)) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v || nm(a.p).localeCompare(nm(b.p))).slice(0, 3);
  const face = p => R.avatar(p.fruit, "", seedOf(p));
  const pod = (x, i) => x ? `<button class="hmp p${i + 1}" data-hc="${esc(x.c.id)}" data-go="tracker" data-pid="${esc(x.p.id)}">${face(x.p)}<span class="hmst"><b>${ord(i + 1)}</b>${n(x.v, "point")}</span><span class="hmn">${esc(nm(x.p))}</span></button>` : "";
  const L = [["duaas", "tracker", "Duaas"], ["read", "star", "Reading points"], ["league", "cup", "Class league"], ["rep", "rep", "Student reports"], ["hall", "hall", "Hall display"]];
  $("#view").innerHTML = `<section class="hmhero"><div class="hmhi"><p>${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p><h1>Assalaamu alaikum${nmH ? `,<br>${esc(nmH)}` : ""}</h1><p id="hmline">${line}</p></div><img src="../img/as-suffa-building.webp?v=4" alt="${esc(window.SCHOOL.name)}"></section>
  <div class="hmwrap"><section class="card"><div class="hmh"><h2>Your classes</h2>${Object.keys(A.classes).length > 1 ? `<button class="btn sm" id="hmpick">Choose my classes</button>` : ""}</div>
   <div class="hmcs">${cs.map(c => { const l = D(c), rd = l.filter(readThisWeek).length; return `<div class="hmc"><div class="hmct"><div><h3>${esc(c.name)}</h3><span>${HM.D[c.id] ? n(l.length, "pupil") : "Loading…"}</span></div><div class="hmf" aria-hidden="true">${l.slice(0, 3).map(face).join("")}</div></div>
     <div class="hmr"><span>Read this week</span><b>${rd} of ${l.length}</b></div><i class="ovbar"><i style="width:${l.length ? rd / l.length * 100 : 0}%"></i></i>
     <div class="hmb"><button class="btn o" data-hc="${esc(c.id)}" data-go="class" aria-label="Give points, ${esc(c.name)}">Give points</button><button class="btn hmo" data-hc="${esc(c.id)}" data-go="tracker" aria-label="Add a test, ${esc(c.name)}">Add a test</button></div></div>`; }).join("")}</div></section>
  <div class="hm2"><section class="card" id="hmneed"><div class="hmh"><h2>Needs your attention</h2>${need.length > 4 ? `<button class="btn sm" id="hmall">${HM.all ? "Show fewer" : "See all " + need.length}</button>` : ""}</div>
    ${show.map(x => `<button class="hmrow" data-hc="${esc(x.c.id)}" data-go="tracker" data-pid="${esc(x.p.id)}">${face(x.p)}<span class="hmw"><b>${esc(nm(x.p))}</b><small>${esc(x.c.name)}</small></span><span class="hmy">${esc(x.w[1])}</span><span class="hmgo">Open</span></button>`).join("") || `<p class="muted">${ready ? "Nobody just now, alhamdulillah." : "Loading…"}</p>`}</section>
   <section class="card" id="hmtop"><h2>Top pupils this week</h2>${top.length ? `<div class="hmpod">${pod(top[1], 1)}${pod(top[0], 0)}${pod(top[2], 2)}</div>` : `<p class="muted">${ready ? "No points given yet this week. The first three will stand here." : "Loading…"}</p>`}</section></div>
  <nav class="hml" id="hmlinks" aria-label="Shortcuts">${L.map(([a, i, t]) => `<button data-l="${a}">${hIco(i)}<span>${t}</span></button>`).join("")}<a href="../index.html">${hIco("quran")}<span>Open the Qur’an app</span></a></nav></div>`;
  const pk = $("#hmpick"), al = $("#hmall"); if (pk) pk.onclick = hmPick; if (al) al.onclick = () => { HM.all = !HM.all; renderHome(); };
  $("#view").querySelectorAll("[data-hc]").forEach(b => b.onclick = () => { SND.unlock(); hmOpen(b.dataset.hc, b.dataset.go, b.dataset.pid); });
  const tl = id => { const b = document.getElementById(id); if (b && !b.hidden) b.click(); else toast("SchoolTilaawah is still connecting. Try again in a moment."); };
  $("#hmlinks").onclick = e => { const b = e.target.closest("[data-l]"); if (!b) return; ({ duaas: () => { A.ovTab = "du"; hmOpen(A.cid, "overview"); }, read: () => tl("tlBtn"), league: () => tl("tlLgC"), rep: () => { A.ovTab = "class"; hmOpen(A.cid, "overview"); setTimeout(() => $("#srep")?.click(), 60); }, hall: openHall })[b.dataset.l](); };
}

// ---------- CLASS SCREEN ----------
function visible() {
  const all = pupils(); if (A.tab === "all") return all;
  const g = (cls()?.groups || []).find(g => g.id === A.tab); if (!g) { A.tab = "all"; return all; }
  return all.filter(p => g.m.includes(p.id));
}
function tabsHTML() {
  const gs = cls()?.groups || [];
  return `<div class="tabs" id="gtabs"><button data-t="all" class="${A.tab === "all" ? "on" : ""}">All pupils</button>${gs.map(g => `<button data-t="${esc(g.id)}" class="${A.tab === g.id ? "on" : ""}">${esc(g.name)}<small>${g.m.filter(id => A.P[id]).length}</small></button>`).join("")}<button class="gedit" data-ge="1">Edit groups</button></div>`;
}
function toolsHTML() {
  const T = R.TOOL, fs = document.body.classList.contains("fs");
  const ib = (a, t, svg, on, n) => `<button class="${on ? "on" : ""}" data-a="${a}" data-tip="${t}"${n ? "" : ` aria-label="${t}"`}>${svg}${n ? `<span>${n}</span>` : ""}</button>`;
  return classSel() + ib("all", "Whole class points", T.people, false, "Whole class") + ib("sel", "Select several", T.tick, A.selMode && !A.wcMode, "Select several") + ib("wc", "Whole-class mode (untick pupils)", T.ticks, A.wcMode, "Tick everyone")
    + (A.selMode ? `<button class="give" data-a="give" data-tip="Give points to the ticked pupils">${T.star}<span>Give to <span id="gcount">${A.sel.size}</span></span></button>` : "")
    + (A.tab !== "all" ? ib("grp", "Reward or sanction this group", T.star, false, "This group") : "")
    + ib("end", "End of lesson", T.flag, false, "End of lesson") + ib("hall", "Hall display: today's top three in the whole school, live", HALL_ICON, false, "Hall display") + ib("fs", fs ? "Leave full screen" : "Full screen: fit every tile", fs ? T.close : T.grid)
    + ib("snd", window.SCHL_MUTE ? "Sounds off" : "Sounds on", window.SCHL_MUTE ? T.mute : T.sound) + `<span class="sep"></span>`;
}
function renderClass() {
  const c = cls(); if (!c) return;
  const fs = document.body.classList.contains("fs");
  $("#tools").innerHTML = toolsHTML(); $("#bandT").textContent = c.name || "Class";
  $("#view").innerHTML = `${tabsHTML()}<div class="tiles ${A.selMode ? "sel" : ""}" id="tiles"></div>`;
  $("#csel").onchange = e => A.setClass(e.target.value);
  $("#gtabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.ge) return go("setup"); A.tab = b.dataset.t; renderClass(); };
  $("#tools").querySelectorAll("[data-a]").forEach(b => b.onclick = e => classAction(b.dataset.a, e));
  renderTilesOnly(); if (fs) fitTiles();
}
// the pupil's character: happy when they have read this week, sad below zero, asleep when absent
const seedOf = p => [...String(p.id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % 997;
const avaOf = p => R.avatar(p.fruit, p.absent ? "sleep" : pts(p) < 0 ? "sad" : readThisWeek(p) ? "happy" : "", seedOf(p));
function shortName(p) { return nm(p); }   // names are shown in full
function tileSig(p, cr) { return JSON.stringify([pts(p), p.fruit, p.first, p.last, p.absent, readThisWeek(p), weeksUnread(p), cr, A.sel.has(p.id), A.selMode, (p.cm || []).length > 0]); }
function tileHTML(p, cr) {
  const v = pts(p), lv = R.levelOf(v), read = readThisWeek(p), wu = weeksUnread(p);
  const place = cr != null ? `<span class="plc p${cr + 1}" title="${["First", "Second", "Third"][cr]} this lesson">${["1st", "2nd", "3rd"][cr]}</span>` : "";
  return `<div class="tile ${p.absent ? "away" : ""} ${A.sel.has(p.id) ? "ticked" : ""}" data-id="${esc(p.id)}" title="${R.LEVELN[lv]} level" style="--fc:${(R.BY[p.fruit] || R.FRUITS[0]).c}">
   <div class="in">${place}<span class="ck">✓</span><button class="ab" data-ab="1" title="${p.absent ? "Mark present" : "Mark absent"}" aria-label="${p.absent ? "Mark present" : "Mark absent"}">${R.TOOL.away}</button>
   <button class="fr" data-fr="1" aria-label="Open ${esc(nm(p))}">${avaOf(p)}</button>
   <div class="nm${nm(p).length > 15 ? " lng" : ""}"><span>${esc(shortName(p))}</span>${(p.cm || []).length ? `<i title="Has comments">${R.TOOL.bubble}</i>` : ""}</div><div class="pt ${v < 0 ? "neg" : ""}">${v}<small> point${v === 1 ? "" : "s"}</small></div>
   <div class="chips"><span class="rd ${p.absent ? "aw" : read ? "ok" : wu >= 3 ? "wk3" : wu ? "wk" : "no"}">${p.absent ? "Absent" : read ? "Read this week" : wu ? `Not read for ${wu} week${wu > 1 ? "s" : ""}` : "Not read yet"}</span></div></div></div>`;
}
const tileCache = {};
function renderTilesOnly() {
  const box = $("#tiles"); if (!box || A.page !== "class") return;
  const list = visible(), cr = crowns(pupils());
  if (!list.length) { box.innerHTML = `<div class="empty" style="grid-column:1/-1">No pupils here yet.</div>`; return; }
  const ids = list.map(p => p.id).join(",");
  if (box.dataset.ids !== ids) { box.innerHTML = list.map(p => tileHTML(p, cr[p.id])).join(""); box.dataset.ids = ids; list.forEach(p => tileCache[p.id] = tileSig(p, cr[p.id])); }
  else list.forEach(p => { const sig = tileSig(p, cr[p.id]); if (tileCache[p.id] !== sig) { tileCache[p.id] = sig; const el = box.querySelector(`[data-id="${CSS.escape(p.id)}"]`); if (el) el.outerHTML = tileHTML(p, cr[p.id]); } });
  box.onclick = e => {
    const t = e.target.closest(".tile"); if (!t) return; const id = t.dataset.id; SND.unlock();
    if (e.target.closest("[data-ab]")) { mutate(id, d => d.absent = !d.absent); setTimeout(renderTilesOnly, 20); return; }
    if (A.selMode) { A.sel.has(id) ? A.sel.delete(id) : A.sel.add(id); renderTilesOnly(); updGive(); tickSheet(); return; }
    { const r = t.getBoundingClientRect(); if (!box.classList.contains("mini") && e.clientX - r.left < r.width * .28 && e.clientY - r.top < r.height * .22) { A.sel.has(id) ? A.sel.delete(id) : A.sel.add(id); SND.pop(); renderTilesOnly(); updGive(); return; } }
    if (e.target.closest("[data-fr]")) { openDetail(id); return; }
    openSheet([id], "ind", nm(A.P[id]));
  };
  updGive(); miniSync();
}
function updGive() {
  const g = $("#gcount"); if (g) g.textContent = A.sel.size;
  const b = document.querySelector('#tools [data-a="sel"]'); if (!b) return;
  let c = b.querySelector(".bdg"); if (!c) { c = document.createElement("span"); c.className = "bdg"; b.appendChild(c); }
  const picked = !A.selMode && A.sel.size; c.textContent = picked ? A.sel.size : ""; b.classList.toggle("has", !!picked);
  b.dataset.tip = picked ? `Give points to the ${A.sel.size} selected pupil${A.sel.size > 1 ? "s" : ""}` : "Select several";
}
function fitTiles() {
  const box = $("#tiles"); if (!box) return; const n = Math.max(1, visible().length);
  const top = ($("#tools")?.offsetHeight || 56) + ($("#gtabs")?.offsetHeight || 46) + 16;
  const W = innerWidth - 24, H = innerHeight - top - 30; let best = 80;
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c); const w = Math.min((W - 10 * (c - 1)) / c, ((H - 10 * (r - 1)) / r) * .86); if (w > best) best = w; }
  box.style.gridTemplateColumns = `repeat(auto-fill,minmax(${Math.floor(best - 2)}px,1fr))`;
}
addEventListener("resize", () => { if (document.body.classList.contains("fs")) fitTiles(); });
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("fs")) { document.body.classList.remove("fs"); renderClass(); } });
async function classAction(a, e) {
  SND.unlock(); const present = pupils().filter(p => !p.absent);
  if (a === "all") openSheet(present.map(p => p.id), "class", "Whole class (" + present.length + " present)");
  if (a === "sel" && !A.selMode && A.sel.size) { openSheet([...A.sel], "grp", A.sel.size + " selected pupil" + (A.sel.size > 1 ? "s" : "")); sheetConfirm = true; return; }
  if (a === "sel") { A.wcMode = false; A.selMode = !A.selMode; A.sel.clear(); renderClass(); tickSheet(); }
  if (a === "wc") { A.wcMode = !A.wcMode; A.selMode = A.wcMode; A.sel = new Set(A.wcMode ? visible().filter(p => !p.absent).map(p => p.id) : []); renderClass(); tickSheet(); }
  if (a === "give") { if (!A.sel.size) return toast("Tick some pupils first."); openSheet([...A.sel], "grp", A.sel.size + " ticked pupils"); }
  if (a === "grp") { const g = (cls().groups || []).find(g => g.id === A.tab); if (g) openSheet(g.m.filter(id => A.P[id] && !A.P[id].absent), "grp", g.name); }
  if (a === "snd") { window.SCHL_MUTE = !window.SCHL_MUTE; try { localStorage.setItem("schl.mute", window.SCHL_MUTE ? "1" : "0"); } catch (x) { } if (!window.SCHL_MUTE) SND.pop(); $("#tools").innerHTML = toolsHTML(); renderClass(); }
  if (a === "shuf") shuffleGroups();
  if (a === "end") endLesson();
  if (a === "hall") openHall();
  if (a === "fs") {
    if (document.body.classList.contains("fs")) { document.body.classList.remove("fs"); try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (x) { } renderClass(); }
    else { document.body.classList.add("fs"); try { await document.documentElement.requestFullscreen(); } catch (x) { } renderClass(); setTimeout(fitTiles, 300); setTimeout(fitTiles, 900); }
  }
}
async function shuffleGroups() {
  const c = cls(); const gs = c.groups || [];
  if (!gs.length) {
    const r = await dialog(`<h2>Make groups</h2><p>There are no groups yet. How many random groups should I make?</p><label class="f">Number of groups<input type="number" name="n" min="2" max="10" value="4"></label><div class="row" style="margin-top:10px"><button class="btn p" data-v="ok">Make groups</button><button class="btn" data-v="x">Cancel</button></div>`);
    if (r.v !== "ok") return; const n = Math.max(2, Math.min(10, +r.form.n || 4));
    gs.push(...Array.from({ length: n }, (_, i) => ({ id: uid(), name: "Group " + (i + 1), m: [] })));
  } else if (!await sure("Shuffle everyone into the groups again at random?", "Shuffle")) return;
  const ids = pupils().map(p => p.id).sort(() => Math.random() - .5);
  gs.forEach(g => g.m = []); ids.forEach((id, i) => gs[i % gs.length].m.push(id));
  updDoc("classes/" + c.id, { groups: gs }); SND.pop(); toast("Groups shuffled.");
}

// ---------- skills sheet ----------
let sheetTargets = [], sheetKind = "ind", sheetConfirm = false;
function openSheet(ids, kind, label) {
  if (!ids.length) return toast("Nobody to give points to.");
  sheetTargets = ids; sheetKind = kind; sheetConfirm = false; const S = SET(), one = ids.length === 1 ? A.P[ids[0]] : null;
  const sh = $("#sheet");
  sh.innerHTML = `<div class="hd">${one ? `<div class="f">${avaOf(one)}</div>` : `<div class="f" style="font-size:40px;text-align:center">👥</div>`}<div class="grow"><h3 style="margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap">${esc(label)}${one ? `<button class="shb" data-go="tracker" title="Open ${esc(nm(one))}'s tracker">Tracker</button><button class="shb" data-go="profile" title="Open ${esc(nm(one))}'s profile">Profile</button>` : ""}</h3>${one ? `<span class="ptn ${pts(one) < 0 ? "neg" : ""}"><b>${pts(one)}</b> points now</span>` : `<span class="muted">Points go to everyone listed</span>`}</div><button class="btn" data-x="1">Close ✕</button></div>
  <h3>Skills</h3><div class="sk">${S.skills.map(k => `<button data-s="${esc(k.id)}"><span class="e">${esc(k.e)}</span>${esc(k.n)}<span class="v">+${+k.p}</span></button>`).join("") || `<span class="muted">Add skills in Setup.</span>`}</div>
  <h3 style="color:#c62828">Behaviours to improve</h3><div class="sk bad">${S.beh.map(k => `<button data-b="${esc(k.id)}"><span class="e">${esc(k.e)}</span>${esc(k.n)}<span class="v">−${+k.p}</span></button>`).join("")}</div>`;
  sh.classList.add("show"); requestAnimationFrame(miniSync);
  sh.onclick = e => {
    if (e.target.closest("[data-x]")) return closeSheet();
    const gb = e.target.closest("[data-go]"); if (gb && one) { closeSheet(); if (gb.dataset.go === "tracker") { A.pid = one.id; go("tracker"); } else openDetail(one.id); return; }
    const s = e.target.closest("[data-s]"), b = e.target.closest("[data-b]");
    const kind = sheetKind === "class" ? (s ? "c+" : "c-") : sheetKind;
    if ((s || b) && sheetConfirm) {
      const k = s ? S.skills.find(x => x.id === s.dataset.s) : { ...S.beh.find(x => x.id === b.dataset.b), neg: true }; if (!k) return;
      const n = sheetTargets.length, v = (k.neg ? "−" : "+") + Math.abs(+k.p), ex = e.clientX, ey = e.clientY;
      sure(`Give <b>${v} ${esc(k.n)}</b> to the ${n} selected pupil${n > 1 ? "s" : ""}?<br><span class="muted">${esc(sheetTargets.map(i => A.P[i] ? nm(A.P[i]) : "").filter(Boolean).join(", "))}</span>`, "Yes, give it").then(ok => {
        if (!ok) return;
        award(sheetTargets, k, kind, { clientX: ex, clientY: ey });
        A.sel.clear(); closeSheet(); renderTilesOnly(); updGive(); toast(`${v} ${k.n} given to ${n} pupil${n > 1 ? "s" : ""}.`);
      });
      return;
    }
    if (s) { const k = S.skills.find(x => x.id === s.dataset.s); award(sheetTargets, k, kind, e); }
    if (b) { const k = S.beh.find(x => x.id === b.dataset.b); award(sheetTargets, { ...k, neg: true }, kind, e); }
    if ((s || b) && one) setTimeout(() => { const m = sh.querySelector(".ptn b"); if (m && A.P[one.id]) m.textContent = pts(A.P[one.id]); }, 50);
  };
}
function closeSheet() { $("#sheet").classList.remove("show"); miniSync(); }
// Compact name tiles while the points sheet is open or pupils are being ticked
// while ticking, the skills and behaviours stay open for whoever is ticked
function tickSheet() { if (A.selMode && A.sel.size) openSheet([...A.sel], "grp", A.sel.size + " ticked pupil" + (A.sel.size > 1 ? "s" : "")); else closeSheet(); }
function miniSync() {
  const box = $("#tiles"), sh = $("#sheet"); if (!box) return;
  const open = sh.classList.contains("show") && A.page === "class", on = open || !!A.selMode;
  box.classList.toggle("mini", on);
  box.querySelectorAll(".tile").forEach(t => t.classList.toggle("cur", open && !A.selMode && sheetTargets.includes(t.dataset.id)));
  if (open && !box.dataset.op) { box.dataset.op = 1; scrollTo(0, 0); }
  if (!open) delete box.dataset.op;
  const layout = (cap, avail) => {
    const n = box.children.length || 1, W = box.clientWidth, gap = 8; let best = { h: 0, c: Math.min(n, 8) };
    for (let c = 1; c <= n; c++) { const w = (W - gap * (c - 1)) / c; if (w < 150) break; const rows = Math.ceil(n / c), h = Math.min(w / 2.4, cap, (avail - gap * (rows - 1)) / rows); if (h > best.h + .5 || (h >= best.h - .5 && rows < Math.ceil(n / best.c))) best = { h: Math.max(h, best.h), c }; }
    const h = Math.max(40, Math.floor(best.h)), w = (W - gap * (best.c - 1)) / best.c, mi = Math.max(24, Math.min(60, Math.round(h * .62)));
    box.classList.add("fit"); box.style.setProperty("--mc", best.c); box.style.setProperty("--mh", h + "px"); box.style.setProperty("--mi", mi + "px");
    box.style.setProperty("--mf", Math.max(12, Math.min(23, Math.round(h * .24), Math.floor((w - mi - 48) / 6.6))) + "px");
  };
  if (on) {
    const top = () => box.getBoundingClientRect().top;
    if (open) {
      // names first at a modest size, then the biggest skill buttons that fit, then give any spare room back to the names
      layout(46, 1e9);
      const room = () => innerHeight - Math.max(0, box.getBoundingClientRect().bottom) - 8;
      sh.style.maxHeight = "none"; let cs = 1;
      for (const s of [2.1, 1.9, 1.75, 1.6, 1.48, 1.36, 1.26, 1.18, 1.1, 1.05, 1]) { sh.style.setProperty("--cs", s); cs = s; if (sh.scrollHeight <= room() - 6) break; }
      sh.style.maxHeight = Math.max(200, room()) + "px";
      layout(60, innerHeight - sh.offsetHeight - top() - 14);
      sh.style.maxHeight = Math.max(200, room()) + "px";
    } else layout(120, innerHeight - top() - 14);
  } else { box.classList.remove("fit"); sh.style.removeProperty("--cs"); }
  if (!open) sh.style.maxHeight = "";
  const m = $("#view"); if (m) m.style.paddingBottom = open ? (sh.offsetHeight + 16) + "px" : "";
}

A.openSheet = openSheet;

// ---------- full-screen pupil ----------
const tm = t => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const whoPts = l => { const n = l.by ? esc(l.by) : "the earlier tracker"; return l.k === "test" ? `from a test result marked by <b>${n}</b>` : `${l.v < 0 ? "taken away" : "given"} by <b>${n}</b>`; };
const whoTest = t => t.src === "upload" && !t.by ? "uploaded from a spreadsheet" : `${t.ab ? "marked absent" : "passed"} by <b>${t.by ? esc(t.by) : "the earlier tracker"}</b>`;
function openDetail(id) {
  const p = A.P[id]; if (!p) return; const v = pts(p), list = pupils(), ri = rankInfo(p, list), L = logNow(p);
  const posN = sum(L.filter(l => l.v > 0).map(l => l.v)), negN = -sum(L.filter(l => l.v < 0).map(l => l.v));
  const tg = target(p), lvl = R.levelOf(v), lvlName = ["Starter", "Bronze", "Silver", "Gold", "Lapis", "Ruby", "Royal"].map(x => x + " level")[lvl];
  const q = p.lv?.q?.on ? `Page ${p.lv.q.pg || 1}${p.lv.q.bx ? ", box " + p.lv.q.bx : ""}` : "—";
  const d = $("#detail");
  d.innerHTML = `<div class="big" style="--fc:${(R.BY[p.fruit] || R.FRUITS[0]).c}"><div class="fz">${avaOf(p)}</div><div class="nmb">${esc(nm(p))}</div><button class="x" aria-label="Close">✕</button></div>
  <div class="stats"><h2>${esc(nm(p))}</h2><div class="muted">${esc(R.BY[p.fruit]?.n || "")} · ${esc(cls()?.name || "")} · ${lvlName}</div>
  <div class="kpis"><div class="kpi"><b class="${v < 0 ? "neg" : ""}">${v}</b><span>points (${ord(ri.pos)} of ${ri.n})</span></div><div class="kpi"><b>${qPct(p).toFixed(1)}%</b><span>of the Qur'an memorised</span></div>
  <div class="kpi"><b>${readThisWeek(p) ? "Yes" : "Not yet"}</b><span>read this week</span></div><div class="kpi"><b>${weeksUnread(p)}</b><span>weeks not read</span></div>
  <div class="kpi"><b style="color:#1faa59">+${posN}</b><span>positive points</span></div><div class="kpi"><b style="color:#e53935">${negN ? "−" + negN : 0}</b><span>negative points</span></div></div>
  <p><b>Qaaidah:</b> ${esc(q)}<br><b>Bridge:</b> ${p.lv?.b?.on ? esc(p.lv.b.l || "") : "—"}<br><b>Recitation:</b> ${p.lv?.r?.on ? esc(p.lv.r.l || "") : "—"}<br>${tg ? `<b>Target this week:</b> ${esc(N.SURAH[tg.s - 1][0])} verse ${tg.v}` : ""}</p>
  <h3>Recent points</h3><div class="log">${L.slice(-12).reverse().map(l => `<div class="row" style="gap:6px"><span>${esc(l.e || "")}</span><span class="grow">${esc(l.r)}<br><span class="by">${whoPts(l)}</span></span><b class="${l.v < 0 ? "neg" : ""}">${l.v > 0 ? "+" : ""}${l.v}</b></div>`).join("") || `<span class="muted">No points yet.</span>`}</div>
  <div class="row" style="margin-top:12px"><button class="btn p" data-g="1">Give points</button><button class="btn" data-t="1">Open in tracker</button></div></div>`;
  d.classList.add("show");
  d.onclick = e => { if (e.target.closest(".x")) d.classList.remove("show"); if (e.target.closest("[data-g]")) { d.classList.remove("show"); openSheet([id], "ind", nm(p)); } if (e.target.closest("[data-t]")) { d.classList.remove("show"); A.pid = id; go("tracker"); } };
}
addEventListener("keydown", e => { if (e.key === "Escape") { $("#detail").classList.remove("show"); closeSheet(); } });

// ---------- END OF LESSON finale ----------
async function endLesson() {
  const list = pupils(), cr = crowns(list), ls = cls()?.lessonStart || 0;
  const top = Object.entries(cr).sort((a, b) => a[1] - b[1]).map(([id]) => A.P[id]);
  const earned = p => sum((p.log || []).filter(l => l.t >= ls).map(l => l.v));
  if (!await sure(top.length ? "End the lesson and celebrate the top three? Crowns and absences reset for the next lesson." : "Nobody has earned points this lesson yet. End the lesson anyway?", "End lesson")) return;
  if (top.length) { top.slice(0, 3).forEach((p, i) => mutate(p.id, d => { d.fin = d.fin || {}; const a = (d.fin.l || [0, 0, 0]).slice(); a[i] = (a[i] || 0) + 1; d.fin.l = a; })); await finale(top.map(p => ({ p, pts: earned(p) }))); }
  updDoc("classes/" + A.cid, { lessonStart: Date.now() });
  list.filter(p => p.absent).forEach(p => mutate(p.id, d => d.absent = false));
  list.forEach(p => p.pUid && schedulePV(p.id)); list.forEach(p => p.pvKey && schedulePV(p.id));
  toast("Lesson ended. Crowns have been reset.");
}
function finale(top, o = {}) {
  return new Promise(res => {
    const f = $("#finale"), slotOf = [1, 0, 2]; // DOM order of steps: 2nd, 1st, 3rd
    const medal = (c1, c2) => `<svg viewBox="0 0 40 66" class="medal"><defs><linearGradient id="mg${c1.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c1}"/><stop offset=".7" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
      <path d="M5 0 L17 33 L23 33 L11 0Z" fill="#c62828"/><path d="M8 0 L19 30" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M35 0 L23 33 L17 33 L29 0Z" fill="#1565c0"/><path d="M32 0 L21 30" stroke="#fff" stroke-width="2" opacity=".7"/>
      <rect x="15" y="31" width="10" height="5" rx="1.5" fill="${c2}"/><circle cx="20" cy="47" r="16" fill="url(#mg${c1.slice(1)})" stroke="${c2}" stroke-width="2"/><circle cx="20" cy="47" r="11.5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>
      <path d="M20 38l3 6 6.5.8-4.8 4.4 1.3 6.4L20 52.4l-6 3.2 1.3-6.4-4.8-4.4 6.5-.8z" fill="${c2}" opacity=".8"/><ellipse cx="14" cy="41" rx="4" ry="2" fill="#fff" opacity=".6" transform="rotate(-35 14 41)"/></svg>`;
    const wreath = `<svg class="wreath" viewBox="0 0 120 90"><g fill="#7a5a00">${Array.from({ length: 7 }, (_, k) => { const a = 200 + k * 20; const x = 60 + Math.cos(a * Math.PI / 180) * 44, y = 50 + Math.sin(a * Math.PI / 180) * -40; return `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" transform="rotate(${a - 90} ${x} ${y})"/><ellipse cx="${120 - x}" cy="${y}" rx="9" ry="4" transform="rotate(${90 - a} ${120 - x} ${y})"/>`; }).join("")}</g></svg>`;
    const cols = ["#ff4fd8", "#4fc3f7", "#fff2b0", "#7cff9a", "#b388ff"];
    const rig = cols.map((c, i) => { const x = 10 + i * 20; return `<div class="lamp" style="left:calc(${x}vw - 23px);--c:${c};--a1:${-22 + i * 7}deg;--a2:${14 + i * 5}deg;animation-duration:${5 + i * 1.3}s"></div><div class="beam" style="left:${x}vw;background:linear-gradient(${c},transparent 90%);--a1:${-22 + i * 7}deg;--a2:${14 + i * 5}deg;animation-duration:${5 + i * 1.3}s"></div>`; }).join("");
    let heads = ""; const rows = ["a", "b", "c"], gsC = ["#39ff14", "#ff2bd6", "#2bf0ff", "#fff200"];
    rows.forEach((r, ri) => { let g = ""; for (let x = ri * 11; x < 1000; x += 31 + (x % 7)) { const y = 40 + ri * 10 + (x * 7 % 9), hr = 10 + (x % 3), up = (x / 31 + ri) % 4 === 0, stick = (x / 31 + ri) % 6 === 1;
      g += `<ellipse cx="${x}" cy="${y}" rx="${hr * .9}" ry="${hr}"/><path d="M${x - 18} 122 Q${x - 18} ${y + 12} ${x} ${y + 12} Q${x + 18} ${y + 12} ${x + 18} 122Z"/>`;
      if (up) g += `<path d="M${x - 9} ${y + 16} L${x - 18} ${y - 14} M${x + 9} ${y + 16} L${x + 18} ${y - 14}" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="${x - 18}" cy="${y - 16}" r="4.5"/><circle cx="${x + 18}" cy="${y - 16}" r="4.5"/>`;
      if (stick) g += `<g class="gs" style="animation-delay:${(x % 10) / 10}s"><path d="M${x + 10} ${y + 14} L${x + 14} ${y - 6}" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M${x + 14} ${y - 6} L${x + 16} ${y - 24}" stroke="${gsC[x % 4]}" stroke-width="4" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${gsC[x % 4]})"/></g>`; }
      heads += `<g class="row ${r}" fill="${["#14082a", "#1f0f3e", "#2c1656"][ri]}" color="${["#14082a", "#1f0f3e", "#2c1656"][ri]}">${g}</g>`; });
    f.innerHTML = `<canvas id="fsky"></canvas><canvas id="fwc"></canvas><div class="rig"></div>${rig}
      <div class="floor"></div>${[0, 1, 2].map(k => `<div class="pool" id="pool${k}"></div>`).join("")}
      <div class="fin-t"><span>${esc(o.title || "End of lesson!")}</span></div><div class="fin-s" id="fsub"></div>
      <div class="burst"></div>
      <div class="podium">${[1, 0, 2].map(i => `<div class="step s${i + 1}">${i === 0 ? wreath : ""}<b class="num">${i + 1}</b><div class="plate"><b>${top[i] ? esc(nm(top[i].p)) : ""}</b><span>${top[i] ? (o.cls && A.classes[top[i].p.cid] ? esc(A.classes[top[i].p.cid].name) + " · " : "") + "+" + top[i].pts + " points " + (o.unit || "this lesson") : ""}</span></div></div>`).join("")}</div>
      ${top.map((t, i) => `<div class="runner ${i === 1 ? "from-right" : ""}" id="run${i}"><i class="sh"></i><div class="bod"><div class="rcrown">${R.crownSvg(["#ffd700", "#d7dde3", "#cd7f32"][i])}</div>${R.fruit(t.p.fruit, { limbs: true })}${medal(...[["#ffe27a", "#b8860b"], ["#f4f7fa", "#8a97a6"], ["#f0b27a", "#8a4b17"]][i])}</div></div>`).join("")}
      <canvas id="fatmo"></canvas><div class="apron"></div><div class="foot">${"<i></i>".repeat(14)}</div>
      <div class="crowd"><svg viewBox="0 0 1000 120" preserveAspectRatio="none">${heads}</svg></div>
      <canvas id="fconf"></canvas><div class="flare" id="fflare"></div><div class="flash" id="fflash"></div><div class="vign"></div>
      <div class="curtain l"></div><div class="curtain r"></div><div class="valance"></div><div class="bulbs">${"<i></i>".repeat(46)}</div>
      <button class="skip" id="finx">Skip »</button>`;
    f.classList.add("show"); SND.unlock();
    const sky = $("#fsky"), sx = sky.getContext("2d"); let stars = [], skyRun = true;
    const fitSky = () => { sky.width = sky.clientWidth; sky.height = sky.clientHeight; stars = Array.from({ length: 180 }, () => ({ x: Math.random() * sky.width, y: Math.random() * sky.height * .55, r: Math.random() * 1.5 + .3, p: Math.random() * 6.28 })); };
    fitSky(); (function tw() { if (!skyRun) return; sx.clearRect(0, 0, sky.width, sky.height); stars.forEach(s => { s.p += .03; sx.globalAlpha = .35 + .65 * Math.abs(Math.sin(s.p)); sx.fillStyle = "#fff"; sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 7); sx.fill(); }); requestAnimationFrame(tw); })();
    const at2 = R.Atmos($("#fatmo")); at2.start();
    const fw = R.Fireworks($("#fwc"), (x, y, c) => at2.glow(x, y, c)), cf = R.Confetti($("#fconf")); fw.start(0); cf.start();
    const T = []; const at = (ms, fn) => T.push(setTimeout(fn, ms));
    const say = txt => { $("#fsub").innerHTML = txt.split(" ").map((w, i) => `<span style="animation-delay:${i * .12}s">${esc(w)}</span>`).join(" "); };
    const flash = () => { const e = $("#fflash"); e.classList.remove("go"); void e.offsetWidth; e.classList.add("go"); };
    const flare = y => { const e = $("#fflare"); e.style.top = y + "px"; e.classList.remove("go"); void e.offsetWidth; e.classList.add("go"); };
    const done = () => { T.forEach(clearTimeout); skyRun = false; fw.stop(); cf.stop(); at2.stop(); f.classList.remove("show"); f.innerHTML = ""; res(); };
    $("#finx").onclick = done;
    const steps = [...f.querySelectorAll(".step")], stepOf = i => steps[slotOf[i]];
    const pool = i => { const sr = stepOf(i).getBoundingClientRect(), p = $("#pool" + i); p.style.left = (sr.left + sr.width / 2) + "px"; p.classList.add("on"); };
    // sit each crown down on its own fruit's head: measure the top of the fruit's drawn shape
    const seat = r => {
      const svg = r.querySelector("svg.fruit"), body = svg?.querySelector(".fbody"), cr = r.querySelector(".rcrown"); if (!svg || !body || !cr) return;
      try {
        const bb = body.getBBox(), k = svg.getBoundingClientRect().width / 120, bod = r.querySelector(".bod");
        const w = Math.min(bb.width * k * .78, svg.clientWidth * .5); cr.style.width = w + "px";
        const h = w * 84 / 100, headTop = (bb.y + 6) * k, cx = (bb.x + bb.width / 2 + 10) * k;
        cr.style.left = cx + "px"; cr.style.top = (headTop + bb.height * k * .1 - h * .86) + "px";
      } catch (e) { }
    };
    const landOn = (r, i) => { const sr = stepOf(i).getBoundingClientRect(); r.style.left = (sr.left + sr.width / 2 - r.offsetWidth / 2) + "px"; return sr; };
    const landFx = (r, i) => { r.classList.remove("air"); r.classList.add("land"); const sr = stepOf(i).getBoundingClientRect(); at2.puff(sr.left + sr.width / 2, sr.top); setTimeout(() => r.classList.remove("land"), 600); };
    const reveal = (i, t0) => {
      const r = $("#run" + i); if (!r) return;
      if (i === 0) {
        at(t0, () => { const sr = stepOf(0).getBoundingClientRect(); r.classList.add("rise", "limbsout"); r.style.transition = "none"; landOn(r, 0); r.style.bottom = (innerHeight - sr.bottom) + "px"; void r.offsetWidth; r.style.transition = ""; });
        at(t0 + 100, () => { const sr = stepOf(0).getBoundingClientRect(); r.style.bottom = (innerHeight - sr.top + 2) + "px"; f.classList.add("win"); pool(0); SND.whoosh(); });
        at(t0 + 2100, () => { r.classList.remove("rise"); seat(r); r.classList.add("crowned"); landFx(r, 0); SND.crash(); SND.fanfare(); flash(); flare(stepOf(0).getBoundingClientRect().top - r.offsetHeight * .6); stepOf(0).classList.add("named"); fw.salvo(10); const W = innerWidth; cf.cannon(W * .04, innerHeight * .8, 1, 170); cf.cannon(W * .96, innerHeight * .8, -1, 170); f.classList.add("roar"); at2.flashes(.35); SND.cheer(); SND.clap(50); });
        at(t0 + 3100, () => { r.classList.add("medalled", "cheer"); SND.pop(); });
      } else {
        at(t0, () => { r.classList.add("limbsout"); SND.pop(); });
        at(t0 + 600, () => { r.classList.add("run"); landOn(r, i); });
        at(t0 + 3000, () => { r.classList.remove("run"); r.classList.add("air"); const sr = stepOf(i).getBoundingClientRect(); r.style.bottom = (innerHeight - sr.top + 2) + "px"; pool(i); });
        at(t0 + 3600, () => { landFx(r, i); SND.crash(); flash(); stepOf(i).classList.add("named"); fw.salvo(4); at2.flashes(.15); SND.clap(20); });
        at(t0 + 4000, () => { seat(r); r.classList.add("crowned"); SND.pop(); });
        at(t0 + 4700, () => { r.classList.add("medalled", "cheer"); SND.pop(); at2.flashes(.04); });
      }
    };
    at(400, () => SND.drumroll(1.6));
    at(1800, () => { f.classList.add("open", "lit"); SND.cheer(); fw.start(.35); at2.flashes(.06); });
    at(3600, () => { say(o.lead || "And the top three of the lesson are…"); at2.flashes(.02); });
    let t = 5800;
    if (top[2]) { at(t, () => { say("In 3rd place…"); SND.drumroll(1.5); }); reveal(2, t + 1500); t += 6400; }
    if (top[1]) { at(t, () => { say("In 2nd place…"); SND.drumroll(1.5); }); reveal(1, t + 1500); t += 6400; }
    at(t, () => { say("And the winner is…"); SND.drumroll(2.4); }); reveal(0, t + 2400); t += 6200;
    at(t, () => { $("#fsub").innerHTML = ""; $(".fin-t").innerHTML = `<span>Congratulations!</span>`; top.forEach((_, i) => { const r = $("#run" + i); if (r) { r.classList.remove("dance"); r.classList.add(i === 0 ? "jumpw" : "cheer"); } }); fw.start(1.6); cf.rain(3); at2.flashes(.2); SND.cheer(); SND.clap(60); SND.fanfare(); });
    at(t + 4000, () => fw.salvo(12));
    at(t + 13000, done);
  });
}
A.finale = finale;

// ---------- WHOLE SCHOOL: end-of-week finale and the live hall display ----------
const PLANE_HTML = `<i class="plane" aria-hidden="true"><span class="prope"></span><span class="pban" lang="ar" dir="rtl">مَا شَاءَ ٱللَّٰه</span><svg class="pjet" viewBox="0 0 64 30"><path d="M4 15c0-2.2 2-3.6 5-3.6h34c6 0 13 1.6 17 3.6-4 2-11 3.6-17 3.6H9c-3 0-5-1.4-5-3.6z" fill="#fff" stroke="#3a4a63" stroke-width="1.2"/><path d="M28 12 20 1.5h6.5L40 12z" fill="#e8453c" stroke="#3a4a63" stroke-width="1"/><path d="M28 18 20 28.5h6.5L40 18z" fill="#c9362e" stroke="#3a4a63" stroke-width="1"/><path d="M5 12.6 2 4h5.5l6 8.4z" fill="#e8453c" stroke="#3a4a63" stroke-width="1"/><path d="M52 12.8c2.5.3 4.8 1 6.4 2.2-1.6.1-4.1 0-6.4-.3z" fill="#7fd3ff"/><g fill="#7fd3ff"><circle cx="22" cy="15" r="1.4"/><circle cx="27" cy="15" r="1.4"/><circle cx="32" cy="15" r="1.4"/><circle cx="37" cy="15" r="1.4"/><circle cx="42" cy="15" r="1.4"/></g><path d="M8 16.4h44" stroke="#2f9be8" stroke-width="1.2"/><g class="pprop"><ellipse cx="61.5" cy="15" rx="1.3" ry="7" fill="#3a4a63" opacity=".55"/></g></svg></i>`;
const HALL_ICON = `<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="13" rx="2.2" fill="currentColor"/><rect x="4.5" y="7" width="15" height="9" rx="1" fill="#0f2f55"/><path d="M8.2 14.6l1.3-3 1.4 1.6 1.1-3.4 1.2 3.4 1.4-1.6 1.3 3z" fill="#ffd700"/><path d="M9 21h6M12 18v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
async function allPupils() {
  const s = await A.db.collection("pupils").get();
  return s.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => A.classes[p.cid]);
}
const weekStartT = () => A.set.weekStart || +monday(new Date());
const earnedSince = (p, t0) => sum((p.log || []).filter(l => l.t >= t0).map(l => l.v));
function topBy(list, t0) {
  return list.map(p => ({ p, pts: earnedSince(p, t0) })).filter(x => x.pts > 0)
    .sort((a, b) => b.pts - a.pts || nm(a.p).localeCompare(nm(b.p))).slice(0, 3);
}
async function weekFinale() {
  const t0 = weekStartT();
  if (!await sure(`Start the end-of-week finale? It picks the top three in the whole school from points earned since ${fmtD(t0)}. Afterwards the count starts again for next week.`, "Start the finale")) return;
  let list; try { list = await allPupils(); } catch (e) { return dbErr(e); }
  const top = topBy(list, t0);
  if (!top.length) { toast("Nobody has earned points since " + fmtD(t0) + " yet."); return; }
  top.forEach((x, i) => mutate(x.p.id, d => { d.fin = d.fin || {}; const a = (d.fin.w || [0, 0, 0]).slice(); a[i] = (a[i] || 0) + 1; d.fin.w = a; }));
  await finale(top, { title: "End of the week!", lead: "And the top three in the whole school are…", unit: "this week", cls: true });
  const hist = [{ t: Date.now(), from: t0, w: top.map(x => ({ n: nm(x.p), c: A.classes[x.p.cid]?.name || "", pts: x.pts })) }, ...(A.set.weekWinners || [])].slice(0, 12);
  await setDoc("adm/settings", { ...A.set, weekStart: Date.now(), weekWinners: hist });
  toast("Well done everyone! The weekly count has started again.");
  if (await sure("Make PDF certificates for the three winners now?", "Make certificates")) makeCerts(winnerCerts(hist[0]));
}
function celebCard() {
  const last = (A.set.weekWinners || [])[0];
  return `<div class="card celeb"><h3>Whole-school celebrations</h3>
   <div class="celrow">
    <div class="celbox"><div class="celic">🏆</div><div class="grow"><b>End of the week finale</b><p class="muted">The top three pupils in the whole school, from points earned since <b>${esc(fmtD(weekStartT()))}</b>${A.set.weekStart ? " (when this was last pressed)" : " (start of this week)"}. Pressing it starts the count again.</p>
     ${last ? `<p class="muted">Last winners: ${last.w.map((w, i) => `${["🥇", "🥈", "🥉"][i]} ${esc(w.n)} <span class="chip">${esc(w.c)}</span> ${w.pts}`).join(" &nbsp;")}</p>` : ""}
     <button class="btn p" id="wkfin">🏆 Start the end-of-week finale</button></div></div>
    <div class="celbox"><div class="celic">📺</div><div class="grow"><b>Hall display</b><p class="muted">Today's top three in the whole school, updating live as teachers give points, with what each pupil earned their points for. Open it on the hall computer or projector and press full screen. Every teacher can also open it from the Hall display button on the Class page.</p>
     <button class="btn o" id="hallgo">📺 Open the hall display</button></div></div>
    ${certCard()}
   </div></div>`;
}
function wireCeleb() {
  $("#wkfin") && ($("#wkfin").onclick = weekFinale);
  $("#hallgo") && ($("#hallgo").onclick = openHall);
  wireCert();
}

// The hall display: a full-screen stage that listens to every pupil and re-ranks today's points live.
let HALL = null;
function openHall() {
  if (HALL) return;
  const h = document.createElement("div"); h.id = "hall";
  const logo = $("#logoimg")?.src || "", bas = $("#bas img")?.src || "";
  h.innerHTML = `<canvas class="hsky"></canvas><canvas class="hfw"></canvas>
   <header class="hhead"><img class="hlogo" src="${esc(logo)}" alt=""><div class="htitle"><div class="hbas">${bas ? `<img src="${esc(bas)}" alt="">` : ""}</div><h2 class="hall-fd">Fruitful Deeds</h2><div class="hhad">“The most beloved deeds to Allah are those done regularly, even if small.”<small>Bukhari &amp; Muslim</small></div><h1 class="hstars">⭐ Today's stars ⭐</h1><div class="hdate"></div></div><div class="hclock"></div></header>
   <main class="hstage"><div class="hempty">No points yet today.<br><span>The first star of the day could be you!</span></div></main>
   <div class="hticker"><div class="hlabel">Just now</div><div class="htrack"><div class="hmove"></div></div></div>
   <div class="hctl"><button data-h="snd" title="Sound">🔇</button><button data-h="fs" title="Full screen">⛶</button><button data-h="x" title="Close">✕</button></div>
   <div class="hlive"><i></i> Live</div>`;
  document.body.appendChild(h);
  const sky = h.querySelector(".hsky"), sx = sky.getContext("2d"); let stars = [];
  const fit = () => { sky.width = sky.clientWidth; sky.height = sky.clientHeight; stars = Array.from({ length: 140 }, () => ({ x: Math.random() * sky.width, y: Math.random() * sky.height * .7, r: Math.random() * 1.4 + .3, p: Math.random() * 6.28 })); };
  const fw = R.Fireworks(h.querySelector(".hfw"));
  const onR = () => { fit(); fw.fit(); };
  fit(); fw.start(0); addEventListener("resize", onR);
  const st = { run: true, snd: false, unsub: null, list: [], key: "", ids: [], seen: new Set(), first: true, timers: [] };
  HALL = st;
  (function tw() { if (!st.run) return; sx.clearRect(0, 0, sky.width, sky.height); stars.forEach(s => { s.p += .02; sx.globalAlpha = .25 + .6 * Math.abs(Math.sin(s.p)); sx.fillStyle = "#fff"; sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 7); sx.fill(); }); requestAnimationFrame(tw); })();
  const tick = () => {
    const d = new Date();
    h.querySelector(".hclock").textContent = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    h.querySelector(".hdate").textContent = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    if (st.day !== today()) { st.day = today(); draw(true); }
  };
  st.timers.push(setInterval(tick, 5000));
  st.timers.push(setInterval(() => { if (st.ids.length) fw.salvo(2); }, 25000));
  const close = () => {
    st.run = false; st.unsub && st.unsub(); st.timers.forEach(clearInterval); fw.stop && fw.stop();
    removeEventListener("resize", onR); removeEventListener("keydown", key);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    h.remove(); HALL = null;
  };
  const key = e => { if (e.key === "Escape" && !document.fullscreenElement) close(); };
  addEventListener("keydown", key);
  h.querySelector(".hctl").onclick = e => {
    const b = e.target.closest("[data-h]"); if (!b) return;
    if (b.dataset.h === "x") close();
    if (b.dataset.h === "fs") { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); else h.requestFullscreen?.().catch(() => { }); }
    if (b.dataset.h === "snd") { st.snd = !st.snd; b.textContent = st.snd ? "🔊" : "🔇"; if (st.snd) { SND.unlock(); SND.pop(); } }
  };
  const sound = fn => { if (st.snd) try { fn(); } catch (e) { } };

  function reasons(p, t0) {
    const g = {};
    (p.log || []).filter(l => l.t >= t0 && l.v > 0).forEach(l => {
      const k = (l.e || "⭐") + "|" + (l.r || "Points"); g[k] = g[k] || { e: l.e || "⭐", r: l.r || "Points", v: 0, n: 0, t: 0 };
      g[k].v += l.v; g[k].n++; g[k].t = Math.max(g[k].t, l.t);
    });
    return Object.values(g).sort((a, b) => b.v - a.v || b.t - a.t);
  }
  function draw(force) {
    const t0 = +parseD(today()), top = topBy(st.list, t0);
    const stage = h.querySelector(".hstage");
    const newIds = top.map(x => x.p.id), key2 = top.map(x => x.p.id + ":" + x.pts + ":" + (x.p.log || []).length).join("|");
    if (!force && key2 === st.key) return;
    const leaderChanged = newIds[0] && newIds[0] !== st.ids[0], changed = newIds.join() !== st.ids.join();
    const old = {}; stage.querySelectorAll(".hcard").forEach(c => old[c.dataset.id] = +c.dataset.pts);
    st.key = key2; st.ids = newIds;
    if (!top.length) { stage.innerHTML = `<div class="hempty">No points yet today.<br><span>The first star of the day could be you!</span></div>`; }
    else {
      const place = ["1st", "2nd", "3rd"], cols = ["#ffd700", "#d7dde3", "#cd7f32"];
      stage.innerHTML = [1, 0, 2].filter(i => top[i]).map(i => { const x = top[i], rs = reasons(x.p, t0);
        return `<div class="hcard h${i + 1}" data-id="${esc(x.p.id)}" data-pts="${x.pts}">
          <div class="hplace" style="--c:${cols[i]}">${place[i]}</div>
          <div class="hfruit"><div class="hcrown">${R.crownSvg(cols[i])}</div>${R.fruit(x.p.fruit, { limbs: true })}</div>
          <div class="hname">${esc(nm(x.p))}</div><div class="hcls">${esc(A.classes[x.p.cid]?.name || "")}</div>
          <div class="hpts"><b data-to="${x.pts}">${old[x.p.id] ?? 0}</b> points today</div>
          <ul class="hwhy">${rs.slice(0, i === 0 ? 6 : 5).map(r => `<li><span class="he">${esc(r.e)}</span><span class="hr">${esc(r.r)}${r.n > 1 ? ` <i>×${r.n}</i>` : ""}</span><b>+${r.v}</b></li>`).join("")}${rs.length > (i === 0 ? 6 : 5) ? `<li class="hmore">and ${rs.length - (i === 0 ? 6 : 5)} more</li>` : ""}</ul>
        </div>`; }).join("");
      stage.querySelectorAll(".hpts b").forEach(b => { const to = +b.dataset.to, from = +b.textContent, t1 = performance.now(), dur = 1200;
        (function step(n) { const k = Math.min(1, (n - t1) / dur); b.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1 && st.run) requestAnimationFrame(step); })(t1); });
      stage.querySelectorAll(".hcard").forEach(c => { if (old[c.dataset.id] == null) c.classList.add("enter"); else if (old[c.dataset.id] !== +c.dataset.pts) c.classList.add("bump"); });
    }
    if (!st.first && leaderChanged) { fw.salvo(8); sound(() => { SND.fanfare(); SND.cheer(); }); }
    else if (!st.first && changed) { fw.salvo(3); sound(() => SND.good()); }
    st.first = false;
  }
  function ticker() {
    const t0 = +parseD(today()), ev = [];
    st.list.forEach(p => (p.log || []).forEach(l => { if (l.t >= t0 && l.v > 0) ev.push({ p, l }); }));
    ev.sort((a, b) => b.l.t - a.l.t);
    const items = ev.slice(0, 14).map(({ p, l }) => `<span class="hti">${R.fruit(p.fruit)}<b>${esc(nm(p))}</b> <em>${esc(A.classes[p.cid]?.name || "")}</em> <strong>+${l.v}</strong> ${esc(l.e || "⭐")} ${esc(l.r || "")}${l.by ? ` <small>· ${esc(l.by)}</small>` : ""}</span>`).join("");
    const mv = h.querySelector(".hmove"), k = ev.slice(0, 14).map(x => x.l.i || x.l.t).join();
    if (k === st.tk) return; st.tk = k;
    mv.innerHTML = items ? items + items : `<span class="hti">Points given today will appear here.</span>`;
    mv.style.animationDuration = Math.max(25, ev.slice(0, 14).length * 6) + "s";
  }
  tick();
  st.unsub = A.db.collection("pupils").onSnapshot(s => {
    st.list = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => A.classes[p.cid]);
    draw(); ticker(); h.querySelector(".hlive").classList.remove("off");
  }, () => { h.querySelector(".hlive").classList.add("off"); });
}
A.openHall = openHall; A.weekFinale = weekFinale;

// ---------- CERTIFICATES (A4 landscape PDF, drawn on a canvas so the script fonts and logo look right) ----------
const headName = () => (A.set.headName || window.SCHOOL.headName || "Head Teacher").trim();
async function imgFrom(src) {
  if (!src) return null;
  try { const b = await (await fetch(src)).blob(); const u = URL.createObjectURL(b); const i = new Image(); i.src = u; await i.decode(); return i; }
  catch (e) { try { const i = new Image(); i.src = src; await i.decode(); return i; } catch (x) { return null; } }
}
function tinted(img, col, w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  x.drawImage(img, 0, 0, w, h); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, w, h); return c;
}
function star8(x, cx, cy, r, fill, stroke) {
  x.save(); x.translate(cx, cy); x.beginPath();
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, rr = k % 2 ? r * .62 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  x.closePath(); x.fillStyle = fill; x.fill(); if (stroke) { x.lineWidth = r * .08; x.strokeStyle = stroke; x.stroke(); } x.restore();
}
function fitText(x, txt, max, size, font) { let s = size; do { x.font = font.replace("#", s); s -= 4; } while (x.measureText(txt).width > max && s > 20); }
async function drawCert(c, art) {
  const W = 2480, H = 1754, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
  const P = "#5b1f99", GOLD = ["#8a5a00", "#e8b923", "#fff1a8", "#c8921a", "#7a4d00"];
  const gold = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); GOLD.forEach((c2, i) => g.addColorStop(i / 4, c2)); return g; };
  // paper
  let g = x.createRadialGradient(W / 2, H * .42, 100, W / 2, H / 2, W * .7); g.addColorStop(0, "#fffdf6"); g.addColorStop(1, "#f3e6c8"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalAlpha = .05; for (let yy = 140; yy < H - 100; yy += 120) for (let xx = 140 + (yy / 120 % 2) * 60; xx < W - 100; xx += 120) star8(x, xx, yy, 26, "#b8860b"); x.globalAlpha = 1;
  // border: school colours band, then gold double rule, corner stars
  g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#6a1b9a"); g.addColorStop(.5, "#c9206e"); g.addColorStop(1, "#f78c14");
  x.lineWidth = 46; x.strokeStyle = g; x.strokeRect(23, 23, W - 46, H - 46);
  x.lineWidth = 10; x.strokeStyle = gold(0, 0, W, H); x.strokeRect(70, 70, W - 140, H - 140);
  x.lineWidth = 3; x.strokeRect(92, 92, W - 184, H - 184);
  [[110, 110], [W - 110, 110], [110, H - 110], [W - 110, H - 110]].forEach(([a, b]) => { star8(x, a, b, 62, gold(a - 60, b - 60, a + 60, b + 60), "#7a4d00"); star8(x, a, b, 26, P); });
  x.textAlign = "center"; x.textBaseline = "alphabetic";
  // basmalah and logo
  if (art.bas) { const h = 86, w = h * art.bas.width / art.bas.height; x.drawImage(tinted(art.bas, P, w, h), W / 2 - w / 2, 120); }
  if (art.logo) { const w = Math.min(720, 250 * art.logo.width / art.logo.height), h = w * art.logo.height / art.logo.width; x.drawImage(art.logo, W / 2 - w / 2, 347 - h / 2, w, h); }
  // title
  x.font = '800 150px "Baloo 2", sans-serif'; g = x.createLinearGradient(0, 520, 0, 640); g.addColorStop(0, "#7b2fbe"); g.addColorStop(1, "#4a1580");
  x.fillStyle = g; x.shadowColor = "rgba(90,30,140,.25)"; x.shadowBlur = 12; x.shadowOffsetY = 6; x.fillText(c.title || "Certificate of Achievement", W / 2, 625); x.shadowColor = "transparent";
  // ribbon
  const rib = c.ribbon || "Star of the Week"; x.font = '800 56px "Baloo 2", sans-serif'; const rw = Math.max(760, x.measureText(rib).width + 220), ry = 668, rh = 96;
  x.fillStyle = "#9c1458"; [[-1], [1]].forEach(([s]) => { const ex = W / 2 + s * (rw / 2 - 10); x.beginPath(); x.moveTo(ex, ry + 22); x.lineTo(ex + s * 110, ry + 22); x.lineTo(ex + s * 80, ry + 22 + rh / 2); x.lineTo(ex + s * 110, ry + 22 + rh); x.lineTo(ex, ry + 22 + rh); x.fill(); });
  g = x.createLinearGradient(W / 2 - rw / 2, 0, W / 2 + rw / 2, 0); g.addColorStop(0, "#c9206e"); g.addColorStop(.5, "#ef5a8f"); g.addColorStop(1, "#c9206e");
  x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(W / 2 - rw / 2, ry, rw, rh, 14) : x.rect(W / 2 - rw / 2, ry, rw, rh); x.fill();
  x.fillStyle = "#fff"; x.fillText(rib, W / 2, ry + 68);
  // presented to + name
  x.fillStyle = "#4b3a2a"; x.font = '600 52px "Baloo 2", sans-serif'; x.fillText("This certificate is proudly presented to", W / 2, 855);
  fitText(x, c.name, W - 600, 210, '400 #px "Great Vibes", cursive'); x.fillStyle = gold(0, 880, 0, 1050);
  x.shadowColor = "rgba(80,50,0,.3)"; x.shadowBlur = 6; x.shadowOffsetY = 4; x.fillText(c.name, W / 2, 1035); x.shadowColor = "transparent";
  x.strokeStyle = gold(W / 2 - 700, 0, W / 2 + 700, 0); x.lineWidth = 4; x.beginPath(); x.moveTo(W / 2 - 700, 1075); x.bezierCurveTo(W / 2 - 300, 1050, W / 2 + 300, 1100, W / 2 + 700, 1075); x.stroke();
  star8(x, W / 2, 1077, 20, gold(W / 2 - 20, 1057, W / 2 + 20, 1097));
  // class and reason
  x.fillStyle = P; x.font = '800 54px "Baloo 2", sans-serif'; if (c.cls) x.fillText(c.cls, W / 2, 1160);
  x.fillStyle = "#3d3127"; const lines = []; x.font = '600 50px "Baloo 2", sans-serif';
  String(c.reason || "").split(" ").forEach(w => { const l = lines.length ? lines[lines.length - 1] : null; if (l != null && x.measureText(l + " " + w).width < W - 760) lines[lines.length - 1] = l + " " + w; else lines.push(w); });
  lines.slice(0, 3).forEach((l, i) => x.fillText(l, W / 2, 1240 + i * 64));
  // rosette
  const rc = [["#fff1a8", "#e8b923", "#8a5a00"], ["#ffffff", "#c9d1d9", "#69768a"], ["#ffd2a6", "#cd7f32", "#6b3a10"]][Math.max(0, Math.min(2, (c.place || 1) - 1))];
  const RX = W / 2, RY = 1470;
  [[-1, "#1565c0"], [1, "#c62828"]].forEach(([s, col]) => { x.fillStyle = col; x.beginPath(); x.moveTo(RX + s * 20, RY); x.lineTo(RX + s * 110, RY + 230); x.lineTo(RX + s * 60, RY + 200); x.lineTo(RX + s * 30, RY + 250); x.lineTo(RX - s * 40, RY + 40); x.fill(); });
  x.beginPath(); for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24, rr = k % 2 ? 128 : 142; x.lineTo(RX + Math.cos(a) * rr, RY + Math.sin(a) * rr); } x.closePath();
  g = x.createRadialGradient(RX - 40, RY - 50, 10, RX, RY, 150); g.addColorStop(0, rc[0]); g.addColorStop(.55, rc[1]); g.addColorStop(1, rc[2]); x.fillStyle = g; x.fill();
  x.lineWidth = 5; x.strokeStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.arc(RX, RY, 100, 0, 7); x.stroke();
  x.fillStyle = c.place === 2 ? "#3b4652" : "#4a2a00"; x.font = '800 92px "Baloo 2", sans-serif'; x.fillText(c.place ? ord(c.place) : "★", RX, RY + 32);
  // date (left) and head teacher's signature (right)
  const LX = 560, SX = W - 560, LY = 1540;
  x.strokeStyle = "#6b5a45"; x.lineWidth = 3; [LX, SX].forEach(cx => { x.beginPath(); x.moveTo(cx - 330, LY); x.lineTo(cx + 330, LY); x.stroke(); });
  x.fillStyle = "#2a2a3a"; x.font = '600 60px "Baloo 2", sans-serif'; x.fillText(c.date || fmtLong(new Date()), LX, LY - 26);
  x.fillStyle = "#6b5a45"; x.font = '600 42px "Baloo 2", sans-serif'; x.fillText("Date", LX, LY + 56);
  if (art.sig) { const h = 170, w = Math.min(600, h * art.sig.width / art.sig.height); x.drawImage(art.sig, SX - w / 2, LY - h - 4, w, h); }
  else { x.save(); x.translate(SX, LY - 34); x.rotate(-.05); x.fillStyle = "#1b2a6b"; fitText(x, headName(), 620, 120, '400 #px "Mr Dafoe", cursive'); x.fillText(headName(), 0, 0); x.restore(); }
  x.fillStyle = "#2a2a3a"; x.font = '800 46px "Baloo 2", sans-serif'; x.fillText(headName(), SX, LY + 56);
  x.fillStyle = "#6b5a45"; x.font = '600 40px "Baloo 2", sans-serif'; x.fillText("Head Teacher, As-Suffa Institute", SX, LY + 104);
  return cv;
}
const fmtLong = d => (typeof d === "number" ? new Date(d) : d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
async function makeCerts(list) {
  if (!window.jspdf) { toast("The PDF maker is still loading. Try again in a moment."); return; }
  if (!list.length) return;
  toast("Making certificates…", 4000);
  try { await Promise.all(['210px "Great Vibes"', '120px "Mr Dafoe"', '800 60px "Baloo 2"', '600 60px "Baloo 2"'].map(f => document.fonts.load(f))); } catch (e) { }
  const art = {
    logo: await imgFrom((A.brand?.logoAt && A.brand.logo) || A.defLogo || "logo.png"),
    bas: await imgFrom(A.brand?.basW || A.brand?.bas || $("#bas img")?.getAttribute("src") || "bas-white.png"),
    sig: A.set.sigImg ? await imgFrom(A.set.sigImg) : null
  };
  const doc = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  for (let i = 0; i < list.length; i++) {
    const cv = await drawCert(list[i], art);
    if (i) doc.addPage("a4", "landscape");
    doc.addImage(cv.toDataURL("image/jpeg", .9), "JPEG", 0, 0, 297, 210, undefined, "FAST");
  }
  const nmf = list.length === 1 ? list[0].name.replace(/[^\p{L}\p{N} _-]/gu, "").trim() : "weekly winners";
  await save(`Certificate - ${nmf} - ${today()}.pdf`, doc.output("blob"));
}
function winnerCerts(win) {
  const rng = `${fmtLong(win.from)} and ${fmtLong(win.t)}`, pl = ["1st", "2nd", "3rd"];
  return win.w.map((w, i) => ({ name: w.n, cls: w.c, place: i + 1, ribbon: `Star of the Week · ${pl[i]} place`, date: fmtLong(win.t),
    reason: `for earning ${w.pts} points between ${rng}, coming ${pl[i]} in the whole school. Masha'Allah, keep shining!` }));
}
async function certDialog() {
  const last = (A.set.weekWinners || [])[0];
  const rows = last ? winnerCerts(last) : [];
  const r = await dialog(`<h3>🎓 Certificates</h3>
    <p class="muted">${last ? `Last week's winners are filled in. Change anything you like.` : `No end-of-week finale yet, so type in who the certificate is for.`}</p>
    ${[0, 1, 2].map(i => { const c = rows[i] || {}; return `<div style="border:2px solid var(--line);border-radius:14px;padding:8px 10px;margin:8px 0">
      <label class="sw"><input type="checkbox" name="on${i}" ${rows[i] ? "checked" : ""}>Certificate ${i + 1}</label>
      <div class="row" style="gap:6px;margin-top:4px"><input type="text" name="n${i}" placeholder="Pupil's full name" value="${esc(c.name || "")}" class="grow"><input type="text" name="c${i}" placeholder="Class" value="${esc(c.cls || "")}" style="max-width:190px">
      <select name="p${i}">${[["1", "🥇 1st"], ["2", "🥈 2nd"], ["3", "🥉 3rd"], ["0", "⭐ No place"]].map(([v, t]) => `<option value="${v}" ${String(c.place ?? 0) === v || (!rows[i] && v === "0") ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      <input type="text" name="b${i}" placeholder="Banner, e.g. Star of the Week" value="${esc(c.ribbon || "Star of the Week")}" style="margin-top:6px;width:100%">
      <textarea name="r${i}" rows="2" placeholder="What it is for" style="margin-top:6px;width:100%">${esc(c.reason || "for outstanding effort and excellent behaviour this week.")}</textarea></div>`; }).join("")}
    <p class="muted">Signed by <b>${esc(headName())}</b>, Head Teacher. Change the name or add a signature picture in Admin.</p>
    <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-v="no">Cancel</button><button class="btn p" data-v="ok">📄 Make the PDF</button></div>`);
  if (r.v !== "ok") return;
  const f = r.form, list = [];
  [0, 1, 2].forEach(i => { if (f["on" + i] && String(f["n" + i]).trim()) list.push({ name: String(f["n" + i]).trim().slice(0, 60), cls: String(f["c" + i]).trim().slice(0, 60), place: +f["p" + i] || 0, ribbon: String(f["b" + i]).trim().slice(0, 60) || "Star of the Week", reason: String(f["r" + i]).trim().slice(0, 240), date: last && rows[i] && rows[i].name === String(f["n" + i]).trim() ? rows[i].date : fmtLong(new Date()) }); });
  if (!list.length) return toast("Tick at least one certificate and type a name.");
  makeCerts(list);
}
function certCard() {
  return `<div class="celbox"><div class="celic">🎓</div><div class="grow"><b>Certificates</b><p class="muted">PDF certificates with the pupil's name, the school logo and the head teacher's signature. After the end-of-week finale the winners are filled in for you.</p>
    <label class="f">Head teacher's name<input type="text" id="hdname" value="${esc(headName())}"></label>
    <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" id="sigup">✍ ${A.set.sigImg ? "Change" : "Add"} the signature picture</button>${A.set.sigImg ? `<button class="btn sm r" id="sigdel">Remove picture</button>` : `<span class="muted">Without a picture her name is written in a handwriting style.</span>`}</div>
    <button class="btn p" id="certgo" style="margin-top:8px">🎓 Make certificates</button></div></div>`;
}
function wireCert() {
  const setS = patch => setDoc("adm/settings", { ...A.set, ...patch });
  $("#certgo") && ($("#certgo").onclick = certDialog);
  $("#hdname") && ($("#hdname").onchange = e => setS({ headName: e.target.value.trim().slice(0, 60) }));
  $("#sigup") && ($("#sigup").onclick = async () => { const f = await pickFile("image/png,image/jpeg,image/webp"); if (!f) return; try { const d = await imgToData(f, 700, false); await setS({ sigImg: d }); toast("Signature added."); render(); } catch (e) { toast("Could not use that picture."); } });
  $("#sigdel") && ($("#sigdel").onclick = async () => { const s = { ...A.set }; delete s.sigImg; await setDoc("adm/settings", s); toast("Signature picture removed."); render(); });
}
A.makeCerts = makeCerts;

// ---------- TRACKER ----------
function surahOpts(sel) { return N.SURAH.map((s, i) => `<option value="${i + 1}" ${sel == i + 1 ? "selected" : ""}>${i + 1}. ${esc(s[0])}</option>`).join(""); }
function numOpts(n, sel, from = 1) { let o = ""; for (let i = from; i <= n; i++) o += `<option ${sel == i ? "selected" : ""}>${i}</option>`; return o; }
function qOpts(sel) { return SET().qaidah.map(q => `<option value="${q.n}" ${sel == q.n ? "selected" : ""}>${q.n}. ${esc(q.t)}</option>`).join(""); }
function pupilList() { return `<div class="plist">${pupils().map(p => `<button data-p="${esc(p.id)}" class="${p.id === A.pid ? "on" : ""}">${R.avatar(p.fruit, "", seedOf(p))}<span>${esc(nm(p))}</span><b class="lpt ${pts(p) < 0 ? "neg" : ""}">${pts(p)}</b></button>`).join("")}</div>`; }
function renderTracker() {
  const list = pupils(); if (!A.pid || !A.P[A.pid]) A.pid = list[0]?.id;
  const p = A.P[A.pid];
  $("#view").innerHTML = `<div class="bar">${classSel()}<h2 style="margin:0" class="grow">Student tracker</h2><button class="btn sm" id="clsprint">🖨 Class revision print (2 per A4)</button></div>
  <div class="trk"><div>${pupilList()}</div><div id="tp">${p ? trackerBody(p) : `<div class="card empty">No pupils in this class yet.</div>`}</div></div>`;
  $("#csel").onchange = e => A.setClass(e.target.value);
  $(".plist").onclick = e => { const b = e.target.closest("[data-p]"); if (b) { A.pid = b.dataset.p; renderTracker(); navRec(); } };
  $("#clsprint").onclick = () => window.PDF?.classRevision(list);
  if (p) wireTracker(p);
}
function trackerBody(p) {
  const y = yearP(p), mx = gmax(y), S = SET(), lv = p.lv || {}, tg = target(p), rv = revision(p, revDays(p)), m = memMap(p), v = pts(p);
  const focusList = y <= 2 ? S.principles : S.tajweed, q = lv.q || {}, qp = S.qaidah.find(x => x.n == (q.pg || 1)) || S.qaidah[0];
  const L = logNow(p), posN = sum(L.filter(l => l.v > 0).map(l => l.v)), negN = -sum(L.filter(l => l.v < 0).map(l => l.v));
  const tests = (p.tests || []).slice().sort((a, b) => a.d < b.d ? 1 : -1);
  const testLine = t => `${TYN[t.ty]}${t.s ? ` · ${esc(N.SURAH[t.s - 1][0])} ${t.a || 1}–${t.b || ""}` : ""}${t.ty === "qaidah" && t.pg ? ` · page ${t.pg}${t.bx ? " box " + t.bx : ""}` : ""}${t.lv ? " · " + esc(t.lv) : ""}`;
  return `<div class="card" style="margin-bottom:14px"><div class="row"><div class="tav">${avaOf(p)}</div><div class="bigpt ${v < 0 ? "neg" : ""}"><b>${v}</b>points</div><div class="grow"><h2 style="margin:0">${esc(nm(p))}</h2><div class="muted">${YEARN[y]} · ${esc(cls()?.name || "")} · grades out of ${mx}</div>
   <div class="prog" style="margin-top:6px" title="Qur'an memorised"><i style="width:${Math.min(100, qPct(p)).toFixed(2)}%"></i></div><div class="muted">${qPct(p).toFixed(1)}% of the Qur'an memorised (${versesKnown(p)} of ${N.TOTAL_VERSES} verses)</div></div>
   <div style="display:flex;flex-direction:column;gap:6px"><label class="sw"><input type="checkbox" id="hidePos" ${p.hidePos ? "checked" : ""}>Hide position from parent</label><label class="sw"><input type="checkbox" id="rwk" ${(p.rw || []).includes(wk(new Date())) ? "checked" : ""}>Read this week (no test)</label></div></div></div>
  <div class="grid2">
   <div class="card"><h3>Add a test result</h3>
    <div class="rtrk"><span>Also record for this pupil:</span><label class="sw"><input type="checkbox" data-lv="q" ${q.on ? "checked" : ""}>Qaaidah</label><label class="sw"><input type="checkbox" data-lv="b" ${lv.b?.on ? "checked" : ""}>Bridge to Qur'an</label><label class="sw"><input type="checkbox" data-lv="r" ${lv.r?.on ? "checked" : ""}>Qur'an recitation</label></div>
    <div class="qfr" role="radiogroup" aria-label="Which Qaaidah this pupil sees"><span>Qaaidah in SchoolTilaawah:</span>${[["", "School setting", ""], ["u", "15-line", "cells"], ["i", "IndoPak", "cells-ip"]].map(([k, t, c]) => `<button type="button" role="radio" data-qf="${k}" aria-checked="${(p.qf || "") === k}" class="${(p.qf || "") === k ? "on" : ""}">${c ? `<img src="../bridge/${c}/01-08.webp" alt="">` : ""}${t}</button>`).join("")}</div>
    <div class="tjp"><label class="sw"><input type="checkbox" id="tjOn" ${p.tj?.on ? "checked" : ""}><b>Tajweed</b> <span class="muted">rules for ${esc(p.first || nm(p))} to practise in SchoolTilaawah</span></label><div id="tjL" ${p.tj?.on ? "" : "hidden"}></div></div>
    <div class="row"><label class="f">Test<select id="tty">${(() => { const on = { memo: 1, recit: lv.r?.on, qaidah: q.on, bridge: lv.b?.on }; const last = [...(p.tests || [])].filter(t => on[t.ty]).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).pop(); const def = last ? last.ty : on.recit ? "recit" : on.qaidah ? "qaidah" : on.bridge ? "bridge" : "memo";
      return [["memo", "Memorisation"], ["recit", "Qur'an recitation"], ["qaidah", "Qaaidah"], ["bridge", "Bridge to Qur'an"]].filter(([k]) => on[k]).map(([k, t]) => `<option value="${k}" ${k === def ? "selected" : ""}>${t}</option>`).join(""); })()}</select></label><label class="f">Date<input type="date" id="tdate" value="${today()}"></label></div>
    <div class="row" id="tsurah"><label class="f grow">Surah<select id="tsu">${surahOpts(frontier(p)?.s || 114)}</select></label><label class="f">From verse<select id="ta"></select></label><label class="f">To verse<select id="tb"></select></label></div>
    <div class="muted" id="tlast" style="margin:-2px 0 6px"></div>
    <div class="row qbox" id="tq" style="display:none"><label class="f grow" style="max-width:100%">Page<select id="tqp">${qOpts(q.pg || 1)}</select></label><label class="f">Box<select id="tqb" ${qp?.b ? "" : "disabled"}>${qp?.b ? numOpts(qp.b, q.bx) : "<option>—</option>"}</select></label></div>
    <div class="row" id="tbl" style="display:none"><label class="f grow">Level<select id="tblv"></select></label></div>
    <div class="row"><label class="f">Grade<select id="tg">${numOpts(mx, mx)}</select></label><label class="sw" style="margin-top:18px"><input type="checkbox" id="tab">Absent on test day</label></div>
    <div class="row" style="margin-top:6px"><label class="f grow qbox">${y <= 2 ? "Qaaidah principle to focus on" : "Tajweed rule to focus on"}<select id="focus"><option value="">—</option>${focusList.map(f => `<option ${p.focus === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></label></div>
    <button class="btn p" id="tsave" style="margin-top:10px">Save result</button>
    <h3 style="margin-top:16px">Results</h3><div class="log">${tests.map(t => `<div class="row" style="border-bottom:1px solid var(--line);padding:3px 0"><span class="muted" style="width:78px">${fmtD(t.d)}</span><span class="grow">${testLine(t)}<br><span class="by">${whoTest(t)}</span>${t.at ? ` <span class="muted">· ${tm(t.at)}</span>` : ""}</span><b>${t.ab ? "Absent" : t.g + "/" + mx}</b><button class="btn sm r" data-dt="${esc(t.i)}" aria-label="Delete test">✕</button></div>`).join("") || `<span class="muted">No results yet.</span>`}</div></div>
   <div class="card"><h3>Memorisation target</h3>
    <div class="row"><label class="f grow">Lines per ${p.paceMode === "day" ? "day" : "week"}: <b id="pv">${p.pace || 5}</b><input type="range" id="pace" min="1" max="15" value="${p.pace || 5}"></label><label class="sw"><input type="checkbox" id="pmode" ${p.paceMode === "day" ? "checked" : ""}>Per day</label></div>
    ${tg ? `<div>Target verse this week:</div><div class="bigtarget">${esc(N.SURAH[tg.s - 1][0])} — verse ${tg.v}</div><div class="muted">Now at ${esc(N.SURAH[tg.from.s - 1][0])} verse ${tg.from.v} · ${Math.round(tg.perWeek)} lines a week · would finish the whole Qur'an around <b>${tg.finish.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b> (${tg.weeks} school weeks, 15-line Madinah Mushaf)</div>` : `<div class="bigtarget">Whole Qur'an memorised!</div>`}
    <h3 style="margin-top:14px">Weekly goal (parents see this)</h3><textarea id="goal" placeholder="e.g. Learn Surah Al-Asr and practise page 12 every day">${esc(p.goal || "")}</textarea></div>
  </div>
  <div class="card" style="margin-top:14px"><h3>Surahs already known <span class="muted">(tap to mark; green = known, yellow = part memorised)</span></h3>
   <div class="row" id="kJuz" style="gap:6px;flex-wrap:wrap;margin:4px 0 8px"><span class="muted">Whole juz:</span>${[[30, 78, 114], [29, 67, 77], [28, 58, 66], [27, 52, 57]].map(([j, a, b]) => { const all = Array.from({ length: b - a + 1 }, (_, i) => a + i), on = all.every(x => (p.known || []).includes(x)); return `<button class="btn sm" style="${on ? "background:#2e9d5b;color:#fff" : ""}" data-jz="${a}-${b}">${on ? "✓ " : ""}Juz ${j}</button>`; }).join("")}</div>
   <div class="surahs">${N.ORDER.map(s => `<button data-su="${s}" class="${(p.known || []).includes(s) ? "k" : m[s] ? "p" : ""}">${s}. ${esc(N.SURAH[s - 1][0])}${m[s] && !(p.known || []).includes(s) ? ` <small>${m[s]}/${N.SURAH[s - 1][2]}</small>` : ""}</button>`).join("")}</div></div>
  <div class="card" style="margin-top:14px"><div class="row"><h3 class="grow" style="margin:0">Revision plan</h3>${p.hifz ? "" : `<label class="sw" title="How many days the revision is spread over. SchoolTilaawah follows this too.">Days <select id="r14">${Array.from({ length: 12 }, (_, i) => i + 3).map(n => `<option value="${n}"${n === revDays(p) ? " selected" : ""}>${n} days</option>`).join("")}</select></label>`}<label class="sw" title="For hifdth students: new juz every day, last juz a quarter a day, old hifdh ¼, ½ or a whole juz a day"><input type="checkbox" id="rhz" ${p.hifz ? "checked" : ""}> Hifdth mode</label><button class="btn sm" id="rpdf">⬇ PDF</button></div>
   ${p.hifz ? hifzHTML(p) : plainRev(rv)}</div>
  <div class="card" style="margin-top:14px"><h3>🤲 Duaas</h3><div id="duBox"><p class="muted">Loading…</p></div></div>
  <div class="grid2" style="margin-top:14px">
   <div class="card"><h3>Teacher comments</h3><div class="row" style="gap:4px;margin-bottom:6px">${S.comments.map((c, i) => `<button class="btn sm" data-qc="${i}">${esc(c.length > 34 ? c.slice(0, 32) + "…" : c)}</button>`).join("")}</div>
    <div class="row"><input type="text" id="cmt" class="grow" placeholder="Write a comment"><button class="btn p" id="cadd">Add</button></div>
    <div class="log" style="margin-top:6px">${(p.cm || []).slice().reverse().map(c => `<div class="row" style="border-bottom:1px solid var(--line);padding:3px 0"><span class="grow">${esc(c.x)}<br><span class="muted">${fmtD(c.t)} · ${esc(c.by || "")}</span></span><button class="btn sm r" data-dc="${esc(c.i)}" aria-label="Delete comment">✕</button></div>`).join("") || `<span class="muted">No comments yet.</span>`}</div>
    <h3 style="margin-top:12px">Parent comments</h3><div class="row"><input type="text" id="pcmt" class="grow" placeholder="Record what a parent said"><button class="btn" id="pcadd">Add</button></div>
    <div class="log" style="margin-top:6px">${(p.pcm || []).slice().reverse().map(c => `<div class="row" style="border-bottom:1px solid var(--line);padding:3px 0"><span class="grow">${esc(c.x)}<br><span class="muted">${fmtD(c.t)}</span></span><button class="btn sm r" data-dp="${esc(c.i)}" aria-label="Delete">✕</button></div>`).join("") || `<span class="muted">None recorded.</span>`}</div></div>
   <div class="card"><h3>Points log</h3><div class="row" style="align-items:flex-start"><div style="width:130px">${pieSVG(posN, negN)}</div><div class="grow"><div><b style="color:#1faa59">+${posN}</b> positive</div><div><b style="color:#e53935">${negN ? "−" + negN : 0}</b> negative</div><div class="muted">Since ${p.resetAt ? fmtD(p.resetAt) : "the start"} · started at ${p.base ?? 30}</div></div></div>
    <div class="log">${L.slice().reverse().map(l => `<div class="row" style="border-bottom:1px solid var(--line);padding:3px 0;gap:6px"><span>${esc(l.e || "")}</span><span class="grow">${esc(l.r)}<br><span class="by">${whoPts(l)}</span> <span class="muted">· ${fmtD(l.t)} ${tm(l.t)} · ${{ ind: "individual", "c+": "whole class", "c-": "whole class", grp: "group", test: "test" }[l.k] || ""}</span></span><b class="${l.v < 0 ? "neg" : ""}">${l.v > 0 ? "+" : ""}${l.v}</b><button class="btn sm r" data-dl="${esc(l.i)}" aria-label="Delete award">✕</button></div>`).join("") || `<span class="muted">No points yet.</span>`}</div></div>
  </div>
  <div class="card" style="margin-top:14px"><h3>Compared with the class average</h3><div class="grid2"><div><div class="muted">Points over the last 12 weeks</div>${lineSVG(weekSeries(pupils()), p)}</div><div><div class="muted">Average test score (% of top grade)</div>${barsSVG(testAvgs(p), classTestAvg())}</div></div></div>`;
}
function classTestAvg() { const o = {}; ["memo", "qaidah", "bridge", "recit"].forEach(ty => { const v = pupils().map(x => testAvgs(x)[ty]).filter(x => x != null); if (v.length) o[ty] = sum(v) / v.length; }); return o; }
function pieSVG(pos, neg) {
  const t = pos + neg; if (!t) return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#eee"/></svg>`;
  const a = pos / t * Math.PI * 2, x = 50 + 44 * Math.sin(a), y = 50 - 44 * Math.cos(a);
  const arc = pos === t ? `<circle cx="50" cy="50" r="44" fill="#1faa59"/>` : neg === t ? `<circle cx="50" cy="50" r="44" fill="#e53935"/>` : `<circle cx="50" cy="50" r="44" fill="#e53935"/><path d="M50 50 L50 6 A44 44 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z" fill="#1faa59"/>`;
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${pos} positive, ${neg} negative">${arc}<circle cx="50" cy="50" r="18" fill="#fff"/><text x="50" y="55" text-anchor="middle" font-size="14" font-weight="800" fill="#1faa59">${Math.round(pos / t * 100)}%</text></svg>`;
}
function lineSVG(ser, p, meArr) {
  const me = meArr || ser.at(p), all = [...me, ...ser.avg], lo = Math.min(...all, 0), hi = Math.max(...all, 10), W = 600, H = 220, l = 40, b = 26;
  const X = i => l + i * (W - l - 10) / Math.max(1, me.length - 1), Y = v => H - b - (v - lo) / (hi - lo || 1) * (H - b - 10);
  const path = arr => arr.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
  const ticks = [lo, (lo + hi) / 2, hi].map(v => `<text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="#475670">${Math.round(v)}</text><path d="M${l} ${Y(v)}H${W - 10}" stroke="#eee"/>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">${ticks}<path d="${path(ser.avg)}" fill="none" stroke="#b39ddb" stroke-width="3" stroke-dasharray="6 5"/><path d="${path(me)}" fill="none" stroke="#e91e63" stroke-width="4"/>${me.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="#e91e63"/>`).join("")}<text x="${l}" y="${H - 6}" font-size="12" fill="#475670">${fmtD(ser.weeks[0])}</text><text x="${W - 10}" y="${H - 6}" font-size="12" text-anchor="end" fill="#475670">this week</text><g font-size="13" font-weight="800"><rect x="${l + 6}" y="6" width="12" height="4" fill="#e91e63"/><text x="${l + 22}" y="12" fill="#e91e63">${p ? esc(p.first) : "Your child"}</text><rect x="${l + 120}" y="6" width="12" height="4" fill="#b39ddb"/><text x="${l + 136}" y="12" fill="#7e57c2">Class average</text></g></svg>`;
}
function barsSVG(me, avg) {
  const keys = ["memo", "qaidah", "bridge", "recit"].filter(k => me[k] != null || avg[k] != null);
  if (!keys.length) return `<div class="muted" style="padding:20px">No test results yet.</div>`;
  return `<div>${keys.map(k => `<div style="margin:6px 0"><div style="font-size:14px">${TYN[k]}</div><div class="row" style="gap:6px"><div class="prog grow" style="height:16px"><i style="width:${(me[k] || 0).toFixed(0)}%;background:#e91e63"></i></div><b style="width:44px;text-align:right">${me[k] != null ? Math.round(me[k]) + "%" : "—"}</b></div><div class="row" style="gap:6px"><div class="prog grow" style="height:10px"><i style="width:${(avg[k] || 0).toFixed(0)}%;background:#b39ddb"></i></div><span class="muted" style="width:44px;text-align:right">${avg[k] != null ? Math.round(avg[k]) + "%" : "—"}</span></div></div>`).join("")}<div class="muted">Pink: pupil · lilac: class average</div></div>`;
}
Object.assign(A, { pieSVG, lineSVG, barsSVG });
function wireTracker(p) {
  drawDuaas(p.id);
  const id = p.id, S = SET(), y = yearP(p);
  const ty = $("#tty"), su = $("#tsu"), ta = $("#ta"), tb = $("#tb");
  // the last test of a type that recorded a surah (latest date; same date = the one saved last)
  const lastOf = k => { let best = null; ((A.P[id] || p).tests || []).forEach(t => { if (t.ty === k && t.s && !t.ab && (!best || t.d >= best.d)) best = t; }); return best; };
  const fillV = () => {
    const n = N.SURAH[su.value - 1][2], L = ty.value === "recit" ? lastOf("recit") : null;
    if (L && +su.value === L.s) { const a = Math.min(n, L.b), b = Math.min(n, a + Math.max(4, L.b - L.a)); ta.innerHTML = numOpts(n, a); tb.innerHTML = numOpts(n, b); return; }
    const m = ty.value === "recit" ? 0 : memMap(A.P[id] || p)[su.value] || 0; ta.innerHTML = numOpts(n, Math.min(n, m + 1)); tb.innerHTML = numOpts(n, Math.min(n, m + 5));
  };
  const lastNote = () => {
    const el = $("#tlast"); if (!el) return; const k = ty.value, nm2 = { memo: "memorisation", recit: "recitation", qaidah: "Qaaidah", bridge: "Bridge to Qur'an" }[k];
    let L = null; ((A.P[id] || p).tests || []).forEach(t => { if (t.ty === k && (!L || t.d >= L.d)) L = t; });
    if (!L) { el.textContent = `No ${nm2} recorded yet.`; return; }
    const what = L.ab ? "absent" : (k === "memo" || k === "recit") && L.s ? `<b>${esc(N.SURAH[L.s - 1][0])}</b>, verses ${L.a}–${L.b}` : k === "qaidah" ? `<b>page ${+L.pg || 1}${L.bx ? ", box " + +L.bx : ""}</b>` : `<b>${esc(L.lv || "")}</b>`;
    el.innerHTML = `Last ${nm2} recorded: ${what}${L.ab ? "" : ` · grade ${L.g}`} <span class="muted">(${fmtD(L.d)})</span>`;
  };
  const showFor = () => {
    const t = ty.value;
    if (t === "recit") { const L = lastOf("recit"); if (L) su.value = L.s; } else if (t === "memo") su.value = frontier(A.P[id] || p)?.s || 114;
    if (t === "recit" || t === "memo") fillV();
    const LT = (() => { let L = null; ((A.P[id] || p).tests || []).forEach(x => { if (x.ty === t && !x.ab && (!L || x.d >= L.d)) L = x; }); return L; })();
    if (t === "qaidah" && LT?.pg) { $("#tqp").value = LT.pg; boxes($("#tqp"), $("#tqb")); if (LT.bx && !$("#tqb").disabled) $("#tqb").value = LT.bx; }
    const tl = $("#tlast"), anchor = t === "qaidah" ? $("#tq") : t === "bridge" ? $("#tbl") : $("#tsurah"); if (tl && anchor) anchor.after(tl);
    lastNote(); $("#tsurah").style.display = t === "memo" || t === "recit" ? "" : "none"; $("#tq").style.display = t === "qaidah" ? "" : "none"; $("#tbl").style.display = t === "bridge" || t === "recit" ? "" : "none";
    if (t === "bridge") $("#tblv").innerHTML = S.bridge.map(x => `<option ${p.lv?.b?.l === x ? "selected" : ""}>${esc(x)}</option>`).join("");
    if (t === "recit") $("#tblv").innerHTML = S.recit.map(x => `<option ${p.lv?.r?.l === x ? "selected" : ""}>${esc(x)}</option>`).join("");
    if (t === "bridge" || t === "recit") { let L = null; ((A.P[id] || p).tests || []).forEach(x => { if (x.ty === t && x.lv && (!L || x.d >= L.d)) L = x; }); if (L && [...$("#tblv").options].some(o => o.value === L.lv)) $("#tblv").value = L.lv; }
  };
  const boxes = (pgSel, bxSel) => { const q = S.qaidah.find(x => x.n == pgSel.value); bxSel.disabled = !q?.b; bxSel.innerHTML = q?.b ? numOpts(q.b, 1) : "<option>—</option>"; };
  su.onchange = fillV; ty.onchange = showFor; fillV(); showFor();
  $("#tqp").onchange = () => boxes($("#tqp"), $("#tqb"));
  $$("[data-lv]").forEach(c => c.onchange = () => { saveLv(); setTimeout(renderTracker, 80); });
  tjTicks(id);
  $$("[data-qf]").forEach(b => b.onclick = async () => {   // this pupil's own Qaaidah (and Bridge) lettering in SchoolTilaawah
    const k = b.dataset.qf, first = p.first; if ((A.P[id]?.qf || "") === k) return;
    await mutate(id, d => { if (k) d.qf = k; else delete d.qf; }); renderTracker();
    let ok = true; try { ok = await window.TILAAWAH_READING.linked(id); } catch (e) { ok = null; }
    toast(ok ? `Saved. ${first} sees it the next time they open the Qaaidah.` : ok === false ? `Saved, but ${first} isn't in a SchoolTilaawah class yet. It will be used once they are added.` : "Saved here, but SchoolTilaawah couldn't be reached. It will be sent later.", 5000);
  });
  function saveLv() {
    const on = k => $(`[data-lv=${k}]`).checked;
    mutate(id, d => { const o = d.lv || {}; d.lv = { q: { pg: 1, bx: 0, ...(o.q || {}), on: on("q") }, b: { l: S.bridge[0] || "", ...(o.b || {}), on: on("b") }, r: { l: S.recit[0] || "", ...(o.r || {}), on: on("r") } }; });
  }
  $("#tsave").onclick = () => {
    const t = { ty: ty.value, d: $("#tdate").value || today(), g: +$("#tg").value, ab: $("#tab").checked, rule: $("#focus").value };
    if (t.ty === "memo" || t.ty === "recit") { t.s = +su.value; t.a = +ta.value; t.b = +tb.value; if (t.b < t.a) return toast("'To verse' must be after 'From verse'."); }
    if (t.ty === "qaidah") { t.pg = +$("#tqp").value; t.bx = $("#tqb").disabled ? 0 : +$("#tqb").value; mutate(id, d => { d.lv = d.lv || {}; d.lv.q = { ...(d.lv.q || {}), on: true, pg: t.pg, bx: t.bx }; }); }
    if (t.ty === "bridge" || t.ty === "recit") { t.lv = $("#tblv").value; const k = t.ty === "bridge" ? "b" : "r"; if (!t.ab) mutate(id, d => { d.lv = d.lv || {}; d.lv[k] = { ...(d.lv[k] || {}), on: true, l: t.lv }; }); }
    if (t.ab) t.g = 0;
    addTest(id, t); SND.good(); toast("Result saved."); setTimeout(renderTracker, 60);
  };
  $("#focus").onchange = e => mutate(id, d => d.focus = e.target.value);
  $("#hidePos").onchange = e => mutate(id, d => d.hidePos = e.target.checked);
  $("#rwk").onchange = e => mutate(id, d => { const w = wk(new Date()); d.rw = (d.rw || []).filter(x => x !== w); if (e.target.checked) d.rw.push(w); });
  $("#pace").oninput = e => $("#pv").textContent = e.target.value;
  $("#pace").onchange = e => { mutate(id, d => d.pace = +e.target.value); setTimeout(renderTracker, 60); };
  $("#pmode").onchange = e => { mutate(id, d => d.paceMode = e.target.checked ? "day" : "week"); setTimeout(renderTracker, 60); };
  $("#rhz").onchange = e => { const on = e.target.checked; mutate(id, d => { d.hifz = on; if (on && !d.hcur) Object.assign(d, hifzGuess(d)); }); setTimeout(renderTracker, 60); };
  wireHifz(id);
  if ($("#r14")) $("#r14").onchange = e => { const n = +e.target.value; mutate(id, d => { d.revD = n; d.rev14 = n >= 14; }); setTimeout(renderTracker, 60); };
  $("#rpdf").onclick = () => window.PDF?.revision([A.P[id]]);
  $("#goal").onchange = e => mutate(id, d => d.goal = e.target.value.slice(0, 500));
  $("#kJuz").onclick = e => { const b = e.target.closest("[data-jz]"); if (!b) return; const [a, z] = b.dataset.jz.split("-").map(Number), all = Array.from({ length: z - a + 1 }, (_, i) => a + i);
    mutate(id, d => { d.known = d.known || []; const on = all.every(x => d.known.includes(x)); d.known = on ? d.known.filter(x => !all.includes(x)) : [...new Set([...d.known, ...all])]; }); setTimeout(renderTracker, 60); };
  $(".surahs").onclick = e => { const b = e.target.closest("[data-su]"); if (!b) return; const s = +b.dataset.su; mutate(id, d => { d.known = d.known || []; d.known = d.known.includes(s) ? d.known.filter(x => x !== s) : [...d.known, s]; }); setTimeout(renderTracker, 60); };
  const addC = (field, x) => { if (!x.trim()) return; mutate(id, d => { d[field] = d[field] || []; d[field].push({ i: uid(), t: Date.now(), x: x.trim().slice(0, 600), by: by() }); }); setTimeout(renderTracker, 60); };
  $("#cadd").onclick = () => addC("cm", $("#cmt").value); $("#pcadd").onclick = () => addC("pcm", $("#pcmt").value);
  $("#tp").addEventListener("click", async e => {
    const q = e.target.closest("[data-qc]"); if (q) return addC("cm", S.comments[+q.dataset.qc]);
    const dt = e.target.closest("[data-dt]"); if (dt && await sure("Delete this test result and the points it gave?", "Delete")) { mutate(id, d => { d.tests = (d.tests || []).filter(t => t.i !== dt.dataset.dt); d.log = (d.log || []).filter(l => l.x !== dt.dataset.dt); }); setTimeout(renderTracker, 60); }
    const dc = e.target.closest("[data-dc]"); if (dc && await sure("Delete this comment?", "Delete")) { mutate(id, d => d.cm = (d.cm || []).filter(c => c.i !== dc.dataset.dc)); setTimeout(renderTracker, 60); }
    const dp = e.target.closest("[data-dp]"); if (dp && await sure("Delete this parent comment?", "Delete")) { mutate(id, d => d.pcm = (d.pcm || []).filter(c => c.i !== dp.dataset.dp)); setTimeout(renderTracker, 60); }
    const dl = e.target.closest("[data-dl]"); if (dl && await sure("Delete this award? The points will be taken away.", "Delete")) { mutate(id, d => d.log = (d.log || []).filter(l => l.i !== dl.dataset.dl)); setTimeout(renderTracker, 60); }
  });
}

// ---------- OVERVIEW ----------
// ---------- Class overview: Arabic and Islamic Studies (online in SchoolTilaawah) ----------
const ovTabs = () => `<div class="ovtabs">${[["class", "📈 Class"], ["ar", "🔤 Arabic"], ["is", "🕌 Islamic Studies"], ["du", "🤲 Duaas"]].map(([k, t]) => `<button data-ot="${k}" class="${(A.ovTab || "class") === k ? "on" : ""}">${t}</button>`).join("")}</div>`;
function wireOvTabs() { const t = $("#view").querySelector(".ovtabs"); if (t) t.onclick = e => { const b = e.target.closest("[data-ot]"); if (!b) return; A.ovTab = b.dataset.ot; renderOverview(); }; }
// ---------- Duaas: what each pupil is learning and has learnt by heart, filled in by the teacher ----------
// on the pupil: du = { "du3-05": { s: 1 (learning) or 2 (learnt), d: date, by: teacher } }
let DUAAS = null;
async function duaas() { if (!DUAAS) { const r = await fetch("../duaas/duaas.json"); if (!r.ok) throw new Error("duaas"); DUAAS = await r.json(); } return DUAAS; }
const duS = (p, id) => ((p.du || {})[id] || {}).s || 0, duYear = p => Math.max(1, Math.min(6, yearP(p) || 1)), DUN = ["Not started", "Learning", "Learnt"];
function duSet(pids, ids, s) { pids.forEach(pid => mutate(pid, d => { const o = { ...(d.du || {}) }; ids.forEach(i => { if (s) { if ((o[i] || {}).s !== s) o[i] = { s, d: today(), by: by() }; } else delete o[i]; }); if (Object.keys(o).length) d.du = o; else delete d.du; })); }
const duCount = (p, list) => ({ l: list.filter(t => duS(p, t.id) === 2), g: list.filter(t => duS(p, t.id) === 1), n: list.length });
Object.assign(A, { duaas, duCount, duYear });
const duHeart = (p, id) => ((p.slqt || {}).du || {})[id] || "";   // the date the pupil said it by heart to the voice checker in SchoolTilaawah
const duKey = `<p class="muted dukey"><span class="p">📖 Learning</span><span class="k">✓ Learnt</span><span>🎤 Said by heart in SchoolTilaawah</span></p>`;
async function drawDuaas(id) {   // the Duaas card on a pupil's page
  const box = $("#duBox"); if (!box) return; let all; try { all = await duaas(); } catch (e) { box.innerHTML = `<p class="muted">The duaas could not be loaded. Check the internet and open this page again.</p>`; return; }
  const p = A.P[id]; if (!p || A.pid !== id || !box.isConnected) return;
  if (A.duY?.id !== id) A.duY = { id, y: duYear(p) }; const y = A.duY.y, list = all.filter(t => t.year === y), c = duCount(p, list), lv = [...new Set(list.map(t => t.level))];
  box.innerHTML = `<div class="row" style="gap:8px"><label class="f">Book<select id="duy">${[1, 2, 3, 4, 5, 6].map(n => { const k = duCount(p, all.filter(t => t.year === n)); return `<option value="${n}" ${n === y ? "selected" : ""}>Year ${n}${k.l.length ? ` (${k.l.length} of ${k.n})` : ""}</option>`; }).join("")}</select></label>
    <div class="grow"><b>${c.l.length} of ${c.n} learnt</b>${c.g.length ? ` <span class="muted">· ${c.g.length} being learnt</span>` : ""}<div class="prog" style="margin-top:4px"><i style="width:${c.n ? c.l.length / c.n * 100 : 0}%"></i></div></div></div>
    <p class="muted" style="margin:6px 0 0">Tap a duaa once for learning, again for learnt, and again to clear it.</p>${duKey}
    ${lv.map(l => { const L = list.filter(t => t.level === l), full = L.every(t => duS(p, t.id) === 2); return `<div class="dulv"><div class="row"><b class="grow">Level ${l}</b><button class="btn sm" data-dl2="${l}">${full ? "Clear level" : "✓ Whole level learnt"}</button></div><div class="surahs duaas">${L.map(t => { const s = duS(p, t.id), o = (p.du || {})[t.id]; return `<button data-du="${esc(t.id)}" class="${["", "p", "k"][s]}" title="${DUN[s]}${o ? ` · ${fmtD(o.d)}${o.by ? " · " + esc(o.by) : ""}` : ""}${duHeart(p, t.id) ? ` · said by heart in SchoolTilaawah ${fmtD(duHeart(p, t.id))}` : ""}" aria-label="${esc(t.title)}: ${DUN[s]}${duHeart(p, t.id) ? ", said by heart in SchoolTilaawah" : ""}">${["", "📖 ", "✓ "][s]}${t.n}. ${esc(t.title)}${duHeart(p, t.id) ? " 🎤" : ""}</button>`; }).join("")}</div></div>`; }).join("")}`;
  $("#duy").onchange = e => { A.duY = { id, y: +e.target.value }; drawDuaas(id); };
  box.onclick = e => { const b = e.target.closest("[data-du]"), l = e.target.closest("[data-dl2]"); if (b) duSet([id], [b.dataset.du], (duS(A.P[id], b.dataset.du) + 1) % 3); else if (l) { const L = list.filter(t => t.level === +l.dataset.dl2); duSet([id], L.map(t => t.id), L.every(t => duS(A.P[id], t.id) === 2) ? 0 : 2); } else return; drawDuaas(id); };
}
async function renderDuaaOv() {   // one duaa for the whole class, and everybody's totals
  const c = cls(); if (!c) return; const bar = `<div class="bar">${classSel()}<span class="grow"></span>${ovTabs()}</div>`;
  let all; try { all = await duaas(); } catch (e) { $("#view").innerHTML = bar + `<div class="card ovcard"><h2 class="ovh">🤲 Duaas</h2><p class="muted">The duaas could not be loaded. Check the internet and try again.</p></div>`; wireOvTabs(); return; }
  if (A.ovTab !== "du" || A.page !== "overview" || cls()?.id !== c.id) return;
  const ps = pupils(); if (A.duC?.cid !== c.id) A.duC = { cid: c.id, y: Math.max(1, Math.min(6, yearOf(c.name) || 1)), t: "" };
  const y = A.duC.y, list = all.filter(t => t.year === y); if (!list.some(t => t.id === A.duC.t)) A.duC.t = (list.find(t => ps.some(p => duS(p, t.id) !== 2)) || list[0]).id;   // the first one not everybody has learnt
  const i = list.findIndex(t => t.id === A.duC.t), t = list[i], got = ps.filter(p => duS(p, t.id) === 2).length, cs = ps.map(p => duCount(p, list)), tot = sum(cs.map(x => x.l.length));
  $("#view").innerHTML = bar + `<div class="card ovcard"><h2 class="ovh">🤲 Duaas</h2>
    <div class="ovk"><div><b>${ps.length ? (tot / ps.length).toFixed(1) : 0} / ${list.length}</b><span>Year ${y} duaas learnt, on average</span><i class="ovbar"><i style="width:${ps.length ? tot / ps.length / list.length * 100 : 0}%"></i></i></div><div><b>${got} / ${ps.length}</b><span>pupils have learnt this duaa</span><i class="ovbar"><i style="width:${ps.length ? got / ps.length * 100 : 0}%"></i></i></div></div>
    <div class="row" style="gap:8px;align-items:flex-end"><label class="f">Book<select id="duy">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${n === y ? "selected" : ""}>Year ${n}</option>`).join("")}</select></label>
      <label class="f grow dutl">Duaa<select id="dut">${list.map(q => `<option value="${esc(q.id)}" ${q.id === t.id ? "selected" : ""}>${q.n}. ${esc(q.title)} (${ps.filter(p => duS(p, q.id) === 2).length} of ${ps.length})</option>`).join("")}</select></label>
      <button class="btn sm" data-dn="-1" ${i ? "" : "disabled"}>◀ Back</button><button class="btn sm" data-dn="1" ${i < list.length - 1 ? "" : "disabled"}>Next ▶</button></div>
    <div class="row" style="gap:6px;margin:10px 0"><span class="muted">Whole class:</span><button class="btn sm" data-all="1">📖 All learning</button><button class="btn sm" data-all="2">✓ All learnt</button><button class="btn sm" data-all="0">Clear all</button><span class="muted">Undo is at the top if you slip.</span></div>
    <div class="ducl">${ps.map((p, k) => `<div class="durow"><button class="dunm" data-go="${esc(p.id)}" title="Open this pupil's page">${esc(nm(p))}<small>${cs[k].l.length} of ${list.length} learnt${duHeart(p, t.id) ? ` · 🎤 said by heart ${fmtD(duHeart(p, t.id))}` : ""}</small></button><div class="duseg" role="radiogroup" aria-label="${esc(nm(p))}">${[0, 1, 2].map(s => `<button role="radio" data-p="${esc(p.id)}" data-s="${s}" aria-checked="${duS(p, t.id) === s}" class="${duS(p, t.id) === s ? "on s" + s : ""}">${DUN[s]}</button>`).join("")}</div></div>`).join("") || `<p class="muted">No pupils here yet.</p>`}</div></div>`;
  wireOvTabs(); $("#duy").onchange = e => { A.duC.y = +e.target.value; A.duC.t = ""; renderDuaaOv(); }; $("#dut").onchange = e => { A.duC.t = e.target.value; renderDuaaOv(); };
  $("#view").querySelector(".ovcard").onclick = async e => { const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
    if (D.dn) A.duC.t = list[i + +D.dn].id; else if (D.go) { A.pid = D.go; return go("tracker"); } else if (D.p) duSet([D.p], [t.id], +D.s);
    else if (D.all) { const s = +D.all, ch = ps.filter(p => duS(p, t.id) !== s), lose = ch.filter(p => duS(p, t.id) > s).length; if (lose && !await sure(`${lose} pupil${lose === 1 ? " is" : "s are"} further on with this duaa. Change ${lose === 1 ? "that pupil" : "them"} too?`, "Change everyone")) return; duSet(ch.map(p => p.id), [t.id], s); } else return;
    renderDuaaOv(); };
}
const LEARN_URL = "../learn/";
const LEARN_T = {};
// this pupil's own tajweed rules: they open for the pupil in SchoolTilaawah (Tajweed page, marked with a star) whatever the class has been given
let tjSay = 0;
async function tjTicks(id) {
  const on = $("#tjOn"), L = $("#tjL"); if (!on || !L) return;
  const cur = () => new Set((A.P[id]?.tj?.r || []).map(String));
  const save = (o, r) => { mutate(id, d => { d.tj = { on: o, r }; }); clearTimeout(tjSay); tjSay = setTimeout(async () => {
    const f = A.P[id]?.first || "This pupil", n = r.length; let ok = null; try { ok = await window.TILAAWAH_READING.linked(id); } catch (e) { ok = null; }
    toast(!o ? `Tajweed is off for ${f}. The class's lessons still open as usual.` : ok === false ? `Saved, but ${f} isn't in a SchoolTilaawah class yet. It will be used once they are added.` : ok ? `Saved. ${n} tajweed rule${n === 1 ? "" : "s"} for ${f}.` : "Saved here, but SchoolTilaawah couldn't be reached. It will be sent later.", 4500); }, 900); };
  const draw = async () => {
    L.hidden = !on.checked; if (!on.checked) return; let T = []; try { T = await window.TILAAWAH_READING.learnTopics("tj"); } catch (e) { L.textContent = "The tajweed rules could not be loaded. Check the internet and try again."; return; }
    if (!L.isConnected) return; const S = cur();
    L.innerHTML = `<div class="row" style="gap:8px;margin:4px 0 8px"><button type="button" class="btn sm" data-ta="1">Tick all</button><button type="button" class="btn sm" data-ta="0">Untick all</button><span class="muted" id="tjN"></span></div><div class="tjg">${T.map(t => `<label><input type="checkbox" value="${esc(t.id)}" ${S.has(t.id) ? "checked" : ""}><span>${t.n}. ${esc(t.title)}</span></label>`).join("")}</div>`;
    const get = () => [...L.querySelectorAll(".tjg input:checked")].map(x => x.value), cnt = () => { $("#tjN").textContent = `${get().length} of ${T.length} ticked`; }; cnt();
    L.querySelectorAll(".tjg input").forEach(x => x.onchange = () => { cnt(); save(true, get()); });
    L.querySelectorAll("[data-ta]").forEach(b => b.onclick = () => { L.querySelectorAll(".tjg input").forEach(x => { x.checked = b.dataset.ta === "1"; }); cnt(); save(true, get()); });
  };
  on.onchange = () => { save(on.checked, [...cur()]); draw(); };
  draw();
}
async function learnTopicList(subj) {
  if (window.TILAAWAH_READING && window.TILAAWAH_READING.learnTopics) return window.TILAAWAH_READING.learnTopics(subj);
  if (!LEARN_T[subj]) LEARN_T[subj] = await (await fetch(LEARN_URL + (subj === "is" ? "islamic.json" : "arabic.json"))).json();
  return LEARN_T[subj];
}
async function renderLearnOv(subj) {
  const all = pupils(), c = cls(); if (!c) return;
  const nameS = subj === "ar" ? "Arabic" : "Islamic Studies", icon = subj === "ar" ? "🔤" : "🕌";
  const bar = `<div class="bar">${classSel()}<span class="grow"></span>${ovTabs()}</div>`;
  $("#view").innerHTML = bar + `<div class="card ovcard"><h2 class="ovh">${icon} ${nameS} — online in SchoolTilaawah</h2><p class="muted">Loading the topics…</p></div>`; wireOvTabs();
  let topics = [], rel = null, relErr = "";
  try { topics = await learnTopicList(subj); } catch (e) { topics = []; }
  try { rel = window.TILAAWAH_READING && window.TILAAWAH_READING.learnRel ? await window.TILAAWAH_READING.learnRel(c.id) : null; } catch (e) { relErr = e.message; }
  if ((A.ovTab || "class") !== subj || !cls() || cls().id !== c.id) return;   // the teacher moved on while loading
  const re = subj === "is" ? /^is/ : /^(?!is)/, y = yearOf(c.name);
  const T = p => p.slqt || {}, best = (p, id) => (T(p).bs || {})[id], passed = (p, id) => (T(p).ps || []).includes(id);
  const used = new Set(); all.forEach(p => { Object.keys(T(p).bs || {}).forEach(id => re.test(id) && used.add(id)); (T(p).ps || []).forEach(id => re.test(id) && used.add(id)); });
  const relIds = rel ? (rel[subj] || []) : null;
  const list = (topics || []).filter(t => relIds ? relIds.includes(t.id) || used.has(t.id) : used.has(t.id)).sort((a, b) => (a.year - b.year) || (a.n - b.n));
  const S = p => ((p.slq || {})[subj]) || {};
  const started = all.filter(p => (S(p).p || 0) > 0 || (S(p).t || 0) > 0), tried = all.filter(p => (S(p).t || 0) > 0);
  const avgB = tried.length ? Math.round(sum(tried.map(p => S(p).b || 0)) / tried.length) : 0;
  const passTot = sum(all.map(p => list.filter(t => passed(p, t.id)).length)), ptsTot = sum(all.map(p => S(p).p || 0));
  const col = v => v == null ? "" : v >= 80 ? "lv-g" : v >= 50 ? "lv-a" : "lv-r";
  // sorting: click a column title (most first, then least first)
  const sk = A.lsSort || { k: "p", d: -1 }, val = (p, k) => k === "name" ? nm(p).toLowerCase() : k === "p" ? S(p).p || 0 : k === "n" ? list.filter(t => passed(p, t.id)).length : k === "b" ? (S(p).t ? S(p).b || 0 : -1) : (best(p, k) ?? -1);
  const rows = all.slice().sort((a, b) => { const x = val(a, sk.k), z = val(b, sk.k); return (x < z ? -1 : x > z ? 1 : 0) * (sk.k === "name" ? -sk.d : sk.d) || nm(a).localeCompare(nm(b)); });
  const th = (k, t, tip) => `<th data-lk="${esc(k)}" title="${esc(tip || "Sort")}" class="${sk.k === k ? "on" : ""}">${t}${sk.k === k ? (sk.d < 0 ? " ▼" : " ▲") : ""}</th>`;
  const topicStat = t => { const b = all.map(p => best(p, t.id)).filter(v => v != null); return { tried: b.length, avg: b.length ? Math.round(sum(b) / b.length) : null, pass: all.filter(p => passed(p, t.id)).length }; };
  const relNote = rel ? `${relIds.length} topic${relIds.length === 1 ? "" : "s"} released to this class.` : relErr ? `Couldn't check which topics are released (${esc(relErr)}).` : window.TILAAWAH_READING ? `Sign in to SchoolTilaawah (the Reading points button) to see which topics are released; showing the topics pupils have tried.` : `Showing the topics pupils have tried.`;
  $("#view").innerHTML = bar + `<div class="card ovcard"><h2 class="ovh">${icon} ${nameS} — online in SchoolTilaawah</h2>
    <p class="muted">${relNote} Topic Challenge scores are each pupil's best, out of 100; 80% passes the topic.</p>
    <div class="ovk">
      <div><b>${list.length}</b><span>topics ${rel ? "released" : "tried"}</span></div>
      <div><b>${started.length} / ${all.length}</b><span>pupils have started</span><i class="ovbar"><i style="width:${all.length ? started.length / all.length * 100 : 0}%"></i></i></div>
      <div><b>${tried.length ? avgB + "%" : "—"}</b><span>average Topic Challenge score</span></div>
      <div><b>${passTot}${list.length ? " / " + list.length * all.length : ""}</b><span>topics passed in all</span></div>
      <div><b>${ptsTot}</b><span>points earned (right answers)</span></div>
    </div>
    ${list.length ? `<h3 style="margin:6px 0">Topics</h3><div class="lstop">${list.map(t => { const st = topicStat(t); return `<div class="lst"><div><small>${t.unit ? esc(t.unit) + " · " : ""}Year ${t.year} · ${t.n}</small><b>${esc(t.title)}</b></div>
        <div class="lstv ${col(st.avg)}">${st.avg == null ? "—" : st.avg + "%"}</div><div class="muted" style="font-size:12px">${st.tried} tried · ${st.pass} passed</div><i class="ovbar"><i style="width:${all.length ? st.pass / all.length * 100 : 0}%"></i></i></div>`; }).join("")}</div>` : `<p class="muted">No ${nameS} results yet. They arrive from SchoolTilaawah once pupils try the topics (the tracker needs to be signed in to SchoolTilaawah to collect them).</p>`}
    <h3 style="margin:14px 0 6px">Every pupil</h3>
    <div class="lstw"><table class="ovt lsT"><thead><tr>${th("name", "Pupil")}${th("p", "Points")}${th("n", "Passed")}${th("b", "Average")}${list.map(t => th(t.id, `<span>${t.n}. ${esc(t.title)}</span>`, `${t.title} — sort by this topic`)).join("")}</tr></thead>
    <tbody>${rows.map(p => `<tr data-id="${p.id}"><td><b>${esc(nm(p))}</b></td><td>${S(p).p || 0}</td><td>${list.filter(t => passed(p, t.id)).length}${list.length ? " / " + list.length : ""}</td><td class="${S(p).t ? col(S(p).b || 0) : ""}">${S(p).t ? (S(p).b || 0) + "%" : "—"}</td>
      ${list.map(t => { const b = best(p, t.id), ok = passed(p, t.id); return `<td class="${col(b)}">${b == null ? (ok ? "✓" : "—") : b + "%" + (ok ? " ✓" : "")}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="lsCsv">⬇ Download CSV</button></div></div>`;
  wireOvTabs();
  $("#view").querySelector(".lsT thead").onclick = e => { const h = e.target.closest("[data-lk]"); if (!h) return; const k = h.dataset.lk; A.lsSort = sk.k === k ? { k, d: -sk.d } : { k, d: k === "name" ? 1 : -1 }; renderLearnOv(subj); };
  $("#view").querySelector(".lsT tbody").onclick = e => { const tr = e.target.closest("tr[data-id]"); if (tr) { A.pid = tr.dataset.id; go("tracker"); } };
  $("#lsCsv").onclick = () => { const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [["Pupil", "Points", "Passed", "Average %", ...list.map(t => `${t.n}. ${t.title}`)].map(q).join(","), ...rows.map(p => [nm(p), S(p).p || 0, list.filter(t => passed(p, t.id)).length, S(p).t ? S(p).b || 0 : "", ...list.map(t => { const b = best(p, t.id); return b == null ? (passed(p, t.id) ? "passed" : "") : b + (passed(p, t.id) ? " (passed)" : ""); })].map(q).join(","))];
    save(`${c.name} ${nameS} online.csv`, new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv" })); };
}
function renderOverview() {
  if (A.ovTab === "du") return renderDuaaOv();
  if ((A.ovTab || "class") !== "class") return renderLearnOv(A.ovTab);
  const all = pupils(), c = cls(); if (!c) return;
  const y = yearOf(c.name), mx = gmax(y), thisWk = wk(new Date());
  const tests = p => (p.tests || []).filter(t => !t.ab);
  const allT = all.flatMap(tests), allN = all.flatMap(p => tests(p).map(t => t.g / gmax(yearP(p))));
  const avgPct = allN.length ? sum(allN) / allN.length * 100 : 0;
  const readN = all.filter(readThisWeek).length, needN = all.filter(p => needsHelp(p).length).length;
  const avgMem = all.length ? sum(all.map(qPct)) / all.length : 0, avgPts = all.length ? sum(all.map(pts)) / all.length : 0;
  // last 12 weeks
  const weeks = []; let w = monday(new Date()); for (let i = 0; i < 12; i++) { weeks.unshift(ds(w)); w = addDays(w, -7); }
  const absentWk = (p, k) => (p.tests || []).some(t => t.ab && wk(t.d) === k);
  const share = weeks.map(k => ({ k, hol: holiday(k), cur: k === thisWk, v: all.length ? all.filter(p => readWeeks(p).has(k)).length / all.length : 0 }));
  // score counts
  const cnt = {}; for (let g = mx; g >= 1; g--) cnt[g] = 0; allT.forEach(t => { const g = Math.max(1, Math.min(mx, Math.round(t.g))); cnt[g] = (cnt[g] || 0) + 1; });
  const totalT = sum(Object.values(cnt)), avgG = totalT ? sum(Object.entries(cnt).map(([g, n]) => g * n)) / totalT : 0;
  const GC = mx === 5 ? { 5: "#1aa251", 4: "#7cc142", 3: "#f0a030", 2: "#e8662f", 1: "#d9303b" } : { 3: "#1aa251", 2: "#f0a030", 1: "#d9303b" };
  let acc = 0; const R0 = 52, CIR = 2 * Math.PI * R0;
  const donut = `<svg viewBox="0 0 140 140" class="ovdonut"><circle cx="70" cy="70" r="${R0}" fill="none" stroke="#eee" stroke-width="22"/>${Object.keys(cnt).sort((a, b) => b - a).map(g => { const f = totalT ? cnt[g] / totalT : 0, s = `<circle cx="70" cy="70" r="${R0}" fill="none" stroke="${GC[g]}" stroke-width="22" stroke-dasharray="${f * CIR} ${CIR}" stroke-dashoffset="${-acc * CIR}" transform="rotate(-90 70 70)"/>`; acc += f; return s; }).join("")}<text x="70" y="79" text-anchor="middle" font-size="26" font-weight="800" fill="#222">${totalT ? avgG.toFixed(1) : "–"}</text></svg>`;
  // per-pupil values (also used for sorting and the CSV)
  const trendOf = p => { const t = tests(p).slice().sort((a, b) => a.d < b.d ? -1 : 1).map(x => x.g / gmax(yearP(p))); if (t.length < 4) return 0; const n = Math.min(3, Math.floor(t.length / 2)), a = sum(t.slice(-n)) / n, b = sum(t.slice(-2 * n, -n)) / n; return a - b > .08 ? 1 : b - a > .08 ? -1 : 0; };
  const lastAny = p => tests(p).slice().sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0)[0];
  const lastTxt = t => !t ? "" : (t.ty === "memo" || t.ty === "recit") && t.s ? `${N.SURAH[t.s - 1]?.[0] || ""} ${t.b || ""}` : t.ty === "qaidah" ? `Qaaidah p${t.pg || 1}` : `${t.ty === "bridge" ? "Bridge" : "Recitation"} ${t.lv || ""}`;
  const row = p => { const t = tests(p), my = gmax(yearP(p)), lt = lastAny(p);
    return { p, name: nm(p), year: yearP(p), mem: versesKnown(p), pct: qPct(p), avg: t.length ? sum(t.map(x => x.g)) / t.length : null, my, trend: trendOf(p), tests: t.length, last: lt, read: readThisWeek(p) ? 1 : 0, unread: weeksUnread(p), pts: pts(p), need: needsHelp(p), ts: targetStatus(p) }; };
  let rows = all.map(row);
  const S0 = A.ovSort || (A.ovSort = { k: "name", d: 1 }), F = A.ovShow || "all";
  rows = rows.filter(r => F === "need" ? r.need.length : F === "unread" ? !r.read : F === "read" ? r.read : F === "behind" ? r.ts.s === "behind" : true);
  const key = { name: r => r.name.toLowerCase(), year: r => r.year, mem: r => r.mem, avg: r => r.avg == null ? -1 : r.avg / r.my, trend: r => r.trend, tests: r => r.tests, last: r => r.last ? r.last.d : "", week: r => r.read, unread: r => r.unread, pts: r => r.pts, need: r => r.need.length }[S0.k] || (r => r.name);
  rows.sort((a, b) => { const x = key(a), z = key(b); return (x < z ? -1 : x > z ? 1 : a.name.localeCompare(b.name)) * S0.d; });
  const H = [["name", "Student"], ["year", "Year"], ["mem", "Qur'an memorised"], ["avg", "Avg grade"], ["trend", "Trend"], ["tests", "Tests"], ["last", "Last test"], ["week", "This week"], ["unread", "Weeks unread"], ["pts", "Points"], ["need", "Needs attention"]];
  const gcol = (g, m) => g == null ? "#999" : g / m >= .8 ? "#1aa251" : g / m >= .6 ? "#e08a00" : "#d9303b";
  const short = p => nm(p);
  $("#view").innerHTML = `<div class="bar">${classSel()}<span class="grow"></span>${ovTabs()}</div>
  <div class="card ovcard"><h2 class="ovh">📈 Class overview</h2>
   <div class="ovk">
    <div><b>${all.length}</b><span>students</span></div>
    <div><b>${Math.round(avgPct)}%</b><span>class average score</span></div>
    <div><b>${readN} / ${all.length}</b><span>have read this week</span><i class="ovbar"><i style="width:${all.length ? readN / all.length * 100 : 0}%"></i></i></div>
    <div><b>${avgMem.toFixed(1)}%</b><span>average Qur'an memorised</span></div>
    <div><b style="color:${needN ? "#d9303b" : "inherit"}">${needN}</b><span>need attention</span></div>
    <div><b>${Math.round(avgPts)}</b><span>average points</span></div>
   </div>
   <div class="ov3">
    <div class="card"><h3>🗓️ Who read each week</h3>
     <div class="ovwk">${share.map(s => `<div title="${fmtD(s.k)}: ${s.hol ? "holiday" : Math.round(s.v * 100) + "% read"}"><i style="height:${s.hol ? 8 : Math.max(3, s.v * 100)}%;background:${s.hol ? "#7fb4ea" : s.v >= .8 ? "#1aa251" : "#f0a030"};${s.cur ? "opacity:.6" : ""}"></i></div>`).join("")}</div>
     <div class="ovwkl">${share.map((s, i) => `<span>${i % 2 === 0 ? parseD(s.k).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""}</span>`).join("")}</div>
     <p class="muted">Share of students who read, last 12 weeks. Green is 80% or more. Blue is a holiday.</p></div>
    <div class="card"><h3>🎯 Scores across the class</h3>
     <div class="ovsc">${donut}<ul>${Object.keys(cnt).sort((a, b) => b - a).map(g => `<li><i style="background:${GC[g]}"></i>Score ${g}: <b>${cnt[g]}</b></li>`).join("")}</ul></div>
     ${totalT ? "" : `<p class="muted">No test results yet.</p>`}</div>
    <div class="card"><h3>📅 Reading, last 12 weeks</h3>
     <div class="ovrd">${all.slice().sort((a, b) => nm(a).localeCompare(nm(b))).map(p => { const rw = readWeeks(p), st = ds(monday(new Date(p.created || 0))); return `<div class="ovrr" data-op="${esc(p.id)}"><span class="ovf">${R.fruit(p.fruit)}</span><span class="ovn">${esc(short(p))}</span><span class="ovsq">${weeks.map(k => { const c2 = holiday(k) ? "h" : rw.has(k) ? "y" : absentWk(p, k) ? "a" : k === thisWk ? "c" : k < st ? "o" : "n"; return `<i class="${c2}"></i>`; }).join("")}</span></div>`; }).join("")}</div>
     <div class="ovleg"><span><i class="y"></i>read</span><span><i class="n"></i>not read</span><span><i class="a"></i>absent</span><span><i class="h"></i>holiday</span><span><i class="c"></i>this week</span></div></div>
   </div>
   <div class="card ovevery"><h3>🧑‍🎓 Every student</h3>
    <div class="row ovtools"><label class="f">Show<select id="ovshow">${[["all", "everyone"], ["need", "needs attention"], ["unread", "not read this week"], ["read", "read this week"], ["behind", "behind half-term target"]].map(([v, t]) => `<option value="${v}" ${F === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
     <button class="btn p" id="prog">📄 Progress report (PDF)</button><button class="btn p" id="crev">🖨️ Print revision plans (2 per page)</button><button class="btn p" id="srep">📋 Student reports (1 page each)</button></div>
    <div class="row ovtools"><button class="btn p" id="upl">📥 Upload progress (Excel)</button><button class="btn" id="csv">⬇️ Download as CSV</button><span class="muted">Tap a heading to sort, and tap it again to reverse. Tap a student to open their tracker.</span></div>
    <div class="scroll"><table class="ovt"><thead><tr>${H.map(([k, t]) => `<th data-sk="${k}" class="${S0.k === k ? "on" : ""}">${t}${S0.k === k ? (S0.d === 1 ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead><tbody>
    ${rows.map(r => `<tr data-op="${esc(r.p.id)}"><td class="ovst"><span class="ovf">${R.fruit(r.p.fruit)}</span>${esc(r.name)}</td><td>${r.year}</td>
     <td class="ovm"><i class="ovbar"><i style="width:${Math.min(100, r.pct * 4)}%"></i></i><span>${r.mem} verses · ${r.pct.toFixed(1)}%</span></td>
     <td style="color:${gcol(r.avg, r.my)};font-weight:800">${r.avg == null ? "–" : r.avg.toFixed(1) + `<small>/${r.my}</small>`}</td>
     <td style="color:${r.trend > 0 ? "#1aa251" : r.trend < 0 ? "#d9303b" : "#888"}">${r.trend > 0 ? "▲" : r.trend < 0 ? "▼" : "▬"}</td><td>${r.tests}</td>
     <td>${r.last ? `${esc(lastTxt(r.last))}<br><small class="muted">${parseD(r.last.d).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small>` : "–"}</td>
     <td style="font-weight:800;color:${r.read ? "#1aa251" : "#d9303b"}">${r.read ? "Read" : "Not read"}</td>
     <td style="font-weight:800;color:${r.unread ? "#d9303b" : "inherit"}">${r.unread}</td><td style="font-weight:800" class="${r.pts < 0 ? "neg" : ""}">${r.pts}</td>
     <td style="color:#d9303b">${esc(r.need.join(", "))}</td></tr>`).join("") || `<tr><td colspan="11" class="muted">Nobody to show.</td></tr>`}
    </tbody></table></div></div>
  </div>`;
  $("#csel").onchange = e => A.setClass(e.target.value);
  $("#ovshow").onchange = e => { A.ovShow = e.target.value; renderOverview(); };
  wireOvTabs();
  $("#view").querySelector(".ovt thead").onclick = e => { const th = e.target.closest("[data-sk]"); if (!th) return; const k = th.dataset.sk;
    A.ovSort = S0.k === k ? { k, d: -S0.d } : { k, d: k === "name" ? 1 : -1 }; renderOverview(); };
  const openP = e => { const a = e.target.closest("[data-op]"); if (a) { e.preventDefault(); A.pid = a.dataset.op; go("tracker"); } };
  $("#view").querySelector(".ovt tbody").onclick = openP; $("#view").querySelector(".ovrd").onclick = openP;
  $("#prog").onclick = () => window.PDF?.progress(c, all);
  $("#crev").onclick = () => window.PDF?.classRevision(all);
  $("#srep").onclick = async () => {
    const r = await dialog(`<h2>Student reports</h2><p>One page for each pupil with the school logo, Qur'an progress, behaviour and comments.</p><label class="f">Pupil<select name="who"><option value="all">Whole class (${all.length} pages)</option>${all.map(p => `<option value="${esc(p.id)}">${esc(nm(p))}</option>`).join("")}</select></label><div class="row" style="margin-top:12px"><button class="btn p" data-v="view">👁️ View on screen</button><button class="btn p" data-v="ok">📄 Make PDF</button><button class="btn" data-v="x">Cancel</button></div>`);
    if (r.v === "ok" || r.v === "view") { let rel = null; try { rel = window.TILAAWAH_READING?.learnRel ? await window.TILAAWAH_READING.learnRel(c.id) : null; } catch (e) { rel = null; }
      window.PDF?.students(r.form.who === "all" ? all : [A.P[r.form.who]], all, { rel, view: r.v === "view" }); }
  };
  $("#upl").onclick = uploadProgress;
  $("#csv").onclick = () => {
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["Student", "Year", "Verses memorised", "Qur'an memorised %", "Avg grade", "Out of", "Trend", "Tests", "Last test", "Last test date", "This week", "Weeks unread", "Points", "Needs attention"].map(q).join(",")]
      .concat(rows.map(r => [r.name, r.year, r.mem, r.pct.toFixed(1), r.avg == null ? "" : r.avg.toFixed(1), r.my, r.trend > 0 ? "up" : r.trend < 0 ? "down" : "steady", r.tests, lastTxt(r.last), r.last?.d || "", r.read ? "Read" : "Not read", r.unread, r.pts, r.need.join("; ")].map(q).join(",")));
    save(`${c.name} overview ${today()}.csv`, new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv" }));
  };
}

// ---------- spreadsheet helpers ----------
function readSheet(file) {
  return new Promise((res, rej) => {
    if (!window.XLSX) return rej(new Error("The spreadsheet reader is still loading. Try again in a moment."));
    const fr = new FileReader(); fr.onload = () => { try { const wb = XLSX.read(new Uint8Array(fr.result), { type: "array" }); const ws = wb.Sheets[wb.SheetNames[0]]; res(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "" })); } catch (e) { rej(e); } }; fr.onerror = rej; fr.readAsArrayBuffer(file);
  });
}
const pickFile = accept => new Promise(res => { const i = document.createElement("input"); i.type = "file"; i.accept = accept; i.onchange = () => res(i.files[0] || null); i.click(); });
A.readSheet = readSheet; A.pickFile = pickFile;
const norm = s => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
function parseHeadDate(h) {
  const s = String(h); let m = s.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (m) { let y = +m[3]; if (y < 100) y += 2000; return `${y}-${pad(+m[2])}-${pad(+m[1])}`; }
  m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  m = s.match(/(\d{1,2})\s*([A-Za-z]{3})[a-z]*\.?\s*(\d{2,4})?/);
  if (m) { const mi = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[2].toLowerCase()) / 3; if (mi >= 0) { const now = new Date(); let y = m[3] ? +m[3] : (mi >= 8 && now.getMonth() < 8 ? now.getFullYear() - 1 : now.getFullYear()); if (y < 100) y += 2000; return `${y}-${pad(mi + 1)}-${pad(+m[1])}`; } }
  return null;
}
async function uploadProgress() {
  const c = cls(), y = yearOf(c.name);
  const r = await dialog(`<h2>Upload progress spreadsheet</h2><p>Into <b>${esc(c.name)}</b>. The sheet needs pupil names (first name and surname, or one name column) and score columns whose headings say <b>Read</b> or <b>Memo</b> with a date, for example "Read 12/09/26".</p>
   <label class="sw"><input type="checkbox" name="pts" checked>Add the scores as points</label><br>
   ${y >= 3 ? `<label class="sw"><input type="checkbox" name="c35" checked>Scores are out of 3: convert to out of 5</label>` : ""}
   <div class="row" style="margin-top:12px"><button class="btn p" data-v="ok">Choose file…</button><button class="btn" data-v="x">Cancel</button></div>`);
  if (r.v !== "ok") return; const f = await pickFile(".xlsx,.xls,.csv"); if (!f) return;
  let rows; try { rows = await readSheet(f); } catch (e) { return toast("Could not read that file: " + e.message); }
  let hi = rows.findIndex(rw => rw.some(x => /read|memo/i.test(x))); if (hi < 0) return toast("No Read or Memo columns found.");
  const H = rows[hi], fi = H.findIndex(h => /first|forename/i.test(h)), si = H.findIndex(h => /sur|last/i.test(h)), ni = H.findIndex(h => /name|pupil|student/i.test(h));
  const cols = H.map((h, i) => ({ i, ty: /memo/i.test(h) ? "memo" : /read/i.test(h) ? "read" : null, d: parseHeadDate(h) })).filter(x => x.ty && x.d);
  if (!cols.length) return toast("The Read/Memo headings need dates, e.g. 'Read 12/09/26'.");
  const list = pupils(); let added = 0, skipped = 0, unmatched = [];
  for (const row of rows.slice(hi + 1)) {
    const full = fi >= 0 ? norm(row[fi]) + norm(row[si]) : norm(row[ni >= 0 ? ni : 0]); if (!full) continue;
    const p = list.find(p => norm(p.first) + norm(p.last) === full) || list.find(p => full.startsWith(norm(p.first)) && full.includes(norm(p.last)));
    if (!p) { unmatched.push(fi >= 0 ? row[fi] + " " + row[si] : row[ni >= 0 ? ni : 0]); continue; }
    const news = [];
    for (const col of cols) {
      const raw = String(row[col.i]).trim(); if (raw === "") continue;
      const ab = /^a(bs(ent)?)?$/i.test(raw); const g0 = parseFloat(raw); if (!ab && isNaN(g0)) continue;
      const ty = col.ty === "memo" ? "memo" : p.lv?.r?.on ? "recit" : p.lv?.b?.on ? "bridge" : "qaidah";
      if ((p.tests || []).some(t => t.d === col.d && t.ty === ty)) { skipped++; continue; }
      const conv = r.form.c35 && y >= 3 && !ab;
      const g = ab ? 0 : conv ? Math.min(5, Math.round(g0 * 5 / 3)) : Math.round(g0);
      news.push({ i: uid(), ty, d: col.d, g, ab, src: "upload", ...(conv ? { g3: g0 } : {}) });
    }
    if (news.length) { added += news.length; news.forEach(t => addTest(p.id, t, r.form.pts)); }
  }
  dialog(`<h2>Upload finished</h2><p>${added} results added, ${skipped} already present and skipped.</p>${unmatched.length ? `<p>Not matched to a pupil: ${esc(unmatched.slice(0, 20).join(", "))}${unmatched.length > 20 ? "…" : ""}</p>` : ""}<button class="btn p" data-v="ok">OK</button>`);
}

// ---------- SETUP ----------
function renderSetup() {
  const S = SET(), c = cls(), list = pupils();
  const itemRows = (arr, kind) => arr.map((k, i) => `<div class="row" style="gap:6px;margin:4px 0"><button class="btn sm" data-emo="${kind}:${i}" style="font-size:22px" aria-label="Pick emoji">${esc(k.e)}</button><input type="text" data-nm="${kind}:${i}" value="${esc(k.n)}" class="grow"><input type="number" data-pt="${kind}:${i}" value="${+k.p}" min="1" max="100" style="width:80px" aria-label="Points"><button class="btn sm r" data-del="${kind}:${i}" aria-label="Delete">✕</button></div>`).join("");
  $("#view").innerHTML = `<div class="bar"><h2 class="grow" style="margin:0">Setup</h2><span class="muted">Changes save for every teacher straight away.</span></div>
  <div class="grid2"><div class="card"><h3>Skills (positive points)</h3>${itemRows(S.skills, "skills")}<button class="btn sm g" data-add="skills">＋ Add skill</button></div>
  <div class="card"><h3 style="color:#c62828">Behaviours to improve (points taken away)</h3>${itemRows(S.beh, "beh")}<button class="btn sm r" data-add="beh">＋ Add behaviour</button></div>
  <div class="card"><h3>Quick comments</h3>${S.comments.map((x, i) => `<div class="row" style="gap:6px;margin:4px 0"><input type="text" data-qc="${i}" value="${esc(x)}" class="grow" aria-label="Comment ${i + 1}"><button class="btn sm r" data-qcd="${i}" aria-label="Delete comment">✕</button></div>`).join("") || `<p class="muted">No quick comments yet.</p>`}
   <div class="row" style="gap:6px;margin-top:10px"><input type="text" id="qcnew" class="grow" maxlength="200" placeholder="Type a new comment…"><button class="btn sm g" id="qcadd">＋ Add comment</button></div><div class="muted">Teachers can pick these when they write a comment on a pupil's tracker. Edit a comment by typing in its box.</div></div>
  <div class="card"><h3>Groups for ${esc(c?.name || "")}</h3>${c ? `${(c.groups || []).map(g => `<div style="border:2px solid var(--line);border-radius:12px;padding:8px;margin:6px 0"><div class="row"><input type="text" data-gn="${esc(g.id)}" value="${esc(g.name)}" class="grow"><button class="btn sm r" data-gd="${esc(g.id)}">Delete</button></div><div class="row" style="gap:4px;margin-top:6px">${list.map(p => `<label class="chip" style="cursor:pointer"><input type="checkbox" data-gm="${esc(g.id)}:${esc(p.id)}" ${g.m.includes(p.id) ? "checked" : ""}>${esc(p.first)}</label>`).join("")}</div></div>`).join("")}<button class="btn sm" id="gadd">＋ Add group</button>` : `<span class="muted">Choose a class first.</span>`}</div></div>`;
  const cur = clone(S);
  const store = () => setDoc("cfg/setup", { skills: cur.skills, beh: cur.beh, comments: cur.comments, tajweed: cur.tajweed, principles: cur.principles, bridge: cur.bridge, recit: cur.recit, qaidah: cur.qaidah });
  { const qn = $("#qcnew"); if (qn) qn.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("#qcadd").click(); } }; }
  const v = $("#view");
  v.onchange = e => {
    const t = e.target, k = t.dataset;
    if (k.nm) { const [a, i] = k.nm.split(":"); cur[a][i].n = t.value.slice(0, 40); store(); }
    if (k.pt) { const [a, i] = k.pt.split(":"); cur[a][i].p = Math.max(1, Math.min(100, Math.round(+t.value || 1))); t.value = cur[a][i].p; store(); }
    const lines = el => el.value.split("\n").map(x => x.trim()).filter(Boolean);
    if (k.qc != null) { cur.comments[+k.qc] = t.value.trim().slice(0, 200); cur.comments = cur.comments.filter(Boolean); store(); }
    if (t.id === "taj") { cur.tajweed = lines(t); store(); } if (t.id === "pri") { cur.principles = lines(t); store(); }
    if (t.id === "brl") { cur.bridge = lines(t); store(); } if (t.id === "rcl") { cur.recit = lines(t); store(); }
    if (k.gn) { const gs = clone(c.groups || []); gs.find(g => g.id === k.gn).name = t.value.slice(0, 30); updDoc("classes/" + c.id, { groups: gs }); }
    if (k.gm) { const [gid, pid] = k.gm.split(":"); const gs = clone(c.groups || []); const g = gs.find(g => g.id === gid); g.m = t.checked ? [...new Set([...g.m, pid])] : g.m.filter(x => x !== pid); updDoc("classes/" + c.id, { groups: gs }); }
  };
  v.onclick = async e => {
    const t = e.target.closest("button"); if (!t) return; const k = t.dataset;
    if (t.id === "qcadd") { const x = ($("#qcnew").value || "").trim().slice(0, 200); if (!x) { $("#qcnew").focus(); return toast("Type the comment first."); } cur.comments = [...(cur.comments || []), x]; await store(); toast("Comment added."); }
    if (k.qcd != null) { cur.comments = cur.comments.filter((_, i) => i !== +k.qcd); await store(); }
    if (k.add) { cur[k.add].push({ id: uid(), e: k.add === "skills" ? "⭐" : "⚠", n: k.add === "skills" ? "New skill" : "New behaviour", p: 1 }); await store(); }
    if (k.del) { const [a, i] = k.del.split(":"); if (await sure(`Delete "${esc(cur[a][i].n)}"?`, "Delete")) { cur[a].splice(i, 1); await store(); } }
    if (k.emo) { const [a, i] = k.emo.split(":"); const r = await dialog(`<h2>Pick an emoji</h2><div class="pick">${N.EMOJI.map(x => `<button data-v="${x}" class="${x === cur[a][i].e ? "on" : ""}">${x}</button>`).join("")}</div><div class="row" style="margin-top:10px"><button class="btn" data-v="">Cancel</button></div>`); if (r.v) { cur[a][i].e = r.v; await store(); } }
    if (t.id === "gadd") { const gs = clone(c.groups || []); gs.push({ id: uid(), name: "Group " + (gs.length + 1), m: [] }); updDoc("classes/" + c.id, { groups: gs }); }
    if (k.gd && await sure("Delete this group? Pupils stay in the class.", "Delete")) updDoc("classes/" + c.id, { groups: (c.groups || []).filter(g => g.id !== k.gd) });
    if (t.id === "qsave") {
      const circ = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";
      const ls = $("#qpages").value.split("\n").map(x => x.trim()).filter(Boolean);
      cur.qaidah = ls.map((l, i) => {
        let b = 0, title = l; const bar = l.match(/\|\s*(\d+)\s*$/);
        if (bar) { b = +bar[1]; title = l.replace(/\|\s*\d+\s*$/, ""); }
        const cs = [...l].filter(ch => circ.includes(ch)).map(ch => circ.indexOf(ch) + 1); if (cs.length) { b = Math.max(b, ...cs); title = [...title].filter(ch => !circ.includes(ch)).join(""); }
        title = title.replace(/^\s*(page\s*)?\d+\s*[.:)\-–]\s*/i, "").trim() || "Page " + (i + 1);
        return { n: i + 1, t: title.slice(0, 120), b };
      });
      await store(); toast(`Saved ${cur.qaidah.length} Qaaidah pages.`);
    }
  };
}

// ---------- ADMIN ----------
// ---------- Help: the ? button labels everything on the current page ----------
const HELP = (() => {
  const B = [
    ["#nback", "Back", "Go back to the screen you were on before."],
    ["#nfwd", "Forward", "Go forward again after pressing Back."],
    ["#nundo", "Undo", "Takes back the last thing you did (points, tests, comments). Press again to undo the one before. Ctrl+Z also works."],
    ["#nav [data-k=home]", "Home", "Your classes, who needs you, and this week's top pupils."],
    ["#nav [data-k=class]", "Class page", "The pupils' fruit tiles for giving points."],
    ["#nav [data-k=tracker]", "Tracker", "One pupil's tests, memorisation target, comments and points log."],
    ["#nav [data-k=overview]", "Overview", "Charts and a sortable table for the whole class, CSV download and student reports."],
    ["#nav [data-k=setup]", "Setup", "Edit skills, behaviours, quick comments and this class's groups."],
    ["#nav [data-k=admin]", "Admin", "Classes, teachers, parents, whole-school celebrations and certificates. Only admin teachers see it."],
    ["#who", "Your account", "Change your password or sign out."],
    ["#nhelp", "Help", "Shows these labels. Tap it on any page."]
  ];
  const P = {
    home: { t: "Home", i: "Your classes at a glance, who to chase, and one-tap ways to the jobs you do most.", s: [
      ["#hmpick", "Choose my classes", "Pick the classes you teach. Home then shows only those, on this device."],
      ["[data-hc][data-go=class]", "Give points", "Opens that class's fruits."],
      ["[data-hc][data-go=tracker]", "Add a test", "Opens that class's tracker."],
      ["#hmneed", "Needs your attention", "Pupils not read with for two weeks or more, behind their half-term target, or with two low tests in a row. Tap one to open them."],
      ["#hmtop", "Top pupils this week", "The most points earned since Monday, from the classes shown."],
      ["#hmlinks", "Shortcuts", "Straight to duaas, reading points, the league, reports, the hall display and the Qur'an app."]
    ] },
    class: { t: "Class page", i: "Give points to pupils for good work and behaviour. Each pupil is a fruit. Tap a card to give that pupil points.", s: [
      ["#csel", "Choose a class", "Switch between your classes."],
      ["[data-a=all]", "Whole class points", "Give the same skill or behaviour to every pupil present."],
      ["[data-a=sel]", "Select several", "Tick pupils one by one, then give them all the same points. After picking pupils by their tile corners, the green number shows how many are picked — tap it to choose the behaviour."],
      ["[data-a=wc]", "Whole-class mode", "Everyone starts ticked; untick the few who shouldn't get the points."],
      ["[data-a=give]", "Give to ticked pupils", "Opens the skills and behaviours for the pupils you ticked."],
      ["[data-a=grp]", "Reward this group", "Give points to everyone in the group tab you have open."],
      ["[data-a=end]", "End of lesson", "The podium celebration for this lesson's top three, with crowns and fireworks."],
      ["[data-a=hall]", "Hall display", "Today's top three in the whole school, live, for the hall screen."],
      ["[data-a=fs]", "Full screen", "Hides the top bar and fits every pupil on the screen."],
      ["[data-a=snd]", "Sounds", "Turn the sound effects on or off."],
      ["#gtabs", "Groups", "Show the whole class or just one group. Make groups in Setup."],
      ["corner", "Pick a pupil", "Tap the top-left corner of a tile to pick that pupil. Pick several, then tap the green Select button."],
      [".tile .fr", "Pupil's fruit", "Tap the fruit to give this pupil points or open their tracker and profile."],
      [".tile .ab", "Absent", "Mark the pupil absent for today so they aren't included in whole-class points."],
      [".tile .pt", "Points", "The pupil's total points."],
      [".tile .chips", "Reading", "Shows whether the pupil has read this week and how many weeks they have missed."],
      ["#sheet .sk:not(.bad)", "Skills", "Tap a skill to add positive points."],
      ["#sheet .sk.bad", "Behaviours to improve", "Tap a behaviour to take points away."],
      ["#sheet .shb[data-go=tracker]", "Tracker button", "Open this pupil's tracker."],
      ["#sheet .shb[data-go=profile]", "Profile button", "Open this pupil's profile."]
    ] },
    tracker: { t: "Tracker", i: "Record tests and follow one pupil's progress. Choose the pupil at the top.", s: [
      ["#csel", "Choose a class", "Switch to another class."],
      [".trk > div:first-child", "Choose a pupil", "Tap a pupil to show their tracker."],
      ["#tp .card", "Pupil summary", "The pupil's points and how much of the Qur'an they have memorised."],
      ["#clsprint", "Print or PDF", "Make a report for the class."],
      ["#rwk", "Read this week", "Tick when the pupil has read this week."],
      [".rtrk", "Also record", "Turn on Qaaidah, Bridge to Qur'an or Recitation tests for this pupil; only the ones switched on appear in the test menu."],
      ["h3:Add a test result", "Add a test result", "Choose the test type; the last surah and verse (or page) are filled in for you. Give a grade and press Save."],
      ["#tsave", "Save", "Saves the test result and gives the test points."],
      ["h3:Memorisation target", "Memorisation target", "How many lines a week (or day) the pupil should learn, their goal, and their revision plan PDF."],
      ["h3:Surahs already known", "Surahs already known", "Tick surahs the pupil knew before starting."],
      ["#duBox", "Duaas", "Tap a duaa once for learning and again for learnt. Choose another year's book from the list."],
      ["h3:Teacher comments", "Comments", "Write notes about the pupil, and record what parents said."],
      ["h3:Compared with the class average", "Compared with the class", "A chart of this pupil's points against the class average."],
      ["h3:Points log", "Points log", "Every point given, by whom and when."]
    ] },
    overview: { t: "Overview", i: "How the whole class is doing.", s: [
      [".ovk", "Key numbers", "Quick totals for the class."],
      ["h3:Who read each week", "Who read each week", "Bars showing how many pupils read each week."],
      ["h3:Scores across the class", "Scores across the class", "How the test grades are spread."],
      ["h3:Reading, last 12 weeks", "Reading, last 12 weeks", "One square per pupil per week: green means they read."],
      ["h3:Every student", "Every student", "Tap any column title to sort most to least; tap again for least to most."],
      ["#ovshow", "Show", "Filter which pupils appear in the table."],
      ["#csv", "Download CSV", "Save the table to open in Excel."],
      ["#srep", "Student reports", "Make PDF reports for each pupil, including their 1st, 2nd and 3rd places."],
      ["#upl", "Upload progress", "Bring in progress from a spreadsheet."]
    ] },
    setup: { t: "Setup", i: "Change the lists every teacher uses. Changes reach all teachers straight away.", s: [
      ["h3:Skills (positive points)", "Skills and behaviours", "Edit the emoji, name and points of each skill and behaviour."],
      ["h3:Quick comments", "Quick comments", "Ready-made comments for the tracker. Type one and press Add."],
      ["h3:Groups for", "Groups", "Make groups for the class you have open, and choose who is in each."]
    ] },
    admin: { t: "Admin", i: "School-wide settings. Only admin teachers see this page.", s: [
      ["h3:Whole-school celebrations", "Celebrations", "The end-of-week finale with the top three in the whole school, the hall display and certificates."],
      ["#instcard", "Install the app", "Install Fruitful Deeds on this device."],
      ["h3:Classes", "Classes", "Add classes, upload pupils, and add or list pupils."],
      ["h3:Teachers and teaching assistants", "Teachers", "Add teachers and make some of them admins."],
      ["h3:Parents", "Parents", "Make parent logins so parents can see their child's progress."],
      ["h3:Points for tests", "Points for tests", "How many points each test grade gives."],
      ["h3:Half-term targets", "Half-term targets", "Targets for each year group."],
      ["h3:Holiday weeks", "Holiday weeks", "Weeks that don't count as 'not read'."],
      ["h3:Master export and restore", "Export and restore", "Back up everything to a file, or restore from one."],
      ["h3:Other computers", "Other computers", "The connection code for setting up the app on another computer."]
    ] }
  };
  const find = sel => {
    if (sel === "corner") { const t = [...document.querySelectorAll(".tiles:not(.mini) .tile .in")].find(e => e.getBoundingClientRect().width > 2); if (!t) return null;
      return { getBoundingClientRect: () => { const r = t.getBoundingClientRect(), w = r.width * .24; return { left: r.left, top: r.top, width: w, height: w, right: r.left + w, bottom: r.top + w }; }, scrollIntoView: o => t.scrollIntoView(o) }; }
    if (sel.startsWith("h3:")) { const t = sel.slice(3); const h = [...document.querySelectorAll("#view h3")].find(h => h.textContent.includes(t)); return h ? (h.closest(".card") || h) : null; }
    return [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }) || null;
  };
  let ov = null;
  function close() { if (!ov) return; ov.remove(); ov = null; removeEventListener("scroll", place, true); removeEventListener("resize", place); }
  function place() {
    if (!ov) return;
    ov.querySelectorAll(".hlring").forEach(r => { const e = r._el, b = e.getBoundingClientRect(), on = b.bottom > 0 && b.top < innerHeight && b.width;
      r.style.cssText = `left:${b.left - 4}px;top:${b.top - 4}px;width:${b.width + 8}px;height:${b.height + 8}px;display:${on ? "block" : "none"}`; });
  }
  function open() {
    if (ov) return close();
    const k = A.parent ? null : (A.page || "class"), pg = P[k] || { t: "This page", i: "", s: [] };
    const items = [...pg.s, ...B].map(([sel, t, d]) => ({ el: find(sel), t, d }));
    let n = 0; items.forEach(x => { if (x.el) x.n = ++n; });
    ov = document.createElement("div"); ov.id = "helpov";
    ov.innerHTML = `<div class="hlback"></div>${items.filter(x => x.el).map(x => `<div class="hlring" data-n="${x.n}"><b>${x.n}</b></div>`).join("")}
      <div class="hlpanel" role="dialog" aria-label="Help"><div class="hlhd"><h3>${esc(pg.t)}</h3><button class="hlx" aria-label="Close help">✕</button></div>
      ${pg.i ? `<p class="hlintro">${esc(pg.i)}</p>` : ""}
      <ol class="hllist">${items.map(x => `<li class="${x.el ? "" : "off"}" ${x.el ? `data-n="${x.n}"` : ""}><span class="hln">${x.el ? x.n : "•"}</span><div><b>${esc(x.t)}</b>${x.el ? "" : ` <small>(not on screen now)</small>`}<br>${esc(x.d)}</div></li>`).join("")}</ol>
      <p class="hlfoot">Tap a number on the screen to read about it. Tap outside or press Esc to close.</p></div>`;
    document.body.appendChild(ov);
    const rings = [...ov.querySelectorAll(".hlring")];
    rings.forEach((r, i) => r._el = items.filter(x => x.el)[i].el);
    const hi = nn => { ov.querySelectorAll(".hot").forEach(e => e.classList.remove("hot")); if (!nn) return; ov.querySelectorAll(`[data-n="${nn}"]`).forEach(e => e.classList.add("hot")); };
    ov.querySelector(".hlback").onclick = close; ov.querySelector(".hlx").onclick = close;
    rings.forEach(r => r.onclick = () => { hi(r.dataset.n); const li = ov.querySelector(`li[data-n="${r.dataset.n}"]`); li && li.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
    ov.querySelectorAll("li[data-n]").forEach(li => { li.onmouseenter = () => hi(li.dataset.n); li.onclick = () => { hi(li.dataset.n); const r = rings.find(r => r.dataset.n === li.dataset.n); r && r._el.scrollIntoView({ block: "center", behavior: "smooth" }); }; });
    place(); addEventListener("scroll", place, true); addEventListener("resize", place);
    try { localStorage.setItem("schl.helpSeen", "1"); } catch (e) { } document.querySelector(".hlfirst")?.remove();
  }
  addEventListener("keydown", e => { if (e.key === "Escape" && ov) close(); });
  const btn = document.createElement("button"); btn.id = "nhelp"; btn.setAttribute("aria-label", "Help"); btn.dataset.tip = "Help: what everything on this page does"; btn.textContent = "?";
  btn.onclick = open; $("#banner").appendChild(btn);
  // First time: an arrow points at the ? button.
  let seen = false; try { seen = localStorage.getItem("schl.helpSeen") === "1"; } catch (e) { }
  if (!seen) setTimeout(() => { if (document.querySelector(".hlfirst") || !btn.offsetWidth) return;
    const f = document.createElement("div"); f.className = "hlfirst"; f.innerHTML = `<div class="hlarrow"></div><div class="hlbub"><b>New!</b> Tap <b>?</b> on any page to see what every button does.<button>Got it</button></div>`;
    document.body.appendChild(f); const pos = () => { if (!f.isConnected) return clearInterval(iv); const b = btn.getBoundingClientRect(); f.style.display = b.width ? "" : "none"; f.style.top = (b.bottom + 6) + "px"; f.style.right = Math.max(8, innerWidth - b.right - 4) + "px"; f.querySelector(".hlarrow").style.marginRight = Math.max(4, b.width / 2 - 12 + (innerWidth - b.right - 4 < 8 ? (innerWidth - b.right - 4) - 8 : 0)) + "px"; }; const iv = setInterval(pos, 400); pos();
    f.querySelector("button").onclick = () => { f.remove(); try { localStorage.setItem("schl.helpSeen", "1"); } catch (e) { } };
  }, 2500);
  return { open, close };
})();
A.help = HELP;

// ---------- Admin: install the app on this device (website version only) ----------
function instCard() {
  const I = window.SchlInstall; if (!I) return "";
  const st = I.state();
  const msg = st === "done" ? "✅ The app is already installed on this device. Open it from the home screen or Start menu."
    : st === "ready" ? "Puts Fruitful Deeds on this device like a normal app: its own icon, full screen, and it opens instantly."
    : st === "ios" ? "On an iPad or iPhone: tap the <b>Share</b> button (square with an arrow), then <b>Add to Home Screen</b>."
    : "This browser hasn't offered to install yet. Open this page in <b>Chrome</b> or <b>Edge</b>, use it for a moment, then come back here. You can also use the browser menu (⋮) → <b>Install app</b> / <b>Add to Home screen</b>.";
  return `<div class="card" id="instcard"><h3>📲 Install the app on this device</h3><p class="muted">${msg}</p>${st === "ready" || st === "ios" ? `<button class="btn p" id="instgo">📲 Install the app on this device</button>` : ""}</div>`;
}
function wireInst() {
  const b = $("#instgo"); if (b) b.onclick = async () => { await window.SchlInstall.run(); };
  window.SchlInstall && (window.SchlInstall.onchange = () => { const c = $("#instcard"); if (c) { c.outerHTML = instCard(); wireInst(); } });
}
function renderAdmin() {
  if (!A.owner) { $("#view").innerHTML = `<div class="card empty">Only admin teachers can open Admin.</div>`; return; }
  const C = Object.values(A.classes).sort((a, b) => (a.name || "").localeCompare(b.name || "")), S = A.set, b = A.brand || {};
  const sw = (k, t) => `<label class="sw" style="display:flex;margin:4px 0"><input type="checkbox" data-set="${k}" ${S[k] !== false ? "checked" : ""}>${t}</label>`;
  $("#view").innerHTML = `<div class="bar"><h2 class="grow" style="margin:0">Admin</h2><span class="muted">Only admin teachers can see this page.</span></div>
  <div class="grid2">${celebCard()}${instCard()}${A.isOwner && window.TILAAWAH_READING ? `<div class="card" id="tlAdm"></div>` : ""}
  <div class="card"><h3>Classes</h3><div class="row"><input type="text" id="ncls" placeholder="e.g. Year 3 Maryam" class="grow"><button class="btn p" id="addcls">＋ Add class</button></div>
   <p class="muted">The year group is read from the class name (Reception, Year 1 … Year 6). Every pupil in a new class starts on 30 points.</p>
   ${C.map(c => `<div style="border:2px solid var(--line);border-radius:14px;padding:10px;margin:8px 0"><div class="row"><b class="grow">${esc(c.name)}</b><span class="chip">${YEARN[yearOf(c.name)]}</span></div>
     <div class="row stpr"><img src="${esc(stampPath(c))}" alt="This class's stamp"><label class="f">Stamp<select data-stp="${esc(c.id)}">${(() => { const up = /^data:/.test(c.stamp || ""), now = up ? "up" : SCHOOL.stamps[c.stamp] ? c.stamp : SCHOOL.stampByName(c.name) || Object.keys(SCHOOL.stamps)[0]; return Object.entries(SCHOOL.stamps).map(([k, s]) => `<option value="${k}" ${k === now ? "selected" : ""}>${esc(s.n)}</option>`).join("") + (up ? `<option value="up" selected>Your uploaded stamp</option>` : "") + `<option value="new">Upload another stamp…</option>`; })()}</select></label></div>
    <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-c="up:${esc(c.id)}">⬆ Upload pupils</button><button class="btn sm" data-c="add:${esc(c.id)}">＋ Pupil</button><button class="btn sm" data-c="list:${esc(c.id)}">👀 Pupils</button><button class="btn sm" data-c="pdf:${esc(c.id)}">⬇ PDF list</button><button class="btn sm" data-c="ren:${esc(c.id)}">✏ Rename</button><button class="btn sm o" data-c="reset:${esc(c.id)}">↺ Reset to 30</button><button class="btn sm r" data-c="del:${esc(c.id)}">🗑 Delete</button></div></div>`).join("") || `<p class="muted">No classes yet.</p>`}</div>
  <div class="card"><h3>Teachers and teaching assistants</h3><p class="muted">Press <b>👑 Make admin</b> to give a teacher this Admin tab too. Adding someone makes their login. Give them the password shown; they can change it from the 👤 button.</p>
   <div class="row"><input type="text" id="tn" placeholder="Name" class="grow"><input type="email" id="te" placeholder="Email" class="grow"><button class="btn p" id="tadd">＋ Add</button></div>
   <table style="margin-top:8px"><tbody>${A.teachers.filter(t => t.role === "teacher" || t.role === "admin").sort((a, b) => (a.role === "admin" ? 0 : 1) - (b.role === "admin" ? 0 : 1) || (a.name || "").localeCompare(b.name || "")).map(t => `<tr><td><b>${esc(t.name)}</b> ${t.role === "admin" ? `<span class="chip" style="background:#fff3c4;color:#7a5200">👑 Admin</span>` : ""}<br><span class="muted">${esc(t.email)}</span></td><td style="text-align:right;white-space:nowrap">${t.uid === A.me.id ? `<span class="muted">You</span>` : `<button class="btn sm" data-ta="${esc(t.uid)}">${t.role === "admin" ? "Make ordinary teacher" : "👑 Make admin"}</button> <button class="btn sm r" data-td="${esc(t.uid)}">Remove</button>`}</td></tr>`).join("") || `<tr><td class="muted">No teachers added yet.</td></tr>`}</tbody></table>
   <h3 style="margin-top:14px">Branding</h3><div class="row"><button class="btn sm" id="blogo">⬆ School logo</button><button class="btn sm" id="bbas">⬆ Basmalah calligraphy</button></div><p class="muted">The logo and calligraphy are turned white for the banner with the white box removed. ${b.logo ? "Logo uploaded ✓" : ""} ${b.bas ? "Basmalah uploaded ✓" : ""}</p></div>
  <div class="card"><h3>Parents</h3><p class="muted">Each parent gets a login that shows only their own child. Parents use the web version of the tracker in any browser (see the setup guide for putting it online).</p>
   <label class="f">Web address of the parents' web version<input type="text" id="appurl" value="${esc(b.appUrl || "")}" placeholder="https://your-school-tracker.netlify.app"></label>
   <div class="row" style="margin-top:8px"><button class="btn p" id="mkcred">🔑 Create missing parent passwords</button><button class="btn o" id="mail">✉ Email every parent</button><button class="btn" id="pvall">↻ Update parent views</button></div></div>
  <div class="card"><h3>Other computers</h3><p class="muted">To connect another computer (for example the Linux laptop), install the app there and paste this connection code when it asks.</p><textarea id="ccode" rows="3" readonly>${esc(A.configCode())}</textarea><button class="btn sm" id="ccopy">Copy code</button></div>
  <div class="card"><h3>Points for tests</h3>${sw("ptsMemo", "Memorisation test adds its grade as points")}${sw("ptsRecit", "Recitation test adds its grade as points")}${sw("ptsQaidah", "Qaaidah test adds its grade as points")}${sw("ptsBridge", "Bridge to Qur'an test adds its grade as points")}${sw("ptsVerse", "1 point for every new verse memorised")}
   <h3 style="margin-top:14px">Scores out of 3 → out of 5 (Years 3–6)</h3><p class="muted">For uploaded results in Years 3–6 that were marked out of 3. You can undo it.</p><div class="row"><button class="btn sm" id="c35">Convert 3 → 5</button><button class="btn sm" id="c53">Undo (back to 3)</button></div></div>
  <div class="card"><h3>Holiday weeks</h3><p class="muted">Holiday weeks don't count as unread weeks.</p>
   <div id="hlist" style="margin-top:8px">${(S.holidays || []).map((h, i) => `<div class="row" style="gap:6px;margin:3px 0"><input type="text" data-hl="${i}" value="${esc(h.l)}" class="grow"><input type="date" data-hs="${i}" value="${esc(h.s)}"><input type="date" data-he="${i}" value="${esc(h.e)}"><button class="btn sm r" data-hd="${i}" aria-label="Delete">✕</button></div>`).join("")}</div><button class="btn sm" id="hadd">＋ Add holiday</button></div>
  <div class="card"><h3>Half-term targets</h3><p class="muted">Pupils behind their year's target are flagged in the Overview. Now: half-term ${htNow()}.</p>
   <div class="scroll"><table style="margin-top:8px"><thead><tr><th>Year</th><th>Half-term</th><th>Memorise up to</th><th>Qaaidah page</th><th></th></tr></thead><tbody>${(S.targets || []).map((t, i) => `<tr><td><select data-ty="${i}">${YEARN.map((y, j) => `<option value="${j}" ${+t.yr === j ? "selected" : ""}>${y}</option>`).join("")}</select></td><td><select data-th="${i}">${numOpts(6, t.ht)}</select></td><td><select data-tm="${i}"><option value="">—</option>${surahOpts(t.memo)}</select></td><td><input type="number" data-tq="${i}" value="${esc(t.qp || "")}" min="1" max="51" style="width:80px"></td><td><button class="btn sm r" data-tdel="${i}" aria-label="Delete">✕</button></td></tr>`).join("")}</tbody></table></div><button class="btn sm" id="tgadd">＋ Add target</button></div>
  <div class="card"><h3>Master export and restore</h3><p class="muted">Saves every class, pupil, result, point, comment, teacher, group and setting into one file.</p><label class="sw"><input type="checkbox" id="xcred">Include parent logins</label>
   <div class="row" style="margin-top:8px"><button class="btn p" id="xall">⬇ Master export</button><button class="btn" id="rall">⬆ Restore from file</button></div></div></div>`;
  wireAdmin(C); wireCeleb(); wireInst(); { const c = $("#tlAdm"); if (c && window.TILAAWAH_READING?.adminCard) window.TILAAWAH_READING.adminCard(c); }
}
async function newPupil(cid, first, last, email, yr) {
  const used = new Set(Object.values(A.P).filter(p => p.cid === cid).map(p => p.fruit));
  if (cid !== A.cid) (await A.db.collection("pupils").where("cid", "==", cid).get()).docs.forEach(d => used.add(d.data().fruit));
  const free = R.FRUITS.map(f => f.k).filter(k => !used.has(k)); const fruit = free.length ? free[Math.random() * free.length | 0] : R.FRUITS[used.size % R.FRUITS.length].k;
  const id = uid(); const d = { cid, first: String(first).trim().slice(0, 40), last: String(last || "").trim().slice(0, 40), email: String(email || "").trim().slice(0, 120), yr, fruit, base: 30, resetAt: 0, created: Date.now(), log: [], tests: [], known: [], cm: [], pcm: [], lv: { q: { on: yr <= 2, pg: 1, bx: 0 }, b: { on: false }, r: { on: yr >= 3 } }, pace: 5 };
  await setDoc("pupils/" + id, d); used.add(fruit); return id;
}
async function classPupils(cid) { if (cid === A.cid) return pupils(); return (await A.db.collection("pupils").where("cid", "==", cid).get()).docs.map(d => ({ id: d.id, ...d.data() })); }
A.classPupils = classPupils;
function wireAdmin(C) {
  const v = $("#view"), S = A.set;
  const setS = patch => setDoc("adm/settings", { ...A.set, ...patch });
  $("#addcls").onclick = async () => { const n = $("#ncls").value.trim(); if (!n) return toast("Type a class name."); const id = uid(); await setDoc("classes/" + id, { name: n.slice(0, 40), created: Date.now(), lessonStart: Date.now(), groups: [] }); toast("Class added."); };
  $$("[data-stp]").forEach(x => x.onchange = async () => { const cid = x.dataset.stp; if (x.value === "up") return; if (x.value !== "new") return setStamp(cid, x.value);
    const f = await pickFile("image/png,image/jpeg,image/webp"); if (!f) return render(); try { await setStamp(cid, await stampPic(f)); } catch (e) { toast("Could not use that picture. Use a clear picture of the stamp on plain white paper.", 5000); render(); } });
  v.onclick = async e => {
    const t = e.target.closest("button"); if (!t) return; const k = t.dataset;
    if (k.c) {
      const [a, cid] = k.c.split(":"), c = A.classes[cid], yr = yearOf(c.name);
      if (a === "up") {
        const f = await pickFile(".xlsx,.xls,.csv"); if (!f) return; let rows; try { rows = await readSheet(f); } catch (x) { return toast("Could not read that file."); }
        const hi = Math.max(0, rows.findIndex(r => r.some(x => /first|forename|name/i.test(x)))), H = rows[hi];
        const fi = H.findIndex(h => /first|forename/i.test(h)), si = H.findIndex(h => /sur|last|family/i.test(h)), ei = H.findIndex(h => /mail/i.test(h)), ni = H.findIndex(h => /name/i.test(h));
        const existing = await classPupils(cid); let n = 0, dup = 0;
        for (const r of rows.slice(hi + 1)) {
          let first = fi >= 0 ? r[fi] : "", last = si >= 0 ? r[si] : ""; if (fi < 0 && ni >= 0) { const parts = String(r[ni]).trim().split(/\s+/); first = parts.shift(); last = parts.join(" "); }
          if (!String(first).trim()) continue;
          if (existing.some(p => norm(p.first) === norm(first) && norm(p.last) === norm(last))) { dup++; continue; }
          await newPupil(cid, first, last, ei >= 0 ? r[ei] : "", yr); n++;
        }
        toast(`${n} pupils added to ${c.name}${dup ? `, ${dup} already there` : ""}.`, 4000);
      }
      if (a === "add") { const r = await dialog(`<h2>Add a pupil to ${esc(c.name)}</h2><label class="f">First name<input type="text" name="f"></label><label class="f">Surname<input type="text" name="l"></label><label class="f">Parent email (optional)<input type="email" name="e"></label><div class="row" style="margin-top:10px"><button class="btn p" data-v="ok">Add</button><button class="btn" data-v="x">Cancel</button></div>`); if (r.v === "ok" && r.form.f.trim()) { await newPupil(cid, r.form.f, r.form.l, r.form.e, yr); toast("Pupil added."); } }
      if (a === "list") pupilAdmin(cid);
      if (a === "pdf") window.PDF?.classList(c, await classPupils(cid));
      if (a === "ren") { const r = await dialog(`<h2>Rename class</h2><label class="f">Class name<input type="text" name="n" value="${esc(c.name)}"></label><div class="row" style="margin-top:10px"><button class="btn p" data-v="ok">Save</button><button class="btn" data-v="x">Cancel</button></div>`); if (r.v === "ok" && r.form.n.trim()) updDoc("classes/" + cid, { name: r.form.n.trim().slice(0, 40) }); }
      if (a === "reset" && await sure(`Reset every pupil in <b>${esc(c.name)}</b> to 30 points? Their history stays in the log.`, "Reset to 30")) { const ps = await classPupils(cid); const now = Date.now(); ps.forEach(p => mutate(p.id, d => { d.base = 30; d.resetAt = now; })); toast("Scores reset to 30."); }
      if (a === "del" && await sure(`Delete <b>${esc(c.name)}</b> and all its pupils, results and points? This can't be undone (a master export first is wise).`, "Delete class")) { const ps = await classPupils(cid); for (const p of ps) { await A.db.doc("pupils/" + p.id).delete().catch(() => { }); await A.db.doc("cred/" + p.id).delete().catch(() => { }); await A.db.doc("pv/" + p.id).delete().catch(() => { }); } await A.db.doc("classes/" + cid).delete().catch(dbErr); toast("Class deleted."); }
    }
    if (t.id === "tadd") {
      const n = $("#tn").value.trim(), em = $("#te").value.trim().toLowerCase(); if (!n || !em) return toast("Type the name and email.");
      const pass = genPass(); let uid;
      try { uid = await A.fb.createOther(em, pass); } catch (x) { return toast(x.code === "auth/email-already-in-use" ? "That email already has a login." : "Couldn't make the login (" + (x.code || "error") + ")."); }
      await setDoc("roles/" + uid, { role: "teacher", name: n.slice(0, 60), email: em });
      dialog(`<h2>Login made for ${esc(n)}</h2><p>Email: <b>${esc(em)}</b><br>Password: <b style="font-size:22px">${esc(pass)}</b></p><p class="muted">Write this down now: it isn't shown again. They can change it after logging in, or use Forgot password.</p><button class="btn p" data-v="ok">Done</button>`);
    }
    if (k.ta) { const tt = A.teachers.find(x => x.uid === k.ta); if (tt) { const up = tt.role !== "admin";
      if (await sure(up ? `Make ${esc(tt.name)} an admin teacher? They will see the Admin tab and can change classes, teachers, parent logins and settings.` : `Make ${esc(tt.name)} an ordinary teacher? They will no longer see the Admin tab.`, up ? "Make admin" : "Yes")) { await updDoc("roles/" + k.ta, { role: up ? "admin" : "teacher" }); toast(up ? `${tt.name} is now an admin. They'll see the Admin tab next time they open the tracker.` : `${tt.name} is now an ordinary teacher.`); } } }
    if (k.td) { const tt = A.teachers.find(x => x.uid === k.td); if (tt && await sure(`Remove ${esc(tt.name)}? They will no longer be able to log in to the tracker.`, "Remove")) updDoc("roles/" + k.td, { role: "removed" }); }
    if (t.id === "ccopy") { try { if (window.schlDesktop) await window.schlDesktop.writeClipboard(A.configCode()); else await navigator.clipboard.writeText(A.configCode()); toast("Copied."); } catch (x) { $("#ccode").select(); toast("Press Ctrl+C to copy."); } }
    if (t.id === "blogo" || t.id === "bbas") uploadBrand(t.id === "blogo" ? "logo" : "bas");
    if (t.id === "mkcred") makeCreds();
    if (t.id === "mail") emailParents();
    if (t.id === "pvall") { let n = 0; for (const c of C) { const ps = await classPupils(c.id); for (const p of ps) if (p.pUid) { await writePV(p.id, ps); n++; } } toast(`Updated ${n} parent views.`); }
    if (t.id === "c35" || t.id === "c53") convert35(t.id === "c35");
    if (t.id === "hadd") setS({ holidays: [...(S.holidays || []), { l: "Holiday", s: today(), e: today() }] });
    if (k.hd) setS({ holidays: (S.holidays || []).filter((_, i) => i != k.hd) });
    
    if (t.id === "tgadd") setS({ targets: [...(S.targets || []), { yr: 0, ht: htNow(), memo: "", qp: "" }] });
    if (k.tdel) setS({ targets: (S.targets || []).filter((_, i) => i != k.tdel) });
    
    if (t.id === "xall") pickExportClasses($("#xcred").checked);
    if (t.id === "rall") restore();
  };
  v.onchange = e => {
    const t = e.target, k = t.dataset;
    if (k.set) setS({ [k.set]: t.checked });
    if (t.id === "appurl") { const u = t.value.trim(); if (u && !/^https:\/\//.test(u)) return toast("The link must start with https://"); setDoc("pub/brand", { ...A.brand, appUrl: u }); }
    if (k.hl != null || k.hs != null || k.he != null) { const hs = clone(S.holidays || []); const i = k.hl ?? k.hs ?? k.he; hs[i][k.hl != null ? "l" : k.hs != null ? "s" : "e"] = t.value; setS({ holidays: hs }); }
    if (k.ty != null || k.th != null || k.tm != null || k.tq != null) { const ts = clone(S.targets || []); const i = k.ty ?? k.th ?? k.tm ?? k.tq; const f = k.ty != null ? "yr" : k.th != null ? "ht" : k.tm != null ? "memo" : "qp"; ts[i][f] = f === "memo" ? (t.value ? +t.value : "") : +t.value || ""; setS({ targets: ts }); }
  };
}
async function pupilAdmin(cid) {
  const c = A.classes[cid], ps = (await classPupils(cid)).sort((a, b) => (a.first + a.last).localeCompare(b.first + b.last));
  const r = await dialog(`<h2>${esc(c.name)} pupils</h2><p class="muted">Parent emails are only shown here, never on pupil profiles.</p><table>${ps.map(p => `<tr><td style="width:44px">${R.fruit(p.fruit)}</td><td><b>${esc(nm(p))}</b></td><td><input type="email" value="${esc(p.email || "")}" data-em="${esc(p.id)}" placeholder="Parent email"></td><td><button class="btn sm r" data-v="del:${esc(p.id)}">Delete</button></td></tr>`).join("")}</table><div class="row" style="margin-top:10px"><button class="btn p" data-v="ok">Done</button></div>`,
    d => d.onchange = e => { const i = e.target.closest("[data-em]"); if (i) mutate(i.dataset.em, x => x.email = i.value.trim().slice(0, 120)); });
  if (r.v?.startsWith("del:")) { const p = ps.find(x => x.id === r.v.slice(4)); if (p && await sure(`Delete <b>${esc(nm(p))}</b> and all their results and points?`, "Delete pupil")) { await A.db.doc("pupils/" + p.id).delete().catch(dbErr); await A.db.doc("cred/" + p.id).delete().catch(() => { }); await A.db.doc("pv/" + p.id).delete().catch(() => { }); toast("Pupil deleted."); } pupilAdmin(cid); }
}
async function imgToData(file, maxW, white) {
  const url = URL.createObjectURL(file); const img = new Image(); img.src = url; await img.decode();
  const sc = Math.min(1, maxW / img.width), cv = document.createElement("canvas"); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
  const x = cv.getContext("2d"); x.drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
  if (white) { const d = x.getImageData(0, 0, cv.width, cv.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const dw = 255 - Math.min(a[i], a[i + 1], a[i + 2]), al = a[i + 3] / 255; const ink = Math.max(0, Math.min(1, (dw - 18) / 90)) * al; a[i] = a[i + 1] = a[i + 2] = 255; a[i + 3] = Math.round(ink * 255); } x.putImageData(d, 0, 0); }
  return cv.toDataURL("image/png");
}
async function uploadBrand(kind) {
  const f = await pickFile("image/png,image/jpeg,image/webp,image/gif"); if (!f) return;
  try {
    const orig = await imgToData(f, 360, false), white = await imgToData(f, kind === "logo" ? 260 : 700, true);
    await setDoc("pub/brand", { ...A.brand, [kind]: orig, [kind + "W"]: white, [kind + "At"]: Date.now() });   // (a logo saved without its time is from before the change to As-Suffa: not used)
    toast("Uploaded.");
  } catch (e) { toast("Could not use that picture."); }
}
function genPass() { const ch = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"; const r = crypto.getRandomValues(new Uint32Array(10)); return [...r].map(x => ch[x % ch.length]).join(""); }
async function makeCreds() {
  let n = 0, miss = 0; const fail = [], byEmail = {}, all = [], preset = {};
  toast("Making parent logins…", 4000);
  for (const c of Object.values(A.classes)) { const ps = await classPupils(c.id); for (const p of ps) { all.push({ p, c, ps }); const cs = await A.db.doc("cred/" + p.id).get(); if (cs.exists && cs.data().uid) byEmail[cs.data().email] = cs.data(); else if (cs.exists && cs.data().pass && cs.data().email) preset[cs.data().email] = cs.data().pass; } }
  for (const { p, c, ps } of all) {
    const em = String(p.email || "").trim().toLowerCase(); if (!em) { miss++; continue; }
    let cr = byEmail[em];
    if (!cr) {
      const pass = preset[em] && preset[em].length >= 6 ? preset[em] : genPass();
      try { const uid = await A.fb.createOther(em, pass); cr = byEmail[em] = { email: em, pass, uid }; await setDoc("roles/" + uid, { role: "parent", name: "Parent of " + nm(p), email: em }); n++; }
      catch (x) { fail.push(`${nm(p)}: ${x.code === "auth/email-already-in-use" ? "that email already has a login" : x.code === "auth/invalid-email" ? "the email isn't valid" : x.code || "error"}`); continue; }
    }
    const cs = await A.db.doc("cred/" + p.id).get();
    if (!cs.exists || cs.data().uid !== cr.uid) await setDoc("cred/" + p.id, { email: em, pass: cr.pass, uid: cr.uid, cid: c.id, name: nm(p) });
    if (p.pUid !== cr.uid) { await chain("pupils/" + p.id, () => A.db.doc("pupils/" + p.id).update({ pUid: cr.uid })); p.pUid = cr.uid; }
    await writePV(p.id, ps);
  }
  $("#toast").classList.remove("show");
  dialog(`<h2>Parent logins</h2><p>${n} new parent logins made.${miss ? ` ${miss} pupils have no parent email yet.` : ""}</p>${fail.length ? `<p class="neg">Not made:<br>${fail.map(esc).join("<br>")}</p>` : ""}<p class="muted">Brothers and sisters with the same parent email share one login.</p><button class="btn p" data-v="ok">OK</button>`);
}
async function emailParents() {
  const url = (A.brand.appUrl || "").replace(/\/+$/, ""), rows = [];
  if (!url) return toast("Type the web address of the parents' web version first.");
  for (const c of Object.values(A.classes)) for (const p of await classPupils(c.id)) { if (!p.email) continue; const cs = await A.db.doc("cred/" + p.id).get(); if (cs.exists) rows.push({ p, c, ...cs.data() }); }
  if (!rows.length) return toast("Create parent passwords first.");
  const link = `${url}/#c=${A.configCode()}`;
  const body = r => `Assalaamu alaikum,\n\nYou can now see ${r.p.first}'s Qur'an and behaviour progress at As-Suffa Institute.\n\nLink: ${link}\nEmail: ${r.email}\nPassword: ${r.pass}\n\nOpen the link, then log in with the email and password above. You can change the password after logging in.\n\nJazakAllahu khayran`;
  const mail = r => `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent("As-Suffa Institute Quraan tracker login for " + r.p.first)}&body=${encodeURIComponent(body(r))}`;
  dialog(`<h2>Email every parent</h2><p class="muted">Each button opens an email ready to send from your own email app. If your browser blocks it, copy the message instead, or download the list for a mail merge.</p>
   <div class="row"><button class="btn o" id="csvx">⬇ Download list (CSV)</button><button class="btn" id="cpall">Copy all messages</button></div>
   <table style="margin-top:8px">${rows.map((r, i) => `<tr><td><b>${esc(nm(r.p))}</b><br><span class="muted">${esc(r.c.name)} · ${esc(r.email)}</span></td><td><a class="btn sm p" href="${esc(mail(r))}" target="_blank" rel="noopener">✉ Open email</a></td><td><button class="btn sm" data-cp="${i}">Copy</button></td></tr>`).join("")}</table><div class="row" style="margin-top:10px"><button class="btn" data-v="ok">Close</button></div>`,
    d => {
      d.querySelector("#csvx").onclick = () => save("parent-logins.csv", "Child,Class,Parent email,Password,Link\n" + rows.map(r => [nm(r.p), r.c.name, r.email, r.pass, link].map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n"));
      d.querySelector("#cpall").onclick = async () => { try { await navigator.clipboard.writeText(rows.map(r => `To: ${r.email}\n${body(r)}`).join("\n\n----------\n\n")); toast("Copied."); } catch (e) { toast("Copy was blocked."); } };
      d.querySelectorAll("[data-cp]").forEach(b => b.onclick = async () => { const r = rows[b.dataset.cp]; try { await navigator.clipboard.writeText(`To: ${r.email}\n${body(r)}`); toast("Copied."); } catch (e) { toast("Copy was blocked."); } });
    });
}
async function convert35(up) {
  if (!await sure(up ? "Convert uploaded Years 3–6 scores from out of 3 to out of 5?" : "Put converted scores back to out of 3?", up ? "Convert" : "Undo")) return;
  let n = 0;
  for (const c of Object.values(A.classes)) {
    if (yearOf(c.name) < 3) continue;
    for (const p of await classPupils(c.id)) {
      const has = (p.tests || []).some(t => t.src === "upload" && !t.ab && (up ? t.g3 == null && t.g <= 3 : t.g3 != null)); if (!has) continue;
      await mutate(p.id, d => (d.tests || []).forEach(t => {
        if (t.src !== "upload" || t.ab) return;
        if (up && t.g3 == null && t.g <= 3) { t.g3 = t.g; t.g = Math.min(5, Math.round(t.g * 5 / 3)); n++; } else if (!up && t.g3 != null) { t.g = t.g3; delete t.g3; n++; } else return;
        (d.log || []).forEach(l => { if (l.x === t.i && /grade/.test(l.r)) { l.v = t.g; l.r = l.r.replace(/grade \d+/, "grade " + t.g); } });
      }));
    }
  }
  toast(`${n} scores changed.`);
}
// choose which classes go into the master export (all are ticked to start with)
async function pickExportClasses(withCred) {
  const cl = Object.values(A.classes).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const r = await dialog(`<h2>⬇ Master export</h2><p>Tick the classes to put in the backup. Teachers, setup and settings are always included.</p>
    <div class="row" style="gap:8px;margin-bottom:6px"><button class="btn sm" type="button" data-xa="1">Tick all</button><button class="btn sm" type="button" data-xa="0">Untick all</button></div>
    <div class="xclist">${cl.map(c => `<label class="sw"><input type="checkbox" name="c_${esc(c.id)}" checked> ${esc(c.name || "Class")}</label>`).join("")}</div>
    <div class="row" style="margin-top:14px"><button class="btn p" data-v="go">⬇ Export</button><button class="btn" data-v="x">Cancel</button></div>`, d => {
    d.addEventListener("click", e => { const b = e.target.closest("[data-xa]"); if (b) d.querySelectorAll('.xclist input').forEach(i => i.checked = b.dataset.xa === "1"); });
  });
  if (r.v !== "go") return;
  const ids = cl.filter(c => r.form["c_" + c.id]).map(c => c.id);
  if (!ids.length) return toast("Tick at least one class.");
  masterExport(withCred, ids);
}
async function masterExport(withCred, only) {
  toast("Gathering everything…");
  const out = { app: "lantern-tracker", v: 1, at: new Date().toISOString(), classes: {}, pupils: {}, setup: A.setup, settings: A.set, teachers: A.teachers, brand: A.brand };
  for (const c of Object.values(A.classes)) { if (only && !only.includes(c.id)) continue; out.classes[c.id] = { ...c }; for (const p of await classPupils(c.id)) out.pupils[p.id] = { ...p }; }
  out.roles = {}; (await A.db.collection("roles").get()).docs.forEach(d => out.roles[d.id] = d.data()); out.owner = (await A.db.doc("meta/owner").get()).data() || null;
  if (withCred) { out.cred = {}; for (const id of Object.keys(out.pupils)) { const s = await A.db.doc("cred/" + id).get(); if (s.exists) out.cred[id] = s.data(); } }
  const part = only && only.length < Object.keys(A.classes).length; if (part) out.partial = true;
  save(`as-suffa-tracker-backup-${today()}${part ? `-${only.length}-classes` : ""}.json`, JSON.stringify(out));
}
async function restore() {
  const f = await pickFile(".json,application/json"); if (!f) return; let d;
  try { d = JSON.parse(await f.text()); if (d.format === "qt-backup" && window.convertQT) d = window.convertQT(d, R.FRUITS.map(x => x.k)); if (d.app !== "lantern-tracker") throw 0; } catch (e) { return toast("That isn't a tracker backup file."); }
  const nc = Object.keys(d.classes || {}).length, np = Object.keys(d.pupils || {}).length, nl = sum(Object.values(d.pupils || {}).map(p => (p.log || []).length)), nt = sum(Object.values(d.pupils || {}).map(p => (p.tests || []).length));
  const exC = Object.keys(d.classes || {}).filter(id => A.classes[id]).length;
  const r = await dialog(`<h2>Restore preview</h2><p>Backup from <b>${esc(new Date(d.at).toLocaleString("en-GB"))}</b>${d.from === "qt-backup" ? " (from the earlier tracker, converted)" : ""}:</p><ul><li>${nc} classes (${exC} already here)</li><li>${np} pupils, ${nt} results, ${nl} points awards</li><li>${Object.values(d.roles || {}).filter(r => r.role === "teacher").length} teacher logins${d.cred && Object.keys(d.cred).length ? `, ${Object.keys(d.cred).length} parent logins (same emails and passwords)` : ""}</li><li>Setup and settings</li></ul><p>Nothing is deleted unless you choose to at the end. Choose how to treat records that already exist:</p>
   <h3 style="margin:10px 0 4px">Classes to restore</h3><div class="row" style="gap:8px;margin-bottom:6px"><button class="btn sm" type="button" data-xa="1">Tick all</button><button class="btn sm" type="button" data-xa="0">Untick all</button></div>
   <div class="xclist">${Object.entries(d.classes || {}).sort((x, y) => (x[1].name || "").localeCompare(y[1].name || "")).map(([id, c]) => `<label class="sw"><input type="checkbox" name="c_${esc(id)}" checked> ${esc(c.name || "Class")}${A.classes[id] ? "" : " <small>(new)</small>"}</label>`).join("")}</div>
   <p class="muted">Classes that aren't ticked are not restored. Afterwards you'll be asked whether to delete any classes here (and in the SchoolTilaawah league) that weren't ticked.</p>
   <div class="row"><button class="btn p" data-v="add">Add back missing only</button><button class="btn o" data-v="over">Overwrite matching</button><button class="btn" data-v="x">Cancel</button></div>`, dl => dl.addEventListener("click", e => { const b = e.target.closest("[data-xa]"); if (b) dl.querySelectorAll(".xclist input").forEach(i => i.checked = b.dataset.xa === "1"); }));
  if (r.v !== "add" && r.v !== "over") return;
  const keep = new Set(Object.keys(d.classes || {}).filter(id => r.form["c_" + id]));
  if (!keep.size) return toast("Tick at least one class."); const over = r.v === "over"; let n = 0;
  const put = async (path, data) => { const ex = (await A.db.doc(path).get()).exists; if (!ex || over) { await A.db.doc(path).set(data); n++; } };
  try {
    for (const [id, c] of Object.entries(d.classes || {})) { if (!keep.has(id)) continue; const { id: _, ...rest } = c; await put("classes/" + id, rest); }
    for (const [id, p] of Object.entries(d.pupils || {})) { if (!keep.has(p.cid)) continue; const { id: _, ...rest } = p; await put("pupils/" + id, rest); }
    for (const [id, c] of Object.entries(d.cred || {})) if (keep.has(d.pupils?.[id]?.cid)) await put("cred/" + id, c);
    for (const [id, r] of Object.entries(d.roles || {})) if (r.role !== "owner") await put("roles/" + id, r);
    if (d.setup) await put("cfg/setup", d.setup); if (d.settings) await put("adm/settings", d.settings);
    if (d.brand) await put("pub/brand", d.brand);
    toast(`Restored ${n} records.`, 4000);
    await pruneUnticked(keep, Object.entries(d.classes || {}).filter(([id]) => keep.has(id)).map(([, c]) => c.name || ""));
  } catch (e) { dbErr(e); }
}

// after a restore: offer to delete the classes that weren't ticked — here (after saving a safety backup of them) and in the SchoolTilaawah league
async function pruneUnticked(keep, keepNames) {
  const gone = Object.values(A.classes).filter(c => !keep.has(c.id)).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  if (gone.length) {
    const r = await dialog(`<h2>Delete the classes that weren't ticked?</h2><p>These Fruitful Deeds classes weren't ticked in the restore. Tick the ones to <b>delete, with all their pupils, results and points</b>. A backup file of them is saved first, just in case.</p>
      <div class="xclist">${gone.map(c => `<label class="sw"><input type="checkbox" name="g_${esc(c.id)}" checked> ${esc(c.name || "Class")}</label>`).join("")}</div>
      <div class="row" style="margin-top:14px"><button class="btn r" data-v="del">🗑 Delete the ticked classes</button><button class="btn" data-v="x">Keep them all</button></div>`);
    const ids = r.v === "del" ? gone.filter(c => r.form["g_" + c.id]).map(c => c.id) : [];
    if (ids.length) {
      await masterExport(true, ids);   // safety backup of exactly what is about to be deleted
      for (const cid of ids) { for (const p of await classPupils(cid)) { await A.db.doc("pupils/" + p.id).delete().catch(() => { }); await A.db.doc("cred/" + p.id).delete().catch(() => { }); await A.db.doc("pv/" + p.id).delete().catch(() => { }); } await A.db.doc("classes/" + cid).delete().catch(dbErr); }
      toast(`${ids.length} class${ids.length === 1 ? "" : "es"} deleted (a backup of them was saved).`, 5000);
    }
  }
  if (window.TILAAWAH_READING?.pruneLeague) await window.TILAAWAH_READING.pruneLeague(keep, keepNames);
}

// ---------- PARENT VIEW ----------
async function showParent(pick) {
  $("#view").innerHTML = `<div class="card empty">Loading…</div>`;
  let kids = [];
  try { kids = (await A.db.collection("pv").where("uid", "==", A.uid).get()).docs.map(d => d.data()); } catch (e) { }
  if (!kids.length) { $("#view").innerHTML = `<div class="card login"><h2>Nothing to show yet</h2><p>Your login works, but no child is linked to it yet. Please ask the school.</p></div>`; return; }
  kids.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const d = kids.find(k => k.pid === pick) || kids[0], mx = d.gmax || 3;
  const ser = { weeks: d.ser?.weeks || [], avg: d.ser?.avg || [] };
  $("#view").innerHTML = `<div class="parent">${kids.length > 1 ? `<div class="tabs" id="kids">${kids.map(k => `<button data-k="${esc(k.pid)}" class="${k.pid === d.pid ? "on" : ""}">${esc(k.first)}</button>`).join("")}</div>` : ""}<div class="card"><div class="row"><div style="width:120px">${R.avatar(String(d.fruit || ""), d.points < 0 ? "sad" : d.readNow ? "happy" : "", 3)}</div><div class="grow"><h2 style="margin:0">${esc(d.name)}</h2><div class="muted">${esc(d.cls)} · ${YEARN[d.yr] || ""}</div>
   <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div class="kpi"><b class="${d.points < 0 ? "neg" : ""}">${+d.points}</b><span>points</span></div>${d.pos ? `<div class="kpi"><b style="font-size:20px">${esc(d.pos)}</b><span>position in class</span></div>` : ""}<div class="kpi"><b>${(+d.pct).toFixed(1)}%</b><span>of the Qur'an memorised</span></div><div class="kpi"><b>${d.readNow ? "Yes" : "Not yet"}</b><span>read this week</span></div></div></div></div>
   <div class="muted">Updated ${esc(new Date(d.upd).toLocaleString("en-GB"))}</div></div>
  ${d.goal ? `<div class="card" style="margin-top:14px;background:#fff8e1"><h3>This week's goal</h3><p style="font-size:20px;margin:0">${esc(d.goal)}</p></div>` : ""}
  <div class="grid2" style="margin-top:14px"><div class="card"><h3>Reading level</h3>
   ${d.lv?.q?.on ? `<p><b>Qaaidah:</b> page ${+d.lv.q.pg || 1}${d.lv.q.bx ? ", box " + +d.lv.q.bx : ""}</p>` : ""}${d.lv?.b?.on ? `<p><b>Bridge to Qur'an:</b> ${esc(d.lv.b.l || "")}</p>` : ""}${d.lv?.r?.on ? `<p><b>Qur'an recitation:</b> ${esc(d.lv.r.l || "")}</p>` : ""}
   ${d.focus ? `<p><b>Focus:</b> ${esc(d.focus)}</p>` : ""}${d.tgt ? `<p><b>Memorisation target this week:</b><br><span class="bigtarget">${esc(N.SURAH[d.tgt.s - 1]?.[0] || "")} verse ${+d.tgt.v}</span></p>` : ""}<p class="muted">${esc(d.target || "")}</p></div>
  <div class="card"><h3>Points</h3><div class="row"><div style="width:130px">${pieSVG(+d.pie?.pos || 0, +d.pie?.neg || 0)}</div><div><div><b style="color:#1faa59">+${+d.pie?.pos || 0}</b> positive</div><div><b style="color:#e53935">${+d.pie?.neg ? "−" + +d.pie.neg : 0}</b> to improve</div></div></div>
   <div class="log">${(d.awards || []).slice().reverse().map(l => `<div class="row" style="gap:6px;border-bottom:1px solid var(--line)"><span>${esc(l.e || "")}</span><span class="grow">${esc(l.r)} <span class="muted">${fmtD(l.t)}</span></span><b class="${l.v < 0 ? "neg" : ""}">${l.v > 0 ? "+" : ""}${+l.v}</b></div>`).join("")}</div></div>
  <div class="card"><h3>Points compared with the class average</h3>${lineSVG(ser, { first: d.first }, d.ser?.me || [])}</div>
  <div class="card"><h3>Test scores compared with the class</h3>${barsSVG(d.tav?.me || {}, d.tav?.cls || {})}</div>
  <div class="card"><h3>Test results</h3><div class="log">${(d.tests || []).slice().reverse().map(t => `<div class="row" style="border-bottom:1px solid var(--line)"><span class="muted" style="width:78px">${fmtD(t.d)}</span><span class="grow">${esc(TYN[t.ty] || "")}${t.s ? " · " + esc(N.SURAH[t.s - 1]?.[0] || "") + " " + (+t.a || 1) + "–" + (+t.b || "") : ""}${t.pg ? " · page " + +t.pg : ""}</span><b>${t.ab ? "Absent" : +t.g + "/" + mx}</b></div>`).join("") || `<span class="muted">No results yet.</span>`}</div></div>
  <div class="card"><h3>Teacher comments</h3>${(d.comments || []).slice().reverse().map(c => `<p style="margin:4px 0">${esc(c.x)} <span class="muted">${fmtD(c.t)}</span></p>`).join("") || `<span class="muted">No comments yet.</span>`}</div>
  <div class="card"><h3>Revision plan</h3>${(d.rev || []).map((r, i) => `<div><b>Day ${i + 1}</b> <span class="muted">${+r.l} lines</span>: ${r.it.map(x => esc(N.SURAH[x[0] - 1]?.[0] || "") + " " + (+x[1]) + "–" + (+x[2])).join(", ") || "Rest"}</div>`).join("") || `<span class="muted">No surahs memorised yet.</span>`}</div></div></div>`;
  const kt = $("#kids"); if (kt) kt.onclick = e => { const b = e.target.closest("[data-k]"); if (b) showParent(b.dataset.k); };
}

addEventListener("resize", () => miniSync());
boot();
}

