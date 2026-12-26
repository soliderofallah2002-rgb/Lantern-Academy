// Tilaawah - Quran Codex — mushaf with live recitation checking
const $ = (s) => document.querySelector(s);
const NAMES = ["Al-Fatihah","Al-Baqarah","Al-Imran","An-Nisa","Al-Ma'idah","Al-An'am","Al-A'raf","Al-Anfal","At-Tawbah","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Isra","Al-Kahf","Maryam","Ta-Ha","Al-Anbiya","Al-Hajj","Al-Mu'minun","An-Nur","Al-Furqan","Ash-Shu'ara","An-Naml","Al-Qasas","Al-'Ankabut","Ar-Rum","Luqman","As-Sajdah","Al-Ahzab","Saba","Fatir","Ya-Sin","As-Saffat","Sad","Az-Zumar","Ghafir","Fussilat","Ash-Shura","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujurat","Qaf","Adh-Dhariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahman","Al-Waqi'ah","Al-Hadid","Al-Mujadilah","Al-Hashr","Al-Mumtahanah","As-Saff","Al-Jumu'ah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haqqah","Al-Ma'arij","Nuh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba","An-Nazi'at","'Abasa","At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq","Al-Buruj","At-Tariq","Al-A'la","Al-Ghashiyah","Al-Fajr","Al-Balad","Ash-Shams","Al-Layl","Ad-Duha","Ash-Sharh","At-Tin","Al-'Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-'Adiyat","Al-Qari'ah","At-Takathur","Al-'Asr","Al-Humazah","Al-Fil","Quraysh","Al-Ma'un","Al-Kawthar","Al-Kafirun","An-Nasr","Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"];
const AR = ["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الإنفطار", "المطففين", "الإنشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];
// Khatm plans: (first surah, last surah) per day, from "Qur'an completed in … days"
const PLANS = {"3":[[1,9],[10,32],[33,114]],"4":[[1,6],[7,20],[21,39],[40,114]],"5":[[1,5],[6,14],[15,28],[29,47],[48,114]],"6":[[1,4],[5,9],[10,18],[19,32],[33,49],[50,114]],"7":[[1,4],[5,9],[10,16],[17,25],[26,36],[37,49],[50,114]],"8":[[1,3],[4,6],[7,11],[12,19],[20,28],[29,39],[40,56],[57,114]],"9":[[1,3],[4,6],[7,9],[10,15],[16,21],[22,28],[29,39],[40,57],[58,114]],"10":[[1,3],[4,6],[7,9],[10,15],[16,21],[22,28],[29,36],[37,46],[47,66],[67,114]],"11":[[1,3],[4,5],[6,7],[8,11],[12,16],[17,22],[23,28],[29,36],[37,46],[47,66],[67,114]],"14":[[1,2],[3,4],[5,6],[7,8],[9,11],[12,15],[16,19],[20,24],[25,28],[29,35],[36,41],[42,54],[55,70],[71,114]],"15":[[1,2],[3,4],[5,6],[7,8],[9,10],[11,14],[15,18],[19,22],[23,26],[27,31],[32,36],[37,41],[42,51],[52,68],[69,114]],"20":[[1,2],[3,3],[4,4],[5,6],[7,7],[8,9],[10,11],[12,15],[16,18],[19,21],[22,25],[26,28],[29,32],[33,36],[37,40],[41,46],[47,54],[55,66],[67,77],[78,114]]};
const TITLE_SCALE = {"3": 0.78, "11": 0.89, "13": 0.94, "19": 0.82, "20": 0.85, "22": 0.91, "24": 0.89, "27": 0.94, "36": 0.91, "38": 0.89, "39": 0.89, "40": 0.92, "47": 0.92, "50": 0.73, "53": 0.94, "54": 0.88, "71": 0.94, "72": 0.88, "78": 0.94};   // a few surah-title glyphs are drawn taller than the rest
const MANZIL = { 1: 1, 5: 2, 10: 3, 17: 4, 26: 5, 37: 6, 50: 7 };
const arNum = (n) => String(n).replace(/\d/g, (x) => '٠١٢٣٤٥٦٧٨٩'[x]);
let plan = { days: 7, start: null, done: {}, marks: true, mzStart: 2, mzShow: true };   // mzStart: weekday of manzil 1 (2 = Tuesday)
const LW = 16, LH = 1.62;           // line width / height in em (measured from the QPC fonts)
const store = {
  get(k, d) { try { const v = localStorage.getItem('la.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('la.' + k, JSON.stringify(v)); } catch (e) {} }
};

// ---------- data ----------
let Q, W = [], E = [], eOf, pageRange = [], VC, VOFF = [], JUZ, juzStartG = [], lastEofVerse, verseOfW;
const IN_APP = navigator.userAgent.includes('QuraanReciteApp');
const IS_IOS = navigator.userAgent.includes('QuranHubiOS');   // the iPhone/iPad app
const WEB_IOS = !IS_IOS && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));   // Safari etc. on an iPhone/iPad
const IS_PC = navigator.userAgent.includes('QuraanRecitePC');   // Windows desktop version
const EDITION = 'school';            // 'school' in the school build
const PRINT15 = true;             // 'Tilaawah Mushaf' build: its 15-line mushaf is the printed pages (scan/), not the font pages
const SCAN_FIRST = false;         // personal builds (phone and Windows): open on the scanned mushaf
const opt = Object.assign({ wordTap: EDITION === 'school', vrec: 'Husary_128kbps', vloop: 1, engine: 'model', quality: 'accurate', device: 'auto', sens: 10, dots: true, turn: true, spread: true, full: true, theme: 'cream', custom: null, mushaf: 'print', trans: false, view: 'auto', locate: true, edges: true, shade: true, flip: true, paperK: 5, edgeC: null, shadeC: null, pray: { city: 'London', method: 'MWL', asr: 'std', high: 'angle' }, mode: 'hide' }, store.get('opt', {}));
if (SCAN_FIRST && !store.get('scanFirst')) opt.mushaf = 'scan';   // the complete scan arrived: open on it (once it is really there)
// the printed 15-line pages (print/) are their own mushaf style; "My mushaf" (scan/) is a personal scan
if (PRINT15 && opt.mushaf === 'scan') opt.mushaf = 'print';           // printed-pages editions: the printed pages used to live in scan/
if (!store.get('printFirst') && opt.mushaf === '15') opt.mushaf = 'print';   // open on the printed pages once; the font pages stay a choice
let page = store.get('page', 1);          // page currently shown (right-hand page in a spread)
let ptr = 0;                              // index into E: next word to recite
let wst;                                  // per-word state 0 none 1 heard 2 unclear 3 hint 4 skipped-by-tap
let lastHeardW = -1;
let posLive = false;   // only pages you go to count as 'where you are' (not the page the app simply opens on)
const heardVerse = new Set();

const HAR = /[ؐ-ًؚ-ٰٟۖ-ۭـ࣓-ࣿ٠-٩۰-۹]/g;
function norm(t) {
  t = t.replace(HAR, '');
  return t.replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[ۥۦ]/g, '').replace(/[^ء-ي\s]/g, '');
}
const gid = (s, a) => VOFF[s] + a - 1;

async function loadData() {
  Q = await (await fetch('data/quran.json')).json();
  VC = Q.vc; let o = 0; for (let s = 1; s <= 114; s++) { VOFF[s] = o; o += VC[s - 1]; }
  JUZ = Q.juz; juzStartG = JUZ.map(([s, a]) => gid(s, a));
  Q.pages.forEach((lines, pi) => {
    const start = W.length;
    for (const L of lines) if (L[0] === 't') for (const w of L[1]) {
      W.push({ s: w[0], a: w[1], i: w[2], g: w[3], m: w[4], n: w[5], p: pi + 1 });
    }
    pageRange[pi + 1] = [start, W.length];
  });
  eOf = new Int32Array(W.length).fill(-1);
  W.forEach((w, k) => { w.v = gid(w.s, w.a); if (w.n) { eOf[k] = E.length; E.push(k); } });
  lastEofVerse = new Int32Array(6236).fill(-1);
  E.forEach((k, j) => { lastEofVerse[W[k].v] = j; });
  wst = new Uint8Array(W.length);
  W.forEach((w) => { w.p15 = w.p; });
  PR15 = pageRange.slice(); SP15 = Q.sp.slice(); JP15 = JUZ.map((j) => j[2]);
  surahLastW = new Int32Array(115); W.forEach((w, k) => { surahLastW[w.s] = k; });
}
// ---------- page layouts: 15-line Madani (drawn from fonts) or 13-line IndoPak (scanned pages) ----------
const BIG_DEVICE = Math.min(screen.width, screen.height) >= 600;   // a large tablet (or a PC screen)
let NP = 604, M13 = null, MS = null, PR15, SP15, JP15, surahLastW;
// the scanned-page map in use for the pages on screen: 13-line IndoPak, or the personal scans (pages without a scan use the font pages)
const SCANM = () => opt.mushaf === 'scan' || opt.mushaf === 'print' || opt.mushaf === 'diary' || opt.mushaf === 'mine' || opt.mushaf === 'minediary', MSS = {};
// the teacher's own mushaf (school edition, teachers only): his scanned pages, plain or set inside the diary page (week/time table, comments, stamp)
const MINE = () => 'mine/';
const MINE_ON = () => false;   // no private scan in this edition
const MDY = { k: 0.795, oy: 51, ox: (p) => (p % 2 ? 15 : 190), H: 1415 };   // where a scanned page sits inside the diary frame (1000 × 1415)
function mineDiaryMap(M) {   // the scan's word map moved into the diary frame's coordinates
  const k = MDY.k, o = Object.assign({}, M, { H: MDY.H, pad: (M.pad || 0) * k });
  o.pages = M.pages.map(([x0, x1, ys, ty], i) => { const ox = MDY.ox(i + 1); return [ox + x0 * k, ox + x1 * k, ys.map((y) => MDY.oy + y * k), ty]; });
  const w = M.w.slice(); for (let i = 0; i < w.length; i += 4) { const ox = MDY.ox(w[i]); w[i + 2] = ox + w[i + 2] * k; w[i + 3] = ox + w[i + 3] * k; } o.w = w; return o;
}
const IMGM = (p) => (opt.trans ? null : opt.mushaf === '13' && M13 ? M13 : SCANM() && MS && (p || shown[0] || page) <= MS.n ? MS : null);
const IS13 = () => opt.mushaf === '13' && !!M13;
const PN = (p) => (IS13() ? p + 1 : p);        // printed page number (the 13-line print starts al-Fātiḥah on page 2)
async function setLayout() {
  if ((opt.mushaf === 'mine' || opt.mushaf === 'minediary') && !MINE_ON()) opt.mushaf = EDITION === 'school' ? 'diary' : '15';   // only for a signed-in teacher
  if (SCANM() && !MSS[opt.mushaf]) { const k = opt.mushaf; try { MSS[k] = k === 'mine' || k === 'minediary' ? await (async () => { const m = MSS.mine || await (await fetch(MINE() + 'map.json')).json(); MSS.mine = m; return k === 'mine' ? m : mineDiaryMap(m); })() : await (await fetch(k + '/map.json')).json();
      if (k === 'scan' && SCAN_FIRST && !store.get('scanFirst')) { store.set('scanFirst', 1); store.set('opt', opt); }
      if (k === 'print' && !store.get('printFirst')) { store.set('printFirst', 1); store.set('opt', opt); } } catch (e) { opt.mushaf = '15'; } }
  if (SCANM()) MS = MSS[opt.mushaf];
  if (opt.mushaf === '13' && !M13) { try { M13 = await (await fetch('data/m13.json')).json(); } catch (e) { opt.mushaf = '15'; toast('The 13-line pages could not be loaded'); } }
  if (IS13()) {
    W.forEach((w, k) => { w.p = M13.w[4 * k]; }); NP = M13.n;
    pageRange = []; let k = 0;
    for (let p = 1; p <= NP; p++) { const a = k; while (k < W.length && W[k].p === p) k++; pageRange[p] = [a, k]; }
    for (let s = 1; s <= 114; s++) Q.sp[s - 1] = W[sFirstW(s)].p;
    JUZ.forEach((j) => { j[2] = W[W.findIndex((w) => w.s === j[0] && w.a === j[1])].p; });
  } else {
    W.forEach((w) => { w.p = w.p15; }); NP = 604; pageRange = PR15.slice(); Q.sp = SP15.slice(); JUZ.forEach((j, i) => { j[2] = JP15[i]; });
  }
  $('#pNum').max = NP + (IS13() ? 1 : 0); $('#pNum').min = IS13() ? 2 : 1;
}
const juzOfG = (g) => { let j = 0; while (j < 29 && juzStartG[j + 1] <= g) j++; return j + 1; };
const juzOfPage = (p) => { let j = 0; while (j < 29 && JUZ[j + 1][2] <= p) j++; return j + 1; };
const firstEOnPage = (p) => { const [a, b] = pageRange[p]; for (let k = a; k < b; k++) if (eOf[k] >= 0) return eOf[k]; return 0; };

// ---------- fonts ----------
const fontLoads = {};
function pageFont(p) {
  if (!fontLoads[p]) {
    const id = String(p).padStart(3, '0');
    const f = new FontFace('qpc' + p, `url(fonts/p${id}.woff2)`);
    fontLoads[p] = f.load().then((ff) => { document.fonts.add(ff); }).catch(() => {});
  }
  return fontLoads[p];
}

// ---------- rendering ----------
const book = $('#book'), mainEl = $('#main');
let shown = [];
// one page or two: chosen with the Two pages button (PC / web), otherwise by the screen's shape
const twoUp = () => opt.view === 'two' ? innerWidth >= 500 : opt.view === 'one' ? false : opt.spread && innerWidth > innerHeight * 1.15 && innerWidth >= 560;
function toggleView() {
  opt.view = shown.length > 1 ? 'one' : 'two'; store.set('opt', opt); render();
  toast(opt.view === 'two' ? 'Two pages' : 'One page');
}

function pageHTML(p) {
  const lines = Q.pages[p - 1]; let k = pageRange[p][0]; let h = '';
  for (const L of lines) {
    if (L[0] === 'h') h += `<div class="ln hdr"><span${TITLE_SCALE[L[1]] ? ` style="font-size:${(1.55 * TITLE_SCALE[L[1]]).toFixed(2)}em"` : ''}>${AR[L[1] - 1]}</span>${headerBadges(L[1])}</div>`;
    else if (L[0] === 'b') h += `<div class="ln bsm">${L[1].replace(/</g, '&lt;')}</div>`;
    else {
      h += '<div class="ln">';
      for (const w of L[1]) { const x = W[k]; h += `<span class="w" data-k="${k}"><span class="g">${x.g}</span>${x.m ? `<span class="mk">${x.m}</span>` : ''}</span>`; k++; }
      h += '</div>';
    }
  }
  return `<div class="page ${p <= 2 ? 'p12' : ''}" data-p="${p}"><div class="lines" style="font-family:qpc${p},serif">${h}</div><div class="pno">${p}</div></div>`;
}
// ---------- English under each āyah (Settings → Mushaf): the page's āyāt one under another, each with its meaning ----------
const TR = { en: null, k: -1 };
const TRANS = () => !!opt.trans;
const BSM = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
function trLoad() {
  if (TR.en) return; TR.en = 'loading';
  fetch('data/tafsir_en.json').then((r) => r.json()).then((j) => { TR.en = j; if (TRANS()) { const sc = [...book.querySelectorAll('.trPg')].map((e) => e.scrollTop); render().then(() => book.querySelectorAll('.trPg').forEach((e, i) => { e.scrollTop = sc[i] || 0; })); } }).catch(() => { TR.en = null; });
}
async function trFonts(ps) { const s = new Set(); for (const p of ps) { const [a, b] = pageRange[p]; for (let k = a; k < b; k++) s.add(W[k].p15); } await Promise.all([...s].map(pageFont)); }
function pageHTMLtr(p) {
  const [a, b] = pageRange[p]; let h = '', k = a; const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  while (k < b) {
    const v = W[k].v, s = W[k].s, ay = W[k].a, k0 = k;
    if (k === 0 || W[k - 1].s !== s) h += `<div class="trH"><span lang="ar" dir="rtl">سورة ${AR[s - 1]}</span><small>${s}. ${NAMES[s - 1]}</small></div>` + (s !== 1 && s !== 9 ? `<div class="trB" lang="ar" dir="rtl">${BSM}</div>` : '');
    let ws = '';
    while (k < b && W[k].v === v) { const x = W[k]; ws += `<span class="w" data-k="${k}" style="font-family:qpc${x.p15},serif"><span class="g">${x.g}</span>${x.m ? `<span class="mk">${x.m}</span>` : ''}</span> `; k++; }
    const ends = k >= W.length || W[k].v !== v, cont = k0 > 0 && W[k0 - 1].v === v;
    const en = Array.isArray(TR.en) ? (TR.en[s - 1] || [])[ay - 1] || '' : '';
    h += `<div class="trA" data-v="${v}"><div class="trN">${s}:${ay}${cont ? ' <i>(continued)</i>' : ''}</div><div class="trAr" dir="rtl">${ws}</div>` +
      (ends ? `<div class="trEn">${en ? esc(en) : '…'}</div>` : '<div class="trEn trCont">The āyah continues on the next page…</div>') + '</div>';
  }
  return `<div class="page trPg" data-p="${p}">${h}<div class="pno">${p}</div></div>`;
}
let zoomReset = () => {};
function trBar() {        // text-size slider on the side, in the English-under-each-āyah view
  let b = $('#trSzBar');
  if (!b && TRANS()) {
    b = document.createElement('div'); b.id = 'trSzBar'; b.dir = 'ltr';
    b.innerHTML = `<span class="a2">A</span><input type="range" id="trSz" min="60" max="220" step="5" aria-label="Text size"><span class="a1">A</span><b id="trSzV"></b>`;
    mainEl.appendChild(b);
  }
  if (!b) return;
  b.hidden = !TRANS(); document.body.classList.toggle('trOn', TRANS());
  const v = store.get('trSz', 100); b.querySelector('input').value = v; b.querySelector('#trSzV').textContent = v + '%';
}
document.addEventListener('input', (e) => { if (e.target && e.target.id === 'trSz') { store.set('trSz', +e.target.value); const o = $('#trSzV'); if (o) o.textContent = e.target.value + '%'; sizeBook(); } });
function trFollow() {     // keep the word being recited (or played) in view as the āyāt scroll
  if (!TRANS()) return;
  const el = book.querySelector('.w.pl') || book.querySelector('.w.cur') || book.querySelector('.w.next');
  if (!el) return; const k = +el.dataset.k; if (k === TR.k) return; TR.k = k;
  const pg = el.closest('.trPg'); if (!pg) return; const r = el.getBoundingClientRect(), pr = pg.getBoundingClientRect();
  if (r.top < pr.top + 40 || r.bottom > pr.bottom - 60) pg.scrollTo({ top: pg.scrollTop + r.top - pr.top - pr.height * 0.3, behavior: 'smooth' });
}
function trHide() {        // memorising (hidden words): the meaning of āyāt not yet recited stays blurred
  if (!TRANS()) return; const front = ptr < E.length ? E[ptr] : W.length, fv = front < W.length ? W[front].v : 1e9;
  for (const el of book.querySelectorAll('.trA')) el.classList.toggle('trHid', opt.mode === 'hide' && +el.dataset.v >= fv);
}
const img13 = (p) => (opt.mushaf === 'mine' || opt.mushaf === 'minediary' ? `${MINE()}p${String(p).padStart(3, '0')}.jpg` : SCANM() ? `${opt.mushaf}/p${String(p).padStart(3, '0')}.${(MS && MS.ext) || 'jpg'}` : `m13/p${String(p).padStart(3, '0')}.png`);
function pageHTML13(p) {
  const fb = opt.mushaf === 'diary' && window.SCHOOL.site ? ` onerror="if(!this.dataset.w){this.dataset.w=1;this.src='${window.SCHOOL.site}'+this.getAttribute('src')}"` : '';   // the phone APK fetches the diary pages from the website
  if (opt.mushaf === 'minediary') return `<div class="page img13" data-p="${p}"><img src="${MINE()}frame${p % 2 ? 'R' : 'L'}.png" alt="Page ${p}" draggable="false"><img class="mdScan" src="${img13(p)}" alt="" draggable="false" style="left:${(MDY.ox(p) / 10).toFixed(2)}%;top:${(MDY.oy / MDY.H * 100).toFixed(2)}%;width:${(MDY.k * 100).toFixed(2)}%"><div class="ov"></div></div>`;
  return `<div class="page img13" data-p="${p}"><img src="${img13(p)}" alt="Page ${p}" draggable="false"${fb}><div class="ov"></div></div>`;
}

// real-page look: how much of the mushaf lies on each side, and how strong the shading is
function applyPaper() {
  const k = opt.paperK || 5, st = book.style;
  const f = Math.min(1, Math.max(0, (shown[0] - 1) / Math.max(1, NP - 2)));
  const max = 4 + k * 1.6;                                     // thickness of the whole mushaf's edge, in px
  st.setProperty('--edgeL', Math.max(2, Math.round(2 + max * (1 - f))) + 'px');   // pages still to come lie on the left
  st.setProperty('--edgeR', Math.max(2, Math.round(2 + max * f)) + 'px');         // pages already read lie on the right
  st.setProperty('--edA', (0.05 + k * 0.022).toFixed(3)); st.setProperty('--edB', (k * 0.035).toFixed(3));
  if (opt.edgeC) st.setProperty('--edgeC', opt.edgeC); else st.removeProperty('--edgeC');
  const c = opt.shadeC || '#5a4626', r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16), a = 0.04 * k;
  st.setProperty('--sh1', `rgba(${r},${g},${b},${a.toFixed(3)})`); st.setProperty('--sh2', `rgba(${r},${g},${b},${(a * 0.45).toFixed(3)})`); st.setProperty('--sh3', `rgba(${r},${g},${b},${(a * 0.3).toFixed(3)})`);
}
const FSR = () => document.body.classList.contains('fsr');   // full screen: only the mushaf (nav.js)
const ONE_EDGE = () => !FSR() && shown.length === 1 && !TRANS() && innerWidth <= innerHeight;   // portrait, one page: a strip of page edges beside it
const edgeRoom = () => (opt.edges !== false && shown.length > 1 ? 2 * (6 + (opt.paperK || 5) * 1.6) : ONE_EDGE() ? 22 : 0);
// one page on screen (portrait): the page sits against the spine side and the edges of the other pages fill the rest
try { new ResizeObserver(() => requestAnimationFrame(edge1)).observe(mainEl); } catch (e) {}
function edge1() {   // (the edge strip is now set by the page's side in render(); this only clears what older builds set)
  const st = book.style; st.removeProperty('--e1L'); st.removeProperty('--e1R'); st.marginLeft = st.marginRight = '';
  const p0 = book.querySelector('.page'); if (p0) p0.style.minWidth = '';
}
// The mushaf comes first: it is sized as large as fits without the progress strip, and the strip then only uses
// height the page could not use (spread out, within a sensible size), or stays hidden when there is none.
function sizeBook() {
  const S = $('#mzStrip'), B = document.body, port = S && !FSR() && !B.classList.contains('full') && !B.classList.contains('rail');
  B.classList.add('noStrip'); sizeBook0();
  const wasTop = B.classList.contains('mzInTop'); B.classList.remove('mzInTop');
  if (!port) { if (wasTop) header(); return; }
  B.classList.add('mzInTop'); renderStrip();   // no room under the controls: the progress goes in place of the surah name
  // a font page spreads its lines over spare height; measure it at its natural line spacing (the letters stay the same size)
  const st = book.style, fs = parseFloat(st.getPropertyValue('--fs')) || 0, lh = parseFloat(st.getPropertyValue('--lh')) || LH;
  const stretch = !IMGM() && !TRANS() && fs ? fs * 15 * Math.max(0, lh - LH) * shown.length / shown.length : 0;
  const avail = mainEl.clientHeight, used = book.getBoundingClientRect().height - stretch, spare = avail - used - 18;
  if (spare < 50) return;                                   // no room: the page keeps all of it
  B.style.setProperty('--msh', Math.round(Math.min(118, spare)) + 'px'); B.classList.remove('noStrip', 'mzInTop'); header();
  if (stretch) sizeBook0();                                 // lines re-spaced for the height that is left
  renderStrip();
}
function sizeBook0() {
  requestAnimationFrame(edge1); clearTimeout(edge1.t); edge1.t = setTimeout(edge1, 400);   // and again once the page has settled
  const n = shown.length, full = document.body.classList.contains('full');
  // large tablet with the meanings window: make room on the left (the pages get a little smaller)
  const ghWant = false;
  let railRoom = full && n > 1 ? 2 * Math.round(Math.max(96, Math.min(112, innerWidth * 0.09))) : 0;   // narrower bars on squarer screens          // two-page view: room for the icon bars on both sides
  const busy = ILM.on || TF.on || TJ.on || MM.on || (typeof AN !== 'undefined' && AN.on) || document.body.classList.contains('peek');
  if (railRoom && !busy && (opt.fill === 'on' || opt.fill === 'auto')) {
    // the largest page size, with and without the bars (Auto hides them only when it gains at least 4%)
    const px0 = full ? 0.55 : 0.8, pt0 = full ? 0.3 : 0.9, pb0 = full ? 1.15 : 1.6, ch0 = mainEl.clientHeight - (full ? 0 : 16);
    const size = (w) => IMGM() ? Math.min(ch0 * 1000 / IMGM().H, w / n) : Math.min((w / n - 22) / (LW + 2 * px0), (ch0 - 16) / (LH * 15 + pt0 + pb0));
    const w0 = mainEl.clientWidth - (full ? 0 : 16) - edgeRoom();
    if (opt.fill === 'on' || size(w0) > size(w0 - railRoom) * 1.04) railRoom = 0;
  }
  document.body.classList.toggle('fillPg', !railRoom && full && n > 1);
  let cw = Math.min(mainEl.clientWidth - (full ? 0 : FSR() ? 6 : 16) - edgeRoom() - railRoom, ghWant ? mainEl.clientWidth - 2 * Math.min(300, innerWidth * 0.2) - edgeRoom() : 1e9), ch = mainEl.clientHeight - (full ? 0 : 16);
  if (ILM.on) { cw *= ILM.s; ch *= ILM.s; }          // ʿIlm mode: a smaller spread, room for notes
  if (TRANS()) {                      // English under each āyah: a scrolling column per page
    const st = book.style, pw = Math.floor(Math.min(cw / n, n > 1 ? 1e9 : 820));
    st.setProperty('--trw', pw + 'px'); st.setProperty('--trh', Math.floor(ch) + 'px'); const k = store.get('trSz', 100) / 100; st.setProperty('--trfs', Math.round(Math.max(24, Math.min(40, pw / 12)) * k) + 'px'); st.setProperty('--tren', Math.round((pw < 420 ? 16 : 18) * k) + 'px');
    placeMic(); return;
  }
  if (IMGM()) {                       // scanned pages: keep their shape, as large as fits
    const ar = 1000 / IMGM().H; let ph = ch, pw = ph * ar;
    if (pw * n > cw) { pw = cw / n; ph = pw / ar; }
    book.style.setProperty('--pw', Math.floor(pw) + 'px'); book.style.setProperty('--ph', Math.floor(ph) + 'px');
    placeMic(); return;
  }
  const px = full ? 0.55 : 0.8, pt = full ? 0.3 : 0.9, pb = full ? 1.15 : 1.6;   // plus fixed room for the frame lines (CSS)
  // keep the printed page's proportions: as large as fits, never stretched
  const lw = LW;
  let fs = Math.min((cw / n - 22) / (LW + 2 * px), (ch - 16) / (LH * 15 + pt + pb));
  fs = Math.max(8, Math.floor(fs * 100) / 100);
  // squarer screens (e.g. a Galaxy Fold opened): the width sets the size, so use the spare height to space the lines out
  const lh = Math.max(LH, Math.min(LH * 1.45, ((ch - 16) / fs - pt - pb) / 15));
  const st = book.style;
  st.setProperty('--fs', fs + 'px'); st.setProperty('--lw', lw.toFixed(3)); st.setProperty('--lh', lh.toFixed(3));
  st.setProperty('--px', px); st.setProperty('--pt', pt); st.setProperty('--pb', pb);
  placeMic(); tfPlace();
  for (const ln of book.querySelectorAll('.ln')) { ln.style.fontSize = ''; if (ln.scrollWidth > ln.clientWidth + 1) ln.style.fontSize = (ln.clientWidth / ln.scrollWidth * 0.99).toFixed(3) + 'em'; }
}
// in full-screen two-page view the microphone sits in the empty bar beside the pages
function placeMic() {
  const mic = $('#mic'), full = document.body.classList.contains('full');
  if (!full) { document.body.classList.remove('rail'); if ($('#fsMode').parentElement !== document.body) document.body.appendChild($('#fsMode')); if (mic.parentElement !== $('footer')) { $('footer').insertBefore(mic, $('.tools')); } if ($('#fxBtn').parentElement !== $('.tools')) $('.tools').insertBefore($('#fxBtn'), $('#bHint')); if ($('#recBtn').parentElement !== $('.tools')) $('#fxBtn').after($('#recBtn')); mic.style.right = ''; mic.classList.remove('corner'); if (window.nvPlace) nvPlace(); return; }
  if (mic.parentElement !== document.body) document.body.appendChild(mic);
  if ($('#fxBtn').parentElement !== $('.tools')) $('.tools').insertBefore($('#fxBtn'), $('#bHint'));
  if (!document.body.classList.contains('rail') && $('#recBtn').parentElement !== $('.tools')) $('#fxBtn').after($('#recBtn'));
  // in ʿIlm mode the side bars always keep their room (a small page size must not squeeze them out)
  const bookW = ILM.on ? Math.min(book.offsetWidth / ILM.s, innerWidth - 2 * 112) : book.offsetWidth;   // the side bars keep their size in ʿIlm mode (and zooming in does not push them away)
  let bar = (innerWidth - bookW) / 2;
  if (ILM.on) { if (ILM.barW && ILM.barIW === innerWidth) bar = ILM.barW; else { ILM.barW = bar = Math.max(112, bar); ILM.barIW = innerWidth; } }   // same width while the page size slider moves
  const corner = bar < 72; mic.classList.toggle('corner', corner);
  const rail = $('#mzRail'), useRail = bar >= 70;
  document.body.classList.toggle('rail', useRail);
  if (useRail) {
    rail.style.width = $('#mzSide').style.width = Math.floor(bar) + 'px';
    const bt = $('#mzSide .mzBtns'); if (mic.parentElement !== bt) { let g = bt.querySelector('.rtGrid'); if (!g) { g = document.createElement('div'); g.className = 'rtGrid'; } bt.appendChild(mic); bt.appendChild(g); if (EDITION === 'school') g.append($('#fsMode'), $('#fxBtn'), $('#tfBtn'), $('#anBtn'), $('#mmBtn'), $('#tjBtn'), $('#recBtn')); else { g.append($('#fsMode'), $('#tfBtn'), $('#anBtn'), $('#mmBtn'), $('#tjBtn'), $('#ilmBtn')); $('#mzRail .fsTools').append($('#fxBtn'), $('#recBtn')); } bt.appendChild($('#fsView')); }
    mic.classList.remove('corner'); $('#fsMode').classList.remove('corner'); mic.style.right = ''; $('#fsMode').style.right = '';
    { const ac = $('.mzAcc'), ft = rail.querySelector('.fsTools'); if (ac && ft && ac.nextElementSibling !== ft) rail.insertBefore(ac, ft); }   // accuracy sits where the logo was
    if (window.nvPlace) nvPlace();
    renderRail(); renderStatus(); railFit(); return;
  }
  if ($('#fsMode').parentElement !== document.body) document.body.appendChild($('#fsMode'));
  if ($('#fsView').parentElement !== document.body) document.body.appendChild($('#fsView'));
  if (mic.parentElement !== document.body) document.body.appendChild(mic);
  mic.style.right = (corner ? 10 : Math.max(4, bar / 2 - 32)) + 'px';
  const fb = $('#fsMode'); fb.classList.toggle('corner', corner); fb.style.right = (corner ? 16 : Math.max(10, bar / 2 - 26)) + 'px';
  if (window.nvPlace) nvPlace();
  renderStrip();
}
function setFull(on) {
  if (document.body.classList.contains('full') === on) return;
  document.body.classList.toggle('full', on); if (!on) document.body.classList.remove('peek');
  try { window.QRApp && window.QRApp.setFullscreen(on); } catch (e) {}
}
let peekT = 0;
function peek(show) {
  clearTimeout(peekT); const was = document.body.classList.contains('peek'); document.body.classList.toggle('peek', show);
  if (was !== show && document.body.classList.contains('full') && opt.fill && opt.fill !== 'off') setTimeout(() => { sizeBook(); }, 30);
  if (show) peekT = setTimeout(() => { if (!document.querySelector('.sheet.open')) peek(false); }, 5000);
  requestAnimationFrame(sizeBook);
}
async function render() {
  page = Math.min(NP, Math.max(1, page));
  if (twoUp()) { const r = page % 2 ? page : page - 1; shown = r + 1 <= NP ? [r, r + 1] : [r]; } else shown = [page];
  setFull(opt.full && shown.length > 1);
  const bv = $('#bView'); bv.setAttribute('aria-pressed', shown.length > 1); bv.querySelector('span').textContent = shown.length > 1 ? 'One page' : 'Two pages'; bv.setAttribute('aria-label', shown.length > 1 ? 'One page' : 'Two pages');
  if (TRANS()) { trLoad(); await trFonts(shown); } else if (!IMGM()) await Promise.all(shown.map(pageFont));
  book.className = 'book' + (shown.length > 1 ? ' two' : TRANS() ? '' : ' one') + (ONE_EDGE() ? (shown[0] % 2 ? ' r1' : ' l1') : '') + (opt.mode === 'follow' ? ' follow' : '') + (opt.dots ? ' dots' : '') + (opt.edges !== false ? ' edges' : '') + (opt.shade !== false ? ' shade' : '');
  applyPaper();
  book.innerHTML = shown.map(TRANS() ? pageHTMLtr : IMGM() ? pageHTML13 : pageHTML).join(''); TR.k = -1; zoomReset(); trBar();
  if (shown.length > 1) { const ps = book.querySelectorAll('.page'); ps[0].classList.add('sideR'); ps[1] && ps[1].classList.add('sideL'); }
  if (IMGM()) await Promise.all([...book.querySelectorAll('img')].map((im) => im.decode().catch(() => {})));
  sizeBook(); paint(); header();
  if (TF.on || TJ.on) { TF.g = -1; tfUpdate(true); }
  annRender(); bmMark(); if (TJ.on) { TJ.sig = ''; setTimeout(tjTick, 60); }
  if (ILM.on) { ilmInkFinish(); ilmLayout(); ilmRender(); const c = $('#ilmWord'); if (c) c.hidden = true; ILM.wk = -1; }
  store.set('page', page);
  if (posLive) { const pw = pageRange[shown[0]][0]; if (store.get('posW', null) !== pw) store.set('posW', pw); }   // where you are, by word, so it means the same place in every mushaf and on every device
  [shown[0] - 2, shown[0] - 1, shown[shown.length - 1] + 1, shown[shown.length - 1] + 2].forEach((p) => { if (p >= 1 && p <= NP) { if (IMGM(p)) preDecode(img13(p)); else pageFont(p); } });
  if (!document.body.classList.contains('rail')) renderStrip();
}
function header() {
  const [a] = pageRange[shown[0]]; const s = W[a].s;
  const last = shown[shown.length - 1]; const s2 = W[pageRange[last][1] - 1].s;
  $('#wSurah').textContent = s === s2 ? NAMES[s - 1] : `${NAMES[s - 1]} – ${NAMES[s2 - 1]}`;
  const sb = $('#surBar');   // the surah's name in the empty strip above the top bar (portrait, on phones)
  if (sb) sb.innerHTML = (s === s2 ? [s] : [s, s2]).map((n) => `<span lang="ar" dir="rtl">سورة ${AR[n - 1]}</span><b>${NAMES[n - 1]}</b>`).join('<i>·</i>');
  $('#wInfo').textContent = `Juz ${juzOfPage(shown[0])} · Page ${shown.map(PN).join('–')}`;
}
// ---- passes from Fruitful Deeds: light green with the date and teacher, and a flashing marker for next time ----
let PS = store.get('passes', null), PSG = null;
const psDate = (d) => { try { return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); } catch (e) { return d; } };
function psBuild() {
  PSG = { m: new Map(), r: new Map(), mt: -1, rt: -1 };
  if (!PS || !Array.isArray(PS.t) || !VOFF.length) return;
  for (const x of PS.t) { const [ty, d, by, s, a, b] = x; if ((ty !== 'm' && ty !== 'r') || !s || !b || !VOFF[s]) continue;
    const info = { ty, d, by, g0: VOFF[s] + (a || 1) - 1, g1: VOFF[s] + b - 1 }; for (let g = info.g0; g <= info.g1; g++) PSG[ty].set(g, info);
    if (x[6]) { const k = firstK(info.g1); if (k >= 0 && W[k]) { PSG.cm = PSG.cm || {}; PSG.cm[W[k].p] = x[6]; } } }
  if (PS.mt && VOFF[PS.mt[0]]) PSG.mt = VOFF[PS.mt[0]] + Math.max(1, PS.mt[1]) - 1;
  if (PS.rt && VOFF[PS.rt[0]]) PSG.rt = VOFF[PS.rt[0]] + Math.max(1, PS.rt[1]) - 1;
}
// a whole surah passed at school (memorised or recited, in one or more tests): the date it was completed, else ''
function psSurah(s) {
  if (EDITION !== 'school') return '';
  const fmt = (d) => { try { return d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ' '; } catch (e) { return d; } };
  const sd = PS && Array.isArray(PS.sd) ? PS.sd.find((x) => +x[0] === s) : null;   // surahs memorised in full, sent by Fruitful Deeds (date when recorded)
  if (sd) return fmt(sd[1] || '');
  if (!PSG) psBuild(); if (!PSG || (!PSG.m.size && !PSG.r.size) || !VOFF[s]) return '';
  const g1 = s < 114 ? VOFF[s + 1] : 6236; let last = '';
  for (let g = VOFF[s]; g < g1; g++) { const i = PSG.m.get(g) || PSG.r.get(g); if (!i) return ''; if (String(i.d) > last) last = String(i.d); }
  try { return new Date(last).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return last; }
}
// ---- the school's diary mushaf (15-line pages with a weekly time diary, comments box and pass-stamp box) ----
const PGQ = store.get('pgq', {});   // seconds read on each page, each day: { page: { 'YYYY-MM-DD': secs } }
function pgTick() {
  if (EDITION !== 'school') return;
  const k = E.length ? E[Math.min(ptr, E.length - 1)] : -1, p = k >= 0 && W[k] ? W[k].p : page; if (!p) return;
  const d = today(), o = PGQ[p] || (PGQ[p] = {}); o[d] = (o[d] || 0) + 1;
}
const DYG = {   // in px of the 1000 x 1415 page; odd pages have the diary on the right, even pages on the left
  R: { wk: [811, 872], dy: [872, 922], tm: [922, 986], cm: [13, 811], st: [811, 986] },
  L: { wk: [13, 73], dy: [73, 124], tm: [124, 187], cm: [187, 986], st: [13, 187] },
  top: 76, row: (1282 - 76) / 28, box: [1282, 1400], W: 1000, H: 1415 };
const dyD = (k) => { const [y, m, dd] = k.split('-').map(Number); return new Date(y, m - 1, dd); };
const dyK = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
function diaryHTML(p) {
  if ((opt.mushaf !== 'diary' && opt.mushaf !== 'minediary') || EDITION !== 'school') return '';
  const g = DYG[p % 2 ? 'R' : 'L'], X = (x) => (x / DYG.W * 100).toFixed(2) + '%', Y = (y) => (y / DYG.H * 100).toFixed(2) + '%';
  let h = '';
  // time spent each day: week 1 starts on the Monday of the first week this page was read (the latest four weeks are shown)
  const o = PGQ[p] || {}, days = Object.keys(o).filter((k) => o[k] >= 30).sort();
  if (days.length) {
    const mon = (t) => { const d = new Date(t); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(0, 0, 0, 0); return d; };
    let w0 = mon(dyD(days[0])); const wl = mon(dyD(days[days.length - 1])); while ((wl - w0) / 864e5 / 7 > 3) w0.setDate(w0.getDate() + 7);
    for (let w = 0; w < 4; w++) {
      const ws = new Date(w0); ws.setDate(ws.getDate() + 7 * w); let any = false;
      for (let dd = 0; dd < 7; dd++) {
        const t = new Date(ws); t.setDate(t.getDate() + dd); const s = o[dyK(t)] || 0; if (s < 30) continue; any = true;
        const y0 = DYG.top + (w * 7 + dd) * DYG.row;
        h += `<i class="dyT" style="left:${X(g.tm[0])};width:${X(g.tm[1] - g.tm[0])};top:${Y(y0)};height:${Y(DYG.row)}">${Math.round(s / 60)}<small>min</small></i>`;
      }
      if (any || w === 0) { const yb = DYG.top + (w * 7 + 7) * DYG.row; h += `<i class="dyW" style="left:${X(g.wk[0])};width:${X(g.wk[1] - g.wk[0])};top:${Y(yb - DYG.row * 1.05)};height:${Y(DYG.row * 0.7)}">${ws.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</i>`; }
    }
  }
  // teacher's comment from Fruitful Deeds (the newest test ending on this page)
  if (!PSG) psBuild();
  if (PSG && PSG.cm && PSG.cm[p]) h += `<i class="dyC" style="left:${X(g.cm[0] + 110)};width:${X(g.cm[1] - g.cm[0] - 125)};top:${Y(DYG.box[0] + 6)};height:${Y(DYG.box[1] - DYG.box[0] - 12)}">${clsEsc(PSG.cm[p])}</i>`;
  // the stamp when every āyah on the page has been passed
  const st = psPage(p);
  if (st) h += `<i class="dyS" style="left:${X(g.st[0])};width:${X(g.st[1] - g.st[0])};top:${Y(DYG.box[0])};height:${Y(DYG.box[1] - DYG.box[0])}"><img src="${clsEsc(window.SCHOOL.myStamp())}" alt="Passed"><small>${st}</small></i>`;
  return h;
}
const SOF = (g) => { let lo = 1, hi = 114; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (VOFF[m] <= g) lo = m; else hi = m - 1; } return lo; };   // global āyah → surah
function psPage(p) {   // the date the last āyah on page p was passed, if all of them have been
  if (!PSG) psBuild(); const sd = PS && Array.isArray(PS.sd) ? new Map(PS.sd.map((x) => [+x[0], x[1] || ''])) : new Map();
  if ((!PSG || (!PSG.m.size && !PSG.r.size)) && !sd.size) return '';
  let last = '', any = false;
  for (let k = 0; k < W.length; k++) { if (W[k].p !== p || W[k].s === 0) continue; any = true; const v = W[k].v;
    const i = PSG && (PSG.m.get(v) || PSG.r.get(v)); if (i) { if (String(i.d) > last) last = String(i.d); continue; }
    const s2 = SOF(v); if (!sd.has(s2)) return ''; if (String(sd.get(s2)) > last) last = String(sd.get(s2)); }   // surahs memorised in full / known
  if (!any) return ''; if (!last) return ' ';
  try { return new Date(last).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return last; }
}
async function psLoad(force) {   // this pupil's passes, copied onto their SchoolTilaawah record by Fruitful Deeds
  if (!CLS.cid || !CLS.sid || !FBS.kid) return;
  if (!force && Date.now() - store.get('psAt', 0) < 3 * 60000) return;
  store.set('psAt', Date.now());
  try { const k = fsO(await fsReq('kid', 'GET', `/tclasses/${CLS.cid}/students/${CLS.sid}`)); const v = k.ps ? JSON.parse(k.ps) : null;
    if (k.fruit && k.fruit !== CLS.fruit) { CLS.fruit = k.fruit; store.set('cls', CLS); } rewardBest(k);   // their fruit and best scores, for the reward games
    if (JSON.stringify(v) !== JSON.stringify(PS)) { PS = v; store.set('passes', v); psBuild(); if (window.qhFresh) qhFresh(); if (IMGM()) paint13(); if (rvLocked()) { rvSync(); if ($('#sPlan') && $('#sPlan').classList.contains('open')) showRv(); } } } catch (e) {}
}
function psPaint(p, a, b, front, box, mw, H) {
  if (!PSG) psBuild(); if (!PSG || (!PSG.m.size && !PSG.r.size && PSG.mt < 0 && PSG.rt < 0)) return '';
  let h = ''; const tint = {}, tags = new Map();
  for (let k = a; k < b; k++) {
    const l = mw[4 * k + 1], xa = mw[4 * k + 2], xb = mw[4 * k + 3]; if (!l) continue; const v = W[k].v;
    const info = PSG.m.get(v) || PSG.r.get(v); if (!info) continue;
    if (opt.mode !== 'hide' || k < front) { const key = (info.ty === 'm' ? 'pm' : 'pr') + l, r = tint[key] || (tint[key] = [xa, xb, l, info.ty === 'm' ? 'pm' : 'pr']); r[0] = Math.min(r[0], xa); r[1] = Math.max(r[1], xb); }
    if (!tags.has(info)) tags.set(info, [l, xb]);
  }
  for (const key in tint) { const [xa, xb, l, c] = tint[key]; h += box(xa, xb, l, c, 6); }
  const ys = IMGM().pages[p - 1][2];
  for (const [info, [l, xb]] of tags) h += `<b class="psTag" style="right:${((1000 - xb) / 10).toFixed(2)}%;top:${(ys[2 * (l - 1)] / H * 100).toFixed(2)}%">✓ ${info.ty === 'm' ? 'Memorised' : 'Recited'} ${psDate(info.d)}${info.by ? ' · ' + clsEsc(info.by) : ''}</b>`;
  for (const [g, t] of [[PSG.mt, 'Memorise up to here'], [PSG.rt, 'Read up to here']]) {
    if (g < 0) continue;
    for (let k = a; k < b; k++) if (W[k].v === g && (k + 1 >= W.length || W[k + 1].v !== g) && mw[4 * k + 1]) {
      const l = mw[4 * k + 1], y = (ys[2 * (l - 1)] + ys[2 * (l - 1) + 1]) / 2;
      h += `<b class="psGo" style="left:${(mw[4 * k + 2] / 10).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%"><span>${t}</span></b>`;
    }
  }
  return h;
}
function paint13() {
  const M = IMGM(), front = ptr < E.length ? E[ptr] : W.length, curV = lastHeardW >= 0 ? W[lastHeardW].v : -1, H = M.H, mw = M.w, NL = M.L || 13;
  for (const pe of book.querySelectorAll('.img13')) {
    const p = +pe.dataset.p, [a, b] = pageRange[p], [x0, x1, ys, ty] = M.pages[p - 1];
    const box = (xa, xb, l, cls, ins) => { const y0 = ys[2 * (l - 1)] + ins, y1 = ys[2 * (l - 1) + 1] - ins; return `<i class="${cls}" style="left:${(xa / 10).toFixed(2)}%;width:${((xb - xa) / 10).toFixed(2)}%;top:${(y0 / H * 100).toFixed(2)}%;height:${((y1 - y0) / H * 100).toFixed(2)}%"></i>`; };
    let h = '';
    if (opt.mode === 'hide') {
      if (front < W.length) {
        const fp = W[front].p, fl = fp === p ? mw[4 * front + 1] : 0, fx = fp === p ? mw[4 * front + 3] : 0;
        for (let l = 1; l <= NL; l++) {
          if (ty[l - 1] !== 0) continue;                                    // titles and basmalah stay visible
          // masks reach a little past the ruled lines so no letter tails show through
          const pd = M.pad != null ? M.pad : 6;
          if (fp < p || (fp === p && l > fl)) h += box(x0 - pd, x1 + pd, l, 'mask' + (opt.dots ? ' dl' : ''), -4);
          else if (fp === p && l === fl) h += box(x0 - pd, fx + 3, l, 'mask' + (opt.dots ? ' dl' : ''), -4);
        }
      }
      for (let k = a; k < Math.min(b, front); k++) if (wst[k] === 2 || wst[k] === 3) h += box(mw[4 * k + 2], mw[4 * k + 3], mw[4 * k + 1], 't' + wst[k], 8);
    } else {
      const ay = {}, sy = {}, py = {}, mo = {}, mb = {}, tm = {};                                                 // current āyah: one tint per line (and the chosen āyāt)
      for (let k = a; k < b; k++) {
        const l = mw[4 * k + 1], xa = mw[4 * k + 2], xb = mw[4 * k + 3]; if (!l) continue;
        if (playG >= 0 && W[k].v === playG) { const r = py[l] || (py[l] = [xa, xb]); r[0] = Math.min(r[0], xa); r[1] = Math.max(r[1], xb); }
        else if (W[k].v === curV) { const r = ay[l] || (ay[l] = [xa, xb]); r[0] = Math.min(r[0], xa); r[1] = Math.max(r[1], xb); }
        else if (MM.on && MM.r && MM.blank && wst[k] !== 1) h += box(Math.max(0, xa - 4), Math.min(1000, xb + 4), l, 'mb', 2);   // the āyah number stays visible, to tap   // papered over until recited correctly
        if (SELR && !MM.on && W[k].v >= SELR[0] && W[k].v <= SELR[1]) { const r = sy[l] || (sy[l] = [xa, xb]); r[0] = Math.min(r[0], xa); r[1] = Math.max(r[1], xb); }
        if (k < front && wst[k] === 2) h += box(xa, xb, l, 't2', 8);
        if (TRM.on && W[k].v === TRM.g) { const r = tm[l] || (tm[l] = [xa, xb]); r[0] = Math.min(r[0], xa); r[1] = Math.max(r[1], xb); }
      }
      for (const l in tm) h += box(tm[l][0], tm[l][1], +l, 'trm', 6);
      for (const l in sy) h += box(sy[l][0], sy[l][1], +l, 'sl', 6);
      for (const l in mo) h += box(mo[l][0], mo[l][1], +l, 'mo', 4);
      for (const l in ay) h += box(ay[l][0], ay[l][1], +l, 'ay', 6);
      for (const l in py) h += box(py[l][0], py[l][1], +l, 'py', 6);
      if (playK >= a && playK < b && mw[4 * playK + 1]) h += box(mw[4 * playK + 2], mw[4 * playK + 3], mw[4 * playK + 1], 'cur', 6);
      if (lastHeardW >= a && lastHeardW < b) h += box(mw[4 * lastHeardW + 2], mw[4 * lastHeardW + 3], mw[4 * lastHeardW + 1], 'cur', 6);
    }
    h += psPaint(p, a, b, front, box, mw, H) + diaryHTML(p);
    pe.querySelector('.ov').innerHTML = h;
  }
  if (TRM.on) requestAnimationFrame(trmPlace);
}
function wordAt13(pe, ev) {          // which word was tapped on a scanned page
  const M = IMGM(), r = pe.getBoundingClientRect(), X = (ev.clientX - r.left) / r.width * 1000, Y = (ev.clientY - r.top) / r.height * M.H;
  const p = +pe.dataset.p, ys = M.pages[p - 1][2]; let l = 0;
  for (let i = 0; i < (M.L || 13); i++) if (Y >= ys[2 * i] && Y < ys[2 * i + 1]) l = i + 1;
  if (!l) return -1;
  let best = -1, bd = 1e9; const [a, b] = pageRange[p];
  for (let k = a; k < b; k++) { if (M.w[4 * k + 1] !== l) continue; const xa = M.w[4 * k + 2], xb = M.w[4 * k + 3], dd = X < xa ? xa - X : X > xb ? X - xb : 0; if (dd < bd) { bd = dd; best = k; } }
  if (best >= 0) { const xa = M.w[4 * best + 2], xb = M.w[4 * best + 3]; tapSide = X < xa - 4 ? -1 : X > xb + 4 ? 1 : 0; }
  return best;
}
function paint() {
  if (IMGM()) return paint13();
  const front = ptr < E.length ? E[ptr] : W.length;
  const curV = lastHeardW >= 0 ? W[lastHeardW].v : -1;
  for (const el of book.querySelectorAll('.w')) {
    const k = +el.dataset.k, st = wst[k];
    let c = 'w';
    if (opt.mode === 'hide') {
      if (k >= front) { c += ' h'; if (k === front) c += ' next'; }
      else if (st) c += ' s' + st;
    } else {
      if (k < front && st && st !== 4) c += ' s' + st;
      if (W[k].v === curV) c += ' ay';
      if (k === lastHeardW) c += ' cur';
    }
    if (SELR && !MM.on && W[k].v >= SELR[0] && W[k].v <= SELR[1]) c += ' selv';
    if (MM.on && MM.r) { if (W[k].v < MM.r[0] || W[k].v > MM.r[1]) { } else if (MM.blank && wst[k] !== 1) c += ' mmIn'; }   // blank until recited correctly
    if (playG >= 0 && W[k].v === playG) c += ' pl';
    if (TRM.on && W[k].v === TRM.g) c += ' trm';
    if (el.className !== c) el.className = c;
  }
  if (TRANS()) { trHide(); trFollow(); }
  if (TRM.on) requestAnimationFrame(trmPlace);
}
function ensureVisible() {
  if (!opt.turn || ptr >= E.length || MM.on) return;
  const p = W[E[ptr]].p;
  if (!shown.includes(p)) { page = p; render(); }
}

// ---------- khatm plan ----------
// weekly manzil routine: the week (starting on plan.mzStart) that contains today
function manzilWeek() {
  const t = new Date(); t.setHours(12, 0, 0, 0);
  const back = (t.getDay() - plan.mzStart + 7) % 7;
  const start = new Date(t); start.setDate(t.getDate() - back);
  return { today: back, dates: Array.from({ length: 7 }, (_, i) => { const x = new Date(start); x.setDate(start.getDate() + i); return x; }) };
}
const DTF_SHORT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), DTF_HM = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const shortDate = (x) => DTF_SHORT.format(x);
let SFW = null, SFWof = null, SFWn = 0;              // first word of each surah, rebuilt when the mushaf (and so the word list) changes
const PRE = new Map();                               // decoded neighbouring pages (the last 8), ready for the next turn
function preDecode(u) { if (PRE.has(u)) { const im = PRE.get(u); PRE.delete(u); PRE.set(u, im); return; } const im = new Image(); im.decoding = 'async'; im.src = u; im.decode().catch(() => {}); PRE.set(u, im); while (PRE.size > 8) PRE.delete(PRE.keys().next().value); }
function sFirstW(s) { if (SFWof !== W || SFWn !== W.length) { SFW = new Int32Array(116).fill(-1); W.forEach((w, k) => { if (w.s && SFW[w.s] < 0) SFW[w.s] = k; }); SFWof = W; SFWn = W.length; } return SFW[s]; }
function headerBadges(s) {
  let b = '';
  if (MANZIL[s]) b = `<i class="badge mz">منزل ${arNum(MANZIL[s])}</i>`;    // days and dates are shown only in Go to → Manzil
  if (plan.marks && plan.start && plan.days !== 7) { const k = (PLANS[plan.days] || []).findIndex((r) => r[0] === s); if (k >= 0) b += `<i class="badge pd">Day ${k + 1}</i>`; }
  return b;
}
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (key, n) => { const d = new Date(key + 'T12:00'); d.setDate(d.getDate() + n); return dayKey(d); };
const lastPageOf = (s) => W[surahLastW[s]].p;
function planStats() {
  const days = PLANS[plan.days], read = new Set();
  for (const k in log) if (k >= plan.start) for (const v of log[k].v) read.add(v);
  return days.map(([a, b], i) => {
    const g0 = VOFF[a], g1 = b < 114 ? VOFF[b + 1] : 6236; let c = 0;
    for (let g = g0; g < g1; g++) if (read.has(g)) c++;
    return { i, a, b, date: addDays(plan.start, i), p0: Q.sp[a - 1], p1: lastPageOf(b), pct: Math.round(c / (g1 - g0) * 100), done: !!plan.done[i] || c / (g1 - g0) >= 0.95 };
  });
}
function planHTML() {
  if (!plan.start) return `<div class="phead"><span>No plan running.</span><button class="btn" id="plGo">Start this plan today</button></div>` + planListHTML(null);
  const st = planStats(), t = dayKey(new Date()), ti = st.findIndex((x) => x.date === t);
  const doneN = st.filter((x) => x.done).length, dueN = st.filter((x) => x.date <= t).length, behind = Math.max(0, dueN - doneN);
  const next = st.find((x) => !x.done);
  let h = `<div class="phead"><span><b>${doneN} of ${st.length} days done.</b> ${ti >= 0 ? `Today is day ${ti + 1}.` : t < plan.start ? 'Starts ' + niceDate(plan.start) + '.' : 'Plan period has ended.'}${behind > 1 ? ` ${behind - (ti >= 0 && !st[ti].done ? 1 : 0)} day(s) behind.` : ''}</span>`;
  if (next) h += `<button class="btn" data-goday="${next.i}">Open ${next.date === t ? "today's" : 'next'} portion</button>`;
  h += `</div><div class="row"><button class="btn alt" id="plShift">Push remaining days back 1 day</button><button class="btn alt" id="plStop">Stop plan</button></div>`;
  return h + planListHTML(st, t);
}
const niceDate = (k) => new Date(k + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
function planListHTML(st, t) {
  const rows = (st || PLANS[plan.days].map(([a, b], i) => ({ i, a, b, p0: Q.sp[a - 1], p1: lastPageOf(b), pct: 0, done: false })));
  return '<div class="plist">' + rows.map((x) => {
    const mz = Object.keys(MANZIL).filter((s) => s >= x.a && s <= x.b).map((s) => 'منزل ' + arNum(MANZIL[s])).join(' · ');
    const name = x.a === x.b ? NAMES[x.a - 1] : `${NAMES[x.a - 1]} – ${NAMES[x.b - 1]}`;
    return `<div class="pday${x.date && x.date === t ? ' today' : ''}${x.done ? ' done' : ''}">
      <b>Day ${x.i + 1}</b><span>${name}<small>${x.date ? niceDate(x.date) + ' · ' : ''}pages ${PN(x.p0)}–${PN(x.p1)} (${x.p1 - x.p0 + 1})${mz ? ` · <span class="mzl">${mz}</span>` : ''}</small></span>
      <span>${st ? `<input type="checkbox" data-tick="${x.i}" ${x.done ? 'checked' : ''} aria-label="Day ${x.i + 1} done"> ` : ''}<button class="btn alt" data-goday="${x.i}" style="min-height:40px;padding:0 10px">Open</button></span>
      ${st ? `<div class="bar"><i style="width:${x.pct}%"></i></div>` : ''}</div>`;
  }).join('') + '</div>';
}
function savePlan() { store.set('plan', plan); }
function showPlan() {
  $('#plDays').innerHTML = Object.keys(PLANS).map((n) => `<option value="${n}" ${+n === plan.days ? 'selected' : ''}>${n} days${+n === 7 ? ' (the 7 manāzil)' : ''}</option>`).join('');
  $('#plStart').value = plan.start || dayKey(new Date());
  $('#plMarks').checked = plan.marks;
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  $('#mzStart').innerHTML = WD.map((w, i) => `<option value="${i}" ${i === plan.mzStart ? 'selected' : ''}>${w}</option>`).join('');

  $('#planBody').innerHTML = planHTML();
}
function openDay(i) {
  const [a] = PLANS[plan.days][i]; const k = sFirstW(a);
  page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); document.querySelectorAll('.sheet').forEach((x) => x.classList.remove('open'));
}

// ---------- reading timer (two-page view) ----------
let rtime = store.get('rtimer', { secs: 0, done: false });   // starts again each day (checked on every tick; the day's time stays in the log)
const hms = (t) => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
function timerTick() {
  if (rtime.d !== today()) rtime = { secs: 0, done: false, d: today() };   // a new day: start again from zero
  else if (rtime.done) rtime = { secs: 0, done: false, d: today() };          // the last schedule was finished: start a new count
  rtime.secs++; if (rtime.secs % 10 === 0) store.set('rtimer', rtime);
  showTimer();
}
// reading time totals from the daily log (the same figures as the statistics): today, last 7 days, this month, lifetime
let rtCache = { key: '', week: 0, month: 0, life: 0 };
function readTotals() {
  const td = today(), t0 = (log[td] && log[td].t) || 0;
  if (rtCache.key !== td + ':' + Object.keys(log).length) {         // the past days only change when the day changes
    const now = new Date(), wk = new Set(Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }));
    let week = 0, month = 0, life = 0;
    for (const k in log) { if (k === td) continue; const t = log[k].t || 0; life += t; if (wk.has(k)) week += t; if (k.slice(0, 7) === td.slice(0, 7)) month += t; }
    try { life += impSum().rec || 0; } catch (e) {}
    rtCache = { key: td + ':' + Object.keys(log).length, week, month, life };
  }
  return { day: t0, week: rtCache.week + t0, month: rtCache.month + t0, life: rtCache.life + t0 };
}
function showTimer() {
  const el = $('#mzSide .mzTimer'); if (!el) return;
  el.className = 'mzTimer' + (rtime.done ? ' done' : '');
  if (rtime.d !== today()) rtime = { secs: 0, done: false, d: today() };
  const T = readTotals();
  el.innerHTML = (rtime.done ? `Manzil done in<b>✓ ${hms(rtime.secs)}</b>` : `Reading time today<b>${hms(T.day)}</b>`);
}
// juz and page within the juz, from where you are reading
function juzInfo() {
  const k = ptr < E.length ? E[ptr] : W.length - 1, j = juzOfG(W[k].v), p = W[k].p, start = JUZ[j - 1][2];
  let end = NP;
  if (j < 30) { const np = JUZ[j][2], f = W[pageRange[np][0]]; end = f.s === JUZ[j][0] && f.a === JUZ[j][1] ? np - 1 : np; }
  return { j, n: p - start + 1, total: end - start + 1 };
}
function showJuz() {
  const el = $('#mzRail .mzJuz'); if (!el) return;
  const { j, n, total } = juzInfo(), f = n / total;
  const q = [0, 1, 2, 3].map((i) => { const a = f * 4 - i; return a >= 1 ? '<i class="f"></i>' : a > 0 ? `<i class="p" style="--qp:${Math.round(a * 100)}%"></i>` : '<i></i>'; }).join('');
  el.innerHTML = `Juz<b>${j}</b><span class="q">${q}</span>page ${n}`;
}

// portrait: the side bar's information along the bottom, under the controls — today's manzil and how much is done,
// the juz and page, the surah you are on and the next one, and a progress bar filling from right to left
function renderStrip() {
  const el = $('#mzStrip'); if (!el || !E.length) return;
  const R = railData(), curS = ptr < E.length ? W[E[ptr]].s : 0;
  const firstE = eOf[sFirstW(R.a)], lastE = R.b < 114 ? eOf[sFirstW(R.b + 1)] : E.length;
  const inRange = ptr >= firstE && ptr < lastE;
  if (inRange) R.done = Math.max(R.done, ptr - firstE);
  const pct = R.done / R.tot * 100, cur = inRange ? curS : (R.segs.find((x) => x.r < x.w) || R.segs[R.segs.length - 1]).s;
  const pos = inRange ? (ptr - firstE) / (lastE - firstE) * 100 : pct, nxt = cur < R.b ? cur + 1 : 0;
  const { j, n, total } = juzInfo(), fq = n / total;
  const q = [0, 1, 2, 3].map((i) => { const a = fq * 4 - i; return a >= 1 ? '<i class="f"></i>' : a > 0 ? `<i class="p" style="--qp:${Math.round(a * 100)}%"></i>` : '<i></i>'; }).join('');
  // time left at today's pace (or pages left until there is a pace)
  const left = R.tot - R.done, endP = lastPageOf(R.b);
  let pl; if (!left) pl = 0; else if (inRange) { const p = W[E[ptr]].p; pl = Math.max(1, endP - p + 1); } else pl = Math.max(1, Math.ceil(left / R.tot * (endP - Q.sp[R.a - 1] + 1)));
  const tl = !left ? 'Manzil done ✓' : (R.todayW >= 20 && R.secs >= 60) ? fmtMin(Math.max(60, Math.round(left / (R.todayW / R.secs)))) + ' left' : `${pl} page${pl === 1 ? '' : 's'} left`;
  if (document.body.classList.contains('mzInTop')) {
    const sb = $('#surBar'); if (sb) sb.innerHTML = `<div class="mzTB" title="Today's manzil"><div class="mzTBar"><i style="width:${Math.min(100, pct).toFixed(1)}%"></i><span style="right:${Math.min(100, Math.max(0, pos)).toFixed(1)}%"></span></div><span class="mzTT">${tl}</span></div>`;
    return;
  }
  el.innerHTML = `<div class="msRow"><span class="msMz"><b>منزل ${arNum(R.i + 1)}</b><span>${R.done >= R.tot ? 100 : Math.floor(pct)}%</span></span>
    <span class="msJuz">Juz <b>${j}</b><span class="q">${q}</span>page ${n}</span>
    <span class="msS" lang="ar">${AR[cur - 1] || ''}${nxt ? `<small>next</small><span class="nx">${AR[nxt - 1]}</span>` : ''}</span></div>
    <div class="msTrack"><i style="width:${Math.min(100, pct).toFixed(1)}%"></i><span class="msMark" style="right:${Math.min(100, Math.max(0, pos)).toFixed(1)}%"></span></div>`;
}

// ---------- today's manzil rail ----------
let VW = null, SW = null;                       // recitable words per verse / per surah
function railData() {
  if (!VW) { VW = new Uint16Array(6236); SW = new Uint32Array(115); for (const k of E) { VW[W[k].v]++; SW[W[k].s]++; } }
  const i = manzilWeek().today, [a, b] = PLANS[7][i], d = log[today()] || { t: 0, v: [] }, read = new Set(d.v);
  // started part-way through? everything before the first āyah recited today counts as read
  const g0 = VOFF[a], g1 = b < 114 ? VOFF[b + 1] : 6236; let mg = g1;
  for (const g of d.v) if (g >= g0 && g < g1 && g < mg) mg = g;
  if (mg === g1) mg = g0;                 // nothing recited yet today: assume nothing
  if (d.s != null && d.s > g0 && d.s < g1 && (d.v.length || listening)) mg = Math.max(mg, d.s);   // furthest place started from today
  const segs = []; let tot = 0, done = 0;
  for (let s = a; s <= b; s++) {
    let r = 0; for (let g = VOFF[s]; g < VOFF[s] + VC[s - 1]; g++) if (g < mg || read.has(g)) r += VW[g];
    segs.push({ s, w: SW[s], r }); tot += SW[s]; done += r;
  }
  let todayW = 0; for (const g of d.v) todayW += VW[g];
  return { i, a, b, segs, tot, done, todayW, secs: d.t };
}

// ---------- large tablets: a window on the left with al-Rāghib's explanations (مفردات ألفاظ القرآن), following the reading ----------
let GH = null, ghLast = '', ghTimer = 0;
// the meanings window shows "al-Sirāj fī bayān gharīb al-Qurʾān": each meaning is shown as printed in the book
function ghCheck() {
  const rail = $('#mzRail'), big = false && document.body.classList.contains('rail') && rail && rail.clientWidth >= 170 && innerHeight >= 520;
  document.body.classList.toggle('ghOn', !!big);
  if (big) ghLoad();
  clearInterval(ghTimer); if (big) { ghTimer = setInterval(ghUpdate, 250); ghLast = ''; ghUpdate(); }
}
function ghLoad() {
  if (GH) return; GH = {};
  fetch('data/siraj.json').then((r) => r.json()).then((j) => { j.byG = new Map(); j.e.forEach((x, i) => { if (!j.byG.has(x[0])) j.byG.set(x[0], []); j.byG.get(x[0]).push(i); }); GH = j; ghLast = ''; ghUpdate(); TF.last = ''; tfUpdate(); }).catch(() => { GH = null; });
}
// ---- tafseer mode (two-page view): the page opposite the one being recited or played shows the tafseer ----
const TFB = EDITION === 'school' ? [['en', 'The Qur’an in Modern English — Talal Itani'], ['usm', 'The Meanings of the Noble Qur’an — Mufti Taqi Usmani'], ['siraj', 'السراج في بيان غريب القرآن — al-Sirāj, with Lane’s Lexicon'], ['root', 'الجذور — Root word meanings (Quranic Arabic Corpus · Lane)']]
  : [['en', 'English translation — Talal Itani'], ['words', 'السراج في بيان غريب القرآن — al-Sirāj, Arabic only'], ['siraj', 'al-Sirāj with Lane’s Lexicon'], ['jal', 'تفسير الجلالين — Tafsīr al-Jalālayn'], ['irab', 'إعراب القرآن — al-Daʿʿās, Ḥumaydān & Qāsim'], ['asbab', 'أسباب النزول — al-Wāḥidī'], ['ahkam', 'أحكام الآيات — al-Suyūṭī, al-Iklīl'], ['jassas', 'أحكام القرآن — al-Jaṣṣāṣ'], ['root', 'الجذور — Root words (Quranic Arabic Corpus · Lane)']];
const TFB_AR = { root: 'الجذور', en: 'English', words: 'معاني الكلمات', siraj: 'السراج · Lane', jal: 'الجلالين' };
const tfIsSj = () => opt.tfBook === 'siraj' || opt.tfBook === 'words';
if (!TFB.some(([v]) => v === opt.tfBook)) opt.tfBook = 'en';
// the tafseer button opens the list of books beside it (not in the school version, which keeps one button press = on/off)
function tfMenu() {
  let m = $('#tfMenu'); if (m && m.classList.contains('open')) return tfMenuClose();
  if (!m) { m = document.createElement('div'); m.id = 'tfMenu'; document.body.appendChild(m);
    m.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); const v = b.dataset.v; tfMenuClose();
      if (v === 'off') { if (TF.on) tfToggle(); return; }
      opt.tfBook = v; store.set('opt', opt); const sel = $('#optTfBook'); if (sel) sel.value = v; TF.last = ''; if (TJ.on && typeof tjMode === 'function') tjMode(false);
      if (!TF.on) tfToggle(); else { tfLoad(); tfUpdate(); } }); }
  m.innerHTML = '<div class="tfMT">Tafseer · التفسير</div>' + TFB.map(([v, n]) => `<button data-v="${v}" class="${TF.on && opt.tfBook === v ? 'cur' : ''}"><b>${n.split(' — ')[0]}</b>${n.includes(' — ') ? `<small>${n.split(' — ')[1]}</small>` : ''}</button>`).join('') + (TF.on ? '<button data-v="off" class="off"><b>Turn tafseer off</b></button>' : '');
  m.classList.add('open');
  const r0 = $('#tfBtn').getBoundingClientRect(), r = r0.width ? r0 : { left: innerWidth / 2 + m.offsetWidth / 2 + 10, right: innerWidth / 2, top: innerHeight / 2, height: 0 }, w = m.offsetWidth, h = m.offsetHeight;   // chosen from More: in the middle
  let x = r.left - w - 10; if (x < 6) x = Math.min(innerWidth - w - 6, r.right + 10);
  m.style.left = Math.max(6, x) + 'px'; m.style.top = Math.max(6, Math.min(innerHeight - h - 6, r.top + r.height / 2 - h / 2)) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', tfMenuAway, true), 0);
}
function tfMenuAway(e) { if (!e.target.closest('#tfMenu') && !e.target.closest('#tfBtn')) tfMenuClose(); }
function tfMenuClose() { const m = $('#tfMenu'); if (m) m.classList.remove('open'); document.removeEventListener('pointerdown', tfMenuAway, true); }
const TF = { on: !!store.get('tfOn', false), en: null, last: '', page: -1 };
// dual-page view: the six buttons on the right sit level with the six on the left, row for row
function railAlign() {
  // both grids start level, but the right-hand one never rides up over the microphone / single-page button
  const L = document.querySelector('#mzRail .fsTools'), R = document.querySelector('#mzSide .rtGrid'), V = $('#fsView'), S = $('#mzSide'), RL = $('#mzRail');
  [L, R, V].forEach((e) => { if (e) e.style.transform = ''; });
  if (!L || !R || !S || !document.body.classList.contains('rail') || !document.body.classList.contains('full')) return true;
  const lr = L.getBoundingClientRect(), rr = R.getBoundingClientRect(); if (!lr.height || !rr.height) return RL.scrollHeight <= RL.clientHeight + 1 && S.scrollHeight <= S.clientHeight + 1;
  const g = Math.max(6, (parseFloat(getComputedStyle(document.body).getPropertyValue('--rb')) || 44) * .2);
  const mic = S.querySelector('#mic'), mb = mic && mic.getClientRects().length ? mic.getBoundingClientRect().bottom : S.getBoundingClientRect().top;
  const vis = V && V.getClientRects().length, vh = vis ? V.getBoundingClientRect().height : 0;
  const T = Math.max(lr.top, mb + g + (vis ? vh + g : 0));
  const dl = Math.round(T - lr.top), dr = Math.round(T - rr.top);
  if (dl > 1) L.style.transform = `translateY(${dl}px)`;
  if (Math.abs(dr) > 1) R.style.transform = `translateY(${dr}px)`;
  if (vis) {
    const vr = V.getBoundingClientRect(), sr = S.getBoundingClientRect(), dx = Math.round(sr.left + sr.width / 2 - (vr.left + vr.width / 2));
    V.style.transform = `translate(${dx}px,${Math.round(T - g - vh - vr.top)}px)`;
  }
  // does everything fit?
  const pr = RL.querySelector('.mzPray'), tm = S.querySelector('.mzTimer');
  let ok = RL.scrollHeight <= RL.clientHeight + 1 && S.scrollHeight <= S.clientHeight + 1;
  if (pr && pr.offsetHeight && lr.bottom + dl > pr.getBoundingClientRect().top - 3) ok = false;
  if (tm && tm.offsetHeight && rr.bottom + dr > tm.getBoundingClientRect().top - 3) ok = false;
  if (lr.left < RL.getBoundingClientRect().left + parseFloat(getComputedStyle(RL).paddingLeft) + 19 || rr.right > innerWidth - 2) ok = false;   // clear of the progress bar and the screen edge
  if (lr.bottom + dl > innerHeight - 2 || rr.bottom + dr > innerHeight - 2) ok = false;
  return ok;
}
// dual-page view: icons and side text grow with the screen, then shrink step by step until nothing overlaps
let railFitBusy = false;
function railFit() {
  const b = document.body; if (railFitBusy || !b.classList.contains('rail') || !b.classList.contains('full')) return;
  railFitBusy = true;
  try {
    const H = innerHeight, RLs = getComputedStyle($('#mzRail')), notch = Math.max(0, parseFloat(RLs.paddingLeft) - 8) + Math.max(0, parseFloat(getComputedStyle($('#mzSide')).paddingRight) - 6), bar = ($("#mzRail").clientWidth || 120) - notch;
    let rb = Math.max(30, Math.min(74, (bar - 46) / 2.25, H / 9.5)), rf = Math.max(.8, Math.min(1.7, H / 500, bar / 115));
    const key = `${innerWidth}x${H}|${Math.round(bar)}|${b.className.includes('tfOn') ? 1 : 0}`, M = store.get('railFit', {}), m = M[key];
    if (m) { b.style.setProperty('--rb', m[0] + 'px'); b.style.setProperty('--rf', m[1]); renderRail(); if (railAlign()) return; }
    for (let i = 0; i < 30; i++) {
      b.style.setProperty('--rb', rb.toFixed(1) + 'px'); b.style.setProperty('--rf', rf.toFixed(3));
      renderRail();
      if (railAlign()) { const k = Object.keys(M); if (k.length > 12) delete M[k[0]]; M[key] = [rb.toFixed(1), rf.toFixed(3)]; store.set('railFit', M); break; }
      if (rb <= 28 && rf <= .72) break;
      rb = Math.max(28, rb - 2); rf = Math.max(.72, rf - .03);
    }
  } finally { railFitBusy = false; }
}
(() => { let q = 0; const go = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; railAlign(); }); };
  addEventListener('resize', go); new MutationObserver(go).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (window.ResizeObserver) document.addEventListener('DOMContentLoaded', () => { const ro = new ResizeObserver(go); ['#mzRail', '#mzSide'].forEach((q) => { const e = $(q); if (e) ro.observe(e); }); });
  setInterval(go, 1500); })();
function tfPlace() { document.body.classList.toggle('onePg', shown.length < 2); const z = $('#mzTfSz'); if (z) { const want = TF.on && !TJ.on && shown.length > 1; if (z.hidden === want) { z.hidden = !want; if (want) { z.querySelector('input').value = store.get('tfSz', 100); z.querySelector('#tfSzV').textContent = store.get('tfSz', 100) + '%'; } } } const tj = $('#tjBtn'), mm0 = $('#mmBtn'); if (mm0 && tj && mm0.nextElementSibling !== tj) mm0.after(tj); const fx0 = $('#fxBtn'), fx = fx0 && fx0.closest('#mzRail') ? $('#fsMode') : fx0, b = $('#tfBtn'), an = $('#anBtn'), mm = $('#mmBtn'), il = $('#ilmBtn'); if (fx && b && fx.nextElementSibling !== b) fx.after(b); if (tj && il && tj.nextElementSibling !== il) tj.after(il); if (b && an && b.nextElementSibling !== an) b.after(an); if (an && mm && an.nextElementSibling !== mm) an.after(mm); if (b) { b.classList.toggle('no', !(shown.length > 1)); b.classList.toggle('on', TF.on); b.setAttribute('aria-pressed', TF.on ? 'true' : 'false'); } }
// swiping with the tafseer on: the Arabic pages stay on their sides and the English moves across
function tfUncovered() { const pg = TF.P && TF.P.parentElement && TF.P.parentElement.classList.contains('page') ? +TF.P.parentElement.dataset.p : 0; return pg ? shown.find((p) => p !== pg) : 0; }
function tfCanShift(d) { if ((!TF.on && !TJ.on) || shown.length < 2 || !TF.P || !TF.P.classList.contains('on')) return false; const u = tfUncovered(); return d > 0 ? u === shown[0] : u === shown[1]; }
function tfShift(d, fromX = 0) {
  const P = TF.P, oldR = P.getBoundingClientRect(), target = d > 0 ? shown[1] : shown[0];
  let playing = false; try { playing = !!(LS.on && PL && player.state().active); } catch (e) {}
  if (TJ.on) tjToPage(target); else if (playing) { TF.view = target; TF.viewG = lastPlayG; } else { ptr = firstEOnPage(target); lastHeardW = -1; paint(); }
  TF.g = -1; tfUpdate();
  const newR = P.getBoundingClientRect();
  if (Math.abs(newR.left - oldR.left) < 2) return;
  // a copy of the English slides over the spine to its new side; the Arabic underneath does not move
  const c = P.cloneNode(true); c.removeAttribute('id'); c.className = 'tfFly';
  Object.assign(c.style, { left: oldR.left + fromX + 'px', top: newR.top + 'px', width: newR.width + 'px', height: newR.height + 'px', fontSize: P.style.fontSize });
  document.body.appendChild(c); P.style.visibility = 'hidden';
  void c.offsetWidth;
  c.style.transition = 'left 420ms cubic-bezier(.25,.8,.25,1)'; c.style.left = newR.left + 'px';
  setTimeout(() => { c.remove(); P.style.visibility = ''; }, 440);
}
// ---- annotation: highlighter, pen and rubber on the pages; pinch to zoom while annotating ----
const ANN = store.get('ann', {});
const AN = { on: false, tool: 'pen', z: 1, tx: 0, ty: 0, undo: [], cur: null, ptrs: new Map(), pinch: null,
  set: Object.assign({ pen: { c: '#c0392b', w: 4, o: 1 }, hl: { c: '#ffe14d', w: 46, o: 0.4 }, er: { w: 34 } }, store.get('annSet', {})) };
const ANC = ['#c0392b', '#e67e22', '#ffe14d', '#2ecc71', '#1f5d43', '#3498db', '#1d3b8a', '#8e44ad', '#ff7eb6', '#000000'];
let annSaveT = 0;
const annKey = (p) => (opt.mushaf || '15') + ':' + p;
const annSave = () => { clearTimeout(annSaveT); annSaveT = setTimeout(() => store.set('ann', ANN), 300); };
function annPath(st) {
  const p = st.p; if (p.length < 4) return `M${p[0]} ${p[1]}l0.01 0`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${((p[i] + p[i + 2]) / 2).toFixed(1)} ${((p[i + 1] + p[i + 3]) / 2).toFixed(1)}`;
  return d + `L${p[p.length - 2]} ${p[p.length - 1]}`;
}
function annEl(st) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  e.setAttribute('d', annPath(st)); e.setAttribute('stroke', st.c); e.setAttribute('stroke-width', st.w); e.setAttribute('stroke-opacity', st.o);
  if (st.t === 'hl') e.setAttribute('class', 'hl'); return e;
}
function annSvg(pe) {
  let sv = pe.querySelector(':scope > svg.ann');
  if (!sv) { sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'ann'); sv.setAttribute('preserveAspectRatio', 'none'); pe.appendChild(sv); }
  const H = pe.id === 'tfPanel' ? Math.max(pe.scrollHeight, pe.clientHeight) : pe.offsetHeight, Wd = pe.id === 'tfPanel' ? pe.clientWidth : pe.offsetWidth;
  if (pe.id === 'tfPanel') sv.style.height = H + 'px';
  sv.setAttribute('viewBox', `0 0 1000 ${(1000 * H / Math.max(1, Wd)).toFixed(1)}`);
  return sv;
}
function annTf(P) {                                   // (re)draw the notes on the tafseer page after it is redrawn
  if (!P || !P.dataset.p) return;
  const L = ANN[annKey(P.dataset.p)], old = P.querySelector(':scope > svg.ann');
  if (!L || !L.length) { if (old) old.remove(); return; }
  const sv = annSvg(P); sv.textContent = ''; for (const st of L) sv.appendChild(annEl(st));
}
function annRender() {
  for (const pe of book.querySelectorAll('.page[data-p]')) {
    const L = ANN[annKey(pe.dataset.p)], old = pe.querySelector(':scope > svg.ann');
    if (!L || !L.length) { if (old) old.remove(); continue; }
    const sv = annSvg(pe); sv.textContent = ''; for (const st of L) sv.appendChild(annEl(st));
  }
  const P = TF.on && book.querySelector('.tfCover #tfPanel'); if (P) annTf(P);
}
function annPageAt(x, y) {
  for (const pe of book.querySelectorAll('.page[data-p]')) {
    const r = pe.getBoundingClientRect(); if (!(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) continue;
    if (pe.classList.contains('tfCover')) {          // the tafseer page: write on its text (it may scroll)
      const P = pe.querySelector('#tfPanel'); if (!P || !P.dataset.p) return null;
      const q = P.getBoundingClientRect(), z = q.width / Math.max(1, P.offsetWidth);
      return [P, { left: q.left, top: q.top - P.scrollTop * z, width: q.width, height: q.height }];
    }
    return [pe, r];
  }
  return null;
}
const annPt = (r, x, y) => [+((x - r.left) / r.width * 1000).toFixed(1), +((y - r.top) / r.width * 1000).toFixed(1)];
function annZoom() { book.style.transformOrigin = '0 0'; book.style.transform = AN.z === 1 && !AN.tx && !AN.ty ? '' : `translate(${AN.tx}px,${AN.ty}px) scale(${AN.z})`; }
function annZoomAt(z, cx, cy) {   // zoom about a screen point, keeping what is under it in place
  z = Math.min(5, Math.max(1, z)); const o = AN.base, Lx = (cx - o.left - AN.tx) / AN.z, Ly = (cy - o.top - AN.ty) / AN.z;
  AN.z = z; AN.tx = cx - o.left - Lx * z; AN.ty = cy - o.top - Ly * z;
  if (z === 1) { AN.tx = AN.ty = 0; }
  annZoom();
}
function annErase(pe, pt) {
  const key = annKey(pe.dataset.p), L = ANN[key]; if (!L) return;
  const rr = AN.set.er.w / 2; let hit = false;
  for (let i = L.length - 1; i >= 0; i--) {
    const st = L[i], lim = rr + st.w / 2; let near = false;
    for (let j = 0; j < st.p.length && !near; j += 2) { const dx = st.p[j] - pt[0], dy = st.p[j + 1] - pt[1]; if (dx * dx + dy * dy <= lim * lim) near = true; }
    if (near) { AN.undo.push({ key, op: 'del', st, i }); L.splice(i, 1); hit = true; }
  }
  if (hit) { annSave(); annRender(); }
}
function annDown(e) {
  e.preventDefault(); $('#annSurf').setPointerCapture && $('#annSurf').setPointerCapture(e.pointerId);
  AN.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (AN.ptrs.size === 2 || (e.pointerType === 'mouse' && e.button !== 0)) {          // two fingers (or right/middle mouse): zoom and move
    if (AN.cur && performance.now() - AN.cur.t0 < 400) { AN.cur.el.remove(); }       // a stroke just begun by the first finger is dropped
    else if (AN.cur) annEnd();
    AN.cur = null;
    const P = [...AN.ptrs.values()], m = P.length > 1 ? [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2] : P[0];
    AN.pinch = { d: P.length > 1 ? Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) : 0, z: AN.z, m, tx: AN.tx, ty: AN.ty };
    return;
  }
  if (AN.ptrs.size > 2) return;
  const hit = annPageAt(e.clientX, e.clientY); if (!hit) return;
  const [pe, r] = hit, pt = annPt(r, e.clientX, e.clientY);
  if (AN.tool === 'er') { AN.cur = { er: true, pe, r }; annErase(pe, pt); return; }
  const S = AN.set[AN.tool], st = { t: AN.tool, c: S.c, w: S.w, o: S.o, p: pt };
  const el = annEl(st); annSvg(pe).appendChild(el);
  AN.cur = { pe, r, st, el, t0: performance.now() };
}
function annMove(e) {
  if (!AN.ptrs.has(e.pointerId)) return; e.preventDefault();
  AN.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (AN.pinch) {
    const P = [...AN.ptrs.values()], q = AN.pinch;
    if (P.length > 1) {
      const m = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], dd = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]);
      AN.z = q.z; AN.tx = q.tx + (m[0] - q.m[0]); AN.ty = q.ty + (m[1] - q.m[1]); annZoomAt(q.z * dd / Math.max(20, q.d), m[0], m[1]);
    } else { AN.tx = q.tx + (P[0][0] - q.m[0]); AN.ty = q.ty + (P[0][1] - q.m[1]); annZoom(); }
    return;
  }
  const c = AN.cur; if (!c) return;
  const r = c.pe.getBoundingClientRect(), pt = annPt(r, e.clientX, e.clientY);
  if (c.er) return annErase(c.pe, pt);
  const p = c.st.p, lx = p[p.length - 2], ly = p[p.length - 1];
  if (Math.hypot(pt[0] - lx, pt[1] - ly) < 1.2) return;
  p.push(pt[0], pt[1]);
  if (!c.raf) c.raf = requestAnimationFrame(() => { c.raf = 0; c.el.setAttribute('d', annPath(c.st)); });
}
function annEnd() {
  const c = AN.cur; AN.cur = null; if (!c || c.er) return;
  c.el.setAttribute('d', annPath(c.st));
  const key = annKey(c.pe.dataset.p); (ANN[key] || (ANN[key] = [])).push(c.st); AN.undo.push({ key, op: 'add', st: c.st }); annSave();
}
function annUp(e) {
  AN.ptrs.delete(e.pointerId);
  if (AN.pinch) { if (AN.ptrs.size === 0) AN.pinch = null; else { const P = [...AN.ptrs.values()]; AN.pinch = { d: 0, z: AN.z, m: P[0], tx: AN.tx, ty: AN.ty }; } return; }
  annEnd();
}
function annUndo() {
  const u = AN.undo.pop(); if (!u) return toast('Nothing to undo');
  const L = ANN[u.key] || (ANN[u.key] = []);
  if (u.op === 'add') { const i = L.lastIndexOf(u.st); if (i >= 0) L.splice(i, 1); } else L.splice(Math.min(u.i, L.length), 0, u.st);
  annSave(); annRender();
}
function annTools() {
  let t = $('#annTools'); if (t) return t;
  t = document.createElement('div'); t.id = 'annTools';
  const I = { hl: '<path d="M14.5 4.5l5 5-8 8H6.5v-5z"/><path d="M4 21h9" stroke-width="4" class="sw"/>', pen: '<path d="M15.5 4.5l4 4L9 19l-5 1 1-5z"/><path d="M13.5 6.5l4 4"/>', er: '<path d="M8.5 19.5h11"/><path d="M4.5 15.5l9-9 6 6-7 7h-4z"/><path d="M9 11l6 6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', fit: '<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8M8.5 11h5"/>', done: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' };
  const L = { hl: 'Highlighter', pen: 'Pen', er: 'Rubber', undo: 'Undo', fit: 'Zoom out', done: 'Done' };
  t.innerHTML = Object.keys(I).map((k) => `<button data-at="${k}" title="${L[k]}${'hl pen er'.includes(k) ? ' — long-press for colour, width and opacity' : ''}" aria-label="${L[k]}"><svg viewBox="0 0 24 24">${I[k]}</svg><i></i></button>`).join('');
  document.body.appendChild(t);
  let lp = 0, lpd = false;
  t.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-at]'); if (!b || !'hl pen er'.includes(b.dataset.at)) return; lpd = false; clearTimeout(lp); lp = setTimeout(() => { lpd = true; annTool(b.dataset.at); annPop(b); }, 480); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => t.addEventListener(ev, () => clearTimeout(lp)));
  t.addEventListener('contextmenu', (e) => { e.preventDefault(); const b = e.target.closest('[data-at]'); if (b && 'hl pen er'.includes(b.dataset.at)) { lpd = true; annTool(b.dataset.at); annPop(b); } });
  t.addEventListener('click', (e) => {
    const b = e.target.closest('[data-at]'); if (!b) return; if (lpd) { lpd = false; return; }
    const k = b.dataset.at;
    if (k === 'done') return annMode(false);
    if (k === 'undo') return annUndo();
    if (k === 'fit') { AN.z = 1; AN.tx = AN.ty = 0; book.style.transition = 'transform .25s ease'; annZoom(); setTimeout(() => (book.style.transition = ''), 260); return; }
    annTool(k);
  });
  return t;
}
function annTool(k) {
  AN.tool = k;
  const t = annTools();
  t.querySelectorAll('[data-at]').forEach((b) => { b.classList.toggle('on', b.dataset.at === k); const s = AN.set[b.dataset.at]; if (s && s.c) b.style.setProperty('--tc', s.c); });
}
function annPop(btn) {
  let p = $('#annPop'); if (!p) { p = document.createElement('div'); p.id = 'annPop'; document.body.appendChild(p); }
  const k = btn.dataset.at, S = AN.set[k], name = { hl: 'Highlighter', pen: 'Pen', er: 'Rubber' }[k];
  const wr = k === 'hl' ? [10, 90] : k === 'pen' ? [1, 16] : [10, 120];
  p.innerHTML = `<b>${name}</b>` + (S.c ? `<div class="apC">${ANC.map((c) => `<button data-c="${c}" style="background:${c}"${c === S.c ? ' class="on"' : ''}></button>`).join('')}</div>` : '') +
    `<label>Width <input type="range" id="apW" min="${wr[0]}" max="${wr[1]}" step="1" value="${S.w}"></label>` +
    (S.o != null ? `<label>Opacity <input type="range" id="apO" min="0.1" max="1" step="0.05" value="${S.o}"></label>` : '') +
    `<div class="apPrev"><svg viewBox="0 0 200 60"><path d="M15 40 Q60 5 100 30 T185 25" fill="none" stroke-linecap="round"/></svg></div>`;
  const prev = () => { const pa = p.querySelector('.apPrev path'); pa.setAttribute('stroke', S.c || '#999'); pa.setAttribute('stroke-width', Math.max(1, S.w * 0.6)); pa.setAttribute('stroke-opacity', S.o == null ? 0.35 : S.o); pa.setAttribute('stroke-dasharray', k === 'er' ? '4 6' : ''); };
  prev();
  const save = () => { store.set('annSet', AN.set); annTool(AN.tool); prev(); };
  p.onclick = (e) => { const c = e.target.closest('[data-c]'); if (c) { S.c = c.dataset.c; p.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x === c)); save(); } e.stopPropagation(); };
  p.querySelector('#apW').oninput = (e) => { S.w = +e.target.value; save(); };
  if (p.querySelector('#apO')) p.querySelector('#apO').oninput = (e) => { S.o = +e.target.value; save(); };
  const r = btn.getBoundingClientRect(); p.classList.add('on');
  const pw = p.offsetWidth, ph = p.offsetHeight;
  p.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left - pw - 12)) + 'px'; p.style.top = Math.max(8, Math.min(innerHeight - ph - 8, r.top + r.height / 2 - ph / 2)) + 'px';
  setTimeout(() => { const close = (e) => { if (!p.contains(e.target)) { p.classList.remove('on'); removeEventListener('pointerdown', close, true); } }; addEventListener('pointerdown', close, true); }, 0);
}
function annMode(on) {
  if (on === AN.on) return; AN.on = on;
  document.body.classList.toggle('annot', on); $('#anBtn').classList.toggle('on', on);
  const t = annTools();
  if (on) {
    if (listening) { try { stopListening(); } catch (e) {} }
    AN.z = 1; AN.tx = AN.ty = 0; book.style.transform = ''; AN.base = book.getBoundingClientRect(); AN.undo = [];
    let sf = $('#annSurf'); if (!sf) {
      sf = document.createElement('div'); sf.id = 'annSurf'; document.body.appendChild(sf);
      sf.addEventListener('pointerdown', annDown); sf.addEventListener('pointermove', annMove); sf.addEventListener('pointerup', annUp); sf.addEventListener('pointercancel', annUp);
      sf.addEventListener('wheel', (e) => { e.preventDefault(); annZoomAt(AN.z * Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY); }, { passive: false });
      sf.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    const side = $('#mzSide'), sr = document.body.classList.contains('rail') && side ? side.getBoundingClientRect() : null;
    t.style.width = sr ? sr.width + 'px' : '';
    annTool(AN.tool);
    toast('Annotate: one finger writes · two fingers pinch to zoom and move · long-press a tool for its settings');
  } else {
    AN.ptrs.clear(); AN.pinch = null; if (AN.cur) annEnd();
    book.style.transition = 'transform .25s ease'; AN.z = 1; AN.tx = AN.ty = 0; annZoom(); setTimeout(() => (book.style.transition = ''), 260);
    const p = $('#annPop'); if (p) p.classList.remove('on');
  }
}

// ================= ʿIlm mode (علم): the spread gets smaller, leaving room for your own notes all round it =================
// Notes are boxes you can move and resize: typed (paste works, with links to any āyah) or handwritten (stylus or finger).
// Tapping a word gives its breakdown from the word-study books (al-Sirāj with Lane’s Arabic-English Lexicon; more books can be added to ILM_BOOKS).
const ILM = { z: 1, tx: 0, ty: 0, pz: null, on: false, tool: 'read', s: store.get('ilmS', 70) / 100, N: store.get('ilmN', {}), sel: null, ink: null, inkT: 0, pen: false, range: null,
  set: Object.assign({ c: '#1d3b8a', w: 3, hl: false }, store.get('ilmSet', {})) };
const ILMC = ['#1d3b8a', '#000000', '#c0392b', '#1f5d43', '#8e44ad', '#e67e22', '#ffe14d', '#2ecc71'];
const ilmKey = () => (opt.mushaf || '15') + ':' + shown.join('-');
const ilmList = () => ILM.N[ilmKey()] || (ILM.N[ilmKey()] = []);
let ilmSaveT = 0; const ilmSave = () => { clearTimeout(ilmSaveT); ilmSaveT = setTimeout(() => { for (const k in ILM.N) if (!ILM.N[k].length) delete ILM.N[k]; store.set('ilmN', ILM.N); }, 400); };
const ilmEsc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ilmNorm = (t) => String(t || '').normalize('NFKD').replace(/[ً-ٰٟۖ-ۭـؐ-ؚ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي]/g, '');
function ilmRef(g) { const s = sOfG(g), a = g - VOFF[s] + 1; return `${NAMES[s - 1]} ${s}:${a}`; }
function ilmLinkHTML(g) { const s = sOfG(g), a = g - VOFF[s] + 1; return `<a class="qlink" data-g="${g}" contenteditable="false"><span lang="ar">${AR[s - 1]} ${arNum(a)}</span> ${NAMES[s - 1]} ${s}:${a}</a>&nbsp;`; }
function ilmBackBtn() { let b = $('#ilmBack'); if (!b) { b = document.createElement('button'); b.id = 'ilmBack'; document.body.appendChild(b); b.onclick = () => { const r = ILM.back; ILM.back = null; b.hidden = true; if (r) { page = r; render(); } }; } b.hidden = !ILM.back || !ILM.on; if (ILM.back) { b.innerHTML = `<span>↩</span>Back to<br>the notes<small>page ${ILM.back}</small>`; ilmBackPlace(); } }
function ilmBackPlace() { const b = $('#ilmBack'); if (!b || b.hidden) return; const r = book.getBoundingClientRect(), bw = b.offsetWidth || 90; b.style.left = Math.max(4, r.left - bw - 10) + 'px'; b.style.top = Math.max(6, r.top + r.height / 2 - (b.offsetHeight || 60) / 2) + 'px'; }
function ilmGo(g) { const k = firstK(g); if (k < 0) return; const p = W[k].p; if (!shown.includes(p)) { ILM.back = shown[0]; ilmBackBtn(); } if (!shown.includes(p)) { page = p; render(); } toast(ilmRef(g)); setTimeout(() => { SELR = [g, g]; paint(); setTimeout(() => { if (SELR && SELR[0] === g && SELR[1] === g && !$('#selBar.on')) { SELR = null; paint(); } }, 2500); }, 350); }

// ---- the books a tapped word is looked up in (add more here) ----
const laneHTML = (t, full) => { let h = ilmEsc(t).replace(/([\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[ \u00A0]+[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/g, '<span lang="ar" dir="rtl">$1</span>'); return full ? h.replace(/ ◦ /g, '<br><span class="laneS">◦</span> ') : h; };
const ILM_BOOKS = [
  { id: 'siraj', ar: 'السراج في بيان غريب القرآن', en: 'al-Sirāj · Lane’s Lexicon', html(k) {
    if (!GH || !GH.byG) { ghLoad(); return '<div class="ilmNo">Loading…</div>'; }
    const sk = (t) => ilmNorm(t).replace(/[اءى]/g, ''), g = W[k].v, ids = GH.byG.get(g) || [], me = sk(W[k].n), hit = [], rest = [];   // (the mushaf often drops an alif: متشبها = متشابها)
    for (const i of ids) { const e = GH.e[i], toks = e[1].split(/\s+/).map(sk); (toks.some((x) => x && me && (x === me || x.includes(me) || (me.includes(x) && x.length > 2))) ? hit : rest).push(e); }
    const one = (e, big) => {
      const [, word, mean, root, hw, en, full] = e, hp = hw ? hw.split(' | ') : [], ep = (full || en || '').split(' | ');
      return `<div class="ilmE${big ? ' big' : ''}"><div class="ilmEA" dir="rtl" lang="ar"><span class="w">${ilmEsc(word)}</span> : <span class="m">${ilmEsc(mean)}</span>${root ? ` <span class="r">(${ilmEsc(root)})</span>` : ''}</div>` +
        (big && hp.length ? `<div class="ilmEH" dir="ltr">${hp.map((x, j) => `<div class="laneE"><b>${laneHTML(x)}</b>${ep[j] ? '<div>' + laneHTML(ep[j], true) + '</div>' : ''}</div>`).join('')}<div class="laneSrc">E. W. Lane, An Arabic-English Lexicon</div></div>` : '') + '</div>';
    };
    let h = hit.length ? hit.map((e) => one(e, true)).join('') : '<div class="ilmNo">This word is not explained in al-Sirāj.</div>';
    if (rest.length) h += `<div class="ilmMore">Other words of this āyah in al-Sirāj</div>` + rest.map((e) => one(e, false)).join('');
    return h;
  } },
];
// ---- ʿIlm › Roots: tap a word for its full root breakdown, from the al-nuqta.com public API (cached on the device) ----
const NQ = 'https://al-nuqta.com/api/v1';
async function nqGet(path) {
  const key = 'nq:' + path; try { const c = localStorage.getItem(key); if (c) return JSON.parse(c); } catch (e) {}
  // the apps fetch it through their own native side (their cross-origin isolation blocks a direct call); a plain browser calls it directly
  let j = null;
  if (nqGet.local !== false) { try { const r = await fetch('nq' + path); if ((r.headers.get('content-type') || '').includes('json')) { j = await r.json(); nqGet.local = true; } else nqGet.local = false; } catch (e) { nqGet.local = false; } }
  if (!j) { const r = await fetch(NQ + path, { mode: 'cors' }); j = await r.json(); }
  if (!j || !j.ok) throw Error((j && j.error && j.error.message) || 'not found');
  try { localStorage.setItem(key, JSON.stringify(j.data)); } catch (e) {}
  return j.data;
}
// Root words: the Quranic Arabic Corpus morphology (root, lemma and parts of every word) is kept in the app (data/qac.json),
// with the meaning of the root from Lane's Lexicon (al-Sirāj); al-nuqta.com adds AI meanings when it can be reached
let QAC = null;
const qacLoad = () => QAC || (QAC = fetch('data/qac.json').then((r) => r.json()).catch((e) => { QAC = null; throw e; }));
const QPOS = { N: 'noun', PN: 'proper noun', ADJ: 'adjective', V: 'verb', PRON: 'pronoun', DEM: 'demonstrative', REL: 'relative pronoun', T: 'time adverb', LOC: 'place adverb',
  P: 'preposition', DET: 'the (al-)', CONJ: 'conjunction', SUB: 'subordinating particle', ACC: 'particle of emphasis (inna)', AMD: 'amendment particle', ANS: 'answer particle', AVR: 'aversion particle', CAUS: 'particle of cause',
  CERT: 'particle of certainty', COND: 'conditional particle', EQ: 'equalization particle', EXH: 'exhortation particle', EXL: 'explanation particle', EXP: 'exceptive particle', FUT: 'future particle', INC: 'inceptive particle',
  INT: 'particle of interpretation', INTG: 'question particle', NEG: 'negative particle', PREV: 'preventive particle', PRO: 'prohibition particle', REM: 'resumption particle', RES: 'restriction particle', RET: 'retraction particle',
  RSLT: 'result particle', SUP: 'supplemental particle', SUR: 'surprise particle', VOC: 'vocative particle', INL: 'Qur’anic initials', EMPH: 'emphatic lām', IMPV: 'imperative', PRP: 'purpose lām', IMPN: 'verbal noun of command', NV: 'verbal noun of command', ATT: 'attention particle', COM: 'comitative', CIRC: 'circumstantial', STEM: '' };
const QF = { PERF: 'past', IMPF: 'present', IMPV: 'command', PASS: 'passive', NOM: 'nominative', ACC: 'accusative', GEN: 'genitive', VN: 'verbal noun', 'ACT': 'active', PCPL: 'participle', INDEF: 'indefinite', DEF: 'definite', SUBJ: 'subjunctive', JUS: 'jussive' };
function qacSeg(t) {
  const [form, pos, f] = t.split(':'), fs = f ? f.split(',') : [];
  const kind = fs.map((x) => QPOS[x]).find((x) => x) || QPOS[pos] || pos;
  const pref = fs.includes('PREF') ? 'prefix' : fs.includes('SUFF') ? 'suffix' : '';
  const more = fs.filter((x) => QF[x] || /^(?=..)[123]?[MF]?[SDP]$/.test(x) || /^VF=/.test(x)).map((x) => QF[x] || (/^VF=/.test(x) ? 'form ' + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][+x.slice(3)] : x.replace(/^([123])?([MF])?([SDP])$/, (m, p, g, n) => [p && ['', '1st', '2nd', '3rd'][p] + ' pers.', g && (g === 'M' ? 'masc.' : 'fem.'), n && ({ S: 'singular', D: 'dual', P: 'plural' })[n]].filter(Boolean).join(' '))));
  return [form, [pref, kind].filter(Boolean).join(' '), [...new Set(more)].join(', ')];
}
function rootHTML(k) {
  const id = 'nqR' + k; setTimeout(() => rootFill(k, id), 0);
  return `<div id="${id}" class="nq"><div class="ilmNo">Looking up the root…</div></div>`;
}
async function rootFill(k, id) {
  const box = () => document.getElementById(id), w = W[k], E = ilmEsc, g = VOFF[w.s] + w.a - 1;
  let q; try { q = await qacLoad(); } catch (e) { if (box()) box().innerHTML = '<div class="ilmNo">The root data could not be opened.</div>'; return; }
  const wd = (q.A[g] || [])[w.i - 1]; if (!wd) { if (box()) box().innerHTML = '<div class="ilmNo">No breakdown for this word.</div>'; return; }
  const [ri, li, segs] = wd, root = ri >= 0 ? q.R[ri] : '', lemma = li >= 0 ? q.L[li] : '';
  const SG = segs.split(';').map(qacSeg), wordAr = SG.map((x) => x[0]).join('');
  let h = '';
  if (root) {
    // every word from this root in the Qur'an
    const occ = [], lemN = new Map(); let n = 0;
    q.A.forEach((ws, gg) => ws.forEach((x, wi) => { if (x[0] === ri) { n++; const L = q.L[x[1]] || ''; lemN.set(L, (lemN.get(L) || 0) + 1); occ.push([gg, wi]); } }));
    h += `<div class="nqRoot"><span lang="ar" dir="rtl">${E([...root].join(' '))}</span><small>${n} time${n > 1 ? 's' : ''} in the Qur'an · ${lemN.size} word${lemN.size > 1 ? 's' : ''} from this root</small></div>`;
    const ln = q.lane[ri];
    h += `<div class="nqSec"><b>Meaning of the root</b>${ln ? `<p><span lang="ar" class="nqL">${laneHTML(ln[0].replace(/ · Lane p\. \d+$/, ''))}</span></p><p class="nqBig" dir="ltr">${laneHTML(ln[1])}</p><p class="nqF">Lane’s Lexicon${(ln[0].match(/Lane p\. \d+/) || [''])[0] ? ', ' + ln[0].match(/Lane p\. \d+/)[0].replace('Lane ', '') : ''}</p>` : ''}<div class="nqAi"></div>${ln ? '' : '<p class="nqF nqAiNo">Not in the word books kept in the app.</p>'}</div>`;
    h += `<div class="nqSec"><b>This word</b>${lemma ? `<p>Dictionary form: <span lang="ar" class="nqL">${E(lemma)}</span></p>` : ''}<div class="nqWAi"></div><div class="nqSegs">${SG.map((x) => `<span class="nqSeg"><b lang="ar">${E(x[0])}</b> ${E(x[1])}${x[2] ? ` <i>${E(x[2])}</i>` : ''}</span>`).join('')}</div></div>`;
    h += `<div class="nqSec"><b>Words from this root in the Qur'an</b><div class="nqLems">${[...lemN].sort((a, b) => b[1] - a[1]).map(([l, c]) => `<span lang="ar">${E(l)} <small>×${c}</small></span>`).join('')}</div></div>`;
    const en = (TF.en && Array.isArray(TF.en)) ? TF.en : (TR.en && Array.isArray(TR.en) ? TR.en : null);
    const others = occ.filter(([gg]) => gg !== g), MAX = 60;
    h += `<div class="nqSec"><b>Elsewhere in the Qur'an (${others.length})</b>${others.slice(0, MAX).map(([gg, wi]) => { const s = sOfG(gg), a = gg - VOFF[s] + 1, x = q.A[gg][wi];
      return `<a class="nqOcc" data-g="${gg}"><span class="nqRef">${NAMES[s - 1]} ${s}:${a}</span><span lang="ar" dir="rtl">${E(x[2].split(';').map((t) => t.split(':')[0]).join(''))}</span>${en && en[s - 1] ? `<small>${E(en[s - 1][a - 1] || '')}</small>` : ''}</a>`; }).join('')}${others.length > MAX ? `<p class="nqF">… and ${others.length - MAX} more</p>` : ''}</div>`;
  } else {
    h += `<div class="ilmNo">${E(wordAr)} has no root — it is a particle${SG.some((x) => /proper/.test(x[1])) ? ' or a name' : ''}.</div>`;
    h += `<div class="nqSec"><b>This word</b>${lemma ? `<p>Dictionary form: <span lang="ar" class="nqL">${E(lemma)}</span></p>` : ''}<div class="nqSegs">${SG.map((x) => `<span class="nqSeg"><b lang="ar">${E(x[0])}</b> ${E(x[1])}${x[2] ? ` <i>${E(x[2])}</i>` : ''}</span>`).join('')}</div></div>`;
  }
  h += '<div class="laneSrc">Quranic Arabic Corpus (corpus.quran.com) morphology · Lane’s Lexicon · al-nuqta.com AI meanings when online</div>';
  if (!box()) return; box().innerHTML = h;
  if (!TF.en && !TR.en) { try { trLoad(); } catch (e) {} }
  // extras from al-nuqta.com when it can be reached (kept on the device after the first time)
  try {
    const d = await nqGet(`/words/${w.s}:${w.a}/${w.i}`), b = box(); if (!b) return; const am = d.ai_meaning || {};
    if (am.meaning_short || d.conventional_gloss) { const x = b.querySelector('.nqWAi'); if (x) x.innerHTML = `<p class="nqBig">${E(am.meaning_short || d.conventional_gloss)}</p>${am.meaning_detailed ? `<p>${E(am.meaning_detailed)}</p>` : ''}`; }
    if (d.root_buckwalter) { const R = await nqGet('/roots/' + encodeURIComponent(d.root_buckwalter)), x = b.querySelector('.nqAi');
      if (x && R && R.primary_meaning) { x.innerHTML = `<p class="nqBig">${E(R.primary_meaning)}</p>${R.detailed_meaning ? `<p>${E(R.detailed_meaning)}</p>` : ''}<p class="nqF">al-nuqta.com (AI — may need checking)</p>`; const no = b.querySelector('.nqAiNo'); if (no) no.remove(); } }
  } catch (e) {}
}
document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('.nqOcc'); if (a) ilmGo(+a.dataset.g); });
function ilmWord(k) {
  let c = $('#ilmWord'); if (!c) { c = document.createElement('div'); c.id = 'ilmWord'; document.body.appendChild(c); c.addEventListener('click', (e) => { if (e.target.closest('.ilmWX')) { c.hidden = true; ILM.wk = -1; } }); }
  ILM.wk = k; const w = W[k], other = shown.find((p) => p !== w.p) || 0;
  const pe = other && book.querySelector(`.page[data-p="${other}"]`), r = pe ? pe.getBoundingClientRect() : null, L = $('#ilmLayer').getBoundingClientRect();
  const box = r || { left: L.left + L.width * 0.55, top: L.top + 10, width: L.width * 0.43, height: L.height - 20 }, [x0, y0] = ilmUnz(box.left, box.top);
  Object.assign(c.style, { left: x0 + 'px', top: y0 + 'px', width: box.width / ILM.z + 'px', height: box.height / ILM.z + 'px' });
  c.innerHTML = `<div class="ilmWH"><button class="ilmWX" aria-label="Close">✕</button><span class="ilmWR">${ilmRef(w.v)}</span><span class="ilmWW" lang="ar">${ilmEsc(w.n)}</span></div>` +
    ILM_BOOKS.map((b) => `<section><h4><span lang="ar">${b.ar}</span> <small>${b.en}</small></h4>${b.html(k)}</section>`).join('');
  c.hidden = false; c.scrollTop = 0; ilmZApply();
  try { SELR = null; for (const el of book.querySelectorAll('.ilmHit')) el.classList.remove('ilmHit'); const we = book.querySelector(`.w[data-k="${k}"]`); if (we) we.classList.add('ilmHit'); } catch (e) {}
}

function ilmZEls() { return [book, $('#ilmLayer'), $('#ilmWord'), $('#ilmBook')].filter(Boolean); }
function ilmZApply() {
  for (const el of ilmZEls()) {
    if (ILM.z === 1 && !ILM.tx && !ILM.ty) { el.style.transform = ''; el.style.transformOrigin = ''; continue; }
    el.style.transform = 'none'; const r = el.getBoundingClientRect();
    el.style.transformOrigin = `${-r.left}px ${-r.top}px`; el.style.transform = `translate(${ILM.tx}px,${ILM.ty}px) scale(${ILM.z})`;
  }
}
function ilmZoomAt(z, cx, cy, from) {
  const q = from || { z: ILM.z, tx: ILM.tx, ty: ILM.ty, m: [cx, cy] };
  z = Math.min(3, Math.max(1, z)); const px = (q.m[0] - q.tx) / q.z, py = (q.m[1] - q.ty) / q.z;
  ILM.z = z; ILM.tx = cx - z * px; ILM.ty = cy - z * py; if (z === 1) ILM.tx = ILM.ty = 0; ilmZApply();
}
const ilmUnz = (x, y) => [(x - ILM.tx) / ILM.z, (y - ILM.ty) / ILM.z];   // a point on screen → where it is on the unzoomed book
// ---- layout: the smaller spread, the notes layer around it, the side bars ----
function ilmLayout() {
  const Ly = $('#ilmLayer'); if (!Ly) return;
  const rail = document.body.classList.contains('rail'), a = rail ? $('#mzRail').getBoundingClientRect().right : 0, b = rail ? $('#mzSide').getBoundingClientRect().left : innerWidth;
  Object.assign(Ly.style, { left: a + 'px', width: Math.max(0, b - a) + 'px' }); const Bk = $('#ilmBook'); if (Bk) Object.assign(Bk.style, { left: a + 'px', width: Math.max(0, b - a) + 'px' }); const wp = Math.max(0, (b - a) / 2 - 8); document.body.style.setProperty('--ilmS1', (wp * 0.03).toFixed(1) + 'px'); document.body.style.setProperty('--ilmS2', (wp * 0.08).toFixed(1) + 'px');
  ilmZApply(); if (ILM.on) { ilmDrawLines(); setTimeout(ilmBackPlace, 0); }
  if (ILM.on && ILM.wk >= 0 && !$('#ilmWord').hidden) ilmWord(ILM.wk);
}
function ilmRender() {
  const Ly = $('#ilmLayer'); if (!Ly) return;
  Ly.querySelectorAll('.ilmN').forEach((n) => n.remove()); ILM.sel = null;
  if (!ILM.on) return;
  for (const n of ilmList()) Ly.appendChild(ilmNoteEl(n));
}
function ilmNoteEl(n) {
  const d = document.createElement('div'); d.className = 'ilmN ' + n.t; d.dataset.id = n.id;
  Object.assign(d.style, { left: n.x * 100 + '%', top: n.y * 100 + '%', width: n.w * 100 + '%', height: n.t === 'text' ? 'auto' : n.h * 100 + '%', minHeight: n.t === 'text' ? n.h * 100 + '%' : '' });   // typed notes grow with their text
  if (n.t === 'text') d.style.transform = `rotate(${ilmPhi(n)}deg)`;
  if (n.fs) d.style.fontSize = n.fs + 'em';
  d.innerHTML = '<div class="ilmBar"><span class="mv" title="Move">⠿</span><span class="ilmBT">' + (n.t === 'ink' ? 'Handwriting' : 'Note') + '</span>' + (n.t === 'text' ? '<button class="fsz" data-f="-1" title="Smaller text">A−</button><button class="fsz" data-f="1" title="Bigger text">A+</button>' : '') + '<button class="del" title="Delete">✕</button></div>' +
    (n.t === 'text' ? `<div class="ilmBody" contenteditable="true" spellcheck="false">${n.html || ''}</div>`
      : `<svg class="ilmBody" viewBox="0 0 ${n.vb[0]} ${n.vb[1]}" preserveAspectRatio="none">${n.s.map((s) => `<path d="${annPath({ p: s.p })}" stroke="${s.c}" stroke-width="${s.w}" stroke-opacity="${s.o}" ${s.o < 1 ? 'class="hl"' : ''}/>`).join('')}</svg>`) +
    '<div class="ilmGrip" title="Resize"></div>';
  return d;
}
const ilmFind = (id) => ilmList().find((n) => n.id === id);
function ilmSelect(el) {
  const old = ILM.sel; if (old && old !== el && old.classList.contains('text') && !old.querySelector('.ilmBody').textContent.trim() && !old.querySelector('.ilmBody a')) { const L = ilmList(), i = L.findIndex((n) => n.id === old.dataset.id); if (i >= 0) L.splice(i, 1); old.remove(); ilmSave(); }
  const Ly = $('#ilmLayer'); Ly.querySelectorAll('.ilmN.sel').forEach((x) => x !== el && x.classList.remove('sel')); ILM.sel = el; if (el) el.classList.add('sel'); }
function ilmNewText(x, y, html) {
  const Ly = $('#ilmLayer'), R = Ly.getBoundingClientRect();
  const n = { id: 'n' + Date.now().toString(36), t: 'text', x: Math.min(0.75, Math.max(0, (x - R.left) / R.width)), y: Math.min(0.8, Math.max(0, (y - R.top) / R.height)), w: 0.24, h: 0.2, html: html || '' };
  ilmSnap(n); ilmList().push(n); ilmSave(); const el = ilmNoteEl(n); Ly.appendChild(el); ilmSelect(el);
  const b = el.querySelector('.ilmBody'); setTimeout(() => { b.focus(); const r = document.createRange(); r.selectNodeContents(b); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, 30);
  return el;
}
// handwriting: strokes are collected on the layer, then become one movable box a moment after you stop
function ilmInkFinish() {
  clearTimeout(ILM.inkT); const k = ILM.ink; ILM.ink = null; if (!k) return; k.svg.remove();
  if (!k.s.length) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of k.s) for (let i = 0; i < s.p.length; i += 2) { x0 = Math.min(x0, s.p[i] - s.w); x1 = Math.max(x1, s.p[i] + s.w); y0 = Math.min(y0, s.p[i + 1] - s.w); y1 = Math.max(y1, s.p[i + 1] + s.w); }
  x0 -= 6; y0 -= 6; x1 += 6; y1 += 6; const R = k.R, bw = Math.max(10, x1 - x0), bh = Math.max(10, y1 - y0);
  const n = { id: 'n' + Date.now().toString(36), t: 'ink', x: x0 / R.width, y: y0 / R.height, w: bw / R.width, h: bh / R.height, vb: [Math.round(bw), Math.round(bh)],
    s: k.s.map((s) => ({ c: s.c, w: s.w, o: s.o, p: s.p.map((v, i) => +(v - (i % 2 ? y0 : x0)).toFixed(1)) })) };
  ilmList().push(n); ilmSave(); $('#ilmLayer').appendChild(ilmNoteEl(n));
}
function ilmDown(e) {
  const Ly = $('#ilmLayer');
  // notes: move, resize, delete, edit
  if (ILM.pz) return;
  const nEl0 = e.target.closest('.ilmN'), nEl = nEl0 && ((ILM.tool !== 'pen' && ILM.tool !== 'hl') || e.target.closest('.ilmBar, .ilmGrip')) ? nEl0 : null;
  if (nEl) {
    const fz = e.target.closest('.fsz'); if (fz) { e.preventDefault(); const n = ilmFind(nEl.dataset.id); if (n) { n.fs = Math.min(3, Math.max(0.35, +((n.fs || 1) * (fz.dataset.f > 0 ? 1.15 : 1 / 1.15)).toFixed(3))); nEl.style.fontSize = n.fs + 'em'; ilmSave(); } return; }
    if (e.target.closest('.del')) { const id = nEl.dataset.id, L = ilmList(), i = L.findIndex((n) => n.id === id); if (i >= 0) L.splice(i, 1); nEl.remove(); ilmSave(); e.preventDefault(); return; }
    const mv = e.target.closest('.ilmBar'), gr = e.target.closest('.ilmGrip');
    ilmSelect(nEl);
    if (mv || gr || (nEl.classList.contains('ink') && ILM.tool !== 'pen')) {
      e.preventDefault(); const R = Ly.getBoundingClientRect(), n = ilmFind(nEl.dataset.id); if (!n) return;
      ILM.drag = { id: e.pointerId, mode: gr ? 'size' : 'move', x: e.clientX, y: e.clientY, n, o: { ...n }, R, el: nEl };
      try { Ly.setPointerCapture(e.pointerId); } catch (x) {}
    }
    return;
  }
  if (ILM.tool === 'pen' || ILM.tool === 'hl') {
    if (e.pointerType === 'pen') ILM.pen = true; else if (ILM.pen && e.pointerType === 'touch') return;   // with a stylus, the hand resting on the screen is ignored
    e.preventDefault(); clearTimeout(ILM.inkT);
    const R0 = Ly.getBoundingClientRect(), R = { left: R0.left, top: R0.top, width: R0.width / ILM.z, height: R0.height / ILM.z, z: ILM.z };
    if (!ILM.ink) { const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'ilmInk'); Ly.appendChild(sv); ILM.ink = { svg: sv, s: [], R }; }
    const hl = ILM.tool === 'hl', st = { c: hl ? (ILM.set.c === '#1d3b8a' ? '#ffe14d' : ILM.set.c) : ILM.set.c, w: hl ? 18 : ILM.set.w, o: hl ? 0.4 : 1, p: [+((e.clientX - R.left) / R.z).toFixed(1), +((e.clientY - R.top) / R.z).toFixed(1)] };
    const el = annEl(st); ILM.ink.svg.appendChild(el); ILM.ink.s.push(st); ILM.cur = { id: e.pointerId, st, el, R };
    try { Ly.setPointerCapture(e.pointerId); } catch (x) {}
    return;
  }
  if (ILM.tool === 'text') { e.preventDefault(); ilmNewText(e.clientX, e.clientY); ilmTool('read'); return; }
}
function ilmMove(e) {
  if (ILM.pz) return;
  const d = ILM.drag;
  if (d && d.id === e.pointerId) {
    e.preventDefault(); const dx = (e.clientX - d.x) / d.R.width, dy = (e.clientY - d.y) / d.R.height, n = d.n;
    if (d.mode === 'move') { n.x = Math.min(0.98, Math.max(-0.02, d.o.x + dx)); n.y = Math.min(0.97, Math.max(-0.02, d.o.y + dy)); }
    else { n.w = Math.max(0.05, d.o.w + dx); n.h = Math.max(0.04, d.o.h + dy); }
    Object.assign(d.el.style, { left: n.x * 100 + '%', top: n.y * 100 + '%', width: n.w * 100 + '%' }); if (n.t === 'text') d.el.style.minHeight = n.h * 100 + '%'; else d.el.style.height = n.h * 100 + '%';
    return;
  }
  const c = ILM.cur; if (!c || c.id !== e.pointerId) return; e.preventDefault();
  c.st.p.push(+((e.clientX - c.R.left) / c.R.z).toFixed(1), +((e.clientY - c.R.top) / c.R.z).toFixed(1)); c.el.setAttribute('d', annPath(c.st));
}
function ilmUp(e) {
  if (ILM.drag && ILM.drag.id === e.pointerId) { const d = ILM.drag; ILM.drag = null; if (d.n.t === 'text') { ilmSnap(d.n); d.el.style.top = d.n.y * 100 + '%'; d.el.style.transform = `rotate(${ilmPhi(d.n)}deg)`; } ilmSave(); return; }
  if (ILM.cur && ILM.cur.id === e.pointerId) { ILM.cur = null; clearTimeout(ILM.inkT); ILM.inkT = setTimeout(ilmInkFinish, 1800); }
}
function ilmTool(t) {
  if (t !== 'pen' && t !== 'hl') ilmInkFinish();
  ILM.tool = t; const Ly = $('#ilmLayer'); Ly.classList.toggle('draw', t === 'pen' || t === 'hl' || t === 'text');
  $('#ilmTools').querySelectorAll('[data-il]').forEach((b) => b.classList.toggle('on', b.dataset.il === t));
}
// a link to an āyah: typed as 2:255, or the āyah you last tapped
function ilmLinkAsk() {
  tjLoad();
  let p = $('#ilmLinkP'); if (!p) { p = document.createElement('div'); p.id = 'ilmLinkP'; document.body.appendChild(p); }
  const def = ILM.wk >= 0 ? `${W[ILM.wk].s}:${W[ILM.wk].a}` : (() => { const k = pageRange[shown[0]] ? pageRange[shown[0]][0] : 0; return W[k] ? `${W[k].s}:${W[k].a || 1}` : '1:1'; })();
  p.innerHTML = `<div class="c"><b>Link to an āyah</b><input id="ilmLinkI" value="${def}" placeholder="surah:āyah, e.g. 2:255" inputmode="text"><div class="r"><button class="btn alt" data-x="0">Cancel</button><button class="btn" data-x="1">Add link</button></div></div>`;
  p.hidden = false; const I = p.querySelector('input'); p.onpointerdown = (e) => { if (e.target === p) { e.preventDefault(); p.hidden = true; } }; setTimeout(() => { try { I.focus({ preventScroll: true }); I.select(); } catch (x) {} }, 60);
  const go = () => {
    const m = I.value.trim().match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/); if (!m) { toast('Type it like 2:255'); return; }
    const s = +m[1], a = +m[2]; if (s < 1 || s > 114 || a < 1 || a > VC[s - 1]) { toast('There is no such āyah'); return; }
    p.hidden = true; const g = VOFF[s] + a - 1; let q = ''; if (Array.isArray(TJ.data) && TJ.data[g]) q = ilmEsc(TJ.data[g][0].join(' ')); else for (let k = firstK(g); k >= 0 && k < W.length && W[k].v === g; k++) if (W[k].n) q += (q ? ' ' : '') + ilmEsc(W[k].n);
    const html = `<div class="qq" dir="rtl" lang="ar" data-g="${g}">﴿${q} <a class="qnum" data-g="${g}" contenteditable="false" title="Go to this āyah">${arNum(a)}</a>﴾</div>` + ilmLinkHTML(g) + '<br>';
    const r = ILM.range, body = r && r.startContainer && r.startContainer.parentElement && r.startContainer.parentElement.closest ? (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement).closest('.ilmN.text .ilmBody') : null;
    if (body && document.body.contains(body)) { body.focus(); const fr = r.createContextualFragment(html), last = fr.lastChild; r.deleteContents(); r.insertNode(fr); const s2 = getSelection(), r2 = document.createRange(); if (last && last.parentNode) { r2.setStartAfter(last); r2.collapse(true); s2.removeAllRanges(); s2.addRange(r2); } ilmTextSave(body); }
    else { const L = $('#ilmLayer').getBoundingClientRect(); ilmNewText(L.left + L.width * 0.04, L.top + L.height * 0.7, html); }
  };
  p.querySelector('[data-x="1"]').onclick = go; p.querySelector('[data-x="0"]').onclick = () => (p.hidden = true);
  I.onkeydown = (e) => { if (e.key === 'Enter') go(); if (e.key === 'Escape') p.hidden = true; };
}
function ilmTextSave(body) { const el = body.closest('.ilmN'), n = el && ilmFind(el.dataset.id); if (n) { n.html = body.innerHTML; ilmSave(); } }
function ilmTools() {
  let t = $('#ilmTools'); if (t) return t;
  t = document.createElement('div'); t.id = 'ilmTools'; document.body.appendChild(t);
  const I = { read: '<path d="M9 11V5a2 2 0 0 1 4 0v6"/><path d="M13 10a2 2 0 0 1 4 0v3"/><path d="M17 12a2 2 0 0 1 3 1.7V16a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.7L4 15a2 2 0 0 1 3-2.6L9 14"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/><path d="M14 6l3 3"/>', hl: '<path d="M9 15l-4 4h6l2-2"/><path d="M8 13l7-9 5 4-8 8z"/>',
    text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', done: '<path d="M5 12l5 5L20 7"/>', pdf: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/><path d="M9 15h6M12 12v6"/>' };
  I.root = '<path d="M12 3v9"/><path d="M12 12c-3 0-5 2-6 5M12 12c3 0 5 2 6 5M12 12v8"/><path d="M6 17l-2 3M18 17l2 3"/>';
  const L = { read: 'Words', root: 'Roots', pen: 'Write', hl: 'Highlight', text: 'Type', link: 'Āyah link', pdf: 'PDF', done: 'Done' };
  t.innerHTML = '<div class="mmSec">ʿIlm · علم</div><div class="mmGrid">' + ['read', 'text', 'pen', 'hl', 'link', 'pdf', 'done'].map((k) => `<button data-il="${k}" title="${L[k]}"><svg viewBox="0 0 24 24">${I[k]}</svg><small>${L[k]}</small></button>`).join('') +
    '</div><div class="ilmCols">' + ILMC.map((c) => `<i data-c="${c}" style="--c:${c}"></i>`).join('') + '</div><label class="ilmW">Pen <input type="range" min="1" max="12" step="1" id="ilmPW"></label><div class="ilmLn"><b>Lines</b><label>Gap <input type="range" id="ilmLG" min="0" max="64" step="2"><i id="ilmLGv"></i></label><label>Angle <input type="range" id="ilmLA" min="-45" max="45" step="1"><i id="ilmLAv"></i></label><label>Strength <input type="range" id="ilmLO" min="0" max="100" step="2"><i id="ilmLOv"></i></label></div><div class="ilmHint"></div>';
  t.querySelector('.ilmLn').addEventListener('input', (e) => { const k = { ilmLG: 'ilmLine', ilmLA: 'ilmLA', ilmLO: 'ilmLO' }[e.target.id]; if (k) { store.set(k, +e.target.value); ilmLines(); } });
  t.querySelector('.ilmLn').addEventListener('change', () => { for (const n of ilmList()) if (n.t === 'text') ilmSnap(n); ilmSave(); ilmRender(); });   // notes settle onto the new lines
  t.addEventListener('pointerdown', (e) => { if (e.target.closest('button,[data-c]')) e.preventDefault(); });   // keep the text cursor where it was
  t.addEventListener('click', (e) => {
    const b = e.target.closest('[data-il]'), c = e.target.closest('[data-c]');
    if (c) { ILM.set.c = c.dataset.c; store.set('ilmSet', ILM.set); ilmCols(); const s = getSelection(); if (s && s.rangeCount && !s.isCollapsed && s.anchorNode && s.anchorNode.parentElement && s.anchorNode.parentElement.closest('.ilmN.text')) { document.execCommand('foreColor', false, c.dataset.c); const bd = s.anchorNode.parentElement.closest('.ilmBody'); if (bd) ilmTextSave(bd); } return; }
    if (!b) return; const k = b.dataset.il;
    if (k === 'done') { ilmMode(false); return; }
    if (k === 'link') { ilmLinkAsk(); return; }
    if (k === 'pdf') { ilmPdfAsk(); return; }
    ilmTool(ILM.tool === k && k !== 'read' ? 'read' : k);
    ilmHint();
  });
  t.querySelector('#ilmPW').addEventListener('input', (e) => { ILM.set.w = +e.target.value; store.set('ilmSet', ILM.set); });
  return t;
}
function ilmCols() { $('#ilmTools').querySelectorAll('[data-c]').forEach((i) => i.classList.toggle('on', i.dataset.c === ILM.set.c)); $('#ilmPW').value = ILM.set.w; }
function ilmHint() { const h = $('#ilmTools .ilmHint'); if (h) h.textContent = { root: 'Root word mode: tap any word to see its root, the root\'s meaning, the words made from it and where else it comes in the Qur\'an.', read: 'Tap a word for its meaning. Tap a note to edit it; drag its top bar to move it, its corner to resize it.', pen: 'Write anywhere with a stylus or finger.', hl: 'Highlight anywhere.', text: 'Tap where the note should go, then type or paste.' }[ILM.tool] || ''; }
function ilmMode(on) {
  if (on === ILM.on) return; ILM.barW = 0; if (on) { ghLoad(); tjLoad(); }
  if (on) { if (typeof AN !== 'undefined' && AN.on) annMode(false); if (MM.on) mmMode(false); if (TJ.on) tjMode(false); if (TF.on) tfToggle(); }
  ILM.on = on; document.body.classList.toggle('ilm', on); $('#ilmBtn').classList.toggle('on', on);
  const t = ilmTools(), side = $('#mzSide'), sr = document.body.classList.contains('rail') && side ? side.getBoundingClientRect() : null;
  t.style.width = sr ? sr.width + 'px' : '';
  const z = $('#mzIlmSz'); if (z) { z.hidden = !on; z.querySelector('input').value = Math.round(ILM.s * 100); z.querySelector('b').textContent = Math.round(ILM.s * 100) + '%'; }
  ilmBackBtn();
  if (!on) { ILM.z = 1; ILM.tx = ILM.ty = 0; ilmZApply(); ilmInkFinish(); const c = $('#ilmWord'); if (c) c.hidden = true; ILM.wk = -1; book.querySelectorAll('.ilmHit').forEach((x) => x.classList.remove('ilmHit')); }
  sizeBook(); ilmLayout(); ilmRender(); if (on) { ilmLines(); ilmCols(); ilmTool('read'); ilmHint(); toast('ʿIlm: tap a word for its meaning · Type or Write notes around the pages · the slider on the left sets the page size', 5000); }
}
// ---- export the notes as a PDF: this spread, this surah, or the whole mushaf (spreads that have notes) ----
const ilmWait = (ms) => new Promise((r) => setTimeout(r, ms));
function ilmPdfAsk() {
  let p = $('#ilmPdfP'); if (!p) { p = document.createElement('div'); p.id = 'ilmPdfP'; document.body.appendChild(p); }
  const s = W[pageRange[shown[0]][0]].s;
  p.innerHTML = `<div class="c"><b>Export the notes as a PDF</b><button class="btn" data-x="spread">This spread · pages ${shown.join('–')}</button><button class="btn" data-x="surah">This surah · ${NAMES[s - 1]}</button><button class="btn" data-x="all">Whole mushaf</button><small>Surah and mushaf: every spread that has notes on it.</small><button class="btn alt" data-x="0">Cancel</button></div>`;
  p.hidden = false; p.onpointerdown = (e) => { if (e.target === p) { e.preventDefault(); p.hidden = true; } };
  p.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { p.hidden = true; if (b.dataset.x !== '0') ilmPdf(b.dataset.x); }));
}
async function ilmPdf(scope) {
  if (ILM.busy) return; ILM.busy = true;
  ilmInkFinish(); ilmSelect(null); const keep = page, z0 = [ILM.z, ILM.tx, ILM.ty]; ILM.z = 1; ILM.tx = ILM.ty = 0; ilmZApply();
  const cw = $('#ilmWord'); if (cw) cw.hidden = true;
  const pre = (opt.mushaf || '15') + ':', has = Object.keys(ILM.N).filter((k) => k.startsWith(pre) && ILM.N[k].length).map((k) => k.slice(pre.length).split('-').map(Number));
  let list, title;
  if (scope === 'spread') { list = [shown.slice()]; title = 'pages ' + shown.join('-'); }
  else if (scope === 'surah') {
    const s = W[pageRange[shown[0]][0]].s; let p0 = 1e9, p1 = 0; for (const w of W) if (w.s === s) { p0 = Math.min(p0, w.p); p1 = Math.max(p1, w.p); }
    list = has.filter((sp) => sp.some((p) => p >= p0 && p <= p1)); title = NAMES[s - 1];
  } else { list = has; title = 'whole mushaf'; }
  list.sort((a, b) => Math.min(...a) - Math.min(...b));
  if (!list.length) { toast('There are no notes there yet'); ILM.busy = false; [ILM.z, ILM.tx, ILM.ty] = z0; ilmZApply(); return; }
  let P = $('#ilmPrint'); if (P) P.remove(); P = document.createElement('div'); P.id = 'ilmPrint'; document.body.appendChild(P);
  const strip = (el) => { el.removeAttribute('id'); el.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); return el; };
  for (let i = 0; i < list.length; i++) {
    if (list.length > 1) toast(`Preparing the PDF… ${i + 1} of ${list.length}`, 4000);
    const sp = list[i];
    if (sp.join('-') !== shown.join('-')) { page = Math.min(...sp); await render(); await ilmWait(350); }
    if (IMGM()) await Promise.all([...book.querySelectorAll('img')].map((im) => im.decode().catch(() => {})));
    try { await document.fonts.ready; } catch (e) {}
    const Ly = $('#ilmLayer'), L = Ly.getBoundingClientRect(), bR = book.getBoundingClientRect();
    const pg = document.createElement('div'); pg.className = 'ilmPP';
    const inner = document.createElement('div'); inner.className = 'ilmPPi'; Object.assign(inner.style, { width: L.width + 'px', height: L.height + 'px' });
    const bk = $('#ilmBook').cloneNode(true); bk.removeAttribute('id'); bk.innerHTML = bk.innerHTML.replace(/ilmPat([LR])/g, 'ilmPat$1_' + i); bk.className = 'ilmBookC' + ($('#ilmBook').classList.contains('noLines') ? ' noLines' : ''); bk.style.cssText = $('#ilmBook').style.cssText; Object.assign(bk.style, { left: 0, top: 0, width: '100%', height: '100%', transform: '' });
    const bc = strip(book.cloneNode(true)); bc.style.transform = ''; Object.assign(bc.style, { position: 'absolute', left: bR.left - L.left + 'px', top: bR.top - L.top + 'px', width: bR.width + 'px', height: bR.height + 'px' });
    bc.querySelectorAll('.ilmHit').forEach((x) => x.classList.remove('ilmHit'));
    inner.append(bk, bc);
    for (const n of Ly.querySelectorAll('.ilmN')) { const c = n.cloneNode(true); c.classList.remove('sel'); c.removeAttribute('contenteditable'); c.querySelectorAll('[contenteditable]').forEach((x) => x.removeAttribute('contenteditable')); inner.appendChild(c); }
    const sc = Math.min(1122 / L.width, 793 / L.height);
    Object.assign(inner.style, { transform: `scale(${sc})`, left: (1122 - L.width * sc) / 2 + 'px', top: (793 - L.height * sc) / 2 + 'px' });
    const ss = [...new Set(sp.flatMap((p) => { const r = pageRange[p]; return r ? [W[r[0]].s, W[r[1] - 1].s] : []; }))];
    const cap = document.createElement('div'); cap.className = 'ilmPCap'; cap.textContent = `Pages ${sp.slice().sort((a, b) => a - b).join('–')} · ${ss.map((s) => NAMES[s - 1]).join(', ')}`;
    pg.append(inner, cap); P.appendChild(pg);
  }
  const name = `Quraan notes - ${title}`.replace(/[\\/:*?"<>|']/g, '');
  try {
    if (window.QRApp && QRApp.printPdf) QRApp.printPdf(name);
    else if (IS_PC) { const r = await fetch('/__pdf?name=' + encodeURIComponent(name)); const t = await r.text(); if (t && t !== 'cancel') toast('Saved: ' + t, 5000); }
    else window.print();
  } catch (e) { toast('Could not make the PDF'); }
  if (page !== keep || !shown.includes(keep)) { page = keep; await render(); }
  [ILM.z, ILM.tx, ILM.ty] = z0; ilmZApply(); ILM.busy = false;
}
// faint writing lines on the big book; the gap between them is set on the left (0 = no lines)
// The ruled lines: on each page they slope by the chosen angle, mirrored about the spine (y = Y0 + k·gap/cosθ + tanθ·|x − spine|).
function ilmGeom() {
  const Ly = $('#ilmLayer'); if (!Ly) return null; const r = Ly.getBoundingClientRect(), W0 = r.width / ILM.z, H = r.height / ILM.z; if (!W0 || !H) return null;
  const v = store.get('ilmLine', 30), an = store.get('ilmLA', 0), op = store.get('ilmLO', 32), th = an * Math.PI / 180, pw = W0 / 2 - 8, ph = H - 12;
  return { W0, H, v, an, op, on: !!(v && op), th, X: W0 / 2, Y0: 6 + 0.04 * ph, Y1: H - 6 - 0.03 * ph, l0: 8 + 0.05 * pw, l1: W0 / 2 - 0.05 * pw, r0: W0 / 2 + 0.05 * pw, r1: W0 - 8 - 0.05 * pw };
}
// a typed note leans with the lines of the page it is on
function ilmPhi(n) { const G = ilmGeom(); if (!G || !G.on) return 0; return (n.x + n.w / 2) * G.W0 < G.X ? -G.an : G.an; }
function ilmSnap(n) {
  const G = ilmGeom(); if (!G || !G.on) return;
  const phi = ilmPhi(n) * Math.PI / 180, a = 6 + G.v, x = n.x * G.W0, px = x - a * Math.sin(phi);   // where the first line of text sits, below the note's corner
  const step = G.v / Math.cos(G.th), base = G.Y0 + Math.tan(G.th) * Math.abs(px - G.X);
  const want = n.y * G.H + a * Math.cos(phi), k = Math.round((want - base) / step);
  n.y = Math.max(0, (base + k * step - a * Math.cos(phi)) / G.H);
}
function ilmDrawLines() {
  const Bk = $('#ilmBook'), G = ilmGeom(); if (!Bk || !G) return;
  let sv = Bk.querySelector('svg.ilmLines'); if (!sv) { sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'ilmLines'); Bk.appendChild(sv); }
  sv.setAttribute('viewBox', `0 0 ${G.W0.toFixed(1)} ${G.H.toFixed(1)}`);
  if (!G.on) { sv.innerHTML = ''; return; }
  const c = `rgba(70,100,140,${(G.op / 200).toFixed(3)})`, pat = (id, rot) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="4" height="${G.v}" patternTransform="translate(${G.X} ${G.Y0}) rotate(${rot})"><rect x="0" y="0" width="4" height="1" fill="${c}"/></pattern>`;
  sv.innerHTML = `<defs>${pat('ilmPatL', -G.an)}${pat('ilmPatR', G.an)}</defs><rect x="${G.l0}" y="${G.Y0}" width="${G.l1 - G.l0}" height="${G.Y1 - G.Y0}" fill="url(#ilmPatL)"/><rect x="${G.r0}" y="${G.Y0}" width="${G.r1 - G.r0}" height="${G.Y1 - G.Y0}" fill="url(#ilmPatR)"/>`;
}
function ilmLines() { const v = store.get('ilmLine', 30), an = store.get('ilmLA', 0), op = store.get('ilmLO', 32), Bk = $('#ilmBook');
  ilmDrawLines(); document.body.style.setProperty('--ilmLH', v && op ? v + 'px' : '1.5'); if (Bk) { Bk.style.setProperty('--ilmL', v ? v + 'px' : '0px'); Bk.style.setProperty('--ilmA', (180 - an) + 'deg'); Bk.style.setProperty('--ilmO', (op / 200).toFixed(3)); Bk.classList.toggle('noLines', !v || !op); }
  const t = $('#ilmTools'); if (t) { t.querySelector('#ilmLG').value = v; t.querySelector('#ilmLA').value = an; t.querySelector('#ilmLO').value = op; t.querySelector('#ilmLGv').textContent = v ? v : 'off'; t.querySelector('#ilmLAv').textContent = an + '°'; t.querySelector('#ilmLOv').textContent = op ? op + '%' : 'off'; } const z = $('#mzIlmLn'); if (z) { z.querySelector('input').value = v; z.querySelector('b').textContent = v ? v + ' px' : 'off'; } }
function ilmInit() {
  const Bk = document.createElement('div'); Bk.id = 'ilmBook'; Bk.innerHTML = '<div class="pg r"></div><div class="pg l"></div>'; document.body.appendChild(Bk);
  const Ly = document.createElement('div'); Ly.id = 'ilmLayer'; document.body.appendChild(Ly);
  // two fingers: pinch to zoom and move (anywhere on the book; a stroke just begun is dropped)
  const IP = new Map(), mid = () => { const P = [...IP.values()]; return [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]; }, dist = () => { const P = [...IP.values()]; return Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]); };
  document.addEventListener('pointerdown', (e) => {
    if (!ILM.on || e.pointerType === 'mouse' || e.target.closest('#ilmTools, #mzRail, #mzSide, #ilmLinkP, #ilmWord')) return;
    IP.set(e.pointerId, [e.clientX, e.clientY]);
    if (IP.size === 2) {
      if (ILM.cur) { ILM.cur.el.remove(); if (ILM.ink) ILM.ink.s.pop(); ILM.cur = null; }
      ILM.drag = null; ILM.pz = { d: dist(), m: mid(), z: ILM.z, tx: ILM.tx, ty: ILM.ty };
    }
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (!IP.has(e.pointerId)) return; IP.set(e.pointerId, [e.clientX, e.clientY]);
    if (ILM.pz && IP.size >= 2) { e.preventDefault(); const q = ILM.pz, m = mid(); ilmZoomAt(q.z * dist() / Math.max(1, q.d), m[0], m[1], q); }
  }, true);
  const up = (e) => { if (!IP.delete(e.pointerId)) return; if (IP.size < 2 && ILM.pz) { ILM.pz = null; ILM.eatTap = performance.now(); } };
  document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  document.addEventListener('click', (e) => { if (ILM.on && performance.now() - (ILM.eatTap || 0) < 400 && !e.target.closest('#ilmTools')) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('wheel', (e) => {            // computer: the mouse wheel zooms
    if (!ILM.on || e.target.closest('#ilmWord, #ilmTools, #mzRail, #mzSide, .ilmN .ilmBody')) return;
    e.preventDefault(); ilmZoomAt(ILM.z * Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY);
  }, { passive: false });
  // tapping anywhere else hides a note's box again
  document.addEventListener('pointerdown', (e) => { if (ILM.on && ILM.sel && !e.target.closest('.ilmN, #ilmTools, #ilmLinkP')) ilmSelect(null); }, true);
  Ly.addEventListener('pointerdown', ilmDown); Ly.addEventListener('pointermove', ilmMove); Ly.addEventListener('pointerup', ilmUp); Ly.addEventListener('pointercancel', ilmUp);
  Ly.addEventListener('input', (e) => { const b = e.target.closest('.ilmBody'); if (b) ilmTextSave(b); });
  Ly.addEventListener('paste', (e) => {                // pasted text comes in plain (web addresses become links)
    const b = e.target.closest('.ilmBody'); if (!b) return; e.preventDefault();
    const t = (e.clipboardData || window.clipboardData).getData('text/plain') || '';
    const html = ilmEsc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
    document.execCommand('insertHTML', false, html); ilmTextSave(b);
  });
  Ly.addEventListener('click', (e) => {
    const a = e.target.closest('a.qlink, a.qnum'); if (a) { e.preventDefault(); ilmGo(+a.dataset.g); return; }
    // quotations made before the number was a link: tapping the number still goes there
    const q = e.target.closest('.qq'); if (q && !q.dataset.g) { const nx = q.nextElementSibling && q.nextElementSibling.matches('a.qlink') ? q.nextElementSibling : null; const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null; const t = r && r.startContainer.textContent || ''; if (nx && /[٠-٩]/.test(t.slice(Math.max(0, r.startOffset - 2), r.startOffset + 2))) ilmGo(+nx.dataset.g); }
  });
  document.addEventListener('selectionchange', () => { const s = getSelection(); if (s && s.rangeCount && s.anchorNode) { const el = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement; if (el && el.closest && el.closest('#ilmLayer .ilmN.text .ilmBody')) ILM.range = s.getRangeAt(0).cloneRange(); } });
  $('#ilmBtn').onclick = () => ilmMode(!ILM.on);
  ['#tfBtn', '#anBtn', '#mmBtn', '#tjBtn'].forEach((id) => { const b = $(id); if (b) b.addEventListener('click', () => { if (ILM.on) ilmMode(false); }, true); });
  $('#mzIlmLn input').addEventListener('input', (e) => { store.set('ilmLine', +e.target.value); ilmLines(); }); ilmLines();
  $('#mzIlmSz input').addEventListener('input', (e) => { ILM.s = +e.target.value / 100; store.set('ilmS', +e.target.value); $('#mzIlmSz b').textContent = e.target.value + '%'; sizeBook(); ilmLayout(); if (ILM.wk >= 0) setTimeout(() => ilmWord(ILM.wk), 50); });
  addEventListener('resize', () => setTimeout(ilmLayout, 120));
}

// ---- bookmarks, and a contents list of every page that has notes ----
let BM = store.get('bookmarks', []);
function bmMark() { for (const pe of book.querySelectorAll('.page[data-p]')) { const on = BM.includes(+pe.dataset.p); let r = pe.querySelector(':scope > .bmRib'); if (on && !r) { r = document.createElement('i'); r.className = 'bmRib'; pe.appendChild(r); } else if (!on && r) r.remove(); } const b = $('#bMarks'); if (b) b.classList.toggle('on', shown.some((p) => BM.includes(p))); }
function bmToggle() { const on = shown.some((p) => BM.includes(p)); if (on) BM = BM.filter((p) => !shown.includes(p)); else BM.push(shown[0]); BM.sort((a, b) => a - b); store.set('bookmarks', BM); bmMark(); return !on; }
function pgInfo(p) { const r = pageRange[p]; if (!r) return ''; const w = W[r[0]]; return `${NAMES[w.s - 1]} <span lang="ar">${AR[w.s - 1]}</span> · Juz ${Math.max(1, juzStartG.filter((x) => x <= w.v).length)}`; }
function bmGo(p, ilm) { const P = $('#bmPop'); if (P) P.hidden = true; page = p; render().then(() => { if (ilm && typeof ilmMode === 'function' && !ILM.on && shown.length > 1) ilmMode(true); }); }
function bmOpen() {
  let P = $('#bmPop'); if (!P) { P = document.createElement('div'); P.id = 'bmPop'; document.body.appendChild(P); P.addEventListener('pointerdown', (e) => { if (e.target === P) { e.preventDefault(); P.hidden = true; } }); }
  const mu = (opt.mushaf || '15') + ':', strip = (h) => { const x = document.createElement('div'); x.innerHTML = h || ''; return (x.textContent || '').replace(/\s+/g, ' ').trim(); };
  const items = [];
  if (typeof ILM !== 'undefined') for (const k in ILM.N) if (k.startsWith(mu) && ILM.N[k].length) {
    const sp = k.slice(mu.length).split('-').map(Number), L = ILM.N[k], tx = L.filter((n) => n.t === 'text').map((n) => strip(n.html)).filter(Boolean), ink = L.filter((n) => n.t === 'ink').length;
    items.push({ p: Math.min(...sp), ilm: true, h: `<b>Pages ${sp.sort((a, b) => a - b).join('–')}</b> · ʿIlm notes${ink ? ` · ${ink} handwritten` : ''}<small>${(tx.join(' · ') || '✎ handwriting').slice(0, 140).replace(/</g, '&lt;')}</small>` });
  }
  for (const k in ANN) { if (!k.startsWith(mu) || !ANN[k].length) continue; const t = k.slice(mu.length), m = t.match(/^(?:tf-[a-z]+-)?(\d+)$/); if (!m) continue;
    items.push({ p: +m[1], ilm: false, h: `<b>Page ${m[1]}</b> · ${t.startsWith('tf-') ? 'written on the tafseer page' : 'written on the page'} · ${ANN[k].length} mark${ANN[k].length > 1 ? 's' : ''}` }); }
  items.sort((a, b) => a.p - b.p);
  const on = shown.some((p) => BM.includes(p));
  P.innerHTML = `<div class="c"><div class="hd"><b>Bookmarks &amp; notes</b><button class="x" aria-label="Close">✕</button></div>
    <button class="btn bmT${on ? ' on' : ''}">${on ? '🔖 Remove the bookmark from' : '🔖 Bookmark'} page ${shown.join('–')}</button>
    <h4>Bookmarks</h4>${BM.length ? BM.map((p) => `<div class="it" data-p="${p}"><span class="pg">${p}</span><span class="tx">${pgInfo(p)}</span><button class="rm" data-rm="${p}" aria-label="Remove">✕</button></div>`).join('') : '<div class="no">No bookmarks yet.</div>'}
    <h4>Notes</h4>${items.length ? items.map((x) => `<div class="it" data-p="${x.p}" data-ilm="${x.ilm ? 1 : ''}"><span class="pg">${x.p}</span><span class="tx">${x.h}<small>${pgInfo(x.p)}</small></span></div>`).join('') : '<div class="no">No notes written yet.</div>'}</div>`;
  P.hidden = false;
  P.querySelector('.x').onclick = () => (P.hidden = true);
  P.querySelector('.bmT').onclick = () => { const added = bmToggle(); toast(added ? `Page ${shown[0]} bookmarked` : 'Bookmark removed'); bmOpen(); };
  P.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); BM = BM.filter((p) => p !== +b.dataset.rm); store.set('bookmarks', BM); bmMark(); bmOpen(); }));
  P.querySelectorAll('.it').forEach((it) => (it.onclick = () => bmGo(+it.dataset.p, !!it.dataset.ilm)));
}
// volume buttons turn the pages (phone and tablet, when switched on in Settings)
window.qrVol = (d) => { if (document.body.classList.contains('qhOn') || document.querySelector('.sheet.open') || ($('#bmPop') && !$('#bmPop').hidden)) return; turn(d); };
function volSync() { try { window.QRApp && QRApp.setVolTurn && QRApp.setVolTurn(!!opt.volTurn); } catch (e) {} }
// ---- memorisation mode: one section — play, loop, hide, tap to hear; recite it from memory, then the set number of times ----
const MM = { on: false, r: null, prevMode: 'follow', inPass: false, t: 0, blank: true };
const MMC = store.get('mmc', {});                     // counters per section: { unlocked, n }
const mmN = () => Math.max(1, Math.min(200, Math.round(+opt.mmN || 30)));   // how many times from memory (Settings; 30 unless changed)
const mmKey = () => MM.r ? MM.r[0] + '-' + MM.r[1] : '';
const mmC = () => MMC[mmKey()] || (MMC[mmKey()] = { unlocked: false, n: 0 });
function mmEnds() { const kA = firstK(MM.r[0]); let kB = kA; while (kB + 1 < W.length && W[kB + 1].v <= MM.r[1]) kB++; let eA = eOf[kA]; while (eA < 0 && kA < kB) eA = eOf[++kA] ; let eB = -1; for (let k = kB; k >= kA && eB < 0; k--) eB = eOf[k]; return [eA, eB]; }
function mmDefault() {
  if (SELR) return SELR.slice();
  const k = E[Math.min(ptr, E.length - 1)], p = W[k].p, [a, b] = pageRange[p]; let g0 = W[k].v, g1 = g0;
  for (let x = a; x < b; x++) if (W[x].s) { g0 = Math.min(g0, W[x].v); g1 = Math.max(g1, W[x].v); }
  return [W[k].v, g1];
}
const MMA = { a: null, g: -1, id: 0 };
function mmAudioStop() { MMA.id++; if (MMA.a) { MMA.a.onended = MMA.a.onerror = null; MMA.a.pause(); } MMA.a = null; MMA.g = -1; }
async function mmPlayFrom(g) {
  if (!MM.r) return; mmAudioStop(); try { if (player.state().active) player.stop(); } catch (e) {} try { if (TAP.a) tapStop(); } catch (e) {}
  const id = MMA.id, w = W[firstK(g)], fn = S3(w.s) + S3(w.a) + '.mp3';
  const src = await tapSrc(`audio/ev_${TJ_REC}/${fn}`, `https://everyayah.com/data/${TJ_REC}/${fn}`); if (id !== MMA.id || !MM.on) return;
  const a = MMA.a = new Audio(src); MMA.g = g;
  a.onended = () => { if (MMA.a !== a || !MM.r) return; if (g < MM.r[1]) mmPlayFrom(g + 1); else if (LS.loop) mmPlayFrom(MM.r[0]); else { mmAudioStop(); mmMenu(); } };
  a.onerror = () => { if (MMA.a === a) { mmAudioStop(); toast('Could not play that āyah — it needs the internet the first time'); mmMenu(); } };
  a.play().catch(() => {}); mmMenu();
}
function mmPick(g) {
  mmAudioStop(); try { if (listening) stopListening(); if (player.state().active && PL && PL.sel) player.stop(); } catch (e) {}
  const r = MM.r;
  if (!r) MM.r = [g, g];
  else if (g < r[0]) MM.r = [g, r[1]];
  else if (g > r[1]) MM.r = [r[0], g];
  else if (r[0] === r[1]) MM.r = null;
  else if (g === r[0]) MM.r = [g + 1, r[1]];
  else MM.r = [r[0], g - 1];                           // the last āyah (or one inside): the section ends before it
  MM.blank = true; SELR = null; if (MM.r) mmRestart(); else paint(); mmMenu();
}
function mmSet(r) {
  MM.r = r; SELR = null; selBar();
  const k = firstK(r[0]); if (!shown.includes(W[k].p)) { page = W[k].p; render(); }
  mmRestart(); mmMenu();
}
function mmRestart() {                                  // the section afresh: nothing recited yet, start at its first word
  if (!MM.r) return; const [eA, eB] = mmEnds();
  for (let e = eA; e <= eB; e++) { const k = E[e]; if (wst[k]) wst[k] = 0; }
  ptr = eA; lastHeardW = -1; MM.inPass = false; paint();
}
function mmTick() {
  if (!MM.on || !MM.r) return;
  const [eA, eB] = mmEnds();
  if (ptr >= eA && ptr <= eB) { if (ptr > eA) MM.inPass = true; return; }
  if (ptr > eB && MM.inPass) {                          // reached the end of the section: how did it go?
    MM.inPass = false;
    let n = 0, ok = 0; for (let e = eA; e <= eB; e++) { n++; if (wst[E[e]] === 1) ok++; }
    const good = n && ok / n >= 0.9, blind = MM.blank, C = mmC();
    if (good && blind) {
      const N = mmN(), was = C.n; C.n = Math.min(N, C.n + 1); store.set('mmc', MMC); store.set('mmLast', C.n < N ? MM.r.slice() : null);
      toast(C.n >= N ? `${N} time${N === 1 ? '' : 's'}! Masha’Allah` : `Masha’Allah — ${C.n} of ${N}`); if (C.n >= N && was < N) { setTimeout(mmDone, 900); rvMemAdd(MM.r.slice()); }
    } else toast(!blind ? 'Only recitations with the āyāt hidden count — press Hide, then recite again' : `Not quite — ${ok} of ${n} words. Try again from the start`);
    mmMenu(); setTimeout(mmRestart, 1200);
  }
}
setInterval(mmTick, 250);
function mmDone() {
  const s = sOfG(MM.r[0]), nm = (opt.student || '').trim();
  if (EDITION === 'school' && window.Celebrate) {
    try { if (listening) stopListening(); } catch (e) {}
    (document.fonts && document.fonts.load ? document.fonts.load('40px surahs') : Promise.resolve()).then(() => Celebrate.show('surah', { name: nm, top: `${selName(MM.r)} — ${mmN()} time${mmN() === 1 ? '' : 's'} from memory${nm ? ` – Masha'Allah, ${nm}!` : '!'}`, ar: AR[s - 1], title: '30 times from memory!', big: AR[s - 1], line: `${selName(MM.r)} recited 30 times without looking` }));
  } else mmHadith();
}
function mmHadith() {
  let o = $('#mmMsg'); if (!o) { o = document.createElement('div'); o.id = 'mmMsg'; document.body.appendChild(o); }
  o.innerHTML = `<div class="mmCard"><div class="mmAr" lang="ar" dir="rtl">اِقْرَأْ وَارْتَقِ وَرَتِّلْ كَمَا كُنْتَ تُرَتِّلُ فِي الدُّنْيَا، فَإِنَّ مَنْزِلَتَكَ عِنْدَ آخِرِ آيَةٍ تَقْرَؤُهَا</div><p>‘Recite and ascend, and recite with measured cadence as you used to recite in the world; for indeed your station is at the last verse you recite.’</p><small>${selName(MM.r)} · ${mmN()} times from memory</small><button class="btn">Continue</button></div>`;
  o.classList.add('on'); o.querySelector('button').onclick = () => o.classList.remove('on');
}
function mmMenu() {
  let t = $('#mmTools');
  if (!t) {
    t = document.createElement('div'); t.id = 'mmTools';
    const I = { play: '<path d="M8 5l11 7-11 7z"/>', hide: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', loop: '<path d="M4 10a6 6 0 0 1 6-6h8l-3-3M20 14a6 6 0 0 1-6 6H6l3 3"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', clear: '<path d="M6 6l12 12M18 6L6 18"/>', done: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' };
    const L = { clear: 'Clear the chosen āyāt', play: 'Play the chosen āyāt', loop: 'Loop the playing', hide: 'Reveal / hide the āyāt', mic: 'Recite from memory', done: 'Leave memorisation' };
    t.innerHTML = '<div class="mmCount"></div><div class="mmSec"></div><div class="mmGrid">' + Object.keys(I).map((k) => `<button data-mm="${k}" title="${L[k]}" aria-label="${L[k]}"><svg viewBox="0 0 24 24">${I[k]}</svg><small>${{ clear: 'Clear', play: 'Play', loop: 'Loop', hide: 'Reveal', mic: 'Recite', done: 'Done' }[k]}</small></button>`).join('') + '</div>';
    t.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mm]'); if (!b) return; const k = b.dataset.mm;
      if (k === 'done') return mmMode(false);
      if (k === 'clear') { mmAudioStop(); try { if (listening) stopListening(); } catch (x) {} MM.r = null; SELR = null; paint(); mmMenu(); toast('Long-press the number of an āyah to choose it'); return; }
      if (!MM.r && k !== 'loop') return toast('First long-press the number of an āyah to choose it');
      if (k === 'play') { if (MMA.a) { if (MMA.a.paused) MMA.a.play().catch(() => {}); else MMA.a.pause(); } else mmPlayFrom(MM.r[0]); setTimeout(mmMenu, 200); }
      if (k === 'loop') { LS.loop = !LS.loop; saveLS(); toast(LS.loop ? 'Loop on — the chosen āyāt repeat' : 'Loop off'); }
      if (k === 'hide') { MM.blank = !MM.blank; paint(); }
      if (k === 'mic') { if (listening) stopListening(); else { mmAudioStop(); try { if (player.state().active) player.toggle(); } catch (x) {} mmRestart(); startListening(); } setTimeout(mmMenu, 400); }
      if (k === 'restart') mmRestart();
      mmMenu();
    });
    document.body.appendChild(t);
  }
  t.classList.toggle('none', !MM.r);
  if (!MM.r) { t.querySelector('.mmSec').textContent = 'Long-press an āyah number to choose it — long-press more to add'; t.querySelector('.mmCount').innerHTML = `<span>Recited from memory</span><b>–<u> / ${mmN()}</u></b>`; t.querySelector('.mmCount').classList.remove('open'); return; }
  const C = mmC(); const playing = !!(MMA.a && !MMA.a.paused);
  t.querySelector('.mmSec').textContent = selName(MM.r);
  t.querySelector('[data-mm=play]').classList.toggle('on', playing);
  t.querySelector('[data-mm=loop]').classList.toggle('on', !!LS.loop);
  const hb = t.querySelector('[data-mm=hide]'); hb.classList.toggle('on', !MM.blank); hb.querySelector('small').textContent = MM.blank ? 'Reveal' : 'Hide'; hb.title = MM.blank ? 'Reveal the āyāt' : 'Hide the āyāt again';
  t.querySelector('[data-mm=mic]').classList.toggle('on', !!listening);
  t.querySelector('.mmCount').innerHTML = `<span>Recited from memory</span><b>${C.n}<u> / ${mmN()}</u></b>${C.n >= mmN() ? '<em>✓ done</em>' : ''}`;
  t.querySelector('.mmCount').classList.add('open');
}
// ---- translation mode: the meaning of one āyah under the page, that āyah highlighted; the mic gives way to back / next ----
var TRM = { on: false, g: -1 };
function trmBook() { return opt.tfBook === 'usm' ? 'usm' : 'en'; }
function trmData() {
  const bk = trmBook(), D = bk === 'usm' ? TF.usm : TF.en;
  if (Array.isArray(D)) return D;
  if (!D) { const f = bk === 'usm' ? 'usmani' : 'tafsir_en'; TF[bk] = 'loading';
    fetch('data/' + f + '.json').then((r) => r.json()).then((j) => { TF[bk] = j; TF.last = ''; trmShow(); }).catch(() => { TF[bk] = null; }); }
  return null;
}
function trmShownKs() { const a = pageRange[shown[0]][0], b = pageRange[shown[shown.length - 1]][1]; return [a, b]; }
function trmOnShown(g) { const [a, b] = trmShownKs(); for (let k = a; k < b; k++) if (W[k].v === g && W[k].s) return true; return false; }
function trmStartG() {
  const k = E.length ? E[Math.min(ptr, E.length - 1)] : -1;
  if (k >= 0 && W[k].s && trmOnShown(W[k].v)) return W[k].v;
  const [a, b] = trmShownKs(); for (let i = a; i < b; i++) if (W[i].s) return W[i].v;
  return 0;
}
function trmShow() {
  const P = $('#trmPanel'); if (!P) return;
  P.hidden = !TRM.on; if (!TRM.on) return;
  const D = trmData(), s = sOfG(TRM.g), a = TRM.g - VOFF[s] + 1;
  P.innerHTML = D ? `<b class="n">${s}:${a}</b><div class="t"></div>` : '<div class="ld">Loading the translation…</div>';
  if (D) P.querySelector('.t').textContent = String((D[s - 1] || [])[a - 1] || '').trim();
  P.scrollTop = 0;   // it lies over the foot of the page: the mushaf keeps its size
  requestAnimationFrame(trmPlace);
}
function trmPlace() {      // the translation always sits at the foot; if it would cover the page, the top bar is hidden and the page slides up into its room (same size)
  const B = document.body, P = $('#trmPanel'); B.classList.remove('trUp'); mainEl.style.transform = '';
  if (!P || P.hidden) return;
  P.style.maxHeight = ''; P.classList.toggle('trSide', B.classList.contains('rail')); P.style.left = P.style.right = P.style.top = P.style.bottom = '';
  if (B.classList.contains('rail')) {      // two pages: across the open book, at the foot, or at the top when the āyah itself is low on the page
    const b = book.getBoundingClientRect(), hs = [...document.querySelectorAll('.trm')].map((e) => e.getBoundingClientRect()).filter((r) => r.height), low = hs.length && Math.max(...hs.map((r) => r.bottom)) > innerHeight * 0.64;
    P.style.left = Math.round(b.left) + 'px'; P.style.right = Math.round(innerWidth - b.right) + 'px'; P.style.top = low ? '0' : 'auto'; P.style.bottom = low ? 'auto' : '0'; return;
  }
  const pgs = [...book.querySelectorAll('.page')].map((e) => e.getBoundingClientRect()).filter((r) => r.height);
  if (!pgs.length) return;
  const ft = P.parentElement.getBoundingClientRect().top, low = Math.max(...pgs.map((r) => r.bottom)), need = Math.min(P.scrollHeight, innerHeight * 0.3);
  let room = ft - low;
  if (room < need) { const hd = document.querySelector('header'), hh = hd && getComputedStyle(hd).display !== 'none' ? hd.getBoundingClientRect().height : 0;
    if (hh) { B.classList.add('trUp'); mainEl.style.transform = `translateY(${-Math.round(hh)}px)`; room += hh; } }
  P.style.maxHeight = Math.max(44, Math.floor(room)) + 'px';   // never over the page: a long meaning scrolls inside the panel
}
addEventListener('resize', () => { if (TRM.on) requestAnimationFrame(trmPlace); });
function trmGo(g, tapped) {
  g = Math.max(0, Math.min(6235, g)); TRM.g = g;
  const k0 = firstK(g); if (k0 < 0) return;
  if (!tapped && eOf[k0] >= 0) { ptr = eOf[k0]; lastHeardW = -1; }
  if (!trmOnShown(g)) { const r = goPage(W[k0].p, false); Promise.resolve(r).then(() => { paint(); trmShow(); }); }
  else { paint(); trmShow(); }
}
function trmMode(on) {
  if (on === TRM.on) return;
  if (on) { try { if (listening) stopListening(); } catch (e) {} try { if (player.state().active) player.toggle(); } catch (e) {}
    if (MM.on) mmMode(false); if (TJ.on) tjMode(false); if (typeof AN !== 'undefined' && AN.on) annMode(false); }
  TRM.on = on; document.body.classList.toggle('trMode', on);
  const b = $('#trmBtn'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  let nav = $('#trmNav');
  if (!nav) {
    nav = document.createElement('div'); nav.id = 'trmNav';
    nav.innerHTML = '<button data-d="1" aria-label="Next āyah" title="Next āyah"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button data-d="-1" aria-label="Previous āyah" title="Previous āyah"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
    nav.onclick = (e) => { const x = e.target.closest('[data-d]'); if (x) trmGo(TRM.g + +x.dataset.d); };
  }
  const mic = $('#mic'); if (mic && nav.previousElementSibling !== mic) mic.after(nav);   // in the mic's place (also on the side bars)
  if (on) { TRM.prev = opt.mode; if (opt.mode === 'hide') setMode('follow'); TRM.g = trmStartG(); paint(); trmShow(); toast('Translation: the arrows step through the āyāt · tap a word for its āyah'); }
  else { if (TRM.prev === 'hide') setMode('hide'); trmShow(); paint(); trmPlace(); }
}
function mmMode(on) {
  if (on === MM.on) return;
  if (on && typeof AN !== 'undefined' && AN.on) annMode(false);
  if (on && TJ.on) tjMode(false);
  MM.on = on; document.body.classList.toggle('memo', on); $('#mmBtn').classList.toggle('on', on);
  if (on) {
    MM.prevMode = opt.mode; MM.blank = true; if (opt.mode !== 'follow') setMode('follow'); MM.r = null; mmMenu(); let r = SELR ? SELR.slice() : null; if (!r) {                                       // carry on with the section left unfinished last time, keeping its count
      const L = store.get('mmLast', null), c = L && MMC[L[0] + '-' + L[1]];
      if (L && c && c.n < mmN()) { r = L.slice(); setTimeout(() => toast(`Carrying on with ${selName(r)} — recited ${c.n} of ${mmN()} times so far`, 3500), 400); }
    }
    if (r) mmSet(r); else paint();
    const sd = $('#mzSide'), sr = document.body.classList.contains('rail') && sd ? sd.getBoundingClientRect() : null; $('#mmTools').style.setProperty('--mmw', (sr ? Math.max(84, Math.round(sr.width)) : 92) + 'px');
    toast('Long-press the number of an āyah to choose it for memorising — it is hidden · long-press more numbers to add the āyāt after it (or long-press and drag) · a tap plays an āyah or word · Play, Reveal, Loop and Recite are on the right · every whole recitation from memory counts towards 30', 7000);
  } else {
    mmAudioStop(); try { if (player.state().active && PL && PL.sel) player.toggle(); } catch (e) {}
    if (MM.r && mmC().n < mmN()) store.set('mmLast', MM.r.slice()); else if (MM.r) store.set('mmLast', null);   // remembered until it is finished
    MM.r = null; setMode(MM.prevMode || opt.mode); paint();
  }
}
setInterval(() => { if (MM.on) mmMenu(); }, 1000);

// ---- tajweed mode: the rules marked on the words as they are recited; the full breakdown on the opposite page ----
// colours and markings from "Tajweed Practice" (Lantern Academy): the table of the Basic Rules of Tajweed
const TJR = {
  1: ['#ffd400', 'f', 'Ghunnah', 'غُنَّة', 'Nūn or mīm with a shaddah: hold the nasal sound for 2 counts'],
  2: ['#6e6e6e', 'r', 'Iẓhār', 'إِظْهَار', 'Nūn sākinah / tanwīn before a throat letter: pronounce the nūn clearly, no ghunnah'],
  3: ['#1e8449', 'f', 'Idghām with ghunnah', 'إِدْغَام بِغُنَّة', 'Merge the nūn into the next letter (ي ن م و) with ghunnah for 2 counts'],
  26: ['#1e8449', 'f', 'Idghām without ghunnah', 'إِدْغَام بِغَيْرِ غُنَّة', 'Merge the nūn completely into the ل or ر — no ghunnah'],
  4: ['#8e44ad', 'f', 'Iqlāb', 'إِقْلَاب', 'Nūn sākinah / tanwīn before ب: change it to a mīm and hide it with ghunnah, 2 counts'],
  5: ['#1f3a93', 'f', 'Ikhfāʼ', 'إِخْفَاء', 'Hide the nūn sākinah / tanwīn with ghunnah for 2 counts'],
  6: ['#58d68d', 'f', 'Idghām of mīm sākinah', 'إِدْغَام شَفَوِي', 'Merge the mīm into the next mīm with ghunnah'],
  7: ['#ff6fae', 'f', 'Ikhfāʼ of mīm sākinah', 'إِخْفَاء شَفَوِي', 'Mīm sākinah before ب: lips lightly together, ghunnah for 2 counts'],
  8: ['#6e6e6e', 'r', 'Iẓhār of mīm sākinah', 'إِظْهَار شَفَوِي', 'Pronounce the mīm clearly, without ghunnah'],
  9: ['#e0342b', 'r', 'Madd aṣlī', 'اَلْمَدُّ الْأَصْلِيُّ', 'Natural madd: 2 counts'],
  10: ['#e0342b', 'r', 'Madd ʿiwaḍ', 'اَلْمَدُّ الْعِوَضُ', 'Stopping on fatḥatayn: read it as an alif, 2 counts'],
  11: ['#e0342b', 'r', 'Madd līn', 'مَدُّ اللِّين', 'Stopping after a soft و / ي: 2 counts'],
  12: ['#1f6fe0', 'r', 'Madd muttaṣil', 'اَلْمَدُّ الْمُتَّصِلُ', 'Hamzah after the madd in the same word: 4 counts'],
  13: ['#1f6fe0', 'r', 'Madd munfaṣil', 'اَلْمَدُّ الْمُنْفَصِلُ', 'Hamzah at the start of the next word: 4 counts'],
  14: ['#2e8b57', 'r', 'Madd lāzim', 'اَلْمَدُّ اللَّازِمُ', 'Shaddah or sukūn after the madd (and the opening letters): 6 counts'],
  15: ['#8e44ad', 'r', 'Madd ʿāriḍ', 'اَلْمَدُّ الْعَارِضُ', 'Stopping on the letter after a madd: 2, 4 or 6 counts'],
  16: ['#f39c12', 'r', 'Hāʼ al-kināyah (1 count)', 'هَاءُ الْكِنَايَة', 'A sukūn or madd before the hāʼ: keep it short, 1 count'],
  17: ['#6e6e6e', 'r', 'Hāʼ al-kināyah — ṣilah ṣughrā', 'اَلصِّلَةُ الصُّغْرَى', 'Join the hāʼ to a small و / ي: 2 counts'],
  18: ['#1f6fe0', 'r', 'Hāʼ al-kināyah — ṣilah kubrā', 'اَلصِّلَةُ الْكُبْرَى', 'A hamzah follows: stretch the ṣilah 4 counts'],
  19: ['#a93226', 'f', 'Qalqalah kubrā', 'اَلْقَلْقَلَةُ الْكُبْرَى', 'Stopping on ق ط ب ج د: a strong echo'],
  20: ['#f1948a', 'f', 'Qalqalah ṣughrā', 'اَلْقَلْقَلَةُ الصُّغْرَى', 'Sukūn on ق ط ب ج د in the middle: a light echo'],
  21: ['#111111', 'r', 'Istiʿlāʼ (full-mouth letter)', 'اَلْحُرُوفُ الْمُسْتَعْلِيَة', 'خص ضغط قظ: raise the back of the tongue — a heavy letter'],
  22: ['#7b4a12', 'f', 'Tafkhīm of rāʼ', 'تَفْخِيمُ الرَّاء', 'Rāʼ with ḍammah or fatḥah (or after them): a heavy rāʼ'],
  23: ['#d2a679', 'f', 'Tarqīq of rāʼ', 'تَرْقِيقُ الرَّاء', 'Rāʼ with kasrah (or after it): a light rāʼ'],
  24: ['#555555', 'f', 'Tafkhīm of lām (Allah)', 'تَفْخِيمُ اللَّام', 'After a ḍammah or fatḥah: a heavy lām in the Name of Allah'],
  25: ['#b8b8b8', 'f', 'Tarqīq of lām (Allah)', 'تَرْقِيقُ اللَّام', 'After a kasrah: a light lām in the Name of Allah'],
};
// what each rule asks of the reciter, in Arabic (for "Arabic only")
const TJR_AR = {
  1: 'النُّونُ وَالْمِيمُ الْمُشَدَّدَتَانِ: غُنَّةٌ بِمِقْدَارِ حَرَكَتَيْنِ',
  2: 'النُّونُ السَّاكِنَةُ أَوِ التَّنْوِينُ قَبْلَ حَرْفٍ حَلْقِيٍّ: تُظْهَرُ النُّونُ بِلَا غُنَّةٍ',
  3: 'تُدْغَمُ النُّونُ فِي (ي ن م و) مَعَ غُنَّةٍ بِمِقْدَارِ حَرَكَتَيْنِ',
  26: 'تُدْغَمُ النُّونُ فِي اللَّامِ أَوِ الرَّاءِ إِدْغَامًا كَامِلًا بِلَا غُنَّةٍ',
  4: 'النُّونُ السَّاكِنَةُ أَوِ التَّنْوِينُ قَبْلَ الْبَاءِ: تُقْلَبُ مِيمًا مُخْفَاةً بِغُنَّةٍ، حَرَكَتَانِ',
  5: 'تُخْفَى النُّونُ السَّاكِنَةُ أَوِ التَّنْوِينُ مَعَ غُنَّةٍ بِمِقْدَارِ حَرَكَتَيْنِ',
  6: 'تُدْغَمُ الْمِيمُ السَّاكِنَةُ فِي الْمِيمِ بَعْدَهَا مَعَ الْغُنَّةِ',
  7: 'الْمِيمُ السَّاكِنَةُ قَبْلَ الْبَاءِ: تُخْفَى بِانْطِبَاقٍ خَفِيفٍ لِلشَّفَتَيْنِ مَعَ غُنَّةٍ، حَرَكَتَانِ',
  8: 'تُظْهَرُ الْمِيمُ السَّاكِنَةُ بِلَا غُنَّةٍ',
  9: 'الْمَدُّ الطَّبِيعِيُّ: حَرَكَتَانِ',
  10: 'الْوَقْفُ عَلَى تَنْوِينِ الْفَتْحِ: يُقْرَأُ أَلِفًا، حَرَكَتَانِ',
  11: 'الْوَقْفُ بَعْدَ الْوَاوِ أَوِ الْيَاءِ السَّاكِنَتَيْنِ بَعْدَ فَتْحٍ: حَرَكَتَانِ',
  12: 'الْهَمْزَةُ بَعْدَ حَرْفِ الْمَدِّ فِي الْكَلِمَةِ نَفْسِهَا: أَرْبَعُ حَرَكَاتٍ',
  13: 'الْهَمْزَةُ فِي أَوَّلِ الْكَلِمَةِ التَّالِيَةِ: أَرْبَعُ حَرَكَاتٍ',
  14: 'سُكُونٌ أَوْ شَدَّةٌ بَعْدَ حَرْفِ الْمَدِّ (وَالْحُرُوفُ الْمُقَطَّعَةُ): سِتُّ حَرَكَاتٍ',
  15: 'الْوَقْفُ عَلَى الْحَرْفِ الَّذِي بَعْدَ الْمَدِّ: حَرَكَتَانِ أَوْ أَرْبَعٌ أَوْ سِتٌّ',
  16: 'قَبْلَ الْهَاءِ سَاكِنٌ أَوْ مَدٌّ: تُقْرَأُ قَصِيرَةً، حَرَكَةً وَاحِدَةً',
  17: 'تُوصَلُ الْهَاءُ بِوَاوٍ أَوْ يَاءٍ صَغِيرَةٍ: حَرَكَتَانِ',
  18: 'بَعْدَهَا هَمْزَةٌ: تُمَدُّ الصِّلَةُ أَرْبَعَ حَرَكَاتٍ',
  19: 'الْوَقْفُ عَلَى (ق ط ب ج د): قَلْقَلَةٌ قَوِيَّةٌ',
  20: '(ق ط ب ج د) سَاكِنَةٌ فِي وَسَطِ الْكَلَامِ: قَلْقَلَةٌ خَفِيفَةٌ',
  21: '(خص ضغط قظ): يُرْفَعُ أَقْصَى اللِّسَانِ، حَرْفٌ مُفَخَّمٌ',
  22: 'الرَّاءُ الْمَضْمُومَةُ أَوِ الْمَفْتُوحَةُ (أَوْ بَعْدَهُمَا): رَاءٌ مُفَخَّمَةٌ',
  23: 'الرَّاءُ الْمَكْسُورَةُ (أَوْ بَعْدَ كَسْرٍ): رَاءٌ مُرَقَّقَةٌ',
  24: 'بَعْدَ ضَمٍّ أَوْ فَتْحٍ: تُفَخَّمُ اللَّامُ فِي لَفْظِ الْجَلَالَةِ',
  25: 'بَعْدَ كَسْرٍ: تُرَقَّقُ اللَّامُ فِي لَفْظِ الْجَلَالَةِ',
};
let tjArOnly = !!store.get('tjArOnly', false);
const tjDesc = (r) => tjArOnly ? `<span class="tjArO" dir="rtl" lang="ar"><b>${TJR[r][3]}</b> — ${TJR_AR[r]}</span>` : null;
const TJ = { on: false, data: null, g: -1, sig: '', vk: null };
// the rules to show, chosen in the key (everyone starts with all of them)
let tjSel = new Set(store.get('tjRules', Object.keys(TJR).map(Number)));
function tjData(g) { const [toks, R] = TJ.data[g]; return [toks, R.map((rs) => (rs || []).filter((x) => tjSel.has(x[0])))]; }
function tjSetRules(list) { tjSel = new Set(list); store.set('tjRules', [...tjSel]); TJ.sig = ''; TF.last = ''; tjTick(); }
const tjAr = (t) => t.replace(/[\u0600-\u06FF][\u0600-\u06FF\s/]*[\u0600-\u06FF]|[\u0600-\u06FF]/g, (m) => `<bdi lang="ar">${m}</bdi>`);   // Arabic letters inside English
function tjLoad() { if (TJ.data) return; TJ.data = 'loading'; fetch('data/tajweed.json').then((r) => r.json()).then((j) => { TJ.data = j; TJ.sig = ''; TF.last = ''; tjTick(); }).catch(() => { TJ.data = null; }); }
function tjWords(g) { const out = []; for (let k = firstK(g); k >= 0 && k < W.length && W[k].v === g; k++) if (W[k].n) out.push(k); return out; }
const TJA = { a: null, g: -1, k: -1, id: 0 };
const TJ_REC = 'Husary_128kbps';                      // Mahmoud Khalil al-Husary, āyah by āyah
function tjPlaying() { return !!TJA.a; }
function tjAudioStop() { TJA.id++; if (TJA.a) { TJA.a.onended = TJA.a.onerror = null; TJA.a.pause(); } TJA.a = null; TJA.k = -1; }
function tjStopAny() { tjAudioStop(); try { if (player.state().active) player.stop(); } catch (e) {} try { if (TAP.a) tapStop(); } catch (e) {} }
async function tjPlay(g) {
  tjStopAny(); const id = TJA.id, k0 = firstK(g), w = W[k0];
  TJA.g = g; TJA.k = k0 - 1;
  const fn = S3(w.s) + S3(w.a) + '.mp3', src = await tapSrc(`audio/ev_${TJ_REC}/${fn}`, `https://everyayah.com/data/${TJ_REC}/${fn}`);
  if (id !== TJA.id) return;
  const a = TJA.a = new Audio(src);
  a.onended = () => { if (TJA.a === a) { tjAudioStop(); TJ.sig = ''; tjTick(); } };
  a.onerror = () => { if (TJA.a === a) { tjAudioStop(); toast('Could not play al-Husary for this āyah — it needs the internet the first time'); TJ.sig = ''; tjTick(); } };
  a.play().catch(() => {}); TJ.sig = ''; tjTick();
}
function tjFollow() {                                  // which word al-Husary is on: the āyah's time shared out by the length of each word
  const a = TJA.a; if (!a || !a.duration || !isFinite(a.duration)) return;
  const ks = tjWords(TJA.g); if (!ks.length) return;
  const L = ks.map((k) => Math.max(2, W[k].n.length)), tot = L.reduce((x, y) => x + y, 0), lead = Math.min(0.5, a.duration * 0.04), f = (a.currentTime - lead) / Math.max(0.1, a.duration - 2 * lead) * tot;
  let c = 0, kk = ks[0] - 1; if (f >= 0) for (let i = 0; i < ks.length; i++) { kk = ks[i]; c += L[i]; if (f < c) break; }
  TJA.k = kk;
}
function tjOnPage(g, p) { const r = pageRange[p]; if (!r) return false; for (let k = firstK(g); k >= 0 && k < W.length && W[k].v === g; k++) if (k >= r[0] && k < r[1]) return true; return false; }
function tjToPage(p) {                                 // the verse to study becomes the first one that starts on page p
  const r = pageRange[p]; if (!r) return;
  tjStopAny(); if (listening) stopListening();
  let g = -1; for (let k = r[0]; k < r[1]; k++) if (W[k].n && firstK(W[k].v) === k) { g = W[k].v; break; }
  if (g < 0) g = W[r[0]].v;
  TJ.g = g; TJ.view = p; const kk = firstK(g); if (eOf[kk] >= 0) ptr = eOf[kk]; lastHeardW = -1; TJ.sig = ''; paint();
}
function tjVerse() { if (tjPlaying()) return (TJ.g = TJA.g); if (listening && lastHeardW >= 0) return W[lastHeardW].v; return TJ.g; }
function tjUpTo(g) { if (tjPlaying() && TJA.g === g) return TJA.k; if (listening && lastHeardW >= 0 && W[lastHeardW].v === g) return lastHeardW; return 1e9; }
let tjMeas = null;
function tjFrac(tok, a, b) {                          // where in the word (from the right) the rule's letters sit
  if (!tjMeas) { tjMeas = document.createElement('span'); tjMeas.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;direction:rtl;font:48px 'Noto Naskh Arabic','Amiri','Scheherazade New',serif"; document.body.appendChild(tjMeas); }
  tjMeas.textContent = tok; const tn = tjMeas.firstChild, sp = tjMeas.getBoundingClientRect();
  try { const r = document.createRange(); r.setStart(tn, a); r.setEnd(tn, b); const q = r.getBoundingClientRect(); if (q.width > 0.5 && sp.width > 0) return [Math.max(0, (sp.right - q.right) / sp.width), Math.min(1, (sp.right - q.left) / sp.width)]; } catch (e) {}
  return [a / tok.length, b / tok.length];
}
function tjDraw() {
  book.querySelectorAll('.tjL').forEach((e) => e.remove());
  if (!TJ.on || !Array.isArray(TJ.data)) return;
  const g = tjVerse(); if (g < 0 || !TJ.data[g]) return;
  const [toks, R] = tjData(g), ks = tjWords(g), upTo = tjUpTo(g), M = IMGM();
  const layers = new Map();
  const layer = (pe) => { let L = layers.get(pe); if (!L) { L = document.createElement('div'); L.className = 'tjL'; pe.appendChild(L); layers.set(pe, L); } return L; };
  ks.forEach((k, i) => {
    if (k > upTo || !R[i] || !R[i].length) return;
    let pe, x0, x1, y0, y1;
    if (M) {
      pe = book.querySelector(`.page[data-p="${W[k].p}"]`); if (!pe) return;
      const l = M.w[4 * k + 1]; if (!l) return; const ys = M.pages[M.w[4 * k] - 1][2], H = M.H, pw = pe.offsetWidth, ph = pe.offsetHeight;
      x0 = M.w[4 * k + 2] / 1000 * pw; x1 = M.w[4 * k + 3] / 1000 * pw; y0 = ys[2 * (l - 1)] / H * ph; y1 = ys[2 * (l - 1) + 1] / H * ph;
    } else {
      const el = book.querySelector(`.w[data-k="${k}"]`); if (!el) return; pe = el.closest('.page'); if (!pe) return;
      const pr = pe.getBoundingClientRect(), sc = pr.width / pe.offsetWidth || 1, gl = el.querySelector('.g') || el, r = gl.getBoundingClientRect();
      x0 = (r.left - pr.left) / sc; x1 = (r.right - pr.left) / sc; y0 = (r.top - pr.top) / sc; y1 = (r.bottom - pr.top) / sc;
    }
    const L = layer(pe), w = x1 - x0, h = y1 - y0;
    for (const [rule, a, b] of R[i]) {
      const T = TJR[rule]; if (!T) continue;
      const [f0, f1] = tjFrac(toks[i], a, b), wd = Math.max(7, (f1 - f0) * w), xr = x1 - f0 * w;
      const m = document.createElement('i'); m.className = 'tjM ' + (T[1] === 'f' ? 'tjF' : 'tjR'); m.style.setProperty('--c', T[0]);
      const pad = T[1] === 'r' ? 3 : 0;
      Object.assign(m.style, { left: (xr - wd - pad) + 'px', width: (wd + pad * 2) + 'px', top: (y0 + h * 0.06 - pad) + 'px', height: (h * 0.88 + pad * 2) + 'px' });
      m.title = T[2];
      L.appendChild(m);
    }
  });
}
function tjColour(tok, rules) {                        // the word in Arabic with each rule's letters marked in its colour
  const cuts = []; for (const [r, a, b] of rules) cuts.push([a, b, r]); cuts.sort((x, y) => x[0] - y[0]);
  let h = '', p = 0;
  for (const [a, b, r] of cuts) { if (a < p) continue; h += tok.slice(p, a); const T = TJR[r]; h += `<span class="${T[1] === 'f' ? 'tjF' : 'tjR'}" style="--c:${T[0]}">${tok.slice(a, b)}</span>`; p = b; }
  return h + tok.slice(p);
}
function tjBreakdown(g) {
  const [toks, R] = tjData(g), s = sOfG(g), ay = g - VOFF[s] + 1, ks = tjWords(g), upTo = tjUpTo(g);
  let h = tjArOnly ? `<div class="tfHead" dir="rtl" lang="ar">أَحْكَامُ التَّجْوِيدِ · ${AR[s - 1]} ${arNum(ay)}</div>` : `<div class="tfHead">Tajweed · ${NAMES[s - 1]} ${ay}<small>The Basic Rules of Tajweed</small></div>`;
  let nowI = -1; if (upTo < 1e9) toks.forEach((t, i) => { if (R[i] && R[i].length && ks[i] <= upTo) nowI = i; });
  h += '<div class="tjRows">';
  toks.forEach((t, i) => {
    if (!R[i] || !R[i].length) return;
    const seen = new Set(), now = i === nowI;
    h += `<div class="tjRow${now ? ' now' : ''}" data-k="${ks[i]}"><b class="tjW" dir="rtl" lang="ar">${tjColour(t, R[i])}</b><div class="tjRs">`;
    for (const [r] of R[i]) { if (seen.has(r)) continue; seen.add(r); const T = TJR[r]; if (tjArOnly) { h += `<div class="tjOne"><i class="${T[1] === 'f' ? 'tjF' : 'tjR'} tjSw" style="--c:${T[0]}"></i>${tjDesc(r)}</div>`; continue; } h += `<div class="tjOne"><i class="${T[1] === 'f' ? 'tjF' : 'tjR'} tjSw" style="--c:${T[0]}"></i><span><b>${T[2]}</b> <span lang="ar">${T[3]}</span> — ${tjAr(T[4])}</span></div>`; }
    h += '</div></div>';
  });
  return h + '</div>';
}
function tjKeepToVerse() { tjFollow(); }
function tjTick() {
  if (!TJ.on) return;
  tjKeepToVerse();
  // reciting yourself: the recognition carries on into the next āyāt (only al-Husary's playback stops at the end of the āyah);
  // the āyah being studied follows you, so the rules shown are always those of the āyah you are on
  if (listening && lastHeardW >= 0 && W[lastHeardW].v !== TJ.g) TJ.g = W[lastHeardW].v;
  const g = tjVerse(), sig = g + ':' + tjUpTo(g) + ':' + shown.join(',') + ':' + (Array.isArray(TJ.data) ? 1 : 0);
  if (sig !== TJ.sig && Array.isArray(TJ.data)) { TJ.sig = sig; tjDraw(); TF.last = ''; tfUpdate(); tjMenu(); } else if (!Array.isArray(TJ.data)) tjMenu();
}
setInterval(tjTick, 150);
// how strong the circled tajweed rules are drawn (slider in the tajweed tools)
function tjRing() { document.documentElement.style.setProperty('--tjRo', (store.get('tjRing', 85) / 100).toFixed(2)); }
tjRing();
function tjMenu() {
  let t = $('#tjTools');
  if (!t) {
    t = document.createElement('div'); t.id = 'tjTools';
    const I = { prev: '<path d="M15 6l-6 6 6 6"/>', play: '<path d="M8 5l11 7-11 7z"/>', next: '<path d="M9 6l6 6-6 6"/>', again: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', key: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="3.5"/><rect x="4" y="13" width="7" height="7" rx="3.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>', done: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' };
    const L = { prev: 'Back', play: 'Play', next: 'Next', again: 'Repeat', mic: 'Recite', key: 'Key', done: 'Done' };
    t.innerHTML = '<div class="mmSec"></div><div class="mmGrid">' + ['prev', 'next', 'play', 'again', 'mic', 'key', 'done'].map((k) => `<button data-tj="${k}" title="${L[k]}" aria-label="${L[k]}"><svg viewBox="0 0 24 24">${I[k]}</svg><small>${L[k]}</small></button>`).join('') + `</div><label class="tjSzL"><span>Text size</span><input type="range" id="tjSz" min="50" max="160" step="5" value="${store.get('tjSz', 100)}"></label><label class="tjSzL"><span>Circles</span><input type="range" id="tjRing" min="0" max="100" step="5" value="${store.get('tjRing', 85)}" aria-label="How strong the circled rules are"></label>`;
    t.querySelector('#tjSz').addEventListener('input', (e) => { store.set('tjSz', +e.target.value); TF.last = ''; TF.g = -1; tfUpdate(); });
    t.querySelector('#tjRing').addEventListener('input', (e) => { store.set('tjRing', +e.target.value); tjRing(); });
    t.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tj]'); if (!b) return; const k = b.dataset.tj; if ((k === 'play' || k === 'again' || k === 'mic') && !tjPlaying() && !listening) { const u = tfUncovered() || shown[0]; if (u && !tjOnPage(TJ.g, u)) tjToPage(u); } const g = tjPlaying() ? TJA.g : tjVerse();
      if (k === 'done') return tjMode(false);
      if (k === 'key') return tjKey();
      if (k === 'prev' || k === 'next') { const ng = Math.max(0, Math.min(6235, (g < 0 ? 0 : g) + (k === 'next' ? 1 : -1))); tjStopAny(); if (listening) stopListening(); TJ.g = ng; const kk = firstK(ng); if (!shown.includes(W[kk].p)) { page = W[kk].p; render(); } ptr = eOf[kk] >= 0 ? eOf[kk] : ptr; lastHeardW = -1; paint(); }
      const tjGo = (how) => { TJ.act = how; clearTimeout(TJ.stopT); TJ.stopT = 0; tjStopAny(); if (listening) stopListening(); TJ.g = g; TF.g = -1;
        if (how === 'play') tjPlay(g);
        else { const kk = firstK(g); if (eOf[kk] >= 0) ptr = eOf[kk]; lastHeardW = -1; for (const w of tjWords(g)) wst[w] = 0; paint(); startListening(); } };
      if (k === 'again') tjGo(TJ.act || 'play');
      if (k === 'play') { if (tjPlaying() && TJA.g === TJ.g) { if (TJA.a.paused) TJA.a.play().catch(() => {}); else TJA.a.pause(); } else tjGo('play'); }
      if (k === 'mic') { if (listening) stopListening(); else { TJ.act = 'mic'; clearTimeout(TJ.stopT); TJ.stopT = 0; tjStopAny(); const kk = firstK(g); if (eOf[kk] >= 0) ptr = eOf[kk]; lastHeardW = -1; for (const w of tjWords(g)) wst[w] = 0; paint(); startListening(); } }
      setTimeout(() => { TJ.sig = ''; tjTick(); }, 300);
    });
    document.body.appendChild(t);
  }
  const g = tjVerse(); t.querySelector('.mmSec').textContent = g >= 0 ? `${NAMES[sOfG(g) - 1]} ${g - VOFF[sOfG(g)] + 1}` : 'Tap an āyah';
  t.querySelector('[data-tj=play]').classList.toggle('on', tjPlaying() && !TJA.a.paused);
  t.querySelector('[data-tj=mic]').classList.toggle('on', !!listening);
}
// ---------- the tajweed book ("Tajweed Practice"): each rule explained, with whole short verses recited by al-Husary ----------
// (the lessons are in data/tjbook.json and the verses in tajweed/examples.js, both shared with the Tajweed page of the menu)
const TB = { d: null, p: null };
async function tbData() { if (!TB.d) { try { TB.d = await (await fetch('data/tjbook.json')).json(); } catch (e) { TB.d = null; } } return TB.d; }
function tbStop() { if (TB.p) TB.p.stop(); }
async function tbOpen(n) {
  const D = await tbData(); if (!D || !D[n]) { toast('The explanation could not be opened'); return; }
  if (!window.TjEx) await new Promise((r) => { const s = document.createElement('script'); s.src = 'tajweed/examples.js'; s.onload = s.onerror = r; document.head.appendChild(s); });
  if (!window.TjEx) { toast('The explanation could not be opened'); return; }
  const R = D[n], T = TJR[n] || []; tbStop();
  let o = $('#tbOv'); if (!o) { o = document.createElement('div'); o.id = 'tbOv'; document.body.appendChild(o); }
  o.innerHTML = `<div class="tbC" role="dialog" aria-label="${clsEsc(R.t)}"><div class="tbH"><div><span lang="ar" class="tbAr">${R.ar}</span><h3>${clsEsc(R.t)}</h3>${T[2] ? `<small><i class="${T[1] === 'f' ? 'tjF' : 'tjR'} tjSw" style="--c:${T[0]}"></i> ${clsEsc(T[2])} — colour in the app</small>` : ''}</div><button class="tbX" aria-label="Close">✕</button></div>` +
    R.x.map((p) => `<p>${p}</p>`).join('') +
    '<div class="tbE">Examples — tap a verse to hear al-Husary; the rules appear as he recites them</div><div class="tbXs"></div>' +
    '<p class="tbSrc">From “Tajweed Practice — The Basic Rules of Tajweed”. Word timings: quran-align by Colin Fair (CC BY 4.0).</p></div>';
  o.onclick = (e) => { if (e.target === o || e.target.closest('.tbX')) { tbStop(); o.classList.remove('on'); } };
  o.onpointerdown = () => tjStopAny();
  o.classList.add('on'); o.querySelector('.tbC').scrollTop = 0;
  TB.p = window.TjEx.show(o.querySelector('.tbXs'), D, n, { base: '', toast });
}
function tjKey() {
  let o = $('#tjKey'); if (!o) { o = document.createElement('div'); o.id = 'tjKey'; document.body.appendChild(o); o.onclick = (e) => { if (e.target === o || e.target.closest('.tjKx')) o.classList.remove('on'); }; }
  o.innerHTML = '<div class="tjKc"><div class="tjKh"><b>The Basic Rules of Tajweed</b><span lang="ar">أَحْكَامُ التَّجْوِيدِ</span><button class="tjKx">✕</button></div>' +
    `<div class="tjKs tjLang"><span>Language of the rules</span><span><button data-lg="en" class="${tjArOnly ? '' : 'on'}">English + Arabic</button><button data-lg="ar" class="${tjArOnly ? 'on' : ''}" lang="ar">عربي فقط</button></span></div>` +
    '<div class="tjKs">Tick the rules to show — leave off the ones not learnt yet.<span><button data-ka="all">All</button><button data-ka="none">None</button></span></div>' +
    Object.entries(TJR).map(([n, T]) => `<label class="tjOne tjPick"><input type="checkbox" data-r="${n}" ${tjSel.has(+n) ? 'checked' : ''}><i class="${T[1] === 'f' ? 'tjF' : 'tjR'} tjSw" style="--c:${T[0]}"></i>${tjArOnly ? tjDesc(+n) : `<span><b>${n === '26' ? '' : n + '. '}${T[2]}</b> <span lang="ar">${T[3]}</span><br><small>${tjAr(T[4])}</small></span>`}<button class="tbBtn" data-tbk="${n}" title="Explanation and examples" aria-label="Explanation and examples"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5c-.8 0-1.5.7-1.5 1.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.7 1.5 1.5z"/></svg></button></label>`).join('') + '</div>';
  o.querySelectorAll('[data-lg]').forEach((bt) => (bt.onclick = (e) => { e.preventDefault(); tjArOnly = bt.dataset.lg === 'ar'; store.set('tjArOnly', tjArOnly); TJ.sig = ''; TF.last = ''; tjTick(); tjKey(); }));
  o.querySelectorAll('[data-tbk]').forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); tbOpen(+b.dataset.tbk); }));
  o.querySelectorAll('[data-r]').forEach((c) => (c.onchange = () => tjSetRules([...o.querySelectorAll('[data-r]:checked')].map((x) => +x.dataset.r))));
  o.querySelectorAll('[data-ka]').forEach((bt) => (bt.onclick = (e) => { e.preventDefault(); const on = bt.dataset.ka === 'all'; o.querySelectorAll('[data-r]').forEach((c) => (c.checked = on)); tjSetRules(on ? Object.keys(TJR).map(Number) : []); }));
  o.classList.add('on');
}
function tjMode(on) {
  if (on === TJ.on) return;
  if (on) { if (typeof AN !== 'undefined' && AN.on) annMode(false); if (MM.on) mmMode(false); tjStopAny(); }
  TJ.on = on; document.body.classList.toggle('tajweed', on); $('#tjBtn').classList.toggle('on', on);
  if (on) {
    tjLoad(); const k = E[Math.min(ptr, E.length - 1)]; TJ.g = W[k].v; TJ.sig = ''; tjMenu(); tjTick();
    const sd = $('#mzSide'), sr = document.body.classList.contains('rail') && sd ? sd.getBoundingClientRect() : null; $('#tjTools').style.setProperty('--mmw', (sr ? Math.max(84, Math.round(sr.width)) : 92) + 'px');
    toast('Tajweed: tap an āyah, then Play to hear al-Husary recite it or Recite — the rules light up word by word; the full breakdown is on the opposite page');
  } else { tjAudioStop(); tjDraw(); TF.last = ''; tfUpdate(); }
}

function tfToggle() { TF.on = !TF.on; if (!TF.on && SELR && !LS.on) selSet(-1); store.set('tfOn', TF.on); TF.last = ''; tfPlace(); tfUpdate(); toast(TF.on ? 'Tafseer on — it shows on the page opposite the one being read' : 'Tafseer off'); }
function tfLoad() {
  if (TJ.on) return tjLoad();
  if (tfIsSj()) return ghLoad();
  if (opt.tfBook === 'jassas') { if (TF.jassas) return; TF.jassas = 'loading';
    fetch('data/jassas.json').then((r) => r.json()).then((j) => { TF.jassas = j; TF.last = ''; tfUpdate(); }).catch(() => { TF.jassas = null; }); return; }
  if (opt.tfBook === 'ahkam') { if (TF.ahkam) return; TF.ahkam = 'loading';
    fetch('data/ahkam.json').then((r) => r.json()).then((j) => { TF.ahkam = j; TF.last = ''; tfUpdate(); }).catch(() => { TF.ahkam = null; }); return; }
  if (opt.tfBook === 'asbab') { if (TF.asbab) return; TF.asbab = 'loading';
    fetch('data/asbab.json').then((r) => r.json()).then((j) => { TF.asbab = j; TF.last = ''; tfUpdate(); }).catch(() => { TF.asbab = null; }); return; }
  if (opt.tfBook === 'irab') { if (TF.irab) return; TF.irab = 'loading';
    fetch('data/irab.json').then((r) => r.json()).then((j) => { TF.irab = j; TF.last = ''; tfUpdate(); }).catch(() => { TF.irab = null; }); return; }
  if (opt.tfBook === 'usm') { if (TF.usm) return; TF.usm = 'loading';
    fetch('data/usmani.json').then((r) => r.json()).then((j) => { TF.usm = j; TF.last = ''; tfUpdate(); }).catch(() => { TF.usm = null; }); return; }
  if (opt.tfBook === 'jal') { if (TF.jal) return; TF.jal = 'loading';
    fetch('data/jalalayn.json').then((r) => r.json()).then((j) => { TF.jal = j; TF.last = ''; tfUpdate(); }).catch(() => { TF.jal = null; }); return; }
  if (TF.en) return; TF.en = 'loading';
  fetch('data/tafsir_en.json').then((r) => r.json()).then((j) => { TF.en = j; TF.last = ''; tfUpdate(); }).catch(() => { TF.en = null; });
}
// the whole page's tafseer fits the page: the largest text size (up to 19px) at which nothing has to scroll
// the reader's own text size on top of the fitted size (100% = fits the page exactly; larger scrolls)
function tfFit(P) {
  tfFit0(P);
  const sc = store.get('tfSz', 100) / 100;
  if (sc !== 1) P.style.fontSize = (parseFloat(P.style.fontSize) * sc).toFixed(2) + 'px';
  P.classList.toggle('sjScroll', P.scrollHeight > P.clientHeight + 1);
  document.querySelectorAll('#tfSz').forEach((v) => { v.value = store.get('tfSz', 100); const o = v.parentElement.parentElement.querySelector('#tfSzV') || v.parentElement.querySelector('#tfSzV'); if (o) o.textContent = v.value + '%'; });
}
function tfSzBar() { if (document.body.classList.contains('rail')) return '';   // with the side bars it sits above the left-hand buttons instead
  return `<div class="tfSzBar" dir="ltr"><span class="a1">A</span><input type="range" id="tfSz" min="50" max="200" step="5" value="${store.get('tfSz', 100)}" aria-label="Text size"><span class="a2">A</span><b id="tfSzV">${store.get('tfSz', 100)}%</b></div>`; }
document.addEventListener('input', (e) => { if (e.target && e.target.id === 'tfSz') { store.set('tfSz', +e.target.value); const P = TF.P || $('#tfPanel'); if (P) tfFit(P); } });
function tfFit0(P) {
  P.classList.remove('sjScroll');
  if (opt.tfBook === 'root' && !TJ.on) { P.style.fontSize = '13px'; return; }   // root words: a set size (the slider scales it); the page scrolls
  const fits = (v) => { P.style.fontSize = v + 'px'; return P.scrollHeight <= P.clientHeight + 1; };
  // the largest size from lo to hi that fits, found by halving; it starts near the size the previous page needed
  const best = (lo, hi, key) => {
    if (fits(hi)) return hi;
    const pv = TF.fitPrev && TF.fitPrev[key];
    if (pv > lo && pv < hi) { if (fits(pv)) { lo = pv; hi = Math.min(hi, pv * 1.2); if (!fits(Math.min(hi, pv + .25))) return pv; } else { hi = pv; lo = Math.max(lo, pv * .8); if (fits(lo)) {} else lo = Math.max(5, lo * .8); } }
    for (let i = 0; i < 8 && hi - lo > .12; i++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
    (TF.fitPrev ||= {})[key] = lo; return lo;
  };
  const isLong = TF_BIG[opt.tfBook] || opt.tfBook === 'irab' || opt.tfBook === 'jal' || opt.tfBook === 'asbab' || opt.tfBook === 'ahkam' || opt.tfBook === 'jassas';
  if ((tfIsSj() || isLong) && !TJ.on) {
    // the long books (al-Jalālayn, the iʿrāb, the big tafseers) never shrink below a readable size: past that the page scrolls instead
    if (isLong && !fits(12)) { P.style.fontSize = '12px'; return; }
    P.style.fontSize = best(isLong ? 12 : 5, 20, opt.tfBook).toFixed(2) + 'px'; return;
  }
  P.style.fontSize = best(6, 19, (TJ.on ? 'tj' : opt.tfBook)).toFixed(2) + 'px';
}
function tfUpdate(fresh) {
  // the tafseer is laid on the opposite page itself, so it slides, curls and turns with the pages
  const P = TF.P || (TF.P = $('#tfPanel')); if (!P) return;
  tfPlace();
  if (turning && !fresh) return;                       // (new pages being laid out under a page-turn do get it)
  const off = () => { P.classList.remove('on'); book.querySelectorAll('.page.tfCover').forEach((e) => e.classList.remove('tfCover')); if (P.parentElement !== document.body) document.body.appendChild(P); };
  if ((!TF.on && !TJ.on) || shown.length < 2 || document.body.classList.contains('celebrating')) return off();
  tfLoad();
  // the page being read: the reciter's place when listening, otherwise the next word due to be recited,
  // so the moment one page is finished the tafseer moves across and the other page can be read
  let [g, kNow] = ghNow(), k = kNow >= 0 ? kNow : firstK(g);
  let playing = false; try { playing = !!(LS.on && PL && player.state().active); } catch (e) {}
  if (!playing && E.length) { k = E[Math.min(ptr, E.length - 1)]; g = W[k].v; }
  if (TJ.on) {
    if (TF.back && shown[1] && !tjPlaying() && !listening) { TF.back = false; tjToPage(shown[1]); }
    else if (!shown.some((p) => tjOnPage(TJ.g, p)) && !tjPlaying() && !listening && shown.length) tjToPage(shown[0]);
    const gg = tjVerse(); if (gg >= 0) { g = gg; const u = tjUpTo(gg); k = u < 1e9 && u >= firstK(gg) ? u : firstK(gg); if (!(u < 1e9) && TJ.view && shown.includes(TJ.view) && tjOnPage(gg, TJ.view)) k = Math.max(k, pageRange[TJ.view][0]); }
  }
  if (TF.back) {                                       // just turned back a spread: the left-hand page is the one to read
    TF.back = false;
    if (playing) { TF.view = shown[1]; TF.viewG = g; } else if (shown[1]) { ptr = firstEOnPage(shown[1]); lastHeardW = -1; k = E[ptr]; g = W[k].v; }
  }
  let pNow = shown.find((p) => pageRange[p] && k >= pageRange[p][0] && k < pageRange[p][1]) || shown[0];
  if (playing && TF.view && shown.includes(TF.view) && g === TF.viewG) pNow = TF.view; else if (playing) TF.view = 0;
  const pages = [...book.querySelectorAll('.page')], cur = pages.find((e) => +e.dataset.p === pNow), other = pages.find((e) => e !== cur);
  if (!cur || !other) return off();
  cur.classList.remove('tfCover');
  if (P.parentElement !== other) { other.appendChild(P); }
  other.classList.add('tfCover'); P.classList.add('on');
  const r = other.getBoundingClientRect();
  const book_ = TJ.on ? 'tj' : ['siraj', 'words', 'jal', 'irab', 'asbab', 'ahkam', 'jassas', 'root', 'usm'].includes(opt.tfBook) ? opt.tfBook : 'en', key = (TJ.on ? 'tj:' + g + ':' + tjUpTo(g) : book_ + ':' + pNow + (book_ === 'root' ? ':' + TF.rootK : book_ === 'usm' ? ':' + TF.usmK : '')) + ':' + Math.round(r.width) + 'x' + Math.round(r.height);
  if (key !== TF.last) {
    if (book_ === 'tj') { if (!Array.isArray(TJ.data)) { P.innerHTML = '<div class="tfLoading">…</div>'; return; } TF.last = key; const same = TF.g === g && P.classList.contains('tjOn') && TF.tjSel === tjSel && P.querySelector('.tjRows');
      P.classList.add('tjOn'); P.style.fontSize = (Math.max(13, Math.min(20, r.width / 26)) * (store.get('tjSz', 100) / 100)).toFixed(1) + 'px';
      if (same) {                                       // same āyah: only the highlight moves, the page is not redrawn
        const tmp = document.createElement('div'); tmp.innerHTML = tjBreakdown(g); const nk = (tmp.querySelector('.tjRow.now') || {}).dataset;
        P.querySelectorAll('.tjRow').forEach((e) => e.classList.toggle('now', !!nk && e.dataset.k === nk.k));
      } else { P.innerHTML = tjBreakdown(g); P.scrollTop = 0; TF.tjSel = tjSel; P.dataset.p = 'tj-' + g; annTf(P); }
      TF.g = g;
      const nw = P.querySelector('.tjRow.now');          // scroll only when the word being read is about to leave the view
      if (nw) { const top = nw.offsetTop - P.scrollTop, bot = top + nw.offsetHeight; if (bot > P.clientHeight * 0.8 || top < 0) P.scrollTo({ top: Math.max(0, nw.offsetTop - P.clientHeight * 0.12), behavior: 'smooth' }); }
      return; }
    const data = book_ === 'root' ? true : book_ === 'usm' ? (Array.isArray(TF.usm) ? TF.usm : null) : book_ === 'siraj' || book_ === 'words' ? (GH && GH.e ? GH : null) : book_ === 'jal' ? (Array.isArray(TF.jal) ? TF.jal : null) : book_ === 'irab' ? (Array.isArray(TF.irab) ? TF.irab : null) : book_ === 'asbab' ? (TF.asbab && typeof TF.asbab === 'object' ? TF.asbab : null) : book_ === 'ahkam' ? (TF.ahkam && typeof TF.ahkam === 'object' ? TF.ahkam : null) : book_ === 'jassas' ? (TF.jassas && typeof TF.jassas === 'object' ? TF.jassas : null) : (Array.isArray(TF.en) ? TF.en : null);
    if (!data) { P.innerHTML = '<div class="tfLoading">…</div>'; return; }
    TF.last = key; P.classList.remove('tjOn');
    const [a, b] = pageRange[pNow], gs = []; for (let x = a; x < b; x++) if (W[x].s && gs[gs.length - 1] !== W[x].v) gs.push(W[x].v);
    let h = '';
    if (book_ === 'root') {                           // Root words: tap any word on the page for its full root breakdown
      const k = TF.rootK, here = k >= 0 && W[k] && W[k].p === pNow;
      h += `<div class="tfHead">Root words<small>Quranic Arabic Corpus · Lane’s Lexicon</small></div>`;
      h += here ? `<div class="rootWH"><span lang="ar">${ilmEsc(W[k].n)}</span><small>${ilmRef(W[k].v)}</small></div><div class="rootP">${rootHTML(k)}</div>`
        : '<div class="tfNone">Tap any word on the page to see its root: the root\'s meaning, this word\'s form, the other words made from the root, and where else it comes in the Qur\'an.</div>';
    } else if (book_ === 'usm') {                    // Mufti Taqi Usmani: tap a word for its āyah's meaning
      const k = TF.usmK, here = k >= 0 && W[k] && W[k].p === pNow;
      h += `<div class="tfHead">The Meanings of the Noble Qur’an<small>Mufti Taqi Usmani</small></div>`;
      if (here) { const x = W[k].v, s = sOfG(x), ay = x - VOFF[s] + 1, esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        h += `<div class="rootWH"><span lang="ar">${ilmEsc(W[k].n)}</span><small>${NAMES[s - 1]} ${s}:${ay}</small></div><p class="tfV usmV" data-g="${x}"><span class="tfN">${ay}</span>${esc((TF.usm[s - 1] || [])[ay - 1])}</p>`; }
      else h += '<div class="tfNone">Tap any word on the page to see the meaning of its āyah here.</div>';
    } else if (book_ === 'en') {
      h += `<div class="tfHead">${[...new Set(gs.map(sOfG))].map((s) => NAMES[s - 1]).join(' · ')}<small>The Qur’an in Modern English · Talal Itani</small></div>`;
      for (const x of gs) { const s = sOfG(x), ay = x - VOFF[s] + 1; if (ay === 1) h += `<div class="tfSur">${s}. ${NAMES[s - 1]} <span lang="ar">${AR[s - 1]}</span></div>`; h += `<p class="tfV" data-g="${x}"><span class="tfN">${ay}</span>${(TF.en[s - 1] || [])[ay - 1] || ''}</p>`; }
    } else if (book_ === 'jassas') {                    // أحكام القرآن للجصاص: its chapters (أبواب) under the āyah each one opens with; tap a chapter to read it
      const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'), q = (t) => esc(t).replace(/[\{\[]([^{}\[\]]*)[\}\]]/g, '<span class="jq">﴿$1﴾</span>');
      h += `<div class="tfHead" dir="rtl" lang="ar">${[...new Set(gs.map(sOfG))].map((s) => AR[s - 1]).join(' · ')}<small>أحكام القرآن · أبو بكر الجصاص</small></div><div dir="rtl" class="jalP asbP jasP">`;
      let any = false, first = true;
      for (const x of gs) { const s = sOfG(x), ay = x - VOFF[s] + 1, es = TF.jassas[s + ':' + ay]; if (!es) continue; any = true;
        h += `<div class="tfV jalV asbV" data-g="${x}" lang="ar"><span class="tfN">${AR[s - 1]} ${arNum(ay)}</span>${es.map((e) => { const o = first; first = false;
          return `<details class="jasB"${o ? ' open' : ''}><summary class="asbH">${esc(e.h)}</summary>${e.t.split('\n').map((l) => `<div class="irL">${q(l)}</div>`).join('')}</details>`; }).join('')}</div>`; }
      if (!any) h += '<div class="tfNone" dir="rtl" lang="ar">لا باب في أحكام القرآن للجصاص لآيات هذه الصفحة</div>';
      h += '</div>';
    } else if (book_ === 'ahkam') {                     // أحكام الآيات: what al-Suyūṭī's al-Iklīl draws from the āyāt on the page
      const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'), q = (t) => esc(t).replace(/\{([^{}]*)\}/g, '<span class="jq">﴿$1﴾</span>');
      h += `<div class="tfHead" dir="rtl" lang="ar">${[...new Set(gs.map(sOfG))].map((s) => AR[s - 1]).join(' · ')}<small>أحكام الآيات · الإكليل في استنباط التنزيل للسيوطي</small></div><div dir="rtl" class="jalP asbP">`;
      let any = false;
      for (const x of gs) { const s = sOfG(x), ay = x - VOFF[s] + 1, es = TF.ahkam[s + ':' + ay]; if (!es) continue; any = true;
        h += `<div class="tfV jalV asbV" data-g="${x}" lang="ar"><span class="tfN">${AR[s - 1]} ${arNum(ay)}</span>${es.map((l) => /^و?قوله\s/.test(l) ? `<div class="asbH">${q(l.replace(/\s*(?:الآية)?\s*\.?\s*$/, ''))}</div>` : `<div class="irL">${q(l)}</div>`).join('')}</div>`; }
      if (!any) h += '<div class="tfNone" dir="rtl" lang="ar">لا أحكام مستنبطة من آيات هذه الصفحة في الإكليل</div>';
      h += '</div>';
    } else if (book_ === 'asbab') {                     // أسباب النزول: only the āyāt with a reported occasion of revelation
      const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'), q = (t) => esc(t).replace(/\{([^{}]*)\}/g, '<span class="jq">﴿$1﴾</span>');
      h += `<div class="tfHead" dir="rtl" lang="ar">${[...new Set(gs.map(sOfG))].map((s) => AR[s - 1]).join(' · ')}<small>أسباب النزول · الواحدي</small></div><div dir="rtl" class="jalP asbP">`;
      let any = false;
      for (const x of gs) { const s = sOfG(x), ay = x - VOFF[s] + 1, es = TF.asbab[s + ':' + ay]; if (!es) continue; any = true;
        h += `<div class="tfV jalV asbV" data-g="${x}" lang="ar"><span class="tfN">${AR[s - 1]} ${arNum(ay)}</span>${es.map((e) => `<div class="asbH">${q(e.h.replace(/\s*(?:الآية\s*)?[\{\[][0-9٠-٩،,\s\-]+[\}\]]\s*\.?\s*$/, ''))}</div>${e.t.split('\n').map((l) => `<div class="irL">${q(l)}</div>`).join('')}`).join('')}</div>`; }
      if (!any) h += '<div class="tfNone" dir="rtl" lang="ar">لم يذكر الواحدي سببًا لنزول آيات هذه الصفحة</div>';
      h += '</div>';
    } else if (book_ === 'irab') {                      // إعراب القرآن: each word of the āyah (in brackets) with its grammar, a line each
      const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
      h += `<div class="tfHead" dir="rtl" lang="ar">${[...new Set(gs.map(sOfG))].map((s) => AR[s - 1]).join(' · ')}<small>إعراب القرآن · الدعاس وحميدان وقاسم</small></div><div dir="rtl" class="jalP irabP">`;
      for (const x of gs) { const s = sOfG(x), ay = x - VOFF[s] + 1;
        if (ay === 1) h += `<div class="tfSur" lang="ar">سورة ${AR[s - 1]}</div>`;
        h += `<div class="tfV jalV irabV" data-g="${x}" lang="ar"><span class="tfN">${arNum(ay)}</span>${esc((TF.irab[s - 1] || [])[ay - 1]).replace(/\(([^()]*)\)/g, '<span class="jq">($1)</span>').split('\n').map((l) => `<div class="irL">${l}</div>`).join('')}</div>`; }
      h += '</div>';
    } else if (book_ === 'jal') {                       // Tafsīr al-Jalālayn: the Qur'an's own words (in « ») stand out from the commentary
      const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
      h += `<div class="tfHead" dir="rtl" lang="ar">${[...new Set(gs.map(sOfG))].map((s) => AR[s - 1]).join(' · ')}<small>تفسير الجلالين · al-Maḥallī &amp; al-Suyūṭī</small></div><div dir="rtl" class="jalP">`;
      for (const x of gs) { const s = sOfG(x), ay = x - VOFF[s] + 1;
        if (ay === 1) h += `<div class="tfSur" lang="ar">سورة ${AR[s - 1]}</div>`;
        h += `<p class="tfV jalV" data-g="${x}" lang="ar"><span class="tfN">${arNum(ay)}</span>${esc((TF.jal[s - 1] || [])[ay - 1]).replace(/«([^»]*)»/g, '<span class="jq">$1</span>')}</p>`; }
      h += '</div>';
    } else {
      h += `<div class="tfHead" dir="rtl" lang="ar">${[...new Set(gs.map(sOfG))].map((s) => AR[s - 1]).join(' · ')}  <small>${book_ === 'words' ? 'السراج في بيان غريب القرآن' : 'السراج في بيان غريب القرآن · Lane’s Lexicon'}</small></div><div dir="rtl">`;
      for (const x of gs) {
        const s = sOfG(x), ay = x - VOFF[s] + 1, ents = GH.byG.get(x) || [];
        let e = '';
        for (const i of ents) {
          const [, word, mean, root, hw, en] = GH.e[i], esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
          const hp = hw ? hw.split(' | ') : [], ep = en ? en.split(' | ') : [];
          const eng = hp.map((x, j) => `<div class="sjL"><b>${laneHTML(x.replace(/ · Lane p\. \d+$/, ''))}</b>${ep[j] ? ' — ' + laneHTML(ep[j]) : ''}</div>`).join('');
          if (book_ === 'words') { e += `<div class="sjE"><div class="sjA"><span class="sjW" lang="ar">${esc(word)}</span><span class="sjM" lang="ar">${esc(mean)}</span>${root ? ` <span class="sjR" lang="ar">(${esc(root)})</span>` : ''}</div></div>`; continue; }
          e += `<div class="sjE"><div class="sjA"><span class="sjW" lang="ar">${esc(word)}</span><span class="sjM" lang="ar">${esc(mean)}</span>${root ? ` <span class="sjR" lang="ar">(${esc(root)})</span>` : ''}</div>${eng ? `<div class="sjH" dir="ltr">${eng}</div>` : ''}</div>`;
        }
        if (e) h += `<div class="tfV" data-g="${x}"><span class="tfN">${AR[s - 1]} ${arNum(ay)}</span>${e}</div>`;
      }
      h += '</div>';
      if (!h.includes('class="tfV"')) h += '<div class="tfNone" dir="rtl" lang="ar">لا غريب في هذه الصفحة</div>';
    }
    P.innerHTML = tfSzBar() + h; P.scrollTop = 0; TF.g = -1; tfFit(P); P.dataset.p = 'tf-' + book_ + '-' + pNow; annTf(P);
  }
  if (TF.g !== g) {                                    // the āyah being read now
    TF.g = g;
    P.querySelectorAll('.tfV.now').forEach((e) => e.classList.remove('now'));
    const el = P.querySelector(`.tfV[data-g="${g}"]`);
    if (el) { el.classList.add('now'); const t = el.offsetTop - P.clientHeight * 0.2; if (el.offsetTop < P.scrollTop + 20 || el.offsetTop + el.offsetHeight > P.scrollTop + P.clientHeight - 20) P.scrollTo({ top: Math.max(0, t), behavior: 'smooth' }); }
  }
}
setInterval(tfUpdate, 300);
// ---------- Help: a ? on every screen shows a label for everything on it; first time, an arrow points to it ----------
const HELP_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4.1"/><circle cx="12" cy="17.4" r=".6" fill="currentColor"/></svg>';
// [where, title, how to use it]
const HELP = [
  ['#bGo', 'Go to', 'Jump to any surah, juz, manzil or page'],
  ['.fsT[data-b="bGo"]', 'Go to', 'Jump to any surah, juz, manzil or page'],
  ['#bPlan', 'Plan', 'Your khatm plan, revision schedule and memorisation (hifdh)'],
  ['.fsT[data-b="bPlan"]', 'Plan', 'Your khatm plan, revision schedule and memorisation (hifdh)'],
  ['#bView', 'One / two pages', 'Show one page or the two-page spread'],
  ['#bMarks', 'Bookmarks & notes', 'Save your place, see bookmarks and your notes'],
  ['.fsT[data-b="bMarks"]', 'Bookmarks & notes', 'Save your place, see bookmarks and your notes'],
  ['#bStats', 'Reading log', 'Time read, pages and āyāt, day by day'],
  ['.fsT[data-b="bStats"]', 'Reading log', 'Time read, pages and āyāt, day by day'],
  ['#fsLg', 'League', 'Your class league, and the whole madrasah\'s'],
  ['header .schLogo', 'Madrasah', 'Your madrasah: league, classes, report card and settings'],
  ['#mzRail .railLogo', 'Madrasah', 'Your madrasah: league, classes, report card and settings'],
  ['.where', 'Where you are', 'The surah, juz and page you are on'],
  ['#mHide', 'Memorise', 'The words stay hidden and appear as you recite them correctly'],
  ['#mFollow', 'Follow', 'All the words show; your place is highlighted as you recite'],
  ['#bSet', 'Settings', 'Recognition, mushaf, reciter, colours, prayer times and more'],
  ['#fsSet', 'Settings', 'Recognition, mushaf, reciter, colours, prayer times and more'],
  ['#mic', 'Recite', 'Tap to start or stop — the app follows and checks your recitation. Long-press to switch to listening to a reciter'],
  ['#mic .lsList', 'What to listen to', 'Choose the reciter, surah, juz or āyāt to play'],
  ['#tfBtn', 'Tafseer', 'Explanation on the opposite page; tap to choose the book. Long-press an āyah and drag to copy āyāt'],
  ['#anBtn', 'Annotate', 'Highlighter, pen and rubber on the page; pinch to zoom'],
  ['#mmBtn', 'Memorisation mode', 'Choose a section, then play, loop, hide and recite it from memory'],
  ['#tjBtn', 'Tajweed', 'The rules coloured on the words, a key with explanations and al-Husary’s examples'],
  ['#ilmBtn', 'ʿIlm mode', 'Smaller pages with room for notes, and word meanings'],
  ['#fxBtn', 'Echo', 'Echo and reverb in your headphones while you recite'],
  ['#recBtn', 'Record', 'Record your recitation to listen back'],
  ['#bHint', 'Hide / show', 'Hide the words, or show them all'],
  ['#fsMode', 'Hide / show', 'Hide the words, or show them all'],
  ['#bRestart', 'Start the page again', 'Hide this page again to recite it from the start'],
  ['#trmBtn', 'Translation mode', 'The meaning of one āyah under the page, that āyah highlighted; the arrows step back and forward, a tap on a word chooses its āyah'],
  ['#trmNav', 'Back / next āyah', 'Step to the previous or the next āyah (the pages turn with you)'],
  ['#fsView', 'One / two pages', 'Show one page or the two-page spread'],
  ['#mzRail .mzTop', 'Today’s manzil', 'Which manzil today and how much of it is done'],
  ['#mzRail .mzJuz', 'Juz & page', 'The juz you are in, its quarters and the page'],
  ['#mzRail .mzLbls', 'Surahs', 'The surah you are reading and the next one'],
  ['#mzRail .mzTrack', 'Progress bar', 'How far through the manzil you are'],
  ['#mzRail .mzAcc', 'Accuracy', 'How accurately you are reciting (shows while you recite)'],
  ['#mzRail .mzPray', 'Next prayer', 'Time left until the next prayer (set your city in Settings)'],
  ['#mzSide .clk', 'Clock', ''],
  ['#mzSide .mzEta', 'Finish time', 'When you will finish the manzil at your pace, and pages left'],
  ['#mzSide .mzTimer', 'Reading time today', 'Counts while you recite or listen'],
  ['#surBar', 'Surah', 'The surah on this page'],
  ['#ePrev', 'Previous page', 'Tap the edge or swipe to turn back'],
  ['#eNext', 'Next page', 'Tap the edge or swipe to turn forward'],
  ['#tjKey', 'Tajweed key', 'Tick rules on or off; the book button explains each rule with examples'],
  ['#selBar', 'Selected āyāt', 'Play / loop them, or copy them with the reference'],
];
// what each window is for, and what to try in it
const HELP_SHEET = {
  sGo: ['Go to', 'Pick a tab — Surah, Juz, Manzil or Page — then tap where you want to go.'],
  sPlan: ['Plans', 'Revision: choose how many days to revise what you know; the weakest juz come round more often, and today’s portion is ticked off as you recite it. Khatm: choose the days to finish the Qur’an and see each day’s pages. In the school app, Hifdh sets new memorisation and League shows the class tables.'],
  sListen: ['Listen', 'Choose a reciter and what to play: a surah, juz, page or chosen āyāt. Download for offline, change the speed, loop, and let the pages turn with the recitation. Long-press the round button to swap between reciting and listening.'],
  sStats: ['Reading log', 'How long you read each day, pages and āyāt, your streak, and the good deeds estimate.'],
  sSet: ['Settings', 'From the top: recognition (engine, accuracy, learning your voice), memorisation, the mushaf and the reciter for tapped āyāt, prayer times, colours and paper, page turning, tafseer, and backup (export / import) at the bottom.'],
  sMad: ['Madrasah', 'Choose how you use the app (teacher, student or just yourself), your name, the opening report card, and for teachers the madrasah, its logo and stamp, and classes.'],
  sTeach: ['Teacher', 'Sign in with your As-Suffa Institute email, then your classes: add pupils, show the class QR code for pupils to join, and write a message on the league.'],
};
const HELP_TOOLS = {
  read: 'Tap a word to see its meaning', text: 'Type a note on the page', pen: 'Write on the page with your finger or a pen', hl: 'Highlight words',
  link: 'Link a note to an āyah', pdf: 'Save the pages with your notes as a PDF', done: 'Leave this mode',
  play: 'Play', again: 'Play the word again', mic: 'Recite it yourself', key: 'The key of tajweed rules, with explanations and examples', prev: 'Previous word', next: 'Next word',
  clear: 'Clear the chosen āyāt', loop: 'Loop the playing', hide: 'Reveal or hide the āyāt',
};
const HELP_PANELS = '#ilmTools, #tjTools, #mmTools, #annTools';
const HELP_GEST = ['Swipe, or tap the page edges, to turn pages', 'Long-press an āyah and drag to choose several (listening: play and loop · tafseer: copy)', 'Tap ? on any screen to see this again'];

function helpVisible(el) {
  const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 2 || r.top > innerHeight - 2 || r.right < 2 || r.left > innerWidth - 2) return null;
  const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) return null;
  const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
  const off = []; for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).pointerEvents === 'none') { off.push([e, e.style.pointerEvents]); e.style.pointerEvents = 'auto'; }
  const top = document.elementFromPoint(x, y);
  off.forEach(([e, v]) => { e.style.pointerEvents = v; });
  if (!top || (!el.contains(top) && !top.contains(el))) return null;   // covered by something else (e.g. the ʿIlm tools over the clock)
  return r;
}
function helpClose() { const o = $('#helpOv'); if (o) o.remove(); }
function helpShow() {
  helpHintOff(); helpClose(); tfMenuClose && tfMenuClose();
  const sheet = document.querySelector('.sheet.open'), scope = sheet || document, items = [], used = new Set();
  for (const [sel, t, d] of HELP) {
    if (used.has(t + d) && !sel.startsWith('#mzSide')) { /* same feature already labelled */ }
    for (const el of scope.querySelectorAll(sel)) {
      if (!sheet && el.closest('.sheet')) continue;
      const r = helpVisible(el); if (!r) continue;
      if (used.has(t)) break; used.add(t); items.push({ r, t, d }); break;
    }
  }
  if (!sheet) {                                        // whichever mode's tool panel is open: its buttons and sliders
    document.querySelectorAll(HELP_PANELS).forEach((P) => P.querySelectorAll('button, .ilmCols, .ilmW, .ilmLn').forEach((b) => {
      const r = helpVisible(b); if (!r) return;
      const k = b.dataset.il || b.dataset.tj || b.dataset.mm || b.dataset.an || '';
      const t = b.classList.contains('ilmCols') ? 'Colours' : b.classList.contains('ilmW') ? 'Pen size' : b.classList.contains('ilmLn') ? 'Writing lines' : ((b.querySelector('small') || {}).textContent || b.title || b.getAttribute('aria-label') || '').trim();
      if (!t || used.has('tool:' + t)) return; used.add('tool:' + t);
      const d = b.classList.contains('ilmCols') ? 'The colour for writing and highlighting' : b.classList.contains('ilmLn') ? 'Ruled lines to write on: gap, angle and strength' : b.classList.contains('ilmW') ? 'How thick the pen is' : HELP_TOOLS[k] || (b.title && b.title !== t ? b.title : '');
      items.push({ r, t, d });
    }));
    for (const [sel, t, d] of [['#mzIlmSz', 'Page size', 'Make the pages smaller to leave room for notes'], ['#mzTfSz', 'Text size', 'The size of the tafseer text'], ['#trSzBar', 'Text size', 'Slide up for bigger Arabic and English']]) { const e = $(sel), r = e && !e.hidden && helpVisible(e); if (r) items.push({ r, t, d }); }
  }
  if (sheet) sheet.querySelectorAll('.tabs button, #planTabs button').forEach((b) => { const r = helpVisible(b); if (r) items.push({ r, t: b.textContent.trim(), d: '' }); });
  const o = document.createElement('div'); o.id = 'helpOv'; document.body.appendChild(o);
  const W_ = innerWidth, H_ = innerHeight, svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('width', W_); svg.setAttribute('height', H_); o.appendChild(svg);
  // the card: what this screen is for, and the gestures
  const sh = sheet && HELP_SHEET[sheet.id], card = document.createElement('div'); card.className = 'hpCard';
  const compact = innerWidth * innerHeight < 700000 && items.length > 8;
  const cardHome = `<b>${sh ? sh[0] : 'This screen'}</b>${sh ? `<p>${sh[1]}</p>` : `<ul>${HELP_GEST.map((g) => `<li>${g}</li>`).join('')}</ul>`}${compact ? '<p class="hpTip">Tap a label to see how to use it.</p>' : ''}<button class="hpX">Got it</button>`;
  card.innerHTML = cardHome;
  o.appendChild(card);
  const cw = Math.min(400, W_ - 24); card.style.width = cw + 'px';
  // place the card over the middle of the page, away from the buttons
  const book_ = (sheet ? sheet.querySelector(':scope > div') : $('#book')) || document.body, br = book_.getBoundingClientRect();
  const ch = card.offsetHeight; let cx = Math.max(12, Math.min(W_ - cw - 12, br.left + br.width / 2 - cw / 2)), cy = Math.max(12, Math.min(H_ - ch - 12, br.top + br.height * (sheet ? 0.5 : 0.62) - ch / 2));
  card.style.left = cx + 'px'; card.style.top = cy + 'px';
  const boxes = [{ l: cx - 6, t: cy - 6, r: cx + cw + 6, b: cy + ch + 6 }], targets = items.map((it) => ({ l: it.r.left - 3, t: it.r.top - 3, r: it.r.right + 3, b: it.r.bottom + 3 }));
  const hit = (a) => boxes.some((b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t) || targets.some((b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t);
  const inside = (a) => a.l >= 4 && a.t >= 4 && a.r <= W_ - 4 && a.b <= H_ - 4;
  const fs = Math.max(11, Math.min(14, Math.min(W_, H_) / 34));
  items.forEach((it, i) => {
    const ring = document.createElement('div'); ring.className = 'hpRing';
    Object.assign(ring.style, { left: it.r.left - 3 + 'px', top: it.r.top - 3 + 'px', width: it.r.width + 6 + 'px', height: it.r.height + 6 + 'px' }); o.appendChild(ring);
    const lb = document.createElement('div'); lb.className = 'hpLb'; lb.style.fontSize = fs + 'px';
    lb.innerHTML = `<b>${it.t}</b>${it.d && !compact ? `<span>${it.d}</span>` : ''}`; o.appendChild(lb);
    if (compact && it.d) { lb.classList.add('hpTap'); lb.onclick = (e) => { e.stopPropagation(); o.querySelectorAll('.hpLb.on').forEach((x) => x.classList.remove('on')); lb.classList.add('on');
      card.innerHTML = `<b>${it.t}</b><p>${it.d}</p><button class="hpX">Got it</button>`; }; }
    lb.style.maxWidth = Math.min(230, W_ * 0.42) + 'px';
    const w = lb.offsetWidth, h = lb.offsetHeight, r = it.r, gap = 14, mx = r.left + r.width / 2, my = r.top + r.height / 2;
    const tries = [];
    const side = mx < W_ / 2 ? ['r', 'b', 't', 'l'] : ['l', 'b', 't', 'r'];
    for (const sd of side) for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
      let x, y;
      if (sd === 'r') { x = r.right + gap; y = my - h / 2 + k * (h * 0.55 + 4); }
      if (sd === 'l') { x = r.left - gap - w; y = my - h / 2 + k * (h * 0.55 + 4); }
      if (sd === 'b') { x = mx - w / 2 + k * (w * 0.35); y = r.bottom + gap; }
      if (sd === 't') { x = mx - w / 2 + k * (w * 0.35); y = r.top - gap - h; }
      tries.push({ l: x, t: y, r: x + w, b: y + h });
    }
    let pos = tries.find((a) => inside(a) && !hit(a));
    if (!pos) { for (let s = 20; s < Math.max(W_, H_) && !pos; s += 16) for (let a2 = 0; a2 < 16 && !pos; a2++) { const an = a2 / 16 * Math.PI * 2, x = mx + Math.cos(an) * s - w / 2, y = my + Math.sin(an) * s - h / 2, c = { l: x, t: y, r: x + w, b: y + h }; if (inside(c) && !hit(c)) pos = c; } }
    if (!pos) pos = tries.find(inside) || tries[0];
    boxes.push({ l: pos.l - 3, t: pos.t - 3, r: pos.r + 3, b: pos.b + 3 });
    lb.style.left = pos.l + 'px'; lb.style.top = pos.t + 'px';
    // a line from the label to the button
    const lx = Math.max(pos.l, Math.min(pos.r, mx)), ly = Math.max(pos.t, Math.min(pos.b, my));
    const ex = Math.max(r.left - 3, Math.min(r.right + 3, lx)), ey = Math.max(r.top - 3, Math.min(r.bottom + 3, ly));
    const ln = document.createElementNS(svgNS, 'line'); ln.setAttribute('x1', lx); ln.setAttribute('y1', ly); ln.setAttribute('x2', ex); ln.setAttribute('y2', ey); svg.appendChild(ln);
    const dot = document.createElementNS(svgNS, 'circle'); dot.setAttribute('cx', ex); dot.setAttribute('cy', ey); dot.setAttribute('r', 3); svg.appendChild(dot);
  });
  o.addEventListener('click', helpClose);
  addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { helpClose(); removeEventListener('keydown', esc); } });
}
// the ? buttons: in the top bar, at the corner of the full-screen mushaf, and in every window
function helpInit() {
  const hb = document.createElement('button'); hb.className = 'ib'; hb.id = 'bHelp'; hb.setAttribute('aria-label', 'Help: what everything on this screen does'); hb.title = 'Help'; hb.innerHTML = HELP_ICON;
  $('#bSet').before(hb); hb.onclick = (e) => { e.stopPropagation(); helpShow(); };
  const f = document.createElement('button'); f.id = 'helpFab'; f.setAttribute('aria-label', 'Help: what everything on this screen does'); f.title = 'Help'; f.innerHTML = HELP_ICON;
  document.body.appendChild(f); f.onclick = (e) => { e.stopPropagation(); helpShow(); };
  document.querySelectorAll('.sheet .shead').forEach((h) => {
    const b = document.createElement('button'); b.className = 'shHelp'; b.setAttribute('aria-label', 'Help for this window'); b.title = 'Help'; b.innerHTML = HELP_ICON;
    h.insertBefore(b, h.querySelector('[data-close]')); b.onclick = (e) => { e.stopPropagation(); helpShow(); };
  });
  setTimeout(helpHint, 3500);
}
// first time: an arrow to the ? button
function helpBusy() {
  return !!document.querySelector('.sheet.open, #clsDlg.open, #helpOv') || document.body.classList.contains('celebrating') ||
    ['rcOv', 'lgOv', 'night', 'mmMsg', 'tbOv'].some((id) => { const e = document.getElementById(id); return e && e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; });
}
function helpHintOff() { const h = $('#helpHint'); if (h) h.remove(); document.querySelectorAll('.hpPulse').forEach((e) => e.classList.remove('hpPulse')); if (!store.get('helpSeen', false)) store.set('helpSeen', true); }
function helpHint() {
  if (window.nvPlace) return;   // the buttons have their names on them now
  if (store.get('helpSeen', false)) return;
  if (helpBusy()) { setTimeout(helpHint, 3000); return; }
  const btn = [$('#helpFab'), $('#bHelp')].find((b) => b && helpVisible(b)); if (!btn) { setTimeout(helpHint, 3000); return; }
  const r = btn.getBoundingClientRect(), h = document.createElement('div'); h.id = 'helpHint';
  h.innerHTML = `<svg class="hpArrow" viewBox="0 0 80 60"><path d="M6 54 C 30 50, 52 34, 68 10" /><path d="M56 12 L 69 8 L 70 22" /></svg><div class="hpBubble"><b>New here?</b> Tap <span class="hpQ">${HELP_ICON}</span> on any screen to see what every button does and how to use it.<button>OK</button></div>`;
  document.body.appendChild(h); btn.classList.add('hpPulse');
  const bw = Math.min(300, innerWidth - 24), right = r.left + r.width / 2 > innerWidth / 2;
  const bub = h.querySelector('.hpBubble'), ar = h.querySelector('.hpArrow'); bub.style.width = bw + 'px';
  const ax = right ? r.left - 70 : r.right - 4, ay = r.bottom + 2;
  Object.assign(ar.style, { left: ax + 'px', top: ay + 'px', transform: right ? 'none' : 'scaleX(-1)' });
  if (r.top > innerHeight / 2) { ar.style.top = r.top - 62 + 'px'; ar.style.transform = right ? 'scaleY(-1)' : 'scale(-1,-1)'; }
  const bx = Math.max(12, Math.min(innerWidth - bw - 12, right ? ax - bw + 20 : ax + 50)), by = r.top > innerHeight / 2 ? r.top - 62 - bub.offsetHeight : ay + 56;
  Object.assign(bub.style, { left: bx + 'px', top: Math.max(8, by) + 'px' });
  h.addEventListener('click', helpHintOff);
}

addEventListener('resize', () => { TF.last = ''; setTimeout(tfUpdate, 120); });

function ghOff() { opt.gharib = false; store.set('opt', opt); ghLast = ''; render().then(() => renderRail()); toast('Meanings window hidden — turn it on again in Settings', 3500); }
document.addEventListener('click', (e) => { if (e.target.closest('#ghPanel .ghX')) ghOff(); });
// where the reading is now: the reciter being listened to, or your own recitation
function ghNow() {
  try { if (LS.on && PL && lastPlayG >= 0 && player.state().active) return [lastPlayG, lastPlayK >= 0 && W[lastPlayK] && W[lastPlayK].v === lastPlayG ? lastPlayK : -1]; } catch (e) {}
  const k = lastHeardW >= 0 ? lastHeardW : E.length ? E[Math.min(ptr, E.length - 1)] : 0;
  return [W[k].v, k];
}
function ghUpdate() {
  const box = $('#ghPanel'); if (!box || !document.body.classList.contains('ghOn') || !GH || !GH.e) return;
  const [g, kNow] = ghNow(), key = g + ':' + kNow; if (key === ghLast) return;
  const sameAyah = ghLast.split(':')[0] === String(g); ghLast = key;
  if (!sameAyah) {
    const s = sOfG(g); let h = '';
    // this āyah's words, and the next āyāt's too, so there is always something to read ahead
    let shown = 0;
    for (let x = g; x < Math.min(6236, g + 4) && (x === g || shown < 3); x++) {
      for (const i of GH.byG.get(x) || []) {
        const [, k0, n, mean] = GH.e[i], kw = E[k0];
        let word = ''; for (let t = 0; t < n && k0 + t < E.length; t++) word += (t ? ' ' : '') + W[E[k0 + t]].n;
        h += `<div class="ghA${x === g ? '' : ' ahead'}" data-k="${kw}" data-n="${n}"><b>${word}</b> <small>﴿${x - VOFF[sOfG(x)] + 1}﴾</small>
          <div class="ghTx" lang="ar">${mean}</div></div>`;
        shown++;
      }
    }
    box.innerHTML = `<button class="ghX" aria-label="Hide the meanings window" title="Hide (Settings can bring it back)">✕</button><div class="ghHead">${AR[s - 1]} · الآية ${g - VOFF[s] + 1}<small>السراج في بيان غريب القرآن · Lane’s Lexicon</small></div>` + (h || '<div class="ghNone">لا غريب في هذه الآية</div>');
    box.scrollTop = 0;
  }
  // the word being recited now
  box.querySelectorAll('.ghA.now').forEach((e) => e.classList.remove('now'));
  let best = null; for (const el of box.querySelectorAll('.ghA[data-k]')) if (+el.dataset.k <= kNow && W[+el.dataset.k].v === g) best = el;
  if (best && kNow >= 0) { best.classList.add('now'); const r = best.offsetTop - box.offsetTop; if (r < box.scrollTop || r > box.scrollTop + box.clientHeight - 40) box.scrollTo({ top: Math.max(0, r - 8), behavior: 'smooth' }); }
}
function renderRail() {
  ghCheck();
  if (!document.body.classList.contains('rail')) { renderStrip(); return; }
  const R = railData(), rail = $('#mzRail'), trackH = rail.querySelector('.mzTrack').clientHeight || 300;
  const curS = ptr < E.length ? W[E[ptr]].s : 0;
  rail.querySelector('.mzTop').innerHTML = `<b>منزل ${arNum(R.i + 1)}</b><span>${R.done >= R.tot ? 100 : Math.floor(R.done / R.tot * 100)}%</span>`;
  // one continuous bar = share of today's manzil recited; beside it only the current and next surah
  const firstE = eOf[sFirstW(R.a)], lastE = R.b < 114 ? eOf[sFirstW(R.b + 1)] : E.length;
  const inRange = ptr >= firstE && ptr < lastE;
  // while reading inside today's manzil, where you are now counts: everything before it is done
  if (inRange) R.done = Math.max(R.done, ptr - firstE);
  const pct = R.done / R.tot * 100;
  const cur = inRange ? curS : (R.segs.find((x) => x.r < x.w) || R.segs[R.segs.length - 1]).s;
  const pos = inRange ? (ptr - firstE) / (lastE - firstE) * 100 : pct;
  const nxt = cur < R.b ? cur + 1 : 0;
  const rfv = parseFloat(getComputedStyle(document.body).getPropertyValue('--rf')) || 1;
  rail.style.setProperty('--lblw', Math.max(56, Math.min(240, rail.clientWidth - 34 - 6)) + 'px');
  // the progress bar runs the full height of the side bar: from under the percentage down to the settings button
  const trk = rail.querySelector('.mzTrack'), topEl = rail.querySelector('.mzTop'), setB = rail.querySelector('.fsTools'), body = rail.querySelector('.mzBody');
  const tTop = topEl.offsetTop + topEl.offsetHeight + 10;
  const tBot = (setB && setB.offsetParent ? setB.offsetTop + setB.offsetHeight : rail.clientHeight - 18) - 4;
  const tH = Math.max(60, tBot - tTop);
  trk.style.top = tTop + 'px'; trk.style.height = tH + 'px';
  trk.innerHTML = `<i style="height:${pct.toFixed(1)}%"></i>`;
  const markY = tTop + tH * pos / 100;
  let mk = rail.querySelector('.mzMark2'); if (!mk) { mk = document.createElement('span'); mk.className = 'mzMark2'; rail.appendChild(mk); }
  mk.style.top = markY + 'px';
  // surah names sit beside the marker, kept inside the free space between the juz and prayer boxes
  const bh = body.offsetHeight, ly = Math.min(Math.max(14, markY - body.offsetTop), Math.max(14, bh - 38 * rfv));
  rail.querySelector('.mzLbls').innerHTML = `<div class="mzLbl cur" style="top:${ly}px">${AR[cur - 1]}</div>
    ${nxt ? `<div class="mzLbl nxt" data-rs="${nxt}" style="top:${ly + Math.round(26 * rfv)}px">${rail.clientWidth >= 120 ? '<small>next</small> ' : ''}${AR[nxt - 1]}</div>` : ''}`;
  const narrow = $('#mzSide').clientWidth < 110;
  const left = R.tot - R.done, endP = lastPageOf(R.b);
  let pagesLeft;
  if (!left) pagesLeft = 0;
  else if (inRange) {                       // the real pages from the page you are on to the manzil's last page
    const p = W[E[ptr]].p, [pa, pb] = pageRange[p];
    let onP = 0, doneP = 0; for (let k = pa; k < pb; k++) if (eOf[k] >= 0) { onP++; if (eOf[k] < ptr) doneP++; }
    pagesLeft = Math.max(0, endP - p) + (onP ? 1 - doneP / onP : 1);
    pagesLeft = pagesLeft < 1 ? 1 : Math.round(pagesLeft);
  } else pagesLeft = Math.max(1, Math.ceil(left / R.tot * (endP - Q.sp[R.a - 1] + 1)));
  let eta;
  if (!left) { eta = '<b>Manzil complete</b>'; if (!rtime.done && rtime.secs > 0 && listening) { rtime.done = true; store.set('rtimer', rtime); } }
  else if (R.todayW >= 20 && R.secs >= 60) {
    const mins = left / (R.todayW / R.secs) / 60, fin = new Date(Date.now() + mins * 60000);
    const hm = DTF_HM.format(fin);
    eta = narrow ? `Finish<br><b>${hm}</b><br>${pagesLeft} pages` : `Finish ≈ <b>${hm}</b><br>${fmtMin(Math.max(1, Math.round(mins * 60)))}<br>${pagesLeft} page${pagesLeft === 1 ? '' : 's'} left`;
  } else eta = narrow ? `${pagesLeft} pages left` : `${pagesLeft} pages left<br>Recite a little to estimate the finish time`;
  $('#mzSide .mzEta').innerHTML = eta;
  showTimer(); showJuz();
}

// ---------- progress / log ----------
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let log = store.get('log', {});          // { 'YYYY-MM-DD': { t: seconds, v: [verse ids] } }
const day = () => (log[today()] ||= { t: 0, v: [] });
setInterval(() => { if (!document.hidden) { const d = day(); d.e = (d.e || 0) + 1; if (d.e % 15 === 0) saveLog(); } }, 1000);
let saveT = 0; const saveLog = () => { clearTimeout(saveT); saveT = setTimeout(() => store.set('log', log), 400); };
let railT = 0;
function markStart() { if (ptr < E.length) { const g = W[E[ptr]].v, d = day(); if (d.s == null || g > d.s) { d.s = g; saveLog(); } } }
function markVerse(v) { const d = day(); if (!d.v.includes(v)) { d.v.push(v); saveLog(); clearTimeout(railT); railT = setTimeout(renderRail, 300); } memVerse(v); rvVerse(v); if (EDITION === 'school') clsSoon(); }

const acc = { ok: 0, bad: 0 };
function showAcc() {
  const n = acc.ok + acc.bad, p = n ? Math.round(acc.ok / n * 100) : null, el = $('.mzAcc');
  el.className = 'mzAcc' + (p == null ? '' : p >= 90 ? '' : p >= 75 ? ' mid' : ' low');
  el.innerHTML = listening ? `Accuracy<b>${p == null ? '–' : p + '%'}</b>` : '';
  if (watchOn()) watchSoon();
  if (listening && !document.body.classList.contains('full') && p != null) status(`Listening… · ${p}% accurate (${acc.ok}/${n})`);
}
function advanceTo(np, how) {        // how: 1 heard, 3 hint
  if (np <= ptr) return;
  for (let j = ptr; j < np; j++) {
    const k = E[j];
    if (listening || how === 3) { if (wst[k] === 1) acc.ok++; else { acc.bad++; if (WATCH) wMiss = wordTxt(k); } }
    if (!wst[k]) wst[k] = how === 1 ? 2 : how;   // words passed over without being matched = unclear
    const v = W[k].v;
    if (lastEofVerse[v] === j && heardVerse.has(v)) markVerse(v);
  }
  const sBefore = W[E[Math.max(0, np - 1)]].s;
  ptr = np; store.set('ptr', ptr);
  paint(); ensureVisible(); showAcc();
  if (document.body.classList.contains('rail')) { clearTimeout(railT); railT = setTimeout(renderRail, 150); }
}
function setHeard(j) { const k = E[j]; wst[k] = 1; heardVerse.add(W[k].v); lastHeardW = k; }

// ---------- matching ----------
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i), cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) { cur[0] = i; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); [prev, cur] = [cur, prev]; }
  return prev[n];
}
// ---------- voice learning ----------
// The app keeps learning, the more you recite, three things:
//  1. words: when the model keeps hearing one of your words a particular way, that is accepted next time;
//  2. letters: which letters the model mixes up in your voice (e.g. hearing ص for س), so close words still match;
//  3. sound: how your voice and microphone differ from the reciters the model was trained on, used to tune
//     what the model hears (switched on only after side-by-side tests on your own recitation show it helps).
// It learns the same way from the reciters themselves: when the app is idle it plays their recitation of the
// āyāt around your place to the model (fetched from everyayah.com unless already downloaded) and notes what it mishears.
let VOICE = store.get('voice', {});           // your words: "heard|expected" -> times seen
const VL = Object.assign({ u: null, r: null, ab: [0, 0], on: false, cc: {}, ccr: {}, vref: {}, nUser: 0, nRef: 0, done: {}, day: '', dayN: 0 }, store.get('vl', {}));
let voiceSave = 0, vlSave = 0;
const vlStore = () => { clearTimeout(vlSave); vlSave = setTimeout(() => store.set('vl', VL), 1500); };
function trim(o, max) { const k = Object.keys(o); if (k.length > max) for (const x of k.slice(0, k.length - max * 0.85)) delete o[x]; }
function learnPair(r, e, ref) {
  if (!r || !e || r === e || r.length > 14) return;
  if (lev(r, e) > Math.max(r.length, e.length) * 0.7) return;      // too different to be the same word heard badly
  const k = r + '|' + e;
  if (ref) { VL.vref[k] = (VL.vref[k] || 0) + 1; trim(VL.vref, 6000); vlStore(); return; }
  VOICE[k] = (VOICE[k] || 0) + 1; trim(VOICE, 4000);
  clearTimeout(voiceSave); voiceSave = setTimeout(() => store.set('voice', VOICE), 1000);
}
// the letter swaps between what was heard and the right word (only for words that are clearly the same word)
function learnChars(r, e, ref) {
  if (!r || !e || r === e || Math.abs(r.length - e.length) > 2 || lev(r, e) > Math.max(2, e.length * 0.4)) return;
  const m = r.length, n = e.length, D = [];
  for (let i = 0; i <= m; i++) { D[i] = new Array(n + 1); D[i][0] = i; } for (let j = 0; j <= n; j++) D[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (r[i - 1] === e[j - 1] ? 0 : 1));
  const T = ref ? VL.ccr : VL.cc; let i = m, j = n;
  while (i > 0 && j > 0) {
    if (D[i][j] === D[i - 1][j - 1] + (r[i - 1] === e[j - 1] ? 0 : 1)) { if (r[i - 1] !== e[j - 1]) { const k = r[i - 1] + e[j - 1]; T[k] = (T[k] || 0) + 1; } i--; j--; }
    else if (D[i][j] === D[i - 1][j] + 1) i--; else j--;
  }
  trim(T, 1500); vlStore();
}
let ccAny = Object.keys(VL.cc).length + Object.keys(VL.ccr).length > 0;
function subCost(a, b) {                       // a letter the model often hears instead of this one costs less
  const x = (VL.cc[a + b] || 0) + 0.5 * (VL.cc[b + a] || 0) + 0.2 * (VL.ccr[a + b] || 0);
  return x >= 5 ? Math.max(0.6, 1 - x / (x + 12)) : 1;   // (stricter since Dec 2026: too many cheap letters made unlike words match, and the place jumped)
}
function wlev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i), cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) { cur[0] = i; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : subCost(a[i - 1], b[j - 1]))); [prev, cur] = [cur, prev]; }
  return prev[n];
}
function same(r, e) {
  if (r === e) return true;
  const k = r + '|' + e;
  if ((VOICE[k] || 0) >= 3 || (VL.vref[k] || 0) >= 8) return true;
  const L = Math.max(r.length, e.length);
  if (e.length <= 2 || r.length <= 2) return lev(r, e) === 0 || (L <= 3 && lev(r, e) <= 1 && r[0] === e[0]);
  return 1 - (ccAny ? wlev(r, e) : lev(r, e)) / L >= 0.62;
}
// sound tuning: your average voice "colour" (80 bands) against the reciters'; tested before it is used
function vlAdd(key, st) {
  if (!st || !st.c) return; let a = VL[key]; if (!a) a = VL[key] = { sum: new Array(st.sum.length).fill(0), c: 0 };
  for (let b = 0; b < st.sum.length; b++) a.sum[b] += st.sum[b]; a.c += st.c;
  if (a.c > 60000) { a.c /= 2; a.sum = a.sum.map((v) => v / 2); }   // newer recitation counts more (a new microphone, a cold)
  vlStore();
}
const vlReady = () => VL.u && VL.r && VL.u.c >= 1500 && VL.r.c >= 1500;
function vlBias() {
  if (!vlReady()) return null;
  return VL.r.sum.map((v, b) => 0.7 * Math.max(-0.5, Math.min(0.5, v / VL.r.c - VL.u.sum[b] / VL.u.c)));
}
let vlSent = 0;
function vlTune(force) {
  if (!worker || modelState !== 'ready') return;
  const n = (VL.u ? VL.u.c : 0) + (VL.r ? VL.r.c : 0);
  if (!force && n - vlSent < 1500) return; vlSent = n;
  worker.postMessage({ type: 'tune', bias: vlBias(), on: VL.on });
}
let vlCount = 0;
function vlHow() {                              // every 4th phrase (while the tuning is being judged, every 3rd) compare both
  if (!vlReady()) return 'plain';
  vlCount++; const settled = Math.abs(VL.ab[0] - VL.ab[1]) >= 6;
  return vlCount % (settled ? 8 : 3) === 0 ? 'both' : VL.on ? 'tuned' : 'plain';
}
function vlJudge(plain, tuned, anc) {
  const sc = (t) => { const w = norm(t).split(/\s+/).filter(Boolean); return w.length ? align(w, anc).hits.length : 0; };
  const a = sc(plain), b = sc(tuned); if (a === b) return;
  VL.ab[b > a ? 0 : 1]++;
  if (VL.ab[0] + VL.ab[1] > 40) VL.ab = VL.ab.map((x) => x / 2);
  const was = VL.on;
  if (VL.ab[0] - VL.ab[1] >= 2 && VL.ab[0] >= 3) VL.on = true; else if (VL.ab[1] - VL.ab[0] >= 2) VL.on = false;
  if (was !== VL.on) vlTune(true);
  vlStore();
}
// Align recognised words with the text, starting at the anchor. Returns new pointer and matched indices.
function align(words, anchor) {
  let pos = anchor, started = false; const hits = [], pairs = [];
  for (let i = 0; i < words.length; i++) {
    const r = words[i];
    const lo = started ? pos : Math.max(0, anchor - 6);
    const hi = Math.min(E.length, pos + (started ? 4 : 5));
    let f = -1;
    for (let j = lo; j < hi; j++) {
      const e = W[E[j]].n;
      if (same(r, e)) { f = j; break; }
      if (i + 1 < words.length && same(r + words[i + 1], e)) { f = j; i++; break; }   // split word
    }
    if (f >= 0) { hits.push(f); pairs.push([i, f]); pos = f + 1; started = true; }
  }
  return { pos: Math.max(anchor, pos), hits, pairs };
}
// one unmatched word sitting between two matched ones, on both sides: learn what was heard for it
function learnFrom(words, pairs, ref) {
  for (const [i, j] of pairs) { const e = W[E[j]].n; if (words[i] !== e) learnChars(words[i], e, ref); }
  for (let t = 0; t + 1 < pairs.length; t++) {
    const [i1, j1] = pairs[t], [i2, j2] = pairs[t + 1], gap = i2 - i1;
    if (gap >= 2 && gap <= 4 && j2 - j1 === gap) for (let k = 1; k < gap; k++) { learnPair(words[i1 + k], W[E[j1 + k]].n, ref); learnChars(words[i1 + k], W[E[j1 + k]].n, ref); }
  }
  ccAny = Object.keys(VL.cc).length + Object.keys(VL.ccr).length > 0;
}
// ---------- finding the place anywhere in the Qur'an ----------
const sk = (w) => w.replace(/ا/g, '');
let BI = null;
function buildIndex() {
  BI = new Map();
  for (let j = 0; j + 1 < E.length; j++) {
    const k = sk(W[E[j]].n) + ' ' + sk(W[E[j + 1]].n);
    let a = BI.get(k); if (!a) BI.set(k, a = []); a.push(j);
  }
}
// drop a recited ta'awwudh / basmalah unless the text at this point really is the basmalah
const OPEN = [['اعوذ', 'بالله', 'من', 'الشيطان', 'الرجيم'], ['بسم', 'الله', 'الرحمن', 'الرحيم']];
function stripOpeners(words, anchor) {
  if (anchor < E.length && W[E[anchor]].n === 'بسم') return words;
  for (const o of OPEN) for (let i = 0; i + 2 < words.length; i++) {
    let m = 0; for (let k = 0; k < o.length && i + k < words.length; k++) if (same(words[i + k], o[k])) m++;
    if (m >= o.length - 1) { words = words.slice(0, i).concat(words.slice(i + o.length)); i--; }
  }
  return words;
}
function locate(words) {
  if (!BI) buildIndex();
  const votes = new Map();
  for (let i = 0; i + 1 < words.length; i++) {
    const a = BI.get(sk(words[i]) + ' ' + sk(words[i + 1])); if (!a || a.length > 400) continue;
    for (const j of a) { const st = Math.max(0, j - i); votes.set(st, (votes.get(st) || 0) + 1); }
  }
  const cands = [...votes.entries()].sort((x, y) => y[1] - x[1]).slice(0, 12);
  // score each candidate place; prefer today's manzil and places near where you are
  let mz = null; try { const [a, b] = PLANS[7][manzilWeek().today]; mz = [VOFF[a], b < 114 ? VOFF[b + 1] : 6236]; } catch (e) {}
  const found = [];
  for (const [st] of cands) {
    const r = align(words, st + 4 < E.length ? st : 0);
    if (!r.hits.length) continue;
    const first = r.hits[0], g = W[E[first]].v, dist = Math.abs(first - ptr);
    const bonus = (mz && g >= mz[0] && g < mz[1] ? 0.6 : 0) + (dist < 600 ? 0.6 : 0);
    found.push({ score: r.hits.length, rank: r.hits.length + bonus, dist, first, pos: r.pos, hits: r.hits });
  }
  if (!found.length) return null;
  found.sort((x, y) => y.rank - x.rank || x.dist - y.dist);
  const best = found[0], rival = found.find((x) => Math.abs(x.first - best.first) > 50);
  best.ratio = best.score / words.length;
  best.unique = !rival || best.score - rival.score >= 2;      // no other place matches almost as well
  return best;
}
let pendingJump = null, sessionHits = 0;
function jumpTo(j) {
  ptr = j; lastHeardW = -1; markStart();
  const p = W[E[j]].p;
  if (!shown.includes(p)) { page = p; render(); } else paint();
  toast(`${NAMES[W[E[j]].s - 1]} ${W[E[j]].a}`);
}

function applyText(text, anchor, final) {
  if (((text || '').match(/[\u0621-\u064A]/g) || []).length >= 3) idleHeard = performance.now();   // the child is reciting, even if no word matched yet
  let words = norm(text).split(/\s+/).filter(Boolean);
  $('#heard').innerHTML = text ? `<b>${text.replace(/</g, '')}</b>` : '';
  words = stripOpeners(words, anchor);
  if (!words.length) return;
  let { pos, hits, pairs } = align(words, anchor);
  // not where we were: look elsewhere. Close by = move quickly; far away = only on clear evidence
  if (hits.length < Math.min(2, words.length) && words.length >= 3) {
    const f = locate(words);
    if (f && (f.first < anchor - 6 || f.first > anchor + 6)) {
      const near = Math.abs(f.first - ptr) <= 300 || shown.includes(W[E[f.first]].p);
      const fresh = sessionHits === 0;                                       // nothing recognised yet since the mic started
      let go = false;
      if (near) go = f.score >= 3 && f.ratio >= 0.5;                         // same page or nearby: as quick as before
      else if (opt.locate && f.unique) {
        if (fresh) go = f.score >= 3 && f.ratio >= 0.6;                      // just started: find the place fast
        else if (f.score >= 6 && f.ratio >= 0.7) go = true;                  // very clear match elsewhere
        else if (final && f.score >= 4 && f.ratio >= 0.55) {
          const confirmed = pendingJump && Math.abs(f.first - pendingJump.end) <= 12 && Date.now() - pendingJump.t < 25000;
          if (confirmed) go = true; else pendingJump = { end: f.pos, t: Date.now() };   // wait for the next phrase to agree
        }
      }
      if (go) { pendingJump = null; jumpTo(f.first); anchor = f.first; ({ pos, hits, pairs } = align(words, anchor)); }
    }
  }
  if (hits.length) { sessionHits += hits.length; if (final && hits.length >= Math.min(3, words.length) * 0.66) learnFrom(words, pairs); }
  for (const j of hits) if (j >= ptr || wst[E[j]] !== 1) { if (j >= ptr || wst[E[j]] === 2) setHeard(j); }
  if (pos > ptr) advanceTo(pos, 1); else if (hits.length) paint();
  if (final && !hits.length && ptr < E.length && words.length >= 1) flagMiss();
  return anchor;
}
function flagMiss() {
  const el = book.querySelector(`.w[data-k="${E[ptr]}"]`);
  if (el) { el.classList.remove('miss'); void el.offsetWidth; el.classList.add('miss'); }
  toast('Not matched — try that word again');
}

// ---------- recognition: on-device model ----------
let lastMs = 0, worker = null, modelState = 'none', jobId = 0, busy = false; const jobs = {};
const dl = {}; let gpuTimer = 0, forceCpu = false, oneCore = store.get('oneCore', false);
function gpuWatch(ms) { clearTimeout(gpuTimer); gpuTimer = setTimeout(() => {   // graphics chip stuck: restart on the processor
  forceCpu = true; store.set('gpuBad', true); if (worker) worker.terminate(); worker = null; modelState = 'none'; busy = false; startModel(); }, ms); }
function startModel() {
  if (worker) return;
  modelState = 'loading';
  worker = new Worker('asr-worker.js', { type: 'module' });
  worker.onmessage = (ev) => {
    const m = ev.data;
    if (m.type === 'trying') { if (m.device === 'webgpu') gpuWatch(120000); else clearTimeout(gpuTimer); }
    else if (m.type === 'progress') { dl[m.file] = [m.loaded, m.total]; let a = 0, b = 0; for (const k in dl) { a += dl[k][0]; b += dl[k][1]; } const pc = Math.round(a / b * 100); status(pc < 100 ? `Downloading the recitation model ${pc}% (one time only)` : 'Getting the model ready…'); if (pc >= 100 && gpuTimer) gpuWatch(25000); }
    else if (m.type === 'ready') { clearTimeout(gpuTimer); gpuTimer = 0; modelState = 'ready'; if (m.threads === 1 && oneCore) store.set('oneCore', true); status(listening ? 'Listening… start anywhere' : 'Ready: recite from anywhere'); vlTune(true); pump(); }
    else if (m.type === 'error') {
      const w = worker; worker = null; try { w.terminate(); } catch (e) {}
      if (!oneCore) { oneCore = true; modelState = 'none'; status('Retrying with a safer setting…'); startModel(); }   // e.g. phone web view without multi-core memory
      else { modelState = 'error'; oneCore = store.get('oneCore', false);
        if (!useNativeFallback('The Qur\'an model could not run on this phone (' + m.message + ')')) status('Model failed to load: ' + m.message + '. Press the microphone to try again.'); }
    }
    else if (m.type === 'result') onResult(m);
  };
  worker.postMessage({ type: 'load', device: forceCpu || store.get('gpuBad', false) ? 'wasm' : opt.device, quality: opt.quality, threads: oneCore ? 1 : 0 });
  status('Preparing the recitation model…');
}
const capCode = `class C extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(new Float32Array(c));this.n+=c.length;if(this.n>=sampleRate/10){const o=new Float32Array(this.n);let k=0;for(const x of this.b){o.set(x,k);k+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}}registerProcessor('cap',C)`;
let ctx, stream, node, seg = null, nf = 0.004, silence = 0, lvlT = 0;
const SR = 16000;
function newSeg(keep) { seg = { chunks: keep ? [keep] : [], n: keep ? keep.length : 0, speech: !!keep, lastDec: 0, anchor: null, finalPending: false }; }
function segAudio(s) { const o = new Float32Array(s.n); let i = 0; for (const c of s.chunks) { o.set(c, i); i += c.length; } return o; }
async function startMic() {
  if (WATCH) { newSeg(); silence = 0; return; }   // the Apple Watch's microphone feeds onFrame instead
  // With the echo on, share its microphone (no call-style processing). A second "voice call" microphone would
  // switch Android into call mode and cut the echo off.
  if (FX.on && !fxc) await fxStart();
  // With the echo running, listen inside its own audio graph: a second microphone or a cloned one gives
  // silence on some tablets with a wired headset (Galaxy Tab), so recognition only worked with the echo off.
  if (fxc && fxc.stream && fxc.stream.getAudioTracks().some((t) => t.readyState === 'live')) return micFromFx();
  micShared = false;
  stream = await navigator.mediaDevices.getUserMedia({ audio: FX.on ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } : { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const code = capCode;
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
  node = new AudioWorkletNode(ctx, 'cap');
  ctx.createMediaStreamSource(stream).connect(node);
  { const mute = ctx.createGain(); mute.gain.value = 0; node.connect(mute); mute.connect(ctx.destination); }   // Safari (iPhone/iPad) only runs a worklet that reaches the speakers
  if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) {} }   // iPhone Safari starts it paused after the tap
  const ratio = ctx.sampleRate / SR;
  node.port.onmessage = (e) => {
    const x = e.data, n = Math.floor(x.length / ratio), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = i * ratio, a = Math.floor(p), f = p - a; y[i] = x[a] * (1 - f) + (x[a + 1] || x[a]) * f; }
    onFrame(y);
  };
  newSeg(); silence = 0;
}
let micShared = false;
addEventListener('pointerdown', () => { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); }, true);   // iPhone: wake a paused microphone on the next tap
async function micFromFx() {
  ctx = fxc.ctx; stream = null; micShared = true;
  if (!fxc.capReady) { await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([capCode], { type: 'application/javascript' }))); fxc.capReady = true; }
  node = new AudioWorkletNode(ctx, 'cap');
  fxc.src.connect(node);
  const mute = ctx.createGain(); mute.gain.value = 0; node.connect(mute); mute.connect(ctx.destination);   // keeps the node running, silently
  const ratio = ctx.sampleRate / SR;
  node.port.onmessage = (e) => {
    const x = e.data, n = Math.floor(x.length / ratio), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = i * ratio, a = Math.floor(p), f = p - a; y[i] = x[a] * (1 - f) + (x[a + 1] || x[a]) * f; }
    onFrame(y);
  };
  if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) {} }
  newSeg(); silence = 0;
}
function stopMic() {
  try { node && node.disconnect(); } catch (e) {}
  if (micShared) { try { fxc && fxc.src.disconnect(node); } catch (e) {} }
  else { try { ctx && ctx.close(); } catch (e) {} stream && stream.getTracks().forEach((t) => t.stop()); }
  micShared = false;
  ctx = stream = node = null;
  if (seg && seg.speech) finalize(false);
}
// the colour of the mic ring: green = good level, yellow = nearly distorting, red = distorting (held a moment so it can be seen)
let mcState = '', mcHold = 0;
function meterColour(peak) {
  const now = performance.now(), want = peak >= 0.97 ? 'clip' : peak >= 0.75 ? 'hot' : 'ok';
  const rank = { ok: 0, hot: 1, clip: 2 };
  if (rank[want] < rank[mcState] && now < mcHold) return;
  if (want !== mcState) { const m = $('#mic'); if (m) { m.classList.remove('mc-ok', 'mc-hot', 'mc-clip'); m.classList.add('mc-' + want); } mcState = want; }
  if (want !== 'ok') mcHold = now + (want === 'clip' ? 900 : 500);
}
function onFrame(y) {
  let s = 0, pk = 0; for (const v of y) { s += v * v; const av = v < 0 ? -v : v; if (av > pk) pk = av; } const rms = Math.sqrt(s / y.length);
  meterColour(pk);
  const thr = Math.max(0.0018 + (10 - opt.sens) * 0.0012, nf * (1.6 + (10 - opt.sens) * 0.1));   // picks up quieter recitation
  const isSp = rms > thr;
  if (!isSp && !seg.speech) nf = nf * 0.9 + rms * 0.1;
  const now = performance.now(); if (now - lvlT > 90) { lvlT = now; const m = $('#mic'); m.style.setProperty('--lvl', (1 + Math.min(0.35, rms * 6)).toFixed(2)); m.style.setProperty('--mlv', Math.min(1, Math.sqrt(rms) * 3.2).toFixed(3)); }
  seg.chunks.push(y); seg.n += y.length;
  if (!seg.speech) {
    if (isSp) { seg.speech = true; silence = 0; }
    else { while (seg.n - seg.chunks[0].length > SR * 0.4) seg.n -= seg.chunks.shift().length; return; }
  }
  silence = isSp ? 0 : silence + y.length / SR;
  if (silence >= 0.35) finalize(false);
  else if (seg.n >= SR * 3.5) finalize(true);
  else if (!busy && !queue.length && modelState === 'ready' && seg.n - seg.lastDec >= SR * 0.35 && seg.n >= SR * 0.4) decode(seg, false);
}
function finalize(cut) {
  const s = seg;
  let keep = null;
  if (cut) { const a = segAudio(s); keep = a.slice(Math.max(0, a.length - SR * 1.0)); }
  newSeg(keep);
  if (!s.speech || s.n < SR * 0.3) return;
  s.finalPending = true; queue.push(s); while (queue.length > (modelState === 'ready' ? 5 : 2)) queue.shift(); pump();   // never a long queue of old sound: what is being read now matters most
}
const queue = [];
function pump() {
  if (busy || modelState !== 'ready') return;
  const s = queue.shift(); if (s) decode(s, true);
}
function decode(s, final) {
  if (s.anchor == null) s.anchor = ptr;
  s.lastDec = s.n; busy = true;
  const id = ++jobId; let audio = segAudio(s), anc = s.anchor, win = false;
  // quick look while you are still reciting: only the last 2.5 s, so the model answers much faster
  if (!final && audio.length > SR * 2.5) { audio = audio.slice(audio.length - SR * 2.5); anc = Math.max(s.anchor, ptr - 4); win = true; }
  const how = final ? vlHow() : VL.on && vlReady() ? 'tuned' : 'plain';
  jobs[id] = { s, final, anc, win, how, t: performance.now() };
  worker.postMessage({ type: 'run', id, audio, how, stats: !!final });
}
function onResult(m) {
  busy = false; const j = jobs[m.id]; delete jobs[m.id]; lastMs = m.ms;
  if (j && j.ref) { rlDone(j, m); pump(); return; }
  if (j) {
    let text = m.text || '';
    if (m.alt != null) { vlJudge(text, m.alt, j.anc); if (VL.on) text = m.alt; }
    if (j.final && m.st) {                       // a phrase that clearly matched the text: learn your voice's sound from it
      const w = norm(text).split(/\s+/).filter(Boolean), r = w.length >= 3 ? align(w, j.anc) : null;
      if (r && r.hits.length >= w.length * 0.6) { vlAdd('u', m.st); VL.nUser++; vlTune(); }
    }
    const na = applyText(text.trim(), j.anc, j.final);
    if (na != null && (!j.win || na !== j.anc)) j.s.anchor = na;            // a quick look only moves the phrase start after a jump
    if (listening) status(`Listening… ${(Math.round((performance.now() - j.t) / 100) / 10).toFixed(1)} s`);
  }
  pump();
}

// ---------- learning from the reciters (when the app is idle) ----------
const RL_RECS = ['Husary_128kbps', 'Minshawy_Murattal_128kbps', 'Alafasy_128kbps', 'Abdul_Basit_Murattal_192kbps', 'Muhammad_Ayyoub_128kbps', 'Hudhaify_128kbps'];
let rlBusy = false, rlUser = Date.now(), rlFail = 0;
['pointerdown', 'keydown', 'wheel'].forEach((t) => addEventListener(t, () => { rlUser = Date.now(); }, { passive: true, capture: true }));
async function rlAudio(rec, g) {
  const s = sOfG(g), a = g - VOFF[s] + 1, fn = S3(s) + S3(a) + '.mp3', rel = `audio/ev_${rec}/${fn}`, url = `https://everyayah.com/data/${rec}/${fn}`;
  let buf = null;
  try { const r = await fetch(rel); if (r.ok) buf = await r.arrayBuffer(); } catch (e) {}          // already downloaded (tajweed, memorise, word taps)
  if (!buf) {                                    // otherwise fetched into a scratch folder that is emptied straight after
    const tmp = `audio/ev_learn/${fn}`;
    try { const r0 = await fetch(tmp + '?dl=' + encodeURIComponent(url)); if (r0.ok) { const r = await fetch(tmp); if (r.ok) buf = await r.arrayBuffer(); } } catch (e) {}
    fetch('audio-del/ev_learn').catch(() => {});
  }
  if (!buf) { try { const r = await fetch(url); if (r.ok) buf = await r.arrayBuffer(); } catch (e) {} }
  if (buf && buf.byteLength < 2000) return null;
  if (!buf) return null;
  const ac = new OfflineAudioContext(1, 16000, 16000);
  const ab = await ac.decodeAudioData(buf);                         // decoded straight to 16 kHz
  let x = ab.getChannelData(0);
  if (ab.numberOfChannels > 1) { const y = ab.getChannelData(1), o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) o[i] = (x[i] + y[i]) / 2; x = o; }
  return x.length > 16000 * 28 ? x.slice(0, 16000 * 28) : x;
}
function rlPick() {                              // the āyāt around your place, each reciter in turn
  const rec = RL_RECS[VL.nRef % RL_RECS.length], bit = 1 << RL_RECS.indexOf(rec);
  const g0 = E.length ? W[E[Math.min(ptr, E.length - 1)]].v : 0;
  for (let d = 0; d < 400; d++) { const g = (g0 + d) % 6236; if (!((VL.done[g] || 0) & bit)) return { rec, g, bit }; }
  return null;
}
async function rlTick() {
  if (opt.learnRec === false || rlBusy || listening || modelState !== 'ready' || busy || queue.length || document.hidden || !worker) return;
  if (Date.now() - rlUser < 15000 || rlFail >= 5) return;
  let playing = false; try { playing = !!(LS.on && PL && player.state().active); } catch (e) {} if (playing) return;
  const today = new Date().toDateString(); if (VL.day !== today) { VL.day = today; VL.dayN = 0; } if (VL.dayN >= 120) return;
  const p = rlPick(); if (!p) return;
  rlBusy = true;
  try {
    const audio = await rlAudio(p.rec, p.g);
    if (!audio || listening || busy || modelState !== 'ready') { if (!audio) { rlFail++; VL.done[p.g] = (VL.done[p.g] || 0) | p.bit; VL.nRef++; } rlBusy = false; return; }
    rlFail = 0; const id = ++jobId; busy = true;
    jobs[id] = { ref: true, g: p.g, bit: p.bit, t: performance.now() };
    worker.postMessage({ type: 'run', id, audio, how: 'plain', stats: true });
  } catch (e) { rlFail++; rlBusy = false; }
}
function rlDone(j, m) {
  rlBusy = false;
  VL.done[j.g] = (VL.done[j.g] || 0) | j.bit; VL.nRef++; VL.dayN++;
  const k = firstK(j.g), anc = k >= 0 && eOf[k] >= 0 ? eOf[k] : -1;
  const w = norm(m.text || '').split(/\s+/).filter(Boolean);
  if (anc >= 0 && w.length >= 2) {
    const r = align(w, anc);
    if (r.hits.length >= Math.max(2, w.length * 0.5)) { learnFrom(w, r.pairs, true); vlAdd('r', m.st); vlTune(); }
  }
  vlStore();
}
setInterval(rlTick, 4000);

// ---------- recognition: browser speech (Chrome) ----------
let rec = null, recRound = 0, recAnch = {};
function startWebSpeech() {
  const S = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!S) { toast('This browser has no built-in speech recognition. Switch to the Qur\'an model in Settings.'); return false; }
  rec = new S(); rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true;
  rec.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const key = recRound + ':' + i; if (!(key in recAnch)) recAnch[key] = ptr;
      const na = applyText(e.results[i][0].transcript, recAnch[key], e.results[i].isFinal); if (na != null) recAnch[key] = na;
    }
  };
  rec.onerror = (e) => { if (e.error === 'not-allowed') { toast('Microphone permission was refused'); stopListening(); } };
  rec.onend = () => { if (listening && rec) { recRound++; recAnch = {}; const r0 = rec;   // Chrome stops now and then: start again, and keep trying if it isn't ready yet
    const again = (n) => { if (!listening || rec !== r0) return; try { r0.start(); } catch (e) { if (n < 10) setTimeout(() => again(n + 1), 250 * (n + 1)); } }; again(0); } };
  rec.start(); return true;
}

// ---------- recognition: the phone's own speech service (app only) ----------
const NATIVE = IN_APP && !!(window.QRApp && QRApp.speechAvailable && QRApp.speechAvailable());
// the default recogniser: the phone's own speech recognition in the Android app; in a browser that has it (Chrome, Edge,
// Safari), the browser's speech recognition; otherwise (Windows/Linux app, iPhone app, Firefox) the Qur'an model.
// Everyone is moved to it once; after that their own choice stays.
const WEB_SR = !IN_APP && !IS_IOS && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
{ const want = NATIVE ? 'native' : WEB_SR ? 'web' : '';
  if (want && !store.get('engDef2', 0)) { opt.engine = want; store.set('engDef2', 1); store.set('opt', opt); }
  if (!store.get('engDef3', 0)) { opt.engine = 'model'; opt.quality = 'accurate'; store.set('engDef3', 1); store.set('opt', opt); }   // once: the larger Qur'an model (Accurate) for everyone
  if (!store.get('engDef4', 0)) {   // once, for everyone: the phone's / browser's own speech recognition, the Accurate model behind it on the graphics chip, full microphone sensitivity, find my place, learn from the reciters, 30 times from memory
    opt.engine = want || 'model'; opt.quality = 'accurate'; opt.device = 'auto'; opt.sens = 10; opt.locate = true; opt.learnRec = false; opt.mmN = 30;
    store.set('engDef4', 1); store.set('devAnd', 1); store.set('opt', opt); }
  if (!store.get('vlReset5', 0)) {   // once: what was learnt from the reciters in the background had made matching far too loose (place jumping, words not taken) — start clean, with background learning off
    VOICE = {}; store.set('voice', VOICE);
    Object.assign(VL, { u: null, r: null, ab: [0, 0], on: false, cc: {}, ccr: {}, vref: {}, nUser: 0, nRef: 0, done: {}, dayN: 0 }); ccAny = false; store.set('vl', VL);
    opt.learnRec = false; store.set('opt', opt); store.set('vlReset5', 1); }
  if (opt.engine === 'web' && !WEB_SR) opt.engine = 'model'; }
let nRound = 0, nAnch = {};
window.__nativeSpeech = (text, fin) => {
  if (!listening || opt.engine !== 'native') return;
  if (!(nRound in nAnch)) nAnch[nRound] = ptr;
  const na = applyText(text, nAnch[nRound], fin); if (na != null) nAnch[nRound] = na;
  if (fin) { nRound++; nAnch = {}; }
};
window.__nativeSpeechError = () => { toast('Microphone permission is needed: allow it in the phone\'s app settings.'); stopListening(); };
function useNativeFallback(reason) {          // the on-device model could not run: carry on with the phone's recogniser
  if (!NATIVE || opt.engine === 'native') return false;
  if (FX.on) { toast('Turn the echo off to use the phone\'s speech recognition instead', 5000); return false; }
  opt.engine = 'native'; store.set('opt', opt);
  toast('Switched to the phone\'s speech recognition'); status(reason);
  if (listening) { stopMic(); nAnch = {}; QRApp.startSpeech(); status('Listening… (phone speech recognition)'); }
  return true;
}

// ---------- listen control & timer ----------
let listening = false, tick = 0, micStarting = false, micCancel = false;
// The microphone takes a moment to open. Another tap in that moment used to open a second one with a second clock (time ran two or three
// times too fast and the mixed-up sound could not be recognised), so only one start is ever under way.
async function startListening() {
  if (listening || micStarting) return;
  micStarting = true; micCancel = false; $('#mic').classList.add('starting'); $('#mic').setAttribute('aria-busy', 'true'); status('Starting the microphone…');
  try { await startListening1(); } finally { micStarting = false; $('#mic').classList.remove('starting'); $('#mic').removeAttribute('aria-busy'); if (!listening && /^Starting the microphone/.test($('#status') ? $('#status').textContent : '')) status('Tap the microphone to start'); }
}
async function startListening1() {
  try {
    if (FX.on && !WATCH && (opt.engine === 'native' || opt.engine === 'web')) { opt.engine = 'model'; store.set('opt', opt); toast('With the echo on, the Qur\'an model listens: the phone\'s speech recognition can\'t share the microphone', 4500); }
    if (opt.engine === 'native' && NATIVE && !WATCH) { nAnch = {}; QRApp.startSpeech(); }
    else if (opt.engine === 'web' && !WATCH) { if (!startWebSpeech()) return; }
    else { startModel(); await startMic(); }
  } catch (e) { try { stopMic(); } catch (x) {} toast(IN_APP ? 'Microphone permission is needed: allow it in the phone\'s app settings.' : 'Could not use the microphone. Please allow it for this site, then try again.'); return; }
  if (micCancel) { try { stopMic(); } catch (x) {} return; }   // stopped (or another part of the app opened) while it was still starting
  acc.ok = acc.bad = 0; sessionHits = 0; pendingJump = null;
  markStart();
  listening = true; $('#mic').classList.add('on'); showAcc(); $('#mic').setAttribute('aria-label', 'Stop reciting');
  if ((!WATCH && (opt.engine === 'web' || opt.engine === 'native')) || modelState === 'ready') status(WATCH ? 'Listening to your watch…' : 'Listening…');
  idleP = ptr; idleT = performance.now();
  clearInterval(tick); let tickAt = performance.now();
  tick = setInterval(() => { const n = performance.now(); if (n - tickAt < 800) return; tickAt = n;   // never more than one second counted for each real second
    if (!document.hidden) { day().t++; pgTick(); timerTick(); if (day().t % 10 === 0) { saveLog(); store.set('pgq', PGQ); renderRail(); } } idleCheck(); }, 1000);
}
// (school) the microphone switches itself off after 20 seconds with no recitation; those idle seconds don't count as reading time
let idleP = -1, idleT = 0, idleHeard = 0;
function idleCheck() {
  if (EDITION !== 'school' || !listening) return;
  const now = performance.now();
  if (ptr !== idleP || (opt.engine === 'model' && modelState !== 'ready' && !WATCH)) { idleP = ptr; idleT = now; return; }
  if (now - Math.max(idleT, idleHeard) < 20000) return;
  const d = day(); d.t = Math.max(0, d.t - 20); stopListening(); saveLog(); renderRail();
  toast('Microphone switched off: no recitation for 20 seconds. Tap the microphone to carry on.', 4500);
}
function stopListening() {
  if (!listening) { if (micStarting) micCancel = true; return; }
  listening = false; clearInterval(tick); store.set('log', log); store.set('rtimer', rtime);
  if (window.dayGoalCheck) setTimeout(() => window.dayGoalCheck(true), 700);   // daily reading fireworks (15 min / 30 min / 1 hour) the moment they stop
  if (rec) { const r = rec; rec = null; try { r.stop(); } catch (e) {} }
  if (NATIVE) { try { QRApp.stopSpeech(); } catch (e) {} }
  stopMic();
  $('#mic').classList.remove('on'); $('#mic').setAttribute('aria-label', 'Start reciting'); $('#mic').style.removeProperty('--lvl'); $('#mic').style.removeProperty('--mlv'); showAcc();
  status(`Paused · ${fmtMin(day().t)} today`);
  WATCH = false; if (watchOn()) watchState();
}

// ---------- Apple Watch: the watch sends its microphone here; progress goes back to the watch ----------
let WATCH = false, wMiss = '', wT = 0;
function wordTxt(k) {
  const w = W[k]; if (!w) return '';
  const g = VOFF[w.s] + w.a - 1, d = TJ.data && TJ.data !== 'loading' && TJ.data[g];
  return (d && d[0][w.i - 1]) || w.n || '';
}
// iPhone app: WKWebView message handler; Android app: QRApp.watchSend (Galaxy Watch / Wear OS)
function watchOn() { return !!((window.webkit && webkit.messageHandlers && webkit.messageHandlers.qhWatch) || (window.QRApp && QRApp.watchSend)); }
function watchState() {
  if (!watchOn()) return;
  if (!TJ.data) tjLoad();
  const k = ptr < E.length ? E[ptr] : E[E.length - 1], w = W[k] || { s: 1, a: 1, i: 1, p: 1 }, g = VOFF[w.s] + w.a - 1;
  const d = TJ.data && TJ.data !== 'loading' && TJ.data[g], n = acc.ok + acc.bad;
  const o = { on: listening && WATCH, phoneOn: listening, sur: NAMES[w.s - 1], ar: AR[w.s - 1], s: w.s, a: w.a, page: w.p, text: d ? d[0].join(' ') : '', wi: w.i || 1,
    acc: n ? Math.round(acc.ok / n * 100) : -1, secs: day().t || 0, miss: wMiss, ready: modelState === 'ready' };
  wMiss = '';
  try { const j = JSON.stringify(o); if (window.QRApp && QRApp.watchSend) QRApp.watchSend(j); else webkit.messageHandlers.qhWatch.postMessage(j); } catch (e) {}
}
function watchSoon() { if (wMiss) { clearTimeout(wT); wT = 0; return watchState(); } if (!wT) wT = setTimeout(() => { wT = 0; watchState(); }, 300); }
window.qhWatch = {
  hello() { watchState(); },
  async start() { if (listening) stopListening(); WATCH = true; await startListening(); if (!listening) WATCH = false; watchState(); },
  stop() { if (listening) stopListening(); WATCH = false; watchState(); },
  audio(b64) {           // 16 kHz, 16-bit samples from the watch
    if (!WATCH || !listening) return;
    const b = atob(b64), n = b.length >> 1, y = new Float32Array(n);
    for (let i = 0; i < n; i++) { let v = b.charCodeAt(2 * i) | (b.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; y[i] = v / 32768; }
    onFrame(y);
  },
};
setInterval(() => { if (WATCH && listening) watchState(); }, 5000);   // keeps the watch's timer right

// ---------- colour themes (app background, pages, bars, menus) ----------
const THEMES = {
  cream: { name: 'Cream', bg: '#e9e3d3', paper: '#fffdf6', bar: '#19528e' },
  white: { name: 'White', bg: '#eeeeee', paper: '#ffffff', bar: '#19528e' },
  sepia: { name: 'Sepia', bg: '#e3d3b4', paper: '#f7ecd6', bar: '#5b3d1e', green: '#5b3d1e' },
  green: { name: 'Green', bg: '#d6e6da', paper: '#f2f9f3', bar: '#1f4d3a', green: '#1f4d3a' },
  blue: { name: 'Blue', bg: '#d8e3ee', paper: '#f4f8fc', bar: '#1d3f63', green: '#1d3f63' },
  grey: { name: 'Grey', bg: '#d4d4d4', paper: '#f0f0f0', bar: '#333333', green: '#2f2f2f' },
  night: { name: 'Night', bg: '#0e1412', paper: '#171d1a', bar: '#101815', dark: true },
  black: { name: 'Black', bg: '#000000', paper: '#0a0a0a', bar: '#000000', dark: true },
};
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hexRgb(a).map((v, i) => Math.round(v + (hexRgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const lum = (h) => { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
function applyTheme() {
  let t = THEMES[opt.theme] || THEMES.cream;
  if (opt.theme === 'custom' && opt.custom) {
    const c = opt.custom, dark = lum(c) < 0.45;
    t = { bg: c, paper: dark ? mix(c, '#ffffff', 0.06) : mix(c, '#ffffff', 0.72), bar: dark ? mix(c, '#000000', 0.35) : mix(c, '#000000', 0.62), dark };
  }
  const R = document.documentElement.style, dark = !!t.dark;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const v = {
    '--bg': t.bg, '--paper': t.paper, '--bar': t.bar,
    '--ink': dark ? '#ece6d6' : '#151515', '--muted': dark ? '#9a9584' : mix(t.bar, '#888888', 0.6),
    '--line': dark ? mix(t.paper, '#ffffff', 0.14) : mix(t.bg, '#000000', 0.12),
    '--green': t.green || (dark ? '#8db9e8' : '#19528e'), '--ayah': dark ? mix(t.paper, '#ffffff', 0.07) : mix(t.paper, '#f0d890', 0.25),
    '--done': dark ? '#1e3b2c' : '#cfe5d7',
  };
  for (const k in v) R.setProperty(k, v[k]);
  document.querySelector('meta[name=theme-color]').setAttribute('content', t.bar);
  const sw = $('#themeSw'); if (sw) sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === opt.theme));
}
function buildThemes() {
  $('#themeSw').innerHTML = Object.entries(THEMES).map(([k, t]) => `<button data-t="${k}"><i style="background:linear-gradient(90deg,${t.bg} 50%,${t.paper} 50%)"></i>${t.name}</button>`).join('')
    + `<button data-t="custom"><i id="swCustom" style="background:${opt.custom || '#e9e3d3'}"></i>Custom</button>`;
  $('#themeSw').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'custom' && !opt.custom) { $('#optCustom').click(); return; } opt.theme = b.dataset.t; store.set('opt', opt); applyTheme(); };
  $('#optCustom').value = opt.custom || '#e9e3d3';
  $('#optCustom').oninput = () => { opt.custom = $('#optCustom').value; opt.theme = 'custom'; $('#swCustom').style.background = opt.custom; store.set('opt', opt); applyTheme(); };
}

// ---------- prayer times (calculated on the device; after the PrayTimes.org method) ----------
const PRAY_METHODS = {
  MWL: { name: 'Muslim World League', fajr: 18, isha: 17 },
  ISNA: { name: 'Islamic Society of North America (ISNA)', fajr: 15, isha: 15 },
  Egypt: { name: 'Egyptian General Authority of Survey', fajr: 19.5, isha: 17.5 },
  Makkah: { name: 'Umm al-Qura, Makkah', fajr: 18.5, ishaMin: 90 },
  Karachi: { name: 'University of Islamic Sciences, Karachi', fajr: 18, isha: 18 },
  Tehran: { name: 'Institute of Geophysics, Tehran', fajr: 17.7, isha: 14, maghrib: 4.5, midnightJafari: true },
  Moonsighting: { name: 'Moonsighting Committee (UK / North America)', fajr: 18, isha: 18, high: 'seventh' },
  Gulf: { name: 'Gulf region', fajr: 19.5, ishaMin: 90 },
  Kuwait: { name: 'Kuwait', fajr: 18, isha: 17.5 },
  Qatar: { name: 'Qatar', fajr: 18, ishaMin: 90 },
  Singapore: { name: 'Singapore (MUIS)', fajr: 20, isha: 18 },
  Turkey: { name: 'Diyanet, Turkey', fajr: 18, isha: 17 },
  France: { name: 'UOIF, France (12°)', fajr: 12, isha: 12 },
  Russia: { name: 'Spiritual Administration of Muslims of Russia', fajr: 16, isha: 15 },
};
const CITIES = [
  ['United Kingdom', [['London', 51.5074, -0.1278, 'Europe/London'], ['Birmingham', 52.4862, -1.8904, 'Europe/London'], ['Manchester', 53.4808, -2.2426, 'Europe/London'],
    ['Leicester', 52.6369, -1.1398, 'Europe/London'], ['Bradford', 53.7960, -1.7594, 'Europe/London'], ['Blackburn', 53.7488, -2.4877, 'Europe/London'],
    ['Bolton', 53.5769, -2.4282, 'Europe/London'], ['Preston', 53.7632, -2.7031, 'Europe/London'], ['Dewsbury', 53.6910, -1.6290, 'Europe/London'],
    ['Leeds', 53.8008, -1.5491, 'Europe/London'], ['Sheffield', 53.3811, -1.4701, 'Europe/London'], ['Luton', 51.8787, -0.4200, 'Europe/London'],
    ['Bristol', 51.4545, -2.5879, 'Europe/London'], ['Nottingham', 52.9548, -1.1581, 'Europe/London'], ['Coventry', 52.4068, -1.5197, 'Europe/London'],
    ['Cardiff', 51.4816, -3.1791, 'Europe/London'], ['Glasgow', 55.8642, -4.2518, 'Europe/London'], ['Edinburgh', 55.9533, -3.1883, 'Europe/London'],
    ['Belfast', 54.5973, -5.9301, 'Europe/London']]],
  ['Middle East', [['Makkah', 21.4225, 39.8262, 'Asia/Riyadh'], ['Madinah', 24.4672, 39.6111, 'Asia/Riyadh'], ['Riyadh', 24.7136, 46.6753, 'Asia/Riyadh'],
    ['Jeddah', 21.4858, 39.1925, 'Asia/Riyadh'], ['Dubai', 25.2048, 55.2708, 'Asia/Dubai'], ['Doha', 25.2854, 51.5310, 'Asia/Qatar'], ['Kuwait City', 29.3759, 47.9774, 'Asia/Kuwait'],
    ['Amman', 31.9539, 35.9106, 'Asia/Amman'], ['Jerusalem', 31.7683, 35.2137, 'Asia/Jerusalem'], ['Cairo', 30.0444, 31.2357, 'Africa/Cairo'], ['Istanbul', 41.0082, 28.9784, 'Europe/Istanbul']]],
  ['South Asia', [['Karachi', 24.8607, 67.0011, 'Asia/Karachi'], ['Lahore', 31.5204, 74.3587, 'Asia/Karachi'], ['Islamabad', 33.6844, 73.0479, 'Asia/Karachi'],
    ['Delhi', 28.6139, 77.2090, 'Asia/Kolkata'], ['Mumbai', 19.0760, 72.8777, 'Asia/Kolkata'], ['Hyderabad (India)', 17.3850, 78.4867, 'Asia/Kolkata'], ['Dhaka', 23.8103, 90.4125, 'Asia/Dhaka']]],
  ['Africa', [['Johannesburg', -26.2041, 28.0473, 'Africa/Johannesburg'], ['Durban', -29.8587, 31.0218, 'Africa/Johannesburg'], ['Cape Town', -33.9249, 18.4241, 'Africa/Johannesburg'],
    ['Lagos', 6.5244, 3.3792, 'Africa/Lagos'], ['Nairobi', -1.2921, 36.8219, 'Africa/Nairobi'], ['Casablanca', 33.5731, -7.5898, 'Africa/Casablanca']]],
  ['Europe', [['Paris', 48.8566, 2.3522, 'Europe/Paris'], ['Brussels', 50.8503, 4.3517, 'Europe/Brussels'], ['Amsterdam', 52.3676, 4.9041, 'Europe/Amsterdam'],
    ['Berlin', 52.5200, 13.4050, 'Europe/Berlin'], ['Dublin', 53.3498, -6.2603, 'Europe/Dublin'], ['Oslo', 59.9139, 10.7522, 'Europe/Oslo']]],
  ['Asia & Pacific', [['Kuala Lumpur', 3.1390, 101.6869, 'Asia/Kuala_Lumpur'], ['Singapore', 1.3521, 103.8198, 'Asia/Singapore'], ['Jakarta', -6.2088, 106.8456, 'Asia/Jakarta'],
    ['Sydney', -33.8688, 151.2093, 'Australia/Sydney'], ['Melbourne', -37.8136, 144.9631, 'Australia/Melbourne']]],
  ['Americas', [['New York', 40.7128, -74.0060, 'America/New_York'], ['Toronto', 43.6532, -79.3832, 'America/Toronto'], ['Chicago', 41.8781, -87.6298, 'America/Chicago'],
    ['Houston', 29.7604, -95.3698, 'America/Chicago'], ['Los Angeles', 34.0522, -118.2437, 'America/Los_Angeles']]],
];
const PRAYERS = [['fajr', 'Fajr'], ['sunrise', 'Sunrise'], ['dhuhr', 'Dhuhr'], ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']];
const dtr = (d) => d * Math.PI / 180, rtd = (r) => r * 180 / Math.PI;
const sinD = (d) => Math.sin(dtr(d)), cosD = (d) => Math.cos(dtr(d)), tanD = (d) => Math.tan(dtr(d));
const asinD = (x) => rtd(Math.asin(x)), acosD = (x) => rtd(Math.acos(x)), atan2D = (y, x) => rtd(Math.atan2(y, x)), acotD = (x) => rtd(Math.atan(1 / x));
const fixA = (a) => { a -= 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }, fixH = (h) => { h -= 24 * Math.floor(h / 24); return h < 0 ? h + 24 : h; };
function julian(y, m, d) { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
function sunPos(jd) {
  const D = jd - 2451545, g = fixA(357.529 + 0.98560028 * D), q = fixA(280.459 + 0.98564736 * D), L = fixA(q + 1.915 * sinD(g) + 0.020 * sinD(2 * g));
  const e = 23.439 - 0.00000036 * D, RA = atan2D(cosD(e) * sinD(L), cosD(L)) / 15;
  return { decl: asinD(sinD(e) * sinD(L)), eqt: q / 15 - fixH(RA) };
}
// times for a local date (y, m, d) at (lat, lng), returned as UTC hours from that date's 00:00 UTC
function prayerHours(y, m, d, lat, lng, mth, asrF, high) {
  const jd = julian(y, m, d) - lng / (15 * 24);
  const mid = (t) => fixH(12 - sunPos(jd + t).eqt);
  const angleT = (ang, t, ccw) => { const s = sunPos(jd + t), n = mid(t), v = acosD((-sinD(ang) - sinD(s.decl) * sinD(lat)) / (cosD(s.decl) * cosD(lat))) / 15; return n + (ccw ? -v : v); };
  const asrT = (f, t) => { const s = sunPos(jd + t); return angleT(-acotD(f + tanD(Math.abs(lat - s.decl))), t); };
  let T = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
  for (let it = 0; it < 2; it++) {
    const p = {}; for (const k in T) p[k] = T[k] / 24;
    T = { fajr: angleT(mth.fajr, p.fajr, true), sunrise: angleT(0.833, p.sunrise, true), dhuhr: mid(p.dhuhr), asr: asrT(asrF, p.asr),
      sunset: angleT(0.833, p.sunset), maghrib: mth.maghrib ? angleT(mth.maghrib, p.maghrib) : angleT(0.833, p.maghrib), isha: mth.isha ? angleT(mth.isha, p.isha) : 18 };
  }
  if (mth.ishaMin) T.isha = T.maghrib + mth.ishaMin / 60;
  // high latitudes (e.g. UK summer): Fajr / Isha by a share of the night when twilight never ends
  const night = fixH(T.sunrise - T.sunset), rule = mth.high || high;
  const part = (ang) => (rule === 'middle' ? 1 / 2 : rule === 'seventh' ? 1 / 7 : ang / 60) * night;
  if (isNaN(T.fajr) || fixH(T.sunrise - T.fajr) > part(mth.fajr)) T.fajr = T.sunrise - part(mth.fajr);
  if (!mth.ishaMin && (isNaN(T.isha) || fixH(T.isha - T.sunset) > part(mth.isha))) T.isha = T.sunset + part(mth.isha);
  T.dhuhr += 1 / 60;                                     // a minute after the sun's zenith
  for (const k in T) T[k] -= lng / 15;
  return T;
}
function prayerSetup() {
  const pr = opt.pray || {};
  let c = null;
  if (pr.city === 'custom' && pr.lat != null) c = ['My location', +pr.lat, +pr.lng, Intl.DateTimeFormat().resolvedOptions().timeZone];
  else for (const [, list] of CITIES) for (const x of list) if (x[0] === (pr.city || 'London')) c = x;
  return { city: c || CITIES[0][1][0], mth: PRAY_METHODS[pr.method || 'MWL'] || PRAY_METHODS.MWL, asrF: pr.asr === 'hanafi' ? 2 : 1, high: pr.high || 'angle' };
}
const localYMD = (date, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date).split('-').map(Number);
function prayerTimesFor(date) {        // Date objects for the location's calendar day containing `date`
  const S = prayerSetup(), [y, m, d] = localYMD(date, S.city[3]);
  const H = prayerHours(y, m, d, S.city[1], S.city[2], S.mth, S.asrF, S.high), base = Date.UTC(y, m - 1, d), out = {};
  for (const [k] of PRAYERS) out[k] = new Date(base + H[k] * 3600e3);
  return { S, out };
}
function nextPrayer(now = new Date()) {
  for (const add of [0, 1, 2]) {
    const { out } = prayerTimesFor(new Date(now.getTime() + add * 86400e3));
    for (const [k, n] of PRAYERS) if (k !== 'sunrise' && out[k] > now) return { k, n, at: out[k] };
  }
  return null;
}
const fmt12 = (d, tz) => d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz });

// battery, clock and next prayer in the two-page side bars
let batInfo = null;
async function readBattery() {
  try { if (window.QRApp && QRApp.battery) { const [l, c] = QRApp.battery().split(','); return { level: +l / 100, charging: c === '1' }; } } catch (e) {}
  try { if (navigator.getBattery) { const b = await navigator.getBattery(); return { level: b.level, charging: b.charging }; } } catch (e) {}
  return null;
}
async function renderStatus() {
  if (!document.body.classList.contains('rail')) return;
  batInfo = IS_PC ? null : await readBattery();          // no battery display on the PC version
  const bt = $('#mzSide .bat');
  if (batInfo) { const p = Math.round(batInfo.level * 100); bt.hidden = false; bt.classList.toggle('low', p <= 20 && !batInfo.charging); bt.querySelector('i').style.width = p + '%'; bt.querySelector('b').textContent = (batInfo.charging ? '⚡ ' : '') + p + '%'; }
  else bt.hidden = true;
  $('#mzSide .clk').textContent = fmt12(new Date());
  const np = nextPrayer(), el = $('#mzRail .mzPray');
  if (np) { const mins = Math.max(0, Math.round((np.at - Date.now()) / 60000)), S = prayerSetup();
    el.innerHTML = `${np.n} in<b>${mins >= 60 ? Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min' : mins + ' min'}</b><span>${fmt12(np.at, S.city[3])}</span>`; }
}
setInterval(renderStatus, 20000);
function prayerSettings() {
  const pr = opt.pray;
  $('#prCity').innerHTML = CITIES.map(([g, list]) => `<optgroup label="${g}">${list.map((c) => `<option ${c[0] === pr.city ? 'selected' : ''}>${c[0]}</option>`).join('')}</optgroup>`).join('') + `<option value="custom" ${pr.city === 'custom' ? 'selected' : ''}>My own location (latitude / longitude)</option>`;
  $('#prMethod').innerHTML = Object.entries(PRAY_METHODS).map(([k, m]) => `<option value="${k}" ${k === pr.method ? 'selected' : ''}>${m.name}</option>`).join('');
  $('#prAsr').value = pr.asr; $('#prHigh').value = pr.high; $('#prCustom').hidden = pr.city !== 'custom'; $('#prLat').value = pr.lat ?? ''; $('#prLng').value = pr.lng ?? '';
  const { S, out } = prayerTimesFor(new Date()), np = nextPrayer();
  $('#prToday').innerHTML = `<p class="note" style="grid-column:1/-1;margin:0">Today in ${S.city[0]}</p>` + PRAYERS.map(([k, n]) => `<div class="${np && np.k === k && np.at.getTime() === out[k].getTime() ? 'nx' : ''}">${n}<b>${fmt12(out[k], S.city[3])}</b></div>`).join('');
}
function bindPrayer() {
  const save = () => { store.set('opt', opt); prayerSettings(); renderStatus(); };
  $('#prCity').onchange = () => { opt.pray.city = $('#prCity').value; save(); };
  $('#prMethod').onchange = () => { opt.pray.method = $('#prMethod').value; save(); };
  $('#prAsr').onchange = () => { opt.pray.asr = $('#prAsr').value; save(); };
  $('#prHigh').onchange = () => { opt.pray.high = $('#prHigh').value; save(); };
  const ll = () => { const a = parseFloat($('#prLat').value), b = parseFloat($('#prLng').value); if (Math.abs(a) <= 90 && Math.abs(b) <= 180) { opt.pray.lat = a; opt.pray.lng = b; save(); } };
  $('#prLat').onchange = ll; $('#prLng').onchange = ll;
}

// ---------- UI helpers ----------
function status(t) { $('#status').textContent = t; }
let toastT; function toast(t, ms = 2200) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms); }
const fmtMin = (s) => s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
function goPage(p, setPtr = true) { page = Math.min(NP, Math.max(1, p)); if (setPtr) { ptr = firstEOnPage(page); lastHeardW = -1; } render(); }
function turnNow(d) { const step = shown.length; page = Math.min(NP, Math.max(1, shown[0] + d * step)); ptr = firstEOnPage(page); lastHeardW = -1; return render(); }
const canTurn = (d) => (d > 0 ? shown[shown.length - 1] < NP : shown[0] > 1);
// page turning with a sliding animation (RTL mushaf: the next pages come in from the left)
let turning = false;
async function turn(d, fromX = 0) {
  if (turning) return;
  zoomReset();
  if (AN.on && AN.z !== 1) { AN.z = 1; AN.tx = AN.ty = 0; annZoom(); }
  if (TJ.on) tjStopAny();
  if (tfCanShift(d)) { tfShift(d, fromX); return; }
  if ((TF.on || TJ.on) && d < 0 && shown.length > 1 && canTurn(d)) TF.back = true;
  if (!canTurn(d)) { springBack(); return; }
  if (opt.flip !== false && shown.length > 1) { const f = await beginFlip(d); if (f) { await f.finish(false); return; } }
  slideTurn(d, fromX);
}
async function slideTurn(d, fromX = 0) {
  if (turning) return;
  turning = true;
  // the page slides right across and off, and the next one slides in behind it from the other side
  const w = Math.max(300, mainEl.clientWidth), st = book.style, left = 1 - Math.min(0.9, Math.abs(fromX) / w), dur = Math.max(120, Math.round(240 * left));
  st.transition = `transform ${dur}ms cubic-bezier(.45,0,.9,.6)`; st.opacity = '';
  st.transform = `translateX(${d * w}px)`;
  await new Promise((r) => setTimeout(r, dur));
  try { await turnNow(d); } catch (e) {}
  st.transition = 'none'; st.transform = `translateX(${-d * w}px)`;
  void book.offsetWidth;
  st.transition = 'transform 300ms cubic-bezier(.12,.8,.25,1)';
  st.transform = '';
  setTimeout(() => { st.transition = ''; turning = false; }, 310);
}

// ---------- realistic page turn: the page lifts at the spine and turns over, following your finger ----------
const relRect = (el) => { const a = el.getBoundingClientRect(), m = mainEl.getBoundingClientRect(); return { x: a.left - m.left, y: a.top - m.top, w: a.width, h: a.height }; };
function placeAt(el, r) { Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); return el; }
function cloneAt(pg, r) { const c = pg.cloneNode(true); c.style.position = 'absolute'; return placeAt(c, r); }
async function beginFlip(d) {
  if (turning || !canTurn(d)) return null;
  turning = true;
  const two = shown.length > 1, oldP = [...book.querySelectorAll('.page')], R = oldP.map(relRect);
  const oldC = oldP.map((pg) => pg.cloneNode(true));    // as they are now (with the tafseer) — preparing the next pages may move things
  const saved = { page, ptr, lastHeardW };
  const ov = document.createElement('div');
  ov.className = book.className + ' flipL'; ov.style.cssText = book.style.cssText;
  oldP.forEach((pg, i) => ov.appendChild(cloneAt(pg, R[i])));        // cover while the next pages are prepared underneath
  mainEl.appendChild(ov);
  try { await turnNow(d); } catch (e) {}
  const newP = [...book.querySelectorAll('.page')];
  if (newP.length !== oldP.length) { ov.remove(); turning = false; return { set() {}, finish: async () => {}, cancel: async () => {} }; }
  ov.innerHTML = '';
  // which page lifts: forward = the left page turns over to the right; back = the right page turns over to the left
  let staticR, leafR, front, back, origin, sign, under;
  if (two) {
    const iR = 0, iL = 1;                                     // first in the DOM = right-hand page
    if (d > 0) { staticR = [oldC[iR], R[iR]]; leafR = R[iL]; front = oldC[iL]; back = newP[iR]; origin = 'right'; sign = 1; under = R[iL]; }
    else { staticR = [oldC[iL], R[iL]]; leafR = R[iR]; front = oldC[iR]; back = newP[iL]; origin = 'left'; sign = -1; under = R[iR]; }
  } else {
    leafR = R[0]; origin = 'right'; sign = 1; under = R[0];
    if (d > 0) { front = oldC[0]; back = null; }
    else { staticR = [oldC[0], R[0]]; front = newP[0]; back = null; }   // the previous page comes back over from the right
  }
  if (staticR) ov.appendChild(cloneAt(staticR[0], staticR[1]));
  const cast = placeAt(document.createElement('div'), under); cast.className = 'cast';
  cast.style.background = `linear-gradient(${origin === 'right' ? 270 : 90}deg, rgba(0,0,0,.45), rgba(0,0,0,.12) 40%, transparent 85%)`;
  ov.appendChild(cast);
  const leaf = placeAt(document.createElement('div'), leafR); leaf.className = 'leaf'; leaf.style.zIndex = 5;
  leaf.style.transformOrigin = origin === 'right' ? '100% 50%' : '0 50%';
  const mkFace = (pg, isBack) => {
    const f = document.createElement('div'); f.className = 'face' + (isBack ? ' back' : '') + (pg ? '' : ' blank');
    if (pg) { const c = pg.cloneNode(true); c.style.position = 'absolute'; f.appendChild(c); }
    const sh = document.createElement('div'); sh.className = 'fsh'; f.appendChild(sh);
    // the spine side of each face darkens as the page bends away from the light
    const spineLeft = (origin === 'left') !== !!isBack;
    sh.style.background = `linear-gradient(${spineLeft ? 90 : 270}deg, rgba(0,0,0,.5), rgba(0,0,0,.18) 30%, rgba(255,255,255,.06) 75%, rgba(0,0,0,.08))`;
    leaf.appendChild(f); return sh;
  };
  const shF = mkFace(front, false), shB = mkFace(back, true);
  ov.appendChild(leaf);
  ov.style.perspective = Math.max(2600, leafR.w * 4.5) + 'px';
  ov.style.perspectiveOrigin = `${origin === 'right' ? leafR.x + leafR.w : leafR.x}px 50%`;
  const backwardSingle = !two && d < 0;
  let cur = 0;
  const set = (p) => {
    cur = p = Math.min(1, Math.max(0, p));
    const t = backwardSingle ? 1 - p : p, a = t * 180, s = Math.sin(t * Math.PI);
    leaf.style.transform = `rotateY(${sign * a}deg) scaleY(${1 + s * 0.012})`;
    shF.style.opacity = (Math.min(1, t * 1.9) * 0.55).toFixed(3);
    shB.style.opacity = (Math.min(1, (1 - t) * 1.9) * 0.55).toFixed(3);
    cast.style.opacity = backwardSingle ? '0' : (s * 0.6 * (t < 0.5 ? 1 : 1 - (t - 0.5) * 1.2)).toFixed(3);
  };
  set(0);
  let lastMove = performance.now(), settling = false;
  const guard = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(guard); if (!settling && performance.now() - lastMove > 2500) { clearInterval(guard); api.cancel(); } }, 500);
  const set0 = set;
  const animate = (to, ms, ease) => new Promise((res) => {
    const from = cur, t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / ms); set(from + (to - from) * ease(k)); if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), eo = (k) => 1 - Math.pow(1 - k, 3);
  const TURN = 720;                                           // a whole page turn, in ms
  const api = {
    set(p) { lastMove = performance.now(); set0(p); },
    get p() { return cur; },
    async finish(fromDrag) { if (settling) return; settling = true; clearInterval(guard); await animate(1, fromDrag ? Math.max(200, TURN * 0.8 * (1 - cur)) : TURN, fromDrag ? eo : eio); ov.remove(); turning = false; },
    async cancel() {
      if (settling) return; settling = true; clearInterval(guard);
      await animate(0, Math.max(160, TURN * 0.7 * cur), eo);
      page = saved.page; try { await render(); } catch (e) {}
      ptr = saved.ptr; lastHeardW = saved.lastHeardW; paint();
      ov.remove(); turning = false;
    },
  };
  return api;
}
const flipSpan = () => Math.max(160, (book.querySelector('.page') || mainEl).getBoundingClientRect().width * 1.5);
function springBack() { const st = book.style; st.transition = 'transform 240ms cubic-bezier(.2,.9,.3,1.2), opacity 200ms'; st.transform = ''; st.opacity = ''; setTimeout(() => { st.transition = ''; }, 250); }
// the words shown only while the eye is held: the mode itself is not changed (nor saved)
let holdPrev = null, playShow = false;
function holdShow(on) {
  if (on) { if (holdPrev) return; holdPrev = opt.mode; opt.mode = 'follow'; document.body.classList.remove('hidemode'); book.classList.add('follow'); paint(); return; }
  if (!holdPrev) return; opt.mode = holdPrev; holdPrev = null; document.body.classList.toggle('hidemode', opt.mode === 'hide'); book.classList.toggle('follow', opt.mode === 'follow'); paint();
}
function setMode(m) { opt.mode = m; store.set('opt', opt); document.body.classList.toggle('hidemode', m === 'hide'); $('#mHide').setAttribute('aria-pressed', m === 'hide'); $('#mFollow').setAttribute('aria-pressed', m === 'follow'); $('#bHint .lbl').textContent = m === 'hide' ? 'Show' : 'Hide'; book.classList.toggle('follow', m === 'follow'); paint(); }
function openSheet(id) { document.querySelectorAll('.sheet').forEach((s) => s.classList.remove('open')); $(id).classList.add('open'); }
// every panel's Close button works from the moment the page loads (even while the app is still waiting at the opening menu or the first "who are you?")
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.sheet [data-close]'); if (b) b.closest('.sheet').classList.remove('open'); });

// ---------- stats ----------
// letters in each āyah (for the good-deeds estimate: ten for every letter recited)
let LET = null;
function lettersOf(g) {
  if (!LET) { LET = new Uint16Array(6236); for (const w of W) if (w.n && w.s) LET[VOFF[w.s] + w.a - 1] += w.n.replace(/\s/g, '').length; }
  return LET[g] || 0;
}
const hmsL = (s) => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${h.toLocaleString('en-GB')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const bigNum = (n) => (n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : Math.round(n).toLocaleString('en-GB'));
let statRange = 'day';
function statDays(r) {
  const now = new Date(), key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (r === 'day') return [today()];
  if (r === 'week') return Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - i); return key(d); });
  if (r === 'month') return Object.keys(log).filter((k) => k.slice(0, 7) === key(now).slice(0, 7));
  if (r === 'year') return Object.keys(log).filter((k) => k.slice(0, 4) === key(now).slice(0, 4));
  return Object.keys(log);
}
function statsHTML() {
  const ks = statDays(statRange);
  let eng = 0, rec = 0, verses = 0, deeds = 0; const uniq = new Set();
  for (const k of ks) { const d = log[k]; if (!d) continue; rec += d.t || 0; eng += Math.max(d.e || 0, d.t || 0); verses += d.v.length; for (const g of d.v) { uniq.add(g); deeds += lettersOf(g) * 10; } }
  if (statRange === 'lifetime' && IMPORTS.length) { const m = impSum(); eng += m.eng; rec += m.rec; verses += m.verses; deeds += m.deeds; }
  let comp = uniq.size / 6236 * 100; if (statRange === 'lifetime') comp = Math.max(comp, impSum().comp);
  const diff = statRange === 'lifetime' ? Math.max(uniq.size, Math.round(comp / 100 * 6236)) : uniq.size;
  const compS = comp >= 99.95 ? '100%' : comp >= 10 ? comp.toFixed(0) + '%' : comp.toFixed(1) + '%';
  const I = {
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M12 6v6h5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/><path d="M4 20l16-2M4 18l16 2" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2" fill="currentColor"/><path d="M8 7h8M8 11h8M8 15h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M12 5.5l1.9 4 4.3.5-3.2 3 .9 4.3L12 15.1l-3.9 2.2.9-4.3-3.2-3 4.3-.5z" fill="#fff"/></svg>',
  };
  const tabs = ['day', 'week', 'month', 'year', 'lifetime'].map((r) => `<button data-r="${r}" class="${r === statRange ? 'on' : ''}">${r}</button>`).join('');
  const tile = (v, lab, ic, extra = '') => `<div class="stT"><b>${v}</b><span>${lab}</span>${ic}${extra}</div>`;
  let h = `<div class="stCard"><div class="stTabs">${tabs}</div><div class="stGrid">
    ${tile(hmsL(eng), 'Engagement', I.clock)}${tile(compS, 'Completion', I.book)}
    ${tile(verses.toLocaleString('en-GB'), 'Verses recited', I.mic)}${tile(hmsL(rec), 'Recitation time', I.doc)}
    ${tile(bigNum(deeds), 'Deeds estimated', I.star, '<button class="inf" data-inf aria-label="How deeds are estimated">i</button>')}${tile(diff.toLocaleString('en-GB'), 'Different āyāt', I.book)}
  </div></div>`;
  // 14 day bars and juz coverage stay as pictures; the worded daily list has gone
  const L = [], lab = [];
  const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const vals = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return [(log[keyOf(d)] || {}).t || 0, d]; });
  const max = Math.max(60, ...vals.map((x) => x[0]));
  for (const [v, d] of vals) { L.push(`<div title="${fmtMin(v)}" style="height:${Math.max(2, v / max * 100)}%"></div>`); lab.push(`<span>${d.getDate()}</span>`); }
  h += `<h3>Recitation time each day (last 14 days)</h3><div class="bars">${L.join('')}</div><div class="blab">${lab.join('')}</div>`;
  const ever = new Set(); for (const k in log) for (const v of log[k].v) ever.add(v);
  const jc = new Array(30).fill(0), jt = new Array(30).fill(0);
  for (let g = 0; g < 6236; g++) jt[juzOfG(g) - 1]++;
  for (const g of ever) jc[juzOfG(g) - 1]++;
  h += `<h3>Juz covered (all time)</h3><div class="jc">${jc.map((c, i) => { const p = Math.round(c / jt[i] * 100); return `<div class="cov" style="display:block"><div><i style="width:${p}%"></i><span><b>${i + 1}</b> ${p}%</span></div></div>`; }).join('')}</div>`;
  return h;
}

// ---------- import a reading log from a screenshot of another app's statistics ----------
let IMPORTS = store.get('imports', []);
const impSum = () => { const s = { eng: 0, rec: 0, verses: 0, deeds: 0, comp: 0 }; for (const x of IMPORTS) { s.eng += x.eng || 0; s.rec += x.rec || 0; s.verses += x.verses || 0; s.deeds += x.deeds || 0; s.comp = Math.max(s.comp, x.comp || 0); } return s; };
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
const timeToSecs = (t) => { const m = String(t).replace(/[,\s]/g, '').match(/^(\d+):(\d{1,2}):(\d{1,2})$/); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null; };
const numOf = (t) => { const m = String(t).replace(/,/g, '').match(/^(\d+(?:\.\d+)?)([KMB])?$/i); if (!m) return null; return Math.round(+m[1] * ({ k: 1e3, m: 1e6, b: 1e9 }[(m[2] || '').toLowerCase()] || 1)); };
// fix the usual OCR slips inside numbers: ] | l I ! read for 1, O for 0, S for 5
const fixDigits = (t) => t.replace(/[\]\[|lI!]/g, '1').replace(/[Oo]/g, '0').replace(/(\d)S/g, '$15').replace(/[^\d.,:%KMBkmb]/g, '');
function parseStats(words, W0) {
  const lab = (re, prev) => { const i = words.findIndex((w, i) => re.test(w.t) && (!prev || (words[i - 1] && prev.test(words[i - 1].t)))); return i < 0 ? null : prev ? words[i - 1] : words[i]; };   // a two-word label is measured from its first word
  const valueAbove = (L) => {
    if (!L) return null;
    const h = L.y1 - L.y0, col = Math.max(40, W0 * 0.08);
    const c = words.filter((w) => w.y1 <= L.y0 + 2 && w.y1 > L.y0 - h * 5 && Math.abs(w.x0 - L.x0) < col && /[\d\]|lIO]/.test(w.t));
    c.sort((a, b) => b.y1 - a.y1);
    return c.length ? fixDigits(c[0].t) : null;
  };
  const out = {};
  const e = valueAbove(lab(/^engagement/i)), co = valueAbove(lab(/^completion/i)), v = valueAbove(lab(/^recited/i, /^verses/i)),
    r = valueAbove(lab(/^recitation/i)), d = valueAbove(lab(/^deeds/i));
  if (e) out.eng = timeToSecs(e); if (r) out.rec = timeToSecs(r);
  if (co) { const m = co.match(/(\d+(?:\.\d+)?)/); if (m) out.comp = Math.min(100, +m[1]); }
  if (v) out.verses = numOf(v.replace(/[^\d,]/g, '')); if (d) out.deeds = numOf(d);
  // fall back on the order of things in the text if a label was not found
  const all = words.map((w) => fixDigits(w.t)).filter(Boolean);
  const times = all.filter((t) => timeToSecs(t) != null);
  if (out.eng == null && times[0]) out.eng = timeToSecs(times[0]);
  if (out.rec == null && times[1]) out.rec = timeToSecs(times[1]);
  if (out.comp == null) { const p = all.find((t) => /^\d+(\.\d+)?%$/.test(t)); if (p) out.comp = parseFloat(p); }
  if (out.deeds == null) { const p = all.find((t) => /^\d+(\.\d+)?[KMB]$/i.test(t)); if (p) out.deeds = numOf(p); }
  return out;
}
async function ocrStats(file) {
  const img = await createImageBitmap(file);
  const k = img.width < 900 ? 2 : img.width > 2200 ? 0.6 : 1;          // a good size for reading
  const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
  const cx = cv.getContext('2d'); cx.filter = 'grayscale(1)'; cx.drawImage(img, 0, 0, cv.width, cv.height);
  if (!window.Tesseract) await loadScript('lib/tess/tesseract.min.js');
  // everything is loaded here on the page and handed to the reader, so it works the same in every app shell
  const get = async (p, kind) => { const r = await fetch('lib/tess/' + p); if (!r.ok) throw Error(p + ' ' + r.status); return kind === 'bin' ? new Uint8Array(await r.arrayBuffer()) : URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' })); };
  const simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
  if (!ocrStats.cache) ocrStats.cache = { worker: await get('worker.min.js'), core: await get(simd ? 'tesseract-core-simd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js'), eng: await get('eng-traineddata.bin', 'bin') };
  const C = ocrStats.cache;
  const w = await Tesseract.createWorker([{ code: 'eng', data: C.eng.slice() }], 1, { workerPath: C.worker, corePath: C.core + '#core.js', workerBlobURL: false, cacheMethod: 'none', gzip: true });
  try {
    const r = await w.recognize(cv, {}, { blocks: true });
    const words = [];
    for (const b of r.data.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) for (const x of l.words) words.push({ t: x.text, x0: x.bbox.x0, y0: x.bbox.y0, x1: x.bbox.x1, y1: x.bbox.y1 });
    return parseStats(words, cv.width);
  } finally { w.terminate(); }
}
function importHTML() {
  const list = IMPORTS.map((x, i) => `<li><span>${new Date(x.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${hmsL(x.rec)} recited · ${(x.verses || 0).toLocaleString('en-GB')} verses</span><button class="btn alt" data-delimp="${i}">Remove</button></li>`).join('');
  return `<h3>Import from another app</h3><div class="impBox">
    <p class="note">Take a screenshot of another app's <b>Lifetime</b> statistics (engagement, completion, verses recited, recitation time, deeds) and choose it here. The app reads the numbers from the picture and adds them to your <b>Lifetime</b> totals.</p>
    <div class="row"><button class="btn" id="bImpPick">Import from a screenshot</button><input type="file" id="impFile" accept="image/*" hidden><span class="note" id="impMsg"></span></div>
    <div id="impForm"></div>${list ? `<ul class="impList">${list}</ul>` : ''}</div>`;
}
function wireImport(root) {
  const pick = root.querySelector('#bImpPick'), inp = root.querySelector('#impFile'), msg = root.querySelector('#impMsg');
  if (!pick) return;
  pick.onclick = () => { inp.value = ''; inp.click(); };
  root.querySelectorAll('[data-delimp]').forEach((b) => (b.onclick = () => { if (!confirm('Remove this imported log?')) return; IMPORTS.splice(+b.dataset.delimp, 1); store.set('imports', IMPORTS); showStats(); }));
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    msg.textContent = 'Reading the numbers from the picture…'; pick.disabled = true;
    let v = {};
    try { v = await ocrStats(f); msg.textContent = 'Check the numbers match your picture, correct any that are wrong, then save.'; }
    catch (e) { console.warn(e); msg.textContent = 'Could not read that picture (' + String(e && (e.message || e)).slice(0, 120) + ') — type the numbers in instead.'; }
    pick.disabled = false;
    const fe = root.querySelector('#impForm');
    fe.innerHTML = `<div class="impForm">
      <label for="iEng">Engagement</label><input id="iEng" placeholder="h:mm:ss" value="${v.eng != null ? hmsL(v.eng) : ''}">
      <label for="iComp">Completion %</label><input id="iComp" inputmode="decimal" value="${v.comp != null ? v.comp : ''}">
      <label for="iVer">Verses recited</label><input id="iVer" inputmode="numeric" value="${v.verses != null ? v.verses.toLocaleString('en-GB') : ''}">
      <label for="iRec">Recitation time</label><input id="iRec" placeholder="h:mm:ss" value="${v.rec != null ? hmsL(v.rec) : ''}">
      <label for="iDeeds">Deeds estimated</label><input id="iDeeds" placeholder="e.g. 873.95M" value="${v.deeds != null ? bigNum(v.deeds) : ''}">
    </div><div class="row"><button class="btn" id="bImpSave">Save to my log</button><button class="btn alt" id="bImpCancel">Cancel</button></div>`;
    fe.querySelector('#bImpCancel').onclick = () => { fe.innerHTML = ''; msg.textContent = ''; };
    fe.querySelector('#bImpSave').onclick = () => {
      const g = (id) => fe.querySelector(id).value.trim();
      const x = { date: Date.now(), src: 'screenshot', eng: timeToSecs(g('#iEng')) || 0, rec: timeToSecs(g('#iRec')) || 0, comp: Math.min(100, parseFloat(g('#iComp')) || 0), verses: numOf(g('#iVer').replace(/\s/g, '')) || 0, deeds: numOf(g('#iDeeds').replace(/\s/g, '')) || 0 };
      if (!x.eng && !x.rec && !x.verses && !x.deeds) { toast('Nothing to save yet'); return; }
      IMPORTS.push(x); store.set('imports', IMPORTS); statRange = 'lifetime'; showStats(); toast('Imported — added to your Lifetime totals');
    };
  };
}

// ================= Listening mode: continuous (gapless) surah recordings, keeps playing with the screen off =================
// Each surah is one unbroken studio recording (quranicaudio.com / Quran.com), with the time of every āyah inside it,
// so there are no pauses between āyāt and the mushaf can still follow along.
// key (also the folder name) | English | Arabic | source | where the files are | āyah timing id
// qdc = quranicaudio.com (Quran.com) · mq = mp3quran.net. Both give one continuous file per surah.
const RECITERS = [
  ['qdc7', 'Mishary Alafasy', 'مشاري راشد العفاسي', 'qdc', 7],
  ['mq133', 'Maher al-Muaiqly', 'ماهر المعيقلي', 'mq', 'maher-muaiqly/r3', 133],
  ['mq76', 'Ali Jaber', 'علي جابر', 'mq', 'ali-jaber/r1', 76],
  ['mq5', 'Ahmad al-Ajmi', 'أحمد بن علي العجمي', 'mq', 'ahmad-ajmi/r1', 5],
  ['mq108m', 'Muhammad al-Muhaisni', 'محمد المحيسني', 'mq', 'muhammad-muhaisni/r1', 0],
  ['qdc6', 'Mahmoud Khalil al-Husary', 'محمود خليل الحصري', 'qdc', 6],
  ['qdc12', 'al-Husary — teaching (Muallim)', 'الحصري المعلم', 'qdc', 12],
  ['qdc9', 'Muhammad Siddiq al-Minshawi', 'محمد صديق المنشاوي', 'qdc', 9],
  ['qdc2', 'Abdul Basit — Murattal', 'عبد الباسط عبد الصمد مرتل', 'qdc', 2],
  ['qdc1', 'Abdul Basit — Mujawwad', 'عبد الباسط عبد الصمد مجود', 'qdc', 1],
  ['qdc3', 'Abdur-Rahman as-Sudais', 'عبد الرحمن السديس', 'qdc', 3],
  ['qdc10', "Sa'ud ash-Shuraim", 'سعود الشريم', 'qdc', 10],
  ['qdc4', 'Abu Bakr ash-Shatri', 'أبو بكر الشاطري', 'qdc', 4],
  ['qdc5', 'Hani ar-Rifai', 'هاني الرفاعي', 'qdc', 5],
  ['qdc97', 'Yasser ad-Dossari', 'ياسر الدوسري', 'qdc', 97],
  ['qdc161', 'Khalifah at-Tunaiji', 'خليفة الطنيجي', 'qdc', 161],
  ['mq30', 'Saad al-Ghamdi', 'سعد الغامدي', 'mq', 'saad-ghamdi/r1', 30],
  ['mq86', 'Nasser al-Qatami', 'ناصر القطامي', 'mq', 'nasser-qatami/r1', 86],
  ['mq81', 'Fares Abbad', 'فارس عباد', 'mq', 'fares-abbad/r1', 81],
  ['mq109', 'Muhammad Ayyub', 'محمد أيوب', 'mq', 'muhammad-ayyub/r1', 109],
  ['mq74', 'Ali al-Hudhaifi', 'علي الحذيفي', 'mq', 'ali-hudhaifi/r1', 74],
  ['mq60', 'Abdullah Basfar', 'عبدالله بصفر', 'mq', 'abdullah-basfar/r1', 60],
  ['mq43', 'Salah al-Budair', 'صلاح البدير', 'mq', 'salah-budair/r1', 43],
  ['mq62', 'Abdullah al-Juhani', 'عبدالله عواد الجهني', 'mq', 'abdullah-juhani/r1', 62],
  ['mq49', 'Abdul Bari ath-Thubaiti', 'عبدالبارئ الثبيتي', 'mq', 'abdulbari-thubaiti/r1', 49],
  ['mq20', 'Khalid al-Jalil', 'خالد الجليل', 'mq', 'khalid-jalil/r1', 20],
  ['mq12', 'Idrees Abkar', 'إدريس أبكر', 'mq', 'idrees-abkar/r1', 12],
  ['mq21', 'Khalid al-Qahtani', 'خالد القحطاني', 'mq', 'khalid-qahtani/r1', 21],
  ['mq46', 'Salah Bukhatir', 'صلاح بو خاطر', 'mq', 'salah-bukhatir/r1', 46],
  ['mq10', 'Akram al-Alaqmi', 'أكرم العلاقمي', 'mq', 'akram-alaqmi/r1', 10],
  ['mq217', 'Bandar Baleela', 'بندر بليله', 'mq', 'bandar-baleela/r1', 217],
  ['mq67', 'Abdul Muhsin al-Qasim', 'عبدالمحسن القاسم', 'mq', 'abdulmohsen-qasim/r1', 67],
  ['mq61', 'Abdullah Khayyat', 'عبدالله خياط', 'mq', 'abdullah-khayyat/r1', 61],
  ['mq106', 'Muhammad at-Tablawi', 'محمد الطبلاوي', 'mq', 'muhammad-tablawi/r1', 106],
  ['mq288', 'Mustafa Ismail', 'مصطفى إسماعيل', 'mq', 'mustafa-ismail/r2', 288],
  ['mq9', 'Ahmad Nuaina', 'أحمد نعينع', 'mq', 'ahmad-naina/r1', 9],
  ['mq273', 'Haitham ad-Dukhain', 'هيثم الدخين', 'mq', 'haitham-dukhain/r1', 273],
  ['mq219', 'Wadee al-Yamani', 'وديع اليمني', 'mq', 'wadee-yamani/r1', 219],
  ['mq1', 'Ibrahim al-Akhdar', 'إبراهيم الأخضر', 'mq', 'ibrahim-akhdar/r1', 1],
];
const REC = Object.fromEntries(RECITERS.map((r) => [r[0], r]));
const timed = (rec) => { const r = REC[rec]; return !!r && (r[3] === 'qdc' || !!r[5]); };
const LS = Object.assign({ rec: 'qdc7', kind: 'surah', n: 1, follow: true, loop: false, on: false, speed: 1, timedOnly: true }, store.get('listen', {}));
if (typeof LS.rec === 'number') LS.rec = 'qdc' + LS.rec;          // older settings
if (!REC[LS.rec]) LS.rec = 'qdc7';
const saveLS = () => { store.set('listen', LS); try { window.QRApp && QRApp.playerLoop && QRApp.playerLoop(!!LS.loop && !TJ.on); } catch (e) {} };   // loop on/off reaches a recitation already playing
const NATIVE_PLAYER = !!(window.QRApp && QRApp.playerStart);
const folder = (rec) => rec;
const S3 = (s) => String(s).padStart(3, '0');
const ayahCount = (s) => (s < 114 ? VOFF[s + 1] : 6236) - VOFF[s];
function sOfG(g) { let s = 1; while (s < 114 && VOFF[s + 1] <= g) s++; return s; }
let FIRSTK = null;
const firstK = (g) => { if (!FIRSTK) { FIRSTK = new Int32Array(6236).fill(-1); W.forEach((w, k) => { if (w.s) { const x = VOFF[w.s] + w.a - 1; if (FIRSTK[x] < 0) FIRSTK[x] = k; } }); } return FIRSTK[g]; };

// a choice as pieces of surahs: [{ s, a0, a1 }] (āyah numbers, inclusive)
function rangeOf(kind, n) {
  const span = (g0, g1) => { const out = []; for (let s = sOfG(g0); s <= sOfG(g1); s++) out.push({ s, a0: s === sOfG(g0) ? g0 - VOFF[s] + 1 : 1, a1: s === sOfG(g1) ? g1 - VOFF[s] + 1 : ayahCount(s) }); return out; };
  if (kind === 'sel') return span(n[0], n[1]);
  if (AROUND.includes(kind)) { const r = aroundRange(kind, n); return span(r[0], r[1]); }
  if (kind === 'surah') return [{ s: n, a0: 1, a1: ayahCount(n) }];
  if (kind === 'juz') return span(juzStartG[n - 1], n < 30 ? juzStartG[n] - 1 : 6235);
  if (kind === 'manzil') { const [a, b] = PLANS[7][n - 1]; return span(VOFF[a], b < 114 ? VOFF[b + 1] - 1 : 6235); }
  if (kind === 'here') { const k = ptr < E.length ? E[ptr] : 0; return span(W[k].s ? VOFF[W[k].s] + W[k].a - 1 : 0, 6235); }
  return span(0, 6235);
}
// Play always starts on the page being shown: within the chosen surah / juz if the page is in it, otherwise to the end of the page's juz
function fromShownPage(kind, n) {
  const all = rangeOf(kind, n), pr = pageRange[shown[0]] || [0, 1];
  let k = pr[0]; while (k > 0 && k < pr[1] - 1 && W[k - 1].v === W[k].v) k++;      // skip an āyah carried over from the previous page
  if (k >= pr[1] - 1 && W[pr[0] - 1] && W[pr[0] - 1].v === W[pr[0]].v) k = pr[0];
  const g0 = VOFF[W[k].s] + W[k].a - 1;
  const gs = VOFF[all[0].s] + all[0].a0 - 1, L = all[all.length - 1], ge = VOFF[L.s] + L.a1 - 1;
  if (g0 >= gs && g0 <= ge) return rangeOf('sel', [g0, ge]);
  let j = 0; while (j < 29 && juzStartG[j + 1] <= g0) j++;
  return rangeOf('sel', [g0, j < 29 ? juzStartG[j + 1] - 1 : 6235]);
}
// "around this page" choices: the page it was chosen on is kept in LS.at, so the range stays put while the pages turn during playback
const RUB = [0,32,50,66,81,98,112,130,148,164,183,195,209,225,239,249,259,269,278,289,307,325,344,367,385,405,425,445,463,478,493,504,516,528,550,566,580,592,606,627,640,655,669,680,695,709,719,735,750,765,777,801,824,847,862,883,899,915,929,939,954,984,1000,1018,1041,1070,1095,1109,1124,1142,1160,1181,1200,1220,1235,1253,1268,1280,1294,1309,1327,1345,1356,1374,1389,1416,1434,1453,1478,1496,1513,1533,1556,1580,1602,1625,1648,1672,1696,1711,1725,1741,1759,1777,1802,1851,1901,1930,1951,1975,1990,2011,2029,2051,2078,2098,2127,2156,2171,2190,2214,2238,2271,2308,2348,2402,2430,2458,2483,2511,2533,2565,2595,2613,2632,2654,2673,2708,2747,2791,2811,2825,2843,2855,2875,2907,2932,2983,3042,3112,3159,3185,3214,3240,3263,3280,3302,3327,3340,3365,3385,3409,3439,3462,3490,3513,3533,3550,3563,3583,3592,3615,3629,3651,3674,3700,3732,3764,3809,3870,3932,3990,4021,4065,4089,4110,4133,4153,4173,4198,4226,4242,4264,4284,4298,4322,4348,4381,4430,4484,4510,4530,4554,4577,4600,4612,4625,4656,4705,4758,4809,4854,4901,4979,5053,5090,5104,5117,5136,5156,5177,5191,5217,5229,5241,5271,5323,5393,5447,5494,5551,5609,5672,5758,5829,5884,5948,6023,6090,6154];   // first āyah of each rubʿ al-ḥizb (8 per juz)
const AROUND = ['pg', 'srh', 'jq', 'jh', 'jz'];
function pageGs(pg) {                                // the āyāt that begin on a page (an āyah carried over from the page before is left out)
  const pr = pageRange[pg] || [0, 1]; let k = pr[0];
  while (k < pr[1] - 1 && W[pr[0] - 1] && W[k].v === W[pr[0] - 1].v) k++;
  if (k >= pr[1] - 1) k = pr[0];
  return [W[k].v, W[pr[1] - 1].v];
}
function aroundRange(kind, n) {
  const pg = LS.at != null && pageRange[LS.at] ? LS.at : shown[0], [g0, g1] = pageGs(pg), j = juzOfG(g0), jEnd = j < 30 ? juzStartG[j] - 1 : 6235;
  if (kind === 'pg') return [g0, g1];
  if (kind === 'srh') { const s = sOfG(g0); return [VOFF[s], VOFF[s] + ayahCount(s) - 1]; }
  if (kind === 'jz') return [juzStartG[j - 1], jEnd];
  const step = kind === 'jq' ? 2 : 4, i = (j - 1) * 8 + (n - 1) * step, last = (kind === 'jq' ? n === 4 : n === 2);
  return [RUB[i], last ? jEnd : RUB[i + step] - 1];
}
const ORD = ['', '1st', '2nd', '3rd', '4th'];
function aroundName(kind, n) {
  const pg = LS.at != null && pageRange[LS.at] ? LS.at : shown[0], [g0] = pageGs(pg), j = juzOfG(g0);
  const nm = kind === 'pg' ? `Page ${pg + 1}` : kind === 'srh' ? `Surah ${NAMES[sOfG(g0) - 1]}` : kind === 'jz' ? `Juz ${j}` : `Juz ${j}, ${ORD[n]} ${kind === 'jq' ? 'quarter' : 'half'}`;
  return kind === 'srh' ? nm : `${nm} (${selName(aroundRange(kind, n))})`;
}
const selName = (r) => { const s0 = sOfG(r[0]), s1 = sOfG(r[1]), a0 = r[0] - VOFF[s0] + 1, a1 = r[1] - VOFF[s1] + 1; return s0 === s1 ? `${NAMES[s0 - 1]} ${a0 === a1 ? a0 : a0 + '–' + a1}` : `${NAMES[s0 - 1]} ${a0} – ${NAMES[s1 - 1]} ${a1}`; };
const choiceName = (kind, n) => (AROUND.includes(kind) ? aroundName(kind, n) : kind === 'sel' ? selName(n) : kind === 'surah' ? `${NAMES[n - 1]}` : kind === 'juz' ? `Juz ${n}` : kind === 'manzil' ? `Manzil ${n}` : kind === 'here' ? 'From this page on' : 'Whole Qur\'an');

// ---- downloads (kept inside the app; play without the internet afterwards) ----
const haveCache = {};
async function haveSet(rec, fresh) {
  if (!fresh && haveCache[rec]) return haveCache[rec];
  let t = ''; try { const r = await fetch('audio-list/' + folder(rec)); if (r.ok) t = await r.text(); } catch (e) {}
  const set = new Set(t ? t.split(',') : []); set.rec = rec;
  return (haveCache[rec] = set);
}
const hasSurah = (have, s) => have.has(S3(s) + '.mp3') && (!timed(have.rec) || have.has(S3(s) + '.json'));
const TMF = new Set(store.get('tmFresh2', []));   // surahs whose timings have been fetched fresh with the corrected address
const TM = {};   // timings: TM[rec][s] = [[from, to], ...] per āyah, in ms
let tmInfo = '';   // why āyah times could not be read (shown in the Listen panel)
function parseTimings(j) {
  const t = [];
  if (Array.isArray(j)) { for (const v of j) if (+v.ayah > 0) t[v.ayah - 1] = [+v.start_time, +v.end_time]; }   // mp3quran.net
  const list = j && (j.audio_files ? (j.audio_files[0] || {}).verse_timings : j.verse_timings || (j.audio_file || {}).verse_timings);
  t.seg = [];   // word timings: [[word number, from, to], ...] for each āyah (Quran.com recordings)
  for (const v of list || []) { const a = +String(v.verse_key).split(':')[1]; if (a > 0) { t[a - 1] = [+v.timestamp_from, +v.timestamp_to]; if (Array.isArray(v.segments)) t.seg[a - 1] = v.segments.filter((x) => x.length >= 3).map((x) => [+x[0], +x[1], +x[2]]); } }
  return t;
}
async function readTimings(url) {
  const r = await fetch(url); if (!r.ok) throw Error('file ' + r.status);
  const txt = await r.text(); let j;
  try { j = JSON.parse(txt); } catch (e) { throw Error('not JSON: ' + txt.slice(0, 40)); }
  const t = parseTimings(j); if (!t.length) throw Error('no āyah times in file (' + Object.keys(j || {}).slice(0, 4).join(',') + ')');
  return t;
}
async function timings(rec, s) {
  TM[rec] = TM[rec] || {};
  if (TM[rec][s]) return TM[rec][s];
  const base = `audio/${folder(rec)}/${S3(s)}`, R = REC[rec];
  let t = [];
  // timings saved by older versions could be missing or belong to the wrong recording (their download address was cut short):
  // fetch each surah's timings fresh once, when there is internet; the old file stays if this fails
  const fk = rec + '/' + s;
  if (!TMF.has(fk)) {
    try {
      const api = R[3] === 'mq' ? `https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${R[5]}` : `https://api.qurancdn.com/api/qdc/audio/reciters/${R[4]}/audio_files?chapter=${s}&segments=true`;
      if (R[3] !== 'mq' || R[5]) { const r = await fetch(`${base}.json?force=1&dl=${encodeURIComponent(api)}`); if (r.ok) { TMF.add(fk); store.set('tmFresh2', [...TMF]); } }
    } catch (e) {}
  }
  try { t = await readTimings(`${base}.json`); tmInfo = ''; }
  catch (e) {
    tmInfo = String(e.message || e);
    // fetch the āyah times again from the website (saved under another name), if there is internet
    try {
      const api = R[3] === 'mq' ? `https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${R[5]}` : `https://api.qurancdn.com/api/qdc/audio/reciters/${R[4]}/audio_files?chapter=${s}&segments=true`;
      let r = await fetch(`${base}.json?force=1&dl=${encodeURIComponent(api)}`);      // download the timings again, replacing the file that had none
      if (r.ok) { try { t = await readTimings(`${base}.json`); tmInfo = ''; } catch (e3) { t = []; } }
      if (!t.length) { r = await fetch(`${base}.t2.json?force=1&dl=${encodeURIComponent(api)}`); if (r.ok) { t = await readTimings(`${base}.t2.json`); tmInfo = ''; } }
    } catch (e2) { tmInfo += ' · again: ' + String(e2.message || e2); }
  }
  if (t.length) TM[rec][s] = t;
  return t;
}
// when no āyah times are known, estimate them from the length of each āyah (letters), spread over the recording
function estTimings(it, dur) {
  if (!dur) return [];
  const n = ayahCount(it.s), L = []; let tot = 0;
  for (let a = 1; a <= n; a++) { const x = Math.max(4, lettersOf(VOFF[it.s] + a - 1)); L.push(x); tot += x; }
  const lead = Math.min(8000, dur * 0.03), span = dur - lead, t = []; let c = 0;
  for (let a = 0; a < n; a++) { const f0 = lead + span * c / tot; c += L[a]; t.push([f0, lead + span * c / tot]); }
  t.est = true; return t;
}
let dlJob = null;
// (website) downloads are kept by the service worker: make sure the up-to-date one is in charge before starting
async function swAudioReady() {
  if (IN_APP || !('serviceWorker' in navigator)) return true;
  try {
    if ((await fetch('audio-list/_check', { cache: 'no-store' })).ok) return true;
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) { await reg.update().catch(() => {}); await new Promise((res) => { navigator.serviceWorker.addEventListener('controllerchange', res, { once: true }); setTimeout(res, 8000); }); }
    return (await fetch('audio-list/_check', { cache: 'no-store' })).ok;
  } catch (e) { return false; }
}
async function download(rec, surahs, label) {
  if (dlJob) { toast('A download is already running'); return; }
  if (!(await swAudioReady())) { toast('Please close the app completely and open it again, then try the download once more', 6000); return; }
  const have = await haveSet(rec, true), need = [...new Set(surahs)].filter((s) => !hasSurah(have, s));
  if (!need.length) { toast('Already downloaded'); lsRender(); return; }
  dlJob = { label, done: 0, total: need.length, fail: 0, stop: false };
  lsRender();
  let i = 0;
  const one = async (s) => {
    const base = `audio/${folder(rec)}/${S3(s)}`, R = REC[rec];
    if (R[3] === 'mq') {
      if (R[5]) { const r1 = await fetch(`${base}.json?dl=${encodeURIComponent(`https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${R[5]}`)}`); if (!r1.ok) throw Error('timing'); }
      const r2 = await fetch(`${base}.mp3?dl=${encodeURIComponent(`https://cdn.mp3quran.net/audio/${R[4]}/${S3(s)}.mp3`)}`); if (!r2.ok) throw Error('audio');
      return;
    }
    const api = `https://api.qurancdn.com/api/qdc/audio/reciters/${R[4]}/audio_files?chapter=${s}&segments=true`;
    let r = await fetch(`${base}.json?dl=${encodeURIComponent(api)}`); if (!r.ok) throw Error('list');
    const j = await (await fetch(`${base}.json`)).json(), f = j.audio_files ? j.audio_files[0] : j;
    if (!f || !f.audio_url) throw Error('url');
    r = await fetch(`${base}.mp3?dl=${encodeURIComponent(f.audio_url)}`); if (!r.ok) throw Error('audio');
  };
  const work = async () => {
    while (i < need.length && !dlJob.stop) {
      const s = need[i++]; let ok = false;
      for (let t = 0; t < 3 && !ok; t++) { try { await one(s); ok = true; } catch (e) {} }
      if (ok) { have.add(S3(s) + '.mp3'); if (timed(rec)) have.add(S3(s) + '.json'); } else dlJob.fail++;
      dlJob.done++; lsProgress();
    }
  };
  await Promise.all([work(), work(), work()]);
  const j = dlJob; dlJob = null;
  toast(j.stop ? 'Download stopped' : j.fail ? `Downloaded, but ${j.fail} surahs failed — check the internet and try again` : `${j.label} downloaded`, 4000);
  lsRender();
}

// ---- the PC player: one audio element per surah file (each file is already continuous) ----
// the exact byte where a time falls in an MP3, by counting its frames (a player's own jump guesses from the average
// bitrate and lands seconds away in recordings whose bitrate varies, so the highlighted words would run behind)
const MP3BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], MP3BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
function mp3Find(u8, ms) {
  let p = 0; if (u8[0] === 73 && u8[1] === 68 && u8[2] === 51) p = 10 + ((u8[6] & 127) << 21 | (u8[7] & 127) << 14 | (u8[8] & 127) << 7 | (u8[9] & 127)) + (u8[5] & 16 ? 10 : 0);
  let t = 0, n = 0; const L = u8.length;
  while (p + 4 <= L) {
    const b1 = u8[p + 1], b2 = u8[p + 2], ver = (b1 >> 3) & 3, layer = (b1 >> 1) & 3, bri = b2 >> 4, sri = (b2 >> 2) & 3;
    if (u8[p] === 255 && (b1 & 224) === 224 && ver !== 1 && layer === 1 && bri > 0 && bri < 15 && sri < 3) {
      const m1 = ver === 3, sr = [44100, 48000, 32000][sri] >> (m1 ? 0 : ver === 2 ? 1 : 2), len = Math.floor((m1 ? 144 : 72) * (m1 ? MP3BR1 : MP3BR2)[bri] * 1000 / sr) + ((b2 >> 1) & 1), d = (m1 ? 1152 : 576) * 1000 / sr;
      if (len >= 24) { if (t + d > ms) return [p, Math.round(t)]; t += d; p += len; n++; continue; }
    }
    if (!n && p > 1 << 20) return null;
    p++;
  }
  return null;
}
let mp3Buf = { url: '', u8: null };
async function mp3From(url, ms) {
  try {
    if (mp3Buf.url !== url) { mp3Buf = { url: '', u8: null }; const r = await fetch(url); if (!r.ok || +(r.headers.get('content-length') || 0) > 160e6) return null; mp3Buf = { url, u8: new Uint8Array(await r.arrayBuffer()) }; }
    const at = mp3Find(mp3Buf.u8, ms); if (!at) return null;
    return { src: URL.createObjectURL(new Blob([mp3Buf.u8.subarray(at[0])], { type: 'audio/mpeg' })), base: at[1] };
  } catch (e) { return null; }
}
const webPlayer = {
  a: null, items: [], idx: 0, on: false, base: 0, gen: 0,
  start(items, at = 0, fromMs) {
    this.stop(); this.items = items; this.on = true; this.go(at, fromMs);
  },
  async go(i, fromMs) {
    if (i >= this.items.length) { if (LS.loop && !TJ.on && this.items.length) i = 0; else { this.stop(); return; } }
    this.idx = i; const it = this.items[i], gen = ++this.gen, want = fromMs != null ? fromMs : it.from || 0;
    if (this.a) { this.a.pause(); if (this.a.src.startsWith('blob:')) URL.revokeObjectURL(this.a.src); this.a.src = ''; }
    // starting part-way in: open the recording at the exact frame where that āyah begins
    const cut = want > 0 ? await mp3From(`audio/${it.file}`, want) : null;
    if (gen !== this.gen || !this.on) { if (cut) URL.revokeObjectURL(cut.src); return; }
    this.base = cut ? cut.base : 0;
    const a = (this.a = new Audio(cut ? cut.src : `audio/${it.file}`));
    a.preload = 'auto'; a.playbackRate = LS.speed || 1; a.preservesPitch = true;
    a.addEventListener('loadedmetadata', () => { if (!cut) a.currentTime = want / 1000; a.play().catch(() => {}); }, { once: true });
    a.addEventListener('timeupdate', () => { if (it.to > 0 && this.base + a.currentTime * 1000 >= it.to) this.go(this.idx + 1); });
    a.addEventListener('ended', () => this.go(this.idx + 1));
  },
  seek(i, ms) { this.go(i, ms); },
  toggle() { if (!this.a) return; if (this.a.paused) this.a.play().catch(() => {}); else this.a.pause(); },
  state() { return { idx: this.idx, playing: !!this.a && !this.a.paused, active: this.on, pos: this.a ? this.base + this.a.currentTime * 1000 : 0, dur: this.a && isFinite(this.a.duration) ? this.base + this.a.duration * 1000 : 0 }; },
  speed(v) { if (this.a) this.a.playbackRate = v; },
  stop() { this.on = false; this.gen++; if (this.a) { this.a.pause(); if (this.a.src.startsWith('blob:')) URL.revokeObjectURL(this.a.src); this.a.src = ''; } this.a = null; this.base = 0; mp3Buf = { url: '', u8: null }; },
};

// ---- one interface for both players ----
let PL = null;   // { items: [{ s, file, from, to, a0, a1 }], title }
const player = {
  async play(kind = LS.kind, n = LS.n) {
    const parts = kind === 'sel' || AROUND.includes(kind) ? rangeOf(kind, n) : fromShownPage(kind, n), have = await haveSet(LS.rec, true);
    const got = parts.filter((p) => hasSurah(have, p.s));
    if (!got.length) { lsOpen(); toast('Download this first — tap Download', 3500); return; }
    if (got.length < parts.length) toast(`${parts.length - got.length} surahs are not downloaded yet and will be skipped`, 3500);
    const items = [];
    for (const p of got) {
      const t = timed(LS.rec) ? await timings(LS.rec, p.s) : [];
      items.push({ t, s: p.s, a0: p.a0, a1: p.a1, file: `${folder(LS.rec)}/${S3(p.s)}.mp3`, from: p.a0 > 1 && t[p.a0 - 1] ? t[p.a0 - 1][0] : 0, to: p.a1 < ayahCount(p.s) && t[p.a1 - 1] ? t[p.a1 - 1][1] : -1 });
    }
    const rc = REC[LS.rec] || RECITERS[0];
    PL = { items, rec: LS.rec, title: choiceName(kind, n), artist: rc[1] };
    if (listening) stopListening();
    if (NATIVE_PLAYER) {
      QRApp.playerStart(JSON.stringify({ files: items.map((x) => x.file), from: items.map((x) => x.from), to: items.map((x) => x.to), start: 0,
        title: PL.title, artist: rc[1], labels: items.map((x) => `${NAMES[x.s - 1]} · ${AR[x.s - 1]}`), loop: LS.loop && !TJ.on, speed: LS.speed || 1 }));
      try { QRApp.setLockShow(true); } catch (e) {}
    } else webPlayer.start(items, 0);
    micIcon(); pollPlayer();
    // make sure the recording really starts at the first āyah asked for (some phones ignore the first jump)
    const f0 = items[0].from, pl0 = PL;
    if (f0 > 0) [700, 1600, 3000].forEach((ms) => setTimeout(() => { try { const st = player.state(); if (PL === pl0 && st.active && st.idx === 0 && st.pos < f0 - 1500) player.seek(0, f0); } catch (e) {} }, ms));
    if (timed(LS.rec) && items[0].a0 > 1 && !items[0].t.length) toast('Couldn\'t read the āyah timings for this surah (' + (tmInfo || 'unknown') + '), so it starts from the beginning. Connect to the internet and press Play again to fetch them.', 7000);
  },
  state() {
    if (NATIVE_PLAYER) { const [i, p, a, pos, dur] = String(QRApp.playerState()).split(',').map(Number); return { idx: i, playing: !!p, active: !!a, pos, dur: dur || 0 }; }
    return webPlayer.state();
  },
  toggle() { if (NATIVE_PLAYER) QRApp.playerCmd('toggle'); else webPlayer.toggle(); setTimeout(() => { micIcon(); nightUpdate(); }, 200); },
  stop() {
    if (NATIVE_PLAYER) { QRApp.playerCmd('stop'); try { QRApp.setLockShow(false); } catch (e) {} } else webPlayer.stop();
    PL = null; setTimeout(() => { micIcon(); markPlaying(-1); lsRender(); nightShow(false); }, 250);
  },
  speed(v) { LS.speed = v; saveLS(); if (NATIVE_PLAYER) { try { QRApp.playerSpeed(v); } catch (e) {} } else webPlayer.speed(v); },
  seek(i, ms) { if (NATIVE_PLAYER) QRApp.playerSeek(i, Math.max(0, Math.round(ms))); else webPlayer.seek(i, ms); },
};
// which āyah is being recited now
function nowG(st) {
  if (!PL || !st.active || st.idx < 0 || !PL.items[st.idx]) return -1;
  const it = PL.items[st.idx];
  if ((!it.t || !it.t.length) && timed(PL.rec) && !it.gaveUp) { if (!it.loading) { it.loading = true; timings(PL.rec, it.s).then((t) => { it.t = t; if (!t.length) it.gaveUp = true; it.loading = false; }); } }
  let t = it.t || [];
  if (!t.length && st.dur) { if (!it.est || it.estDur !== st.dur) { it.est = estTimings(it, st.dur); it.estDur = st.dur; } t = it.est; }
  let a = it.a0; for (let i = it.a0 - 1; i < t.length; i++) if (t[i] && t[i][0] <= st.pos + 60) a = i + 1;
  return VOFF[it.s] + a - 1;
}
// next / previous āyah (jumps inside the surah recording)
function stepAyah(d) {
  const st = player.state(), g = nowG(st); if (g < 0) return;
  const it = PL.items[st.idx], t = it.t && it.t.length ? it.t : it.est || [], a = g - VOFF[it.s] + 1;
  const na = a + d;
  if (na >= it.a0 && na <= it.a1 && t[na - 1]) player.seek(st.idx, t[na - 1][0]);
  else if (d > 0 && st.idx + 1 < PL.items.length) player.seek(st.idx + 1, PL.items[st.idx + 1].from);
  else if (d < 0 && st.idx > 0) { const p = PL.items[st.idx - 1], tp = p.t || [], la = tp[p.a1 - 1]; player.seek(st.idx - 1, la ? la[0] : p.from); }
  else if (d < 0) player.seek(st.idx, it.from);
  setTimeout(() => { lastPlayG = -2; pollPlayer(); }, 250);
}

// chosen āyāt: the app itself keeps the recitation inside them — it jumps to the first one if the recording
// starts elsewhere, and at the end of the last one it goes back to the start (Loop on) or stops (Loop off).
// (When a reciter's āyah times are missing, the recording would otherwise play the whole surah.)
function selKeep(st) {
  if (!PL || !PL.sel || !SELR || TJ.on || !st.dur) return false;
  if (PL.skT && Date.now() - PL.skT < 900) return true;             // a jump is still settling
  const it = PL.items[st.idx]; if (!it) return false;
  const t = it.t && it.t.length ? it.t : (it.est && it.estDur === st.dur ? it.est : (it.est = estTimings(it, st.dur), it.estDur = st.dur, it.est));
  const a0 = SELR[0] - VOFF[it.s] + 1, a1 = SELR[1] - VOFF[it.s] + 1, first = st.idx === 0, last = st.idx === PL.items.length - 1;
  const s0 = first && a0 >= 1 && t[a0 - 1] ? t[a0 - 1][0] : null, e1 = last && a1 >= 1 && t[a1 - 1] ? t[a1 - 1][1] : null;
  if (s0 != null && a0 > 1 && st.pos < s0 - 1500) { PL.skT = Date.now(); player.seek(st.idx, s0); return true; }
  if (e1 != null && st.pos >= e1 - 40) {
    if (LS.loop) { const i0 = PL.items[0], t0 = i0.t && i0.t.length ? i0.t : i0.est || [], b0 = SELR[0] - VOFF[i0.s] + 1; PL.skT = Date.now(); player.seek(0, b0 > 1 && t0[b0 - 1] ? t0[b0 - 1][0] : i0.from || 0); lastPlayG = -2; }
    else player.stop();
    return true;
  }
  return false;
}
// follow the recitation on the mushaf
let lastPlayG = -2, pollT = 0, wasActive = false;
// Play button: pause if playing; resume only if the paused āyah is on the page being shown; otherwise start on the shown page
function playHere() {
  const st = player.state();
  if (st.active && st.playing) { player.toggle(); return; }
  if (st.active && PL) {                // paused: resume only if the paused āyah is on the page in front of you (and in the new selection, if any)
    const g = nowG(st), k = g >= 0 ? firstK(g) : -1;
    const here = k >= 0 && shown.includes(W[k].p), inSel = !SELR || (g >= SELR[0] && g <= SELR[1]);
    if (here && inSel) { player.toggle(); return; }
  }
  if (SELR) player.play('sel', SELR).then(() => { if (PL) PL.sel = true; }); else player.play();
}
function pollPlayer() {
  clearTimeout(pollT);
  const st = player.state();
  if (!st.active) {
    if (playShow) { playShow = false; holdShow(false); }   // words hidden again once the recitation stops
    if (wasActive) { wasActive = false; PL = null; markPlaying(-1); nightShow(false); try { NATIVE_PLAYER && QRApp.setLockShow(false); } catch (e) {} lsRender(); }
    micIcon(); return;
  }
  wasActive = true;
  // while a reciter plays, the words are shown (even in Memorise mode) so the word being recited can be highlighted
  if (opt.mode === 'hide' && holdPrev === null && (LS.follow || TJ.on)) { playShow = true; holdShow(true); lastPlayK = -2; lastPlayG = -2; }
  if (selKeep(st)) { pollT = setTimeout(pollPlayer, 150); return; }
  const g = nowG(st);
  if (g !== lastPlayG && g >= 0) {
    lastPlayG = g;
    // the mushaf always turns to whatever is being recited (any reciter; the highlight follows the "follow" setting)
    if (!document.hidden && PL) {
      const k = firstK(g), p = k >= 0 ? W[k].p : 0, hl = (LS.follow || TJ.on) && timed(PL.rec);
      if (p && !shown.includes(p) && !turning) { page = p; store.set('page', page); render().then(() => { if (hl) { markPlaying(g); lastPlayK = -2; } }); }
      else if (hl) markPlaying(g);
    }
  }
  // follow word by word
  if ((LS.follow || TJ.on) && !document.hidden && PL && g >= 0 && timed(PL.rec)) {
    const k = nowK(st, g);
    if (k !== lastPlayK) { lastPlayK = k; markWord(k); }
    const n = $('#lsNow'); if (n) n.textContent = PL && !timed(PL.rec) ? NAMES[sOfG(g) - 1] : `${NAMES[sOfG(g) - 1]} — āyah ${g - VOFF[sOfG(g)] + 1}`;
  }
  micIcon(); nightUpdate(st, g);
  pollT = setTimeout(pollPlayer, document.hidden ? 2000 : st.playing ? 100 : 400);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  lastPlayG = -2; try { if (player.state().active) pollPlayer(); } catch (e) {}
  // woken up on the lock screen while recitation plays: show the big buttons
  try { if (NATIVE_PLAYER && QRApp.isLocked() && player.state().active) nightShow(true); } catch (e) {}
});
// the word being recited now: from the word timings, or estimated from the letters of each word inside the āyah
const wordsOf = (g) => { const out = []; for (let k = firstK(g); k >= 0 && k < W.length && W[k].v === g; k++) if (W[k].n) out.push(k); return out; };
function nowK(st, g) {
  if (g < 0 || !PL) return -1;
  const it = PL.items[st.idx]; if (!it) return -1;
  const s = sOfG(g), a = g - VOFF[s] + 1, ws = wordsOf(g); if (!ws.length) return -1;
  const t = it.t && it.t.length ? it.t : it.est || [], seg = t.seg && t.seg[a - 1];
  if (seg && seg.length) { let wi = seg[0][0]; for (const x of seg) if (x[1] <= st.pos + 40) wi = x[0]; return ws[Math.min(ws.length, Math.max(1, wi)) - 1]; }
  const span = t[a - 1]; if (!span) return ws[0];
  const L = ws.map((k) => Math.max(2, W[k].n.length)), tot = L.reduce((x, y) => x + y, 0);
  let c = 0; const f = (st.pos - span[0]) / Math.max(1, span[1] - span[0]) * tot;
  for (let i = 0; i < ws.length; i++) { c += L[i]; if (f < c) return ws[i]; }
  return ws[ws.length - 1];
}
let playK = -1, lastPlayK = -2;
function markWord(k) {
  if (IMGM()) { playK = k; paint(); return; }
  book.querySelectorAll('.w.plw').forEach((e) => e.classList.remove('plw'));
  if (k >= 0) { const e = book.querySelector(`.w[data-k="${k}"]`); if (e) e.classList.add('plw'); }
}
let playG = -1;
function markPlaying(g) {
  if (g < 0) { playK = -1; lastPlayK = -2; markWord(-1); }
  playG = g;
  if (IMGM()) { paint(); return; }                     // scanned pages: tint the āyah being recited
  book.querySelectorAll('.w.pl').forEach((e) => e.classList.remove('pl'));
  if (g < 0) return;
  for (let k = firstK(g); k >= 0 && k < W.length && W[k].s && VOFF[W[k].s] + W[k].a - 1 === g; k++) {
    const e = book.querySelector(`.w[data-k="${k}"]`); if (e) e.classList.add('pl');
  }
}

// ---- tap a word to hear it; tap an āyah number to hear the whole āyah (with a loop) ----
let tapSide = 0;
const VREC = [['Husary_128kbps', 'Mahmoud Khalil al-Husary'], ['Husary_Muallim_128kbps', 'al-Husary — teaching (Muallim)'], ['Alafasy_128kbps', 'Mishary Alafasy'], ['Minshawy_Murattal_128kbps', 'Muhammad Siddiq al-Minshawi'], ['Abdul_Basit_Murattal_192kbps', 'Abdul Basit — Murattal'], ['MaherAlMuaiqly128kbps', 'Maher al-Muaiqly'], ['Abdurrahmaan_As-Sudais_192kbps', 'Abdur-Rahman as-Sudais'], ['Abu_Bakr_Ash-Shaatree_128kbps', 'Abu Bakr ash-Shatri']];
const LOOPS = [1, 3, 5, 10, -1];
const TAP = { a: null, g: -1, k: -1, left: 0, id: 0 };
const vEnd = (k) => k + 1 >= W.length || W[k + 1].v !== W[k].v;
function tapTarget(e) {
  const im = e.target.closest('.img13');
  if (im) {
    const k = wordAt13(im, e); if (k < 0 || !W[k].s) return null;
    if (tapSide < 0 && vEnd(k)) return ['v', k];                                      // the marker after the āyah's last word
    if (tapSide > 0 && k > 0 && W[k - 1].v !== W[k].v && W[k - 1].p === W[k].p) return ['v', k - 1];
    return ['w', k];
  }
  const w = e.target.closest('.w'); if (!w) return null;
  const k = +w.dataset.k; if (!W[k] || !W[k].s) return null;
  return [e.target.closest('.mk') ? 'v' : 'w', k];
}
async function tapSrc(rel, url) {          // kept in the app after the first time, so it works offline later
  try { const r = await fetch(rel + '?dl=' + encodeURIComponent(url)); if (r.ok) return rel; } catch (e) {}
  return url;
}
function tapMark() {
  if (IMGM()) { playG = TAP.g; playK = TAP.g < 0 ? TAP.k : -1; paint(); return; }
  book.querySelectorAll('.w.tp').forEach((e) => e.classList.remove('tp'));
  if (TAP.k < 0) return;
  if (TAP.g < 0) { const e = book.querySelector(`.w[data-k="${TAP.k}"]`); if (e) e.classList.add('tp'); return; }
  for (let k = firstK(TAP.g); k >= 0 && k < W.length && W[k].v === TAP.g; k++) { const e = book.querySelector(`.w[data-k="${k}"]`); if (e) e.classList.add('tp'); }
}
function tapStop() { TAP.id++; if (TAP.a) { TAP.a.onended = TAP.a.onerror = null; TAP.a.pause(); } TAP.a = null; TAP.g = TAP.k = -1; tapMark(); tapBar(); }
async function tapPlay(kind, k) {
  if (TAP.a) { TAP.a.onended = TAP.a.onerror = null; TAP.a.pause(); TAP.a = null; }
  const id = ++TAP.id, w = W[k]; let rel, url;
  if (kind === 'w') { const f = `${S3(w.s)}_${S3(w.a)}_${S3(w.i)}.mp3`; rel = 'audio/wbw/' + f; url = 'https://audio.qurancdn.com/wbw/' + f; TAP.g = -1; }
  else { const vr = opt.vrec || VREC[0][0], f = S3(w.s) + S3(w.a) + '.mp3'; rel = `audio/ev_${vr}/${f}`; url = `https://everyayah.com/data/${vr}/${f}`; TAP.g = w.v; TAP.left = opt.vloop || 1; }
  TAP.k = k; TAP.kind = kind; tapMark(); tapBar();
  const src = await tapSrc(rel, url); if (id !== TAP.id) return;
  // each repeat starts a fresh player: the app's own files can't be rewound on Android, so "go back to 0" did nothing
  const start = () => {
    const a = TAP.a = new Audio(src);
    a.onended = () => {
      if (TAP.a !== a) return;
      if (TAP.kind === 'v' && (opt.vloop === -1 || --TAP.left > 0)) { if (id === TAP.id) { start(); tapBar(); } }
      else tapStop();
    };
    a.onerror = () => { if (TAP.a === a) { toast('Could not play that — it needs the internet the first time'); tapStop(); } };
    a.play().catch(() => {});
  };
  start();
}
function tapBar() {
  let b = $('#tapBar');
  if (!b) {
    b = document.createElement('div'); b.id = 'tapBar';
    b.innerHTML = '<span class="tbN"></span><button data-tb="pp" aria-label="Pause"></button><button data-tb="loop" aria-label="Loop"></button><button data-tb="x" aria-label="Stop">✕</button>';
    b.onclick = (e) => {
      const t = e.target.closest('[data-tb]'); if (!t) return; e.stopPropagation();
      if (t.dataset.tb === 'x') return tapStop();
      if (t.dataset.tb === 'pp' && TAP.a) { if (TAP.a.paused) TAP.a.play().catch(() => {}); else TAP.a.pause(); setTimeout(tapBar, 50); return; }
      if (t.dataset.tb === 'loop') { const i = LOOPS.indexOf(opt.vloop); opt.vloop = LOOPS[(i + 1) % LOOPS.length]; store.set('opt', opt); TAP.left = opt.vloop; tapBar(); const sel = $('#optVLoop'); if (sel) sel.value = opt.vloop; }
    };
    document.body.appendChild(b);
  }
  const on = TAP.k >= 0 && TAP.kind === 'v';
  b.classList.toggle('on', on);
  if (!on) return;
  const w = W[TAP.k], lp = opt.vloop;
  b.querySelector('.tbN').textContent = `${NAMES[w.s - 1]} ${w.s}:${w.a}`;
  b.querySelector('[data-tb=pp]').textContent = TAP.a && TAP.a.paused ? '▶' : '❚❚';
  const L = b.querySelector('[data-tb=loop]');
  L.textContent = '🔁 ' + (lp === -1 ? '∞' : lp === 1 ? 'Off' : (opt.vloop - TAP.left + 1) + '/' + lp);
  L.classList.toggle('act', lp !== 1);
}

// ---- memorised surahs / juz (school version): an āyah counts when recited from memory with most words heard ----
const MEM = new Set(store.get('mem', [])), CEL = Object.assign({ s: {}, j: {} }, store.get('cel', {}));
let memSaveT = 0, celT = 0;
const AD = (n) => String(n).replace(/\d/g, (x) => '٠١٢٣٤٥٦٧٨٩'[x]);
function memVerse(v) {
  if (EDITION !== 'school' || opt.mode !== 'hide' || !listening || MEM.has(v)) return;
  let n = 0, ok = 0;
  for (let k = firstK(v); k >= 0 && k < W.length && W[k].v === v; k++) if (W[k].n) { n++; if (wst[k] === 1) ok++; }
  if (!n || ok / n < 0.75) return;
  memAdd([v]);
}
function memAdd(gs) {
  const nNew = gs.filter((v) => !MEM.has(v)).length;
  for (const v of gs) MEM.add(v);
  if (EDITION === 'school') clsCount(nNew);
  clearTimeout(memSaveT); memSaveT = setTimeout(() => store.set('mem', [...MEM]), 500);
  const K = hzKnown(), all = (a, b) => { for (let g = a; g < b; g++) if (!MEM.has(g) && !K[g] && !HZD.has(g)) return false; return true; };
  let best = null;
  for (const v of gs) {
    const s = sOfG(v), j = juzOfG(v);
    if (!CEL.s[s] && all(VOFF[s], VOFF[s] + VC[s - 1])) { CEL.s[s] = today(); if (!best || best[0] !== 'juz') best = ['surah', s, s]; }
    if (!CEL.j[j] && all(juzStartG[j - 1], j < 30 ? juzStartG[j] : 6236)) { CEL.j[j] = today(); best = ['juz', j, s]; }
  }
  if (best) { store.set('cel', CEL); clearTimeout(celT); celT = setTimeout(() => celebrate(...best), 1400); }
  if (EDITION === 'school') { clearTimeout(hzT); hzT = setTimeout(() => { hzSync(); if ($('#sPlan').classList.contains('open')) showHz(); }, 600); }
}
function celebrate(level, n, s) {
  if (!window.Celebrate) return;
  try { if (listening) stopListening(); } catch (e) {}
  tapStop();
  const nm = (opt.student || '').trim();
  const go = () => {
    if (level === 'juz') Celebrate.show('juz', { name: nm, top: nm ? `Juz ${n} memorised – Masha'Allah, ${nm}!` : `Juz ${n} memorised`, topAr: `الجزء ${AD(n)}`, ar: `الجزء ${AD(n)}`, title: `Juz ${n} memorised!`, big: `الجزء ${AD(n)}`, line: `The whole of Juz ${n} recited from memory` + (s ? ` — finishing with Surah ${NAMES[s - 1]}` : '') });
    else if (level === 'surah') Celebrate.show('surah', { name: nm, top: nm ? `Surah ${NAMES[n - 1]} memorised – Masha'Allah, ${nm}!` : `Surah ${NAMES[n - 1]} memorised`, topAr: '', ar: AR[n - 1], title: `Surah ${NAMES[n - 1]} memorised!`, big: AR[n - 1], line: `All ${VC[n - 1]} āyāt recited from memory` });
    else Celebrate.show('plan', { name: nm, top: nm ? `Revision plan complete – Masha'Allah, ${nm}!` : 'Revision plan complete', topAr: 'ما شاء الله', title: 'Revision plan complete!', line: `${REV.days} day${REV.days > 1 ? 's' : ''} of revision: ` + REV.items.map((it) => it.t === 's' ? NAMES[it.n - 1] : 'Juz ' + it.n).join(', ') });
  };
  (document.fonts && document.fonts.load ? document.fonts.load('40px surahs') : Promise.resolve()).then(go, go);
}
window.__celebrate = celebrate;
if (EDITION === 'school') document.body.classList.add('school');
// the opening report card: the 30 juz, and Ustaadh's stamp pressed onto each one memorised
const JZN = [['الم', 'Alif Lām Mīm'], ['سيقول', 'Sayaqūl'], ['تلك الرسل', 'Tilka r-Rusul'], ['لن تنالوا', 'Lan Tanālū'], ['والمحصنات', 'Wal-Muḥṣanāt'], ['لا يحب الله', 'Lā Yuḥibbullāh'], ['وإذا سمعوا', 'Wa Idhā Samiʿū'], ['ولو أننا', 'Wa Law Annanā'], ['قال الملأ', 'Qāla l-Malaʾ'], ['واعلموا', 'Waʿlamū'],
  ['يعتذرون', 'Yaʿtadhirūn'], ['وما من دابة', 'Wa Mā Min Dābbah'], ['وما أبرئ', 'Wa Mā Ubarriʾu'], ['ربما', 'Rubamā'], ['سبحان الذي', 'Subḥāna lladhī'], ['قال ألم', 'Qāla Alam'], ['اقترب', 'Iqtaraba'], ['قد أفلح', 'Qad Aflaḥa'], ['وقال الذين', 'Wa Qāla lladhīna'], ['أمن خلق', 'Amman Khalaqa'],
  ['اتل ما أوحي', 'Utlu Mā Ūḥiya'], ['ومن يقنت', 'Wa Man Yaqnut'], ['وما لي', 'Wa Mā Liya'], ['فمن أظلم', 'Fa Man Aẓlamu'], ['إليه يرد', 'Ilayhi Yuraddu'], ['حم', 'Ḥā Mīm'], ['قال فما خطبكم', 'Qāla Fa Mā Khaṭbukum'], ['قد سمع الله', 'Qad Samiʿallāh'], ['تبارك الذي', 'Tabāraka lladhī'], ['عم', 'ʿAmma']];
function reportCard(force) {
  return new Promise((done) => {
    if (EDITION !== 'school' || (!force && (opt.card === false || opt.role !== 'student')) || !juzStartG || !juzStartG.length) return done(false);
    if (!PSG) psBuild(); const SD = new Set(PS && Array.isArray(PS.sd) ? PS.sd.map((x) => +x[0]) : []);   // memorised at school: from Fruitful Deeds
    const K = hzKnown(), have = (g) => K[g] || HZD.has(g) || MEM.has(g) || (PSG && PSG.m.has(g)) || SD.has(SOF(g)), pc = [];
    for (let j = 1; j <= 30; j++) { const a = juzStartG[j - 1], b = j < 30 ? juzStartG[j] : 6236; let n = 0; for (let g = a; g < b; g++) if (have(g)) n++; pc.push(n / (b - a)); }
    let got = []; for (let j = 1; j <= 30; j++) if (pc[j - 1] >= 1) got.push(j); if (HZ.dir !== 'fwd') got.reverse();
    const nm = (opt.student || '').trim(), d = new Date(), LK = schLook() || {}, tch = LK.teacher || CLS.teacher || '', stampSrc = (EDITION === 'school' ? window.SCHOOL.myStamp() : LK.stamp || genStamp(LK.name || CLS.cname || '', tch));   // the school's own stamp
    const ov = document.createElement('div'); ov.id = 'rcOv';
    ov.innerHTML = `<div class="rc"><div class="rcHd">${LK.logo ? `<img src="${clsEsc(LK.logo)}" alt="">` : ''}<div class="rcT"><h1>Hifdth Report Card<span lang="ar">بطاقة الحفظ</span></h1><div>${LK.name ? clsEsc(LK.name) + ' · ' : ''}${d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</div></div><div class="rcName">${nm ? nm.replace(/[<&>]/g, '') : 'Student'}<small>Student</small></div></div>
      <div class="rcG">${JZN.map(([ar, en], i) => `<div class="bx" data-j="${i + 1}" style="animation-delay:${0.5 + i * 0.03}s"><b>Juz ${i + 1}</b><span class="ar" lang="ar">${ar}</span><i>${en}</i><span class="pb"><s style="width:${Math.round(pc[i] * 100)}%"></s></span></div>`).join('')}</div>
      <div class="rcFt"><span>${clsEsc(tch)}</span><span><b class="rcN">0</b> of 30 juz memorised</span></div>
      <div class="stamp"><img src="${stampSrc}" alt=""></div></div><div class="skip">Tap to skip</div>`;
    document.body.appendChild(ov);
    const rc = ov.querySelector('.rc'), st = ov.querySelector('.stamp'), cnt = ov.querySelector('.rcN');
    let over = false, AC = null; const tm = [];
    const later = (ms, fn) => tm.push(setTimeout(fn, ms));
    const finish = () => { if (over) return; over = true; tm.forEach(clearTimeout); ov.classList.add('out'); setTimeout(() => { ov.remove(); try { AC && AC.close(); } catch (e) {} done(true); }, 600); };
    ov.addEventListener('pointerdown', finish);
    const thump = () => { try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime;
      const out = AC.createGain(), comp = AC.createDynamicsCompressor(); out.gain.value = 0.95; comp.threshold.value = -14; comp.ratio.value = 6; out.connect(comp).connect(AC.destination);
      const env = (g, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); };
      const sub = AC.createOscillator(), sg = AC.createGain(); sub.type = 'sine'; sub.frequency.setValueAtTime(110, t); sub.frequency.exponentialRampToValueAtTime(30, t + 0.42); env(sg, 0.006, 1.0, 0.75); sub.connect(sg).connect(out); sub.start(t); sub.stop(t + 0.8);   // the deep boom
      const body = AC.createOscillator(), bg = AC.createGain(), sat = AC.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(3.2 * x); } sat.curve = cv;
      body.type = 'triangle'; body.frequency.setValueAtTime(190, t); body.frequency.exponentialRampToValueAtTime(48, t + 0.2); env(bg, 0.004, 0.55, 0.3); body.connect(sat).connect(bg).connect(out); body.start(t); body.stop(t + 0.35);   // the wooden body
      const n = AC.createBufferSource(), bf = AC.createBuffer(1, AC.sampleRate * 0.35, AC.sampleRate), ch = bf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 4; n.buffer = bf;
      const lp = AC.createBiquadFilter(), ng = AC.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(140, t + 0.25); env(ng, 0.003, 0.9, 0.32); n.connect(lp).connect(ng).connect(out); n.start(t);   // the thud of the press
      const c = AC.createBufferSource(), cb = AC.createBuffer(1, AC.sampleRate * 0.03, AC.sampleRate), cc = cb.getChannelData(0); for (let i = 0; i < cc.length; i++) cc[i] = (Math.random() * 2 - 1) * (1 - i / cc.length) ** 2; c.buffer = cb;
      const hp = AC.createBiquadFilter(), cg = AC.createGain(); hp.type = 'bandpass'; hp.frequency.value = 1800; cg.gain.value = 0.18; c.connect(hp).connect(cg).connect(out); c.start(t);   // the click of contact
    } catch (e) {} };
    const n = got.length, per = n ? Math.max(380, Math.min(950, 9000 / n)) : 0, t0 = 1900;
    const place = (bx, lift) => { const r = rc.getBoundingClientRect(), b = bx.getBoundingClientRect(), w = Math.min(b.width * 1.05, b.height * 1.5, 170); st.style.width = w + 'px';
      st.style.left = (b.left - r.left + b.width / 2 - w / 2) + 'px'; st.style.top = (b.top - r.top + b.height / 2 - w * 0.36) + 'px'; return w; };
    got.forEach((j, i) => {
      const at = t0 + i * per, bx = rc.querySelector(`.bx[data-j="${j}"]`), down = Math.min(170, per * 0.3), rot = (Math.random() * 14 - 7).toFixed(1);
      later(at, () => { place(bx); st.style.transition = `transform ${per * 0.45}ms ease-out, opacity 200ms`; st.style.opacity = 1; st.style.transform = `translateY(-55%) scale(1.5) rotate(${rot}deg)`; });
      later(at + per * 0.5, () => { st.style.transition = `transform ${down}ms cubic-bezier(.6,0,1,.6)`; st.style.transform = `translateY(0) scale(1) rotate(${rot}deg)`; });
      later(at + per * 0.5 + down, () => {                                     // impact: ink, smoke, a shake and a thump
        const b0 = bx.getBoundingClientRect(), m = document.createElement('img'); m.className = 'mark'; m.src = stampSrc; m.style.width = Math.min(b0.width * 1.02, b0.height * 1.45) + 'px'; m.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`; bx.appendChild(m); bx.classList.add('done'); cnt.textContent = i + 1;
        rc.classList.remove('shake'); void rc.offsetWidth; rc.classList.add('shake'); thump(); if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
        const r = rc.getBoundingClientRect(), b = bx.getBoundingClientRect(), cx0 = b.left - r.left + b.width / 2, cy0 = b.top - r.top + b.height / 2;
        for (let k = 0; k < 12; k++) { const p = document.createElement('span'), a = k / 12 * Math.PI * 2 + Math.random() * 0.4, dist = b.width * (0.5 + Math.random() * 0.45), sz = 0.8 + Math.random() * 1.4;
          p.className = 'puff'; p.style.left = cx0 + 'px'; p.style.top = cy0 + 'px'; rc.appendChild(p);
          p.animate([{ transform: `translate(0,0) scale(${sz * 0.5})`, opacity: 0.95 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist * 0.6 - 18}px) scale(${sz * 2.4})`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove(); }
        st.style.transition = `transform ${per * 0.3}ms ease-in, opacity ${per * 0.3}ms`; st.style.transform = `translateY(-40%) scale(1.25) rotate(${rot}deg)`; if (i === n - 1) st.style.opacity = 0;
      });
    });
    later(t0 + n * per + (n ? 1600 : 1800), finish);
  });
}
   // early, so the loading screen shows the school's logo
if (EDITION === 'school') setTimeout(() => applySchool(), 0);   // the madrasah's logo in the fireworks and around the app
document.addEventListener('click', (e) => { const b = e.target.closest('[data-celprev]'); if (!b || EDITION !== 'school') return;
  document.querySelectorAll('.sheet.open').forEach((x) => x.classList.remove('open')); const v = b.dataset.celprev; celebrate(v, v === 'juz' ? 30 : v === 'surah' ? 112 : 0); });

// ---- hifdth plan (school version): lines a day, juz/surahs already known, finish dates, daily reminder ----
const HZ = Object.assign({ lines: 5, dir: 'back', ks: [], kj: [], days: [0, 1, 2, 3, 4, 5, 6], time: '07:00', notify: true, done: [], today: null, f: 78, t: 114 }, store.get('hz', {}));
const HZD = new Set(HZ.done);
let hzT = 0, HLW = null, KN = null;
const hzSave = () => { HZ.done = [...HZD]; store.set('hz', HZ); };
function lineW() {                        // how much of a 15-line page line each āyah takes
  if (HLW) return HLW; HLW = new Float32Array(6236); let k = 0;
  for (const pg of Q.pages) for (const L of pg) if (L[0] === 't') { const n = L[1].length; for (let i = 0; i < n; i++, k++) if (W[k] && W[k].s) HLW[W[k].v] += 1 / n; }
  return HLW;
}
function hzKnown() {
  if (KN) return KN; const K = new Uint8Array(6236);
  for (const s of HZ.ks) for (let g = VOFF[s]; g < VOFF[s] + VC[s - 1]; g++) K[g] = 1;
  for (const j of HZ.kj) for (let g = juzStartG[j - 1]; g < (j < 30 ? juzStartG[j] : 6236); g++) K[g] = 1;
  return (KN = K);
}
function hzOrder() {                      // juz 30 first (an-Nās back to an-Naba), then 29 … or al-Fātiḥah onwards
  if (HZ.dir === 'fwd') return Array.from({ length: 6236 }, (_, g) => g);
  const out = [];
  for (let j = 30; j >= 1; j--) {
    const a = juzStartG[j - 1], b = j < 30 ? juzStartG[j] : 6236, grp = [];
    for (let g = a; g < b; g++) { const s = sOfG(g); if (!grp.length || grp[grp.length - 1].s !== s) grp.push({ s, gs: [] }); grp[grp.length - 1].gs.push(g); }
    for (let i = grp.length - 1; i >= 0; i--) out.push(...grp[i].gs);
  }
  return out;
}
function hzChunk(rem, i) { const lw = lineW(); let sum = 0, j = i; while (j < rem.length) { const w = lw[rem[j]]; if (sum > 0 && sum + w > HZ.lines + 0.35) break; sum += w; j++; } return [j, sum]; }
const hzLines = (gs) => { const lw = lineW(); let t = 0; for (const g of gs) t += lw[g]; return t; };
const fmtL = (x) => { const r = Math.round(x * 2) / 2; return (r < 0.5 ? '½' : String(r).replace('.5', '½')) + ' line' + (r > 1 ? 's' : ''); };
function hzLabel(gs) {
  const seg = [];
  for (const g of gs) { const s = sOfG(g), a = g - VOFF[s] + 1, L = seg[seg.length - 1]; if (L && L.s === s && L.b === a - 1) L.b = a; else seg.push({ s, a, b: a }); }
  return seg.map((x) => `${NAMES[x.s - 1]} ${x.a === x.b ? x.a : x.a + '–' + x.b}` + (x.a === 1 && x.b === VC[x.s - 1] ? ' (whole surah)' : '')).join(' · ');
}
const dKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dNice = (d, y) => d.toLocaleDateString(undefined, Object.assign({ weekday: 'short', day: 'numeric', month: 'short' }, y ? { year: 'numeric' } : {}));
function hzPlan() {
  const K = hzKnown(), have = (g) => K[g] || HZD.has(g) || MEM.has(g), rem = hzOrder().filter((g) => !have(g)), td = today(), now = new Date();
  let tdy = HZ.today && HZ.today.d === td ? HZ.today.gs : null;
  if (tdy && tdy.some((g) => K[g] && !HZD.has(g))) tdy = null;
  if (!tdy && HZ.days.includes(now.getDay()) && rem.length) { tdy = rem.slice(0, hzChunk(rem, 0)[0]); HZ.today = { d: td, gs: tdy }; hzSave(); }
  const tSet = new Set(tdy || []), tDone = !!(tdy && tdy.length && tdy.every((g) => have(g)));
  const days = [];
  if (tdy && tdy.length && !tDone) days.push({ d: new Date(now.getFullYear(), now.getMonth(), now.getDate()), gs: tdy });
  const rest = rem.filter((g) => !tSet.has(g));
  if (HZ.days.length) { let i = 0, d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1); while (i < rest.length && days.length < 20000) { if (HZ.days.includes(d.getDay())) { const j = hzChunk(rest, i)[0]; days.push({ d: new Date(d), gs: rest.slice(i, j) }); i = j; } d.setDate(d.getDate() + 1); } }
  const jEnd = {}, jLeft = {};
  for (const g of rem) jLeft[juzOfG(g)] = (jLeft[juzOfG(g)] || 0) + 1;
  for (const x of days) for (const g of x.gs) jEnd[juzOfG(g)] = x.d;
  return { K, rem, tdy, tDone, days, jEnd, jLeft };
}
const NOTES = { hz: [], rv: [] };
const canNotify = () => !!((window.QRApp && QRApp.hifzSet) || (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.qhNotify));   // Android or the iPhone app
function notesSet(k, out) {
  NOTES[k] = out; const j = JSON.stringify([...NOTES.hz, ...NOTES.rv].sort((a, b) => a[0] - b[0]));
  if (window.QRApp) { try { QRApp.hifzSet(j); } catch (e) {} }                                                   // Android
  else { try { window.webkit.messageHandlers.qhNotify.postMessage(j); } catch (e) {} }                             // iPhone / iPad app
}
function hzSync() {                       // hand the next weeks' reminders to the phone
  if (EDITION !== 'school' || !canNotify()) return;
  const out = [];
  if (HZ.notify && HZ.lines) {
    const P = hzPlan(), [hh, mm] = (HZ.time || '07:00').split(':').map(Number), nm = (opt.student || '').trim(), now = Date.now();
    for (const x of P.days.slice(0, 60)) {
      const at = new Date(x.d.getFullYear(), x.d.getMonth(), x.d.getDate(), hh, mm).getTime(); if (at <= now) continue;
      out.push([at, `📖 Hifdth today${nm ? ' – ' + nm : ''}`, `${hzLabel(x.gs)} · ${fmtL(hzLines(x.gs))}. Tap to open.`, x.gs[0]]);
    }
  }
  notesSet('hz', out);
}
window.__goVerse = (g) => {
  const k = firstK(g); if (k < 0) return;
  document.querySelectorAll('.sheet').forEach((x) => x.classList.remove('open'));
  page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render();
  const P = EDITION === 'school' ? hzPlan() : null;
  toast(P && P.tdy && P.tdy.includes(g) ? "Today's hifdth: " + hzLabel(P.tdy) : `${NAMES[W[k].s - 1]} ${W[k].a}`);
};
function hzGrids(kind) {                  // tap-to-mark grids for what is already known
  const on = (t, n) => (t === 's' ? HZ.ks : HZ.kj).includes(n);
  return `<div class="revGrid">${NAMES.map((n, i) => `<button class="rg${on('s', i + 1) ? ' on' : ''}" data-hs="${i + 1}" title="${n}"><span class="ra" lang="ar" dir="rtl">${AR[i]}</span>${i + 1}<small>${n}</small></button>`).join('')}</div>
  <div class="revRange"><label>From <select id="hzF">${NAMES.map((n, i) => `<option value="${i + 1}">${i + 1}. ${n}</option>`).join('')}</select></label><label>To <select id="hzTo">${NAMES.map((n, i) => `<option value="${i + 1}">${i + 1}. ${n}</option>`).join('')}</select></label></div>
  <div class="revBtns"><button class="btn alt" id="hzMark">Mark range as known</button><button class="btn alt" id="hzUnmark">Unmark range</button><button class="lnk" id="hzClr">Clear all</button></div>
  <h3>Whole juz already known</h3><div class="revGrid jz">${JUZ.map((_, i) => `<button class="rg${on('j', i + 1) ? ' on' : ''}" data-hj="${i + 1}">${i + 1}</button>`).join('')}</div>`;
}
function showHz() {
  const box = $('#hzBox'); if (!box) return;
  const P = hzPlan(), nm = (opt.student || '').trim(), WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let h = '';
  if (!P.rem.length && !(P.tdy && !P.tDone)) h += `<div class="hzToday done"><b>🏆 The whole Qur'an is memorised${nm ? ', ' + nm : ''}! ما شاء الله</b></div>`;
  else if (P.tdy && P.tdy.length) {
    h += `<div class="hzToday${P.tDone ? ' done' : ''}"><div class="hzTl">${P.tDone ? "✓ Today's hifdth is done" : "Today's hifdth"}${nm ? ' · ' + nm : ''}</div><div class="hzTv">${hzLabel(P.tdy)}</div><div class="hzTm">${fmtL(hzLines(P.tdy))}</div>
      <div class="row"><button class="btn" data-hgo="${P.tdy[0]}">Open</button>${P.tDone ? '<button class="btn alt" id="hzUndo">Undo</button>' : '<button class="btn alt" id="hzDone">✓ Memorised</button>'}</div></div>`;
  } else if (P.days[0]) h += `<div class="hzToday"><div class="hzTl">No hifdth today</div><div class="hzTv">Next: ${dNice(P.days[0].d)} – ${hzLabel(P.days[0].gs)}</div></div>`;
  h += `<div class="row"><label for="hzLines">Lines a day</label><select id="hzLines">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 30].map((n) => `<option value="${n}"${n === HZ.lines ? ' selected' : ''}>${n} line${n > 1 ? 's' : ''}${n === 15 ? ' (1 page)' : n === 30 ? ' (2 pages)' : ''}</option>`).join('')}</select></div>`;
  h += `<label class="tg"><input type="radio" name="hzDir" value="back"${HZ.dir !== 'fwd' ? ' checked' : ''}> Start with Juz 30 (an-Nās backwards), then Juz 29, 28 …</label><label class="tg"><input type="radio" name="hzDir" value="fwd"${HZ.dir === 'fwd' ? ' checked' : ''}> Start from al-Fātiḥah and go forwards</label>`;
  h += `<div class="hzDays"><span>Memorise on</span>${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button class="rg${HZ.days.includes(d) ? ' on' : ''}" data-hd="${d}">${WD[d]}</button>`).join('')}</div>`;
  h += `<label class="tg"><input type="checkbox" id="hzNotify"${HZ.notify ? ' checked' : ''}> Remind me each day at <input type="time" id="hzTime" value="${HZ.time}"></label>`;
  // finish dates
  const order = HZ.dir === 'fwd' ? Array.from({ length: 30 }, (_, i) => i + 1) : Array.from({ length: 30 }, (_, i) => 30 - i);
  const last = P.days.length ? P.days[P.days.length - 1].d : null;
  h += `<h3>When each juz will be finished</h3>${last ? `<p class="hzAll">Whole Qur'an: <b>${dNice(last, 1)}</b> · ${P.days.length} memorising day${P.days.length > 1 ? 's' : ''}</p>` : ''}<div class="hzJuz">` +
    order.map((j) => { const left = P.jLeft[j] || 0, kn = !left, e = P.jEnd[j]; return `<div class="${kn ? 'kn' : ''}"><b>Juz ${j}</b><span>${kn ? '✓ ' + (P.K[juzStartG[j - 1]] && HZ.kj.includes(j) ? 'known' : 'done') : e ? dNice(e, e.getFullYear() !== new Date().getFullYear()) : '–'}</span></div>`; }).join('') + '</div>';
  if (P.days.length > 1) h += `<h3>Coming days</h3><div class="hzNext">${P.days.slice(P.tdy && !P.tDone ? 1 : 0, 8).map((x) => `<div><span>${dNice(x.d)}</span><span>${hzLabel(x.gs)}</span></div>`).join('')}</div>`;
  h += `<h3>Surahs already known</h3><p class="note">Tap the surahs the student already knows; they are left out of the plan.</p>` + hzGrids();
  const sc = box.closest('.sheet > div'), sy = sc ? sc.scrollTop : 0;
  box.innerHTML = h; if (sc) sc.scrollTop = sy;
  $('#hzF').value = HZ.f; $('#hzTo').value = HZ.t;
  const ch = () => { KN = null; HZ.today = null; hzSave(); hzSync(); showHz(); };
  $('#hzLines').onchange = () => { HZ.lines = +$('#hzLines').value; HZ.today = null; ch(); };
  box.querySelectorAll('[name=hzDir]').forEach((r) => (r.onchange = () => { HZ.dir = r.value; ch(); }));
  $('#hzNotify').onchange = () => { HZ.notify = $('#hzNotify').checked; hzSave(); hzSync(); };
  $('#hzTime').onchange = () => { HZ.time = $('#hzTime').value || '07:00'; hzSave(); hzSync(); };
  const rng = (on) => { const a = Math.min(+$('#hzF').value, +$('#hzTo').value), b = Math.max(+$('#hzF').value, +$('#hzTo').value); HZ.f = +$('#hzF').value; HZ.t = +$('#hzTo').value; HZ.ks = HZ.ks.filter((n) => n < a || n > b); if (on) for (let n = a; n <= b; n++) HZ.ks.push(n); ch(); };
  $('#hzMark').onclick = () => rng(true); $('#hzUnmark').onclick = () => rng(false);
  $('#hzClr').onclick = () => { if (confirmClr()) { HZ.ks = []; HZ.kj = []; ch(); } };
  if ($('#hzDone')) $('#hzDone').onclick = () => { for (const g of P.tdy) HZD.add(g); hzSave(); memAdd(P.tdy); hzSync(); showHz(); toast("Masha'Allah! Today's hifdth is done"); };
  if ($('#hzUndo')) $('#hzUndo').onclick = () => { for (const g of P.tdy) HZD.delete(g); hzSave(); hzSync(); showHz(); };
  box.onclick = (e) => {
    const t = e.target.closest('[data-hs],[data-hj],[data-hd],[data-hgo]'); if (!t) return;
    if (t.dataset.hgo) return window.__goVerse(+t.dataset.hgo);
    if (t.dataset.hd) { const d = +t.dataset.hd; HZ.days = HZ.days.includes(d) ? HZ.days.filter((x) => x !== d) : [...HZ.days, d]; HZ.today = HZ.days.includes(new Date().getDay()) ? HZ.today : null; return ch(); }
    const L = t.dataset.hs ? HZ.ks : HZ.kj, n = +(t.dataset.hs || t.dataset.hj), i = L.indexOf(n);
    if (i >= 0) L.splice(i, 1); else L.push(n); ch();
  };
}
function planTab(t) {
  store.set('ptab', t);
  document.querySelectorAll('#sPlan .ptab').forEach((x) => x.classList.toggle('cur', x.dataset.tab === t));
  document.querySelectorAll('#planTabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === t));
  if (t === 'h') showHz(); if (t === 'r') showRev(); if (t === 'v') showRv(); if (t === 'l') showLeague();
}
// ---- classes and the monthly league (school app only) ----
// Teachers sign in with email + password and make classes; each class has a private QR code. A child scans it, picks their
// name from the teacher's list, and their totals for the month (āyāt memorised, āyāt read) go to the class league.
// Everything lives in the teacher's Firebase project; anyone not in a class uses the app exactly as before.
const FB = { apiKey: window.SCHOOL.firebase.apiKey, projectId: window.SCHOOL.firebase.projectId, auth: 'https://identitytoolkit.googleapis.com/v1', tok: 'https://securetoken.googleapis.com/v1', fs: 'https://firestore.googleapis.com/v1' };
try { const t = localStorage.getItem('la.fbTest'); if (t) Object.assign(FB, JSON.parse(t)); } catch (e) {}
const fbOn = () => EDITION === 'school' && !!(FB.apiKey && FB.projectId);
const FBS = store.get('fbS', {}), CLS = store.get('cls', {}), MEMM = store.get('memMon', {});
const clsEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const monKey = () => today().slice(0, 7);
const monName = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
const nextMon = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7), 1).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
const p2 = (n) => String(n).padStart(2, '0'), dstr = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
function wkKey(back = 0) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * back); return dstr(d); }   // the Monday the week starts
// minutes of one kind of reading in a week: 'qd' Audio Qaaidah, 'br' Bridge to Quraan (both are also inside the total reading time)
function rdWeekOf(wk, kind) { const d = new Date(wk + 'T12:00:00'); let n = 0; for (let i = 0; i < 7; i++) { const k = dstr(d); n += (log[k] && log[k][kind]) || 0; d.setDate(d.getDate() + 1); } return Math.round(n / 60); }
function rdWeek(wk) { const d = new Date(wk + 'T12:00:00'); let n = 0; for (let i = 0; i < 7; i++) { const k = dstr(d); n += (log[k] && log[k].t) || 0; d.setDate(d.getDate() + 1); } return Math.round(n / 60); }
const MEMW = store.get('memWk', {});
function myStats() { const m = monKey(), w = wkKey(), pw = wkKey(1); return { m, mem: MEMM[m] || 0, rd: rdMonth(m), w, wrd: rdWeek(w), wmem: MEMW[w] || 0, pw, pwrd: rdWeek(pw), pwmem: MEMW[pw] || 0, up: Date.now() }; }
function fwStats(m = monKey()) {   // the fireworks shows earned this month: days with 30 min, 1 hour or 2 hours of reading (each day counts once, for its biggest show)
  const o = { fm: m, f30: 0, f60: 0, f120: 0 }; for (const k in log) { if (!k.startsWith(m)) continue; const t = log[k].t || 0; if (t >= 7200) o.f120++; else if (t >= 3600) o.f60++; else if (t >= 1800) o.f30++; } return o;
}
function rdMonth(m = monKey()) { let n = 0; for (const k in log) if (k.startsWith(m)) n += log[k].t || 0; return Math.round(n / 60); }   // minutes spent reading this month
function fbErr(j) {
  const m = String((j && j.error && j.error.message) || 'Could not connect — check the internet.'), c = m.split(/[ :]/)[0];
  return ({ EMAIL_EXISTS: 'That email already has a teacher account — sign in instead.', EMAIL_NOT_FOUND: 'No teacher account with that email.', INVALID_PASSWORD: 'Wrong password.',
    INVALID_LOGIN_CREDENTIALS: 'Wrong email or password.', WEAK_PASSWORD: 'Use a password of at least 6 characters.', INVALID_EMAIL: 'That email address is not valid.', MISSING_PASSWORD: 'Type a password.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries — wait a little and try again.', OPERATION_NOT_ALLOWED: 'This sign-in is not switched on in Firebase yet.', ADMIN_ONLY_OPERATION: 'Student sign-in (Anonymous) is not switched on in Firebase yet.',
    USER_DISABLED: 'This account has been switched off.', TOKEN_EXPIRED: 'Please sign in again.', INVALID_REFRESH_TOKEN: 'Please sign in again.', PERMISSION_DENIED: 'Not allowed.' })[c] || m;
}
async function fbPost(url, body, form) {
  let r; try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? body : JSON.stringify(body) }); }
  catch (e) { throw new Error('Could not connect — check the internet.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(fbErr(j)); return j;
}
function fbKeep(k, j) {
  const s = FBS[k] = Object.assign(FBS[k] || {}, { uid: j.localId || j.user_id, rt: j.refreshToken || j.refresh_token, id: j.idToken || j.id_token, exp: Date.now() + ((+(j.expiresIn || j.expires_in) || 3600) - 120) * 1000 });
  if (j.email) s.email = j.email; store.set('fbS', FBS); return s;
}
async function fbTok(k) {             // 'kid' = this phone's anonymous student sign-in, 'tch' = the teacher's login
  let s = FBS[k];
  if (!s && k === 'kid') s = fbKeep('kid', await fbPost(`${FB.auth}/accounts:signUp?key=${FB.apiKey}`, { returnSecureToken: true }));
  if (!s) throw new Error('Please sign in.');
  if (Date.now() > s.exp) {
    try { fbKeep(k, await fbPost(`${FB.tok}/token?key=${FB.apiKey}`, 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.rt), 1)); }
    catch (e) { if (/sign in again|switched off/i.test(e.message)) { delete FBS[k]; store.set('fbS', FBS); } throw e; }
  }
  return FBS[k];
}
const fsV = (v) => typeof v === 'number' ? { integerValue: String(Math.round(v)) } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) };
const fsF = (o) => { const f = {}; for (const k in o) f[k] = fsV(o[k]); return { fields: f }; };
const fsO = (d) => { const o = { id: d.name.split('/').pop() }; for (const [k, v] of Object.entries(d.fields || {})) o[k] = 'integerValue' in v ? +v.integerValue : 'booleanValue' in v ? v.booleanValue : 'doubleValue' in v ? v.doubleValue : v.stringValue; if (/\/schools\/[^/]+$/.test(d.name)) { o.name = ourNm(o.name); ourLogo(o); } return o; };
// the school's name today: its record in the database may still have the name from before it changed (school-config.js, "formerNames")
function ourLogo(o) { const S = window.SCHOOL; if (o && S.logo && !((o.up || 0) >= S.logoSince)) o.logo = S.logo; return o; }   // the school's logo today, unless another was uploaded since
function ourNm(n) { const k = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''), S = window.SCHOOL; return (S.formerNames || ['Lantern Academy']).some((f) => k(n).includes(k(f))) ? S.name : n; }
async function fsReq(k, method, path, body, q = '') {
  const s = await fbTok(k); let r;
  try { r = await fetch(`${FB.fs}/projects/${FB.projectId}/databases/(default)/documents${path}${q}`, { method, headers: { Authorization: 'Bearer ' + s.id, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
  catch (e) { throw new Error('Could not connect — check the internet.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(r.status === 403 ? 'Not allowed.' : r.status === 404 ? 'Not found.' : fbErr(j)); e.code = r.status; throw e; }
  return j;
}
async function fsList(k, path) { const out = []; let pt = ''; do { const j = await fsReq(k, 'GET', path, null, '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : '')); out.push(...(j.documents || []).map(fsO)); pt = j.nextPageToken; } while (pt); return out; }
const fsPatch = (k, path, o, must) => fsReq(k, 'PATCH', path, fsF(o), '?' + Object.keys(o).map((x) => 'updateMask.fieldPaths=' + x).join('&') + (must ? '&currentDocument.exists=true' : ''));
const CID_A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map((x) => CID_A[x % 32]).join(''); };
const cidOf = (t) => { const s = String(t || '').toUpperCase().replace(/^.*CLASS:/, '').replace(/[^A-Z0-9]/g, ''); return s.length === 12 && [...s].every((c) => CID_A.includes(c)) ? s : ''; };
const cidShow = (c) => c.replace(/(.{4})(?=.)/g, '$1-');
const libs = {};
const lib = (src) => libs[src] || (libs[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete libs[src]; no(new Error('Could not load ' + src)); }; document.head.appendChild(s); }));
async function qrSvg(text) { await lib('lib/qrcode.js'); const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 8, margin: 3, scalable: true }); }

// --- the child's side ---
let clsPushT = 0;
function clsSoon() { if (!fbOn() || (!CLS.cid && !tchIn().length && !FBS.tch) || clsPushT) return; const wait = Math.max(15000, (store.get('clsAt', 0) || 0) + 600000 - Date.now()); clsPushT = setTimeout(() => { clsPushT = 0; clsPush(); }, wait); }   // at most every 10 minutes
document.addEventListener('visibilitychange', () => { if (document.hidden && clsPushT) { clearTimeout(clsPushT); clsPushT = 0; clsPush(); } if (!document.hidden) psLoad(); });
setTimeout(() => psLoad(), 1500);
const tchIn = () => store.get('tchIn', []);   // [{ cid, sid }] — classes whose league shows the teacher's own reading
// the teacher's own line in their classes' leagues: found again from the server on any device they sign in on
// (it used to be remembered only on the device where "show me in the league" was ticked)
async function tchInFind() {
  const s = await fbTok('tch'), sid = 'T' + s.uid.slice(0, 27);
  const r = await fsReq('tch', 'POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'tclasses' }], where: { fieldFilter: { field: { fieldPath: 'owner' }, op: 'EQUAL', value: { stringValue: s.uid } } } } });
  const ids = (Array.isArray(r) ? r : []).filter((x) => x.document).map((x) => x.document.name.split('/').pop()), found = [];
  await Promise.all(ids.map(async (cid) => { try { await fsReq('tch', 'GET', `/tclasses/${cid}/students/${sid}`); found.push({ cid, sid }); } catch (e) {} }));
  store.set('tchIn', found); store.set('tchInAt', Date.now()); return found;
}
async function tchPush(force) {
  if (!fbOn() || !FBS.tch || !navigator.onLine) return;
  if (force || Date.now() - (store.get('tchInAt', 0) || 0) > 6 * 3600000) { try { await tchInFind(); } catch (e) {} }
  const o = Object.assign(myStats(), fwStats()), sig = `${o.m}|${o.mem}|${o.rd}|${o.w}|${o.wrd}|${o.wmem}|${o.f30}|${o.f60}|${o.f120}`;
  if (!force && store.get('tchSig', '') === sig) return;
  for (const t of tchIn()) { try { await fsPatch('tch', `/tclasses/${t.cid}/students/${t.sid}`, o, 1); } catch (e) { if (e.code === 404) store.set('tchIn', tchIn().filter((x) => x.cid !== t.cid)); } }
  store.set('tchSig', sig);
}
// Arabic and Islamic Studies (learn/): the topics the teacher has released for the class come from the class's entry in
// the madrasah (set in Fruitful Deeds); the pupil's points and passed topics, and the month's time in each part of the
// app, go back with the pupil's record for Fruitful Deeds (points, report)
function timeSplit(pre) { const o = { q: 0, qd: 0, br: 0, ar: 0, is: 0 }; for (const k in log) { if (pre && !k.startsWith(pre)) continue; const d = log[k] || {}; const qd = d.qd || 0, br = d.br || 0;
  o.q += Math.max(0, (d.t || 0) - qd - br - (d.qg || 0)); o.qd += qd + (d.qg || 0); o.br += br; o.ar += d.ar || 0; o.is += d.is || 0; } for (const k in o) o[k] = Math.round(o[k] / 60); return o; }
const duaaOwn = () => { try { return ((JSON.parse(localStorage.getItem('la.duh') || '{}')[CLS.cid + '/' + (CLS.sid || '')] || {}).d) || {}; } catch (e) { return {}; } };   // duaas said by heart to the voice checker (duaas/heart.js): { id: date }
function learnOwn() {   // this device's Arabic / Islamic Studies points and its time in each part of the app
  let L = {}; try { L = JSON.parse(localStorage.getItem('la.lrn') || '{}'); } catch (e) {}
  const sub = (k) => { const re = k === 'is' ? /^is/ : /^(?!is)/, b = Object.entries(L.best || {}).filter(([id]) => re.test(id)).map(([, v]) => v);
    return { p: (L.sp || {})[k] || 0, n: Object.keys(L.pass || {}).filter((id) => re.test(id)).length, t: b.length, b: b.length ? Math.round(b.reduce((x, y) => x + y, 0) / b.length) : 0 }; };
  return { lq: { p: L.p || 0, ps: Object.keys(L.pass || {}), bs: L.best || {}, s: { ar: sub('ar'), is: sub('is') }, du: duaaOwn() }, tm: { m: monKey(), mo: timeSplit(monKey()), all: timeSplit('') } };
}
// Qur'an Games (qurangames.js): best score this month in each game and right answers ever, for the class league and the teacher's points
let QGM = null;
async function gamesSync(force) {
  if (!QGM || !CLS.cid || opt.role === 'teacher' || !navigator.onLine || (CLS.multi && !MERGED)) return;
  const g = CLS.multi ? MERGED.gm : QGM.own(); if (!g || (!g.r && !CLS.gmSig)) return;
  const j = JSON.stringify(g), sig = CLS.sid + j; if (!force && CLS.gmSig === sig) return;
  try { await fsPatch('kid', `/tclasses/${CLS.cid}/students/${CLS.sid}`, { gm: j }, 1); CLS.gmSig = sig; store.set('cls', CLS); } catch (e) {}   // sent on its own: if refused, the rest still counts
}
// The reward games (slice/, flight/, dash/): the pupil's best scores ever, each a number on their record; the highest of all their devices is kept
const RWD = [['fly', 'fly', null], ['slc', 'slice', 'c'], ['sla', 'slice', 'a'], ['dash', 'dash', 'r']];   // field on the record, where it is on the device (la.…), which mode
const rwOwn = ([, id, m]) => { const x = store.get(id, {})[CLS.cid + '/' + CLS.sid] || {}; return +(m ? (x.best || {})[m] : x.best) || 0; };
async function rewardSync() {
  if (EDITION !== 'school' || !fbOn() || !CLS.cid || !CLS.sid || opt.role === 'teacher' || !navigator.onLine) return;
  const key = CLS.cid + '/' + CLS.sid, was = CLS.rw && CLS.rw.key === key ? CLS.rw : { key }; if (!RWD.some((r) => rwOwn(r) > (was[r[0]] || 0))) return;
  const path = `/tclasses/${CLS.cid}/students/${CLS.sid}`;
  try { const k = fsO(await fsReq('kid', 'GET', path)), up = {}; for (const r of RWD) { const o = rwOwn(r), sv = +k[r[0]] || 0; if (o > sv) up[r[0]] = o; was[r[0]] = Math.max(o, sv); } if (Object.keys(up).length) await fsPatch('kid', path, up, 1); CLS.rw = was; store.set('cls', CLS); rewardBest(k); } catch (e) {}
}
function rewardBest(k) {   // a better score from another of the pupil's devices
  if (!CLS.cid || !CLS.sid) return; const key = CLS.cid + '/' + CLS.sid; for (const r of RWD) { const n = +k[r[0]] || 0, [, id, m] = r; if (n <= rwOwn(r)) continue; const all = store.get(id, {}), x = all[key] = all[key] || { n: CLS.name || '' }; if (m) x.best = { ...x.best, [m]: n }; else x.best = n; store.set(id, all); }
}
const RWT = { s: ['🍉 Fruity Slice', (k) => (+k.slc || 0) + (+k.sla || 0), 'pts', "each pupil's best Classic score + best Arcade score ever, added together"], f: ['🍓 Fruity Flight', (k) => +k.fly || 0, '★', "each pupil's best score ever (stars in one flight)"], d: ['🏃 Fruity Dash', (k) => +k.dash || 0, 'pts', "each pupil's best score ever (metres run + 5 for every star)"] };   // their tabs in the class league
function gmVal(k) { let g = k.gm; try { if (typeof g === 'string') g = JSON.parse(g); } catch (e) { g = null; } const b = g && g.m === monKey() ? g.b || {} : {}; return (b.n || 0) + (b.w || 0) + (b.g || 0); }   // the three best scores of the month added together
// ---- one pupil on more than one device (phone, tablet, a computer at school): each device keeps its own totals in 'dv'
// and every device sends the sum of them all, so nothing is counted twice and nothing is lost
let MERGED = null;
function dvSum(dv) {
  const m = monKey(), w = wkKey(), pw = wkKey(1), E = Object.values(dv);
  const S = { m, mem: 0, rd: 0, w, wrd: 0, wmem: 0, pw, pwrd: 0, pwmem: 0, up: Date.now() }, F = { fm: m, f30: 0, f60: 0, f120: 0 }, Q = { wqd: 0, wbr: 0, pwqd: 0, pwbr: 0 };
  const wk = (e, X, f, pf) => e.w === X ? (e[f] || 0) : e.pw === X ? (e[pf] || 0) : 0;
  const lq = { p: 0, ps: new Set(), bs: {}, du: {}, s: { ar: { p: 0, n: 0, t: 0, b: 0 }, is: { p: 0, n: 0, t: 0, b: 0 } } }, tm = { m, mo: { q: 0, qd: 0, br: 0, ar: 0, is: 0 }, all: { q: 0, qd: 0, br: 0, ar: 0, is: 0 } }, bw = { ar: 0, is: 0 }, gm = { m, b: { n: 0, w: 0, g: 0 }, r: 0 };
  for (const e of E) {
    if (e.m === m) { S.mem += e.mem || 0; S.rd += e.rd || 0; }
    S.wrd += wk(e, w, 'wrd', 'pwrd'); S.wmem += wk(e, w, 'wmem', 'pwmem'); S.pwrd += wk(e, pw, 'wrd', 'pwrd'); S.pwmem += wk(e, pw, 'wmem', 'pwmem');
    Q.wqd += wk(e, w, 'wqd', 'pwqd'); Q.wbr += wk(e, w, 'wbr', 'pwbr'); Q.pwqd += wk(e, pw, 'wqd', 'pwqd'); Q.pwbr += wk(e, pw, 'wbr', 'pwbr');
    if (e.fm === m) { F.f30 += e.f30 || 0; F.f60 += e.f60 || 0; F.f120 += e.f120 || 0; }
    const l = e.lq || {}; lq.p += l.p || 0; (l.ps || []).forEach((x) => lq.ps.add(x)); for (const [id, v] of Object.entries(l.bs || {})) lq.bs[id] = Math.max(lq.bs[id] || 0, v || 0); for (const [id, d] of Object.entries(l.du || {})) if (!lq.du[id] || d < lq.du[id]) lq.du[id] = d;
    for (const k of ['ar', 'is']) { const a = (l.s || {})[k] || {}; lq.s[k].p += a.p || 0; lq.s[k].t += a.t || 0; bw[k] += (a.b || 0) * (a.t || 0); }
    { const g = e.gm || {}; gm.r += g.r || 0; if (g.m === m) for (const k in gm.b) gm.b[k] = Math.max(gm.b[k], (g.b || {})[k] || 0); }   // Qur'an Games: right answers added up, best score of each game kept
    const t = e.tm || {}; for (const k in tm.all) { tm.all[k] += (t.all || {})[k] || 0; if (t.m === m) tm.mo[k] += (t.mo || {})[k] || 0; }
  }
  S.mem = Math.min(6236, S.mem); for (const k of ['f30', 'f60', 'f120']) F[k] = Math.min(31, F[k]);
  for (const k of ['ar', 'is']) { lq.s[k].n = [...lq.ps].filter((id) => k === 'is' ? /^is/.test(id) : !/^is/.test(id)).length; lq.s[k].b = lq.s[k].t ? Math.round(bw[k] / lq.s[k].t) : 0; }
  return { o: S, F, Q, lq: { ...lq, ps: [...lq.ps] }, tm, gm };
}
async function clsMerge() {   // reads the pupil's record; if other devices share it, adds this device's totals and works out the sum
  const path = `/tclasses/${CLS.cid}/students/${CLS.sid}`, d = fsO(await fsReq('kid', 'GET', path)), uid = FBS.kid && FBS.kid.uid;
  const others = String(d.devs || '').split(',').filter(Boolean); CLS.multi = others.length > 0; store.set('cls', CLS);
  if (!CLS.multi || !uid) { MERGED = null; return null; }
  let dv = {}; try { dv = JSON.parse(d.dv || '{}'); } catch (e) {}
  const o = myStats(), F = fwStats(), own = learnOwn();
  dv[uid] = { m: o.m, mem: o.mem, rd: o.rd, w: o.w, wrd: o.wrd, wmem: o.wmem, pw: o.pw, pwrd: o.pwrd, pwmem: o.pwmem, fm: F.fm, f30: F.f30, f60: F.f60, f120: F.f120,
    wqd: rdWeekOf(o.w, 'qd'), wbr: rdWeekOf(o.w, 'br'), pwqd: rdWeekOf(o.pw, 'qd'), pwbr: rdWeekOf(o.pw, 'br'), lq: own.lq, tm: own.tm, ...(QGM ? { gm: QGM.own() } : dv[uid] && dv[uid].gm ? { gm: dv[uid].gm } : {}), up: Date.now() };
  const keep = new Set([d.dev, ...others].filter(Boolean)); for (const k in dv) if (!keep.has(k)) delete dv[k];   // devices that have left
  await fsPatch('kid', path, { dv: JSON.stringify(dv) }, 1);
  MERGED = dvSum(dv); return MERGED;
}
async function learnSync(force) {
  if (EDITION !== 'school' || !CLS.cid || !navigator.onLine) return;
  try {
    if (force || Date.now() - (store.get('relAt', 0)) > 10 * 60000) {
      if (!CLS.school) { const c = fsO(await fsReq('kid', 'GET', `/tclasses/${CLS.cid}`)); CLS.school = c.school || ''; store.set('cls', CLS); }
      if (CLS.school) { const c = fsO(await fsReq('kid', 'GET', `/schools/${CLS.school}/classes/${CLS.cid}`)); let r = {}; try { r = JSON.parse(c.rel || '{}'); } catch (e) {} store.set('rel', r); store.set('relAt', Date.now()); store.set('clsStamp', { cid: CLS.cid, s: c.stamp || '' }); }
      // how long pupils must read before Arabic and Islamic Studies open (set by the owner in Fruitful Deeds): 0 = always open, else 5, 10 or 15 minutes
      if (CLS.school) { try { const sc = fsO(await fsReq('kid', 'GET', `/schools/${CLS.school}`)), lm = sc.learnMin == null ? 15 : +sc.learnMin;
        if ([0, 5, 10, 15].includes(lm) && lm !== store.get('learnMin', 15)) { store.set('learnMin', lm); if (window.hubRefill) window.hubRefill(); } } catch (e) {} }
    }
  } catch (e) {}
  if (opt.role === 'teacher') return;
  let L = {}; try { L = JSON.parse(localStorage.getItem('la.lrn') || '{}'); } catch (e) {}
  const own = learnOwn(), M = CLS.multi && MERGED;
  const lq = JSON.stringify(M ? M.lq : own.lq), tm = JSON.stringify(M ? M.tm : own.tm);
  const sig = lq + tm; if (!force && CLS.lqSig === sig) return;
  if (!L.p && !Object.keys(L.pass || {}).length && !Object.keys(own.lq.du).length && !CLS.lqSig && !force) { const t = timeSplit(''); if (!t.ar && !t.is && !t.q && !t.qd && !t.br) return; }
  try { await fsPatch('kid', `/tclasses/${CLS.cid}/students/${CLS.sid}`, { lq, tm }, 1); CLS.lqSig = sig; store.set('cls', CLS); } catch (e) {}
}
async function clsPush(force) {
  tchPush(force);
  if (!fbOn() || !CLS.cid || !navigator.onLine || opt.role === 'teacher') return;
  let o = myStats(); const sig = `${CLS.cid}|${o.m}|${o.mem}|${o.rd}|${o.w}|${o.wrd}|${o.wmem}`;
  if (!force && CLS.sig === sig && !CLS.multi) { learnSync(force); gamesSync(force); rewardSync(); return; }
  // shared with another device? (checked now and then, and at every send once it is)
  let M = null; if (CLS.multi || force || Date.now() - (CLS.mdAt || 0) > 30 * 60000) { try { M = await clsMerge(); CLS.mdAt = Date.now(); store.set('cls', CLS); } catch (e) { if (e.code === 404 || e.code === 403) { M = null; } } }
  learnSync(force || !!M); gamesSync(force); rewardSync();
  if (M) o = M.o;
  try { await fsPatch('kid', `/tclasses/${CLS.cid}/students/${CLS.sid}`, o, 1); CLS.sig = sig; store.set('cls', CLS); store.set('clsAt', Date.now());
    { const F = M ? M.F : fwStats(); if (F.f30 || F.f60 || F.f120 || CLS.fwSent) fsPatch('kid', `/tclasses/${CLS.cid}/students/${CLS.sid}`, F, 1).then(() => { if (!CLS.fwSent) { CLS.fwSent = 1; store.set('cls', CLS); } }).catch(() => {}); }   // fireworks shows, for the league (sent on its own: if refused, the rest still counts)
    // how much of that time was the Audio Qaaidah or the Bridge to Quraan, so the teacher's tracker can show it apart (sent on its own: if it is refused, the rest still counts)
    const q = M ? M.Q : { wqd: rdWeekOf(o.w, 'qd'), wbr: rdWeekOf(o.w, 'br'), pwqd: rdWeekOf(o.pw, 'qd'), pwbr: rdWeekOf(o.pw, 'br') };
    if (q.wqd || q.wbr || q.pwqd || q.pwbr || CLS.qbSent) { fsPatch('kid', `/tclasses/${CLS.cid}/students/${CLS.sid}`, q, 1).then(() => { if (!CLS.qbSent) { CLS.qbSent = 1; store.set('cls', CLS); } }).catch(() => {}); } }
  catch (e) { if (e.code === 404 || e.code === 403) { const n = CLS.cname; for (const k in CLS) delete CLS[k]; store.set('cls', CLS); clsRender(); toast(`You are no longer in ${n || 'the class'} — ask your teacher.`, 5000); } }
}
function clsCount(newOnes) { if (!newOnes) return; const m = monKey(), w = wkKey(); MEMM[m] = (MEMM[m] || 0) + newOnes; store.set('memMon', MEMM); MEMW[w] = (MEMW[w] || 0) + newOnes; for (const k in MEMW) if (k < wkKey(2)) delete MEMW[k]; store.set('memWk', MEMW); clsSoon(); }
function clsRender() {
  setTimeout(clsPinCheck, 1500);
  const b = $('#clsBox'); if (!b) return; b.hidden = !fbOn(); if (!fbOn()) return;
  if (opt.role === 'teacher') {
    b.innerHTML = `<div class="row"><button class="btn" id="clsTch">${FBS.tch ? 'My classes' : 'Teacher login'}</button></div>`;
    $('#clsTch').onclick = () => tchOpen(); return;
  }
  b.innerHTML = CLS.cid
    ? `<div class="clsIn"><div><b>${clsEsc(CLS.cname)}</b>${CLS.teacher ? ' · ' + clsEsc(CLS.teacher) : ''}<br><span class="note">In the league as <b>${clsEsc(CLS.name)}</b></span></div>
       <div class="row"><button class="btn" id="clsLg">League</button><button class="btn alt" id="clsDev">📱 Use on another device</button><button class="btn alt" id="clsLeave">Leave class</button></div></div>`
    : `<div class="row"><button class="btn" id="clsType">Join your class — type the class code</button></div>`;
  b.innerHTML += `<div class="row"><button class="btn alt" id="clsTch">${FBS.tch ? 'Teacher: my classes' : 'Teacher login'}</button></div>`;
  const on = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
  on('clsType', () => clsTyped()); on('clsTch', () => tchOpen());
  on('clsLg', () => { openSheet('#sPlan'); planTab('l'); }); on('clsDev', () => clsLinkOut());
  on('clsLeave', () => clsDlg(`<h3>Leave ${clsEsc(CLS.cname)}?</h3><p>Your name stays on your teacher's list; they can let you join again.</p><div class="row"><button class="btn" id="dlgYes">Leave</button><button class="btn alt" data-dlgx>Stay</button></div>`, (d) => {
    d.querySelector('#dlgYes').onclick = async () => { try { const path = `/tclasses/${CLS.cid}/students/${CLS.sid}`, u = FBS.kid && FBS.kid.uid, now = fsO(await fsReq('kid', 'GET', path));
        if (now.dev === u) await fsPatch('kid', path, { dev: '' }, 1); else await fsPatch('kid', path, { devs: String(now.devs || '').split(',').filter((x) => x && x !== u).map((x) => ',' + x).join('') }, 1); } catch (e) {} for (const k in CLS) delete CLS[k]; store.set('cls', CLS); clsDlgClose(); clsRender(); toast('You have left the class.'); };
  }));
}
// the first screens ("Who's using SchoolTilaawah?", joining a class, the teacher's first sign-in): who.css
const WH_TOP = '<div class="whBar"><img src="img/school-logo.png" alt="As-Suffa Institute"><img src="img/icon-192.png" alt=""><b>SchoolTilaawah</b></div><img class="whPic" src="img/as-suffa-building.webp?v=4" alt="The As-Suffa Institute building">';
const WH_BACK = '<button class="whBk" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.500 6.500"/></svg>Back</button>';
function clsDlg(html, wire) {
  let d = $('#clsDlg'); if (!d) { d = document.createElement('div'); d.id = 'clsDlg'; document.body.appendChild(d); }
  const start = document.body.classList.contains('start'), old = start && d.querySelector('.clsCard');
  if (old) { old.outerHTML = `<div class="clsCard">${html}</div>`; d.scrollTop = 0; }   // the first screens: only the white card changes, the picture stays still
  else d.innerHTML = `${start ? WH_TOP : ''}<div class="clsCard">${html}</div>`;
  d.classList.add('open');
  d.querySelectorAll('[data-dlgx]').forEach((x) => x.onclick = clsDlgClose);
  if (wire) wire(d); return d;
}
function clsDlgClose() { const d = $('#clsDlg'); if (d) { d.classList.remove('open'); d.innerHTML = ''; } scanStop(); }
let scanS = null, scanRaf = 0;
function scanStop() { cancelAnimationFrame(scanRaf); if (scanS) { scanS.getTracks().forEach((t) => t.stop()); scanS = null; } }
async function clsScan() {
  const d = clsDlg(`<h3>Scan your class QR code</h3><div class="scanBox"><video playsinline muted></video><span class="scanFrame"></span></div><p class="note" id="scanMsg">Point the camera at the code your teacher shows you.</p>
    <div class="row"><button class="btn alt" id="scanType">Type the code instead</button><button class="btn alt" data-dlgx>Cancel</button></div>`);
  d.querySelector('#scanType').onclick = () => { scanStop(); clsTyped(); };
  try {
    const libP = lib('lib/jsQR.js');
    scanS = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    await libP;
    const v = d.querySelector('video'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); v.srcObject = scanS; await v.play();
    let last = 0;
    const tick = (t) => {
      if (!scanS) return; scanRaf = requestAnimationFrame(tick); if (t - last < 140 || !v.videoWidth) return; last = t;
      const w = Math.min(640, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth); c.width = w; c.height = h; g.drawImage(v, 0, 0, w, h);
      const r = window.jsQR(g.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
      if (r && r.data) { const cid = cidOf(r.data); if (cid) { scanStop(); clsFound(cid); } else d.querySelector('#scanMsg').textContent = 'That is not a Tilaawah - Quran Codex class code.'; }
    };
    scanRaf = requestAnimationFrame(tick);
  } catch (e) { scanStop(); const m = d.querySelector('#scanMsg'); if (m) m.textContent = /Permission|NotAllowed/i.test(e.name + e.message) ? 'The camera is not allowed — allow it, or type the code instead.' : 'The camera could not start — type the code instead.'; }
}
async function clsJoined(cid, c, k) {
  Object.assign(CLS, { cid, sid: k.id, name: k.name, cname: c.name, teacher: c.teacher || '', sig: '', mdAt: 0 }); store.set('cls', CLS);
  opt.role = 'student'; store.set('opt', opt); roleUi();
  if (c.school) { try { setLook(fsO(await fsReq('kid', 'GET', `/schools/${c.school}`)), c.teacher); } catch (e) {} } else setLook(null);
  if (!(opt.student || '').trim()) { opt.student = k.name; store.set('opt', opt); const i = $('#optStudent'); if (i) i.value = k.name; }
  clsDlgClose(); clsRender(); clsPush(true); toast(`Welcome to ${c.name}, ${k.name}!`, 3500);
}
// another device of the same pupil: the pupil's own secret number lets this one in too
const PIN_P = (cid, sid) => `/tclasses/${cid}/students/${sid}/pin/p`;
function clsPinIn(cid, c, k) {
  clsDlg(`<h3>Hello ${clsEsc(k.name)}!</h3><p class="note">Type your <b>secret number</b> (4 numbers).</p>
    <input type="password" id="lkIn" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••" style="width:100%;letter-spacing:12px;font-size:30px;text-align:center"><p class="note err" id="lkErr"></p>
    <div class="row"><button class="btn" id="lkGo">Go</button><button class="btn alt" id="lkBack">Back</button></div>
    <p class="note">Forgotten it? Ask your teacher, or look on your other device: menu → Settings → your class → 📱 Use on another device.</p>`, (d) => {
    d.querySelector('#lkBack').onclick = () => clsFound(cid);
    const go = async () => { const pin = d.querySelector('#lkIn').value.replace(/\D/g, ''); if (pin.length !== 4) { d.querySelector('#lkErr').textContent = 'Your secret number has 4 numbers.'; return; }
      d.querySelector('#lkGo').disabled = true;
      try { const s = await fbTok('kid'), path = `/tclasses/${cid}/students/${k.id}`, now = fsO(await fsReq('kid', 'GET', path));
        if (now.dev === s.uid || String(now.devs || '').split(',').includes(s.uid)) return clsJoined(cid, c, k);
        await fsPatch('kid', `${path}/link/${s.uid}`, { pin });   // only allowed with the right number
        await fsPatch('kid', path, { devs: (now.devs || '') + ',' + s.uid }, 1); store.set('pinOk', cid + k.id); await clsJoined(cid, c, k);
      } catch (e) { d.querySelector('#lkGo').disabled = false; d.querySelector('#lkErr').textContent = e.code === 403 ? 'That is not the right number. Try again, or ask your teacher.' : e.message; } };
    d.querySelector('#lkGo').onclick = go; d.querySelector('#lkIn').onkeydown = (e) => { if (e.key === 'Enter') go(); }; setTimeout(() => { const i = d.querySelector('#lkIn'); if (i) i.focus(); }, 50);
  });
}
// choose (or change) the secret number; then() runs afterwards
function clsPinMake(cid, sid, then, again) {
  clsDlg(`<h3>🔑 ${again ? 'A new' : 'Choose your'} secret number</h3><p class="note">4 numbers that you will remember. You type it to use SchoolTilaawah on another phone, tablet or computer. Keep it secret!</p>
    <input type="text" id="pnIn" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1234" style="width:100%;letter-spacing:12px;font-size:30px;text-align:center"><p class="note err" id="pnErr"></p>
    <div class="row"><button class="btn" id="pnGo">Save</button></div>`, (d) => {
    const go = async () => { const pin = d.querySelector('#pnIn').value.replace(/\D/g, ''); if (pin.length !== 4) { d.querySelector('#pnErr').textContent = 'It needs 4 numbers.'; return; }
      try { await fsPatch('kid', PIN_P(cid, sid), { pin }); store.set('pinOk', cid + sid); toast(`Your secret number is ${pin} — remember it!`, 5000); then(); }
      catch (e) { d.querySelector('#pnErr').textContent = e.code === 403 ? 'Not allowed yet — ask your teacher to check the app is up to date.' : e.message; } };
    d.querySelector('#pnGo').onclick = go; d.querySelector('#pnIn').onkeydown = (e) => { if (e.key === 'Enter') go(); }; setTimeout(() => { const i = d.querySelector('#pnIn'); if (i) i.focus(); }, 50);
  });
}
// pupils who joined before secret numbers: asked once to choose one
let PIN_ASK = 0;
async function clsPinCheck() {
  if (PIN_ASK || !CLS.cid || !CLS.sid || opt.role !== 'student' || store.get('pinOk', '') === CLS.cid + CLS.sid) return; PIN_ASK = 1;
  try { await fsReq('kid', 'GET', PIN_P(CLS.cid, CLS.sid)); store.set('pinOk', CLS.cid + CLS.sid); }
  catch (e) { if (e.code === 404) clsPinMake(CLS.cid, CLS.sid, () => clsDlgClose()); }
}
// on the device already joined: shows the pupil's secret number for their other devices
async function clsLinkOut() {
  let pin = '';
  try { pin = fsO(await fsReq('kid', 'GET', PIN_P(CLS.cid, CLS.sid))).pin || ''; } catch (e) { if (e.code !== 404) { toast(e.message, 4000); return; } }
  if (!pin) return clsPinMake(CLS.cid, CLS.sid, () => clsLinkOut());
  clsDlg(`<h3>📱 Use on another device</h3><p class="note">On your other phone, tablet or computer: open SchoolTilaawah → <b>Join your class</b> → scan or type the class code → tap <b>${clsEsc(CLS.name)}</b> → type your secret number:</p>
    <p style="font:800 48px/1.2 system-ui,sans-serif;letter-spacing:14px;text-align:center;margin:10px 0">${clsEsc(pin)}</p><p class="note">Your reading on every device is added together.</p>
    <div class="row"><button class="btn" data-dlgx>Done</button><button class="btn alt" id="pnNew">Change it</button></div>`, (d) => { d.querySelector('#pnNew').onclick = () => clsPinMake(CLS.cid, CLS.sid, () => clsLinkOut(), 1); });
}
function clsTyped(first) {   // first: straight after "I'm a student"
  clsDlg(`${first ? WH_BACK : ''}<h3>${first ? 'Join your class' : 'Type the class code'}</h3><p class="note">${first ? 'Type the class code' : 'It is the 12 letters and numbers'} your teacher ${first ? 'gave you. It has 12 letters and numbers.' : 'gives you.'}</p><input type="text" id="cidIn" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Class code" placeholder="ABCD-EFGH-JKLM" style="width:100%;letter-spacing:2px">
    <p class="note err" id="cidErr"></p><div class="row"><button class="btn" id="cidGo">Next</button><button class="btn alt" data-dlgx>${first ? 'I’ll do this later' : 'Cancel'}</button></div>`, (d) => {
    const go = () => { const c = cidOf(d.querySelector('#cidIn').value); if (!c) { d.querySelector('#cidErr').textContent = 'That code is not complete — it has 12 letters and numbers.'; return; } clsFound(c); };
    d.querySelector('#cidGo').onclick = go; d.querySelector('#cidIn').onkeydown = (e) => { if (e.key === 'Enter') go(); }; if (first) d.querySelector('.whBk').onclick = () => roleAsk(true);
    if (!first || matchMedia('(hover:hover)').matches) setTimeout(() => { const i = d.querySelector('#cidIn'); if (i) i.focus(); }, 50);   // phones: the keyboard waits for a tap
  });
}
async function clsFound(cid) {
  const d = clsDlg(`<h3>Finding your class…</h3><p class="note" id="fMsg"></p><div class="row"><button class="btn alt" data-dlgx>Cancel</button></div>`);
  try {
    const c = fsO(await fsReq('kid', 'GET', `/tclasses/${cid}`)), kids = (await fsList('kid', `/tclasses/${cid}/students`)).filter((k) => !k.teacher).sort((a, b) => a.name.localeCompare(b.name));
    const me = FBS.kid && FBS.kid.uid, used = (k) => (k.dev || k.devs) && k.dev !== me;
    clsDlg(`<h3>${clsEsc(c.name)}</h3><p class="note">${c.teacher ? clsEsc(c.teacher) + ' · ' : ''}Tap your name.</p>
      <div class="nameList">${kids.map((k) => `<button class="nm${used(k) ? ' taken' : ''}" data-sid="${clsEsc(k.id)}">${clsEsc(k.name)}${used(k) ? '<small>🔑 tap if it is you, then type your secret number</small>' : ''}</button>`).join('') || '<p class="note">Your teacher has not added any names yet.</p>'}</div>
      <p class="note">Already using SchoolTilaawah on another device? Tap your name and type your secret number.</p><div class="row"><button class="btn alt" data-dlgx>Cancel</button></div>`, (d2) => {
      d2.querySelectorAll('.nm.taken').forEach((b) => b.onclick = () => clsPinIn(cid, c, kids.find((x) => x.id === b.dataset.sid)));
      d2.querySelectorAll('.nm:not(.taken)').forEach((b) => b.onclick = () => {
        const k = kids.find((x) => x.id === b.dataset.sid);
        clsDlg(`<h3>Are you ${clsEsc(k.name)}?</h3><p class="note">Only choose your own name. Your teacher can see who joined.</p><div class="row"><button class="btn" id="imMe">Yes, that's me</button><button class="btn alt" id="notMe">Back</button></div>`, (d3) => {
          d3.querySelector('#notMe').onclick = () => clsFound(cid);
          d3.querySelector('#imMe').onclick = async () => {
            try {
              const s = await fbTok('kid'); await fsPatch('kid', `/tclasses/${cid}/students/${k.id}`, { dev: s.uid }, 1);
              clsPinMake(cid, k.id, () => clsJoined(cid, c, k));
            } catch (e) { toast(e.code === 403 ? 'Someone has just taken that name — ask your teacher.' : e.message, 4000); clsFound(cid); }
          };
        });
      });
    });
  } catch (e) { const m = $('#fMsg'); if (m) m.textContent = e.code === 404 || e.code === 403 ? 'No class with that code — check it with your teacher.' : e.message; }
}
const fmtRd = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} <small>${h === 1 ? 'HR' : 'HRS'}</small>${h < 10 && r ? ` ${r} <small>min</small>` : ''}` : `${m} <small>min</small>`; };
const AVC = ['#e8f59a', '#ffe08a', '#d9f99d', '#f9a8d4', '#bbf7a0', '#a7f3c0', '#a5e4f7', '#fbcfe8', '#fef08a', '#c7d2fe'];
const medal = (n) => { const c = [['#f6c445', '#c98a14'], ['#d9dde3', '#8d949e'], ['#e0915a', '#a35a2a']][n - 1];
  return `<svg class="medal" viewBox="0 0 40 52" aria-label="${['Gold', 'Silver', 'Bronze'][n - 1]}"><path d="M9 1h8l5 16h-8z" fill="#3b5bdb"/><path d="M23 1h8l-5 16h-8z" fill="#e03131"/><path d="M14 1h3l5 16h-3zM26 1h-3l-5 16h3z" fill="#fff" opacity=".85"/>
    <circle cx="20" cy="33" r="15" fill="${c[1]}"/><circle cx="20" cy="33" r="12" fill="${c[0]}"/><text x="20" y="38.5" text-anchor="middle" font-size="15" font-weight="800" fill="${c[1]}">${n}</text></svg>`; };
const fruitImg = (k) => (k && /^[a-z]+$/.test(k) ? `<img class="av fr" src="img/fruit/${k}.png" alt="">` : '');   // a pupil's fruit from Fruitful Deeds
const lgDelB = (a, v, t) => `<button class="lgDel" data-${a}="${clsEsc(v)}" title="${clsEsc(t)}" aria-label="${clsEsc(t)}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const LG = { tab: 't', sv: 'c', sc: 'c', cl: '', ed: null };   // ed: set while a teacher's own league is drawn (their classes can be deleted from it)   // … and the class opened from the school league   // metric, school view (classes / pupils), scope (my class / whole school)
const lgTch = () => opt.role === 'teacher' && !!FBS.tch;   // teachers see every pupil of every class; pupils see the top 10
const lgEx = (c) => /^\s*ex[\s-]*(students?|pupils?)\b/i.test((c && c.name) || '');   // the Ex-Students group: only its class total shows to the rest of the madrasah
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-fwre]'); if (!b || !window.dayGoalReplay) return;   // today's fireworks again, from the league
  const sh = document.querySelector('.sheet.open, .sheet.on'); if (window.dayGoalReplay()) b.remove(); else toast('No fireworks to replay today — read for 15 minutes!'); });
const lgSaf = (c) => /safar\s*academy/i.test((c && c.name) || '');   // the Safar Academy class: hidden from the madrasah league; its members see only each other
const lgMeSaf = () => !!CLS.cid && lgSaf({ name: CLS.cname });
const lgMeEx = () => !lgTch() && !!CLS.cid && lgEx({ name: CLS.cname });   // an Ex-Students pupil: sees the classes table and their own members only
function lgTop(rows, n = 10) { if (lgTch() || rows.length <= n) return rows; const top = rows.slice(0, n), mi = rows.findIndex((r) => r.me); if (mi >= n) top.push({ ...rows[mi], gap: 1, pos: mi + 1 }); return top; }
function lgView(c, kids, me, at) {
  const m = monKey(), key = LG.tab === 'm' ? 'mem' : 'rd', joined = kids.filter((k) => k.dev);
  const ed = LG.ed && c.id && LG.ed.own.has(c.id), FF = RWT[LG.tab], GM = LG.tab === 'g' || FF, LQ = LG.tab === 'a' || LG.tab === 'i' || GM;
  const lqV = (k) => { let l = k.lq; try { if (typeof l === 'string') l = JSON.parse(l); } catch (e) { l = null; } const a = l && l.s ? l.s[LG.tab === 'a' ? 'ar' : 'is'] : null; return a ? a.p || 0 : 0; };
  const fw = (k) => k.fm === m ? [k.f30 || 0, k.f60 || 0, k.f120 || 0] : [0, 0, 0];
  const rows = kids.map((k) => ({ fw: fw(k), n: k.name, v: FF ? FF[1](k) : GM ? gmVal(k) : LQ ? lqV(k) : k.m === m ? (k[key] || 0) : 0, me: k.id === me, on: !!k.dev || !!ed, t: !!k.teacher, f: k.fruit, kid: k.id })).filter((r) => (r.on || r.v) && !(GM && r.t)).sort((a, b) => b.v - a.v || a.n.localeCompare(b.n));
  const ini = (n) => n.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase(), col = (n) => AVC[[...n].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % AVC.length];
  const when = new Date(at || Date.now()).toLocaleString(undefined, { weekday: 'long', month: 'long', day: '2-digit', hour: 'numeric', minute: '2-digit' });
  return `${c.msg ? `<div class="lgMsg"><p>${clsEsc(c.msg).replace(/\n/g, '<br>')}</p>${c.teacher ? `<p class="by">${clsEsc(c.teacher)}</p>` : ''}<p class="dt">${new Date(c.msgT || Date.now()).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p></div><hr class="lgHr">` : ''}
    <div class="lgTitle"><h2>${(schLook() || {}).logo ? `<img class="lgLogo" src="${clsEsc(schLook().logo)}" alt="">` : ''}${clsEsc(c.name)}</h2><span class="cnt"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M12 9v4M12 13l-6 4M12 13l6 4" stroke="currentColor" stroke-width="2" fill="none"/></svg>${joined.length}</span></div>
    <p class="lgUpd"><b>Last updated:</b> ${clsEsc(when)} <span>(local time)</span>${FF ? ' · best scores ever' : ` · ${monName(m)}, starts again on ${nextMon(m)}`}</p>
    <div class="lgTot"><span>Class total this month</span><b>${fmtRd(kids.reduce((a, k) => a + (k.m === m ? k.rd || 0 : 0), 0))}</b><b>${kids.reduce((a, k) => a + (k.m === m ? k.mem || 0 : 0), 0)} <small>āyāt memorised</small></b></div>
    <div class="lgTabs"><button data-lt="t" class="${LG.tab === 't' ? 'on' : ''}">Reading time</button><button data-lt="m" class="${LG.tab === 'm' ? 'on' : ''}">Memorised</button><button data-lt="a" class="${LG.tab === 'a' ? 'on' : ''}">🔤 Arabic</button><button data-lt="i" class="${LG.tab === 'i' ? 'on' : ''}">🕌 Islamic Studies</button><button data-lt="g" class="${LG.tab === 'g' ? 'on' : ''}">🎮 Games</button>${Object.keys(RWT).map((t) => `<button data-lt="${t}" class="${LG.tab === t ? 'on' : ''}">${RWT[t][0]}</button>`).join('')}<button data-lt="p" class="${LG.tab === 'p' ? 'on' : ''}">🌱 Progress</button></div>
    ${FF ? `<p class="note">${FF[0].slice(3)}: ${FF[3]}. It never starts again.</p>` : GM ? "<p class=\"note\">Qur'an Games: each pupil's best scores this month in Next Āyah Race, Which Surah? and Missing Word, added together.</p>" : LQ ? `<p class="note">${LG.tab === 'a' ? 'Arabic' : 'Islamic Studies'} points: one for each right answer in the topics, since they started.</p>` : ''}
    ${window.dayGoalToday && window.dayGoalToday() ? `<button class="btn fwAgain" data-fwre="1">🎆 Watch today's fireworks again <small>(${clsEsc(window.dayGoalToday())} of reading)</small></button>` : ''}
    ${LG.tab === 'p' ? lgProgress(kids, me, ed, ini, col) : `<table class="lgT fwT"><colgroup><col class="cP"><col><col class="cF"><col class="cF"><col class="cF"><col class="cV"></colgroup><thead><tr><th>Pos</th><th>Name</th><th class="fwH" title="Fireworks for 30 minutes of reading in a day, this month"><i>🎆</i>30m</th><th class="fwH" title="Fireworks for 1 hour of reading in a day, this month"><i>🎆</i>1h</th><th class="fwH" title="Fireworks for 2 hours of reading in a day, this month"><i>🦸</i>2h</th><th>${LG.tab === 't' ? 'Time' : LQ ? 'Points' : 'Āyāt'}</th></tr></thead><tbody>
    ${(() => {   // teachers in the league sit at the top with their time, as an example; 1st, 2nd and 3rd always go to pupils
      const pupils = lgTop(rows.filter((r) => !r.t)), T = rows.filter((r) => r.t);
      const tr = (i) => i === 0 ? T.map((t) => `<tr class="tchRow${t.me ? ' me' : ''}"><td class="pos"></td><td class="who">${fruitImg(t.f) || `<span class="av" style="background:${col(t.n)}">${clsEsc(ini(t.n))}</span>`}<span class="nm">${clsEsc(t.n)}${t.me ? ' <span class="you">(you)</span>' : ''} <span class="tchB">teacher</span></span></td>${fwC(t)}<td class="v">${LG.tab === 't' ? fmtRd(t.v) : `${t.v} <small>${FF ? FF[2] : LQ ? 'pts' : 'āyāt'}</small>`}</td></tr>`).join('') : '';
      const tg = () => '';
      const fwC = (r) => (r.fw || [0, 0, 0]).map((n) => `<td class="fw${n ? ' on' : ''}">${n || '·'}</td>`).join('');
      if (!pupils.length) return T.length ? tr(0) : '<tr><td colspan="6" class="note">Nobody yet this month.</td></tr>';
      return pupils.map((r, i) => `${r.gap ? '<tr class="gap"><td colspan="6">⋯</td></tr>' : ''}${tr(i)}<tr class="${r.me ? 'me' : ''}"><td class="pos">${r.pos || (i < 3 && r.v ? medal(i + 1) : i + 1)}</td><td class="who">${fruitImg(r.f) || `<span class="av" style="background:${col(r.n)}">${clsEsc(ini(r.n))}</span>`}<span class="nm">${clsEsc(r.n)}${r.me ? ' <span class="you">(you)</span>' : ''}${r.t ? ' <span class="tBadge">teacher</span>' : ''}</span>${ed && !r.t ? lgDelB('dk', c.id + '|' + r.kid + '|' + r.n, 'Delete ' + r.n) : ''}</td>
      ${fwC(r)}<td class="v">${LG.tab === 't' ? fmtRd(r.v) : `${r.v} <small>${FF ? FF[2] : LQ ? 'pts' : 'āyāt'}</small>`}${tg(i)}</td></tr>`).join('');
    })()}</tbody></table>`}`;
}
// the Progress board: effort this week against last week, so a pupil who reads more than before is seen, however they rank
function lgProgress(kids, me, ed, ini, col) {
  const w = wkKey(), pw = wkKey(1);
  const thisW = (k) => k.w === w ? (k.wrd || 0) : 0, lastW = (k) => k.w === pw ? (k.wrd || 0) : k.pw === pw ? (k.pwrd || 0) : 0;
  const rows = kids.filter((k) => (k.dev || ed) && !k.teacher).map((k) => { const a = thisW(k), b = lastW(k); return { n: k.name, f: k.fruit, me: k.id === me, a, b, d: a - b }; })
    .filter((r) => r.a || r.b).sort((x, y) => y.d - x.d || y.a - x.a || x.n.localeCompare(y.n));
  const up = rows.filter((r) => r.d > 0).length;
  if (!lgTch()) {   // pupils see only their own progress — everyone else's stays private
    const r = rows.find((x) => x.me) || { a: 0, b: 0, d: 0 };
    return `<p class="note lgPN">Your reading this week against last week. Only you (and your teacher) can see this.</p>
    <table class="lgT lgPT"><thead><tr><th></th><th>Name</th><th>Last week</th><th>This week</th><th>Change</th></tr></thead><tbody>${r.a || r.b ? `<tr class="me"><td class="pos">${r.d > 0 ? '🌱' : ''}</td><td class="who"><span class="nm">You</span></td><td class="pw">${fmtRd(r.b)}</td><td class="pw">${fmtRd(r.a)}</td><td class="pd ${r.d > 0 ? 'up' : r.d < 0 ? 'dn' : ''}">${r.d > 0 ? '▲ +' + fmtRd(r.d) : r.d < 0 ? '▼ ' + fmtRd(-r.d) : '='}</td></tr>` : '<tr><td colspan="5" class="note">No reading yet this week or last.</td></tr>'}</tbody></table>
    ${r.d > 0 ? '<p class="note lgPN">🌱 Well done — you are reading more than last week!</p>' : '<p class="note lgPN">Read a little more than last week to see your 🌱 grow.</p>'}`;
  }
  const body = rows.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td class="pos">${i < 3 && r.d > 0 ? ['🏅', '🥈', '🥉'][i] : r.d > 0 ? '🌱' : ''}</td>
      <td class="who">${fruitImg(r.f) || `<span class="av" style="background:${col(r.n)}">${clsEsc(ini(r.n))}</span>`}<span class="nm">${clsEsc(r.n)}${r.me ? ' <span class="you">(you)</span>' : ''}</span></td>
      <td class="pw">${fmtRd(r.b)}</td><td class="pw">${fmtRd(r.a)}</td><td class="pd ${r.d > 0 ? 'up' : r.d < 0 ? 'dn' : ''}">${r.d > 0 ? '▲ +' + fmtRd(r.d) : r.d < 0 ? '▼ ' + fmtRd(-r.d) : '='}</td></tr>`).join('');
  return `<p class="note lgPN">This week against last week — everyone who reads more than last week moves up here. ${up ? `<b>${up} reading more</b> this week.` : ''}</p>
    <table class="lgT lgPT"><thead><tr><th></th><th>Name</th><th>Last week</th><th>This week</th><th>Change</th></tr></thead><tbody>${body || '<tr><td colspan="5" class="note">No reading yet this week or last.</td></tr>'}</tbody></table>`;
}
function lgWire(el, again) { LG.again = again;
  el.querySelectorAll('[data-dk],[data-dc]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); const ED = LG.edW; if (!ED) return; if (b.dataset.dk) { const [cid, kid, ...n] = b.dataset.dk.split('|'); lgDelKid(ED, cid, kid, n.join('|')); } else { const [cid, ...n] = b.dataset.dc.split('|'); lgDelCls(ED, cid, n.join('|')); } }); el.querySelectorAll('[data-lt],[data-sv],[data-sc],[data-cl],[data-clx]').forEach((b) => b.onclick = () => { if (b.dataset.lt) LG.tab = b.dataset.lt; if (b.dataset.sv) { LG.sv = b.dataset.sv; LG.cl = ''; } if (b.dataset.sc) { LG.sc = b.dataset.sc; LG.cl = ''; } if (b.dataset.cl) LG.cl = b.dataset.cl; if (b.dataset.clx) LG.cl = ''; again(); if (b.dataset.cl || b.dataset.clx) { const t = el.closest('#lgOv') || el; t.scrollTop = 0; } }); }
// (teacher) delete a pupil or a whole class from the league, after confirming
function lgSure(title, msg, yes, go) {
  clsDlg(`<h3>${clsEsc(title)}</h3><p class="note">${msg}</p><p class="note err" id="lgSErr"></p><div class="row"><button class="btn danger" id="lgSYes">${clsEsc(yes)}</button><button class="btn alt" data-dlgx>Cancel</button></div>`, (d) => {
    d.querySelector('#lgSYes').onclick = async () => { const b = d.querySelector('#lgSYes'); b.disabled = true; b.textContent = 'Deleting…'; try { await go(); clsDlgClose(); } catch (e) { b.disabled = false; b.textContent = yes; d.querySelector('#lgSErr').textContent = e.message; } };
  });
}
function lgDelKid(ED, cid, kid, name) {
  const c = (TC.cls || []).find((x) => x.id === cid) || {};
  lgSure(`Delete ${name}?`, `${clsEsc(name)} will be removed from <b>${clsEsc(c.name || 'the class')}</b> and from the league. Their phone leaves the class. This cannot be undone.`, 'Delete', async () => {
    await fsReq('tch', 'DELETE', `/tclasses/${cid}/students/${kid}`).catch((e) => { if (e.code !== 404) throw e; });
    if (TC.cur && TC.cur.id === cid) TC.kids = (TC.kids || []).filter((k) => k.id !== kid);
    if (ED.S) for (const x of ED.S.cls || []) if (x.id === cid && x.kids) x.kids = x.kids.filter((k) => k.id !== kid);
    toast(`${name} deleted.`); ED.redraw();
  });
}
function lgDelCls(ED, cid, name) {
  lgSure(`Delete the class ${name}?`, `This deletes <b>${clsEsc(name)}</b>, every pupil in it, its QR code and its league, for everyone. This cannot be undone.`, 'Delete the class', async () => {
    const del = (p) => fsReq('tch', 'DELETE', p).catch((e) => { if (e.code !== 404) throw e; });
    for (const k of await fsList('tch', `/tclasses/${cid}/students`)) await del(`/tclasses/${cid}/students/${k.id}`);
    const c = (TC.cls || []).find((x) => x.id === cid) || {}; if (c.school || TC.sid) await del(`/schools/${c.school || TC.sid}/classes/${cid}`);
    await del(`/tclasses/${cid}`);
    TC.cls = (TC.cls || []).filter((x) => x.id !== cid); ED.own.delete(cid);
    if (ED.S && ED.S.cls) ED.S.cls = ED.S.cls.filter((x) => x.id !== cid);
    if (LG.cl === cid) LG.cl = '';
    toast(`${name} deleted.`);
    if (TC.cur && TC.cur.id === cid) { TC.cur = null; tchRender(); } else ED.redraw();
  });
}
// --- the whole-school league: every class linked to the school (yours and other teachers') ---
// To stay inside Firestore's free daily reads, the whole-madrasah league is built from totals per class (Firestore
// adds them up: one read per class, however many pupils) and kept for 30 minutes; every pupil's own line is only
// read when someone opens the Pupils view or a class, and is then kept for 6 hours.
const LG_CLS_TTL = 5 * 60000, LG_KIDS_TTL = 10 * 60000;   // the madrasah league: class totals every 5 minutes, every pupil's line (Top 10, Ex-Students, teachers' view) every 10
async function fsAgg(k, cid, field, op, val, aggs) {
  const r = await fsReq(k, 'POST', `/tclasses/${cid}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: 'students' }],
    where: { fieldFilter: { field: { fieldPath: field }, op, value: { stringValue: val } } } }, aggregations: aggs } });
  const f = ((Array.isArray(r) ? r[0] : r) || {}).result; const a = (f && f.aggregateFields) || {}, o = {};
  for (const x in a) o[x] = +(a[x].integerValue != null ? a[x].integerValue : a[x].doubleValue || 0) || 0; return o;
}
const fsSum = (x) => ({ alias: x, sum: { field: { fieldPath: x } } });
async function schFetch(k, sid, want = {}) {
  const S = want.S || { k, sid }, now = Date.now();
  if (!S.sch || now - (S.lat || 0) > 864e5 || want.force) { S.sch = fsO(await fsReq(k, 'GET', `/schools/${sid}`)); S.lat = now; }
  if (!S.cls || now - (S.at || 0) > LG_CLS_TTL || want.force) {
    const m = monKey(), cls = await fsList(k, `/schools/${sid}/classes`), old = new Map((S.cls || []).map((c) => [c.id, c]));
    S.cls = await Promise.all(cls.map(async (c) => {
      let agg = { rd: 0, mem: 0, n: 0 }, kids = null;
      try { const [t, n] = await Promise.all([fsAgg(k, c.id, 'm', 'EQUAL', m, [fsSum('rd'), fsSum('mem')]), fsAgg(k, c.id, 'dev', 'NOT_EQUAL', '', [{ alias: 'n', count: {} }])]); agg = { ...t, n: n.n || 0 }; }
      catch (e) {   // Firestore refused the sum (e.g. its index is missing): read the pupils and add them up here instead
        try { kids = await fsList(k, `/tclasses/${c.id}/students`); agg = kids.reduce((a, x) => { if (x.m === m) { a.rd += x.rd || 0; a.mem += x.mem || 0; } if (x.dev) a.n++; return a; }, { rd: 0, mem: 0, n: 0 }); } catch (e2) {} }
      const o = old.get(c.id); return { ...c, agg, kids: kids || (o && o.kids) }; }));
    S.at = now;
  }
  if (want.kids && (!S.kat || now - S.kat > LG_KIDS_TTL || want.force || S.cls.some((c) => !c.kids))) {
    await Promise.all(S.cls.map(async (c) => { try { c.kids = await fsList(k, `/tclasses/${c.id}/students`); } catch (e) { c.kids = c.kids || []; } }));
    S.kat = now;
  }
  return S;
}
// loads what a view needs in the background, then draws again
function schEnsure(S, kids) {
  if (S._busy) return; Object.defineProperty(S, '_busy', { value: true, writable: true, enumerable: false, configurable: true });
  schFetch(S.k, S.sid, { S, kids }).then(() => { S.err = ''; }).catch((e) => { S.err = e.message; })
    .finally(() => { S._busy = false; if (S.k === 'kid') { const L = store.get('lgCache', null); if (L && L.S && L.S.sid === S.sid) { L.S = S; store.set('lgCache', L); } } if (LG.again) LG.again(); });
}
function schView(S, myCid, mySid) {
  // only your own class shows its pupils; every other class shows just its class total
  const own = (id) => !!id && (lgTch() || id === myCid || (LG.ed && LG.ed.own && LG.ed.own.has(id)) || ((TC && TC.cls) || []).some((c) => c.id === id && c.owner === TC.uid));
  if (LG.cl && !own(LG.cl)) LG.cl = '';
  if (LG.sv !== 'p' || lgMeEx()) LG.sv = 'c';
  const wait = (t) => `<p class="note" style="text-align:center;margin:12vh 0">${S.err ? clsEsc(S.err) : t}</p>`;
  if (!S.cls || Date.now() - (S.at || 0) > LG_CLS_TTL) { schEnsure(S, false); if (!S.cls) return wait('Loading the madrasah league…'); }
  if (!S.sch) { schEnsure(S, false); return wait('Loading the madrasah…'); }
  if ((LG.cl || LG.sv === 'p') && (S.cls.some((c) => !c.kids) || Date.now() - (S.kat || 0) > LG_KIDS_TTL)) { schEnsure(S, true); if (S.cls.some((c) => !c.kids)) return wait('Loading the pupils…'); }
  if (LG.cl) {   // one class of the madrasah, pupil by pupil
    const c = S.cls.find((x) => x.id === LG.cl);
    if (c) return `<div class="lgTabs"><button data-clx="1">← ${clsEsc(ourNm(S.sch.name) || 'All classes')}</button></div>` + lgView({ ...c, msg: c.id === myCid ? (store.get('lgCache', {}).c || {}).msg : '' }, c.kids, c.id === myCid ? mySid : '', S.at);
    LG.cl = '';
  }
  if (LG.tab === 'a' || LG.tab === 'i' || LG.tab === 'g' || RWT[LG.tab]) LG.tab = 't';
  const m = monKey(), key = LG.tab === 'm' ? 'mem' : 'rd', val = (k) => (k.m === m ? (k[key] || 0) : 0), byC = LG.sv === 'c';
  S = { ...S, cls: S.cls.filter((c) => (!c.hid || lgTch() || c.id === myCid) && (lgSaf(c) ? c.id === myCid : !lgMeSaf())) };   // classes a teacher has hidden; Safar Academy (seen only by its own members, who see only it)
  const rows = byC
    ? S.cls.map((c) => { const hidT = c.hid && lgTch(); const j = c.kids ? c.kids.filter((k) => k.dev) : { length: (c.agg && c.agg.n) || 0 }, tot = c.kids ? c.kids.reduce((a, k) => a + val(k), 0) : ((c.agg && c.agg[key]) || 0), avg = j.length ? Math.round(tot / j.length) : 0; return { id: c.id, own: !!(LG.ed && LG.ed.own.has(c.id)), n: c.name + (hidT ? ' (hidden from pupils)' : ''), sub: `${c.teacher ? c.teacher + ' · ' : ''}${j.length} pupil${j.length === 1 ? '' : 's'}${j.length ? ' · ' + (LG.tab === 't' ? fmtRd(avg).replace(/<[^>]+>/g, '') : avg + ' āyāt') + ' each' : ''}`, v: tot, me: c.id === myCid }; })
    : S.cls.filter((c) => !lgEx(c) || lgTch() || c.id === myCid).flatMap((c) => c.kids.filter((k) => !k.teacher && (k.dev || val(k))).map((k) => ({ n: k.name, sub: c.name, v: val(k), me: c.id === myCid && k.id === mySid, f: k.fruit, dk: LG.ed && LG.ed.own.has(c.id) ? c.id + '|' + k.id + '|' + k.name : '' })));
  rows.sort((a, b) => b.v - a.v || a.n.localeCompare(b.n));
  const show = byC ? rows : lgTop(rows);
  const pupils = S.cls.reduce((a, c) => a + (c.kids ? c.kids.filter((k) => k.dev).length : (c.agg && c.agg.n) || 0), 0);
  const ini = (n) => n.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase(), col = (n) => AVC[[...n].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % AVC.length];
  const when = new Date(S.at || Date.now()).toLocaleString(undefined, { weekday: 'long', month: 'long', day: '2-digit', hour: 'numeric', minute: '2-digit' });
  return `<div class="lgTitle"><h2>${ourLogo(S.sch).logo ? `<img class="lgLogo" src="${clsEsc(S.sch.logo)}" alt="">` : ''}${clsEsc(ourNm(S.sch.name) || 'Whole school')}</h2><span class="cnt"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M12 9v4M12 13l-6 4M12 13l6 4" stroke="currentColor" stroke-width="2" fill="none"/></svg>${pupils}</span></div>
    <p class="lgUpd"><b>Last updated:</b> ${clsEsc(when)} <span>(local time)</span> · ${S.cls.length} classes · ${monName(m)}, starts again on ${nextMon(m)}</p>
    
    ${lgMeEx() ? '' : `<div class="lgTabs sm"><button data-sv="c" class="${byC ? 'on' : ''}">Classes</button><button data-sv="p" class="${byC ? '' : 'on'}">${lgTch() ? 'All pupils' : 'Top 10 pupils'}</button></div>`}
    <div class="lgTabs sm"><button data-lt="t" class="${LG.tab === 't' ? 'on' : ''}">Reading time</button><button data-lt="m" class="${LG.tab === 'm' ? 'on' : ''}">Memorised</button></div>
    <table class="lgT"><thead><tr><th>Pos</th><th>${byC ? 'Class' : 'Name'}</th><th>${byC ? (LG.tab === 't' ? 'Class total' : 'Class total') : LG.tab === 't' ? 'Time' : 'Āyāt'}</th></tr></thead><tbody>
    ${show.map((r, i) => `${r.gap ? '<tr class="gap"><td colspan="3">⋯</td></tr>' : ''}<tr class="${r.me ? 'me' : ''}${r.id && own(r.id) ? ' clk' : ''}"${r.id && own(r.id) ? ` data-cl="${clsEsc(r.id)}" title="See the pupils"` : ''}><td class="pos">${r.pos || (i < 3 && r.v ? medal(i + 1) : i + 1)}</td><td class="who">${fruitImg(r.f) || `<span class="av" style="background:${col(r.n)}">${clsEsc(ini(r.n))}</span>`}<span class="nm">${clsEsc(r.n)}${r.me ? ` <span class="you">(${byC ? 'your class' : 'you'})</span>` : ''}<small class="sub">${clsEsc(r.sub || '')}</small></span>${r.own ? lgDelB('dc', r.id + '|' + r.n, 'Delete the class ' + r.n) : ''}${r.dk ? lgDelB('dk', r.dk, 'Delete ' + r.n) : ''}${r.id ? '<span class="chev">›</span>' : ''}</td>
      <td class="v">${LG.tab === 't' ? fmtRd(r.v) : `${r.v} <small>āyāt</small>`}</td></tr>`).join('') || '<tr><td colspan="3" class="note">Nobody yet this month.</td></tr>'}</tbody></table>
    ${byC ? `<p class="note">Classes are ranked by their total for the month — everyone in the class added together. Under each class is the average for each pupil. ${lgTch() ? 'Tap any class to see its pupils.' : 'Tap your own class to see its top 10.'}</p>` : `<p class="note">${lgTch() ? 'Every pupil in the madrasah, ranked for the month.' : 'The 10 pupils who have read or memorised the most in the whole madrasah this month.'}</p>`}`;
}
function lgAny(L, me) {
  const sc = L.S ? `<div class="lgTabs lgScope"><button data-sc="c" class="${LG.sc !== 's' ? 'on' : ''}">My class</button><button data-sc="s" class="${LG.sc === 's' ? 'on' : ''}">Whole school</button></div>` : '';
  return sc + (L.S && LG.sc === 's' ? schView(L.S, CLS.cid, me) : lgView(L.c, L.kids, me, L.at));
}
async function lgFetch(force) {
  const C0 = store.get('lgCache', null);
  if (!force && C0 && C0.c && C0.cid === CLS.cid && Date.now() - (C0.at || 0) < 120000) return C0;   // just looked: no need to read again
  await clsPush(true);
  const c = fsO(await fsReq('kid', 'GET', `/tclasses/${CLS.cid}`)), kids = await fsList('kid', `/tclasses/${CLS.cid}/students`);
  const L = { cid: CLS.cid, c, kids, at: Date.now() };
  if (c.school) {
    const S = C0 && C0.S && C0.S.sid === c.school ? C0.S : { k: 'kid', sid: c.school };
    if (force) { S.at = 0; S.kat = 0; }
    try { if (!S.sch || Date.now() - (S.lat || 0) > 864e5) { S.sch = fsO(await fsReq('kid', 'GET', `/schools/${c.school}`)); S.lat = Date.now(); } setLook(S.sch, c.teacher); } catch (e) {}   // name and logo: once a day; the madrasah league loads when it is opened
    L.S = S;
  }
  store.set('lgCache', L); if (c.name && c.name !== CLS.cname) { CLS.cname = c.name; store.set('cls', CLS); } return L;
}
async function showLeague(force) { showLeague.force = force === true;
  const b = $('#lgBox'); if (!b) return;
  if (!fbOn()) { b.innerHTML = '<p class="note">The class league is not set up yet.</p>'; return; }
  if (!CLS.cid) { b.innerHTML = `<p class="note">Join your class to see the league: type the class code your teacher gives you.</p><div class="row"><button class="btn" id="lgJoin">Join a class</button></div>`; $('#lgJoin').onclick = () => clsTyped(); return; }
  const draw = (L, note) => { b.innerHTML = `<div class="lgv">${lgAny(L, CLS.sid)}</div>${note ? `<p class="note">${clsEsc(note)}</p>` : ''}<div class="row"><button class="btn alt" id="lgRef">Refresh</button></div>`; lgWire(b, () => draw(L, note)); $('#lgRef').onclick = () => showLeague(true); };
  const C = store.get('lgCache', null); if (C && C.c) draw(C, 'Updating…'); else b.innerHTML = '<p class="note">Loading the league…</p>';
  try { draw(await lgFetch(showLeague.force)); } catch (e) { if (C && C.c) draw(C, 'Could not update — ' + e.message); else { b.innerHTML = `<p class="note">${clsEsc(e.message)}</p><div class="row"><button class="btn alt" id="lgRef">Try again</button></div>`; $('#lgRef').onclick = showLeague; } }
}
async function weekTop() {
  if (EDITION !== 'school' || !fbOn() || !CLS.cid || opt.role !== 'student' || !window.Celebrate) return false;
  const lw = wkKey(1); if (store.get('wkSeen', '') === lw) return false;
  let L; try { L = await lgFetch(); } catch (e) { return false; }
  store.set('wkSeen', lw); if (!L.S) return false;
  const v = (k) => (k.w === lw ? k.wrd || 0 : k.pw === lw ? k.pwrd || 0 : 0);
  let cls; try { cls = (await fsList('kid', `/schools/${L.S.sid}/classes`)).filter((c) => !c.hid); } catch (e) { return false; }
  const tot = (await Promise.all(cls.map(async (c) => { try { const [a, b] = await Promise.all([fsAgg('kid', c.id, 'w', 'EQUAL', lw, [fsSum('wrd')]), fsAgg('kid', c.id, 'pw', 'EQUAL', lw, [fsSum('pwrd')])]); return { c, t: (a.wrd || 0) + (b.pwrd || 0) }; }
    catch (e) { try { const ks = await fsList('kid', `/tclasses/${c.id}/students`); return { c, t: ks.reduce((n, k) => n + (k.w === lw ? k.wrd || 0 : k.pw === lw ? k.pwrd || 0 : 0), 0) }; } catch (e2) { return { c, t: 0 }; } } }))).sort((a, b) => b.t - a.t);
  if (!tot.length || !tot[0].t || tot[0].c.id !== CLS.cid) return false;
  const c = { ...tot[0].c, kids: L.kids }, top = c.kids.filter((k) => v(k) > 0).sort((a, b) => v(b) - v(a)).slice(0, 3).map((k) => k.name), time = fmtRd(tot[0].t).replace(/<[^>]+>/g, '');
  return new Promise((done) => Celebrate.show('week', { cls: c.name, names: top, name: c.name, top: `Top class of the week – ${c.name}`, title: 'Top class of the week!',
    line: `${c.name} read for ${time} last week${top.length ? ' · ' + top.map((n, i) => ['1st', '2nd', '3rd'][i] + ' ' + n).join(', ') : ''}`, onClose: () => done(true) }));
}
function schoolScreen() {          // tapping the madrasah's logo: the whole-madrasah league, classes first
  if (!fbOn()) return;
  LG.sc = 's'; LG.sv = 'c'; LG.cl = '';
  if (CLS.cid && opt.role !== 'teacher') return leagueScreen(true);
  const L = schLook(); if (!L || !L.id || !FBS.tch) return;
  let ov = $('#lgOv'); if (!ov) { ov = document.createElement('div'); ov.id = 'lgOv'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="lgBar"><button class="lgBack" aria-label="Back">‹</button><h1>League</h1></div><div class="lgv" id="lgOvBody"><p class="note" style="text-align:center;margin-top:30vh">Loading the league…</p></div>`;
  ov.classList.add('open'); ov.querySelector('.lgBack').onclick = () => ov.classList.remove('open');
  const body = $('#lgOvBody'), mine = tchIn(), sid = store.get('tchSch', '') || L.id;   // the madrasah the Teacher page found (it may have been made again)
  const draw = (S) => { try { const me = (Array.isArray(mine) ? mine : []).find((t) => (S.cls || []).some((c) => c.id === t.cid && LG.cl === c.id)); body.innerHTML = schView(S, me ? me.cid : '', me ? me.sid : ''); lgWire(body, () => draw(S)); }
    catch (e) { body.innerHTML = `<p class="note" style="text-align:center;margin-top:20vh">The madrasah league couldn't be shown: ${clsEsc(e.message || String(e))}</p><div class="row" style="justify-content:center"><button class="btn" id="lgRetry">Try again</button></div>`; $('#lgRetry').onclick = () => { schoolScreen.S = null; schoolScreen(); }; } };
  const S = (schoolScreen.S && schoolScreen.S.sid === sid) ? schoolScreen.S : (schoolScreen.S = { k: 'tch', sid });
  tchPush(true).then(() => { S.at = 0; S.kat = 0; draw(S); }, () => {}); draw(S);
}
// items from the teacher's plan, grouped by their label (Hifdth mode: "New juz · Juz 28", "Old hifdh · Juz 30 · 1st half" …)
function rvGroups(items) {
  const out = [];
  (items || []).forEach((x) => { const lab = x[3] || ''; const g = lab && out.length && out[out.length - 1].lab === lab ? out[out.length - 1] : null; if (g) g.its.push(x); else out.push({ lab, its: [x] }); });
  return out;
}
const rvRange = (its) => { const one = (x) => `${NAMES[x[0] - 1]}${x[1] === 1 && x[2] >= VC[x[0] - 1] ? '' : ` ${x[1]}–${x[2]}`}`; const f = its[0], l = its[its.length - 1]; return its.length === 1 ? one(f) : f[0] === l[0] ? `${NAMES[f[0] - 1]} ${f[1]}–${l[2]}` : `${one(f)} to ${one(l)}`; };
// today's revision from the pupil's plan in Fruitful Deeds: once a day, after the report card and the league
function psRevToday() {
  const R = PS && PS.rv; if (!R || !Array.isArray(R.d) || !R.d.length) return null;
  const n = R.d.length, ep = Date.UTC(2026, 0, 5), now = new Date(), day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - ep) / 864e5);
  const i = ((day % n) + n) % n; return { i, n, items: R.d[i] || [] };
}
async function revReminder(force) {
  if (EDITION !== 'school' || (!force && (opt.role !== 'student' || !CLS.cid))) return;
  if (!force && store.get('rvDay', '') === today()) return;
  try { await psLoad(); } catch (e) {}
  const T = psRevToday(); if (!T || !T.items.length) return; store.set('rvDay', today());
  const lab = (x) => `${NAMES[x[0] - 1]}${x[1] === 1 && x[2] >= VC[x[0] - 1] ? '' : ` <small>āyāt ${x[1]}–${x[2]}</small>`}`;
  let ov = $('#rvOv'); if (!ov) { ov = document.createElement('div'); ov.id = 'rvOv'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="rvC"><div class="rvH"><h2>Start revision</h2><span>Day ${T.i + 1} of ${T.n} · from your teacher's plan</span></div>
    <ol>${T.items.some((x) => x[3]) ? rvGroups(T.items).map((g) => `<li><span class="ar" lang="ar">${clsEsc(AR[g.its[0][0] - 1] || '')}</span><span><b>${clsEsc(g.lab || '')}</b><br><small>${clsEsc(rvRange(g.its))}</small></span></li>`).join('') : T.items.map((x) => `<li><span class="ar" lang="ar">${clsEsc(AR[x[0] - 1] || '')}</span><span>${lab(x)}</span></li>`).join('')}</ol>
    <div class="row"><button class="btn" id="rvGo">Start</button><button class="btn alt" id="rvLater">Later</button></div></div>`;
  ov.classList.add('open');
  const close = () => ov.classList.remove('open');
  $('#rvLater').onclick = close; ov.onclick = (e) => { if (e.target === ov) close(); };
  $('#rvGo').onclick = () => { close(); const [s2, a] = T.items[0]; const k = W.findIndex((w) => w.s === s2 && w.a >= (a || 1)); if (k < 0) return; page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); toast(`Revision: ${NAMES[s2 - 1]} ${a || 1}`); };
}
function leagueScreen(school) {          // full screen, straight after the report card (or the whole madrasah, from its logo)
  if (!school) { LG.sc = 'c'; LG.cl = ''; }
  let ov = $('#lgOv'); if (!ov) { ov = document.createElement('div'); ov.id = 'lgOv'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="lgBar"><button class="lgBack" aria-label="Back">‹</button><h1>League</h1></div><div class="lgv" id="lgOvBody"></div>`;
  ov.classList.add('open'); const lgClose = () => { ov.classList.remove('open'); const f = LG.after; LG.after = null; if (f) f(); }; ov.querySelector('.lgBack').onclick = lgClose;
  const body = $('#lgOvBody'), draw = (L, note) => { body.innerHTML = lgAny(L, CLS.sid) + (note ? `<p class="note">${clsEsc(note)}</p>` : '') + `<div class="row" style="justify-content:center"><button class="btn" id="lgGo">Continue reading</button></div>`; lgWire(body, () => draw(L, note)); $('#lgGo').onclick = lgClose; };
  const C = store.get('lgCache', null); if (C && C.c) draw(C, 'Updating…'); else body.innerHTML = '<p class="note" style="text-align:center;margin-top:30vh">Loading the league…</p>';
  lgFetch().then((L) => { if (ov.classList.contains('open')) draw(L); }).catch((e) => { if (!ov.classList.contains('open')) return; if (C && C.c) draw(C, 'Offline — showing the last league.'); else lgClose(); });
}

// --- each madrasah's own look: its logo and name (and report-card stamp) on this phone ---
// Students get it from their class's school; a teacher from the school they have chosen. Ordinary users have none.
function schLook() { const L = EDITION === 'school' ? store.get('schLook', null) : null; if (L && L.name) L.name = ourNm(L.name); return L && ourLogo(L); }
function applySchool() {
  const L = schLook(), logo = (L && L.logo) || '';
  document.body.classList.toggle('hasLogo', !!logo);
  const light = logo === window.SCHOOL.logo ? window.SCHOOL.logoLight : logo, url = (u) => (u ? `url("${new URL(u, location.href).href}")` : 'none');   // white letters on dark backgrounds
  document.documentElement.style.setProperty('--schLogo', url(logo)); document.documentElement.style.setProperty('--schLogoLight', url(light));
  document.querySelectorAll('h3.schH img').forEach((i) => { if (logo) i.src = logo; else i.removeAttribute('src'); });
  document.querySelectorAll('img.schLogo, img.railLogo').forEach((i) => { i.src = (i.classList.contains('schLogo') ? light : logo) || MAD_ICON; i.classList.toggle('wide', logo === window.SCHOOL.logo); i.onclick = (e) => { e.stopPropagation(); openMad(); }; i.title = 'Madrasah'; });
  if (window.Celebrate) { if (Celebrate.setLogo) Celebrate.setLogo(logo); else Celebrate.logo = logo; }
}
// the button for the madrasah, teacher and student settings (a little madrasah until there is a logo)
const MAD_ICON = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#f3e9cf"><path d="M32 6c5 5 9 7 9 13H23c0-6 4-8 9-13z"/><rect x="21" y="19" width="22" height="4" rx="1"/><path d="M12 58V30h40v28H38V44a6 6 0 0 0-12 0v14z"/><rect x="6" y="22" width="5" height="36" rx="1"/><rect x="53" y="22" width="5" height="36" rx="1"/><path d="M8.5 13l3 9h-6zM55.5 13l3 9h-6z"/></g><path d="M32 9a4 4 0 1 0 3 6.5 5 5 0 1 1-3-6.5z" fill="#d6b56a"/></svg>');
function openMad() {
  openSheet('#sMad'); roleUi();
  const L = schLook(), h = $('#madHead'); if (!h) return;
  const lg = fbOn() && ((CLS.cid && opt.role !== 'teacher') || (opt.role === 'teacher' && L && L.id && FBS.tch));
  h.innerHTML = (L && (L.logo || L.name) ? `${L.logo ? `<img src="${clsEsc(L.logo)}" alt="">` : ''}<div><h3>${clsEsc(L.name || '')}</h3>${L.teacher ? `<span class="note">${clsEsc(L.teacher)}</span>` : ''}</div>` : '')
    + (lg ? `<button class="btn" id="madLg" style="margin-inline-start:auto">Madrasah league</button>` : '');
  if (lg) $('#madLg').onclick = () => { document.querySelectorAll('.sheet.open').forEach((x) => x.classList.remove('open')); schoolScreen(); };
}
function setLook(s, teacher) {
  const o = s ? { id: s.id, name: s.name || '', logo: s.logo || '', stamp: s.stamp || '', teacher: teacher || '', up: s.up || 0 } : null, cur = store.get('schLook', null);
  if (JSON.stringify(o) !== JSON.stringify(cur)) { if (o) store.set('schLook', o); else localStorage.removeItem('la.schLook'); applySchool(); }
}
// a stamp for the report card when the school has not uploaded its own
function genStamp(school, teacher) {
  const t = (s, n) => clsEsc(String(s || '').toUpperCase().slice(0, n));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 465"><g fill="none" stroke="#1b2d7a"><ellipse cx="320" cy="232" rx="304" ry="216" stroke-width="9"/><ellipse cx="320" cy="232" rx="286" ry="198" stroke-width="3"/><ellipse cx="320" cy="232" rx="196" ry="118" stroke-width="3"/></g>
    <defs><path id="a" d="M 70 236 A 250 170 0 0 1 570 236"/><path id="b" d="M 62 236 A 258 178 0 0 0 578 236"/></defs>
    <g fill="#1b2d7a" font-family="Georgia, 'Times New Roman', serif" font-weight="700"><text font-size="34" letter-spacing="3"><textPath href="#a" startOffset="50%" text-anchor="middle">${t(teacher || 'Hifdth', 30)}</textPath></text>
    <text font-size="30" letter-spacing="2"><textPath href="#b" startOffset="50%" text-anchor="middle" dominant-baseline="hanging">${t(school || 'Madrasah', 34)}</textPath></text>
    <text x="320" y="225" font-size="84" text-anchor="middle" font-family="'Amiri', 'Scheherazade New', serif">حُفِظَ</text><text x="320" y="292" font-size="46" text-anchor="middle" letter-spacing="6">MEMORISED</text></g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
// a picture chosen by the teacher, made small enough to keep online (white background taken away)
async function pictureData(file, max, ink) {
  const url = URL.createObjectURL(file), im = new Image(); im.src = url; await im.decode();
  let size = max, out = '';
  for (let tries = 0; tries < 6; tries++) {
    const k = Math.min(1, size / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h);
    const D = g.getImageData(0, 0, w, h), d = D.data;
    if (ink) { for (let i = 0; i < d.length; i += 4) { const L = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2], a = Math.max(0, Math.min(1, (235 - L) / 180)) * (d[i + 3] / 255); d[i] = 27; d[i + 1] = 45; d[i + 2] = 122; d[i + 3] = Math.round(a * 255); } }
    else {   // a plain white (or near-white) background joined to the edges becomes see-through
      const white = (p) => d[p + 3] > 0 && d[p] > 232 && d[p + 1] > 232 && d[p + 2] > 232, seen = new Uint8Array(w * h), st = [];
      for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
      while (st.length) { const q = st.pop(); if (seen[q]) continue; seen[q] = 1; if (!white(q * 4)) continue; d[q * 4 + 3] = 0; const x = q % w, y = (q / w) | 0;
        if (x > 0) st.push(q - 1); if (x < w - 1) st.push(q + 1); if (y > 0) st.push(q - w); if (y < h - 1) st.push(q + w); }
    }
    g.putImageData(D, 0, 0); out = c.toDataURL('image/png');
    if (out.length <= 300000) break; size = Math.round(size * 0.78);
  }
  URL.revokeObjectURL(url); return out;
}
// --- first opening: who is using the app? ---
function roleAsk(force) {
  if (EDITION !== 'school' || (opt.role && !force)) return;
  const ic = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, go = ic('<path d="M9.500 5.500 16 12l-6.500 6.500"/>');
  const card = (k, c, p, t, m) => `<button class="role" data-r="${k}" style="--c:${c}"><span class="whI">${ic(p)}</span><b>${t}</b><small>${m}</small>${go}</button>`;
  document.body.classList.add('start');
  clsDlg(`<p class="whHi">Assalaamu alaikum</p><h3>Who’s using SchoolTilaawah?</h3>
    <div class="roles">${card('teacher', '#19528e', '<path d="M8.500 4H21v11h-8"/><circle cx="6" cy="8.500" r="2.500"/><path d="M2 20v-3.500A3.500 3.500 0 0 1 5.500 13H8l4.500-3.500M9 20v-6"/>', 'I’m a teacher', 'At As-Suffa Institute')}
    ${card('student', '#7a3fb5', '<path d="M5.500 11.500a6.500 6.500 0 0 1 13 0V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/><path d="M9.500 5.500V4.500a2.500 2.500 0 0 1 5 0v1M9 10.500h6M8.500 21v-5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5M12 15v2"/>', 'I’m a student', 'At As-Suffa Institute')}
    ${card('ordinary', '#1f8a56', '<path d="M12 6.500C10 5 6.500 4.500 3 5v13.500c3.500-.5 7 0 9 1.500 2-1.500 5.500-2 9-1.500V5c-3.500-.5-7 0-9 1.500zM12 6.500V20"/>', 'I’m just reading', 'Go straight to the Qur’an')}</div>
    <p class="whFt">You can change this later in <span style="white-space:nowrap">Settings → Student.</span></p>`, (d) => {
    d.querySelectorAll('.role').forEach((b) => b.onclick = () => {
      const saf = b.dataset.r === 'safar'; opt.role = saf ? 'student' : b.dataset.r; opt.safar = saf; store.set('opt', opt); clsDlgClose(); roleUi();   // Safar Academy pupils are students too
      if (opt.role === 'ordinary') { clearInterval(HUB_T); window.hubFirst = false; startEnd(); if (window.hubGo) window.hubGo(); return; }   // straight to the mushaf
      hubAfterRole();
      if (opt.role === 'teacher') tchOpen();
      else if (opt.role === 'student') joinAsk();
    });
  });
}
// (web) after the first "who is using the app?", the opening menu appears once joining the class or signing in is done
// ---- the menu's top 5s (only when a pupil is signed in to a class, or a teacher is signed in) ----
// Arabic and Islamic Studies: points from the online lessons (all time); the Qur'an: reading time this month (as in the league).
// One look at every class of the madrasah, kept on the device for 2 hours (to stay inside Firestore's free daily reads).
const HUBTOP_TTL = 2 * 3600e3;
async function hubTopLoad(force) {
  if (!window.hubTopDraw) return;
  // a pupil signed in to a class, or a teacher signed in (the whole madrasah); nobody else
  const kid = !!(CLS.cid && CLS.sid && opt.role === 'student'), tch = !kid && !!FBS.tch;
  if ((!kid && !tch) || (kid && (lgMeEx() || lgMeSaf()))) { window.hubTopDraw(null); return; }   // (Ex-Students: none)
  const who = kid ? 'k:' + CLS.cid + CLS.sid : 't:' + (FBS.tch.uid || ''), C = store.get('hubTop', null);
  if (tch && !hubTopLoad.fresh) { hubTopLoad.fresh = true; force = true; }   // teachers: every time the page is opened or refreshed, the latest top 5s at once (pupils: every 2 hours)
  if (C && C.who === who) window.hubTopDraw(C);
  if (!force && C && C.who === who && C.v === 2 && Date.now() - C.at < HUBTOP_TTL) return;
  try {
    let S, myC = '', myS = '';
    if (kid) { const L = await lgFetch(false); if (!L.c || !L.c.school) return; S = L.S && L.S.sid === L.c.school ? L.S : { k: 'kid', sid: L.c.school }; myC = CLS.cid; myS = CLS.sid; }
    else {
      let sid = store.get('tchSch', '');
      if (!sid) { const r = await fsReq('tch', 'POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'schools' }], limit: 20 } }); const NS = (Array.isArray(r) ? r : []).filter((x) => x.document).map((x) => fsO(x.document)).find(isOurSch); if (!NS) return; sid = NS.id; }
      S = { k: 'tch', sid };
    }
    await schFetch(S.k, S.sid, { S, kids: true });
    const m = monKey(), pts = (k, x) => { let l = k.lq; try { if (typeof l === 'string') l = JSON.parse(l); } catch (e) { l = null; } return (l && l.s && l.s[x] && l.s[x].p) || 0; };
    const all = S.cls.filter((c) => (!lgEx(c) || c.id === myC) && !lgSaf(c)).flatMap((c) => { const yr = (/year\s*(\d+)/i.exec(c.name || '') || [])[1], y = yr ? 'Year ' + yr : String(c.name || '').slice(0, 16); return (c.kids || []).filter((k) => !k.teacher).map((k) => ({ n: k.name || '', y, ar: pts(k, 'ar'), is: pts(k, 'is'), qn: k.m === m ? (k.rd || 0) : 0, me: c.id === myC && k.id === myS })); });
    const top = (f) => all.filter((x) => x[f] > 0).sort((a, b) => b[f] - a[f] || a.n.localeCompare(b.n)).slice(0, 5).map((x) => ({ n: x.n, y: x.y, me: x.me }));
    const T = { v: 2, who, at: Date.now(), ar: top('ar'), is: top('is'), qn: top('qn') };
    if (tch && !T.ar.length && !T.is.length && !T.qn.length) T.msg = `Top 5s: no scores yet (${S.cls.length} classes, ${all.length} pupils found)`;
    store.set('hubTop', T); window.hubTopDraw(T);
  } catch (e) { if (tch) window.hubTopDraw({ ar: [], is: [], qn: [], msg: 'Top 5s could not load: ' + (e.code === 403 ? 'not allowed by the database rules' : e.message) }); }   // pupils: offline, keep the last ones
}
window.hubTopLoad = hubTopLoad;
setTimeout(() => { const h = document.getElementById('hub'); if (h && !h.hidden) hubTopLoad(); }, 2500);
let HUB_T = 0;
const startEnd = () => document.body.classList.remove('start');
function hubAfterRole() {
  clearInterval(HUB_T); if (!window.hubFirst) return startEnd();
  HUB_T = setInterval(() => { if (document.querySelector('#clsDlg.open') || document.querySelector('.sheet.open')) return; clearInterval(HUB_T); window.hubFirst = false; if (window.hubShow) window.hubShow(); startEnd(); }, 80);
}
function joinAsk() { clsTyped(true); }
function roleUi() { const s = $('#optRole'); if (s) s.value = opt.role || ''; document.body.classList.toggle('roleOrd', opt.role === 'ordinary'); document.body.classList.toggle('roleTch', opt.role === 'teacher'); const h = $('#roleHd'); if (h) h.textContent = opt.role === 'teacher' ? 'Teacher' : opt.role === 'student' ? 'Student' : 'You'; clsRender(); }

// --- the teacher's side ---
let TC = { cls: [], cur: null, kids: [], schools: [], sid: '', mode: '' };
function tchOpen() { const wt = $('#sTeach .whTop'); if (wt && !wt.firstChild && document.body.classList.contains('start')) wt.innerHTML = WH_TOP; openSheet('#sTeach'); TC.cur = null; TC.sid = ''; TC.mode = ''; tchRender(); }
// Fruitful Deeds (the school's points tracker) teacher logins also work here: the email and password are checked with
// Fruitful Deeds, and the first time a matching SchoolTilaawah account is made with the same password.
const FD_AUTH = { apiKey: '', projectId: '' };   // one Firebase project, so one login: nothing to check elsewhere
async function fdTeacher(email, password) {
  if (!FD_AUTH.apiKey) return null;
  let r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FD_AUTH.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) return null;
  r = await fetch(`https://firestore.googleapis.com/v1/projects/${FD_AUTH.projectId}/databases/(default)/documents/roles/${j.localId}`, { headers: { Authorization: 'Bearer ' + j.idToken } });
  const d = await r.json().catch(() => ({})), role = d.fields && d.fields.role && d.fields.role.stringValue, name = d.fields && d.fields.name && d.fields.name.stringValue;
  if (!r.ok || !['owner', 'admin', 'teacher'].includes(role)) throw new Error('That Fruitful Deeds login is not a teacher login, so it cannot be used here.');
  return { name: name || '' };
}
// ---------- Super admin ----------
// the owner is known by a SHA-256 fingerprint of his sign-in, so no address is written in the code;
// he can always get in, and is the only one who can add or remove super admins
const SA_OWNER_H = window.SCHOOL.ownerHash, SA_OWNER_NAME = window.SCHOOL.ownerName;
function sha256(s) {   // small synchronous SHA-256 (works in every app, with or without a secure page)
  const K = [], H = [], b = unescape(encodeURIComponent(s)), w = [], f = (x, n) => (x >>> n) | (x << (32 - n));
  for (let c = 2, n = 0; n < 64; c++) { let p = true; for (let d = 2; d * d <= c; d++) if (c % d === 0) { p = false; break; } if (p) { if (n < 8) H[n] = (Math.pow(c, 1 / 2) * 4294967296) | 0; K[n++] = (Math.pow(c, 1 / 3) * 4294967296) | 0; } }
  const m = []; for (let i = 0; i < b.length; i++) m[i >> 2] |= b.charCodeAt(i) << (24 - (i % 4) * 8);
  m[b.length >> 2] |= 0x80 << (24 - (b.length % 4) * 8); m[(((b.length + 8) >> 6) << 4) + 15] = b.length * 8;
  for (let j = 0; j < m.length; j += 16) { const a = H.slice(0);
    for (let i = 0; i < 64; i++) { if (i < 16) w[i] = m[j + i] | 0; else { const x = w[i - 15], y = w[i - 2]; w[i] = (w[i - 16] + (f(x, 7) ^ f(x, 18) ^ (x >>> 3)) + w[i - 7] + (f(y, 17) ^ f(y, 19) ^ (y >>> 10))) | 0; }
      const t1 = (a[7] + (f(a[4], 6) ^ f(a[4], 11) ^ f(a[4], 25)) + ((a[4] & a[5]) ^ (~a[4] & a[6])) + K[i] + w[i]) | 0, t2 = ((f(a[0], 2) ^ f(a[0], 13) ^ f(a[0], 22)) + ((a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]))) | 0;
      a.unshift((t1 + t2) | 0); a[4] = (a[4] + t1) | 0; a.pop(); }
    for (let i = 0; i < 8; i++) H[i] = (H[i] + a[i]) | 0; }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const saIsOwnerMail = (e) => !!e && !!SA_OWNER_H && sha256(String(e).toLowerCase()) === SA_OWNER_H;
const SA = { cfg: null, tab: 't', q: '', cls: '' };
const saMail = () => String((FBS.tch && FBS.tch.email) || '').trim().toLowerCase();
const saList = () => [...new Set(String((SA.cfg || {}).emails || '').split(',').map((x) => x.trim().toLowerCase()).filter((x) => x && !saIsOwnerMail(x)))];
const saOwner = () => !!FBS.tch && saIsOwnerMail(saMail()), saIs = () => saOwner() || (!!FBS.tch && saList().includes(saMail()));
async function saCfg() { try { SA.cfg = fsO(await fsReq('tch', 'GET', '/admin/cfg')); } catch (e) { SA.cfg = { emails: '' }; } return SA.cfg; }
// each teacher's sign-in is noted (once a day) so super admins can see who uses the app
async function staffNote() {
  if (!FBS.tch || store.get('staffDay', '') === today()) return;
  try { const s = await fbTok('tch'), path = `/staff/${s.uid}`; let first = 0; try { first = fsO(await fsReq('tch', 'GET', path)).first || 0; } catch (e) {}
    await fsPatch('tch', path, { email: saMail(), name: store.get('tchName', ''), last: Date.now(), first: first || Date.now() }); store.set('staffDay', today()); } catch (e) {}
}
const saWhen = (t) => { if (!t) return '—'; const d = new Date(t), td = new Date(); const same = d.toDateString() === td.toDateString(); return same ? 'Today ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === td.getFullYear() ? undefined : 'numeric' }); };
// a full copy of the school's online data as one JSON file (a super admin downloads it; the weekly backup on GitHub does the same)
async function saBackup(btn) {
  const msg = $('#saBkMsg'); if (window.QRApp) { msg.textContent = 'Downloading a file is not possible inside the Android app: open the SchoolTilaawah website on a computer, sign in as a teacher and download it there.'; return; }
  btn.disabled = true; msg.textContent = 'Collecting everything…';
  try {
    const [schools, staff, cfg] = await Promise.all([fsList('tch', '/schools').catch(() => []), fsList('tch', '/staff').catch(() => []), fsReq('tch', 'GET', '/admin/cfg').then(fsO).catch(() => null)]);
    for (const sc of schools) { sc.classes = await fsList('tch', `/schools/${sc.id}/classes`).catch(() => []); delete sc.logo; delete sc.stamp; }
    const classes = await fsList('tch', '/tclasses');
    for (const c of classes) c.students = await fsList('tch', `/tclasses/${c.id}/students`).catch(() => []);
    const data = { app: 'SchoolTilaawah', project: FB.projectId, made: new Date().toISOString(), by: saMail(), schools, classes, staff, admin: cfg };
    const n = classes.reduce((a, c) => a + c.students.length, 0), blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `SchoolTilaawah-backup-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    msg.innerHTML = `Saved <b>${clsEsc(a.download)}</b>: ${classes.length} classes, ${n} pupils, ${staff.length} teachers (${Math.round(blob.size / 1024)} KB).`;
  } catch (e) { msg.textContent = e.code === 403 ? 'Not allowed yet — publish the new database rules (firestore.rules) in Firebase first.' : e.message; }
  btn.disabled = false;
}
// puts a backup file back (owner only). 'add': only documents that no longer exist; 'all': every document's fields as in the backup. Never deletes.
async function saRestore(file, mode) {
  const msg = $('#saRsMsg'), B = $('#saRsB'), say = (t) => { msg.innerHTML = t; };
  let d; try { d = JSON.parse(await file.text()); } catch (e) { say('That file is not a SchoolTilaawah backup.'); return; }
  if (!d || d.app !== 'SchoolTilaawah' || !Array.isArray(d.classes)) { say('That file is not a SchoolTilaawah backup.'); return; }
  const nP = d.classes.reduce((a, c) => a + (c.students || []).length, 0), when = new Date(d.made).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  if (!confirm(`Restore the backup from ${when}?\n\n${d.classes.length} classes, ${nP} pupils, ${(d.staff || []).length} teachers.\n\n${mode === 'all' ? 'Everything is set back to how it was in the backup.' : 'Only what is missing is put back.'}`)) return;
  B.classList.add('dis'); let done = 0, made = 0, skip = 0, bad = 0;
  const enc = (o) => { const f = {}; for (const [k, v] of Object.entries(o)) if (k !== 'id' && k !== 'students' && k !== 'classes' && v != null)
    f[k] = typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) }; return { fields: f }; };
  const jobs = [], put = (path, o) => jobs.push(async () => {
    const body = enc(o), keys = Object.keys(body.fields); if (!keys.length) return;
    const q = '?' + keys.map((x) => 'updateMask.fieldPaths=' + encodeURIComponent(x)).join('&') + (mode === 'add' ? '&currentDocument.exists=false' : '');
    try { await fsReq('tch', 'PATCH', path, body, q); made++; }
    catch (e) { if (e.code === 400 || e.code === 409 || /exist/i.test(e.message)) skip++; else { bad++; if (bad === 1) console.warn('restore', path, e.message); } }
  });
  const ok = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id);
  for (const sc of d.schools || []) { if (!ok(sc.id)) continue; put(`/schools/${sc.id}`, sc); for (const c of sc.classes || []) if (ok(c.id)) put(`/schools/${sc.id}/classes/${c.id}`, c); }
  for (const c of d.classes) { if (!ok(c.id)) continue; put(`/tclasses/${c.id}`, c); for (const k of c.students || []) if (ok(k.id)) put(`/tclasses/${c.id}/students/${k.id}`, k); }
  for (const t of d.staff || []) if (ok(t.id)) put(`/staff/${t.id}`, t);
  if (d.admin && typeof d.admin.emails === 'string') put('/admin/cfg', { emails: d.admin.emails });
  const all = jobs.length; let i = 0;
  const run = async () => { while (i < all) { const j = jobs[i++]; await j(); done++; if (done % 10 === 0 || done === all) say(`Restoring… ${done} of ${all}`); } };
  await Promise.all([run(), run(), run(), run()]);
  B.classList.remove('dis');
  const fin = bad ? `Finished, but <b>${bad}</b> record${bad === 1 ? '' : 's'} could not be written${bad === all ? ' — publish the latest database rules (firestore.rules) in Firebase first' : ''}. ${made} put back.`
    : `Done: <b>${made}</b> record${made === 1 ? '' : 's'} put back${mode === 'add' ? `, ${skip} already there were left alone` : ''}. Pupils who were deleted will need a new secret number from their teacher to join on another device.`; say(fin);
  if (made) saLoad().then(() => { saDraw(); const m = $('#saRsMsg'); if (m) m.innerHTML = fin; }).catch(() => {});
}
async function saLoad() {
  const [staff, cls] = await Promise.all([fsList('tch', '/staff').catch(() => []), fsList('tch', '/tclasses')]);
  await Promise.all(cls.map(async (c) => { try { c.kids = (await fsList('tch', `/tclasses/${c.id}/students`)).filter((k) => !k.teacher); } catch (e) { c.kids = []; } }));
  SA.staff = staff; SA.classes = cls.sort((a, b) => String(a.name).localeCompare(String(b.name))); SA.at = Date.now();
}
function saOpen() {
  let ov = $('#saOv'); if (!ov) { ov = document.createElement('div'); ov.id = 'saOv'; document.body.appendChild(ov); }
  ov.classList.add('open'); ov.innerHTML = `<div class="saBar"><h2>⭐ Super admin</h2><button class="btn alt" id="saX">Close</button></div><div id="saBody"><p class="note" style="text-align:center;margin-top:20vh">Loading every teacher and pupil…</p></div>`;
  $('#saX').onclick = () => ov.classList.remove('open');
  saLoad().then(saDraw).catch((e) => { $('#saBody').innerHTML = `<p class="note err">${clsEsc(e.code === 403 ? 'Not allowed yet — publish the new database rules (firestore.rules) in Firebase first.' : e.message)}</p>`; });
}
function saDraw() {
  const B = $('#saBody'); if (!B) return;
  const m = monKey(), pts = (k, x) => { let l = k.lq; try { if (typeof l === 'string') l = JSON.parse(l); } catch (e) { l = null; } return (l && l.s && l.s[x] && l.s[x].p) || 0; };
  const byOwner = {}; SA.classes.forEach((c) => (byOwner[c.owner] = byOwner[c.owner] || []).push(c));
  // teachers: everyone who has signed in, plus any class owner not yet seen signing in since this was added
  const T = SA.staff.map((x) => ({ uid: x.id, name: x.name, email: x.email, first: x.first, last: x.last }));
  Object.keys(byOwner).forEach((uid) => { if (!T.some((t) => t.uid === uid)) T.push({ uid, name: (byOwner[uid][0] || {}).teacher || '', email: '', first: 0, last: 0 }); });
  T.sort((a, b) => (b.last || 0) - (a.last || 0));
  const kids = SA.classes.flatMap((c) => c.kids.map((k) => ({ ...k, cname: c.name, cid: c.id })));
  const joined = kids.filter((k) => k.dev).length, devN = (k) => (k.dev ? 1 : 0) + String(k.devs || '').split(',').filter(Boolean).length;
  const tabs = `<div class="lgTabs"><button data-sa="t" class="${SA.tab === 't' ? 'on' : ''}">Teachers (${T.length})</button><button data-sa="s" class="${SA.tab === 's' ? 'on' : ''}">Students (${kids.length})</button><button data-sa="a" class="${SA.tab === 'a' ? 'on' : ''}">Super admins</button><button data-sa="b" class="${SA.tab === 'b' ? 'on' : ''}">Backup and usage</button></div>`;
  const sum = `<p class="note">${SA.classes.length} classes · ${T.length} teachers · ${kids.length} pupils (${joined} joined on a device) · updated ${saWhen(SA.at)} <button class="btn alt sm" id="saRe">Refresh</button></p>`;
  let body = '';
  if (SA.tab === 't') body = `<table class="saT"><thead><tr><th>Teacher</th><th>Email</th><th>Classes</th><th>Pupils</th><th>First sign-in</th><th>Last sign-in</th></tr></thead><tbody>${T.map((t) => { const cs = byOwner[t.uid] || [];
      return `<tr><td><b>${clsEsc(t.name || '—')}</b>${saList().includes(String(t.email || '').toLowerCase()) ? ' ⭐' : ''}</td><td>${clsEsc(t.email || '(not signed in since this list began)')}</td><td>${cs.map((c) => clsEsc(c.name)).join(', ') || '—'}</td><td>${cs.reduce((n, c) => n + c.kids.length, 0)}</td><td>${saWhen(t.first)}</td><td>${saWhen(t.last)}</td></tr>`; }).join('')}</tbody></table>`;
  else if (SA.tab === 's') {
    const q = SA.q.toLowerCase(), list = kids.filter((k) => (!SA.cls || k.cid === SA.cls) && (!q || String(k.name).toLowerCase().includes(q))).sort((a, b) => String(a.cname).localeCompare(String(b.cname)) || String(a.name).localeCompare(String(b.name)));
    body = `<div class="row"><input type="search" id="saQ" placeholder="Search a pupil" value="${clsEsc(SA.q)}" style="flex:1"><select id="saC"><option value="">All classes</option>${SA.classes.map((c) => `<option value="${clsEsc(c.id)}"${SA.cls === c.id ? ' selected' : ''}>${clsEsc(c.name)} (${c.kids.length})</option>`).join('')}</select></div>
      <table class="saT"><thead><tr><th>Pupil</th><th>Class</th><th>Joined</th><th>Devices</th><th>Last active</th><th>Qur'an this month</th><th>Memorised</th><th>Arabic</th><th>Islamic Studies</th></tr></thead><tbody>${list.map((k) =>
        `<tr><td><b>${clsEsc(k.name)}</b></td><td>${clsEsc(k.cname)}</td><td>${k.dev ? '✓' : '<span class="note">not yet</span>'}</td><td>${devN(k) || '—'}</td><td>${saWhen(k.up)}</td><td>${k.m === m ? fmtRd(k.rd || 0).replace(/<[^>]+>/g, '') : '0 min'}</td><td>${k.m === m ? (k.mem || 0) : 0}</td><td>${pts(k, 'ar')} pts</td><td>${pts(k, 'is')} pts</td></tr>`).join('') || '<tr><td colspan="9" class="note">No pupils found</td></tr>'}</tbody></table>`;
  } else if (SA.tab === 'b') {
    const day = Date.now() - 864e5, wk = Date.now() - 7 * 864e5, actD = kids.filter((k) => (k.up || 0) > day).length, actW = kids.filter((k) => (k.up || 0) > wk).length, tD = T.filter((t) => (t.last || 0) > day).length;
    const est = Math.round(actD * 60 + tD * 400);   // a rough guide: a pupil's app reads about 60 records on a day it is used, a teacher's about 400
    const pc = Math.min(100, Math.round(est / 500));
    body = `<h3>Usage</h3>
      <div class="saUse"><div><b>${SA.classes.length}</b><small>classes</small></div><div><b>${kids.length}</b><small>pupils</small></div><div><b>${actD}</b><small>pupils active today</small></div><div><b>${actW}</b><small>pupils active this week</small></div><div><b>${tD}</b><small>teachers today</small></div></div>
      <p class="note">The free Firebase plan allows <b>50,000 reads</b>, <b>20,000 writes</b> each day, and <b>1 GB</b> of stored data. With today's activity SchoolTilaawah uses roughly <b>${est.toLocaleString()} reads</b> (about ${pc}% of the daily allowance).</p>
      <div class="saMeter" role="img" aria-label="About ${pc}% of the daily free reads"><i style="width:${Math.max(2, pc)}%;background:${pc < 60 ? '#2e9e5b' : pc < 85 ? '#e0a92e' : '#d64545'}"></i></div>
      <p class="note">This is an estimate. The exact figures are in Firebase: <a href="https://console.firebase.google.com/project/${FB.projectId}/firestore/usage" target="_blank" rel="noopener">Firestore → Usage</a>.</p>
      <h3>Backup</h3>
      <p class="note">Download a copy of everything SchoolTilaawah keeps online: the madrasah, every class, every pupil and their totals, the teachers list and the super admins. Keep it somewhere safe (for example your school OneDrive). If anything is ever deleted by mistake, it can be put back from this file. Pupils' secret numbers are not included.</p>
      <div class="row"><button class="btn" id="saBk">⬇ Download a backup</button></div><p class="note" id="saBkMsg"></p>
      ${saOwner() ? `<h3>Restore from a backup</h3>
      <p class="note">Choose a SchoolTilaawah backup file, then how to put it back. Nothing is deleted either way.</p>
      <div class="saRs"><label><input type="radio" name="saRm" value="add" checked> <b>Only put back what is missing</b><small>Classes, pupils and teachers that were deleted come back. Everything that is still there is left as it is.</small></label>
      <label><input type="radio" name="saRm" value="all"> <b>Put everything back as it was in the backup</b><small>Also sets the totals of pupils who are still there back to the backup's. Reading done since the backup would be lost.</small></label></div>
      <div class="row"><label class="btn alt" id="saRsB">⬆ Restore from file<input type="file" id="saRsF" accept=".json,application/json" hidden></label></div><p class="note" id="saRsMsg"></p>` : ''}`;
  } else body = `<p class="note">Super admins can open this page. ${saOwner() ? 'Only you can add or remove them.' : 'Only ' + SA_OWNER_NAME + ' can add or remove them.'}</p>
      <div class="nameList"><div class="nm">${clsEsc(SA_OWNER_NAME)} <small>owner</small></div>${saList().map((e) => `<div class="nm">${clsEsc(e)}${saOwner() ? ` <button class="btn alt sm" data-sarm="${clsEsc(e)}">Remove</button>` : ''}</div>`).join('')}</div>
      ${saOwner() ? `<div class="row"><input type="email" id="saAdd" placeholder="teacher's email" style="flex:1"><button class="btn" id="saAddGo">Make super admin</button></div><p class="note err" id="saErr"></p>` : ''}`;
  B.innerHTML = tabs + sum + body;
  B.querySelectorAll('[data-sa]').forEach((x) => x.onclick = () => { SA.tab = x.dataset.sa; saDraw(); });
  $('#saRe').onclick = () => { B.innerHTML = '<p class="note" style="text-align:center;margin-top:20vh">Loading…</p>'; saLoad().then(saDraw).catch((e) => toast(e.message, 5000)); };
  const q = $('#saQ'); if (q) q.oninput = () => { SA.q = q.value; const pos = q.selectionStart; saDraw(); const q2 = $('#saQ'); q2.focus(); q2.setSelectionRange(pos, pos); };
  const sc = $('#saC'); if (sc) sc.onchange = () => { SA.cls = sc.value; saDraw(); };
  const bk = $('#saBk'); if (bk) bk.onclick = () => saBackup(bk);
  const rf = $('#saRsF'); if (rf) rf.onchange = () => { const f = rf.files[0]; rf.value = ''; if (f) saRestore(f, (document.querySelector('[name=saRm]:checked') || {}).value || 'add'); };
  const save = async (emails) => { try { await fsPatch('tch', '/admin/cfg', { emails: emails.join(',') }); await saCfg(); saDraw(); } catch (e) { const er = $('#saErr'); if (er) er.textContent = e.code === 403 ? 'Not allowed — publish the new database rules first.' : e.message; } };
  B.querySelectorAll('[data-sarm]').forEach((x) => x.onclick = () => { if (confirm(`Remove ${x.dataset.sarm} as a super admin?`)) save(saList().filter((e) => e !== x.dataset.sarm)); });
  const ag = $('#saAddGo'); if (ag) ag.onclick = () => { const e = $('#saAdd').value.trim().toLowerCase(); if (!/^[^\s@,]+@[^\s@,]+\.[a-z]+$/.test(e)) { $('#saErr').textContent = 'Type the email the teacher signs in with.'; return; } save([...saList(), e]); };
}
async function tchRender() {
  const b = $('#tchBox'); if (!b) return;
  if (!fbOn()) { b.innerHTML = `<p class="note">Teacher sign-in, classes and the league are not switched on yet: ${clsEsc(SCH_NAME)}'s own online database still has to be connected.</p>`; return; }
  if (!FBS.tch) {
    const start = document.body.classList.contains('start');
    b.innerHTML = `<div class="whTl">${WH_BACK}<h3>Teacher sign in</h3></div>
      <p class="note">${start ? 'Use your Fruitful Deeds email and password. No login yet? Ask the school to add you.' : `${SCH_NAME} teachers: sign in with your Fruitful Deeds email and password to make your classes. No login yet? Ask the school to add you in Fruitful Deeds → Admin → Teachers. Each class gets its own private QR code for your students, and only you can see and change your classes.`}</p>
      <div class="row tLab"><label for="tEmail">Email</label><input type="text" id="tEmail" inputmode="email" autocomplete="username" autocapitalize="off"></div>
      <div class="row tLab"><label for="tPass">Password</label><input type="password" id="tPass" autocomplete="current-password"></div>
      <p class="note err" id="tErr"></p>
      <div class="row"><button class="btn" id="tIn">Sign in</button><button class="btn alt" id="tForgot">Forgot password</button></div>${start ? '<div class="row"><button class="btn alt" data-close style="background:none">I’ll do this later</button></div>' : ''}`;
    b.querySelector('.whBk').onclick = () => { $('#sTeach').classList.remove('open'); roleAsk(true); };
    const em = () => $('#tEmail').value.trim(), pw = () => $('#tPass').value, err = (m) => { $('#tErr').textContent = m; };
    const go = async (path) => { err('');
      if (path === 'signInWithPassword') {
        let j = null, e1 = null; try { j = await fbPost(`${FB.auth}/accounts:signInWithPassword?key=${FB.apiKey}`, { email: em(), password: pw(), returnSecureToken: true }); } catch (e) { e1 = e; }
        if (!j) {   // not (yet) a SchoolTilaawah login: try it as a Fruitful Deeds teacher login
          let fd = null; try { fd = null; } catch (e) { return err(e.message); }
          if (!fd) return err(e1.message);
          try { j = await fbPost(`${FB.auth}/accounts:signUp?key=${FB.apiKey}`, { email: em(), password: pw(), returnSecureToken: true }); }
          catch (e) { return err(/already|exists/i.test(e.message) ? 'You already have a SchoolTilaawah account with a different password. Tap Forgot password to set it to your Fruitful Deeds password.' : e.message); }
          fbKeep('tch', j); if (fd.name && !store.get('tchName', '')) store.set('tchName', fd.name.slice(0, 40));
          try { await fbPost(`${FB.auth}/accounts:sendOobCode?key=${FB.apiKey}`, { requestType: 'VERIFY_EMAIL', idToken: j.idToken }); } catch (e) {}
        } else fbKeep('tch', j);
        if (window.mineOpts) mineOpts();
        if (window.qhSyncWith) window.qhSyncWith(em(), pw(), (m) => toast(m, 5000));   // the same email and password also sync this teacher's devices
        clsRender(); tchRender(); return;
      }
      try { const j = await fbPost(`${FB.auth}/accounts:${path}?key=${FB.apiKey}`, { email: em(), password: pw(), returnSecureToken: true }); fbKeep('tch', j); if (window.qhSyncWith) window.qhSyncWith(em(), pw(), (m) => toast(m, 5000));
        if (path === 'signUp') { try { await fbPost(`${FB.auth}/accounts:sendOobCode?key=${FB.apiKey}`, { requestType: 'VERIFY_EMAIL', idToken: j.idToken }); } catch (e) {} }
        clsRender(); tchRender(); } catch (e) { err(e.message); } };
    $('#tIn').onclick = () => go('signInWithPassword'); 
    $('#tPass').onkeydown = (e) => { if (e.key === 'Enter') go('signInWithPassword'); };
    $('#tForgot').onclick = async () => { if (!em()) return err('Type your email first.'); try { await fbPost(`${FB.auth}/accounts:sendOobCode?key=${FB.apiKey}`, { requestType: 'PASSWORD_RESET', email: em() }); err('An email to reset your password is on its way.'); } catch (e) { err(e.message); } };
    return;
  }
  if (!(await tchStaffOk(b))) return;
  if (TC.cur) return tchClass();
  b.innerHTML = `<p class="note">Loading ${SCH_NAME}…</p>`;
  try {
    const s = await fbTok('tch'), q = (col) => fsReq('tch', 'POST', ':runQuery', { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: 'owner' }, op: 'EQUAL', value: { stringValue: s.uid } } } } });
    const [rc, rs] = await Promise.all([q('tclasses'), q('schools')]), docs = (r) => (Array.isArray(r) ? r : []).filter((x) => x.document).map((x) => fsO(x.document));
    TC.cls = docs(rc).sort((a, b) => a.name.localeCompare(b.name)); TC.schools = docs(rs);
    for (const id of [...new Set(TC.cls.map((c) => c.school).filter(Boolean))]) if (!TC.schools.some((x) => x.id === id)) { try { TC.schools.push(fsO(await fsReq('tch', 'GET', `/schools/${id}`))); } catch (e) {} }   // schools of other teachers that your classes are in
    if (TC.sid && !TC.schools.some((x) => x.id === TC.sid)) { try { TC.schools.push(fsO(await fsReq('tch', 'GET', `/schools/${TC.sid}`))); } catch (e) {} }   // a madrasah just joined with its code
    TC.schools.sort((a, b) => a.name.localeCompare(b.name)); TC.uid = s.uid;
  } catch (e) { b.innerHTML = `<p class="note err">${clsEsc(e.message)}</p><div class="row"><button class="btn alt" id="tRe">Try again</button><button class="btn alt" id="tOut">Sign out</button></div>`; $('#tRe').onclick = tchRender; $('#tOut').onclick = tchOut; return; }
  // As-Suffa Institute is the only madrasah: every teacher goes straight into it
  let NS = TC.schools.find(isOurSch);
  if (!NS) { try { const r = await fsReq('tch', 'POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'schools' }], limit: 20 } }); NS = (Array.isArray(r) ? r : []).filter((x) => x.document).map((x) => fsO(x.document)).find(isOurSch); } catch (e) {} }
  if (!NS && store.get('tchSch', '')) { try { const x = fsO(await fsReq('tch', 'GET', `/schools/${store.get('tchSch', '')}`)); if (isOurSch(x)) NS = x; } catch (e) {} }
  if (!NS && saOwner()) { try { const id = newCid(); let logo = ''; try { logo = await pictureData(await (await fetch('img/school-logo.png')).blob(), 320, false); } catch (e) {} await fsReq('tch', 'POST', '/schools', fsF({ owner: TC.uid, name: SCH_NAME, logo, stamp: '', up: Date.now() }), '?documentId=' + id); NS = { id, owner: TC.uid, name: SCH_NAME, logo, stamp: '' }; } catch (e) {} }
  if (!NS) return schJoin();   // only if it cannot be found (e.g. before the new rules are published)
  TC.schools = [NS]; const sid = NS.id;
  TC.sid = sid; store.set('tchSch', sid);
  const S = TC.schools.find((x) => x.id === sid), mine = S.owner === TC.uid, cls = TC.cls.filter((c) => c.school === sid), loose = TC.cls.filter((c) => c.school !== sid);
  if (opt.role !== 'student') setLook(S, store.get('tchName', ''));
  b.innerHTML = `<div class="row acctRow"><span class="note">Signed in as <b>${clsEsc(FBS.tch.email || '')}</b></span><button class="btn alt" id="tOut">Sign out</button></div>
    <div class="row" id="saRow" hidden><button class="btn" id="saGo">⭐ Super admin — all teachers and pupils</button></div>
    <div class="schHead">${S.logo ? `<img src="${clsEsc(S.logo)}" alt="">` : ''}<div><h2>${clsEsc(S.name)}</h2><span class="note">${mine ? 'Your madrasah' : 'You teach here'} · ${cls.length} class${cls.length === 1 ? '' : 'es'}</span></div></div>
    ${mine ? '<div class="row"><button class="btn alt" id="tEdS">Edit name, logo or stamp</button></div>' : ''}
    <div class="row"><label for="tName">Your name for students</label><input type="text" id="tName" placeholder="e.g. Ustaadh Yusuf" value="${clsEsc(store.get('tchName', ''))}"></div>
    <h3>Classes</h3><div id="tList" class="nameList">${cls.map((c) => `<button class="nm" data-id="${clsEsc(c.id)}">${clsEsc(c.name)}<small>${cidShow(c.id)}</small></button>`).join('') || '<p class="note">No classes yet — make your first one below.</p>'}</div>
    <div class="row"><input type="text" id="tCls" placeholder="New class name, e.g. Year 4 Hifdth"><button class="btn" id="tMake">Make class</button></div><p class="note err" id="tErr"></p>
    <div${window.SCHOOL.tracker ? '' : ' hidden'}><div class="row"><label class="btn alt" id="tImpB">Import classes from Fruitful Deeds<input type="file" id="tImp" accept=".json,application/json" hidden></label></div>
    <p class="note">Choose the master export (backup) file from Fruitful Deeds. Each class and its children are added with their fruit, with their full name. Importing the file again adds the new children and changes shortened names (Aisha K.) to full ones.</p></div>
    ${cls.length > 1 ? `<h3>Message to several classes</h3><p class="note">Tap the classes to send it to. Shown at the top of the class league on every student's phone in those classes.</p>
    <div id="tMcl" class="nameList mcl"><button class="nm mAll" data-all="1">All classes<small>Select every class</small></button>${cls.map((c) => `<button class="nm" data-mc="${clsEsc(c.id)}" aria-pressed="false">${clsEsc(c.name)}<small>${c.msg ? 'Has a message' : 'No message'}</small></button>`).join('')}</div>
    <textarea id="tMm" rows="3" maxlength="400" placeholder="e.g. So for such a reward, let everyone race to compete. (83:26)"></textarea>
    <div class="row"><button class="btn" id="tMmGo">Post message</button><button class="btn alt" id="tMmDel">Remove message</button><span class="note" id="tMmOk"></span></div>` : ''}
    ${loose.length ? `<h3>Classes not yet in ${clsEsc(S.name)}</h3><div class="nameList">${loose.map((c) => `<button class="nm" data-mv="${clsEsc(c.id)}">${clsEsc(c.name)}<small>Tap to move into ${clsEsc(S.name)}</small></button>`).join('')}</div>` : ''}
    <h3>Whole-madrasah league</h3><p class="note">Every class in ${clsEsc(S.name)} — yours and other teachers'. Teachers are taken here automatically when they sign in.</p><p class="note">Madrasah code (only needed if the app cannot find ${clsEsc(S.name)}): <b>${cidShow(sid)}</b></p>
    <div class="row"><button class="btn" id="sShow">Show the whole-madrasah league</button></div><p class="note err" id="sErr"></p><div id="sLg"></div>`;
  $('#tOut').onclick = tchOut;
  if ($('#tEdS')) $('#tEdS').onclick = () => schForm(S);
  $('#tName').onchange = () => { tchNameSet($('#tName').value).catch((e) => toast(e.message)); };
  staffNote(); saCfg().then(() => { const r = $('#saRow'); if (r && saIs()) { r.hidden = false; $('#saGo').onclick = saOpen; } });   // (super admins only)
  b.querySelectorAll('#tList .nm').forEach((x) => x.onclick = () => { TC.cur = TC.cls.find((c) => c.id === x.dataset.id); tchClass(); });
  b.querySelectorAll('[data-mv]').forEach((x) => x.onclick = async () => { try { await linkCls(sid, TC.cls.find((c) => c.id === x.dataset.mv)); tchRender(); } catch (e) { $('#tErr').textContent = e.message; } });
  // one message to several classes at once (the same message as each class's own "Message to the class")
  if ($('#tMcl')) {
    const pick = new Set(), boxes = () => [...document.querySelectorAll('#tMcl [data-mc]')];
    const show = () => { boxes().forEach((x) => x.setAttribute('aria-pressed', pick.has(x.dataset.mc) ? 'true' : 'false'));
      const all = $('#tMcl .mAll'); all.setAttribute('aria-pressed', pick.size === cls.length ? 'true' : 'false'); all.querySelector('small').textContent = pick.size === cls.length ? 'Tap to clear' : 'Select every class'; };
    $('#tMcl').onclick = (e) => { const x = e.target.closest('.nm'); if (!x) return;
      if (x.dataset.all) { if (pick.size === cls.length) pick.clear(); else cls.forEach((c) => pick.add(c.id)); }
      else if (pick.has(x.dataset.mc)) pick.delete(x.dataset.mc); else pick.add(x.dataset.mc);
      show(); $('#tMmOk').textContent = ''; };
    const many = async (msg) => {
      const ok = $('#tMmOk'); if (!pick.size) { ok.textContent = 'Tap at least one class first.'; return; }
      if (msg === null) return; const t = Date.now(); let n = 0, bad = '';
      $('#tMmGo').disabled = $('#tMmDel').disabled = true; ok.textContent = 'Sending…';
      for (const id of pick) { const c = cls.find((x) => x.id === id); if (!c) continue;
        try { await fsPatch('tch', `/tclasses/${id}`, { msg, msgT: t }, 1); c.msg = msg; c.msgT = t; n++;
          const b = document.querySelector(`#tMcl [data-mc="${id}"] small`); if (b) b.textContent = msg ? 'Has a message' : 'No message'; }
        catch (e) { bad = bad || e.message; } }
      $('#tMmGo').disabled = $('#tMmDel').disabled = false;
      ok.textContent = bad ? `${n} done — ${bad}` : msg ? `Posted to ${n} class${n === 1 ? '' : 'es'} ✓` : `Removed from ${n} class${n === 1 ? '' : 'es'}`;
      if (!msg && !bad) $('#tMm').value = '';
    };
    $('#tMmGo').onclick = () => { const m = $('#tMm').value.trim().slice(0, 400); if (!m) { $('#tMmOk').textContent = 'Type a message first.'; return; } many(m); };
    $('#tMmDel').onclick = () => many('');
  }
  $('#tImp').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) fdImport(f, sid); };
  $('#tMake').onclick = async () => {
    const n = $('#tCls').value.trim(); if (!n) return ($('#tErr').textContent = 'Type a name for the class.');
    try { const s = await fbTok('tch'), id = newCid(), c = { id, name: n, teacher: store.get('tchName', ''), school: sid };
      await fsReq('tch', 'POST', '/tclasses', fsF({ owner: s.uid, name: n, teacher: c.teacher, school: sid, made: Date.now() }), '?documentId=' + id);
      await fsPatch('tch', `/schools/${sid}/classes/${id}`, { name: n, teacher: c.teacher });
      TC.cur = c; tchClass(); } catch (e) { $('#tErr').textContent = e.message; }
  };
  $('#sShow').onclick = async () => { $('#sLg').innerHTML = '<p class="note">Sending your reading, then loading…</p>'; try { await tchPush(true).catch(() => {}); const SS = await schFetch('tch', sid, { force: true }); const draw = () => { if (!$('#sLg')) return; LG.ed = LG.edW = { own: new Set(TC.cls.map((x) => x.id)), S: SS, redraw: () => draw() }; $('#sLg').innerHTML = `<div class="lgv">${schView(SS, '', '')}</div>`; LG.ed = null; lgWire($('#sLg'), draw); }; draw(); } catch (e) { $('#sLg').innerHTML = `<p class="note err">${clsEsc(e.message)}</p>`; } };
}
// Delete account (App Store rule): checks the password, removes the teacher's madrasahs, classes and pupils' entries, then the login itself
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#tDel')) tchDelAsk(); });
function tchDelAsk(msg) {
  const b = $('#tchBox'); if (!b || !FBS.tch) return;
  b.innerHTML = `<h3>Delete your teacher account</h3>
    <p class="note">This permanently deletes your login <b>${clsEsc(FBS.tch.email || '')}</b>, every class you made with its pupils and league totals, and any madrasah you set up (other teachers' classes stay, but leave that madrasah). This cannot be undone.</p>
    <div class="row"><label for="tDelPw">Your password</label><input type="password" id="tDelPw" autocomplete="current-password"></div>
    <p class="note err" id="tDelErr">${clsEsc(msg || '')}</p>
    <div class="row"><button class="btn danger" id="tDelGo">Delete everything</button><button class="btn alt" id="tDelNo">Cancel</button></div>`;
  $('#tDelNo').onclick = () => tchRender();
  $('#tDelGo').onclick = async () => {
    const pw = $('#tDelPw').value; if (!pw) return tchDelAsk('Type your password to confirm.');
    $('#tDelGo').disabled = true; $('#tDelErr').textContent = 'Deleting…';
    try {
      const s = fbKeep('tch', await fbPost(`${FB.auth}/accounts:signInWithPassword?key=${FB.apiKey}`, { email: FBS.tch.email, password: pw, returnSecureToken: true }));
      const q = (col) => fsReq('tch', 'POST', ':runQuery', { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: 'owner' }, op: 'EQUAL', value: { stringValue: s.uid } } } } });
      const docs = (r) => (Array.isArray(r) ? r : []).filter((x) => x.document).map((x) => fsO(x.document));
      const kids = async (path) => { const out = []; let t = ''; do { const r = await fsReq('tch', 'GET', path, null, '?pageSize=300' + (t ? '&pageToken=' + encodeURIComponent(t) : '')); (r.documents || []).forEach((x) => out.push(x.name.split('/').pop())); t = r.nextPageToken; } while (t); return out; };
      const del = (p) => fsReq('tch', 'DELETE', p).catch((e) => { if (e.code !== 404) throw e; });
      for (const c of docs(await q('tclasses'))) {
        for (const id of await kids(`/tclasses/${c.id}/students`)) await del(`/tclasses/${c.id}/students/${id}`);
        if (c.school) await del(`/schools/${c.school}/classes/${c.id}`).catch(() => {});
        await del(`/tclasses/${c.id}`);
      }
      for (const m of docs(await q('schools'))) {
        for (const id of await kids(`/schools/${m.id}/classes`)) await del(`/schools/${m.id}/classes/${id}`);
        await del(`/schools/${m.id}`);
      }
      await fbPost(`${FB.auth}/accounts:delete?key=${FB.apiKey}`, { idToken: FBS.tch.id });
      tchOut(); const t = $('#tchBox'); if (t) t.insertAdjacentHTML('afterbegin', '<p class="note">Your teacher account and its classes have been deleted.</p>');
    } catch (e) { tchDelAsk(/password|credential/i.test(e.message) ? 'That password is not right.' : e.message); }
  };
}
// the teacher's name for students: also renames their own line in every class league they have joined
async function tchNameSet(n) {
  n = String(n || '').trim().replace(/\s+/g, ' ').slice(0, 40); store.set('tchName', n);
  for (const t of tchIn()) await fsPatch('tch', `/tclasses/${t.cid}/students/${t.sid}`, { name: n || 'Teacher' }, 1).catch((e) => { if (e.code !== 404) throw e; });
}
function tchOut() { delete FBS.tch; store.set('fbS', FBS); TC = { cls: [], cur: null, kids: [] }; clsRender(); tchRender(); if (window.mineOpts) mineOpts(); }
// This app is for As-Suffa Institute only: no new madrasahs can be set up. A new teacher joins it with its code.
const SCH_NAME = window.SCHOOL.name, isOurSch = (x) => !!x && String(ourNm(x.name) || '').toLowerCase().replace(/[^a-z0-9]/g, '').includes(SCH_NAME.toLowerCase().replace(/[^a-z0-9]/g, ''));
async function tchStaffOk(b) {   // a teacher is someone the owner has added in Fruitful Deeds
  if (FBS.tch.ver) return true;
  let bad = '';
  try { const s = await fbTok('tch'), r = fsO(await fsReq('tch', 'GET', `/roles/${s.uid}`));
    if (['owner', 'admin', 'teacher'].includes(r.role)) { FBS.tch.ver = true; store.set('fbS', FBS); if (r.name && !store.get('tchName', '')) store.set('tchName', String(r.name).slice(0, 40)); return true; }
  } catch (e) { if (e.code !== 403 && e.code !== 404) bad = e.message; }
  b.innerHTML = `<p class="note">Signed in as <b>${clsEsc((FBS.tch || {}).email || '')}</b>.</p><p class="note err">${bad ? clsEsc(bad) : `This login is not a ${SCH_NAME} teacher. Ask the school to add you in Fruitful Deeds → Admin → Teachers.`}</p><div class="row"><button class="btn alt" id="tRe2">Try again</button><button class="btn alt" id="tOut2">Sign out</button></div>`;
  $('#tRe2').onclick = tchRender; $('#tOut2').onclick = tchOut; return false;
}
function schJoin() {
  const b = $('#tchBox');
  b.innerHTML = `<div class="row acctRow"><span class="note">Signed in as <b>${clsEsc(FBS.tch.email || '')}</b></span><button class="btn alt" id="tOut">Sign out</button></div>
    <h3>${SCH_NAME}</h3><p class="note">${SCH_NAME} is not set up here yet: the owner needs to sign in on this page once. Then press Teacher again.</p>
    <div class="row"><input type="text" id="sCode" placeholder="Madrasah code" autocapitalize="characters" autocomplete="off"><button class="btn" id="sJoin">Join</button></div><p class="note err" id="sfErr"></p>`;
  $('#tOut').onclick = tchOut;
  $('#sJoin').onclick = async () => { const id = cidOf($('#sCode').value), err = (m) => { $('#sfErr').textContent = m; }; if (!id) return err('That code is not complete — it has 12 letters and numbers.');
    try { await fsReq('tch', 'GET', `/schools/${id}`); TC.sid = id; store.set('tchSch', id); tchRender(); } catch (e) { err(e.code === 404 || e.code === 403 ? 'No madrasah with that code — check it with another teacher.' : e.message); } };
}
// edit the madrasah: name, logo and an optional stamp for the report cards
function schForm(S) {
  if (!S) return schJoin();
  const b = $('#tchBox'), pic = { logo: S ? S.logo || '' : '', stamp: S ? S.stamp || '' : '' };
  b.innerHTML = `<div class="row acctRow">${TC.schools && TC.schools.length ? '<button class="btn alt" id="sfBack">← Back</button>' : `<span class="note acctNote">Signed in as <b>${clsEsc(FBS.tch.email || '')}</b></span><button class="btn alt" id="tOut">Sign out</button>`}</div>
    <h3>${S ? 'Edit ' + clsEsc(S.name) : 'Set up your madrasah'}</h3>
    <p class="note">${S ? '' : 'Your madrasah gets its own classes and league. Its logo appears in the fireworks, on the report card and around the app for your students.'}</p>
    <div class="row"><label for="sfName">Name</label><input type="text" id="sfName" maxlength="80" placeholder="e.g. As-Suffa Institute" value="${clsEsc(S ? S.name : '')}"></div>
    <div class="sfPics"><div class="sfPic"><b>Logo</b><div class="pv" id="pvLogo"></div><label class="btn alt">Choose a picture<input type="file" accept="image/*" id="sfLogo" hidden></label><button class="btn alt sm" id="sfLogoX">No logo</button></div>
      <div class="sfPic"><b>Stamp for report cards <span class="note">(optional)</span></b><div class="pv" id="pvStamp"></div><label class="btn alt">Choose a picture<input type="file" accept="image/*" id="sfStamp" hidden></label><button class="btn alt sm" id="sfStampX">Use a plain stamp</button></div></div>
    <p class="note">A white background is taken away automatically. A photo of your stamp on white paper works well.</p>
    <p class="note err" id="sfErr"></p>
    <div class="row"><button class="btn" id="sfGo">${S ? 'Save' : 'Create my madrasah'}</button></div>
    ${S ? '' : `<h3>Or join another teacher's madrasah</h3><div class="row"><input type="text" id="sCode" placeholder="Madrasah code from the other teacher" autocapitalize="characters" autocomplete="off"><button class="btn alt" id="sJoin">Join with this code</button></div>`}`;
  const show = () => { $('#pvLogo').innerHTML = pic.logo ? `<img src="${pic.logo}" alt="">` : '<span class="note">None</span>';
    $('#pvStamp').innerHTML = `<img src="${pic.stamp || 'img/stamp.png'}" alt="">`; };
  show(); $('#sfName').oninput = show;
  const err = (m) => { $('#sfErr').textContent = m; };
  if ($('#sfBack')) $('#sfBack').onclick = () => { TC.mode = ''; tchRender(); }; if ($('#tOut')) $('#tOut').onclick = tchOut;
  $('#sfLogo').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; err('Preparing the picture…'); try { pic.logo = await pictureData(f, 320, false); err(''); show(); } catch (x) { err('That picture could not be opened.'); } };
  $('#sfStamp').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; err('Preparing the picture…'); try { pic.stamp = await pictureData(f, 520, true); err(''); show(); } catch (x) { err('That picture could not be opened.'); } };
  $('#sfLogoX').onclick = () => { pic.logo = ''; show(); }; $('#sfStampX').onclick = () => { pic.stamp = ''; show(); };
  $('#sfGo').onclick = async () => {
    const n = $('#sfName').value.trim(); if (!n) return err('Type the name of the madrasah.');
    err('Saving…');
    try {
      if (pic.logo && !/^data:/.test(pic.logo)) pic.logo = await pictureData(await (await fetch(pic.logo)).blob(), 320, false);
      const s = await fbTok('tch'), o = { name: n, logo: pic.logo, stamp: pic.stamp, up: Date.now() };
      if (S) { await fsPatch('tch', `/schools/${S.id}`, o, 1); }
      else return;   // no new madrasahs
      TC.mode = ''; tchRender();
    } catch (e) { err(e.message); }
  };
  if ($('#sJoin')) $('#sJoin').onclick = async () => { const id = cidOf($('#sCode').value); if (!id) return err('That code is not complete — it has 12 letters and numbers.');
    try { await fsReq('tch', 'GET', `/schools/${id}`); TC.sid = id; store.set('tchSch', id); TC.mode = ''; tchRender(); } catch (e) { err(e.code === 404 || e.code === 403 ? 'No madrasah with that code — check it with the teacher who made it.' : e.message); } };
}
// Fruitful Deeds master export → classes and children (full names, with their fruit). Already-imported children are skipped.
const fdNm = (p) => `${p.first || ''} ${p.last || ''}`.trim().replace(/\s+/g, ' ').slice(0, 40);
const fdSh = (p) => { const f = String(p.first || '').trim().split(/\s+/)[0] || '', l = String(p.last || '').trim(); return (f + (l ? ' ' + l[0].toUpperCase() + '.' : '')).slice(0, 40); };   // how names were shortened before: still recognised
const fdKey = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const fdId = (pid) => ('F' + String(pid).replace(/[^A-Za-z0-9_-]/g, '')).slice(0, 60);
async function fdImport(file, sid) {
  let d; try { d = JSON.parse(await file.text()); if (!d || d.app !== 'lantern-tracker' || !d.classes || !d.pupils) throw 0; }
  catch (e) { return clsDlg('<h3>Not a Fruitful Deeds file</h3><p class="note">Choose the master export (backup) file from Fruitful Deeds: Admin → Master export. It ends in .json.</p><div class="row"><button class="btn alt" data-dlgx>Close</button></div>'); }
  const kids = {}; for (const [id, p] of Object.entries(d.pupils)) { if (!p || !p.cid || !(p.first || p.last)) continue; (kids[p.cid] ||= []).push({ id, ...p }); }
  const cls = Object.entries(d.classes).map(([id, c]) => ({ id, name: String((c && c.name) || 'Class').trim().slice(0, 80), kids: (kids[id] || []).sort((a, b) => fdNm(a).localeCompare(fdNm(b))) })).filter((c) => c.kids.length).sort((a, b) => a.name.localeCompare(b.name));
  if (!cls.length) return clsDlg('<h3>No classes in this file</h3><p class="note">The file has no classes with children in them.</p><div class="row"><button class="btn alt" data-dlgx>Close</button></div>');
  const mineOf = (c) => TC.cls.find((x) => x.fd === c.id) || TC.cls.find((x) => x.school === sid && fdKey(x.name) === fdKey(c.name));
  clsDlg(`<h3>Import from Fruitful Deeds</h3><p class="note">Tick the classes to add. Classes you already have get only their new children.</p>
    <div class="fdList">${cls.map((c, i) => `<label class="tg"><input type="checkbox" data-fi="${i}" checked> <b>${clsEsc(c.name)}</b> · ${c.kids.length} children${mineOf(c) ? ' <span class="note">(already here: new children only)</span>' : ''}</label>`).join('')}</div>
    <p class="note" id="fdMsg"></p><div class="row"><button class="btn" id="fdGo">Import</button><button class="btn alt" data-dlgx>Cancel</button></div>`, (dl) => {
    dl.querySelector('#fdGo').onclick = async () => {
      const go = dl.querySelector('#fdGo'), msg = (t) => { const m = dl.querySelector('#fdMsg'); if (m) m.textContent = t; };
      const pick = [...dl.querySelectorAll('[data-fi]')].filter((x) => x.checked).map((x) => cls[+x.dataset.fi]); if (!pick.length) return msg('Tick at least one class.');
      go.disabled = true; let nc = 0, nk = 0, skip = 0;
      try {
        const s = await fbTok('tch');
        for (const c of pick) {
          let mc = mineOf(c);
          if (!mc) {
            const id = newCid(); msg(`Making ${c.name}…`);
            await fsReq('tch', 'POST', '/tclasses', fsF({ owner: s.uid, name: c.name, teacher: store.get('tchName', ''), school: sid, made: Date.now(), fd: c.id }), '?documentId=' + id);
            await fsPatch('tch', `/schools/${sid}/classes/${id}`, { name: c.name, teacher: store.get('tchName', '') });
            mc = { id, name: c.name, school: sid, fd: c.id }; TC.cls.push(mc); nc++;
          }
          const have = await fsList('tch', `/tclasses/${mc.id}/students`), ids = new Set(have.map((k) => k.id)), fds = new Set(have.map((k) => k.fd).filter(Boolean)), names = new Set(have.map((k) => fdKey(k.name))), typed = new Set(have.filter((k) => !k.fd).map((k) => fdKey(k.name)));
          for (const p of c.kids) {
            const n = fdNm(p), did = fdId(p.id);
            const was = have.find((k) => k.id === did || k.fd === p.id);
            if (was && fdKey(was.name) === fdKey(fdSh(p)) && was.name !== n) { msg(`${c.name}: ${n}…`); await fsPatch('tch', `/tclasses/${mc.id}/students/${was.id}`, { name: n }); }   // a name shortened by an earlier import
            if (ids.has(did) || fds.has(p.id) || names.has(fdKey(n)) || typed.has(fdKey(fdSh(p)))) { skip++; continue; }
            msg(`${c.name}: adding ${n}…`);
            try { await fsReq('tch', 'POST', `/tclasses/${mc.id}/students`, fsF({ name: n, dev: '', m: '', mem: 0, rd: 0, up: 0, fruit: String(p.fruit || ''), fd: String(p.id) }), '?documentId=' + did); nk++; names.add(fdKey(n)); }
            catch (e) { if (e.code === 409) skip++; else throw e; }
          }
        }
        clsDlg(`<h3>Imported ✓</h3><p class="note">${nc ? `${nc} new class${nc === 1 ? '' : 'es'}, ` : ''}${nk} child${nk === 1 ? '' : 'ren'} added${skip ? `, ${skip} already here (not added again)` : ''}.</p><div class="row"><button class="btn" data-dlgx>OK</button></div>`);
        tchRender();
      } catch (e) { go.disabled = false; msg(e.message + (nk ? ` (${nk} children were added before this)` : '')); tchRender(); }
    };
  });
}
async function linkCls(sid, c) {
  await fsPatch('tch', `/schools/${sid}/classes/${c.id}`, { name: c.name, teacher: c.teacher || store.get('tchName', '') });
  await fsPatch('tch', `/tclasses/${c.id}`, { school: sid }, 1); c.school = sid;
}
async function tchClass() {
  const b = $('#tchBox'), c = TC.cur;
  b.innerHTML = `<div class="row"><button class="btn alt" id="tBack">← ${clsEsc((TC.schools.find((x) => x.id === c.school) || {}).name || 'All classes')}</button></div>
    <h3>${clsEsc(c.name)}</h3>
    <div class="qrWrap"><div><p class="note">Pupils type this class code in the app (Settings → Student → Join a class):</p><div class="code">${cidShow(c.id)}</div>
      <p class="note">Keep it within your class: anyone with this code can pick an unclaimed name. You can unlink a name at any time.</p><div class="row"><button class="btn alt" id="tBig">Show it full screen</button></div></div></div>
    <label class="tg tIn"><input type="checkbox" id="tInMe" ${tchIn().some((t) => t.cid === c.id) ? 'checked' : ''}> Show my own reading and memorisation in this class's league</label>
    ${c.school ? `<label class="tg tIn"><input type="checkbox" id="tHide"> Hide this class from the madrasah league (pupils of other classes won't see it; its own pupils and teachers still do)</label><p class="note" id="tHideOk"></p>` : ''}
    <div class="row"><label for="tInNm">Your name in the league</label><input type="text" id="tInNm" maxlength="40" placeholder="e.g. Ustaadh Yusuf" value="${clsEsc(store.get('tchName', ''))}"></div><p class="note" id="tInOk"></p>
    <h3>Message to the class</h3><p class="note">Shown at the top of the class league on every student's phone.</p>
    <textarea id="tMsg" rows="3" maxlength="400" placeholder="e.g. So for such a reward, let everyone race to compete. (83:26)">${clsEsc(c.msg || '')}</textarea>
    <div class="row"><button class="btn" id="tMsgGo">Post message</button><button class="btn alt" id="tMsgDel">Remove message</button><span class="note" id="tMsgOk"></span></div>
    <h3>Students</h3><p class="note">Add your students' names (one per line). Each child scans the code, then taps their own name.</p>
    <textarea id="tNames" rows="4" placeholder="Ahmed Khan&#10;Maryam Ali"></textarea><div class="row"><button class="btn" id="tAdd">Add names</button></div><p class="note err" id="tErr"></p>
    <div id="tKids"><p class="note">Loading…</p></div>
    <h3>League</h3><div id="tLg"></div>
    <details class="tDel"><summary>Delete this class</summary><p class="note">This removes the class, its QR code and the league for everyone in it.</p><button class="btn alt" id="tDelGo">Delete ${clsEsc(c.name)}</button></details>`;
  $('#tBack').onclick = () => { TC.cur = null; tchRender(); };
  if (c.school && $('#tHide')) {
    const sp = `/schools/${c.school}/classes/${c.id}`, hb = $('#tHide'), ok = (m) => { const e = $('#tHideOk'); if (e) e.textContent = m; };
    fsReq('tch', 'GET', sp).then((j) => { hb.checked = !!fsO(j).hid; }).catch(() => {});
    hb.onchange = async () => { const on = hb.checked; try { await fsPatch('tch', sp, { hid: on }); if (schoolScreen.S) schoolScreen.S.at = 0; ok(on ? 'Hidden from the madrasah league ✓' : 'Shown in the madrasah league ✓'); } catch (x) { hb.checked = !on; ok(x.message); } };
  }
  $('#tInNm').onchange = async () => { const ok = (m) => { $('#tInOk').textContent = m; }; try { await tchNameSet($('#tInNm').value); ok(tchIn().some((t) => t.cid === c.id) ? 'Your name in the league is changed ✓' : 'Saved ✓'); loadKids(); } catch (x) { ok(x.message); } };
  $('#tInMe').onchange = async (e) => {
    const on = e.target.checked, s = await fbTok('tch'), sid = 'T' + s.uid.slice(0, 27), ok = (m) => { $('#tInOk').textContent = m; };
    try {
      if (on) { await fsReq('tch', 'PATCH', `/tclasses/${c.id}/students/${sid}`, fsF({ name: (store.get('tchName', '') || 'Teacher').slice(0, 40), dev: s.uid, teacher: true, ...myStats() }));
        store.set('tchIn', [...tchIn().filter((t) => t.cid !== c.id), { cid: c.id, sid }]); ok('You are in the league ✓'); }
      else { await fsReq('tch', 'DELETE', `/tclasses/${c.id}/students/${sid}`); store.set('tchIn', tchIn().filter((t) => t.cid !== c.id)); ok('You are no longer in the league'); }
      loadKids();
    } catch (x) { e.target.checked = !on; ok(x.message); }
  };
  const postMsg = async (msg) => { try { await fsPatch('tch', `/tclasses/${c.id}`, { msg, msgT: Date.now() }, 1); c.msg = msg; c.msgT = Date.now(); $('#tMsgOk').textContent = msg ? 'Posted ✓' : 'Removed'; if (!msg) $('#tMsg').value = ''; drawLg(); } catch (e) { $('#tMsgOk').textContent = e.message; } };
  $('#tMsgGo').onclick = () => postMsg($('#tMsg').value.trim().slice(0, 400)); $('#tMsgDel').onclick = () => postMsg('');
  const drawLg = () => { const el = $('#tLg'); if (!el) return; LG.ed = LG.edW = { own: new Set([c.id]), redraw: () => { loadKids(); } }; el.innerHTML = `<div class="lgv">${lgView(c, TC.kids || [], ((tchIn().find((t) => t.cid === c.id)) || {}).sid || '', Date.now())}</div>`; LG.ed = null; lgWire(el, drawLg); };
  const link = 'QURANHUB-CLASS:' + c.id;
  $('#tBig').onclick = () => Promise.resolve().then(() => clsDlg(`<h3 style="text-align:center">${clsEsc(c.name)}</h3><div class="code" style="text-align:center;font-size:2.4em;letter-spacing:.08em;margin:18px 0">${cidShow(c.id)}</div><div class="row" style="justify-content:center"><button class="btn alt" data-dlgx>Close</button></div>`));
  $('#tAdd').onclick = async () => {
    const names = [...new Set($('#tNames').value.split(/\n|,/).map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean))].slice(0, 200);
    if (!names.length) return ($('#tErr').textContent = 'Type at least one name.');
    try { for (const n of names) await fsReq('tch', 'POST', `/tclasses/${c.id}/students`, fsF({ name: n.slice(0, 40), dev: '', m: '', mem: 0, rd: 0, up: 0 })); $('#tNames').value = ''; $('#tErr').textContent = ''; loadKids(); }
    catch (e) { $('#tErr').textContent = e.message; loadKids(); }
  };
  $('#tDelGo').onclick = async () => {
    try { for (const k of TC.kids) await fsReq('tch', 'DELETE', `/tclasses/${c.id}/students/${k.id}`); await fsReq('tch', 'DELETE', `/tclasses/${c.id}`); TC.cur = null; toast('Class deleted.'); tchRender(); }
    catch (e) { $('#tErr').textContent = e.message; }
  };
  async function loadKids() {
    try {
      TC.kids = (await fsList('tch', `/tclasses/${c.id}/students`)).sort((a, b) => a.name.localeCompare(b.name));
      const m = monKey();
      $('#tKids').innerHTML = TC.kids.length ? `<table class="tKids"><thead><tr><th>Name</th><th>Joined</th><th>Memorised</th><th>Reading</th><th></th></tr></thead><tbody>${TC.kids.map((k) => `<tr><td>${k.fruit ? `<img class="frS" src="img/fruit/${clsEsc(k.fruit)}.png" alt="">` : ''}${clsEsc(k.name)}${k.teacher ? ' <span class="tBadge">teacher</span>' : ''}</td><td>${k.dev || k.devs ? '✓' + (String(k.devs || '').split(',').filter(Boolean).length ? ` <span class="note">(${String(k.devs).split(',').filter(Boolean).length + (k.dev ? 1 : 0)} devices)</span>` : '') : '<span class="note">not yet</span>'}</td><td>${k.m === m ? k.mem || 0 : 0}</td><td>${fmtRd(k.m === m ? k.rd || 0 : 0)}</td>
        <td class="acts">${(k.dev || k.devs) && !k.teacher ? `<button class="btn alt sm" data-un="${clsEsc(k.id)}">Unlink</button>` : ''}${k.teacher ? '' : `<button class="btn alt sm" data-pin="${clsEsc(k.id)}">🔑</button>`}<button class="btn alt sm" data-rm="${clsEsc(k.id)}">Remove</button></td></tr>`).join('')}</tbody></table><p class="note">Memorised is this month's āyāt, Reading is this month's reading time. "Unlink" frees a name so the right child can join with it. 🔑 shows a pupil's secret number, which they type to use SchoolTilaawah on another device; tap it again to give them a new one.</p>` : '<p class="note">No names yet.</p>';
      $('#tKids').querySelectorAll('[data-un]').forEach((x) => x.onclick = async () => { try { await fsPatch('tch', `/tclasses/${c.id}/students/${x.dataset.un}`, { dev: '', devs: '', dv: '' }, 1); loadKids(); } catch (e) { toast(e.message); } });
      // 🔑: shows the pupil's secret number (for another device); tap again for a new one
      $('#tKids').querySelectorAll('[data-pin]').forEach((x) => x.onclick = async () => {
        const pp = PIN_P(c.id, x.dataset.pin);
        try {
          if (x.dataset.shown) { const pin = String(1000 + Math.floor(Math.random() * 9000)); await fsPatch('tch', pp, { pin }); x.textContent = '🔑 ' + pin; x.title = 'New secret number'; return; }
          let pin = ''; try { pin = fsO(await fsReq('tch', 'GET', pp)).pin || ''; } catch (e) { if (e.code !== 404) throw e; }
          x.dataset.shown = '1'; x.textContent = pin ? '🔑 ' + pin : '🔑 none — tap to make one'; x.title = 'Tap again for a new secret number';
        } catch (e) { toast(e.code === 403 ? 'Not allowed — publish the new database rules first.' : e.message, 5000); } });
      $('#tKids').querySelectorAll('[data-rm]').forEach((x) => x.onclick = async () => {
        if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Tap again to remove'; return; }
        try { await fsReq('tch', 'DELETE', `/tclasses/${c.id}/students/${x.dataset.rm}`); loadKids(); } catch (e) { toast(e.message); } });
      drawLg();
    } catch (e) { $('#tKids').innerHTML = `<p class="note err">${clsEsc(e.message)}</p>`; }
  }
  loadKids();
}


// ---- Revision (all versions but the school one): the juz you know, split over a number of days; one portion a day,
// done when recited from memory (Memorise / by-heart mode); an email to a chosen address when it is done ----
const RV = Object.assign({ mj: 0, mk: '0', mAuto: [], juz: [], days: 7, start: '', notify: true, time: '07:00', name: '', email: '', heard: {}, done: {}, pend: [] }, store.get('rvPlan', {}));
// the plan's settings (newest edit wins, by RV.pt) and its progress (added together from every device)
const RV_PLAN = ['juz', 'custom', 'days', 'start', 'mj', 'mk', 'mAuto', 'notify', 'time', 'name', 'email'];
function rvAdopt(S) {
  if (!S) return false; let ch = false;
  if ((S.pt || 0) > (RV.pt || 0)) { for (const k of RV_PLAN) { if (k in S) RV[k] = S[k]; else delete RV[k]; } RV.pt = S.pt; ch = true; }
  for (const k of ['done', 'heard', 'looks']) { const a = S[k] || {}, o = RV[k] || (RV[k] = {});
    for (const x in a) { const v = typeof a[x] === 'number' && typeof o[x] === 'number' ? Math.max(a[x], o[x]) : (o[x] || a[x]); if (o[x] !== v) { o[x] = v; ch = true; } } }
  return ch;
}
function rvSave() { rvAdopt(store.get('rvPlan', null)); store.set('rvPlan', RV); }
const rvEdited = () => { RV.pt = Date.now(); };   // the user changed the plan itself
// another device's plan arrived (or this device was opened again): take it, and redraw
function rvReload() { if (rvAdopt(store.get('rvPlan', null))) { try { rvSync(); } catch (e) {} if ($('#rvBox') && $('#rvBox').closest('.sheet.open')) showRv(); } }
window.addEventListener('qh-sync', (e) => { if (!e.detail || !e.detail.keys || e.detail.keys.includes('rvPlan')) rvReload(); });
const rvDK = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function rvParts() {                                   // the known juz split into RV.days portions of about equal length (whole āyāt)
  const key = (RV.custom ? [...new Set(RV.juz)] : [...new Set(RV.juz)].sort((a, b) => a - b)).join(',') + '/' + RV.days + (RV.custom ? 'c' : '');
  if (rvParts.k !== key || !W.length) { rvParts.k = key; rvParts.v = rvParts0(); } return rvParts.v;
}
function rvParts0() {
  const J = RV.custom ? [...new Set(RV.juz)] : [...new Set(RV.juz)].sort((a, b) => a - b); if (!J.length) return [];   // custom: in the order chosen
  const vs = []; for (const j of J) { const a = juzStartG[j - 1], b = j < 30 ? juzStartG[j] : 6236; for (let g = a; g < b; g++) vs.push(g); }
  const wt = new Array(6236).fill(0); for (const w of W) if (w.n) wt[w.v]++;
  // a surah shorter than a quarter of a juz is never split; a longer one may be split where a juz begins
  const sw = new Array(115).fill(0); let all = 0; for (let g = 0; g < 6236; g++) { sw[sOfG(g)] += wt[g]; all += wt[g]; }
  const q = all / 30 / 4, jz = (g) => juzStartG.filter((x) => x <= g).length;
  const U = []; for (const g of vs) { const su = sOfG(g), j = jz(g), L = U[U.length - 1]; if (!L || L.s !== su || (sw[su] >= q && L.j !== j) || g !== L.gs[L.gs.length - 1] + 1) U.push({ s: su, j, gs: [], w: 0 }); const u = U[U.length - 1]; u.gs.push(g); u.w += wt[g]; }
  { const t0 = U.reduce((a, u) => a + u.w, 0), per = t0 / Math.max(1, RV.days), U2 = [];   // a surah longer than a day's share is split by āyāt
    for (const u of U) { const k = Math.round(u.w / per); if (k < 2) { U2.push(u); continue; } let c = { s: u.s, j: u.j, gs: [], w: 0 }, n = 1, cum = 0;
      for (const g of u.gs) { cum += wt[g]; if (c.gs.length && cum - wt[g] / 2 > u.w * n / k && n < k) { U2.push(c); c = { s: u.s, j: u.j, gs: [], w: 0 }; n++; } c.gs.push(g); c.w += wt[g]; } U2.push(c); }
    U.length = 0; U.push(...U2); }
  const tot = U.reduce((a, u) => a + u.w, 0), N = Math.max(1, Math.min(RV.days, U.length)), out = []; let acc = 0, cur = [];
  U.forEach((u, i) => { const mid = acc + u.w / 2; if (cur.length && out.length < N - 1 && (mid > tot * (out.length + 1) / N || U.length - i <= N - 1 - out.length)) { out.push(cur); cur = []; } cur.push(...u.gs); acc += u.w; });
  if (cur.length) out.push(cur); return out;
}
// the juz being memorised now: the part already known (chosen in the list) plus the āyāt finished in Memorise mode
const jzRange = (j) => [juzStartG[j - 1], j < 30 ? juzStartG[j] : 6236];
function rvNew() {
  const out = new Set(), known = new Set(RV.juz);
  if (RV.mj) { const [a, b] = jzRange(RV.mj), [d, gs] = String(RV.mk || '0').split(':'), g = +gs;
    if (d === 's' && g >= a && g < b) for (let x = a; x <= g; x++) out.add(x);
    else if (d === 'e' && g >= a && g < b) for (let x = g; x < b; x++) out.add(x); }
  for (const g of RV.mAuto || []) { const j = juzStartG.filter((x) => x <= g).length; if (!known.has(j)) out.add(g); }
  return [...out].sort((x, y) => x - y);
}
function rvRuns(gs) {                                  // separate stretches of āyāt, e.g. "Al-Anfal 41–42 · An-Naba 1 – An-Nas 6"
  const runs = []; for (const g of gs) { const L = runs[runs.length - 1]; if (L && g === L[1] + 1) L[1] = g; else runs.push([g, g]); }
  const t = (r) => { const s0 = sOfG(r[0]), s1 = sOfG(r[1]), a0 = r[0] - VOFF[s0] + 1, a1 = r[1] - VOFF[s1] + 1; return s0 === s1 ? `${NAMES[s0 - 1]} ${a0 === a1 ? a0 : a0 + '–' + a1}` : `${NAMES[s0 - 1]} ${a0} – ${NAMES[s1 - 1]} ${a1}`; };
  return runs.length > 3 ? runs.slice(0, 2).map(t).join(' · ') + ` and ${runs.length - 2} more` : runs.map(t).join(' · ');
}
function rvTodayGs(dk) { const P = rvParts(), i = rvTodayIdx(dk), a = i >= 0 ? P[i] : []; return [...new Set([...a, ...rvNew()])].sort((x, y) => x - y); }
function rvMkOpts(j) {                                 // "how much I know": from the start of the juz up to …, or from its end back to …
  const [a, b] = jzRange(j), pg = (g) => W[firstK(g)].p, nm = (g) => { const s0 = sOfG(g); return `${NAMES[s0 - 1]} ${g - VOFF[s0] + 1}`; };
  const up = [], back = [];
  for (let g = a; g < b; g++) {
    if (g + 1 === b || pg(g + 1) !== pg(g) || sOfG(g + 1) !== sOfG(g)) up.push(`<option value="s:${g}">up to ${nm(g)} (page ${pg(g)})</option>`);
    if (g === a || pg(g - 1) !== pg(g) || sOfG(g - 1) !== sOfG(g)) back.push(`<option value="e:${g}">back to ${nm(g)} (page ${pg(g)})</option>`);
  }
  return `<option value="0">Nothing yet</option><optgroup label="From the start of the juz">${up.join('')}</optgroup><optgroup label="From the end of the juz">${back.reverse().join('')}</optgroup>`;
}
function rvMemAdd(r) {                                 // a section finished in Memorise mode joins the daily revision
  if (!r) return;
  const A = new Set(RV.mAuto || []); let n = 0; for (let g = r[0]; g <= r[1]; g++) if (!A.has(g)) { A.add(g); n++; }
  RV.mAuto = [...A].sort((x, y) => x - y); if (!RV.mj) RV.mj = juzStartG.filter((x) => x <= r[0]).length; if (!RV.start) RV.start = today();
  rvSave(); rvSync(); if (n) setTimeout(() => toast(`Added to your daily revision: ${selName(r)}`, 3500), 2500);
  if (EDITION === 'school') { const gs = []; for (let g = r[0]; g <= r[1]; g++) gs.push(g); memAdd(gs); }
}
function rvDayN(dk) { if (!RV.start) return 0; const n = Math.round((new Date((dk || today()) + 'T12:00') - new Date(RV.start + 'T12:00')) / 864e5); return n; }
function rvTodayIdx(dk) { const P = rvParts(); if (!P.length) return -1; const n = rvDayN(dk); return ((n % P.length) + P.length) % P.length; }
function rvSurahs(gs) { const ss = [...new Set(gs.map(sOfG))]; return ss.length > 3 ? `${NAMES[ss[0] - 1]} – ${NAMES[ss[ss.length - 1] - 1]} (${ss.length} surahs)` : ss.map((x) => NAMES[x - 1]).join(' · '); }
function rvLabel(gs) {
  const g0 = gs[0], g1 = gs[gs.length - 1], s0 = sOfG(g0), s1 = sOfG(g1), p0 = W[firstK(g0)].p; let k = firstK(g1); while (k + 1 < W.length && W[k + 1].v === g1) k++;
  const j0 = juzStartG.filter((x) => x <= g0).length, j1 = juzStartG.filter((x) => x <= g1).length;
  return `${NAMES[s0 - 1]} ${g0 - VOFF[s0] + 1} – ${s1 !== s0 ? NAMES[s1 - 1] + ' ' : ''}${g1 - VOFF[s1] + 1} · pages ${p0}–${W[k].p} · Juz ${j0}${j1 !== j0 ? '–' + j1 : ''}`;
}
function rvProgress(dk) { const gs = rvTodayGs(dk); if (!gs.length) return [0, 0]; const H = new Set(RV.heard[dk || today()] || []); return [gs.filter((g) => H.has(g)).length, gs.length]; }
// an āyah recited from memory (Memorise mode, most of its words heard correctly) counts towards today's revision
function rvVerse(v) {
  if (!RV.start || !listening || (opt.mode !== 'hide' && RV.sess !== today())) return;   // (a quick look at the page during today's revision is allowed)
  const dk = today(), TG = rvTodayGs(dk); if (!TG.length || RV.done[dk] || !TG.includes(v)) return;
  let n = 0, ok = 0; for (let k = firstK(v); k >= 0 && k < W.length && W[k].v === v; k++) if (W[k].n) { n++; if (wst[k] === 1) ok++; }
  if (!n || ok / n < 0.75) return;
  const H = RV.heard[dk] || (RV.heard[dk] = []); if (H.includes(v)) return; H.push(v);
  for (const d in RV.heard) if (d < rvDK(new Date(Date.now() - 8 * 864e5))) delete RV.heard[d];
  const [a, b] = rvProgress(dk);
  rvLog(dk);
  if (a >= b) {                                       // the whole day's schedule, every āyah, recited from memory
    RV.done[dk] = 1; rvLog(dk); rvSave(); rvSync();
    rvBanner();
    if (RV.email) { RV.pend.push({ d: dk, l: rvDayLabel(dk), k: (RV.looks || {})[dk] || 0, n: b }); rvSave(); rvSend(); }
  } else rvSave();
  if ($('#sPlan').classList.contains('open')) showRv();
}
// the revision log (kept for good): each day's āyāt, how many were recited, how many looks, and whether it was finished
function rvLog(dk) {
  dk = dk || today(); const [a, b] = rvProgress(dk); if (!b) return;
  const L = RV.log || (RV.log = {}); L[dk] = { n: b, h: a, k: (RV.looks || {})[dk] || 0, d: RV.done[dk] ? 1 : 0, l: rvDayLabel(dk) };
  const ks = Object.keys(L).sort(); if (ks.length > 730) for (const x of ks.slice(0, ks.length - 730)) delete L[x];
}
function rvLook() {                                    // a look at the page during today's revision: counted, emailed and logged
  RV.looks = RV.looks || {}; for (const d in RV.looks) if (d < rvDK(new Date(Date.now() - 8 * 864e5))) delete RV.looks[d];
  RV.looks[today()] = (RV.looks[today()] || 0) + 1; rvLog(); rvSave(); return RV.looks[today()];
}
function rvChart() {                                   // looks per 100 āyāt, day by day: fewer looks = stronger memory
  const L = RV.log || {}, ks = Object.keys(L).sort().slice(-30); if (!ks.length) return '<p class="note">Your progress appears here after your first day of revision.</p>';
  const v = ks.map((k) => (L[k].n ? L[k].k / L[k].n * 100 : 0)), mx = Math.max(5, ...v), W0 = 600, H0 = 170, bw = Math.min(36, (W0 - 40) / ks.length);
  const bars = ks.map((k, i) => { const x = 34 + i * bw, h = v[i] / mx * (H0 - 40), e = L[k], col = !e.d ? '#c9b98f' : e.k ? '#b8892f' : '#1f5d43';
    return `<rect x="${(x + 2).toFixed(1)}" y="${(H0 - 22 - h).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="2" fill="${col}"><title>${k}: ${e.k} look${e.k === 1 ? '' : 's'} · ${e.h} of ${e.n} āyāt${e.d ? ' · finished' : ''}</title></rect>`
      + (i % Math.ceil(ks.length / 8) === 0 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${H0 - 6}" font-size="10" text-anchor="middle" fill="#6b6b5f">${k.slice(5)}</text>` : ''); }).join('');
  const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, last = v.slice(-7), prev = v.slice(-14, -7);
  const trend = prev.length && last.length ? (avg(last) < avg(prev) ? `fewer looks than the week before (${avg(last).toFixed(1)} against ${avg(prev).toFixed(1)} per 100 āyāt) — your memory is getting stronger` : avg(last) > avg(prev) ? `more looks than the week before (${avg(last).toFixed(1)} against ${avg(prev).toFixed(1)} per 100 āyāt)` : 'the same as the week before') : '';
  const fin = ks.filter((k) => L[k].d).length, clean = ks.filter((k) => L[k].d && !L[k].k).length;
  return `<svg class="rvChart" viewBox="0 0 ${W0} ${H0}" role="img" aria-label="Looks per 100 āyāt each day"><text x="40" y="12" font-size="10" fill="#6b6b5f">looks per 100 āyāt</text><text x="28" y="${(H0 - 22 - (H0 - 40)).toFixed(0)}" font-size="10" text-anchor="end" fill="#6b6b5f">${mx.toFixed(mx < 10 ? 1 : 0)}</text><line x1="32" y1="${H0 - 22}" x2="${W0}" y2="${H0 - 22}" stroke="#d8ccae"/>${bars}</svg>
    <p class="note"><span style="color:#1f5d43">■</span> finished with no looks · <span style="color:#b8892f">■</span> finished with looks · <span style="color:#c9b98f">■</span> not finished. ${fin} of the last ${ks.length} day${ks.length > 1 ? 's' : ''} finished, ${clean} without a single look.${trend ? ' This week: ' + trend + '.' : ''}</p>
    <details class="rvLogL"><summary>The log</summary><ol>${ks.slice().reverse().map((k) => `<li><b>${k}</b> ${L[k].d ? '✓' : '·'} ${L[k].h} of ${L[k].n} āyāt · ${L[k].k} look${L[k].k === 1 ? '' : 's'} <span>${(L[k].l || '').replace(/</g, '&lt;')}</span></li>`).join('')}</ol></details>`;
}
function rvDayLabel(dk) {
  const P = rvParts(), i = rvTodayIdx(dk), N = rvNew(), parts = [];
  if (i >= 0) parts.push(rvLabel(P[i])); if (N.length) parts.push(`new memorisation: ${rvRuns(N)} (${N.length} āyāt)`);
  return parts.join(' + ');
}
function rvBanner() {
  let o = $('#rvDone'); if (!o) { o = document.createElement('div'); o.id = 'rvDone'; document.body.appendChild(o); o.onclick = () => o.classList.remove('on'); }
  o.innerHTML = `<div><b>✓ Today's revision is complete</b><span>Masha'Allah${RV.name ? ', ' + RV.name.replace(/</g, '&lt;') : ''}!${RV.email ? ' An email is on its way to ' + RV.email.replace(/</g, '&lt;') + '.' : ''}</span></div>`;
  o.classList.add('on'); clearTimeout(rvBanner.t); rvBanner.t = setTimeout(() => o.classList.remove('on'), 7000);
}
async function rvSend() {                              // the "done" emails waiting to go (kept until they are sent)
  if (!RV.email || !RV.pend.length || rvSend.busy) return; rvSend.busy = true;
  const nm = (RV.name || '').trim() || 'The reciter';
  while (RV.pend.length) {
    const x = RV.pend[0], dt = new Date(x.d + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(RV.email.trim()), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: `Revision completed – ${nm}`, _template: 'table', _captcha: 'false', Name: nm, Date: dt, Revision: x.l, 'Āyāt recited from memory': x.n ? `All ${x.n}` : 'All', Looks: x.k ? `Looked at the page ${x.k} time${x.k > 1 ? 's' : ''}` : 'None — fully from memory', Message: `${nm} has completed their revision for ${dt}, recited from memory in Tilaawah - Quran Codex${x.k ? ` (looked at the page ${x.k} time${x.k > 1 ? 's' : ''})` : ''}.` }) });
      if (!r.ok) break; RV.pend.shift(); rvSave();
    } catch (e) { break; }
  }
  rvSend.busy = false;
}
addEventListener('online', () => rvSend());
function rvSync() {                                    // daily reminders on the phone (the next 60 days; not today's if it is done)
  if (!canNotify()) return;
  const out = [], P = rvParts();
  if (rvLocked()) {   // a pupil: reminders from the teacher's plan in Fruitful Deeds
    const R = PS && PS.rv, n = R && Array.isArray(R.d) ? R.d.length : 0, now = Date.now(), ep = Date.UTC(2026, 0, 5);
    if (n) for (let d = 0; d < 60; d++) {
      const x = new Date(); x.setDate(x.getDate() + d); const at = new Date(x.getFullYear(), x.getMonth(), x.getDate(), 7, 0).getTime(); if (at <= now) continue;
      const di = Math.floor((Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) - ep) / 864e5), its = R.d[((di % n) + n) % n] || []; if (!its.length) continue;
      const k = W.findIndex((w) => w.s === its[0][0] && w.a >= (its[0][1] || 1));
      out.push([at, '📖 Start revision', (its.some((x2) => x2[3]) ? rvGroups(its).map((g) => g.lab.replace(/^[^·]*· /, '')).join(', ') : its.map((x2) => NAMES[x2[0] - 1]).join(', ')) + ' — tap to open.', k >= 0 ? W[k].v : 0]);
    }
  } else if (RV.notify && (P.length || rvNew().length) && RV.start) {
    const [hh, mm] = (RV.time || '07:00').split(':').map(Number), now = Date.now(), nm = (RV.name || '').trim();
    for (let d = 0; d < 60; d++) {
      const x = new Date(); x.setDate(x.getDate() + d); const dk = rvDK(x); if (RV.done[dk] || rvDayN(dk) < 0) continue;
      const at = new Date(x.getFullYear(), x.getMonth(), x.getDate(), hh, mm).getTime(); if (at <= now) continue;
      const gs = rvTodayGs(dk); out.push([at, `📖 Revision today${nm ? ' – ' + nm : ''}`, `${rvDayLabel(dk)} — recite it from memory. Tap to open.`, gs[0]]);
    }
  }
  notesSet('rv', out);
}
// a sneak look during today's revision: the words show for a few seconds, then hide again (counted, and mentioned in the email)
function rvPeek() {
  if (RV.sess !== today() || RV.done[today()]) return false;
  if (opt.mode !== 'hide') { clearTimeout(rvPeek.t); setMode('hide'); return true; }
  rvLook();
  setMode('follow'); toast(`👁 A quick look (${RV.looks[today()]}) — the words hide again in 5 seconds`, 2500);
  clearTimeout(rvPeek.t); rvPeek.t = setTimeout(() => { if (opt.mode !== 'hide' && RV.sess === today()) setMode('hide'); }, 5000);
  return true;
}
function rvOpenToday() {
  RV.sess = today(); rvSave();
  const TG = rvTodayGs(); if (!TG.length) return; const H = new Set(RV.heard[today()] || []), g = TG.find((x) => !H.has(x)) ?? TG[0];
  if (opt.mode !== 'hide') setMode('hide'); window.__goVerse(g);
}
const rvLocked = () => !!window.SCHOOL.tracker && EDITION === 'school' && opt.role === 'student' && !!CLS.cid;   // a pupil in a class: the revision plan comes from the teacher (Fruitful Deeds)
function showRvTeacher(B) {
  const R = PS && PS.rv, T = psRevToday();
  if (!R || !T) { B.innerHTML = `<div class="rvToday empty"><div><b>No revision plan yet</b><span>Your teacher sets your revision plan. It appears here once they have made it.</span></div></div>`; return; }
  const lab = (x) => `${NAMES[x[0] - 1]}${x[1] === 1 && x[2] >= VC[x[0] - 1] ? '' : ` ${x[1]}–${x[2]}`}`;
  B.innerHTML = `<div class="rvToday"><div class="rvTT">Today's revision<small>Day ${T.i + 1} of ${T.n} · from your teacher's plan</small></div>
      <div class="rvTS" lang="ar" dir="rtl">${T.items.map((x) => AR[x[0] - 1]).join(' · ')}</div>
      <div class="rvTL">${T.items.some((x) => x[3]) ? rvGroups(T.items).map((g) => `<b>${clsEsc(g.lab)}</b>: ${clsEsc(rvRange(g.its))}`).join('<br>') : T.items.map(lab).join(', ') || 'Rest day'}</div>
      ${T.items.length ? '<button class="btn rvGoB" id="rvGoT">▶ Start revision</button>' : ''}</div>
    <h3>The plan</h3><p class="note">Set by your teacher in the school tracker — it changes when they change it.</p>
    <ol class="rvList" style="list-style:none;padding:0">${R.d.map((its, n2) => `<li class="${n2 === T.i ? 'cur' : ''}"><b>Day ${n2 + 1}</b> <span>${its.some((x) => x[3]) ? rvGroups(its).map((g) => `${clsEsc(g.lab)} (${clsEsc(rvRange(g.its))})`).join(' · ') : its.map(lab).join(', ') || 'Rest'}</span></li>`).join('')}</ol>`;
  const g = $('#rvGoT'); if (g) g.onclick = () => { const [s2, a] = T.items[0]; const k = W.findIndex((w) => w.s === s2 && w.a >= (a || 1)); if (k < 0) return; document.querySelectorAll('.sheet.open').forEach((x) => x.classList.remove('open')); page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); toast(`Revision: ${NAMES[s2 - 1]} ${a || 1}`); };
}
function showRv() {
  const B = $('#rvBox'); if (!B) return;
  if (rvLocked()) return showRvTeacher(B); const P = rvParts(), dk = today(), i = rvTodayIdx(dk), done = !!RV.done[dk];
  const [a, b] = rvProgress(dk), pct = b ? Math.round(a / b * 100) : 0;
  const who = `<h3>About you</h3><div class="rvWho"><label>Your name<input id="rvName" type="text" autocomplete="off" placeholder="e.g. Yusuf" value="${(RV.name || '').replace(/"/g, '&quot;')}"></label>
    <label>Email when a day is done <small>(optional)</small><input id="rvEmail" type="email" autocomplete="off" placeholder="leave empty to send nothing" value="${(RV.email || '').replace(/"/g, '&quot;')}"></label></div>
    <p class="note rvNote">When a day's revision is recited from memory, an email is sent to that address saying <b>${(RV.name || 'the named person').replace(/</g, '&lt;')}</b> has completed it. The very first time, the address gets a message from FormSubmit (the free service that sends it) asking to confirm — after that every completed day is emailed.${RV.pend.length ? ` <b>${RV.pend.length} waiting to be sent</b> (needs the internet).` : ''}</p>
    <h3>Juz I know</h3><div class="rvMode"><button data-rm="0" class="${RV.custom ? '' : 'on'}">In Qur'an order</button><button data-rm="1" class="${RV.custom ? 'on' : ''}">Custom</button></div>
    <p class="note">${RV.custom ? 'Custom: tap the juz in the order you want to revise them — any juz, as many as you like, in any order. The number on each shows its place; tap again to take it out.' : 'The juz you tap are revised in the order of the Qur\'an. Choose <b>Custom</b> to set your own order.'}</p>
    <div class="rvJ">${Array.from({ length: 30 }, (_, j) => { const o = RV.juz.indexOf(j + 1); return `<button data-rj="${j + 1}" class="${o >= 0 ? 'on' : ''}">${j + 1}${RV.custom && o >= 0 ? `<sup>${o + 1}</sup>` : ''}</button>`; }).join('')}</div>
    ${RV.custom && RV.juz.length ? `<div class="rvOrd">Order: ${RV.juz.map((j) => 'Juz ' + j).join(' → ')}</div>` : ''}
    <div class="rvJA"><button class="btn alt" data-ra="all">All 30</button>${RV.custom ? '<button class="btn alt" data-ra="rev">Reverse order</button>' : ''}<button class="btn alt" data-ra="none">None</button><span>${RV.juz.length} juz known</span></div>`;
  const set = `<h3>Schedule</h3><div class="row"><label for="rvDays">Revise them over</label>${RV.custom ? `<input type="number" id="rvDays" min="1" max="365" value="${RV.days}" style="width:5.5em"> days` : `<select id="rvDays">${Array.from({ length: 60 }, (_, n) => `<option value="${n + 1}" ${RV.days === n + 1 ? 'selected' : ''}>${n + 1} day${n ? 's' : ''}</option>`).join('')}</select>`}
      <label for="rvStart">starting</label><input type="date" id="rvStart" value="${RV.start || dk}"></div>
    <label class="tg"><input type="checkbox" id="rvNotify" ${RV.notify ? 'checked' : ''}> Remind me each day at <input type="time" id="rvTime" value="${RV.time || '07:00'}"></label>`;
  let h = '';
  const NW = rvNew();
  const mem = `<h3>Juz I'm memorising now</h3><p class="note">Revised every day, on top of the day's portion.</p>
    <div class="row"><select id="rvMj" aria-label="Juz being memorised"><option value="0">None</option>${Array.from({ length: 30 }, (_, j) => `<option value="${j + 1}" ${RV.mj === j + 1 ? 'selected' : ''}>Juz ${j + 1}</option>`).join('')}</select>
    ${RV.mj ? `<label for="rvMk">How much I know of it</label><select id="rvMk" style="max-width:100%">${rvMkOpts(RV.mj)}</select>` : ''}</div>
    <p class="note">Āyāt you finish in Memorise mode (recited from memory the number of times set in Settings) are added automatically${(RV.mAuto || []).length ? ` — <b>${RV.mAuto.length} āyah${RV.mAuto.length > 1 ? 's' : ''} so far</b> <button class="btn alt" id="rvMClr" style="min-height:30px;padding:2px 10px">Clear</button>` : ''}.${NW.length ? ` Every day: <b>${rvRuns(NW)}</b> (${NW.length} āyāt).` : ''}</p>`;
  const PP = P.length ? P : (NW.length ? [[]] : []), ii = P.length ? i : 0;
  if (!PP.length) h += '<div class="rvToday empty"><div><b>No revision yet</b><span>Tap the juz you know at the bottom of this page — they are shared out as whole surahs over the days you choose — and choose the juz you are memorising now.</span></div></div>';
  else {
    const TG = rvTodayGs(dk), n = new Set(TG.map(sOfG)).size;
    h += `<div class="rvToday${done ? ' done' : ''}"><div class="rvTT">${done ? "✓ Today's revision is complete" : "Today's revision"}<small>${P.length ? `Day ${i + 1} of ${P.length}` : 'New memorisation'}</small></div>
      <div class="rvTS" lang="ar" dir="rtl">${[...new Set(TG.map(sOfG))].map((x) => AR[x - 1]).join(' · ')}</div>
      <div class="rvTL">${rvSurahs(TG)} · ${n} surah${n > 1 ? 's' : ''}</div><div class="rvTM">${P.length ? rvLabel(P[i]) : ''}${NW.length ? `${P.length ? '<br>' : ''}＋ Juz being memorised: ${rvRuns(NW)} (${NW.length} āyāt)` : ''}</div>
      <i class="rvBar"><u style="width:${done ? 100 : pct}%"></u></i><div class="rvTP">${done ? "Recited from memory — Masha'Allah" : `${a} of ${b} āyāt recited`}${(RV.looks || {})[dk] ? ` · 👁 ${(RV.looks || {})[dk]} look${(RV.looks || {})[dk] > 1 ? 's' : ''}` : ''}</div>
      <small class="rvHow" style="display:block;margin:2px 0 6px">The email is sent only when every āyah of today's schedule has been recited from memory. Looks are allowed — each one is counted in the email and in the log below.</small>
      <button class="btn rvGoB" id="rvGo">${done ? 'Open it again' : a ? '▶ Carry on reciting' : "▶ Start today's revision"}</button>
      <small class="rvHow">Recite it from memory — Start switches on Memorise mode and opens the place to begin. Stuck? Hold the 👁 eye button for a look: the words show while you hold it, it still counts, and the email says how many looks you took.</small></div>
      ${set}${P.length ? `<h3>The plan</h3><ol class="rvList">${P.map((gs, n2) => `<li class="${n2 === i ? 'cur' : ''}"><b>${rvSurahs(gs)}</b> <span>${rvLabel(gs)}</span></li>`).join('')}</ol>` : ''}`;
  }
  if (!PP.length) h += set;
  h += `<h3>Progress</h3>${rvChart()}` + mem + who;
  B.innerHTML = h;
  const ch = () => { rvEdited(); rvSave(); rvSync(); showRv(); };
  $('#rvName').onchange = () => { RV.name = $('#rvName').value.trim(); rvEdited(); rvSave(); rvSync(); showRv(); };
  $('#rvEmail').onchange = () => { const v = $('#rvEmail').value.trim(); if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast('That email address does not look right'); return; } RV.email = v; rvEdited(); rvSave(); rvSend(); showRv(); };
  B.querySelectorAll('[data-rj]').forEach((x) => (x.onclick = () => { const j = +x.dataset.rj; RV.juz = RV.juz.includes(j) ? RV.juz.filter((y) => y !== j) : [...RV.juz, j]; if (!RV.start) RV.start = dk; ch(); }));
  B.querySelectorAll('[data-ra]').forEach((x) => (x.onclick = () => { const a = x.dataset.ra; RV.juz = a === 'all' ? Array.from({ length: 30 }, (_, j) => j + 1) : a === 'rev' ? [...RV.juz].reverse() : []; if (!RV.start) RV.start = dk; ch(); }));
  B.querySelectorAll('[data-rm]').forEach((x) => (x.onclick = () => { RV.custom = x.dataset.rm === '1'; if (!RV.custom) { RV.juz.sort((a, b) => a - b); RV.days = Math.min(RV.days, 60); } ch(); }));
  $('#rvDays').onchange = () => { RV.days = Math.max(1, Math.min(365, Math.round(+$('#rvDays').value) || 1)); ch(); };
  $('#rvStart').onchange = () => { if ($('#rvStart').value) { RV.start = $('#rvStart').value; ch(); } };
  $('#rvNotify').onchange = () => { RV.notify = $('#rvNotify').checked; ch(); };
  $('#rvTime').onchange = () => { RV.time = $('#rvTime').value || '07:00'; ch(); };
  const go = $('#rvGo'); if (go) go.onclick = rvOpenToday;
  $('#rvMj').onchange = () => { RV.mj = +$('#rvMj').value; RV.mk = '0'; if (!RV.start) RV.start = dk; ch(); };
  const mk = $('#rvMk'); if (mk) { mk.value = RV.mk || '0'; if (mk.value !== (RV.mk || '0')) mk.value = '0'; mk.onchange = () => { RV.mk = mk.value; if (!RV.start) RV.start = dk; ch(); }; }
  const mc = $('#rvMClr'); if (mc) mc.onclick = () => { if (confirm('Remove the āyāt added from Memorise mode from the daily revision?')) { RV.mAuto = []; ch(); } };
}
function rvGreet() {                                   // on opening the app: today's portion, once a day (computers have no reminders)
  if (rvLocked()) return;   // pupils get the teacher's plan (revReminder)
  if (!RV.start || RV.done[today()] || store.get('rvGreet') === today()) return;
  if (!rvTodayGs().length || rvDayN() < 0) return; store.set('rvGreet', today());
  toast(`📖 Today's revision: ${rvDayLabel(today())} — open Plan → Revision`, 7000);
}
// ---- revision plan (school version): surahs / whole juz repeated for a set number of days ----
const REV = Object.assign({ items: [], days: 7, start: '', spread: false, done: {} }, store.get('rev', {}));
const revSave = () => store.set('rev', REV);
const revName = (it) => it.t === 's' ? `${it.n}. ${NAMES[it.n - 1]} <span lang="ar">${AR[it.n - 1]}</span>` : `Juz ${it.n}`;
function revDay() { if (!REV.start) return 0; return Math.round((new Date(today() + 'T12:00') - new Date(REV.start + 'T12:00')) / 864e5); }
function revToday(dd) {                    // indices of the items set for day dd
  const L = REV.items.length, D = REV.days; if (!L) return [];
  if (!REV.spread) return REV.items.map((_, i) => i);
  if (L <= D) return [dd % L];
  return REV.items.map((_, i) => i).filter((i) => Math.floor(i * D / L) === dd);
}
function revOpen(it) {
  const k = it.t === 's' ? sFirstW(it.n) : W.findIndex((w) => w.s === JUZ[it.n - 1][0] && w.a === JUZ[it.n - 1][1]);
  if (k < 0) return; page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); $('#sPlan').classList.remove('open');
}
// an item only counts as revised once it has been recited into the app that day (9 in 10 of its āyāt heard)
function revRange(it) { if (it.t === 's') return [VOFF[it.n], VOFF[it.n] + VC[it.n - 1]]; return [juzStartG[it.n - 1], it.n < 30 ? juzStartG[it.n] : 6236]; }
function revProg(it, dk) { const [a, b] = revRange(it), L = log[dk], have = L ? new Set(L.v) : null; let n = 0; if (have) for (let g = a; g < b; g++) if (have.has(g)) n++; return [n, b - a]; }
const revOk = ([n, t]) => t > 0 && n >= Math.max(1, Math.ceil(t * 0.9));
let revAutoT = 0;
function revAuto(fromRecite) {
  if (EDITION !== 'school' || !REV.start || !REV.items.length) return;
  const dd = revDay(); if (dd < 0 || dd >= REV.days) return;
  const key = today(), idx = revToday(dd), done = idx.filter((i) => revOk(revProg(REV.items[i], key)));
  const before = (REV.done[key] || []).length; REV.done[key] = done; revSave();
  if (done.length > before && fromRecite) toast(done.length >= idx.length ? "Today's revision is complete — Masha'Allah!" : `Revision: ${done.length} of ${idx.length} done today`);
  // the whole plan done: every day's portion recited (or the last day finished)
  const full = (i) => { const dk = new Date(new Date(REV.start + 'T12:00').getTime() + i * 864e5), y = dKey(dk); return (REV.done[y] || []).length >= revToday(i).length; };
  if (done.length > before && REV.cel !== REV.start && full(dd) && (dd === REV.days - 1 || Array.from({ length: REV.days }, (_, i) => i).every(full))) {
    REV.cel = REV.start; revSave(); $('#sPlan').classList.remove('open'); setTimeout(() => celebrate('plan'), 900);
  }
}
function showRev() {
  const box = $('#revBox'); if (!box) return;
  revAuto();
  const dd = revDay(), on = REV.items.length && REV.start, over = on && dd >= REV.days, key = today(), done = new Set(REV.done[key] || []);
  let h = '';
  if (!REV.items.length) h += '<p class="note">Tap the surahs or juz to revise, choose how many days, then press Start.</p>';
  else if (!REV.start) h += '<p class="note">Ready — press Start to begin the plan today.</p>';
  else if (dd < 0) h += `<p class="note">The plan starts on ${REV.start}.</p>`;
  else if (over) h += `<p class="note"><b>Plan finished</b> — ${REV.days} day${REV.days > 1 ? 's' : ''} done. Press Start again to repeat it.</p>`;
  else {
    const idx = revToday(dd), n = idx.filter((i) => done.has(i)).length;
    h += `<div class="revHead"><b>Today · day ${dd + 1} of ${REV.days}</b><span>${n} / ${idx.length} done</span></div><div class="revDay">` +
      idx.map((i) => { const [n, t] = revProg(REV.items[i], key), ok = done.has(i); const pc = ok ? 100 : t ? Math.round(n / t * 100) : 0; return `<div class="revIt${ok ? ' ok' : ''}" style="--rp:${pc}%"><div class="revL"><span class="revTick" aria-label="${ok ? 'Recited' : 'Not recited yet'}">${ok ? '✓' : ''}</span><span>${revName(REV.items[i])}<small class="revP">${ok ? 'Recited today' : n ? `${n} of ${t} āyāt recited` : 'Recite it into the app to tick it off'}</small></span></div><button class="btn alt" data-ro="${i}">Open</button></div>`; }).join('') + '</div>';
    h += '<div class="revDots">' + Array.from({ length: REV.days }, (_, i) => { const dk = new Date(new Date(REV.start + 'T12:00').getTime() + i * 864e5), y = `${dk.getFullYear()}-${String(dk.getMonth() + 1).padStart(2, '0')}-${String(dk.getDate()).padStart(2, '0')}`, c = (REV.done[y] || []).length, need = revToday(i).length;
      return `<span class="${i === dd ? 'cur ' : ''}${c >= need && need ? 'full' : c ? 'part' : ''}" title="Day ${i + 1}">${i + 1}</span>`; }).join('') + '</div>';
  }
  const has = (t, n) => REV.items.some((x) => x.t === t && x.n === n), nS = REV.items.filter((x) => x.t === 's').length, nJ = REV.items.length - nS;
  h += `<h3>Surahs to revise</h3><p class="note">Tap the surahs to add them to the plan (tap again to take one out).</p><div class="revGrid">${NAMES.map((n, i) => `<button class="rg${has('s', i + 1) ? ' on' : ''}" data-rs="${i + 1}" title="${n}"><span class="ra" lang="ar" dir="rtl">${AR[i]}</span>${i + 1}<small>${n}</small></button>`).join('')}</div>`;
  h += `<div class="revRange"><label>From <select id="revF">${NAMES.map((n, i) => `<option value="${i + 1}">${i + 1}. ${n}</option>`).join('')}</select></label><label>To <select id="revT">${NAMES.map((n, i) => `<option value="${i + 1}">${i + 1}. ${n}</option>`).join('')}</select></label></div>`;
  h += `<div class="revBtns"><button class="btn alt" id="revMark">Mark range</button><button class="btn alt" id="revUnmark">Unmark range</button><button class="lnk" id="revAll">Clear all</button></div>`;
  h += `<h3>Whole juz</h3><div class="revGrid jz">${JUZ.map((_, i) => `<button class="rg${has('j', i + 1) ? ' on' : ''}" data-rj="${i + 1}">${i + 1}</button>`).join('')}</div>`;
  h += `<p class="note revSum">${nS || nJ ? [nS ? `${nS} surah${nS > 1 ? 's' : ''}` : '', nJ ? `${nJ} juz` : ''].filter(Boolean).join(' and ') + ' in the plan' : 'Nothing in the plan yet'}</p>`;
  h += `<div class="row"><label for="revDays">Repeat for</label><select id="revDays">${Array.from({ length: 14 }, (_, i) => `<option value="${i + 1}"${i + 1 === REV.days ? ' selected' : ''}>${i + 1} day${i ? 's' : ''}${i === 6 ? ' (1 week)' : i === 13 ? ' (2 weeks)' : ''}</option>`).join('')}</select></div>`;
  h += `<label class="tg"><input type="radio" name="revM" value="all"${REV.spread ? '' : ' checked'}> Revise all of it every day</label><label class="tg"><input type="radio" name="revM" value="spread"${REV.spread ? ' checked' : ''}> Share it out over the days</label>`;
  h += `<div class="row"><button class="btn" id="revGo"${REV.items.length ? '' : ' disabled'}>${on ? 'Start again from today' : 'Start'}</button></div>`;
  const sy = box.closest('.sheet > div') ? box.closest('.sheet > div').scrollTop : 0;
  box.innerHTML = h;
  if (box.closest('.sheet > div')) box.closest('.sheet > div').scrollTop = sy;
  $('#revF').value = REV.f || 1; $('#revT').value = REV.t || 114;
  const changed = () => { const pos = (x) => x.t === 's' ? VOFF[x.n] : juzStartG[x.n - 1]; REV.items.sort((a, b) => pos(a) - pos(b) || (a.t === 'j' ? -1 : 1)); REV.done = {}; revSave(); showRev(); };
  const setRange = (on) => { const a = Math.min(+$('#revF').value, +$('#revT').value), b = Math.max(+$('#revF').value, +$('#revT').value); REV.f = +$('#revF').value; REV.t = +$('#revT').value; REV.items = REV.items.filter((x) => x.t !== 's' || x.n < a || x.n > b); if (on) for (let n = a; n <= b; n++) REV.items.push({ t: 's', n }); changed(); };
  $('#revMark').onclick = () => setRange(true);
  $('#revUnmark').onclick = () => setRange(false);
  $('#revAll').onclick = () => { if (confirmClr()) { REV.items = []; REV.start = ''; REV.done = {}; revSave(); showRev(); } };
  $('#revDays').onchange = () => { REV.days = +$('#revDays').value; revSave(); showRev(); };
  box.querySelectorAll('[name=revM]').forEach((r) => (r.onchange = () => { REV.spread = r.value === 'spread'; REV.done = {}; revSave(); showRev(); }));
  $('#revGo').onclick = () => { REV.start = today(); REV.done = {}; revSave(); showRev(); const sc = box.closest('.sheet > div'); if (sc) sc.scrollTop = 0; };
  const tog = (t, n) => { const i = REV.items.findIndex((x) => x.t === t && x.n === n); if (i >= 0) REV.items.splice(i, 1); else REV.items.push({ t, n }); changed(); };
  box.onclick = (e) => {
    const o = e.target.closest('[data-ro]'), rs = e.target.closest('[data-rs]'), rj = e.target.closest('[data-rj]');
    if (rs) tog('s', +rs.dataset.rs);
    if (rj) tog('j', +rj.dataset.rj);
    if (o) revOpen(REV.items[+o.dataset.ro]);
  };
}
let clrArm = 0;
function confirmClr() { const n = Date.now(); if (n - clrArm < 3000) return true; clrArm = n; toast('Press "Clear all" again to clear the plan'); return false; }

// ---- big controls (dark screen, for the lock screen or a dark room) ----
function nightShow(on) {
  let n = $('#night');
  if (!n && on) {
    n = document.createElement('div'); n.id = 'night';
    n.innerHTML = `<div class="ntop"><button class="nx" data-n="close" aria-label="Close big controls">✕</button></div>
      <div class="nname"></div><div class="nayah"></div><div class="nrec"></div>
      <div class="nscr"><span class="nt0">0:00</span><input type="range" class="nscrub" min="0" max="1000" value="0" aria-label="Position in the surah"><span class="nt1">0:00</span></div>
      <div class="nbtns"><button data-n="prev" aria-label="Previous āyah">${ICON_PREV}</button><button data-n="toggle" class="big" aria-label="Play or pause"></button><button data-n="next" aria-label="Next āyah">${ICON_NEXT}</button></div>
      <button class="nstop" data-n="stop">■ Stop</button>`;
    document.body.appendChild(n);
    // the line scrubber: drag to any point of the surah being recited
    const sc = n.querySelector('.nscrub');
    const startDrag = () => (sc.dataset.drag = '1'), showAt = () => { const st = player.state(), pos = sc.value / 1000 * (st.dur || 0); n.querySelector('.nt0').textContent = mmss(pos); const g = nowG({ ...st, pos }); if (g >= 0) { const s2 = sOfG(g); n.querySelector('.nayah').textContent = `${NAMES[s2 - 1]} · āyah ${g - VOFF[s2] + 1}`; } };
    sc.addEventListener('pointerdown', startDrag); sc.addEventListener('touchstart', startDrag, { passive: true });
    sc.addEventListener('input', () => { sc.dataset.drag = '1'; showAt(); });
    sc.addEventListener('change', () => { const st = player.state(); if (st.dur) player.seek(st.idx, sc.value / 1000 * st.dur); delete sc.dataset.drag; setTimeout(() => { lastPlayG = -2; pollPlayer(); }, 250); });
    n.addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      const c = b.dataset.n;
      if (c === 'close') nightShow(false); else if (c === 'toggle') player.toggle(); else if (c === 'prev') stepAyah(-1); else if (c === 'next') stepAyah(1); else if (c === 'stop') player.stop();
    });
  }
  if (n) n.classList.toggle('show', on);
  if (on) nightUpdate();
}
const mmss = (ms) => { const t = Math.max(0, Math.round((ms || 0) / 1000)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, x = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
function nightUpdate(st, g) {
  const n = $('#night'); if (!n || !n.classList.contains('show')) return;
  st = st || player.state(); if (g == null) g = nowG(st);
  n.querySelector('.big').innerHTML = st.playing ? ICON_PAUSE : ICON_PLAY;
  if (g >= 0) { const s = sOfG(g); const nm = n.querySelector('.nname'); if (nm.dataset.s != s) { nm.dataset.s = s; nm.textContent = AR[s - 1]; let fs = Math.min(innerWidth * 0.46, innerHeight * (innerHeight < 560 ? 0.2 : 0.3), 330) * (TITLE_SCALE[s] || 1); nm.style.fontSize = fs + 'px';
        // shrink if a long name would run off the screen
        for (let i = 0; i < 8 && nm.scrollWidth > innerWidth * 0.9; i++) { fs *= 0.9; nm.style.fontSize = fs + 'px'; } } n.querySelector('.nayah').textContent = PL && !timed(PL.rec) ? NAMES[s - 1] : `${NAMES[s - 1]} · āyah ${g - VOFF[s] + 1}`; }
  n.querySelector('.nrec').textContent = (PL ? PL.artist : '') + ((LS.speed || 1) !== 1 ? ` · ${LS.speed}×` : '');
  const sc = n.querySelector('.nscrub');
  if (sc && !sc.dataset.drag && st.dur) { sc.value = Math.round(st.pos / st.dur * 1000); n.querySelector('.nt0').textContent = mmss(st.pos); n.querySelector('.nt1').textContent = mmss(st.dur); }
}

// ---- the mic button turns into play / pause in listening mode (long-press to switch) ----
const ICON_MIC = '<svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>';
const ICON_PREV = '<svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 6v12a1 1 0 0 1-1.5.86L9 12.86a1 1 0 0 1 0-1.72l9.5-6A1 1 0 0 1 20 6z"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 6v12a1 1 0 0 0 1.5.86l9.5-6a1 1 0 0 0 0-1.72l-9.5-6A1 1 0 0 0 4 6z"/></svg>';
function micIcon() {
  const m = $('#mic'); if (!m) return;
  document.body.classList.toggle('listenmode', LS.on);
  const st = LS.on ? player.state() : null;
  const want = !LS.on ? 'mic' : st.active && st.playing ? 'pause' : 'play';
  if (m.dataset.icon !== want) {
    m.dataset.icon = want;
    const svg = m.querySelector('svg'); svg.outerHTML = want === 'mic' ? ICON_MIC : want === 'pause' ? ICON_PAUSE : ICON_PLAY;
    m.setAttribute('aria-label', want === 'mic' ? 'Start reciting' : want === 'pause' ? 'Pause recitation' : 'Play recitation');
  }
  let b = m.querySelector('.lsList');
  if (!b) {
    b = document.createElement('span'); b.className = 'lsList'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Choose what to listen to');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 6h11M4 11h11M4 16h7M17 8v9a2.5 2.5 0 1 1-1-2V5l5-1v3z"/></svg>'; m.appendChild(b);
    b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); lsOpen(); });
  }
}
// ---- listening mode: long-press an āyah (number) and drag to choose āyāt to play and loop ----
let SELR = null;
const SEL = { a: -1, b: -1, on: false, t: 0, x: 0, y: 0, eat: 0 };
function selG(x, y) {
  const el = document.elementFromPoint(x, y); if (!el || !book.contains(el)) return -1;
  const im = el.closest('.img13');
  if (im) { const k = wordAt13(im, { clientX: x, clientY: y, target: el }); return k >= 0 && W[k].s ? W[k].v : -1; }
  const w = el.closest('.w'); if (!w) return -1;
  const k = +w.dataset.k; return W[k] && W[k].s ? W[k].v : -1;
}
function selSet(a, b) { if (MM.on && a >= 0) { if (a === b) { SELR = null; mmPick(a); return; } SELR = null; const lo = Math.min(a, b), hi = Math.max(a, b); MM.r = MM.r ? [Math.min(MM.r[0], lo), Math.max(MM.r[1], hi)] : [lo, hi]; MM.blank = true; mmAudioStop(); mmRestart(); mmMenu(); return; }
  SELR = a < 0 ? null : [Math.min(a, b), Math.max(a, b)]; if (MM.on && SELR) { mmSet(SELR); return; } paint(); selBar(); lastPlayG = -2; }
// tafseer mode: long-press an āyah and drag to choose several, then copy them (Arabic, or with the English) to paste anywhere
const tfSelOn = () => TF.on && !TJ.on && !LS.on && !MM.on;
async function copyText(t) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); return true; } } catch (e) {}
  const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  ta.remove(); return ok;
}
// the selected tafseer book's text for one āyah, as plain text
const TF_SHORT = { en: 'English', usm: 'Usmani', words: 'معاني الكلمات', siraj: 'al-Sirāj', jal: 'الجلالين', irab: 'الإعراب', asbab: 'أسباب النزول', ahkam: 'الأحكام', jassas: 'الجصاص' };
function tfBookData(bk) {
  return bk === 'usm' ? (Array.isArray(TF.usm) ? TF.usm : null) : bk === 'siraj' || bk === 'words' ? (GH && GH.e && GH.byG ? GH : null) : bk === 'jal' ? (Array.isArray(TF.jal) ? TF.jal : null) : bk === 'irab' ? (Array.isArray(TF.irab) ? TF.irab : null)
    : bk === 'asbab' ? (TF.asbab && TF.asbab !== 'loading' ? TF.asbab : null) : bk === 'ahkam' ? (TF.ahkam && TF.ahkam !== 'loading' ? TF.ahkam : null)
    : bk === 'jassas' ? (TF.jassas && TF.jassas !== 'loading' ? TF.jassas : null) : (Array.isArray(TF.en) ? TF.en : null);
}
function tfPlain(bk, D, g) {
  const s = sOfG(g), a = g - VOFF[s] + 1, key = s + ':' + a, braces = (t) => String(t || '').replace(/\{([^{}]*)\}/g, '﴿$1﴾');
  if (bk === 'en' || bk === 'usm' || bk === 'jal' || bk === 'irab') return String((D[s - 1] || [])[a - 1] || '').trim();
  if (bk === 'asbab' || bk === 'jassas') return (D[key] || []).map((e) => braces(e.h) + '\n' + braces(e.t)).join('\n\n').trim();
  if (bk === 'ahkam') return (D[key] || []).map(braces).join('\n').trim();
  return (D.byG.get(g) || []).map((i) => {           // al-Sirāj: word — meaning (root), with Lane's English for "siraj"
    const [, word, mean, root, hw, en] = D.e[i];
    let t = `${word}: ${mean}${root ? ` (${root})` : ''}`;
    if (bk === 'siraj' && (hw || en)) { const hp = hw ? hw.split(' | ') : [], ep = en ? en.split(' | ') : []; t += hp.map((x, j) => '\n  ' + x.replace(/ · Lane p\. \d+$/, '').replace(/<[^>]*>/g, '') + (ep[j] ? ' — ' + ep[j].replace(/<[^>]*>/g, '') : '')).join(''); }
    return t;
  }).join('\n');
}
async function selText(withTf) {
  if (!Array.isArray(TJ.data)) { tjLoad(); for (let i = 0; i < 80 && !Array.isArray(TJ.data); i++) await new Promise((r) => setTimeout(r, 100)); }
  if (!Array.isArray(TJ.data)) return '';
  const bk = opt.tfBook || 'en'; let D = null;
  if (withTf) { tfLoad(); for (let i = 0; i < 100 && !(D = tfBookData(bk)); i++) await new Promise((r) => setTimeout(r, 100)); if (!D) return ''; }
  const [g0, g1] = SELR, parts = [], name = (TFB.find(([v]) => v === bk) || [, ''])[1];
  for (let s = sOfG(g0); s <= sOfG(g1); s++) {          // one block per surah, each with its reference
    const lo = Math.max(g0, VOFF[s]), hi = Math.min(g1, VOFF[s] + ayahCount(s) - 1), a0 = lo - VOFF[s] + 1, a1 = hi - VOFF[s] + 1;
    const ref = `${NAMES[s - 1]} ${s}:${a0 === a1 ? a0 : a0 + '-' + a1} (سورة ${AR[s - 1]})`, v = [];
    for (let g = lo; g <= hi; g++) {
      const a = g - VOFF[s] + 1, ar = TJ.data[g][0].join(' ') + ' ﴿' + arNum(a) + '﴾';
      if (!withTf) { v.push(ar); continue; }
      const t = tfPlain(bk, D, g); v.push(ar + (t ? '\n' + (bk === 'en' || bk === 'usm' ? a + '. ' : '') + t : ''));
    }
    parts.push(v.join(withTf ? '\n\n' : ' ') + '\n— ' + ref);
  }
  return parts.join('\n\n') + (withTf && name ? '\n(' + name + ')' : '');
}
async function selCopy(withEn, share) {
  const t = await selText(withEn); if (!t) { toast('The āyāt could not be read — try again'); return; }
  const n = SELR[1] - SELR[0] + 1;
  if (share && navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  toast((await copyText(t)) ? `Copied ${n} ${n > 1 ? 'āyāt' : 'āyah'} with the reference — paste it anywhere` : 'Copying is not allowed here', 3500);
}
function selPress(x, y) {
  clearTimeout(SEL.t); SEL.on = false;
  if ((!LS.on && !MM.on && !tfSelOn()) || document.querySelector('.sheet.open') || (typeof AN !== 'undefined' && AN.on)) return;
  const g = selG(x, y); if (g < 0) return;
  SEL.x = x; SEL.y = y;
  SEL.t = setTimeout(() => { SEL.on = true; SEL.a = SEL.b = g; if (navigator.vibrate) navigator.vibrate(25); selSet(g, g); }, 450);
}
function selMove(x, y) {
  if (!SEL.on) { if (Math.hypot(x - SEL.x, y - SEL.y) > 10) clearTimeout(SEL.t); return false; }
  const g = selG(x, y); if (g >= 0 && g !== SEL.b) { SEL.b = g; if (!(MM.on && SEL.a === SEL.b)) selSet(SEL.a, SEL.b); }
  return true;
}
function selEnd() { clearTimeout(SEL.t); if (!SEL.on) return false; SEL.on = false; SEL.eat = performance.now(); selBar(true); return true; }
function wireSelect() {
  addEventListener('touchstart', (e) => { if (e.touches.length === 1) selPress(e.touches[0].clientX, e.touches[0].clientY); else { clearTimeout(SEL.t); } }, { capture: true, passive: true });
  addEventListener('touchmove', (e) => { if (e.touches.length === 1 && selMove(e.touches[0].clientX, e.touches[0].clientY)) { e.preventDefault(); e.stopPropagation(); } }, { capture: true, passive: false });
  const te = (e) => { if (selEnd()) e.stopPropagation(); };
  addEventListener('touchend', te, true); addEventListener('touchcancel', te, true);
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) selPress(e.clientX, e.clientY); }, true);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (e.buttons & 1) && selMove(e.clientX, e.clientY)) e.preventDefault(); }, true);
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') selEnd(); }, true);
  addEventListener('click', (e) => { if (performance.now() - SEL.eat < 700 && !(e.target.closest && e.target.closest('#selBar, #mmTools, #tjTools, #tapBar'))) { e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('contextmenu', (e) => { if (SEL.on || performance.now() - SEL.eat < 700) e.preventDefault(); }, true);
}
function selBar(fresh) {
  let b = $('#selBar');
  if (!b) {
    b = document.createElement('div'); b.id = 'selBar';
    b.innerHTML = '<span class="tbN"></span><button data-sb="play" class="sbLs">▶ Play</button><button data-sb="loop" class="sbLs"></button><button data-sb="ca" class="sbTf">Copy Arabic</button><button data-sb="ce" class="sbTf">Copy + English</button>' + (navigator.share ? '<button data-sb="sh" class="sbTf" aria-label="Share">Share</button>' : '') + '<button data-sb="x" aria-label="Clear the selection">✕</button>';
    b.onclick = (e) => {
      const t = e.target.closest('[data-sb]'); if (!t || !SELR) return; e.stopPropagation();
      const w = t.dataset.sb;
      if (w === 'x') { selSet(-1); return; }
      if (w === 'ca' || w === 'ce') { selCopy(w === 'ce'); return; }
      if (w === 'sh') { selCopy(true, true); return; }
      if (w === 'loop') { LS.loop = !LS.loop; saveLS(); selBar(); if (player.state().active && PL && PL.sel) player.play('sel', SELR).then(() => { PL.sel = true; }); toast(LS.loop ? 'Loop on — the chosen āyāt repeat' : 'Loop off'); return; }
      if (w === 'play') player.play('sel', SELR).then(() => { if (PL) PL.sel = true; });
    };
    document.body.appendChild(b);
  }
  b.classList.toggle('on', !!SELR && (LS.on || tfSelOn()) && !MM.on); b.classList.toggle('tf', !LS.on);
  if (!SELR) return;
  const n = SELR[1] - SELR[0] + 1;
  b.querySelector('.tbN').textContent = `${selName(SELR)} · ${n} ${n > 1 ? 'āyāt' : 'āyah'}`;
  if (!LS.on) { const c = b.querySelector('[data-sb=ce]'); if (c) c.textContent = 'Copy + ' + (TF_SHORT[opt.tfBook] || 'tafseer'); return; }
  const L = b.querySelector('[data-sb=loop]'); L.textContent = '🔁 Loop ' + (LS.loop ? 'on' : 'off'); L.classList.toggle('act', !!LS.loop);
}

function setListenMode(on) {
  LS.on = on; saveLS(); if (!on && SELR) selSet(-1); else selBar();
  if (on) { if (listening) stopListening(); toast('Listening mode — tap ▶ to play, long-press for the mic', 3000); if (!player.state().active) lsOpen(); }
  else { if (player.state().active) player.stop(); toast('Reciting mode'); }
  micIcon();
}
function wireMicPress() {
  wireSelect();
  helpInit();
  const m = $('#mic'); let t = 0, fired = false;
  m.addEventListener('contextmenu', (e) => e.preventDefault());
  m.addEventListener('pointerdown', (e) => { if (e.target.closest('.lsList')) return; fired = false; clearTimeout(t); t = setTimeout(() => { fired = true; if (navigator.vibrate) navigator.vibrate(30); setListenMode(!LS.on); m.blur(); }, 550); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => m.addEventListener(ev, () => clearTimeout(t)));
  const old = m.onclick; m.onclick = null;
  m.addEventListener('click', (e) => {
    m.blur();
    if (fired) { fired = false; e.preventDefault(); return; }
    if (!LS.on) return old && old.call(m, e);
    playHere();
  });
}

// ---- the Listen panel ----
function lsOpen() { if (!player.state().active) { LS.at = shown[0]; saveLS(); } const sc = () => { const x = $('#sListen>div'); if (x) x.scrollTop = 0; }; openSheet('#sListen'); sc(); lsRender().then(sc); }
function lsProgress() {
  if (!dlJob) return;
  ['#lsProg', '#ssProg'].forEach((id) => { const p = $(id); if (!p) return;
    p.innerHTML = `<div class="lsBar"><i style="width:${(dlJob.done / dlJob.total * 100).toFixed(1)}%"></i></div><span>${dlJob.label}: ${dlJob.done} / ${dlJob.total} surahs${dlJob.fail ? ` · ${dlJob.fail} failed` : ''}</span> <button class="btn alt" data-stopdl>Stop</button>`;
    p.querySelector('[data-stopdl]').onclick = () => { if (dlJob) dlJob.stop = true; }; });
}
// choosing a reciter from a list (Listen panel or Settings → Reciters); the grey "Not downloaded" button downloads its whole Qur'an
function recWire(box) {
  box.querySelectorAll('.recRow').forEach((b) => (b.onclick = (e) => {
    const dl = e.target.closest('[data-dl]');
    LS.rec = b.dataset.r; saveLS();
    if (dl) {
      const name = (REC[LS.rec] || [])[1] || 'this reciter';
      if (confirm(`Download all 114 surahs of ${name} (about 1–1.5 GB)? Use Wi-Fi.`)) { download(LS.rec, Array.from({ length: 114 }, (_, i) => i + 1), 'Whole Qur\'an'); return; }
    }
    lsRender();
  }));
  const t = box.querySelector('.lsTimedOnly'); if (t) t.onchange = (e) => { LS.timedOnly = e.target.checked; saveLS(); lsRender(); };
  const sel = box.querySelector('.recRow.on'), rl = sel && sel.closest('.recList');   // only the reciter list scrolls, not the whole sheet
  if (sel && rl) { const d = sel.getBoundingClientRect().top - rl.getBoundingClientRect().top; if (d < 0 || d > rl.clientHeight - sel.offsetHeight) rl.scrollTop += d - 8; }
}
// The Listen panel holds what to play; the reciter settings (page-turning, repeat, speed, downloads) are in Settings → Reciters.
// In both, the list of reciters comes last, so nothing is hidden below it.
async function lsRender() {
  const box = $('#lsBody'), sbox = $('#setRec'); if (!box && !sbox) return;
  const have = await haveSet(LS.rec);
  const nums = LS.kind === 'surah' ? 114 : LS.kind === 'juz' ? 30 : LS.kind === 'manzil' ? 7 : 0;
  const pct = (parts) => { const g = parts.filter((p) => hasSurah(have, p.s)).length; return g === parts.length ? ' ✓' : g ? ` (${g}/${parts.length})` : ''; };
  const opts = Array.from({ length: nums }, (_, i) => {
    const n = i + 1;
    return `<option value="${n}" ${n === LS.n ? 'selected' : ''}>${LS.kind === 'surah' ? `${n}. ${NAMES[i]} — ${AR[i]}` : LS.kind === 'juz' ? `Juz ${n}` : `Manzil ${n} (${NAMES[PLANS[7][i][0] - 1]} – ${NAMES[PLANS[7][i][1] - 1]})`}${pct(rangeOf(LS.kind, n))}</option>`;
  }).join('');
  const recHtml = await recPicker();
  const parts = rangeOf(LS.kind, LS.n), got = parts.filter((p) => hasSurah(have, p.s)).length;
  const all = Array.from({ length: 114 }, (_, i) => i + 1).filter((s) => hasSurah(have, s)).length;
  const st = player.state(), rname = (REC[LS.rec] || [])[1] || 'this reciter';
  const haveNote = `<p class="note"><b>${rname}</b> — ${all ? `${all} of 114 surahs are on this device.` : 'nothing downloaded yet.'}${timed(LS.rec) ? '' : ' This reciter has no āyah timings, so the pages will not follow along (the recitation itself is continuous).'}</p>`;
  if (box) {
    box.innerHTML = `${haveNote}
    <p class="lsH">Around this page</p>
    <div class="lsKinds lsAround">${(() => { const pg = LS.at != null && pageRange[LS.at] ? LS.at : shown[0], [g0] = pageGs(pg), j = juzOfG(g0), b = (k, n, t, tl) => `<button data-k="${k}" data-n="${n}" class="${LS.kind === k && (LS.n === n || k === 'pg' || k === 'srh' || k === 'jz') ? 'on' : ''}"${tl ? ` title="${tl}"` : ''}>${t}</button>`;
      return b('pg', 1, 'This page') + b('srh', 1, `This surah · ${NAMES[sOfG(g0) - 1]}`) + `<span class="lsJ">Juz ${j}</span>` + [1, 2, 3, 4].map((q) => b('jq', q, `¼ ${q}`, ORD[q] + ' quarter')).join('') + b('jh', 1, '½ 1', '1st half') + b('jh', 2, '½ 2', '2nd half') + b('jz', 1, `Whole juz ${j}`); })()}</div>
    <p class="lsH">Or choose</p>
    <div class="lsKinds">${[['surah', 'Surah'], ['juz', 'Juz'], ['manzil', 'Manzil'], ['here', 'From this page'], ['all', 'Whole Qur\'an']].map(([k, t]) => `<button data-k="${k}" class="${LS.kind === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    ${nums ? `<div class="row"><select id="lsN" aria-label="Which">${opts}</select>${LS.kind === 'manzil' ? '<button class="btn alt" id="lsToday">Today\'s manzil</button>' : ''}</div>` : ''}
    <p class="note">${choiceName(LS.kind, LS.n)}: ${got === parts.length ? 'downloaded ✓' : `${got} of ${parts.length} surahs downloaded`}</p>
    <div class="row">
      <button class="btn" id="lsPlay">▶ Play</button>
      ${got < parts.length ? `<button class="btn alt" id="lsDl">Download ${choiceName(LS.kind, LS.n)}</button>` : ''}
      ${st.active ? '<button class="btn alt" id="lsBig">Big controls</button><button class="btn alt" id="lsStop">■ Stop</button>' : ''}
    </div>
    ${st.active ? `<p class="note">Now playing: <b id="lsNow">…</b>${tmInfo ? `<br>Āyah times are estimated (${tmInfo.replace(/</g, '')})` : ''}</p>` : ''}
    <div id="lsProg" class="lsProg"></div>
    <p class="note">Speed, page-turning, repeat and downloads are in <a href="#" id="lsToSet">Settings → Reciters</a>.</p>
    ${recHtml}`;
    const q = (x) => box.querySelector(x);
    recWire(box);
    box.querySelectorAll('.lsKinds button').forEach((b) => (b.onclick = () => {
      if (AROUND.includes(b.dataset.k)) { LS.kind = b.dataset.k; LS.n = +b.dataset.n; if (!player.state().active) LS.at = shown[0]; saveLS(); lsRender(); return; }
      LS.kind = b.dataset.k; const k = E[Math.min(ptr, E.length - 1)];
      LS.n = LS.kind === 'manzil' ? manzilWeek().today + 1 : LS.kind === 'juz' ? juzOfG(W[k].v) : LS.kind === 'surah' ? W[k].s || 1 : 1; saveLS(); lsRender();
    }));
    if (q('#lsN')) q('#lsN').onchange = (e) => { LS.n = +e.target.value; saveLS(); lsRender(); };
    if (q('#lsToday')) q('#lsToday').onclick = () => { LS.n = manzilWeek().today + 1; saveLS(); lsRender(); };
    q('#lsPlay').onclick = () => { if (!LS.on) { LS.on = true; saveLS(); } closeAllSheets(); player.play(); };
    if (q('#lsDl')) q('#lsDl').onclick = () => download(LS.rec, parts.map((p) => p.s), choiceName(LS.kind, LS.n));
    if (q('#lsStop')) q('#lsStop').onclick = () => player.stop();
    if (q('#lsBig')) q('#lsBig').onclick = () => { closeAllSheets(); nightShow(true); };
    q('#lsToSet').onclick = (e) => { e.preventDefault(); closeAllSheets(); store.set('setTab', 'rec'); openSheet('#sSet'); try { setTabs.show && setTabs.show('rec'); } catch (x) {} };
  }
  if (sbox) {
    sbox.innerHTML = `<h3>Playing</h3>
    <label class="tg"><input type="checkbox" id="lsFollow" ${LS.follow ? 'checked' : ''}> Turn the pages and highlight each āyah as it is recited</label>
    <label class="tg"><input type="checkbox" id="lsLoop" ${LS.loop ? 'checked' : ''}> Repeat when it reaches the end</label>
    <div class="row lsSpeed"><label for="lsSpd">Speed</label><input type="range" id="lsSpd" min="0.5" max="2" step="0.05" value="${LS.speed || 1}"><b id="lsSpdV">${+(LS.speed || 1).toFixed(2)}×</b><button class="btn alt" id="lsSpd1">1×</button></div>
    <h3>Downloads</h3>${haveNote}
    <div class="row"><button class="btn alt" id="lsDlAll">Download the whole Qur'an for ${rname}</button><button class="btn alt" id="lsDel">Delete ${rname}'s downloads</button></div>
    <div id="ssProg" class="lsProg"></div>
    <p class="note">Each surah is one continuous high-quality recording from quranicaudio.com (Quran.com) or mp3quran.net, so the recitation flows without stopping between āyāt. Files are kept on this device and play without the internet. A whole Qur'an is about 1–1.5 GB, so use Wi-Fi.${NATIVE_PLAYER ? ' It keeps playing with the screen off; press the power button to see the big controls over the lock screen, or use the notification and your headphones.' : ''}</p>
    ${recHtml}`;
    const q = (x) => sbox.querySelector(x);
    recWire(sbox);
    q('#lsDlAll').onclick = () => { if (confirm(`Download all 114 surahs of ${rname} (about 1–1.5 GB)? Use Wi-Fi.`)) download(LS.rec, Array.from({ length: 114 }, (_, i) => i + 1), 'Whole Qur\'an'); };
    q('#lsDel').onclick = async () => { if (!confirm(`Delete everything downloaded for ${rname}?`)) return; await fetch('audio-del/' + folder(LS.rec)); delete haveCache[LS.rec]; delete TM[LS.rec]; toast('Deleted'); lsRender(); };
    q('#lsFollow').onchange = (e) => { LS.follow = e.target.checked; saveLS(); if (!LS.follow) markPlaying(-1); };
    q('#lsLoop').onchange = (e) => { LS.loop = e.target.checked; saveLS(); };
    const spv = (v) => (q('#lsSpdV').textContent = +v.toFixed(2) + '×');
    q('#lsSpd').oninput = (e) => { const v = +e.target.value; spv(v); player.speed(v); };
    q('#lsSpd1').onclick = () => { q('#lsSpd').value = 1; spv(1); player.speed(1); };
  }
  if (dlJob) lsProgress();
}
// The reciter list: the ones on this device first, then the rest; each shows whether it has āyah timings and how much is downloaded
async function recPicker() {
  const counts = {};
  await Promise.all(RECITERS.map(async (r) => { const h = await haveSet(r[0]); let n = 0; for (let s = 1; s <= 114; s++) if (hasSurah(h, s)) n++; counts[r[0]] = n; }));
  const list = RECITERS.filter((r) => !LS.timedOnly || timed(r[0]) || r[0] === LS.rec);
  const row = (r) => {
    const n = counts[r[0]], t = timed(r[0]);
    return `<button class="recRow${r[0] === LS.rec ? ' on' : ''}" data-r="${r[0]}"><span class="rn"><b>${r[1]}</b><i lang="ar">${r[2]}</i></span>` +
      `<span class="rb"><em class="${t ? 'ok' : 'no'}">${t ? '⏱ Āyah timings' : 'No āyah timings'}</em>${n === 114 ? '<em class="ok">✓ Whole Qur\'an downloaded</em>' : `<em class="dl" role="button" data-dl="${r[0]}">${n ? `✓ ${n} of 114 · ↓ download the rest` : '↓ Not downloaded · tap to download'}</em>`}</span></button>`;
  };
  const on = list.filter((r) => counts[r[0]]), off = list.filter((r) => !counts[r[0]]);
  return `<h3 style="margin-top:4px">Reciter</h3>
    <label class="tg"><input type="checkbox" class="lsTimedOnly" ${LS.timedOnly ? 'checked' : ''}> Only reciters with āyah timings</label>
    <p class="note">Āyah timings tell the app exactly when each āyah starts in the recording. With them, Play can start from the page you are on or any āyah you tap, the mushaf turns by itself and each āyah is highlighted as it is recited. Without them a surah can only be played from its beginning, and the pages don't follow.</p>
    <div class="recList">${on.length ? `<div class="recH">On this device</div>${on.map(row).join('')}` : ''}${off.length ? `<div class="recH">${on.length ? 'Not downloaded yet' : 'Choose a reciter to download'}</div>${off.map(row).join('')}` : ''}</div>`;
}
// ---- Settings in tabs: the settings sheet's sections are grouped under six tabs ----
function setTabs() {
  const box = $('#sSet > div'); if (!box || box.querySelector('.setTabs')) return;
  const TABS = [['mushaf', 'Mushaf style'], ['display', 'Display'], ['voice', 'Voice recognition'], ['rec', 'Reciters'], ['prayer', 'Prayer times'], ['sync', 'Syncing']];
  const WHERE = { 'recognition': 'voice', 'learning your voice': 'voice', 'memorisation': 'voice', 'echo': 'voice', 'mushaf': 'mushaf', 'colours': 'mushaf', 'real-page look': 'mushaf',
    'display': 'display', 'tap to listen': 'rec', 'prayer times': 'prayer', 'sync across my devices': 'sync', 'your data': 'sync' };
  const pick = (t) => { t = t.toLowerCase(); for (const k in WHERE) if (t.startsWith(k)) return WHERE[k]; return 'display'; };
  const head = box.querySelector('.shead'), kids = [...box.children].filter((e) => e !== head);
  const groups = Object.fromEntries(TABS.map(([k]) => { const g = document.createElement('div'); g.className = 'setTab'; g.dataset.tab = k; return [k, g]; }));
  let cur = 'voice';
  for (const el of kids) {
    const h = el.matches('h3') ? el : el.querySelector(':scope > h3');
    if (h) cur = pick(h.textContent.trim());
    groups[cur].appendChild(el);
  }
  // the reciters tab also leads to the full reciter list used for Play
  // the reciters tab: playing settings, downloads and, last, the list of reciters
  const r = document.createElement('div'); r.id = 'setRec'; groups.rec.appendChild(r);
  const bar = document.createElement('div'); bar.className = 'setTabs'; bar.setAttribute('role', 'tablist');
  bar.innerHTML = TABS.map(([k, t]) => `<button role="tab" data-t="${k}">${t}</button>`).join('');
  head.after(bar); TABS.forEach(([k]) => box.appendChild(groups[k]));
  const show = setTabs.show = (k) => { if (!groups[k] || !groups[k].children.length) k = 'voice'; store.set('setTab', k); if (k === 'rec') lsRender(); bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', b.dataset.t === k)); TABS.forEach(([t]) => (groups[t].hidden = t !== k)); box.scrollTop = 0; try { box.parentElement.scrollTop = 0; } catch (e) {} };
  bar.onclick = (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.t); };
  show(store.get('setTab', 'mushaf'));
}
function closeAllSheets() { document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open')); }


// ================= Echo & reverb in the headphones: your recitation played back with the sound of a hall or masjid =================
// Only the echo and reverb are played (your own voice is heard directly), which hides the small delay every device has.
const FX_PRESETS = {
  'Empty masjid':     { decay: 2.8, pre: 0.012, damp: 0.55, er: 0.9, echo: 0.18, et: 0.16, fb: 0.25, tone: 6500 },
  'Masjid dome':      { decay: 4.2, pre: 0.02, damp: 0.45, er: 0.7, echo: 0.22, et: 0.21, fb: 0.35, tone: 6000 },
  'Masjid courtyard': { decay: 1.6, pre: 0.01, damp: 0.65, er: 0.5, echo: 0.35, et: 0.28, fb: 0.3, tone: 7000 },
  'Large hall':       { decay: 3.2, pre: 0.025, damp: 0.5, er: 0.6, echo: 0, et: 0.2, fb: 0.2, tone: 8000 },
  'Concert hall':     { decay: 2.4, pre: 0.02, damp: 0.6, er: 0.7, echo: 0, et: 0.2, fb: 0.2, tone: 9000 },
  'Cathedral':        { decay: 5.5, pre: 0.035, damp: 0.4, er: 0.5, echo: 0.1, et: 0.3, fb: 0.3, tone: 5500 },
  'Large room':       { decay: 1.3, pre: 0.008, damp: 0.6, er: 0.8, echo: 0, et: 0.12, fb: 0.15, tone: 9000 },
  'Small room':       { decay: 0.6, pre: 0.004, damp: 0.7, er: 0.9, echo: 0, et: 0.08, fb: 0.1, tone: 10000 },
  'Studio plate':     { decay: 1.9, pre: 0.006, damp: 0.8, er: 0.2, echo: 0, et: 0.12, fb: 0.1, tone: 12000 },
  'Stone cave':       { decay: 3.6, pre: 0.015, damp: 0.35, er: 1, echo: 0.25, et: 0.12, fb: 0.4, tone: 4500 },
  'Mountain echo':    { decay: 1.2, pre: 0.01, damp: 0.5, er: 0.2, echo: 0.55, et: 0.45, fb: 0.45, tone: 5000 },
  'Long echo':        { decay: 0.9, pre: 0.005, damp: 0.6, er: 0.2, echo: 0.5, et: 0.3, fb: 0.55, tone: 7000 },
};
const FXD = { on: false, preset: 'Empty masjid', wet: 0.7, echo: 1, size: 1, dry: 0, vol: 1 };
const FX = Object.assign({}, FXD, store.get('fx', {}));
const saveFX = () => store.set('fx', FX);
let fxc = null;     // the running audio graph
function makeIR(ctx, p) {
  const sr = ctx.sampleRate, dec = p.decay * FX.size, len = Math.max(1, Math.round(sr * (dec * 1.15 + p.pre)));
  const ir = ctx.createBuffer(2, len, sr), preS = Math.round(p.pre * sr);
  // early reflections off the walls (a few strong taps), then a dense tail that gets darker as it fades
  const taps = [0.007, 0.011, 0.017, 0.023, 0.031, 0.041, 0.053, 0.067].map((t) => t * FX.size * (0.8 + p.decay / 6));
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let lp = 0;
    for (let i = preS; i < len; i++) {
      const t = (i - preS) / sr, env = Math.pow(10, -3 * t / dec);
      const a = Math.min(0.97, p.damp * 0.25 + t / dec * (0.55 + (1 - p.damp) * 0.4));      // more damping later in the tail
      lp = lp * a + (Math.random() * 2 - 1) * (1 - a);
      d[i] = lp * env * 1.6;
    }
    taps.forEach((t, k) => { const i = preS + Math.round(t * sr * (c ? 1.07 : 1)); if (i < len) d[i] += p.er * 0.55 * Math.pow(0.82, k) * (k % 2 ? -1 : 1); });
  }
  return ir;
}
function fxApply() {
  if (!fxc) return;
  const p = FX_PRESETS[FX.preset] || FX_PRESETS['Empty masjid'], t = fxc.ctx.currentTime;
  fxc.conv.buffer = makeIR(fxc.ctx, p);
  fxc.wet.gain.setTargetAtTime(FX.wet * 0.9, t, 0.03);
  fxc.dry.gain.setTargetAtTime(FX.dry, t, 0.03);
  fxc.echoOut.gain.setTargetAtTime(p.echo * FX.echo, t, 0.03);
  fxc.delay.delayTime.setTargetAtTime(p.et * FX.size, t, 0.03);
  fxc.fb.gain.setTargetAtTime(p.fb, t, 0.03);
  fxc.tone.frequency.setTargetAtTime(p.tone, t, 0.03);
  fxc.out.gain.setTargetAtTime(FX.vol, t, 0.03);
}
let fxP = null;
function fxStart() { return fxc ? Promise.resolve(true) : fxP || (fxP = fxStart1().finally(() => { fxP = null; })); }   // one at a time
async function fxStart1() {
  try {
    const ctx = new AudioContext({ latencyHint: 0 });
    // no echo-cancelling or noise processing: it adds delay and would fight the reverb
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1, latency: 0 } });
    const src = ctx.createMediaStreamSource(stream);
    const g = (v = 1) => { const n = ctx.createGain(); n.gain.value = v; return n; };
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110;           // no rumble or breath thumps
    const conv = ctx.createConvolver(), wet = g(0), dry = g(0), echoOut = g(0), fb = g(0), out = g(1);
    const delay = ctx.createDelay(2), tone = ctx.createBiquadFilter(); tone.type = 'lowpass';
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.15;
    src.connect(hp);
    hp.connect(conv); conv.connect(wet); wet.connect(out);
    hp.connect(dry); dry.connect(out);
    hp.connect(delay); delay.connect(tone); tone.connect(fb); fb.connect(delay); tone.connect(echoOut); echoOut.connect(conv); echoOut.connect(out);
    out.connect(lim); lim.connect(ctx.destination);
    fxc = { ctx, stream, src, conv, wet, dry, echoOut, fb, delay, tone, out, hpNode: hp };
    fxApply();
    if (ctx.state !== 'running') await ctx.resume();
    try { window.QRApp && QRApp.setFxOn && QRApp.setFxOn(true); } catch (e) {}
    return true;
  } catch (e) { console.warn(e); toast('Could not start the echo: the microphone is not available'); fxStop(); return false; }
}
function fxStop() {
  if (fxc) { try { fxc.stream.getTracks().forEach((t) => t.stop()); } catch (e) {} try { fxc.ctx.close(); } catch (e) {} fxc = null; }
  try { window.QRApp && QRApp.setFxOn && QRApp.setFxOn(false); } catch (e) {}
}
async function fxToggle(on = !FX.on) {
  FX.on = on; saveFX();
  const relisten = on && listening && (stream || ctx) && !fxc && opt.engine !== 'native' && opt.engine !== 'web';     // the recogniser's call-style microphone has to go first
  if (relisten) stopMic();
  if (on) { const ok = await fxStart(); if (relisten) { try { await startMic(); } catch (e) {} } if (ok) toast(`Echo on: ${FX.preset} — use headphones, or it will howl`, 3500); else FX.on = false; }
  else { const moveMic = listening && micShared; if (moveMic) stopMic(); fxStop(); if (moveMic) { try { await startMic(); } catch (e) {} } toast('Echo off'); }
  fxButton(); fxLatency();
}
function fxButton() { const b = $('#fxBtn'); if (b) { b.classList.toggle('on', !!FX.on); b.setAttribute('aria-pressed', FX.on ? 'true' : 'false'); } const r = $('#recBtn'); if (r) r.hidden = !FX.on; if (!FX.on && FXR.mr) recStop(); }
// ================= Recording a recitation with the echo: your voice plus the echo and reverb, saved as an MP3 =================
const FXR = { mr: null, chunks: [], t0: 0, timer: 0, dest: null, last: null };
function recLabel() { const b = $('#recBtn'); if (!b) return; const on = !!FXR.mr; b.classList.toggle('on', on); const sec = on ? Math.floor((Date.now() - FXR.t0) / 1000) : 0; b.querySelector('span').textContent = on ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : 'Record'; }
async function recStart() {
  if (FXR.mr || FXR.wait) return; FXR.wait = true;   // one recording at a time, also while the microphone is opening
  try { if (!fxc && !(await fxStart())) return; } finally { FXR.wait = false; }
  const ctx = fxc.ctx, dest = ctx.createMediaStreamDestination(), voice = ctx.createGain(); voice.gain.value = 1;
  fxc.hpNode.connect(voice); voice.connect(dest); fxc.out.connect(dest);           // your own voice at full, plus the echo and reverb
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  let mr; try { mr = new MediaRecorder(dest.stream, mime ? { mimeType: mime, audioBitsPerSecond: 160000 } : undefined); } catch (e) { toast('Recording is not possible on this device'); return; }
  FXR.chunks = []; FXR.dest = dest; FXR.voice = voice; FXR.mr = mr; FXR.t0 = Date.now();
  mr.ondataavailable = (e) => { if (e.data && e.data.size) FXR.chunks.push(e.data); };
  mr.onstop = () => recFinish(new Blob(FXR.chunks, { type: mr.mimeType || 'audio/webm' }));
  mr.start(1000); recLabel(); clearInterval(FXR.timer); FXR.timer = setInterval(recLabel, 500);
  toast('Recording your recitation with the echo — tap again to stop', 3000);
}
function recStop() {
  const mr = FXR.mr; if (!mr) return; FXR.mr = null; clearInterval(FXR.timer); recLabel();
  try { mr.stop(); } catch (e) {}
  try { FXR.voice.disconnect(); fxc && fxc.out.disconnect(FXR.dest); } catch (e) {}
}
function lameLoad() { return window.lamejs ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'lame.min.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); }
async function recFinish(blob) {
  const box = recBox('Saving the recording…');
  try {
    await lameLoad();
    const ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 2, 44100);
    const buf = await ac.decodeAudioData(await blob.arrayBuffer());
    const sr = buf.sampleRate, n = buf.length, L = buf.getChannelData(0), Rr = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null;
    const enc = new lamejs.Mp3Encoder(1, sr, 128), parts = [], step = 1152 * 40, pcm = new Int16Array(step);
    let peak = 0.0001; for (let i = 0; i < n; i += 7) { const v = Math.abs(Rr ? (L[i] + Rr[i]) / 2 : L[i]); if (v > peak) peak = v; }
    const gain = Math.min(4, 0.95 / peak);                                            // bring a quiet recording up to a good level
    for (let i = 0; i < n; i += step) {
      const m = Math.min(step, n - i);
      for (let j = 0; j < m; j++) { const v = (Rr ? (L[i + j] + Rr[i + j]) / 2 : L[i + j]) * gain; pcm[j] = Math.max(-32768, Math.min(32767, v * 32767)); }
      const out = enc.encodeBuffer(m === step ? pcm : pcm.subarray(0, m)); if (out.length) parts.push(new Uint8Array(out));
      if ((i / step) % 20 === 0) { box.querySelector('.recMsg').textContent = `Saving the recording… ${Math.round(i / n * 100)}%`; await new Promise((r) => setTimeout(r, 0)); }
    }
    const end = enc.flush(); if (end.length) parts.push(new Uint8Array(end));
    const mp3 = new Blob(parts, { type: 'audio/mpeg' }), d = new Date(), pad = (x) => String(x).padStart(2, '0');
    const g = (() => { try { return ghNow()[0]; } catch (e) { return -1; } })(), where = g >= 0 ? `${NAMES[sOfG(g) - 1]} ${g - VOFF[sOfG(g)] + 1} ` : '';
    const name = `Recitation ${where}${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}.${pad(d.getMinutes())}.mp3`.replace(/[\\/:*?"<>|']/g, '');
    FXR.last = { blob: mp3, name, url: URL.createObjectURL(mp3), secs: buf.duration };
    let saved = '';
    if (window.QRApp && QRApp.recBegin) {                                            // phone or tablet: into Music/Tilaawah - Quran Codex
      const bytes = new Uint8Array(await mp3.arrayBuffer());
      if (QRApp.recBegin(name)) { let ok = true; for (let i = 0; i < bytes.length && ok; i += 393216) { let bin = ''; const c = bytes.subarray(i, i + 393216); for (let j = 0; j < c.length; j += 8192) bin += String.fromCharCode.apply(null, c.subarray(j, j + 8192)); ok = QRApp.recChunk(btoa(bin)); } saved = ok ? QRApp.recEnd() : ''; }
    }
    recDone(box, saved);
  } catch (e) { console.warn(e); box.querySelector('.recMsg').textContent = 'Sorry — the recording could not be saved.'; }
}
function recBox(msg) {
  let o = $('#recPop'); if (!o) { o = document.createElement('div'); o.id = 'recPop'; document.body.appendChild(o); }
  o.innerHTML = `<div class="recCard"><div class="recT">Recitation with echo</div><div class="recMsg">${msg}</div><div class="recBtns"></div></div>`; o.hidden = false;
  o.onclick = (e) => { if (e.target === o) recClose(); };
  return o;
}
function recClose() { const o = $('#recPop'); if (!o) return; const a = o.querySelector('audio'); if (a) a.pause(); o.hidden = true; }
function recDone(o, saved) {
  const L = FXR.last, mm = Math.floor(L.secs / 60), ss = String(Math.round(L.secs % 60)).padStart(2, '0'), native = !!(window.QRApp && QRApp.recBegin);
  o.querySelector('.recMsg').innerHTML = `<b>${L.name.replace(/\.mp3$/, '')}</b> · ${mm}:${ss}<br>${native ? (saved ? `Saved in your phone's <b>${saved}</b> folder.` : 'It could not be saved on this device, but you can still listen to it.') : 'Press Save to keep it on this computer.'}`;
  o.querySelector('.recBtns').innerHTML = `<audio controls src="${L.url}"></audio><div class="recRow">${native ? (saved ? '<button class="btn" data-r="share">Share</button>' : '') : '<button class="btn" data-r="save">Save</button>'}<button class="btn alt" data-r="close">Close</button></div>`;
  o.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
    const k = b.dataset.r;
    if (k === 'close') recClose();
    if (k === 'share') { try { QRApp.recShare(); } catch (e) {} }
    if (k === 'save') { const a = document.createElement('a'); a.href = L.url; a.download = L.name; document.body.appendChild(a); a.click(); a.remove(); }
  }));
}
function fxLatency() {
  const n = $('#fxLat'); if (!n) return;
  if (!fxc) { n.textContent = ''; return; }
  const ms = Math.round(((fxc.ctx.baseLatency || 0) + (fxc.ctx.outputLatency || 0)) * 1000);
  n.textContent = ms ? `Sound delay on this device: about ${ms} ms (plus the microphone's own).` : '';
}
function fxSettings() {
  const box = $('#fxSet'); if (!box) return;
  box.innerHTML = `
    <label class="tg"><input type="checkbox" id="fxOn" ${FX.on ? 'checked' : ''}> Echo and reverb in my headphones while I recite</label>
    <div class="row"><label for="fxPreset">Sound</label><select id="fxPreset">${Object.keys(FX_PRESETS).map((k) => `<option ${k === FX.preset ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
    ${[['fxWet', 'Reverb', 'wet', 0, 1.5], ['fxEcho', 'Echo', 'echo', 0, 2], ['fxSize', 'Size of the place', 'size', 0.5, 1.6], ['fxDry', 'My own voice', 'dry', 0, 1], ['fxVol', 'Volume', 'vol', 0.2, 2]]
      .map(([id, lab, k, a, b]) => `<div class="row fxRow"><label for="${id}">${lab}</label><input type="range" id="${id}" min="${a}" max="${b}" step="0.05" value="${FX[k]}"><b id="${id}V">${Math.round(FX[k] * 100)}%</b></div>`).join('')}
    <div class="row"><button class="btn alt" id="fxReset">Reset to the preset</button></div>
    <p class="note">Use headphones with a microphone (wired is best: Bluetooth adds a long delay). Only the echo is played back, so the slight delay is not noticed; raise "My own voice" if you want to hear yourself through the headphones too. <span id="fxLat"></span></p>`;
  const q = (s) => box.querySelector(s);
  q('#fxOn').onchange = (e) => fxToggle(e.target.checked);
  q('#fxPreset').onchange = (e) => { FX.preset = e.target.value; saveFX(); fxApply(); toast(FX.preset); };
  for (const [id, k] of [['fxWet', 'wet'], ['fxEcho', 'echo'], ['fxSize', 'size'], ['fxDry', 'dry'], ['fxVol', 'vol']]) {
    q('#' + id).oninput = (e) => { FX[k] = +e.target.value; q('#' + id + 'V').textContent = Math.round(FX[k] * 100) + '%'; saveFX(); if (k === 'size') { clearTimeout(fxSettings.t); fxSettings.t = setTimeout(fxApply, 250); } else fxApply(); };
  }
  q('#fxReset').onclick = () => { Object.assign(FX, { wet: FXD.wet, echo: FXD.echo, size: FXD.size, dry: FXD.dry, vol: FXD.vol }); saveFX(); fxApply(); fxSettings(); };
  fxLatency();
}
// the native speech recogniser reports the loudness of the voice: show it on the mic meter
window.__nativeRms = (db) => { const m = $('#mic'); if (m && listening) { m.style.setProperty('--mlv', Math.max(0, Math.min(1, (db + 2) / 12)).toFixed(3)); meterColour(db >= 10 ? 1 : db >= 8.5 ? 0.8 : 0.3); } };

function showStats() {
  const b = $('#statsBody'); b.innerHTML = statsHTML() + importHTML(); wireImport(b);
  b.querySelectorAll('.stTabs button').forEach((x) => (x.onclick = () => { statRange = x.dataset.r; showStats(); }));
  const inf = b.querySelector('[data-inf]'); if (inf) inf.onclick = () => toast('Ten good deeds for every letter recited (Tirmidhi 2910), counted over the āyāt you recited. Only Allah knows the true reward.', 6000);
}

// ---------- go-to lists ----------
function goFit() {   // the surah-name calligraphy draws well outside its letter box, so size and centre each name by its ink to sit inside its card
  const go = () => { const cv = goFit.cv || (goFit.cv = document.createElement('canvas').getContext('2d'));
    document.querySelectorAll('#tS .arT').forEach((t) => { const box = t.parentNode, bw = box.clientWidth - 8; if (bw <= 0) return;
      const stamped = box.classList.contains('psd'), bh = stamped ? 30 : Math.min(46, box.clientHeight - 10);
      cv.font = '100px surahs'; const m = cv.measureText(t.textContent), iw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, ih = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (!iw || !ih) return; const k = Math.min(bw / iw, bh / ih), fs = 100 * k;
      const dx = (m.width / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * k, dy = ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2) * k;
      t.style.fontSize = fs.toFixed(1) + 'px'; t.style.height = (ih * k).toFixed(1) + 'px'; t.style.lineHeight = (ih * k).toFixed(1) + 'px';
      t.style.transform = `translate(${(-dx).toFixed(1)}px, ${dy.toFixed(1)}px)`; }); };
  (document.fonts && document.fonts.load ? document.fonts.load('40px surahs').catch(() => {}) : Promise.resolve()).then(go);
}
addEventListener('resize', () => { if ($('#sGo') && $('#sGo').offsetParent) goFit(); });
function buildGo() {
  // share of each surah / juz / manzil recited so far (all time, from the reading log)
  const ever = new Set(); for (const k in log) for (const v of log[k].v) ever.add(v);
  const share = (g0, g1) => { let c = 0; for (let g = g0; g < g1; g++) if (ever.has(g)) c++; return Math.round(c / (g1 - g0) * 100); };
  const fill = (p) => `style="--p:${p}%"${p >= 100 ? ' class="full"' : ''}`;
  const pc = (p) => p ? `<span class="pc">${p}%</span>` : '';
  $('#tS').innerHTML = NAMES.map((n, i) => { const p = share(VOFF[i + 1], i < 113 ? VOFF[i + 2] : 6236);
    const ok = psSurah(i + 1);   // passed at school: Ustaadh's stamp under the name, with the date
    return `<button data-s="${i + 1}" ${fill(p)}><span class="n">${i + 1}</span><span>${n}<small>${VC[i]} āyāt · page ${PN(Q.sp[i])}${p ? ' · ' + pc(p) : ''}</small></span><span class="ar${ok ? ' psd' : ''}"><span class="arT">${AR[i]}</span>${ok ? `<span class="psSt"><img src="${clsEsc(window.SCHOOL.myStamp())}" alt="Passed"><small>${ok}</small></span>` : ''}</span></button>`; }).join('');
  $('#tJ').innerHTML = JUZ.map((j, i) => { const p = share(juzStartG[i], i < 29 ? juzStartG[i + 1] : 6236);
    return `<button data-j="${i}" ${fill(p)}>Juz ${i + 1}<br><small class="note">p. ${PN(j[2])}</small>${p ? '<br>' + pc(p) : ''}</button>`; }).join('');
  const wk = manzilWeek();
  $('#tM').innerHTML = PLANS[7].map(([a, b], i) => { const p = share(VOFF[a], b < 114 ? VOFF[b + 1] : 6236);
    return `<button data-m="${i}" ${fill(p)}${wk.today === i ? ' data-today="1"' : ''}><span class="mn">منزل ${arNum(i + 1)}</span><span>Manzil ${i + 1}: ${NAMES[a - 1]} – ${NAMES[b - 1]}<small>${wk.today === i ? '<b style="color:var(--ok)">Today</b> · ' : ''}${shortDate(wk.dates[i])} · pages ${PN(Q.sp[a - 1])}–${PN(lastPageOf(b))}</small></span>${pc(p) || '<span class="pc" style="color:var(--muted)">0%</span>'}</button>`; }).join('');
}

// ---------- wire up ----------
function wire() {
  $('#mic').onclick = () => listening ? stopListening() : startListening();
  wireMicPress(); micIcon(); if (LS.on && player.state().active) pollPlayer();
  $('#mzRail').addEventListener('click', (e) => { const g = e.target.closest('[data-rs]'); if (!g) return; const s = +g.dataset.rs; const k = sFirstW(s); page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); });
  // the Two pages button is for PC and web; on the phone, turning it sideways does this
  if (IS_PC || !IN_APP) { $('#bView').hidden = false; document.body.classList.add('wide-pc'); }
  else {                                  // tablets and foldables opened out (e.g. Galaxy Fold): the Two pages button too
    const big = () => { const b = $('#bView'); if (b) b.hidden = Math.min(innerWidth, innerHeight) < 600; };
    big(); addEventListener('resize', big);
  }
  if (IN_APP && !IS_PC) document.body.classList.add('android');
  { const fit = () => { const t = parseFloat(getComputedStyle(document.body).paddingTop) || 0, b = $('#surBar'); if (b) { b.style.height = t + 'px'; b.hidden = t < 18; } };   // only where that strip exists
    fit(); addEventListener('resize', fit); setTimeout(fit, 800); }
  $('#bView').onclick = toggleView; $('#fsView').onclick = toggleView;
  // the eye, reciting by heart: hold it to see the words (they hide again the moment you let go); a long press shows them
  // for good; with the words showing, a tap hides them. (During today's revision every look is counted, and none stays.)
  const fm = $('#fsMode'); let fmT = 0, fmDown = false, fmLong = false, fmWasHide = false, fmRv = false;
  fm.style.touchAction = 'none'; fm.addEventListener('contextmenu', (e) => e.preventDefault());
  fm.onclick = (e) => {
    if (!e || e.detail === 0) { if (rvPeek()) return; setMode(opt.mode === 'hide' ? 'follow' : 'hide'); toast(opt.mode === 'hide' ? 'Words hidden: each one appears as you say it' : 'All the words are showing'); return; }   // keyboard / the Hint button
    if (!fmWasHide) { setMode('hide'); toast('Words hidden: each one appears as you say it'); }
  };
  fm.addEventListener('pointerdown', (e) => {
    fmWasHide = opt.mode === 'hide' && !holdPrev; if (!fmWasHide) return;
    fmDown = true; fmLong = false; try { fm.setPointerCapture(e.pointerId); } catch (x) {}
    fmRv = RV.sess === today() && !RV.done[today()];
    if (fmRv) rvLook();
    holdShow(true);
    fmT = setTimeout(() => { fmLong = true;
      if (fmRv) toast(`👁 A look during today's revision (${RV.looks[today()]}) — the words hide when you let go`, 2500);
      else { holdPrev = null; setMode('follow'); toast('Words shown — tap the eye to hide them again'); } }, 600);
  });
  const fmUp = () => { if (!fmDown) return; fmDown = false; clearTimeout(fmT); if (!fmLong || fmRv) holdShow(false); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => fm.addEventListener(t, fmUp));
  $('#mHide').onclick = () => setMode('hide'); $('#mFollow').onclick = () => setMode('follow');
  $('#bGo').onclick = () => { buildGo(); document.querySelectorAll('#tM [data-today]').forEach((b) => b.classList.add('today')); openSheet('#sGo'); requestAnimationFrame(goFit);
    if (EDITION === 'school' && Date.now() - store.get('psAt', 0) > 60000) { const was = JSON.stringify(PS); psLoad(true).then(() => { if (JSON.stringify(PS) !== was) { buildGo(); goFit(); } }); } };   // fresh stamps from Fruitful Deeds
  $('#tM').onclick = (e) => { const b = e.target.closest('[data-m]'); if (!b) return; const [a] = PLANS[7][+b.dataset.m]; const k = sFirstW(a); page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); $('#sGo').classList.remove('open'); };
  $('#bPlan').onclick = () => { showPlan(); planTab(EDITION === 'school' ? store.get('ptab', 'h').replace('r', 'v') : 'v'); openSheet('#sPlan'); const sc = $('#sPlan > div'); if (sc) sc.scrollTop = 0; };
  if (EDITION !== 'school') { $('#planTabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { store.set('ptabM', b.dataset.t); planTab(b.dataset.t); } }; $('#sPlan h2').textContent = 'Plans';
    setTimeout(() => { try { rvSync(); rvSend(); rvGreet(); const g = window.QRApp && QRApp.takeGo ? QRApp.takeGo() : -1; if (g >= 0) window.__goVerse(g); } catch (e) {} }, 1500); }
  if (EDITION === 'school') { document.body.classList.add('school'); $('#sPlan h2').textContent = 'Plans';
    $('#planTabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) planTab(b.dataset.t); };
    roleUi(); tchPush(); $('#optRole').onchange = () => { opt.role = $('#optRole').value; store.set('opt', opt); roleUi(); if (opt.role === 'teacher') tchOpen(); else if (opt.role === 'student' && !CLS.cid) joinAsk(); };
    $('#optCard').checked = opt.card !== false; $('#optCard').onchange = () => { opt.card = $('#optCard').checked; store.set('opt', opt); }; $('#cardPrev').onclick = () => { document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open')); reportCard(true); };
    $('#optStudent').value = opt.student || ''; $('#optStudent').onchange = () => { opt.student = $('#optStudent').value.trim(); store.set('opt', opt); hzSync(); };
    setTimeout(() => { try { clsRender(); clsPush(); hzSync(); rvSync(); rvSend(); rvGreet(); const g = window.QRApp && QRApp.takeGo ? QRApp.takeGo() : -1; if (g >= 0) window.__goVerse(g); } catch (e) {} }, 1500);
  }
  $('#plDays').onchange = () => { plan.days = +$('#plDays').value; plan.done = {}; savePlan(); $('#planBody').innerHTML = planHTML(); render(); };
  $('#plStart').onchange = () => { if (!$('#plStart').value) return; plan.start = $('#plStart').value; plan.done = {}; savePlan(); $('#planBody').innerHTML = planHTML(); render(); };
  $('#plMarks').onchange = () => { plan.marks = $('#plMarks').checked; savePlan(); render(); };
  $('#mzStart').onchange = () => { plan.mzStart = +$('#mzStart').value; savePlan(); render(); };
  $('#planBody').onclick = (e) => {
    const g = e.target.closest('[data-goday]'); if (g) return openDay(+g.dataset.goday);
    const t = e.target.closest('[data-tick]'); if (t) { plan.done[t.dataset.tick] = t.checked; if (!t.checked) delete plan.done[t.dataset.tick]; savePlan(); $('#planBody').innerHTML = planHTML(); return; }
    if (e.target.id === 'plGo') { plan.start = $('#plStart').value || dayKey(new Date()); plan.done = {}; savePlan(); $('#planBody').innerHTML = planHTML(); render(); }
    if (e.target.id === 'plStop') { plan.start = null; plan.done = {}; savePlan(); $('#planBody').innerHTML = planHTML(); render(); }
    if (e.target.id === 'plShift') {          // a missed day: move every unfinished day back by one
      const st = planStats(), first = st.findIndex((x) => !x.done); if (first < 0) return;
      plan.start = addDays(plan.start, 1); const nd = {}; for (const k in plan.done) if (+k < first) nd[k] = true; plan.done = nd;
      savePlan(); $('#planBody').innerHTML = planHTML(); toast('Remaining days moved back by one day');
    }
  };
  $('#bStats').onclick = () => { showStats(); openSheet('#sStats'); };
  $('#tfBtn').onclick = () => tfMenu();   // the list of books (the school version now has four too)
  $('#anBtn').onclick = () => annMode(!AN.on);
  ilmInit(); if (EDITION === 'school') $('#ilmBtn').remove();
  $('#mmBtn').onclick = () => mmMode(!MM.on);
  $('#tjBtn').onclick = () => tjMode(!TJ.on);
  $('#optTfBook').innerHTML = TFB.map(([v, n]) => `<option value="${v}">${n}</option>`).join(''); $('#optTfBook').value = opt.tfBook || 'en';
  $('#optTfBook').onchange = () => { opt.tfBook = $('#optTfBook').value; store.set('opt', opt); TF.last = ''; tfUpdate(); };
  $('#fxBtn').onclick = () => fxToggle(); $('#recBtn').onclick = () => (FXR.mr ? recStop() : recStart()); fxButton(); if (FX.on) { FX.on = false; saveFX(); fxButton(); }
  $('#bSet').onclick = () => { syncSet(); prayerSettings(); openSheet('#sSet'); };
  setTabs();
  document.querySelectorAll('.fsT').forEach((b) => (b.onclick = () => $('#' + b.dataset.b).click()));
  if (EDITION === 'school') {   // (school) the league, as the sixth button on the left in the dual-page view
    const ft = $('#mzRail .fsTools'), st = ft && ft.querySelector('[data-b="bSet"]');
    if (ft && !$('#fsLg')) { const b = document.createElement('button'); b.className = 'fsT'; b.id = 'fsLg'; b.setAttribute('aria-label', 'League'); b.title = 'League';
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6M10 17h4"/></svg>';
      b.onclick = () => { if (CLS.cid) leagueScreen(); else openMad(); }; ft.insertBefore(b, st || null); }
    if (ft && !$('#fsHome') && (window.hubShow || $('#bHub'))) { const h = document.createElement('button'); h.className = 'fsT'; h.id = 'fsHome'; h.setAttribute('aria-label', 'Menu: Qaaidah, Bridge or Qur\'an'); h.title = 'Menu';
      h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10"/></svg>';
      h.onclick = () => { if (window.hubShow) window.hubShow(); else { const m = $('#bHub'); if (m) m.click(); } }; ft.insertBefore(h, ft.firstChild); }   // (school) the home button in the dual-page view too
  }
  document.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => b.closest('.sheet').classList.remove('open'));
  document.querySelectorAll('.sheet').forEach((s) => s.onclick = (e) => { if (e.target === s) s.classList.remove('open'); });
  document.querySelectorAll('[data-tab]:not(.ptab)').forEach((b) => b.onclick = () => { document.querySelectorAll('[data-tab]:not(.ptab)').forEach((x) => { x.setAttribute('aria-pressed', x === b); $('#' + x.dataset.tab).hidden = x !== b; }); });
  $('#tS').onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const s = +b.dataset.s; const k = sFirstW(s); page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); $('#sGo').classList.remove('open'); };
  $('#tJ').onclick = (e) => { const b = e.target.closest('[data-j]'); if (!b) return; const [s, a] = JUZ[+b.dataset.j]; const k = W.findIndex((w) => w.s === s && w.a === a); page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); $('#sGo').classList.remove('open'); };
  $('#pGo').onclick = () => { goPage((+$('#pNum').value || 1) - (IS13() ? 1 : 0)); $('#sGo').classList.remove('open'); };
  $('#eNext').onclick = () => turn(1); $('#ePrev').onclick = () => turn(-1);
  $('#bHint').onclick = () => { if (!rvPeek()) $('#fsMode').onclick(); };
  $('#trmBtn').onclick = () => trmMode(!TRM.on);
  $('#bRestart').onclick = () => { const [a, b] = [pageRange[shown[0]][0], pageRange[shown[shown.length - 1]][1]]; for (let k = a; k < b; k++) wst[k] = 0; ptr = firstEOnPage(shown[0]); lastHeardW = -1; paint(); };
  let lastTap = 0, tapT = 0;
  mainEl.addEventListener('click', (e) => {
    if (!document.body.classList.contains('full') || e.target.closest('.edge')) return;
    const now = Date.now();
    if (now - lastTap < 320) { clearTimeout(tapT); lastTap = 0; e.stopPropagation(); peek(!document.body.classList.contains('peek')); }
    else lastTap = now;
  }, true);
  book.onclick = (e) => {             // tap a word: start reciting from it
    if (document.body.classList.contains('full')) { clearTimeout(tapT); tapT = setTimeout(() => pickWord(e), 330); return; }
    pickWord(e);
  };
  const pickWord = (e) => {
    if (ILM.on) { if (ILM.tool === 'read') { const t = tapTarget(e); if (t) ilmWord(t[1]); } return; }
    if (TRM.on) { const t = tapTarget(e); if (t) trmGo(W[t[1]].v, true); return; }
    if (TF.on && (opt.tfBook === 'root' || opt.tfBook === 'usm') && !listening && !TJ.on) { const t = tapTarget(e); if (t) { if (opt.tfBook === 'usm') TF.usmK = t[1]; else TF.rootK = t[1]; TF.last = null; tfUpdate();
      book.querySelectorAll('.ilmHit').forEach((x) => x.classList.remove('ilmHit')); const we = book.querySelector(`.w[data-k="${t[1]}"]`); if (we) we.classList.add('ilmHit'); } return; }
    if (TJ.on && !listening) { const t = tapTarget(e); if (t) { tjStopAny(); TJ.g = W[t[1]].v; const kk = firstK(TJ.g); if (eOf[kk] >= 0) ptr = eOf[kk]; TJ.sig = ''; tjTick(); } return; }
    if (MM.on) { const t = tapTarget(e); if (t && !listening) { mmAudioStop(); tapPlay(t[0], t[1]); } return; }
    if (opt.wordTap && !listening) { const t = tapTarget(e); if (t) tapPlay(t[0], t[1]); return; }
    let k; const im = e.target.closest('.img13');
    if (im) { k = wordAt13(im, e); if (k < 0) return; } else { const w = e.target.closest('.w'); if (!w) return; k = +w.dataset.k; }
    while (k < W.length && eOf[k] < 0) k++;
    const j = eOf[k]; if (j < 0) return;
    if (j > ptr) { for (let i = ptr; i < j; i++) if (!wst[E[i]]) wst[E[i]] = 4; }
    else for (let i = j; i < E.length && W[E[i]].p <= shown[shown.length - 1]; i++) wst[E[i]] = 0;
    ptr = j; lastHeardW = -1; paint(); if (listening) { markStart(); renderRail(); } status(listening ? 'Listening…' : 'Press the microphone to start');
  };
  // swipe: RTL book, swipe right = next page
  // the pages follow your finger, then slide on to the next pages (or spring back)
  let drag = null, dragEnd = 0;
  // ---- pinch to zoom any page (two fingers; one finger then moves it about); back to normal size when the page turns ----
  const ZM = { s: 1, tx: 0, ty: 0, p: null, pan: null, r0: null, eat: 0 };
  const zmOff = () => (typeof AN !== 'undefined' && AN.on) || document.body.classList.contains('ilm') || document.querySelector('.sheet.open');
  const zmApply = () => { book.style.transformOrigin = '0 0'; book.style.transform = ZM.s === 1 ? '' : `translate(${ZM.tx}px,${ZM.ty}px) scale(${ZM.s})`; document.body.classList.toggle('zoomed', ZM.s > 1); };
  const zmClamp = () => { const w = book.offsetWidth, h = book.offsetHeight; ZM.tx = Math.min(0, Math.max(w - w * ZM.s, ZM.tx)); ZM.ty = Math.min(0, Math.max(h - h * ZM.s, ZM.ty)); };
  const zmAt = (s, cx, cy) => {           // zoom about a screen point, keeping what is under it in place
    s = Math.min(4, Math.max(1, s)); const o = ZM.r0, Lx = (cx - o.left - ZM.tx) / ZM.s, Ly = (cy - o.top - ZM.ty) / ZM.s;
    ZM.s = s; ZM.tx = cx - o.left - Lx * s; ZM.ty = cy - o.top - Ly * s;
    if (s === 1) ZM.tx = ZM.ty = 0; else zmClamp(); zmApply();
  };
  zoomReset = () => { ZM.p = ZM.pan = null; if (ZM.s === 1 && !ZM.tx && !ZM.ty) return; ZM.s = 1; ZM.tx = ZM.ty = 0; zmApply(); };
  addEventListener('resize', () => zoomReset());
  const two = (e) => { const [a, b] = e.touches; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), m: [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2] }; };
  mainEl.addEventListener('touchstart', (e) => {
    if (zmOff() || turning) return;
    if (e.touches.length === 2) {
      drag = null; try { clearTimeout(SEL.t); } catch (er) {}
      if (ZM.s === 1) ZM.r0 = book.getBoundingClientRect();
      const t = two(e); ZM.p = { d: t.d, m: t.m, s: ZM.s, tx: ZM.tx, ty: ZM.ty }; ZM.pan = null;
      e.stopImmediatePropagation(); return;
    }
    if (e.touches.length === 1 && ZM.s > 1 && !(e.target.closest && e.target.closest('input[type=range], #trSzBar'))) {
      const t = e.touches[0]; ZM.pan = { x: t.clientX, y: t.clientY, tx: ZM.tx, ty: ZM.ty, moved: false, over: 0 }; e.stopImmediatePropagation();
    }
  }, { capture: true, passive: true });
  mainEl.addEventListener('touchmove', (e) => {
    if (ZM.p && e.touches.length >= 2) {
      e.preventDefault(); e.stopImmediatePropagation();
      const q = ZM.p, t = two(e);
      ZM.s = q.s; ZM.tx = q.tx + (t.m[0] - q.m[0]); ZM.ty = q.ty + (t.m[1] - q.m[1]);
      zmAt(q.s * t.d / Math.max(20, q.d), t.m[0], t.m[1]); return;
    }
    if (ZM.pan && e.touches.length === 1) {
      const t = e.touches[0], q = ZM.pan, dx = t.clientX - q.x, dy = t.clientY - q.y;
      if (!q.moved && Math.hypot(dx, dy) < 8) return;
      q.moved = true; e.preventDefault(); e.stopImmediatePropagation();
      ZM.tx = q.tx + dx; ZM.ty = q.ty + dy; const want = ZM.tx; zmClamp(); q.over = want - ZM.tx; zmApply();
    }
  }, { capture: true, passive: false });
  const zmEnd = (e) => {
    if (ZM.p) {
      if (e.touches.length < 2) {
        ZM.p = null; ZM.eat = performance.now();
        if (ZM.s < 1.06) zoomReset();
        else if (e.touches.length === 1) { const t = e.touches[0]; ZM.pan = { x: t.clientX, y: t.clientY, tx: ZM.tx, ty: ZM.ty, moved: true, over: 0 }; }
      }
      return;
    }
    if (ZM.pan && e.touches.length === 0) {
      const q = ZM.pan; ZM.pan = null;
      if (q.moved) { ZM.eat = performance.now(); if (Math.abs(q.over) > Math.min(110, mainEl.clientWidth * 0.2)) turn(q.over > 0 ? 1 : -1); }   // pulled well past the edge: next page
    }
  };
  mainEl.addEventListener('touchend', zmEnd, { capture: true, passive: true }); mainEl.addEventListener('touchcancel', zmEnd, { capture: true, passive: true });
  mainEl.addEventListener('click', (e) => { if (performance.now() - ZM.eat < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  mainEl.addEventListener('wheel', (e) => {           // Ctrl + mouse wheel, or a laptop touchpad pinch
    if (!e.ctrlKey || zmOff()) return; e.preventDefault(); e.stopImmediatePropagation();
    if (ZM.s === 1) ZM.r0 = book.getBoundingClientRect();
    zmAt(ZM.s * Math.exp(-e.deltaY / 180), e.clientX, e.clientY);
  }, { capture: true, passive: false });
  mainEl.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || turning || (e.target.closest && e.target.closest('input[type=range], .tfSzBar'))) { drag = null; return; }   // a slider is not a page swipe
    drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), dx: 0, axis: null, lx: e.touches[0].clientX, lt: performance.now(), v: 0 };
    const tg = e.target, off = () => { tg.removeEventListener('touchmove', onMove); tg.removeEventListener('touchend', onEnd); tg.removeEventListener('touchcancel', onEnd); };
    const onEnd = (ev) => { off(); endDrag(ev); };
    tg.addEventListener('touchmove', onMove, { passive: true }); tg.addEventListener('touchend', onEnd, { passive: true }); tg.addEventListener('touchcancel', onEnd, { passive: true });
  }, { passive: true });
  const onMove = (e) => {
    if (!drag || e.touches.length !== 1) return;
    const x = e.touches[0].clientX, dx = x - drag.x, dy = e.touches[0].clientY - drag.y;
    if (!drag.axis) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; drag.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y'; }
    if (drag.axis !== 'x') return;
    const now = performance.now(); if (now - drag.lt > 0) { drag.v = (x - drag.lx) / (now - drag.lt); drag.lx = x; drag.lt = now; }
    drag.dx = dx;
    const dir = dx > 0 ? 1 : -1;
    if (drag.tf || (!drag.flip && tfCanShift(dir))) { drag.tf = drag.tf || dir; const P = TF.P; P.style.transition = 'none'; P.style.transform = `translateX(${drag.tf > 0 ? Math.max(0, dx) : Math.min(0, dx)}px)`; return; }
    if (opt.flip !== false && shown.length > 1 && (drag.flip || canTurn(dir))) {
      if (TJ.on) tjStopAny();
      if (!drag.flip && (TF.on || TJ.on) && dir < 0 && canTurn(dir)) TF.back = true;
      // the page follows the finger: lifting it starts once the direction is clear
      if (!drag.flip) { drag.fdir = dir; drag.flip = beginFlip(dir); drag.flip.then((f) => { drag && (drag.f = f); if (f && drag) f.set(drag.fdir * drag.dx / flipSpan()); }); }
      else if (drag.f) drag.f.set(drag.fdir * dx / flipSpan());
      return;
    }
    const v = canTurn(dir) ? dx : dx * 0.25;            // resistance at the first / last page
    book.style.transition = 'none'; book.style.transform = `translateX(${v}px)`;
    book.style.opacity = String(Math.max(0.55, 1 - Math.abs(v) / mainEl.clientWidth * 0.8));
  };
  const endDrag = (ev) => {
    if (!drag) return; const d = drag; drag = null;
    if (d.axis !== 'x') return;
    dragEnd = performance.now();
    if (dragEnd - d.lt > 120) d.v = 0;                 // the finger stopped before lifting: not a flick
    if (d.tf) {
      const P = TF.P, far = Math.abs(d.dx) > Math.min(90, mainEl.clientWidth * 0.12) || (Math.abs(d.dx) > 25 && Math.abs(d.v) > 0.3 && Math.sign(d.v) === d.tf);
      P.style.transition = ''; P.style.transform = '';
      if (far && Math.sign(d.dx) === d.tf) tfShift(d.tf, d.dx); else { P.style.transition = 'transform 220ms ease-out'; setTimeout(() => (P.style.transition = ''), 240); }
      return;
    }
    if (d.flip) {
      d.flip.then((f) => {
        if (!f) return;
        const p = d.fdir * d.dx / flipSpan(), flick = Math.abs(d.v) > 0.3 && Math.sign(d.v) === d.fdir;
        if (ev && ev.type === 'touchcancel') f.cancel(); else if (p > 0.33 || (p > 0.06 && flick)) f.finish(true); else f.cancel();
      });
      return;
    }
    const dir = d.dx > 0 ? 1 : -1;
    if (Math.abs(d.dx) > Math.min(90, mainEl.clientWidth * 0.18) || (Math.abs(d.dx) > 25 && Math.abs(d.v) > 0.35 && Math.sign(d.v) === dir)) turn(dir, d.dx);
    else springBack();
  };
  mainEl.addEventListener('click', (e) => { if (performance.now() - dragEnd < 400) { e.stopPropagation(); e.preventDefault(); } }, true);   // a swipe is not a tap on a word
  document.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('qhOn') && e.key !== 'Escape') return;   // the Qur'an's home page is over the mushaf
    if (e.target.matches('input,textarea,select') || e.target.isContentEditable) return;   // typing in a note
    if (e.key === 'ArrowLeft') turn(1); else if (e.key === 'ArrowRight') turn(-1);
    else if (e.key === ' ') { e.preventDefault(); $('#mic').click(); }
    else if ((e.key === 'd' || e.key === 'D') && !$('#bView').hidden) toggleView();
    else if (e.key === 'Escape') document.querySelectorAll('.sheet').forEach((s) => s.classList.remove('open'));
  });
  // with a mouse: drag sideways to turn the page like a swipe (right = next), or use the wheel
  let mdn = null, mEat = 0, wheelT = 0;
  mainEl.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('input[type=range], .tfSzBar')) { mdn = null; return; } if (e.pointerType === 'mouse' && e.button === 0) mdn = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse' || !mdn) return; const d = mdn; mdn = null;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && performance.now() - d.t < 900 && !SEL.on && performance.now() - SEL.eat > 300) { mEat = performance.now(); turn(dx > 0 ? 1 : -1); }
  });
  mainEl.addEventListener('click', (e) => { if (performance.now() - mEat < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  mainEl.addEventListener('wheel', (e) => { if (TRANS() || document.querySelector('.sheet.open') || e.target.closest('.ghPanel,#ghPanel') || Math.abs(e.deltaY) < 20) return; const n = performance.now(); if (n - wheelT < 450) return; wheelT = n; turn(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const t = twoUp() ? 2 : 1, e1 = book.classList.contains('r1') || book.classList.contains('l1'); if (t !== shown.length || e1 !== ONE_EDGE()) render(); else sizeBook(); }, 120); }).observe(mainEl);
  ['#bGo', '#bStats', '#bSet', '#mic', '#bHint', '#bRestart', '#mHide', '#mFollow'].forEach((id) => $(id).addEventListener('click', () => { if (document.body.classList.contains('peek')) peek(true); }));
  document.addEventListener('contextmenu', (e) => { if (document.body.classList.contains('full')) e.preventDefault(); });
  let lastDay = dayKey(new Date());   // back in the app on a new day: refresh the manzil dates
  document.addEventListener('visibilitychange', () => { if (document.hidden) store.set('log', log); else if (dayKey(new Date()) !== lastDay) { lastDay = dayKey(new Date()); render(); } });
  // settings
  const bind = (id, key, num) => { const el = $(id); el.onchange = () => { opt[key] = el.type === 'checkbox' ? el.checked : num ? +el.value : el.value; store.set('opt', opt); onOpt(key); }; };
  if (IN_APP && NATIVE) bind('#optEngine', 'engine');
  if (IS_PC || (IN_APP && !IS_IOS)) { bind('#optDevice', 'device'); $('#optDevice').addEventListener('change', () => { store.set('gpuBad', false); forceCpu = false; }); }
  if (!IN_APP && $('#optEngine')) bind('#optEngine', 'engine');
  if (!IN_APP && $('#optDevice')) { bind('#optDevice', 'device'); $('#optDevice').addEventListener('change', () => { store.set('gpuBad', false); forceCpu = false; }); }
  bind('#optQuality', 'quality'); bind('#optSens', 'sens', true);
  // the scanned mushafs this copy carries: the printed 15-line pages, and (personal copies) My mushaf
  [['scan', 'My mushaf (my own scanned pages)'], ['print', '15-line Madani (printed pages)'], ['diary', '15-line with weekly reading diary (school)']].forEach(([v, t]) => fetch(v + '/map.json', { method: 'HEAD' }).then((x) => {
    if (!x.ok || $(`#optMushaf option[value=${v}]`)) return;
    const o = document.createElement('option'); o.value = v; o.textContent = t; $('#optMushaf').prepend(o);
    if (v === 'scan' && !store.get('scanFirst')) {   // My mushaf add-on just installed: open on it once
      store.set('scanFirst', 1); const keepW = ptr < E.length ? E[ptr] : 0; opt.mushaf = 'scan'; store.set('opt', opt);
      setLayout().then(() => { page = W[keepW].p; return render(); }).then(() => { renderRail(); $('#optMushaf').value = opt.mushaf; }).catch(() => {}); }
    if (v === 'diary' && EDITION === 'school' && !store.get('diaryFirst')) {   // the school's diary pages: the default, once
      store.set('diaryFirst', 1); const keepW = ptr < E.length ? E[ptr] : 0; opt.mushaf = 'diary'; store.set('opt', opt);
      setLayout().then(() => { page = W[keepW].p; return render(); }).then(() => { renderRail(); $('#optMushaf').value = opt.mushaf; }).catch(() => {}); }
    $('#optMushaf').value = opt.mushaf; }).catch(() => {}));
  window.mineOpts = () => {   // the teacher's own mushaf: offered only while a teacher is signed in
    const sel = $('#optMushaf'); if (!sel) return;
    sel.querySelectorAll('option[value="mine"],option[value="minediary"]').forEach((o) => o.remove());
    if (!MINE_ON()) { if (opt.mushaf === 'mine' || opt.mushaf === 'minediary') { opt.mushaf = 'diary'; store.set('opt', opt); setLayout().then(render).catch(() => {}); } return; }
    fetch(MINE() + 'map.json', { method: 'HEAD' }).then((r) => { if (!r.ok || !MINE_ON() || sel.querySelector('option[value="mine"]')) return;   // only once the pages are there
      for (const [v, t] of [['minediary', 'My own mushaf, with the diary (teacher)'], ['mine', 'My own mushaf (teacher)']]) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.prepend(o); }
      sel.value = opt.mushaf; }).catch(() => {});
  };
  mineOpts();
  $('#optMushaf').onchange = async () => {
    const keepW = ptr < E.length ? E[ptr] : 0; opt.mushaf = $('#optMushaf').value; store.set('opt', opt);
    if (opt.mushaf === '13' && !M13) status('Loading the 13-line pages…');
    await setLayout(); page = W[keepW].p; await render(); renderRail(); status(IS13() ? '13-line IndoPak mushaf' : opt.mushaf === 'scan' ? 'My mushaf' : opt.mushaf === 'print' ? '15-line Madani (printed pages)' : '15-line Madani, King Fahd Complex print (font)');
  };
  $('#optTrans').checked = !!opt.trans;
  $('#optTrans').onchange = async () => { const keepW = ptr < E.length ? E[ptr] : pageRange[shown[0]][0]; opt.trans = $('#optTrans').checked; store.set('opt', opt); await setLayout(); page = W[keepW].p; await render(); renderRail(); status(opt.trans ? 'English under each āyah' : 'Mushaf pages'); };
  bind('#optLocate', 'locate');
  $('#optWordTap').onchange = () => { opt.wordTap = $('#optWordTap').checked; store.set('opt', opt); if (!opt.wordTap) tapStop(); };
  $('#optVRec').innerHTML = VREC.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  $('#optVRec').onchange = () => { opt.vrec = $('#optVRec').value; store.set('opt', opt); };
  $('#optVLoop').onchange = () => { opt.vloop = +$('#optVLoop').value; store.set('opt', opt); TAP.left = opt.vloop; tapBar(); };
  $('#bVoiceReset').onclick = () => { VOICE = {}; store.set('voice', VOICE); VL.u = null; VL.cc = {}; VL.ab = [0, 0]; VL.on = false; VL.nUser = 0; ccAny = Object.keys(VL.ccr).length > 0; store.set('vl', VL); vlTune(true); syncSet(); toast('Your voice learning was cleared (what was learnt from the reciters is kept)'); };
  bind('#optLearnRec', 'learnRec'); bind('#optMmN', 'mmN', true);
  bind('#optGharib', 'gharib'); $('#optGharib').addEventListener('change', () => { ghLast = ''; render().then(() => renderRail()); });
  bind('#optVolTurn', 'volTurn'); $('#optVolTurn').addEventListener('change', volSync); volSync();
  $('#optFill').value = opt.fill || 'off'; $('#optFill').onchange = () => { opt.fill = $('#optFill').value; store.set('opt', opt); sizeBook(); render(); };
  $('#bMarks').onclick = () => bmOpen();
  bind('#optFlip', 'flip'); bind('#optEdges', 'edges'); bind('#optShade', 'shade'); bind('#optPaperK', 'paperK', true);
  $('#optPaperK').oninput = () => { opt.paperK = +$('#optPaperK').value; applyPaper(); };
  $('#optEdgeC').oninput = () => { opt.edgeC = $('#optEdgeC').value; store.set('opt', opt); applyPaper(); };
  $('#optShadeC').oninput = () => { opt.shadeC = $('#optShadeC').value; store.set('opt', opt); applyPaper(); };
  $('#bPaperDef').onclick = () => { opt.edgeC = opt.shadeC = null; store.set('opt', opt); syncSet(); applyPaper(); toast('Default colours'); };
  bind('#optDots', 'dots'); bind('#optTurn', 'turn'); bind('#optSpread', 'spread'); bind('#optFull', 'full');
  $('#bExport').onclick = async () => { const box = $('#backupBox'); box.hidden = false; box.value = JSON.stringify({ log, opt }); box.select(); try { await navigator.clipboard.writeText(box.value); toast('Backup copied'); } catch (e) { toast('Select the text and copy it'); } };
  $('#bImport').onclick = () => { $('#backupBox').hidden = false; $('#backupBox').value = ''; $('#impRow').hidden = false; $('#backupBox').focus(); };
  $('#bImpGo').onclick = () => { try { const d = JSON.parse($('#backupBox').value); if (!d.log) throw 0; for (const k in d.log) { const a = log[k] || { t: 0, v: [] }; a.t = Math.max(a.t, d.log[k].t || 0); a.v = [...new Set([...a.v, ...(d.log[k].v || [])])]; log[k] = a; } store.set('log', log); toast('Backup restored'); $('#impRow').hidden = true; } catch (e) { toast('That text is not a backup from this app'); } };
  $('#bReset').onclick = () => { const b = $('#bReset'); if (b.dataset.sure) { log = {}; store.set('log', log); b.textContent = 'Clear log'; delete b.dataset.sure; toast('Log cleared'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to clear everything'; setTimeout(() => { b.textContent = 'Clear log'; delete b.dataset.sure; }, 4000); } };
}
function syncSet() {
  $('#optWordTap').checked = !!opt.wordTap; $('#optVRec').value = opt.vrec || VREC[0][0]; $('#optVLoop').value = opt.vloop || 1;
  if (!IN_APP) { if ($('#optEngine')) $('#optEngine').value = opt.engine; if ($('#optDevice')) $('#optDevice').value = opt.device; }
  if ((IS_PC || (IN_APP && !IS_IOS)) && $('#optDevice')) $('#optDevice').value = opt.device;
  else if (NATIVE) $('#optEngine').value = opt.engine;
  $('#optQuality').value = opt.quality; $('#optSens').value = opt.sens;
  fxSettings();
  $('#optLocate').checked = opt.locate !== false;
  $('#optGharib').checked = opt.gharib !== false; $('#optFlip').checked = opt.flip !== false; $('#optVolTurn').checked = !!opt.volTurn; $('#optFill').value = opt.fill || 'off'; $('#optEdges').checked = opt.edges !== false; $('#optShade').checked = opt.shade !== false; $('#optPaperK').value = opt.paperK || 5;
  $('#optEdgeC').value = opt.edgeC || '#f3ead2'; $('#optShadeC').value = opt.shadeC || '#5a4626';
  const nv = Object.values(VOICE).filter((c) => c >= 2).length, nc = Object.values(VL.cc).filter((c) => c >= 3).length, nr = Object.values(VL.vref).filter((c) => c >= 3).length;
  const tn = !vlReady() ? 'still listening to you and the reciters' : VL.on ? `on — it helped in ${Math.round(VL.ab[0])} of ${Math.round(VL.ab[0] + VL.ab[1])} side-by-side tests` : VL.ab[0] + VL.ab[1] >= 3 ? 'off — it has not helped your voice yet (keeps testing)' : 'being tested on your recitation';
  $('#voiceNote').innerHTML = `<b>Learned from your recitation</b> (${VL.nUser} phrase${VL.nUser === 1 ? '' : 's'}): ${nv} word${nv === 1 ? '' : 's'} the model hears your way, ${nc} letter sound${nc === 1 ? '' : 's'} it mixes up.<br><b>Learned from the reciters</b>: ${VL.nRef} āyah recording${VL.nRef === 1 ? '' : 's'}, ${nr} word${nr === 1 ? '' : 's'} the model mishears.<br><b>Voice tuning</b>: ${tn}.`;
  $('#optLearnRec').checked = opt.learnRec !== false; $('#optMmN').value = mmN();
  $('#optMushaf').value = opt.mushaf; $('#optDots').checked = opt.dots; $('#optTurn').checked = opt.turn; $('#optSpread').checked = opt.spread; $('#optFull').checked = opt.full;
  $('#modelNote').textContent = opt.engine === 'web'
    && !IN_APP ? 'Browser speech sends your audio to the browser maker (Google in Chrome) and is tuned for everyday Arabic, so expect more missed words on long Qur\'anic words.'
    : IN_APP && opt.engine === 'native' ? 'Uses the phone\'s own Arabic speech recognition: very fast, tuned for everyday Arabic. It may send audio to Google or Samsung unless their offline Arabic pack is installed.'
    : IN_APP ? 'The recitation model is built into the app and runs on your phone. Nothing you recite leaves the phone.'
    : 'The model downloads once from Hugging Face, then stays in this browser and runs on your device. Nothing you recite leaves the phone.';
}
function onOpt(k) {
  if (k === 'mmN') { opt.mmN = mmN(); store.set('opt', opt); const e = $('#optMmN'); if (e) e.value = opt.mmN; if (MM.on) mmMenu(); }
  if (k === 'dots' || k === 'spread' || k === 'full' || k === 'edges' || k === 'shade' || k === 'paperK') render();
  if (k === 'engine' || k === 'quality' || k === 'device') {
    const was = listening; stopListening();
    if (k !== 'engine' && worker) { worker.terminate(); worker = null; modelState = 'none'; }
    syncSet(); if (was) startListening();
  }
}

// what the Qur'an's home page (qh.js) shows and does
function qhOpenAt(k) { page = W[k].p; ptr = eOf[k]; lastHeardW = -1; render(); }
function qhTodo() {                                    // today's work: the teacher's plan, or the reader's own
  const out = [], td = today();
  if (rvLocked()) {
    if (PS && !PSG) psBuild();
    const g = PSG ? PSG.mt : -1;
    if (g >= 0) { let a = g; while (a > 0 && sOfG(a - 1) === sOfG(g) && !PSG.m.has(a - 1)) a--; out.push({ k: 'New memorising', t: selName([a, g]), go: () => qhOpenAt(firstK(a)) }); }
    const T = psRevToday(); if (T && T.items.length) out.push({ k: "Today's revision", t: rvGroups(T.items).map((x) => rvRange(x.its)).join(', '), go: () => { const [s, a] = T.items[0], k = W.findIndex((w) => w.s === s && w.a >= (a || 1)); if (k >= 0) qhOpenAt(k); } });
  } else if (RV.start && rvDayN() >= 0) {
    const TG = rvTodayGs(); if (TG.length) { const [a, b] = rvProgress(); out.push({ k: `Today's revision: ${a} of ${b} āyāt`, t: rvSurahs(TG), ok: !!RV.done[td], b: a ? 'Carry on' : 'Start', go: rvOpenToday }); }
  }
  if (plan.start) { const x = planStats().find((d) => d.date === td); if (x) out.push({ k: `Khatm, day ${x.i + 1} of ${PLANS[plan.days].length}`, t: x.a === x.b ? NAMES[x.a - 1] : `${NAMES[x.a - 1]} to ${NAMES[x.b - 1]}`, ok: x.done, go: () => { if (opt.mode === 'hide') setMode('follow'); openDay(x.i); } }); }
  const L = store.get('mmLast', null), c = L && MMC[L[0] + '-' + L[1]];
  if (L && c && c.n > 0 && c.n < mmN()) out.push({ k: `Memorising: recited ${c.n} of ${mmN()} times`, t: selName(L), b: 'Carry on', go: () => window.nvWide('#mmBtn') });
  return out;
}
const qhApi = () => ({ names: NAMES, ar: AR, verses: (s) => VC[s - 1], last: () => PN(NP), log: () => log, todo: qhTodo, at: () => page + '/' + ptr,
  place: () => { const k = ptr < E.length && shown.includes(W[E[ptr]].p) ? E[ptr] : pageRange[shown[0]][0], p = W[k].p, g = W[k].v, a = p % 2 ? p : p - 1;
    return { name: NAMES[W[k].s - 1], ar: AR[W[k].s - 1], juz: juzStartG.filter((x) => x <= g).length, page: PN(p), imgs: SCANM() && opt.mushaf !== 'minediary' && IMGM(p) ? [a, a + 1].filter((x) => x >= 1 && x <= NP).map(img13) : [] }; },
  quiet: () => { if (listening) stopListening(); if (MM.on) mmMode(false); if (TJ.on) tjMode(false); if (AN.on) annMode(false); if (ILM.on) ilmMode(false); if (document.body.classList.contains('trMode')) $('#trmBtn').click(); },
  to: (t, v) => { if (t === 's') qhOpenAt(sFirstW(+v)); else if (t === 'j') qhOpenAt(firstK(juzStartG[v - 1])); else if (t === 'p') goPage(+v - (IS13() ? 1 : 0)); else { const [s, a] = v.split(':').map(Number); qhOpenAt(firstK(VOFF[s] + a - 1)); } },
  set: () => $('#bSet').click(), prog: () => $('#bStats').click(), marks: bmOpen,
  reading: () => { if (LS.on) setListenMode(false); },
  recite: () => { if (LS.on) setListenMode(false); if (opt.mode === 'hide') setMode('follow'); startListening(); },
  mem: () => window.nvWide('#mmBtn'),
  test: () => { if (LS.on) setListenMode(false); setMode('hide'); toast('Words hidden. Tap Recite and say them by heart: each word appears as you say it', 5000); },
  listen: () => { if (listening) stopListening(); setListenMode(true); lsOpen(); },
  mean: () => { if (!document.body.classList.contains('trMode')) $('#trmBtn').click(); } });

(async () => {
  plan = Object.assign(plan, store.get('plan', {}));
  buildThemes(); applyTheme(); opt.pray = Object.assign({ city: 'London', method: 'MWL', asr: 'std', high: 'angle' }, opt.pray || {}); bindPrayer();
  // iPhone app: the Qur'an model only; with the app's isolation headers it runs on several cores like Android
  if (WEB_IOS) { opt.device = 'wasm'; if ($('#optDevice')) $('#optDevice').remove(); }   // iPhone browser: the processor (its graphics path runs out of memory)
  if (IS_IOS) { opt.engine = 'model'; if ($('#optEngine')) $('#optEngine').remove(); if (self.crossOriginIsolated) { opt.device = 'wasm'; if ($('#optDevice')) $('#optDevice').remove(); } }
  if (!IN_APP && $('#optEngine')) { const o = $('#optEngine').querySelector('option[value="web"]'); if (o) { if (!WEB_SR) o.remove(); else o.textContent = 'Browser speech recognition (Chrome/Edge/Safari, very fast, needs internet)'; } }   // a browser without speech recognition: the Qur'an model only
  // multi-threaded recognition needs cross-origin isolation; a small service worker provides it
  if (IN_APP) {
    if (opt.engine !== 'native' || !NATIVE) opt.engine = 'model'; if (!IS_PC && !store.get('devAnd', 0)) { opt.device = 'wasm'; store.set('devAnd', 1); store.set('opt', opt); }   // Android: processor by default, the graphics chip can be chosen (it falls back by itself if it is slower)
    if (NATIVE) $('#optEngine').innerHTML = '<option value="model">Qur\'an model on this phone (works offline)</option><option value="native">Phone\'s speech recognition (Google/Samsung, very fast)</option>';
    else $('#optEngine').remove(); $('#optQuality').options[1].text = 'Accurate (larger Tarteel Qur\'an model, best)'; }
  else if ('serviceWorker' in navigator && window.isSecureContext) {
    try {
      await navigator.serviceWorker.register('sw.js');
      if (!self.crossOriginIsolated && !sessionStorage.getItem('la.swreload')) {
        await navigator.serviceWorker.ready; sessionStorage.setItem('la.swreload', '1'); location.reload(); return;
      }
    } catch (e) {}
  }
  await loadData();
  if (EDITION === 'school') import('./qurangames.js').then((m) => {   // Qur'an Games, opened from the menu
    QGM = m.setup({ W, VC, NAMES, AR, store, today, month: monKey, firstK, surahOf: sOfG, pageFont, cls: () => CLS, teacher: () => opt.role === 'teacher' || (!!FBS.tch && !CLS.cid), merged: () => (CLS.multi && MERGED ? MERGED.gm : null),
      known: () => { const K = hzKnown(), o = []; for (let g = 0; g < 6236; g++) if (K[g] || MEM.has(g)) o.push(g); return o; },   // marked as known in the hifdh plan, or recited from memory
      read: () => { const d = (store.get('log', {}) || {})[today()] || {}, e = log[today()] || {}; return Math.max((d.t || 0) - (d.qg || 0), (e.t || 0) - (e.qg || 0)); },
      changed: () => clsSoon(), stop: () => { try { if (listening) stopListening(); tjStopAny(); } catch (e) {} } });
    if (window.hubRefill) window.hubRefill(); }).catch(() => {});
  if (EDITION === 'school') setTimeout(rewardSync, 1500);   // back from a reward game: a new best score goes to the class league
  if (EDITION === 'school') setTimeout(() => clsSoon(), 3000);   // (web) Qaaidah and Bridge reading is sent from the opening menu too, so teachers can approve its points
  if (window.hubFirst && EDITION === 'school' && !opt.role) roleAsk();   // (web) first time: who is using the app, then the opening menu
  if (window.hubWait) await window.hubWait;   // (web) the opening menu: wait until the Qur'an is chosen
  const rcP = reportCard();   // (school) the report card plays while the mushaf opens underneath at the last page
  if (EDITION === 'school' && !opt.role && (CLS.cid || FBS.tch)) { opt.role = CLS.cid ? 'student' : 'teacher'; store.set('opt', opt); }
  rcP.then(async (shown) => { const wk = await weekTop().catch(() => false); if ((shown || wk) && EDITION === 'school' && fbOn() && CLS.cid) { LG.after = revReminder; leagueScreen(); } else { roleAsk(); revReminder(); } });   // … and then today's revision   // then straight to the class league, or (first time) who is using the app
  await setLayout();
  { const pw = store.get('posW', null); if (pw != null && W[pw]) page = W[pw].p; }   // open where you last were, on this or (with sync) any device
  const sp = store.get('ptr', null);
  ptr = sp != null && sp < E.length && W[E[sp]].p === page ? sp : firstEOnPage(page);
  if (!store.get('two1', 0)) { store.set('two1', 1); if (opt.view === 'one') { opt.view = 'auto'; store.set('opt', opt); } }   // sideways and on computers: two pages for everyone (More has One page)
  buildGo(); wire(); setMode(opt.mode);
  if (window.navInit) navInit({ relayout: () => render(), holdShow, toggleView, toast, setListen: setListenMode, listenOpen: lsOpen, listen: () => LS.on, pages: () => shown.length, madrasah: openMad,
    league: () => (CLS.cid ? () => leagueScreen() : null), revising: () => RV.sess === today() && !RV.done[today()] });
  await render();
  if (window.qhInit) qhInit(qhApi());
  posLive = true;
  if (opt.engine === 'model' && store.get('modelOnce', false)) startModel();   // warm start after first use
  store.set('modelOnce', opt.engine === 'model' ? store.get('modelOnce', false) : false);
  window.__app = { applyText: (t) => applyText(t, ptr, true), get ptr() { return ptr; }, E, W, get modelState() { return modelState; }, get lastMs() { return lastMs; }, get iso() { return self.crossOriginIsolated; }, get page() { return page; } };
})();
const _sl = startListening; startListening = async () => { await _sl(); if (listening && opt.engine === 'model') store.set('modelOnce', true); };

// with sync on: coming back to the app opens the page you last had open on another device
window.addEventListener('qh-sync', async () => {
  const pw = store.get('posW', null); if (pw == null || !W[pw]) return;
  const p = W[pw].p; if (shown.includes(p) || listening) return;
  page = p; ptr = firstEOnPage(p); lastHeardW = -1; await render(); toast('Opened where you left off on your other device', 3000);
});

// ---- leaving the app (Android Back on the main screen) ----
if (window.QRApp && QRApp.exitApp) window.__exitAsk = () => {
  let sh = $('#sExit');
  if (!sh) { sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'sExit';
    sh.innerHTML = `<div class="exBox" role="dialog" aria-label="Leave the app"><h2>Leave ${EDITION === 'school' ? 'SchoolTilaawah' : 'Tilaawah'}?</h2><p class="note">Your place, reading time and settings are saved.</p>
      <div class="row exRow"><button class="btn alt" id="exStay">Stay</button><button class="btn" id="exGo">Exit</button></div></div>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', (e) => { if (e.target === sh || e.target.id === 'exStay') sh.classList.remove('open'); });
    sh.querySelector('#exGo').onclick = () => { sh.classList.remove('open'); try { store.set('page', page); } catch (e) {} QRApp.exitApp(); }; }
  sh.classList.add('open'); setTimeout(() => { const b = sh.querySelector('#exStay'); if (b) b.focus(); }, 50);
};
