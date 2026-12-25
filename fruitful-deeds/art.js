const SCHL_DPR = Math.min(2, window.devicePixelRatio || 1); /* cap canvas detail so phones stay smooth */
/* Drawn artwork: fruit avatars, Islamic pattern frames, mosques, icons, fireworks and sounds */
window.ART = (() => {
  const F = [
    ["apple", "Red apple", "#e5262f", "#ff8a80", "#8e0b14", "apple"],
    ["gapple", "Green apple", "#7cc63a", "#d4f59a", "#3b7a12", "apple"],
    ["yapple", "Golden apple", "#f5c518", "#fff3a0", "#b5860b", "apple"],
    ["pear", "Pear", "#b5d334", "#eef9a8", "#6f8a12", "pear"],
    ["quince", "Quince", "#f0d43a", "#fff6b8", "#a8901a", "pear"],
    ["orange", "Orange", "#ff8c1a", "#ffd08a", "#c25400", "citrus"],
    ["clem", "Clementine", "#ff7a00", "#ffc078", "#b84a00", "citrus"],
    ["blood", "Blood orange", "#e0452a", "#ff9a7a", "#8c1d0e", "citrus"],
    ["grapefruit", "Grapefruit", "#ffa64d", "#ffe0b0", "#d26a2a", "citrus"],
    ["lemon", "Lemon", "#ffe234", "#fffbb0", "#c9a800", "lemon"],
    ["lime", "Lime", "#5cc23a", "#c6f59a", "#2c7a12", "lemon"],
    ["kumquat", "Kumquat", "#ff9f1c", "#ffd590", "#c46a00", "kumquat"],
    ["banana", "Banana", "#ffd93b", "#fff6a6", "#c9a10a", "banana"],
    ["cherry", "Cherries", "#d10f2f", "#ff7088", "#6d0012", "cherry"],
    ["peach", "Peach", "#ffa07a", "#ffe0cc", "#e0604a", "peach"],
    ["apricot", "Apricot", "#ffb347", "#ffe2b0", "#d27a1a", "peach"],
    ["nectarine", "Nectarine", "#e8473b", "#ffb08a", "#9e1f16", "peach"],
    ["plum", "Plum", "#7b2d8e", "#c890d8", "#3d0a4a", "plum"],
    ["strawberry", "Strawberry", "#ef2335", "#ff8a8a", "#9a0a18", "strawberry"],
    ["raspberry", "Raspberry", "#e0245e", "#ff8ab0", "#8a0a32", "drupe"],
    ["blackberry", "Blackberry", "#3a1f5c", "#8a6ab8", "#160a26", "drupe"],
    ["mulberry", "Mulberry", "#6a1a4a", "#b86a98", "#2e0620", "drupe"],
    ["blueberry", "Blueberries", "#3f5bd8", "#9fb2ff", "#1a2a7a", "blueberry"],
    ["cranberry", "Cranberries", "#c3102e", "#ff6a7e", "#6a0014", "smallberry"],
    ["gooseberry", "Gooseberries", "#a8d84a", "#e6ffb0", "#5c8a1a", "smallberry"],
    ["grape", "Purple grapes", "#6b3fa0", "#b48ae0", "#331860", "grapes"],
    ["ggrape", "Green grapes", "#9ad448", "#e0ffa8", "#4e8a1a", "grapes"],
    ["pineapple", "Pineapple", "#f2b82a", "#ffe58a", "#a8700a", "pineapple"],
    ["mango", "Mango", "#ffb31a", "#ffe066", "#e0442a", "mango"],
    ["coconut", "Coconut", "#7a4a26", "#b07a4a", "#3e220c", "coconut"],
    ["kiwi", "Kiwi", "#7bbf2a", "#d6f28a", "#4e3a1e", "kiwi"],
    ["watermelon", "Watermelon", "#ff4058", "#ff9aa6", "#2e8b2e", "watermelon"],
    ["cantaloupe", "Cantaloupe", "#e8b86a", "#ffe2a8", "#a8783a", "melon"],
    ["honeydew", "Honeydew", "#c8e89a", "#f2ffd8", "#7aa84a", "melon"],
    ["pomegranate", "Pomegranate", "#c8172f", "#ff7a7a", "#6a0815", "pomegranate"],
    ["fig", "Fig", "#6a2e6a", "#b07ab0", "#2e0a2e", "fig"],
    ["papaya", "Papaya", "#ff9a3a", "#ffd58a", "#6aa82a", "papaya"],
    ["passion", "Passion fruit", "#5a2a6a", "#a07ab8", "#24082e", "passion"],
    ["dragon", "Dragon fruit", "#ff3fa4", "#ffa6d6", "#a8105e", "dragon"],
    ["lychee", "Lychee", "#e8475a", "#ffb0b8", "#9a1a2a", "lychee"],
    ["starfruit", "Starfruit", "#ffd400", "#fff59a", "#b89a00", "star"],
    ["persimmon", "Persimmon", "#ff7a1a", "#ffc08a", "#c24a00", "persimmon"],
    ["mangosteen", "Mangosteen", "#5e1a4a", "#a86a90", "#2a0620", "mangosteen"],
    ["date", "Date", "#8a4a1e", "#c88a5a", "#4a220a", "date"],
    ["guava", "Guava", "#9ccc4a", "#e2f8a8", "#5a8a1e", "guava"],
    ["durian", "Durian", "#a8b838", "#e6f08e", "#5e6a14", "durian"],
    ["rambutan", "Rambutan", "#e0283a", "#ff8f8f", "#8a0a18", "rambutan"],
    ["jackfruit", "Jackfruit", "#a3b53a", "#e2ee96", "#56661a", "jackfruit"],
    ["kiwano", "Horned melon", "#ff9a1a", "#ffd47e", "#c25a00", "kiwano"],
    ["redcurrant", "Redcurrants", "#e0122e", "#ff7c8c", "#7a0012", "currant"],
    ["custard", "Custard apple", "#8ccf4a", "#dcf6a6", "#3e7a1a", "custard"],
    ["pomelo", "Pomelo", "#d6e668", "#f8fcc8", "#8aa21c", "citrus"]
  ];
  const FRUITS = F.map(f => ({ k: f[0], n: f[1], c: f[2], l: f[3], d: f[4], t: f[5] }));
  const BY = Object.fromEntries(FRUITS.map(f => [f.k, f]));
  let uid = 0;
  const leaf = (x, y, r = 0, s = 1, col = "#3aa335") =>
    `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 C6 -10 20 -12 26 -6 C20 2 8 4 0 0Z" fill="${col}"/><path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M2 -1 L22 -6" stroke="#22781f" stroke-width="1" fill="none"/>`;
  const stem = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + 3} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="#6b4423" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  const shine = (cx, cy, rx = 8, ry = 5, r = -30) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})" fill="#fff" opacity=".55"/>`;

  function body(f, g) {
    const G = `url(#${g})`;
    switch (f.t) {
      case "apple": return `<path d="M50 30 C35 18 12 26 14 52 C16 78 34 94 50 88 C66 94 84 78 86 52 C88 26 65 18 50 30Z" fill="${G}"/>${stem(50, 32, 54, 14)}${leaf(54, 20, -20, 1)}${shine(32, 42)}`;
      case "pear": return `<path d="M50 20 C42 20 40 32 40 40 C40 48 22 56 22 72 C22 88 36 95 50 95 C64 95 78 88 78 72 C78 56 60 48 60 40 C60 32 58 20 50 20Z" fill="${G}"/>${stem(50, 22, 52, 8)}${leaf(52, 14, -30, .8)}${shine(36, 66, 6, 9, 20)}${f.k === "quince" ? `<circle cx="60" cy="80" r="2" fill="${f.d}" opacity=".4"/><circle cx="40" cy="74" r="1.6" fill="${f.d}" opacity=".4"/>` : ""}`;
      case "citrus": {
        let dots = ""; for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 10 + (i * 7) % 24; dots += `<circle cx="${50 + Math.cos(a) * r}" cy="${56 + Math.sin(a) * r}" r="1.1" fill="${f.d}" opacity=".35"/>`; }
        const R = f.k === "grapefruit" || f.k === "pomelo" ? 40 : f.k === "clem" ? 33 : 37;
        return `<circle cx="50" cy="56" r="${R}" fill="${G}"/>${dots}<circle cx="50" cy="${56 - R + 3}" r="2.5" fill="#6b8a1e"/>${leaf(51, 56 - R + 2, -25, f.k === "clem" ? 1 : .8)}${shine(36, 42, 9, 6)}`;
      }
      case "lemon": return `<path d="M10 56 C10 52 14 50 18 48 C24 32 38 24 50 24 C62 24 76 32 82 48 C86 50 90 52 90 56 C90 60 86 62 82 64 C76 80 62 88 50 88 C38 88 24 80 18 64 C14 62 10 60 10 56Z" fill="${G}"/>${leaf(52, 26, -40, .8)}${shine(36, 42, 10, 5, -20)}`;
      case "kumquat": return `<ellipse cx="50" cy="58" rx="26" ry="34" fill="${G}"/>${leaf(50, 26, -30, .9)}${leaf(50, 26, 200, .8)}${shine(40, 44, 5, 8, 10)}`;
      case "banana": return `<path d="M18 30 C14 60 34 88 66 88 C80 88 90 82 92 76 C80 80 64 78 52 68 C38 56 30 40 30 24 C26 22 20 24 18 30Z" fill="${G}"/><path d="M30 24 L28 14 L34 14 L34 24Z" fill="#6b4423"/><path d="M92 76 l4 2 -2 4 -5 -3Z" fill="#4a3018"/><path d="M26 40 C30 62 46 78 70 84" stroke="${f.d}" stroke-width="1.5" fill="none" opacity=".5"/>`;
      case "cherry": return `<path d="M36 64 C40 40 48 24 56 12 M64 60 C62 40 60 26 56 12" stroke="#4e7a1e" stroke-width="3" fill="none" stroke-linecap="round"/>${leaf(56, 13, -10, 1)}<circle cx="34" cy="72" r="18" fill="${G}"/><circle cx="66" cy="68" r="18" fill="${G}"/>${shine(27, 65, 5, 3)}${shine(59, 61, 5, 3)}`;
      case "peach": return `<circle cx="50" cy="56" r="37" fill="${G}"/><path d="M50 22 C38 40 40 70 50 92" stroke="${f.d}" stroke-width="2.5" fill="none" opacity=".45"/>${stem(50, 22, 52, 12)}${leaf(52, 16, -30, 1)}${shine(34, 44, 8, 6)}`;
      case "plum": return `<ellipse cx="50" cy="56" rx="34" ry="38" fill="${G}"/><path d="M50 20 C42 40 44 72 50 92" stroke="${f.d}" stroke-width="2" fill="none" opacity=".5"/>${stem(50, 20, 50, 10)}${shine(36, 42, 7, 10, 10)}`;
      case "strawberry": {
        let s = ""; for (let y = 38; y < 84; y += 9) for (let x = 26 + ((y / 9) % 2) * 5; x < 76; x += 10) { const w = 30 - Math.abs(50 - x) * .9 - (y - 38) * .3; if (w > 6) s += `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2.3" fill="#ffe680"/>`; }
        return `<path d="M50 94 C28 82 12 58 16 40 C20 26 38 26 50 30 C62 26 80 26 84 40 C88 58 72 82 50 94Z" fill="${G}"/>${s}<path d="M50 34 L36 22 L46 28 L42 14 L50 26 L58 14 L54 28 L64 22Z M30 30 L50 34 L70 30 L56 36 L44 36Z" fill="#2f9e3a"/>${shine(30, 46, 5, 8, 20)}`;
      }
      case "drupe": {
        let s = ""; const rows = [[50, 30, 2], [50, 40, 4], [50, 50, 5], [50, 60, 5], [50, 70, 4], [50, 80, 3], [50, 89, 2]];
        rows.forEach(([cx, y, n]) => { for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 11; s += `<circle cx="${x}" cy="${y}" r="7" fill="${G}"/><circle cx="${x - 2}" cy="${y - 2.5}" r="1.8" fill="#fff" opacity=".5"/>`; } });
        return s + (f.k === "raspberry" ? `<path d="M50 26 L38 16 L46 20 L50 10 L54 20 L62 16Z" fill="#3a9a3a"/>` : `<path d="M50 24 L50 10" stroke="#4e7a1e" stroke-width="3"/>${leaf(50, 14, -20, .8)}`);
      }
      case "blueberry": {
        const b = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/><path d="M${x - 4} ${y - r + 5} l4 -3 l4 3 l-2 3 h-4z" fill="${f.d}"/>${shine(x - r / 2.5, y - r / 3, r / 5, r / 8)}`;
        return b(34, 66, 20) + b(66, 64, 20) + b(50, 38, 19);
      }
      case "smallberry": {
        const b = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/>${f.k === "gooseberry" ? `<path d="M${x} ${y - r} C${x - 8} ${y} ${x - 8} ${y} ${x} ${y + r} M${x} ${y - r} C${x + 8} ${y} ${x + 8} ${y} ${x} ${y + r}" stroke="${f.d}" stroke-width="1" fill="none" opacity=".5"/>` : ""}${shine(x - r / 2.5, y - r / 3, r / 4, r / 7)}`;
        return b(32, 64, 19) + b(68, 62, 19) + b(50, 36, 18) + leaf(50, 18, -20, .9);
      }
      case "grapes": {
        let s = stem(50, 20, 52, 6) + leaf(52, 10, -20, 1.1); const rows = [4, 3, 3, 2, 1];
        rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const x = 50 + (i - (n - 1) / 2) * 17, y = 30 + r * 15; s += `<circle cx="${x}" cy="${y}" r="10" fill="${G}"/>${shine(x - 3, y - 3, 3, 2)}`; } });
        return s;
      }
      case "pineapple": {
        let h = ""; for (let i = -3; i <= 3; i++) h += `<path d="M${50 + i * 10 - 20} 36 L${50 + i * 10 + 20} 96" stroke="${f.d}" stroke-width="1.5" opacity=".6"/><path d="M${50 + i * 10 + 20} 36 L${50 + i * 10 - 20} 96" stroke="${f.d}" stroke-width="1.5" opacity=".6"/>`;
        return `<defs><clipPath id="${g}c"><ellipse cx="50" cy="66" rx="26" ry="30"/></clipPath></defs><path d="M50 40 L34 6 L46 30 L50 2 L54 30 L66 6Z M50 40 L24 16 L44 34Z M50 40 L76 16 L56 34Z" fill="#2f9e3a"/><ellipse cx="50" cy="66" rx="26" ry="30" fill="${G}"/><g clip-path="url(#${g}c)">${h}</g>`;
      }
      case "mango": return `<path d="M30 30 C50 10 88 26 86 56 C84 84 54 96 34 84 C14 72 14 44 30 30Z" fill="${G}"/>${stem(34, 30, 30, 18)}${leaf(31, 22, 190, 1)}${shine(60, 40, 8, 5, 30)}`;
      case "coconut": return `<circle cx="50" cy="56" r="38" fill="${G}"/><circle cx="50" cy="56" r="28" fill="#fbf6ea"/><circle cx="50" cy="56" r="22" fill="#fffdf6"/>${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${50 + Math.cos(a) * 33} ${56 + Math.sin(a) * 33} l${Math.cos(a + .6) * 5} ${Math.sin(a + .6) * 5}" stroke="#3e220c" stroke-width="1.5"/>`; }).join("")}`;
      case "kiwi": {
        let seeds = ""; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; seeds += `<ellipse cx="${58 + Math.cos(a) * 15}" cy="${58 + Math.sin(a) * 15}" rx="1.4" ry="2.6" transform="rotate(${i * 180 / 7 + 90} ${58 + Math.cos(a) * 15} ${58 + Math.sin(a) * 15})" fill="#1a1a10"/>`; }
        return `<ellipse cx="40" cy="50" rx="32" ry="30" fill="#8a6a3a"/><ellipse cx="40" cy="50" rx="32" ry="30" fill="none" stroke="#5a4020" stroke-dasharray="2 3"/><circle cx="58" cy="58" r="32" fill="#8a6a3a"/><circle cx="58" cy="58" r="28" fill="${G}"/><circle cx="58" cy="58" r="9" fill="#f6ffd0"/>${seeds}`;
      }
      case "watermelon": {
        let s = ""; for (let i = 0; i < 9; i++) { const a = Math.PI * (.12 + i * .095), r = 20 + (i % 2) * 9; s += `<ellipse cx="${50 + Math.cos(a) * r}" cy="${34 + Math.sin(a) * r}" rx="1.8" ry="3" fill="#1a1a1a" transform="rotate(${a * 57} ${50 + Math.cos(a) * r} ${34 + Math.sin(a) * r})"/>`; }
        return `<path d="M6 34 A44 44 0 0 0 94 34Z" fill="#2e8b2e"/><path d="M11 34 A39 39 0 0 0 89 34Z" fill="#cff0a0"/><path d="M15 34 A35 35 0 0 0 85 34Z" fill="${G}"/>${s}`;
      }
      case "melon": {
        let n = ""; if (f.k === "cantaloupe") for (let i = 0; i < 8; i++) n += `<path d="M${18 + i * 9} 30 Q${30 + i * 6} 56 ${16 + i * 10} 86" stroke="#f4e2c0" stroke-width="1.2" fill="none" opacity=".8"/>`;
        return `<ellipse cx="50" cy="58" rx="40" ry="34" fill="${G}"/>${n}${stem(50, 25, 52, 16)}${shine(32, 44, 9, 6)}`;
      }
      case "pomegranate": return `<path d="M42 22 L40 12 L46 18 L50 8 L54 18 L60 12 L58 22Z" fill="${f.d}"/><circle cx="50" cy="58" r="36" fill="${G}"/>${shine(34, 46, 8, 6)}`;
      case "fig": return `<path d="M50 14 C56 14 56 26 60 32 C80 44 86 62 80 76 C74 92 26 92 20 76 C14 62 20 44 40 32 C44 26 44 14 50 14Z" fill="${G}"/>${stem(50, 16, 50, 6)}${shine(36, 56, 5, 9, 15)}`;
      case "papaya": return `<ellipse cx="50" cy="56" rx="26" ry="40" transform="rotate(20 50 56)" fill="${G}"/><path d="M60 18 l4 -8" stroke="#6b4423" stroke-width="4"/>${shine(42, 40, 5, 10, 20)}`;
      case "passion": {
        let s = ""; for (let i = 0; i < 14; i++) s += `<circle cx="${30 + (i * 37) % 42}" cy="${32 + (i * 23) % 46}" r="1.3" fill="#fff" opacity=".4"/>`;
        return `<circle cx="50" cy="56" r="36" fill="${G}"/>${s}${stem(50, 21, 54, 10)}${shine(36, 44, 8, 5)}`;
      }
      case "dragon": {
        let sc = ""; [[28, 50, -40], [72, 46, 40], [36, 78, -60], [66, 80, 60], [50, 30, 0], [24, 70, -80], [78, 66, 80]].forEach(([x, y, r]) => sc += `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 C-4 -6 -2 -14 0 -18 C2 -14 4 -6 0 0Z" fill="#7ad04a"/>`);
        return `<ellipse cx="50" cy="58" rx="32" ry="38" fill="${G}"/>${sc}${shine(38, 44, 6, 9, 10)}`;
      }
      case "lychee": {
        let b = ""; for (let i = 0; i < 30; i++) { const a = i * 2.39996, r = 4 + Math.sqrt(i) * 5.8; b += `<circle cx="${50 + Math.cos(a) * r}" cy="${58 + Math.sin(a) * r}" r="2.4" fill="${f.d}" opacity=".35"/>`; }
        return `<circle cx="50" cy="58" r="35" fill="${G}"/>${b}${stem(50, 24, 50, 12)}${shine(36, 46, 6, 4)}`;
      }
      case "star": {
        let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 42; p += `${i ? "L" : "M"}${50 + Math.cos(a) * r} ${56 + Math.sin(a) * r}`; }
        let l = ""; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; l += `<path d="M50 56 L${50 + Math.cos(a) * 36} ${56 + Math.sin(a) * 36}" stroke="${f.d}" stroke-width="1.5" opacity=".4"/>`; }
        return `<path d="${p}Z" fill="${G}" stroke="${f.d}" stroke-width="1.5" stroke-linejoin="round"/>${l}`;
      }
      case "persimmon": return `<ellipse cx="50" cy="60" rx="38" ry="32" fill="${G}"/><path d="M50 30 L32 24 L42 34 L30 40 L46 38 L50 44 L54 38 L70 40 L58 34 L68 24Z" fill="#4a8a2a"/>${stem(50, 30, 50, 20)}${shine(34, 50, 8, 5)}`;
      case "mangosteen": return `<circle cx="50" cy="60" r="34" fill="${G}"/><path d="M50 30 C40 22 30 26 30 32 C38 34 44 32 50 34 C56 32 62 34 70 32 C70 26 60 22 50 30Z" fill="#5a8a2a"/>${stem(50, 28, 50, 14)}${shine(36, 48, 7, 5)}`;
      case "date": return `<ellipse cx="50" cy="56" rx="22" ry="38" fill="${G}"/><path d="M42 24 C38 44 40 70 46 88" stroke="${f.d}" stroke-width="1.5" fill="none" opacity=".5"/><path d="M50 18 l0 -6" stroke="#c8a060" stroke-width="5"/>${shine(42, 40, 4, 10, 5)}`;
      case "guava": return `<path d="M50 20 C70 20 88 40 86 62 C84 82 66 94 50 94 C34 94 16 82 14 62 C12 40 30 20 50 20Z" fill="${G}"/><circle cx="50" cy="93" r="3" fill="${f.d}"/>${stem(50, 22, 50, 12)}${leaf(50, 16, -30, .9)}${shine(32, 44, 8, 5)}`;
      case "durian": {
        let sp = ""; for (let i = 0; i < 22; i++) { const a = i * Math.PI * 2 / 22, x = 50 + Math.cos(a) * 34, y = 58 + Math.sin(a) * 31, x2 = 50 + Math.cos(a) * 43, y2 = 58 + Math.sin(a) * 39, n = .13; sp += `<path d="M${(50 + Math.cos(a - n) * 33).toFixed(1)} ${(58 + Math.sin(a - n) * 30).toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${(50 + Math.cos(a + n) * 33).toFixed(1)} ${(58 + Math.sin(a + n) * 30).toFixed(1)}Z" fill="#6b5a1a"/>`; }
        let tri = ""; for (let i = 0; i < 16; i++) { const x = 30 + (i * 37) % 42, y = 40 + (i * 23) % 36; tri += `<path d="M${x} ${y} l3 -5 l3 5z" fill="${f.d}" opacity=".55"/>`; }
        return `${sp}<ellipse cx="50" cy="58" rx="35" ry="32" fill="${G}"/>${tri}<path d="M50 27 l0 -10" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>${shine(34, 46, 8, 5)}`;
      }
      case "rambutan": {
        let h = ""; for (let i = 0; i < 40; i++) { const a = i * Math.PI * 2 / 40, x1 = 50 + Math.cos(a) * 31, y1 = 58 + Math.sin(a) * 31, x2 = 50 + Math.cos(a + .18) * 41, y2 = 58 + Math.sin(a + .18) * 41; h += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(50 + Math.cos(a + .05) * 38).toFixed(1)} ${(58 + Math.sin(a + .05) * 38).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${i % 2 ? "#e0283a" : "#c81a2c"}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.5" fill="#7cc63a"/>`; }
        let d = ""; for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 4 + Math.sqrt(i) * 5; d += `<path d="M${(50 + Math.cos(a) * r).toFixed(1)} ${(58 + Math.sin(a) * r).toFixed(1)} l2 -3" stroke="${f.d}" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>`; }
        return `${h}<circle cx="50" cy="58" r="32" fill="${G}"/>${d}${shine(38, 46, 7, 4)}`;
      }
      case "jackfruit": {
        let b = ""; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 3 + Math.sqrt(i) * 5.2, x = 50 + Math.cos(a) * r * 1.15, y = 58 + Math.sin(a) * r * .9; if (Math.abs(x - 50) / 38 + Math.abs(y - 58) / 31 > 1.25) continue; b += `<path d="M${(x - 2.6).toFixed(1)} ${(y + 1.6).toFixed(1)} l2.6 -4.4 l2.6 4.4z" fill="${f.d}" opacity=".8"/>`; }
        return `<ellipse cx="50" cy="58" rx="40" ry="33" fill="${G}"/>${b}<path d="M50 26 l0 -12" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>${shine(32, 44, 9, 5)}`;
      }
      case "kiwano": {
        let sp = ""; for (let i = 0; i < 26; i++) { const a = i * Math.PI * 2 / 26, n = .1; sp += `<path d="M${(50 + Math.cos(a - n) * 33).toFixed(1)} ${(58 + Math.sin(a - n) * 29).toFixed(1)} L${(50 + Math.cos(a) * 43).toFixed(1)} ${(58 + Math.sin(a) * 38).toFixed(1)} L${(50 + Math.cos(a + n) * 33).toFixed(1)} ${(58 + Math.sin(a + n) * 29).toFixed(1)}Z" fill="${f.c}"/>`; }
        let bump = ""; for (let i = 0; i < 18; i++) { const x = 28 + (i * 37) % 44, y = 42 + (i * 23) % 32; bump += `<path d="M${x} ${y} l3 -6 l3 6z" fill="#6aa82a" opacity=".85"/>`; }
        return `${sp}<ellipse cx="50" cy="58" rx="36" ry="31" fill="${G}"/>${bump}${shine(34, 46, 8, 5)}`;
      }
      case "currant": {
        let s = `<path d="M50 10 C46 24 40 34 32 44 M50 10 C52 26 58 36 68 46 M50 22 C50 36 50 46 50 56" stroke="#5a7a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/>` + leaf(50, 12, -20, 1);
        [[30, 52], [44, 50], [62, 52], [74, 60], [24, 66], [38, 66], [54, 66], [68, 74], [32, 80], [48, 82], [62, 88], [40, 94]].forEach(([x, y]) => s += `<circle cx="${x}" cy="${y - 4}" r="9.5" fill="${G}"/>${shine(x - 3, y - 7, 3, 2)}`);
        return s;
      }
      case "custard": {
        let sc = ""; for (let r = 0; r < 6; r++) { const n = [4, 6, 7, 7, 6, 4][r], w = 11; for (let i = 0; i < n; i++) { const x = 50 + (i - (n - 1) / 2) * w, y = 34 + r * 10.5; sc += `<path d="M${x - 5.5} ${y + 5} Q${x - 5.5} ${y - 5} ${x} ${y - 6} Q${x + 5.5} ${y - 5} ${x + 5.5} ${y + 5}" stroke="${f.d}" stroke-width="1.6" fill="none" opacity=".75"/>`; } }
        return `<path d="M50 26 C68 24 86 38 86 58 C86 80 66 94 50 94 C34 94 14 80 14 58 C14 38 32 24 50 26Z" fill="${G}"/>${sc}<path d="M50 28 l0 -12" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>${shine(32, 46, 7, 5)}`;
      }
      default: return `<circle cx="50" cy="56" r="36" fill="${G}"/>`;
    }
  }

  const glove = (x, y) => `<g class="glove"><circle cx="${x}" cy="${y}" r="6.5" fill="#fff" stroke="#3a2a4a" stroke-width="1.6"/><ellipse cx="${x - 5}" cy="${y - 3}" rx="2.6" ry="3.4" fill="#fff" stroke="#3a2a4a" stroke-width="1.4"/><path d="M${x - 2} ${y + 2} h4 M${x - 2} ${y - 1} h4" stroke="#bbb" stroke-width="1"/></g>`;
  const shoe = (x, y, flip) => `<path d="M${x - (flip ? 9 : 3)} ${y} q0 -6 7 -6 h${flip ? -1 : 1} q7 0 8 6 z" transform="${flip ? `translate(${2 * x} 0) scale(-1 1)` : ""}" fill="#fff" stroke="#3a2a4a" stroke-width="1.6"/><rect x="${x - (flip ? 9 : 3)}" y="${y - 1}" width="15" height="2.6" rx="1.2" fill="#e94d8c"/>`;
  const limbs = f => {
    const c = f.d;
    return `<g class="limbs" fill="none" stroke-linecap="round">
      <g class="legL"><path d="M40 88 L37 114" stroke="${c}" stroke-width="5.5"/>${shoe(36, 120, true)}</g>
      <g class="legR"><path d="M60 88 L63 114" stroke="${c}" stroke-width="5.5"/>${shoe(64, 120, false)}</g>
      <g class="armL"><path d="M22 58 Q8 64 6 78" stroke="${c}" stroke-width="5.5"/>${glove(6, 82)}</g>
      <g class="armR"><path d="M78 58 Q92 64 94 78" stroke="${c}" stroke-width="5.5"/>${glove(94, 82)}</g></g>`;
  };

  function fruit(key, opts = {}) {
    const f = BY[key] || FRUITS[0]; const g = "fg" + (++uid);
    const vb = opts.limbs ? "-10 -6 120 134" : "0 0 100 100";
    const grad = f.t === "mango"
      ? `<linearGradient id="${g}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#e0442a"/><stop offset=".45" stop-color="#ffb31a"/><stop offset="1" stop-color="#8ccf3a"/></linearGradient>`
      : `<radialGradient id="${g}" cx=".36" cy=".32" r=".78"><stop offset="0" stop-color="${f.l}"/><stop offset=".55" stop-color="${f.c}"/><stop offset="1" stop-color="${f.d}"/></radialGradient>`;
    // realistic lighting: rounded form shading, a glossy highlight from the top left, fine skin texture and a soft rim light
    const rough = { durian: 1.2, jackfruit: 1.2, kiwano: 1.1, citrus: 1.9, lemon: 1.9, kumquat: 1.9, lychee: 1.2, passion: 1.4, melon: 1.1, coconut: 1.1, kiwi: 1.3, date: 1.3, pineapple: 1 }[f.t] || .9;
    const tex = { citrus: .32, lemon: .32, kumquat: .3, lychee: .32, passion: .28, melon: .26, coconut: .3, kiwi: .3, peach: .2, date: .2, papaya: .14, guava: .18, persimmon: .12, pear: .16 }[f.t] ?? .06;
    const gloss = { currant: 34, rambutan: 22, apple: 26, cherry: 34, plum: 28, grapes: 30, blueberry: 24, smallberry: 30, drupe: 26, strawberry: 24, pepper: 30, mangosteen: 22, pomegranate: 24 }[f.t] || 16;
    const shade = `<filter id="${g}r" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/>
      <feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#ffffff" result="d"><feDistantLight azimuth="235" elevation="38"/></feDiffuseLighting>
      <feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/>
      <feComposite in="SourceGraphic" in2="d2" operator="arithmetic" k1=".5" k2=".58" k3="0" k4="0" result="lit"/>
      <feSpecularLighting in="b" surfaceScale="6" specularConstant="1.1" specularExponent="${gloss}" lighting-color="#fffaf0" result="s"><fePointLight x="28" y="8" z="70"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feTurbulence type="fractalNoise" baseFrequency="${rough}" numOctaves="2" seed="${uid % 9}" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${tex} -${(tex * .42).toFixed(2)}" result="n2"/>
      <feComposite in="n2" in2="SourceAlpha" operator="in" result="n3"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="1.6" result="e"/>
      <feComposite in="SourceAlpha" in2="e" operator="out" result="rim0"/>
      <feGaussianBlur in="rim0" stdDeviation="1.4" result="rim1"/>
      <feFlood flood-color="#ffe9f6" flood-opacity=".5"/><feComposite in2="rim1" operator="in" result="rim"/>
      <feMerge><feMergeNode in="lit"/><feMergeNode in="n3"/><feMergeNode in="rim"/><feMergeNode in="s2"/></feMerge></filter>`;
    return `<svg class="fruit" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${f.n}"><defs>${grad}${shade}</defs>${opts.limbs ? limbs(f) : ""}<g class="fbody" filter="url(#${g}r)">${body(f, g)}</g></svg>`;
  }

  // ---- The pupils' characters: their fruit alive, with a kufi (the same ones as in the reward games) ----
  // The fruit is a ready-made picture (../flight/fruit/), so a whole class can move at once without slowing the computer down.
  // POS: the middle of each fruit and how big it is, as parts of its picture. mood: "happy" (has read), "" , "sad" (minus points), "sleep" (absent)
  const POS = {"apple":[0.505,0.523,0.315],"gapple":[0.505,0.523,0.315],"yapple":[0.505,0.523,0.315],"pear":[0.502,0.592,0.261],"quince":[0.502,0.592,0.261],"orange":[0.5,0.54,0.325],"clem":[0.503,0.531,0.294],"blood":[0.5,0.54,0.325],"grapefruit":[0.5,0.54,0.351],"lemon":[0.5,0.537,0.291],"lime":[0.5,0.537,0.291],"kumquat":[0.499,0.54,0.27],"banana":[0.439,0.599,0.194],"cherry":[0.513,0.588,0.245],"peach":[0.503,0.529,0.329],"apricot":[0.503,0.529,0.329],"nectarine":[0.503,0.529,0.329],"plum":[0.498,0.546,0.313],"strawberry":[0.498,0.536,0.289],"raspberry":[0.498,0.56,0.272],"blackberry":[0.501,0.548,0.275],"mulberry":[0.501,0.548,0.275],"blueberry":[0.497,0.556,0.281],"cranberry":[0.502,0.521,0.283],"gooseberry":[0.502,0.521,0.283],"grape":[0.506,0.482,0.305],"ggrape":[0.506,0.482,0.305],"pineapple":[0.498,0.608,0.253],"mango":[0.498,0.523,0.303],"coconut":[0.498,0.55,0.329],"kiwi":[0.493,0.536,0.323],"watermelon":[0.498,0.52,0.271],"cantaloupe":[0.498,0.564,0.323],"honeydew":[0.498,0.564,0.321],"pomegranate":[0.498,0.555,0.318],"fig":[0.498,0.566,0.276],"papaya":[0.499,0.546,0.282],"passion":[0.498,0.546,0.314],"dragon":[0.499,0.565,0.31],"lychee":[0.498,0.562,0.306],"starfruit":[0.498,0.55,0.244],"persimmon":[0.498,0.577,0.306],"mangosteen":[0.498,0.574,0.3],"date":[0.498,0.546,0.253],"guava":[0.501,0.543,0.324],"durian":[0.498,0.563,0.315],"rambutan":[0.498,0.567,0.335],"jackfruit":[0.498,0.562,0.318],"kiwano":[0.498,0.567,0.308],"redcurrant":[0.49,0.575,0.285],"custard":[0.498,0.572,0.312],"pomelo":[0.5,0.54,0.351]};
  function avatar(key, mood = "", seed = 0) {
    const f = BY[key] || FRUITS[0], P = POS[f.k] || [.5, .54, .3], k = .3 / P[2], id = "av" + (++uid), sz = 100 * k, X = 50, Y = 58, u = 30, c = f.d, ink = "#2b1a3a";
    const eye = (x, z) => `<g class="ey" style="transform-origin:${X + x * u}px ${Y - 3}px"><ellipse cx="${X + x * u}" cy="${Y - 3}" rx="${6 * z}" ry="${7.6 * z}" fill="#fff" stroke="${ink}" stroke-width="1.3"/><g class="pu"><ellipse cx="${X + x * u}" cy="${Y - 2.4}" rx="${3.5 * z}" ry="${4.4 * z}" fill="${ink}"/><circle cx="${X + x * u + 1.3}" cy="${Y - 4.4}" r="1.5" fill="#fff"/></g></g>`;
    const shut = x => `<path d="M${X + x * u - 5} ${Y - 3} q5 4.5 10 0" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`;
    const face = (mood === "sleep" ? shut(-.29) + shut(.29) : eye(-.29, 1) + eye(.29, 1)) + (mood === "sad" ? `<path d="M${X - 5.5} ${Y + 13} q5.500 -6 11 0" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>` : mood === "sleep" ? `<ellipse cx="${X}" cy="${Y + 10}" rx="2.4" ry="2" fill="#8c1734"/>` : `<path d="M${X - 7.5} ${Y + 7} Q${X} ${Y + (mood === "happy" ? 19 : 15)} ${X + 7.5} ${Y + 7} Z" fill="#8c1734" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="${X}" cy="${Y + 10.6}" rx="3" ry="1.5" fill="#ff7d90"/>`)
      + `<g fill="#ff6987" opacity=".5"><ellipse cx="${X - 17}" cy="${Y + 5}" rx="3.6" ry="2.4"/><ellipse cx="${X + 17}" cy="${Y + 5}" rx="3.6" ry="2.4"/></g>`;
    const kufi = `<g transform="translate(${X} ${Y - .56 * u}) scale(22.2)" stroke-linejoin="round"><clipPath id="${id}k"><path d="M-1 0Q0 .4 1 0L.95-.478C.86-.994-.86-.994-.95-.478Z"/></clipPath><path d="M-1 0Q0 .4 1 0L.95-.478C.86-.994-.86-.994-.95-.478Z" fill="#fff"/><g clip-path="url(#${id}k)"><path d="M-.56-.386Q-.52-.736 0-.938M0-.386V-.938M.56-.386Q.52-.736 0-.938" fill="none" stroke="#c3cee0" stroke-width=".035"/><path d="M-1.02-.092Q0 .308 1.02-.092L1.02-.368Q0 .032-1.02-.368Z" fill="#ffc93a" stroke="#d99a16" stroke-width=".045"/><path d="${[-3, -2, -1, 0, 1, 2, 3].map(i => { const v = i / 3.5, z = .1 * (1 - Math.abs(v) * .25), y = -.23 + .2 * (1 - v * v); return `M${v.toFixed(3)} ${(y - z).toFixed(3)}l${(z * .8).toFixed(3)} ${z.toFixed(3)}l${(-z * .8).toFixed(3)} ${z.toFixed(3)}l${(-z * .8).toFixed(3)} ${(-z).toFixed(3)}z`; }).join("")}" fill="#0f8a5c"/></g><path d="M-1 0Q0 .4 1 0L.95-.478C.86-.994-.86-.994-.95-.478Z" fill="none" stroke="${ink}" stroke-width=".065"/></g>`;
    const limb = (d, cls) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity=".35"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#fff" stroke="${ink}" stroke-width="1.4"/>`;
    const foot = (x, d) => `<path d="M${x - 6 * d} 119 q0 -7 ${6 * d} -7 q${8 * d} 0 ${9 * d} 7z" fill="#19528e" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x - 6 * d} 118.600 h${15 * d}" stroke="#fff" stroke-width="2"/>`;
    return `<svg class="ava ${mood ? "m-" + mood : ""}" viewBox="0 14 100 108" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${f.n}" style="--d:${(-(seed * 37 % 60) / 10).toFixed(1)}s"><defs><clipPath id="${id}"><rect x="-20" y="${Y - .66 * u}" width="140" height="120"/></clipPath></defs>
      <ellipse class="shd" cx="50" cy="119.500" rx="24" ry="2.400" fill="#15243f" opacity=".16"/>
      <g class="lmb lgL">${limb("M41 82 L39 113")}${foot(38, -1)}</g><g class="lmb lgR">${limb("M59 82 L61 113")}${foot(62, 1)}</g>
      <g class="bod"><g class="lmb arL">${limb("M24 60 Q11 64 9 77")}${hand(9, 80)}</g><g class="lmb arR">${limb("M76 60 Q89 64 91 77")}${hand(91, 80)}</g>
      <image href="../flight/fruit/${f.k}.webp" x="${(X - P[0] * sz).toFixed(1)}" y="${(Y - P[1] * sz).toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" clip-path="url(#${id})"/>${face}${kufi}</g></svg>`;
  }

  // ---- Islamic pattern frames (levels at 5, 15, 30, 60, 100, 200) ----
  const star8 = (cx, cy, r, fill, stroke) => {
    let p = ""; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r * .62 : r; p += `${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`; }
    return `<path d="${p}Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
  };
  const tileSvg = (bg, a, b, c, sz, extra = "") => {
    const h = sz / 2;
    const s = `<svg xmlns='http://www.w3.org/2000/svg' width='${sz}' height='${sz}' viewBox='0 0 ${sz} ${sz}'><rect width='${sz}' height='${sz}' fill='${bg}'/>${star8(h, h, h * .8, a, c)}${star8(0, 0, h * .8, b, c)}${star8(sz, 0, h * .8, b, c)}${star8(0, sz, h * .8, b, c)}${star8(sz, sz, h * .8, b, c)}<circle cx='${h}' cy='${h}' r='${h * .22}' fill='${c}'/>${extra}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  };
  const LEVELS = [0, 5, 15, 30, 60, 100, 200];
  const levelOf = p => { let l = 0; LEVELS.forEach((t, i) => { if (p >= t) l = i; }); return p < 5 ? 0 : l; };
  const FRAMES = [
    null,
    tileSvg("#d8f3ff", "#7ccbf0", "#b8e6fb", "#3b9fd1", 18),
    tileSvg("#e6fff0", "#3ec47a", "#9be8b8", "#13804a", 18),
    tileSvg("#fff1e0", "#ff9a3c", "#ffd08a", "#c25a00", 18),
    tileSvg("#0f6b6b", "#3fd1c4", "#e94d8c", "#ffd34d", 18),
    tileSvg("#7a1240", "#ffd34d", "#e04a8a", "#fff3c4", 18),
    tileSvg("#5b1fa8", "#ff5fa2", "#22c3c3", "#ffe066", 18)
  ];
  const LEVELN = ["Starter", "Bronze", "Silver", "Gold", "Emerald", "Ruby", "Diamond"];
  function frameCSS() {
    return FRAMES.map((u, i) => u ? `.tile.lv${i}{background-image:${u};background-size:18px;border-color:${["", "#3b9fd1", "#13804a", "#c25a00", "#0f6b6b", "#9c1450", "#6a2bd1"][i]}}` : "").join("\n");
  }

  // ---- Castle with turrets and flags (grows beside top-level tiles) ----
  const castle = (flag = "#e91e63") => `<svg viewBox="0 0 60 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cs" x1="0" x2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#e0a82a"/></linearGradient></defs>
    <path d="M14 18 v-12" stroke="#7a4a10" stroke-width="1.5"/><path d="M14 6 l14 4 l-14 4z" fill="${flag}"/>
    <path d="M44 34 v-12" stroke="#7a4a10" stroke-width="1.5"/><path d="M44 22 l12 3.5 l-12 3.5z" fill="#2196f3"/>
    <path d="M4 18 h20 v-4 h-4 v4 h-4 v-4 h-4 v4 h-4 v-4 h-4z" fill="url(#cs)"/><rect x="4" y="18" width="20" height="82" fill="url(#cs)"/>
    <path d="M6 18 L14 4 L22 18Z" fill="#c2185b"/>
    <rect x="34" y="34" width="20" height="66" fill="url(#cs)"/><path d="M34 34 L44 20 L54 34Z" fill="#1565c0"/>
    <rect x="18" y="56" width="24" height="44" fill="#f2c45a"/><path d="M18 56 h4 v-5 h4 v5 h4 v-5 h4 v5 h4 v-5 h4 v5" fill="#f2c45a"/>
    <path d="M24 100 v-14 a6 6 0 0 1 12 0 v14z" fill="#6a3d10"/>
    <rect x="11" y="30" width="6" height="9" rx="3" fill="#5a2d82"/><rect x="41" y="46" width="6" height="9" rx="3" fill="#5a2d82"/></svg>`;

  // ---- Rosette, bunting and castle row for the tiles ----
  const ROSETTE = (() => { let p = ""; for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8, r = i % 2 ? 13 : 21; p += `${i ? "L" : "M"}${(32 + Math.cos(an) * r).toFixed(1)} ${(32 + Math.sin(an) * r).toFixed(1)}`; }
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='30' fill='#2b1a7a' stroke='#ffd54f' stroke-width='3'/><circle cx='32' cy='32' r='25' fill='none' stroke='#fff' stroke-width='1.5' stroke-dasharray='3 3'/><path d='${p}Z' fill='#ffd54f' stroke='#b8860b'/><circle cx='32' cy='32' r='9' fill='#ff5fa2' stroke='#fff' stroke-width='2'/><circle cx='32' cy='32' r='3.5' fill='#fff'/></svg>`; })();
  const BUNTING = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 20' preserveAspectRatio='none'><path d='M0 2 Q60 9 120 2' stroke='#7a4a10' stroke-width='.8' fill='none'/>${["#ff4d6d", "#ffd54f", "#4fc3f7", "#81c784", "#ba68c8", "#ff8a65"].map((c, i) => { const x = 4 + i * 19.5, y = 2 + 7 * Math.sin(Math.PI * (x + 5) / 120) * .9; return `<path d='M${x} ${y.toFixed(1)} L${x + 11} ${(y + .4).toFixed(1)} L${x + 5.5} ${(y + 12).toFixed(1)}Z' fill='${c}'/>`; }).join("")}</svg>`;
  const mosqueSvg = (c = '#1fa3b5', l = '#7fe3e0', d = '#0b5f7a', g = 0) => {
    // g = how much taller the minarets are (grows every 100 points); the picture extends upwards by g
    // Mosque skyline: big central dome, side domes, minarets with balconies and crescents
    const cres = (x, y, s) => `<circle cx='${x}' cy='${y}' r='${s}' fill='#ffd54f'/><circle cx='${x + s * .45}' cy='${y - s * .2}' r='${s * .82}' fill='#bfe6ff'/>`;
    const finial = (x, y, s) => `<path d='M${x} ${y} v-${s * 2.2}' stroke='#d4a017' stroke-width='${s * .35}'/><circle cx='${x}' cy='${y - s * .9}' r='${s * .45}' fill='#ffd54f'/><path d='M${x - s * .7} ${y - s * 2.6} a${s * .8} ${s * .8} 0 1 0 ${s * 1.4} 0 a${s * .62} ${s * .62} 0 1 1 -${s * 1.4} 0z' fill='#ffd54f'/>`;
    const dome = (cx, base, w, h, g) => `<path d='M${cx - w / 2} ${base} C${cx - w * .68} ${base - h * .45} ${cx - w * .2} ${base - h * .68} ${cx} ${base - h} C${cx + w * .2} ${base - h * .68} ${cx + w * .68} ${base - h * .45} ${cx + w / 2} ${base}Z' fill='url(#${g})' stroke='${d}' stroke-width='.6'/><path d='M${cx - w * .28} ${base - h * .2} C${cx - w * .26} ${base - h * .55} ${cx - w * .1} ${base - h * .75} ${cx - w * .02} ${base - h * .86}' stroke='#fff' stroke-opacity='.55' stroke-width='${w * .05}' fill='none' stroke-linecap='round'/>${finial(cx, base - h, w * .07)}`;
    const arch = (x, y, w, h, c) => `<path d='M${x} ${y + h} v-${h * .6} Q${x} ${y + h * .1} ${x + w / 2} ${y} Q${x + w} ${y + h * .1} ${x + w} ${y + h * .4} v${h * .6}z' fill='${c}'/>`;
    const minaret = (x, w, top) => { const h = 120 - top;
      return `<rect x='${x}' y='${top + 14}' width='${w}' height='${h - 14}' fill='url(#mw)' stroke='#d9cba6' stroke-width='.5'/><rect x='${x - 1.6}' y='${top + 30}' width='${w + 3.2}' height='2.6' rx='1' fill='#e7b93c'/><rect x='${x - 1.2}' y='${top + 32.6}' width='${w + 2.4}' height='1.2' fill='#3aa6a0'/><rect x='${x - 1.6}' y='${top + 58}' width='${w + 3.2}' height='2.4' rx='1' fill='#e7b93c'/>` +
        Array.from({ length: Math.max(0, Math.floor((h - 70) / 28)) }, (_, i) => `<rect x='${x - 1.2}' y='${top + 86 + i * 28}' width='${w + 2.4}' height='2' rx='.8' fill='#e7b93c'/>${arch(x + w / 2 - 1.3, top + 94 + i * 28, 2.6, 5, '#2c6f8f')}`).filter((_, i) => top + 100 + i * 28 < 112).join("") +
        `<rect x='${x + .6}' y='${top + 8}' width='${w - 1.2}' height='7' fill='#fbf6ea' stroke='#d9cba6' stroke-width='.5'/><rect x='${x - 1}' y='${top + 13.5}' width='${w + 2}' height='2' rx='.8' fill='#e7b93c'/>` +
        `<path d='M${x} ${top + 8.5} L${x + w / 2} ${top - 6} L${x + w} ${top + 8.5}Z' fill='url(#md)' stroke='${d}' stroke-width='.5'/>${finial(x + w / 2, top - 6, 1.3)}` +
        `${arch(x + w / 2 - 1.3, top + 40, 2.6, 5, '#2c6f8f')}${arch(x + w / 2 - 1.3, top + 68, 2.6, 5, '#2c6f8f')}`; };
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 ${-g} 200 ${120 + g}' preserveAspectRatio='none'><defs>` +
      `<linearGradient id='md' x1='0' x2='1'><stop offset='0' stop-color='${l}'/><stop offset='.45' stop-color='${c}'/><stop offset='1' stop-color='${d}'/></linearGradient>` +
      `<linearGradient id='mg' x1='0' x2='1'><stop offset='0' stop-color='${l}'/><stop offset='.45' stop-color='${c}'/><stop offset='1' stop-color='${d}'/></linearGradient>` +
      `<linearGradient id='mw' x1='0' x2='1'><stop offset='0' stop-color='#ffffff'/><stop offset='1' stop-color='#eadfc4'/></linearGradient></defs>` +
      minaret(6, 9, 18 - g) + minaret(185, 9, 18 - g) +
      // side wings with small domes
      `<rect x='20' y='84' width='160' height='36' fill='url(#mw)' stroke='#d9cba6' stroke-width='.6'/>` +
      `<path d='M20 84 h160' stroke='#e7b93c' stroke-width='2'/>` +
      [31, 169].map(c => dome(c, 84, 15, 15, 'md')).join("") +
      `<rect x='42' y='70' width='116' height='16' fill='url(#mw)' stroke='#d9cba6' stroke-width='.6'/>` +
      dome(62, 70, 22, 20, 'md') + dome(138, 70, 22, 20, 'md') +
      minaret(46, 7, 34 - g * .7) + minaret(147, 7, 34 - g * .7) +
      // main prayer hall and great dome
      `<rect x='70' y='56' width='60' height='64' fill='url(#mw)' stroke='#d9cba6' stroke-width='.6'/>` +
      `<rect x='76' y='46' width='48' height='11' fill='#fbf6ea' stroke='#d9cba6' stroke-width='.6'/>` +
      [80, 88, 96, 104, 112].map(x => arch(x + 1, 48, 5, 7, '#2c6f8f')).join("") +
      `<path d='M70 57 h60' stroke='#e7b93c' stroke-width='2.2'/>` +
      dome(100, 47, 42, 35, 'mg') +
      // arcade of arched windows and the great door
      [24, 36, 152, 164].map(x => arch(x, 96, 7, 12, '#2c6f8f')).join("") +
      [74, 117].map(x => arch(x, 72, 9, 16, '#2c6f8f')).join("") +
      `<path d='M86 120 v-26 Q86 74 100 68 Q114 74 114 94 v26z' fill='#e7b93c'/>` +
      `<path d='M89 120 v-24 Q89 78 100 72 Q111 78 111 96 v24z' fill='#1d4f6b'/>` +
      `<path d='M100 72 v48' stroke='#e7b93c' stroke-width='.8'/>` +
      `<path d='M20 119 h160' stroke='#c9b88d' stroke-width='2'/></svg>`; };
  const CASTLES = mosqueSvg();
  // Mosque with domes in the pupil's fruit colour (cached as a ready-to-use CSS url)
  const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return "#" + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, "0")).join(""); };
  const MQ = {};
  const mosqueUrl = (key, g = 0) => { const f = BY[key] || FRUITS[0], id = f.k + ":" + g; if (!MQ[id]) MQ[id] = `url('data:image/svg+xml,${encodeURIComponent(mosqueSvg(f.c, f.l, shade(f.c, .55), g)).replace(/'/g, "%27")}')`; return MQ[id]; };
  const TOOL = {
    people: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M2 19c0-3.6 2.7-6 6-6s6 2.4 6 6z"/><path d="M13.5 19c0-2.4-.8-4.2-2-5.3.9-.5 2-.8 3-.8 3 0 5.5 2.2 5.5 6.1z"/></svg>`,
    tick: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 12.5l3 3 6-7"/></svg>`,
    ticks: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13l4 4 8-10"/><path d="M11 15.5l1.5 1.5 9-10.5"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>`,
    shuffle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3.3-1.5 4.5-3.5M13.5 10.5C14.7 8.5 16 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>`,
    flag: `<svg viewBox="0 0 24 24"><path d="M5 22V3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 4h13l-3 4.5 3 4.5H6z" fill="#e94d8c"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="9.5" y="3" width="5" height="5" rx="1"/><rect x="16" y="3" width="5" height="5" rx="1"/><rect x="3" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><rect x="16" y="9.5" width="5" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/><rect x="9.5" y="16" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/></svg>`,
    sound: `<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`,
    mute: `<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="#e53935" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
    away: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#e53935" stroke-width="2.4"/><path d="M6 6l12 12" stroke="#e53935" stroke-width="2.4"/></svg>`,
    bubble: `<svg viewBox="0 0 24 20"><path d="M3 2h18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#efe6fb" stroke="#9c7ad6" stroke-width="1.5"/></svg>`
  };

  // ---- Icons drawn here so every computer shows them ----
  const ICON = {
    apple: `<svg viewBox="0 0 24 24"><path d="M12 7c-3-2.5-8-1.5-8 4.5 0 5 3 9.5 5.5 9.5 1.2 0 1.6-.6 2.5-.6s1.3.6 2.5.6c2.5 0 5.5-4.5 5.5-9.5 0-6-5-7-8-4.5z" fill="#ff4d5e"/><path d="M12 7c0-2 .5-3.5 2-4.5" stroke="#6b4423" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M13 5c1.5-2 4-2.5 5.5-1.5-1 1.8-3.5 2.5-5.5 1.5z" fill="#4caf50"/></svg>`,
    book: `<svg viewBox="0 0 24 24"><path d="M2 5c3-1.5 7-1.5 10 1v14c-3-2.5-7-2.5-10-1z" fill="#ffd54f"/><path d="M22 5c-3-1.5-7-1.5-10 1v14c3-2.5 7-2.5 10-1z" fill="#4fc3f7"/><path d="M12 6v14" stroke="#fff" stroke-width="1"/></svg>`,
    chart: `<svg viewBox="0 0 24 24"><rect x="3" y="12" width="4" height="9" rx="1" fill="#ff8a65"/><rect x="10" y="7" width="4" height="14" rx="1" fill="#ffd54f"/><rect x="17" y="3" width="4" height="18" rx="1" fill="#81c784"/></svg>`,
    gear: `<svg viewBox="0 0 24 24"><path d="M10 2h4l.6 2.6 2.3 1 2.3-1.4 2.8 2.8-1.4 2.3 1 2.3L24 12v.1l-2.6.6-1 2.3 1.4 2.3-2.8 2.8-2.3-1.4-2.3 1L14 22h-4l-.6-2.6-2.3-1-2.3 1.4L2 17l1.4-2.3-1-2.3L0 12v-.1l2.6-.6 1-2.3L2.2 6.7 5 3.9l2.3 1.4 2.3-1z" fill="#b0bec5" transform="scale(.92) translate(1 1)"/><circle cx="12" cy="12" r="3.6" fill="#546e7a"/></svg>`,
    crown: `<svg viewBox="0 0 24 24"><path d="M2 8l5 4 5-7 5 7 5-4-2 11H4z" fill="#ffd700" stroke="#b8860b" stroke-width="1"/><circle cx="12" cy="14" r="1.6" fill="#e91e63"/><circle cx="7" cy="15" r="1.2" fill="#2196f3"/><circle cx="17" cy="15" r="1.2" fill="#4caf50"/></svg>`
  };
  let cuid = 0;
  const crownSvg = col => {
    const id = "cr" + (++cuid), c = String(col).toLowerCase();
    const M = c === "#cd7f32" ? ["#4a2408", "#ffd9b3", "#b86a2c", "#ffe8cf", "#7a3e10", "#e8a467", "#5a2d0b"]
      : (c === "#d7dde3" || c === "#e3e8ee" || c === "#c0c0c0") ? ["#4a525c", "#ffffff", "#a9b4bf", "#f7fafc", "#6f7a87", "#dbe3ea", "#3a414a"]
      : ["#6b4200", "#fff4c2", "#d9a514", "#fffbe0", "#9a6a00", "#f6cf55", "#4d2f00"];
    const metal = (gid, x1, y1, x2, y2) => `<linearGradient id="${gid}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${M[0]}"/><stop offset=".18" stop-color="${M[1]}"/><stop offset=".34" stop-color="${M[2]}"/><stop offset=".5" stop-color="${M[3]}"/><stop offset=".66" stop-color="${M[4]}"/><stop offset=".82" stop-color="${M[5]}"/><stop offset="1" stop-color="${M[6]}"/></linearGradient>`;
    const gem = (cx, cy, rx, ry, c1, c2, k) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 1.3}" ry="${ry + 1.3}" fill="url(#${id}b)" stroke="${M[6]}" stroke-width=".5"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}g${k})"/>
      <path d="M${cx - rx * .55} ${cy} L${cx} ${cy - ry * .6} L${cx + rx * .55} ${cy} L${cx} ${cy + ry * .6}Z" fill="rgba(255,255,255,.18)"/>
      <ellipse cx="${cx - rx * .35}" cy="${cy - ry * .4}" rx="${rx * .32}" ry="${ry * .22}" fill="#fff" opacity=".85" transform="rotate(-30 ${cx - rx * .35} ${cy - ry * .4})"/>
      <defs><radialGradient id="${id}g${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>`;
    const pearl = (cx, cy, r) => `<circle cx="${cx}" cy="${cy + .8}" r="${r}" fill="rgba(0,0,0,.25)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}p)"/><circle cx="${cx - r * .35}" cy="${cy - r * .35}" r="${r * .3}" fill="#fff"/>`;
    const tips = [[13, 22], [30, 13], [50, 6], [70, 13], [87, 22]];
    return `<svg viewBox="0 0 100 84" xmlns="http://www.w3.org/2000/svg" class="crown3d"><defs>
      ${metal(id + "m", "0", "0", "1", ".25")}${metal(id + "b", "0", "0", "0", "1")}${metal(id + "v", "0", "0", "1", "0")}
      <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
      <radialGradient id="${id}r" cx=".45" cy=".3" r=".75"><stop offset="0" stop-color="#ff5a6e"/><stop offset=".5" stop-color="#b3001e"/><stop offset="1" stop-color="#4a000c"/></radialGradient>
      <radialGradient id="${id}p" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1ece4"/><stop offset="1" stop-color="#b9b0a4"/></radialGradient>
      <radialGradient id="${id}sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="50" cy="76" rx="44" ry="7" fill="url(#${id}sh)"/>
      <ellipse cx="50" cy="58" rx="40" ry="9" fill="${M[6]}"/>
      <path d="M16 56 C18 30 34 18 50 18 C66 18 82 30 84 56 Z" fill="url(#${id}r)"/>
      <path d="M22 50 C26 34 38 26 50 26" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none"/>
      <path d="M8 60 L13 22 L24 44 L30 13 L41 40 L50 6 L59 40 L70 13 L76 44 L87 22 L92 60 Z" fill="url(#${id}m)" stroke="${M[6]}" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M8 60 L13 22 L24 44 L30 13 L41 40 L50 6 L59 40 L70 13 L76 44 L87 22 L92 60 Z" fill="url(#${id}s)"/>
      <path d="M13 24 L16 50 M30 15 L33 46 M50 9 L50 44 M70 15 L67 46 M87 24 L84 50" stroke="rgba(255,255,255,.55)" stroke-width="1.1" fill="none"/>
      ${tips.map(([x, y]) => pearl(x, y, 4.6)).join("")}
      <path d="M7 58 C24 68 76 68 93 58 L93 70 C76 80 24 80 7 70 Z" fill="url(#${id}b)" stroke="${M[6]}" stroke-width=".8"/>
      <path d="M7 58 C24 68 76 68 93 58 L93 70 C76 80 24 80 7 70 Z" fill="url(#${id}s)"/>
      <path d="M8 59 C25 69 75 69 92 59" stroke="rgba(255,255,255,.85)" stroke-width="1" fill="none"/>
      <path d="M8 71 C25 81 75 81 92 71" stroke="${M[6]}" stroke-width="1" fill="none" opacity=".7"/>
      ${[14, 22, 31, 41, 59, 69, 78, 86].map((x, k) => { const y = 64 + 5 * Math.sin(Math.PI * (x - 7) / 86); return `<circle cx="${x}" cy="${y.toFixed(1)}" r="1" fill="${M[1]}" opacity=".9"/>`; }).join("")}
      ${gem(50, 70, 6, 4.6, "#ff4d6d", "#7a0018", 1)}${gem(31, 68.4, 4.2, 3.4, "#4fc3f7", "#0a3d91", 2)}${gem(69, 68.4, 4.2, 3.4, "#69f0ae", "#0b6b3a", 3)}${gem(16, 64.5, 2.8, 2.6, "#ce93d8", "#4a148c", 4)}${gem(84, 64.5, 2.8, 2.6, "#ce93d8", "#4a148c", 5)}
      ${gem(50, 32, 3.2, 3.6, "#4fc3f7", "#0a3d91", 6)}
      <g class="glint" fill="#fff"><path d="M57 6 l1.2 3.3 3.3 1.2 -3.3 1.2 -1.2 3.3 -1.2 -3.3 -3.3 -1.2 3.3 -1.2z"/><path d="M22 60 l.8 2.2 2.2 .8 -2.2 .8 -.8 2.2 -.8 -2.2 -2.2 -.8 2.2 -.8z" opacity=".9"/></g></svg>`;
  };

  // ---- Small realistic fireworks inside pupils' tiles (one shared loop, no sound) ----
  const TileFW = (() => {
    const PAL = [[0, 100, 58], [28, 100, 55], [48, 100, 55], [130, 85, 48], [190, 100, 50], [220, 100, 60], [280, 90, 62], [320, 100, 60]];
    const S = new WeakMap(); let raf = 0, last = 0;
    const still = matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function launch(st, W, H) {
      const k = H / 250, apex = H * (.1 + Math.random() * .3), vy = -Math.sqrt(2 * .14 * k * (H * .95 - apex));
      st.rockets.push({ x: W * (.15 + Math.random() * .7), y: H * .95, px: 0, py: 0, vx: (Math.random() - .5) * .8 * k, vy, c: PAL[Math.random() * PAL.length | 0], k });
    }
    function burst(st, r) {
      const t = Math.random(), c = r.c, c2 = PAL[Math.random() * PAL.length | 0], k = r.k, P = (vx, vy, col, o = {}) => st.parts.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: vx * k, vy: vy * k, c: col, l: 1, d: o.d ?? .016, g: (o.g ?? .045) * k, dr: o.dr ?? .965, w: (o.w ?? 2) * Math.max(.8, k), gl: o.gl, tr: o.tr ?? 1.2 });
      st.flash = { x: r.x, y: r.y, a: 1, c, k };
      if (t < .35) { for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, z = Math.acos(2 * Math.random() - 1), s = 3.4 * Math.sin(z); P(Math.cos(a) * s, Math.sin(a) * s, i % 3 ? c : c2, { d: .015 + Math.random() * .008 }); } }
      else if (t < .55) { for (let i = 0; i < 55; i++) { const a = Math.random() * 6.283, s = 1.8 + Math.random() * 1.3; P(Math.cos(a) * s, Math.sin(a) * s, [42, 95, 55], { d: .007, g: .03, dr: .978, w: 1.4, gl: 1, tr: 2.4 }); } }
      else if (t < .72) { const tilt = Math.random() * 3.14; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, vx = Math.cos(a) * 3.2, vy = Math.sin(a) * 3.2 * .45; P(vx * Math.cos(tilt) - vy * Math.sin(tilt), vx * Math.sin(tilt) + vy * Math.cos(tilt), c, { d: .017 }); } for (let i = 0; i < 20; i++) { const a = Math.random() * 6.283, s = Math.random() * 1.3; P(Math.cos(a) * s, Math.sin(a) * s, c2, { d: .026 }); } }
      else if (t < .86) { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + Math.random() * .2, s = 3.8 + Math.random() * .8; P(Math.cos(a) * s, Math.sin(a) * s - .8, c, { d: .011, w: 2.8, tr: 2.2 }); } }
      else { for (let i = 0; i < 80; i++) { const a = Math.random() * 6.283, s = Math.random() * 3.6; P(Math.cos(a) * s, Math.sin(a) * s, [48, 40, 80], { d: .012, gl: 1 }); } }
    }
    function draw(cv, dt) {
      const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      let st = S.get(cv); if (!st) { st = { rockets: [], parts: [], next: Math.random() * 40 }; S.set(cv, st); }
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.24)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over"; ctx.lineCap = "round";
      const n = +cv.dataset.n || 1; st.next -= dt; if (st.next <= 0 && st.rockets.length < 2) { launch(st, W, H); st.next = (150 - n * 18) * (.6 + Math.random() * .8); }
      st.rockets = st.rockets.filter(r => {
        r.px = r.x; r.py = r.y; r.vy += .14 * r.k * dt; r.x += r.vx * dt; r.y += r.vy * dt;
        ctx.strokeStyle = "rgba(255,200,120,.95)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(r.px, r.py + 5 * r.k); ctx.lineTo(r.x, r.y); ctx.stroke();
        if (Math.random() < .6) st.parts.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: (Math.random() - .5) * .4, vy: Math.random() * .5, c: [35, 100, 55], l: 1, d: .07, g: .02, dr: .95, w: 1, tr: 1 });
        if (r.vy > -.9 * r.k) { burst(st, r); return false; } return true;
      });
      if (st.flash && st.flash.a > 0) { const f = st.flash, g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 26 * f.k + 8); g.addColorStop(0, `hsla(${f.c[0]},100%,92%,${f.a * .9})`); g.addColorStop(1, `hsla(${f.c[0]},100%,60%,0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 26 * f.k + 8, 0, 7); ctx.fill(); f.a -= .12 * dt; }
      st.parts = st.parts.filter(p => {
        p.px = p.x; p.py = p.y; p.vx *= Math.pow(p.dr, dt); p.vy = p.vy * Math.pow(p.dr, dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= p.d * dt;
        if (p.l <= 0) return false;
        let L = p.c[2]; if (p.gl && Math.random() < .35) L = 92;
        const a = Math.min(1, p.l * 1.3) * (p.gl && Math.random() < .25 ? .25 : 1);
        ctx.strokeStyle = `hsla(${p.c[0]},${p.c[1]}%,${L}%,${a})`; ctx.lineWidth = p.w * (.45 + p.l * .75);
        ctx.beginPath(); ctx.moveTo(p.px - (p.x - p.px) * p.tr, p.py - (p.y - p.py) * p.tr); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (p.l > .55) { ctx.fillStyle = `hsla(${p.c[0]},100%,95%,${(p.l - .55) * 2})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.w * .75, 0, 7); ctx.fill(); }
        return true;
      });
    }
    function frame(t) {
      const list = document.querySelectorAll("canvas.tfw");
      if (!list.length || document.hidden) { raf = 0; return; }
      const dt = Math.min(2.5, (t - last) / 16.7 || 1); last = t;
      list.forEach(cv => { const r = cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) draw(cv, dt); });
      raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && !still && document.querySelector("canvas.tfw")) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    setInterval(kick, 700); document.addEventListener("visibilitychange", kick);
    return { kick };
  })();

  // ---- Fireworks (canvas particle engine) ----
  function Fireworks(cv, onBurst) {
    const ctx = cv.getContext("2d"); let parts = [], rockets = [], run = false, raf = 0, last = 0, auto = 0;
    const PAL = [[0, 100, 62], [28, 100, 58], [48, 100, 60], [130, 90, 55], [190, 100, 60], [220, 100, 65], [280, 95, 68], [320, 100, 65], [40, 90, 75]];
    const fit = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * SCHL_DPR; cv.height = r.height * SCHL_DPR; ctx.setTransform(SCHL_DPR, 0, 0, SCHL_DPR, 0, 0); };
    function launch(x) {
      const W = cv.clientWidth, H = cv.clientHeight; x = x ?? W * (.12 + Math.random() * .76);
      const apex = H * (.12 + Math.random() * .28), vy = -Math.sqrt(2 * .16 * (H - apex));
      rockets.push({ x, y: H * .92, px: x, py: H * .92, vx: (Math.random() - .5) * 1.4, vy, c: PAL[Math.random() * PAL.length | 0] });
      SND.whistle && SND.whistle();
    }
    const P = (x, y, vx, vy, c, o) => parts.push({ x, y, px: x, py: y, vx, vy, c, l: 1, d: o.d ?? .012, g: o.g ?? .05, dr: o.dr ?? .975, w: o.w ?? 2, gl: o.gl, sp: o.sp, tr: o.tr ?? 1 });
    function burst(r) {
      const t = Math.random(), c = r.c, c2 = PAL[Math.random() * PAL.length | 0];
      if (t < .3) { // peony: even sphere, two colours
        for (let i = 0; i < 140; i++) { const a = Math.random() * 6.283, z = Math.acos(2 * Math.random() - 1), s = 4.2 * Math.sin(z); P(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s, i % 3 ? c : c2, { d: .011 + Math.random() * .006 }); }
      } else if (t < .5) { // willow: long golden drooping trails
        for (let i = 0; i < 110; i++) { const a = Math.random() * 6.283, s = 2.4 + Math.random() * 1.6; P(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s, [42, 95, 62], { d: .0045, g: .035, dr: .985, w: 1.6, gl: 1, tr: 2.2 }); }
      } else if (t < .65) { // ring
        const tilt = Math.random() * 3.14; for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, s = 4; const vx = Math.cos(a) * s, vy = Math.sin(a) * s * .45; P(r.x, r.y, vx * Math.cos(tilt) - vy * Math.sin(tilt), vx * Math.sin(tilt) + vy * Math.cos(tilt), c, { d: .013 }); }
        for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, s = Math.random() * 1.6; P(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s, c2, { d: .02 }); }
      } else if (t < .8) { // palm: thick comets
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + Math.random() * .2, s = 5 + Math.random(); P(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s - 1, c, { d: .008, w: 3.4, tr: 2, sp: 1 }); }
      } else { // glitter chrysanthemum
        for (let i = 0; i < 160; i++) { const a = Math.random() * 6.283, s = Math.random() * 4.6; P(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s, [50, 30, 90], { d: .009, gl: 1 }); }
      }
      onBurst && onBurst(r.x, r.y, c);
      SND.boom(); if (t >= .8) setTimeout(() => SND.crackle && SND.crackle(), 700);
    }
    function frame(t) {
      if (!run) return; const dt = Math.min(2.5, (t - last) / 16.7 || 1); last = t;
      const W = cv.clientWidth, H = cv.clientHeight;
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      if (auto && Math.random() < .03 * auto * dt) launch();
      rockets = rockets.filter(r => {
        r.px = r.x; r.py = r.y; r.vy += .16 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
        ctx.strokeStyle = "rgba(255,220,170,.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.px, r.py + 6); ctx.lineTo(r.x, r.y); ctx.stroke();
        if (Math.random() < .7) P(r.x, r.y, (Math.random() - .5) * .6, Math.random() * .8, [35, 100, 60], { d: .05, g: .02, w: 1.2 });
        if (r.vy > -1.2) { burst(r); return false; } return true;
      });
      parts = parts.filter(p => {
        p.px = p.x; p.py = p.y; p.vx *= Math.pow(p.dr, dt); p.vy = p.vy * Math.pow(p.dr, dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= p.d * dt;
        if (p.l <= 0) return false;
        let L = p.c[2]; if (p.gl && Math.random() < .35) L = 95;
        const a = p.l * (p.gl && Math.random() < .25 ? .2 : 1);
        ctx.strokeStyle = `hsla(${p.c[0]},${p.c[1]}%,${L}%,${a})`; ctx.lineWidth = p.w * (.4 + p.l * .8);
        ctx.beginPath(); ctx.moveTo(p.px - (p.x - p.px) * p.tr, p.py - (p.y - p.py) * p.tr); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (p.l > .6) { ctx.fillStyle = `hsla(${p.c[0]},100%,90%,${(p.l - .6) * 1.5})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.w * .9, 0, 7); ctx.fill(); }
        if (p.sp && Math.random() < .3) P(p.x, p.y, (Math.random() - .5), Math.random(), [40, 100, 70], { d: .05, w: 1 });
        return true;
      });
      raf = requestAnimationFrame(frame);
    }
    return {
      start(level = 1) { fit(); auto = level; if (!run) { run = true; last = performance.now(); raf = requestAnimationFrame(frame); } },
      salvo(n = 5) { for (let i = 0; i < n; i++) setTimeout(() => run && launch(), i * 260 + Math.random() * 120); },
      stop() { run = false; cancelAnimationFrame(raf); parts = []; rockets = []; ctx.clearRect(0, 0, cv.width, cv.height); },
      fit
    };
  }

  // ---- Stage atmosphere: drifting smoke, dust in the beams, camera flashes, firework glow ----
  function Atmos(cv) {
    const ctx = cv.getContext("2d"); let run = false, raf = 0, smoke = [], dust = [], flashes = [], glows = [], puffs = [], W = 0, H = 0, flashRate = 0;
    const fit = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * SCHL_DPR; cv.height = H * SCHL_DPR; ctx.setTransform(SCHL_DPR, 0, 0, SCHL_DPR, 0, 0);
      smoke = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: H * (.6 + Math.random() * .3), r: 120 + Math.random() * 220, vx: (Math.random() - .5) * .25, a: .03 + Math.random() * .045 }));
      dust = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: Math.random() * H * .75, vx: (Math.random() - .5) * .15, vy: (Math.random() - .5) * .1, r: Math.random() * 1.6 + .3, p: Math.random() * 6.28 })); };
    function frame() {
      if (!run) return; ctx.clearRect(0, 0, W, H);
      glows = glows.filter(g => { g.l -= .02; if (g.l <= 0) return false; const gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, W * .6); gr.addColorStop(0, `hsla(${g.c[0]},90%,70%,${.14 * g.l})`); gr.addColorStop(1, "hsla(0,0%,0%,0)"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); return true; });
      smoke.forEach(s => { s.x += s.vx; if (s.x < -s.r) s.x = W + s.r; if (s.x > W + s.r) s.x = -s.r; const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r); gr.addColorStop(0, `rgba(220,190,255,${s.a})`); gr.addColorStop(1, "rgba(220,190,255,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
      dust.forEach(d => { d.x += d.vx; d.y += d.vy; d.p += .03; if (d.x < 0) d.x = W; if (d.x > W) d.x = 0; if (d.y < 0) d.y = H * .75; if (d.y > H * .75) d.y = 0; ctx.fillStyle = `rgba(255,250,235,${.25 + .35 * Math.abs(Math.sin(d.p))})`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); });
      puffs = puffs.filter(p => { p.x += p.vx; p.y += p.vy; p.vy *= .96; p.vx *= .96; p.r += .8; p.a -= .012; if (p.a <= 0) return false; ctx.fillStyle = `rgba(235,220,255,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); return true; });
      if (flashRate && Math.random() < flashRate) flashes.push({ x: Math.random() * W, y: H * (.88 + Math.random() * .1), l: 1 });
      flashes = flashes.filter(f => { f.l -= .12; if (f.l <= 0) return false; const gr = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 40); gr.addColorStop(0, `rgba(255,255,255,${f.l})`); gr.addColorStop(.2, `rgba(220,235,255,${f.l * .6})`); gr.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gr; ctx.fillRect(f.x - 40, f.y - 40, 80, 80);
        ctx.strokeStyle = `rgba(255,255,255,${f.l})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(f.x - 22 * f.l, f.y); ctx.lineTo(f.x + 22 * f.l, f.y); ctx.moveTo(f.x, f.y - 14 * f.l); ctx.lineTo(f.x, f.y + 14 * f.l); ctx.stroke(); return true; });
      raf = requestAnimationFrame(frame);
    }
    return {
      start() { fit(); if (!run) { run = true; raf = requestAnimationFrame(frame); } },
      glow(x, y, c) { glows.push({ x, y, c, l: 1 }); },
      puff(x, y) { for (let i = 0; i < 14; i++) { const a = Math.PI + Math.random() * Math.PI; puffs.push({ x: x + (Math.random() - .5) * 30, y, vx: Math.cos(a) * (1 + Math.random() * 2.5), vy: Math.sin(a) * (.5 + Math.random()), r: 6 + Math.random() * 8, a: .5 }); } },
      flashes(r) { flashRate = r; },
      stop() { run = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, cv.width, cv.height); }
    };
  }

  // ---- Sounds made with Web Audio (no files needed) ----
  const SND = (() => {
    let ac; const A = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { } return ac; };
    const tone = (f, t0, d, type = "sine", v = .2, f2) => { if (window.SCHL_MUTE) return; const a = A(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a.currentTime + t0 + d); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(v, a.currentTime + t0 + .02); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + t0 + d); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + d + .05); };
    const noise = (t0, d, v = .3, fq = 1200, q = .8) => { if (window.SCHL_MUTE) return; const a = A(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = fq; f.Q.value = q; const g = a.createGain(); g.gain.setValueAtTime(v, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + t0 + d); s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); };
    return {
      unlock: A,
      good() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .35, "triangle", .18)); },
      bad() { tone(220, 0, .25, "sawtooth", .12, 140); tone(160, .18, .35, "sawtooth", .12, 90); },
      boom() { noise(0, .6, .25, 300, .5); noise(.05, .9, .08, 3000, .4); },
      trumpet() { [[392, 0, .18], [392, .2, .1], [523, .32, .2], [659, .55, .2], [784, .78, .6]].forEach(([f, t, d]) => { tone(f, t, d, "sawtooth", .12); tone(f * 2, t, d, "square", .03); }); },
      clap(n = 40) { for (let i = 0; i < n; i++) noise(i * .09 + Math.random() * .05, .08, .35, 1500 + Math.random() * 800, 1.2); },
      cheer() { const a = A(); if (!a) return; for (let i = 0; i < 6; i++) noise(i * .25, 1.4, .06, 700 + i * 150, 2); for (let i = 0; i < 8; i++) tone(500 + Math.random() * 400, Math.random() * 1.5, .3, "sine", .03, 900); },
      pop() { tone(880, 0, .12, "sine", .15, 1320); },
      whistle() { tone(900 + Math.random() * 400, 0, 1.1, "sine", .025, 2400); },
      crackle() { for (let i = 0; i < 26; i++) noise(i * .04 + Math.random() * .03, .03, .12, 3000 + Math.random() * 2000, 2); },
      drumroll(d = 1.6) { const n = Math.floor(d / .045); for (let i = 0; i < n; i++) noise(i * .045, .07, .06 + .22 * i / n, 1800, .9); },
      crash() { noise(0, 2.2, .35, 6000, .3); noise(0, .5, .3, 250, .6); tone(110, 0, .5, "sine", .2, 60); },
      whoosh() { const a = A(); if (!a) return; noise(0, .7, .12, 900, .4); tone(300, 0, .6, "sine", .05, 1200); },
      fanfare() { [[523, 0, .16], [523, .17, .1], [523, .28, .1], [659, .4, .4], [523, .82, .16], [659, 1, .16], [784, 1.18, .9]].forEach(([f, t, d]) => { tone(f, t, d, "sawtooth", .1); tone(f / 2, t, d, "triangle", .08); tone(f * 1.5, t, d, "square", .02); }); }
    };
  })();

  // ---- Confetti cannon ----
  function Confetti(cv) {
    const ctx = cv.getContext("2d"); let P = [], run = false, raf = 0, rate = 0;
    const cols = ["#ff4d6d", "#ffd54f", "#4fc3f7", "#81c784", "#ba68c8", "#ff8a65", "#ffffff", "#ffd700"];
    const fit = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * SCHL_DPR; cv.height = r.height * SCHL_DPR; ctx.setTransform(SCHL_DPR, 0, 0, SCHL_DPR, 0, 0); };
    const add = (x, y, vx, vy) => P.push({ x, y, vx, vy, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 3 + Math.random() * 5, c: cols[Math.random() * cols.length | 0], s: Math.random() * 6.28 });
    function frame() {
      if (!run) return; const W = cv.clientWidth, H = cv.clientHeight; ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < rate; i++) add(Math.random() * W, -10, (Math.random() - .5) * 2, 1 + Math.random() * 2);
      P = P.filter(p => { p.vy += .06; p.vx *= .99; p.vy *= .985; p.s += .08; p.x += p.vx + Math.sin(p.s) * .8; p.y += p.vy; p.r += p.vr;
        const cs = Math.cos(p.s); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, cs); ctx.fillStyle = p.c; ctx.globalAlpha = .65 + .35 * Math.abs(cs); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); if (cs > .7) { ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h / 3); } ctx.restore(); return p.y < H + 20; });
      raf = requestAnimationFrame(frame);
    }
    return {
      start() { fit(); if (!run) { run = true; raf = requestAnimationFrame(frame); } },
      cannon(x, y, dir = 1, n = 120) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + dir * (.25 + Math.random() * .5), s = 7 + Math.random() * 9; add(x, y, Math.cos(a) * s, Math.sin(a) * s); } },
      rain(r) { rate = r; },
      stop() { run = false; cancelAnimationFrame(raf); P = []; ctx.clearRect(0, 0, cv.width, cv.height); }
    };
  }

  return { Atmos, Confetti, FRUITS, BY, fruit, avatar, frameCSS, levelOf, LEVELS, LEVELN, castle, ICON, TOOL, ROSETTE, BUNTING, CASTLES, mosqueUrl, crownSvg, Fireworks, TileFW, SND };
})();
