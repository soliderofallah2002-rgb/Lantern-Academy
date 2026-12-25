/* Static reference data for the As-Suffa Institute tracker */
window.SCHL = (() => {
  // [English name, Arabic name, verses, start page in the 15-line Madinah Mushaf]
  const SURAH = [
    ["Al-Fatihah","الفاتحة",7,1],["Al-Baqarah","البقرة",286,2],["Aal-Imran","آل عمران",200,50],["An-Nisa","النساء",176,77],
    ["Al-Ma'idah","المائدة",120,106],["Al-An'am","الأنعام",165,128],["Al-A'raf","الأعراف",206,151],["Al-Anfal","الأنفال",75,177],
    ["At-Tawbah","التوبة",129,187],["Yunus","يونس",109,208],["Hud","هود",123,221],["Yusuf","يوسف",111,235],
    ["Ar-Ra'd","الرعد",43,249],["Ibrahim","إبراهيم",52,255],["Al-Hijr","الحجر",99,262],["An-Nahl","النحل",128,267],
    ["Al-Isra","الإسراء",111,282],["Al-Kahf","الكهف",110,293],["Maryam","مريم",98,305],["Ta-Ha","طه",135,312],
    ["Al-Anbiya","الأنبياء",112,322],["Al-Hajj","الحج",78,332],["Al-Mu'minun","المؤمنون",118,342],["An-Nur","النور",64,350],
    ["Al-Furqan","الفرقان",77,359],["Ash-Shu'ara","الشعراء",227,367],["An-Naml","النمل",93,377],["Al-Qasas","القصص",88,385],
    ["Al-Ankabut","العنكبوت",69,396],["Ar-Rum","الروم",60,404],["Luqman","لقمان",34,411],["As-Sajdah","السجدة",30,415],
    ["Al-Ahzab","الأحزاب",73,418],["Saba","سبأ",54,428],["Fatir","فاطر",45,434],["Ya-Sin","يس",83,440],
    ["As-Saffat","الصافات",182,446],["Sad","ص",88,453],["Az-Zumar","الزمر",75,458],["Ghafir","غافر",85,467],
    ["Fussilat","فصلت",54,477],["Ash-Shura","الشورى",53,483],["Az-Zukhruf","الزخرف",89,489],["Ad-Dukhan","الدخان",59,496],
    ["Al-Jathiyah","الجاثية",37,499],["Al-Ahqaf","الأحقاف",35,502],["Muhammad","محمد",38,507],["Al-Fath","الفتح",29,511],
    ["Al-Hujurat","الحجرات",18,515],["Qaf","ق",45,518],["Adh-Dhariyat","الذاريات",60,520],["At-Tur","الطور",49,523],
    ["An-Najm","النجم",62,526],["Al-Qamar","القمر",55,528],["Ar-Rahman","الرحمن",78,531],["Al-Waqi'ah","الواقعة",96,534],
    ["Al-Hadid","الحديد",29,537],["Al-Mujadilah","المجادلة",22,542],["Al-Hashr","الحشر",24,545],["Al-Mumtahanah","الممتحنة",13,549],
    ["As-Saff","الصف",14,551],["Al-Jumu'ah","الجمعة",11,553],["Al-Munafiqun","المنافقون",11,554],["At-Taghabun","التغابن",18,556],
    ["At-Talaq","الطلاق",12,558],["At-Tahrim","التحريم",12,560],["Al-Mulk","الملك",30,562],["Al-Qalam","القلم",52,564],
    ["Al-Haqqah","الحاقة",52,566],["Al-Ma'arij","المعارج",44,568],["Nuh","نوح",28,570],["Al-Jinn","الجن",28,572],
    ["Al-Muzzammil","المزمل",20,574],["Al-Muddaththir","المدثر",56,575],["Al-Qiyamah","القيامة",40,577],["Al-Insan","الإنسان",31,578],
    ["Al-Mursalat","المرسلات",50,580],["An-Naba","النبأ",40,582],["An-Nazi'at","النازعات",46,583],["Abasa","عبس",42,585],
    ["At-Takwir","التكوير",29,586],["Al-Infitar","الانفطار",19,587],["Al-Mutaffifin","المطففين",36,587],["Al-Inshiqaq","الانشقاق",25,589],
    ["Al-Buruj","البروج",22,590],["At-Tariq","الطارق",17,591],["Al-A'la","الأعلى",19,591],["Al-Ghashiyah","الغاشية",26,592],
    ["Al-Fajr","الفجر",30,593],["Al-Balad","البلد",20,594],["Ash-Shams","الشمس",15,595],["Al-Layl","الليل",21,595],
    ["Ad-Duha","الضحى",11,596],["Ash-Sharh","الشرح",8,596],["At-Tin","التين",8,597],["Al-Alaq","العلق",19,597],
    ["Al-Qadr","القدر",5,598],["Al-Bayyinah","البينة",8,598],["Az-Zalzalah","الزلزلة",8,599],["Al-Adiyat","العاديات",11,599],
    ["Al-Qari'ah","القارعة",11,600],["At-Takathur","التكاثر",8,600],["Al-Asr","العصر",3,601],["Al-Humazah","الهمزة",9,601],
    ["Al-Fil","الفيل",5,601],["Quraysh","قريش",4,602],["Al-Ma'un","الماعون",7,602],["Al-Kawthar","الكوثر",3,602],
    ["Al-Kafirun","الكافرون",6,603],["An-Nasr","النصر",3,603],["Al-Masad","المسد",5,603],["Al-Ikhlas","الإخلاص",4,604],
    ["Al-Falaq","الفلق",5,604],["An-Nas","الناس",6,604]
  ];
  const TOTAL_VERSES = SURAH.reduce((a, s) => a + s[2], 0); // 6236

  // Estimated lines per surah in the 604-page, 15-line Madinah Mushaf.
  // Each page holds 15 lines; surahs sharing a page split it by verse weight, plus 2 lines for each surah header.
  const LINES = (() => {
    const pages = {};
    SURAH.forEach((s, i) => (pages[s[3]] = pages[s[3]] || []).push(i));
    const start = new Array(114).fill(0);
    for (const p in pages) {
      const list = pages[p];
      // part of the page used by the surah continuing from the previous page
      const prev = list[0] - 1;
      const contW = prev >= 0 && SURAH[prev][3] < +p ? Math.min(SURAH[prev][2], 12) : 0;
      const w = list.map(i => SURAH[i][2] + 4);
      const tot = contW + w.reduce((a, b) => a + b, 0);
      let pos = (+p - 1) * 15 + (contW ? 15 * contW / tot : 0);
      list.forEach((i, k) => { start[i] = pos; pos += 15 * w[k] / tot; });
    }
    start[0] = 0; start[1] = 15;
    return start.map((s, i) => Math.max(2, Math.round((i < 113 ? start[i + 1] : 604 * 15) - s)));
  })();
  const TOTAL_LINES = LINES.reduce((a, b) => a + b, 0);

  // Usual memorisation order in a primary school: Al-Fatihah, then An-Nas backwards
  const ORDER = [1]; for (let s = 114; s >= 2; s--) ORDER.push(s);

  const TAJWEED = ["Makharij (letter exits)","Sifaat (letter qualities)","Heavy and light letters","Qalqalah","Noon saakin & tanween: Idh-haar","Noon saakin & tanween: Idghaam","Noon saakin & tanween: Iqlaab","Noon saakin & tanween: Ikhfaa","Meem saakin: Ikhfaa shafawi","Meem saakin: Idghaam shafawi","Meem saakin: Idh-haar shafawi","Ghunnah on noon & meem mushaddad","Laam of Allah (heavy / light)","Laam shamsiyyah & qamariyyah","Raa: heavy and light","Madd tabee'i (natural)","Madd muttasil","Madd munfasil","Madd laazim","Madd 'aarid lis-sukoon","Madd leen","Hamzatul wasl","Stopping rules (waqf)","Signs of stopping in the mushaf"];
  const PRINCIPLES = ["Letter recognition","Letter shapes when joined","Fat-ha","Kasrah","Dhammah","Tanween","Sukoon (jazm)","Standing fat-ha / kasrah / dhammah","Madd letters","Leen letters","Shaddah","Shaddah with sukoon","Shaddah with shaddah","Silent letters","Small yaa and waw","Huroof muqatta'at","Fluency and joining words"];
  const BRIDGE = ["2 words","3 words","4 words","5 words","6 words","7 words"];
  const RECIT = (() => { const a = []; for (let j = 30; j >= 1; j--) a.push("Juz " + j); return a; })();
  // 51 Qaaidah pages. Titles and circled box numbers can be edited in Setup.
  const QAIDAH = Array.from({ length: 51 }, (_, i) => ({ n: i + 1, t: "Page " + (i + 1), b: 0 }));

  const SKILLS = [
    { id: "k1", e: "⭐", n: "Great recitation", p: 2 }, { id: "k2", e: "📖", n: "Read at home", p: 1 },
    { id: "k3", e: "👍", n: "Good listening", p: 1 }, { id: "k4", e: "🙏", n: "Good manners", p: 1 },
    { id: "k5", e: "💡", n: "Great answer", p: 1 }, { id: "k6", e: "🏆", n: "Super effort", p: 3 },
    { id: "k7", e: "✋", n: "Helping others", p: 1 }, { id: "k8", e: "🎯", n: "Learnt new verses", p: 2 }
  ];
  const BEHAVIOURS = [
    { id: "b1", e: "💬", n: "Talking in lesson", p: 1 }, { id: "b2", e: "⏰", n: "Late", p: 1 },
    { id: "b3", e: "📵", n: "Not following instructions", p: 1 }, { id: "b4", e: "😴", n: "Off task", p: 1 },
    { id: "b5", e: "❌", n: "No book", p: 1 }, { id: "b6", e: "👎", n: "Unkind behaviour", p: 2 }
  ];
  const COMMENTS = ["Excellent memorisation this week, keep it up!","Please practise reading for 10 minutes every day.","Lovely tajweed, well done.","Needs to revise previous surahs.","Great improvement in fluency.","Please bring the Qaaidah book every lesson.","Focus on the makharij of the letters."];
  // Emoji that old computers can show (Unicode 6.0 and earlier)
  const EMOJI = "⭐ 🌟 👍 👏 📖 📚 🙏 💡 🎯 🏆 ✋ 🔥 💯 😊 😃 🎉 ✏ 💪 ❤ 💚 💙 💛 🎵 🔔 💎 🍀 🌈 ☀ 🌙 ⚡ 🎈 🎁 🏅 👑 🚀 ✨ 🐢 🐝 🌸 🌻 🍎 ✅ 💬 ⏰ 📵 😴 ❌ 👎 😠 🙉 🐌 ⚠ 🚫 🙈 😢".split(" ");
  return { SURAH, TOTAL_VERSES, LINES, TOTAL_LINES, ORDER, TAJWEED, PRINCIPLES, BRIDGE, RECIT, QAIDAH, SKILLS, BEHAVIOURS, COMMENTS, EMOJI };
})();
