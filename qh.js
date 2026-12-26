// The Qur'an's home page. The menu opens this; it opens the mushaf (which is already waiting underneath) at the right place.
// app.js hands over what it needs with qhInit(A) once the mushaf is ready; until then the page shows with its buttons waiting.
(function () {
  'use strict';
  var A = null, el = null, seen = '', q = '';
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var J = function (k) { try { return JSON.parse(localStorage.getItem('la.' + k)); } catch (e) { return null; } };
  var day = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var ic = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }, TICK = 'M5 12.500l4.500 4.500L19 7.500';
  var TILES = [['recite', 'Recite', '#b45f06', 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21'], ['mem', 'Memorise', '#19528e', 'M12 20s-7.500-4.500-8.800-9C2.200 7.500 4.300 5 7 5c2 0 3.500 1 5 3 1.500-2 3-3 5-3 2.700 0 4.800 2.500 3.800 6-1.300 4.500-8.800 9-8.800 9z'],
    ['test', 'Test myself', '#1c7a4a', 'M3 12s3.200-6 9-6 9 6 9 6-3.200 6-9 6-9-6-9-6zM4 20L20 4'], ['listen', 'Listen', '#7a3fb5', 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5.500A1.500 1.500 0 0 1 4 18.500zM20 14h-3v6h1.500a1.500 1.500 0 0 0 1.500-1.500z'],
    ['mean', 'Meaning', '#0f6f78', 'M4 5h16v11H12l-4.500 4v-4H4zM8 9h8M8 12.300h5'], ['prog', 'My progress', '#475670', 'M5 20v-8M12 20V5M19 20v-5M3.500 20h17']];
  var QUICK = [['s36', 'Ya-Sin'], ['s67', 'Al-Mulk'], ['s18', 'Al-Kahf'], ['j30', 'Juz 30'], ['bm', 'My bookmarks']];

  function build() {
    el = document.createElement('div'); el.id = 'qh'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The Qur\u2019an: home');
    el.innerHTML = '<div class="qhBar"><button data-q="menu">' + ic('M15 5l-7 7 7 7') + 'Menu</button><img alt=""><button data-q="set">Settings</button></div>' +
      '<section class="qhHero"><div><div class="qhT"><span lang="ar" dir="rtl">القرآن الكريم</span><h1>The Qur\u2019an</h1><p id="qhHi"></p></div><div class="qhCard"><button class="qhBook" data-q="go" aria-hidden="true" tabindex="-1"></button><div class="qhS"><div class="qhW"></div><button class="qhGo" data-q="go"></button></div></div></div></section>' +
      '<div class="qhM" role="main"><section class="qhB" id="qhDay"></section><section class="qhB" id="qhDo" hidden></section>' +
      '<nav class="qhA" aria-label="What would you like to do?"><h2>What would you like to do?</h2><div class="qhG">' + TILES.map(function (t) { return '<button data-q="' + t[0] + '" style="--c:' + t[2] + '"><i>' + ic(t[3]) + '</i>' + t[1] + '</button>'; }).join('') + '</div></nav>' +
      '<section class="qhB qhF"><label for="qhF">Go to a surah, juz or page</label><input id="qhF" type="text" placeholder="Type a name or number" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><div class="qhC"></div></section></div>';
    document.body.appendChild(el);
    el.addEventListener('click', click);
    el.querySelector('#qhF').addEventListener('input', function () { q = this.value; find(); });
    el.querySelector('#qhF').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = el.querySelector('.qhC.res button'); if (b) b.click(); } });
    find();
  }
  function minutes() {
    var L = (A && A.log()) || J('log') || {}, now = new Date(), k = day(now), t = (L[k] && L[k].t) || 0, m = Math.floor(t / 60), left = Math.max(0, 15 - m), p = Math.min(100, t / 9), mon = new Date(now); mon.setDate(now.getDate() - (now.getDay() + 6) % 7);
    var ds = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (n, i) { var d = new Date(mon); d.setDate(mon.getDate() + i); var x = day(d), ok = ((L[x] && L[x].t) || 0) >= 900;
      return '<div class="' + (ok ? 'd ' : '') + (x === k ? 't' : '') + '"><i' + (ok ? ' role="img" aria-label="15 minutes done"' : '') + '>' + (ok ? ic(TICK) : '') + '</i>' + n + '</div>'; }).join('');
    el.querySelector('#qhDay').innerHTML = '<div class="qhR"><svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label="' + m + ' minutes read today"><circle cx="42" cy="42" r="35" stroke="#dbe5f1" stroke-width="9"/>' + (p > 1 ? '<circle cx="42" cy="42" r="35" pathLength="100" transform="rotate(-90 42 42)" stroke="#1f8f4e" stroke-width="9" stroke-dasharray="' + p.toFixed(1) + ' 100"/>' : '') + '<text x="42" y="51" text-anchor="middle">' + m + '</text></svg><div><h2>' + (left ? m + ' of 15 minutes today' : '15 minutes done today') + '</h2><p>' + (!left ? (m > 15 ? 'Masha\u2019Allah! ' + m + ' minutes so far.' : 'Masha\u2019Allah! Well done.') : m ? left + ' more minute' + (left === 1 ? '' : 's') + ' to finish today.' : 'Read for 15 minutes every day.') + '</p></div></div><div class="qhD">' + ds + '</div>';
    // when they last read the Qur'an itself (not only the Qaaidah or Bridge)
    var last = Object.keys(L).filter(function (x) { var o = L[x] || {}; return x <= k && ((o.v && o.v.length) || (o.t || 0) - (o.qd || 0) - (o.br || 0) > 20); }).sort().pop(); if (!last) return '';
    var n = Math.round((new Date(k + 'T12:00') - new Date(last + 'T12:00')) / 864e5);
    return n === 0 ? 'You read here today' : n === 1 ? 'You stopped here yesterday' : n < 7 ? 'You stopped here on ' + new Date(last + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long' }) : 'You stopped here on ' + new Date(last + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  }
  function draw() {
    if (!el) return;
    var S = window.SCHOOL || {}, o = J('opt') || {}, c = J('cls') || {}, saf = !!o.safar || /safar\s*academy/i.test(c.cname || ''), im = el.querySelector('.qhBar img'), src = saf ? 'img/safar.png' : 'img/school-logo.png';
    if (im.getAttribute('src') !== src) { im.src = src; im.alt = saf ? 'Safar Academy' : S.name || 'As-Suffa Institute'; }
    var nm = o.role === 'teacher' ? String(J('tchName') || '').trim() : String((c.cid && c.name) || o.student || '').trim().split(/\s+/)[0]; if (/@/.test(nm)) nm = '';
    el.querySelector('#qhHi').textContent = 'Assalaamu alaikum' + (nm ? ', ' + nm : '');
    var when = minutes(), w = A && A.place(), go = el.querySelector('.qhGo'), book = el.querySelector('.qhBook'); go.disabled = !A;
    if (!w) { go.textContent = 'Opening the Qur\u2019an\u2026'; el.querySelector('.qhW').innerHTML = '<div><b>&nbsp;</b><span>&nbsp;</span></div>'; return; }
    go.textContent = when ? 'Carry on reading' : 'Start reading';
    el.querySelector('.qhW').innerHTML = '<div><b>' + esc(w.name) + '</b><span>Juz ' + w.juz + ', page ' + w.page + '</span></div>' + (when ? '<span class="st">' + when + '</span>' : '');
    var key = w.imgs.join('|') || w.ar; if (book.dataset.k !== key) { book.dataset.k = key; var cov = '<span class="qhCov" lang="ar" dir="rtl">' + esc(w.ar) + '</span>';
      book.innerHTML = w.imgs.length ? w.imgs.map(function (u) { return '<img src="' + esc(u) + '" alt="" draggable="false">'; }).join('') : cov;
      book.querySelectorAll('img').forEach(function (i) { i.onerror = function () { book.innerHTML = cov; }; }); }
    var T = A.todo(), D = el.querySelector('#qhDo'); D.hidden = !T.length; el.querySelector('.qhM').style.setProperty('--n', T.length ? 3 : 2); el.querySelector('.qhM').classList.toggle('x3', !!T.length);
    D.innerHTML = '<h2>To do today</h2><div class="qhL">' + T.map(function (t, i) { return '<button data-q="do" data-i="' + i + '" class="' + (t.ok ? 'ok' : '') + '"><span>' + esc(t.k) + '<b>' + esc(t.t) + '</b></span><em>' + (t.ok ? 'Done' : t.b || 'Start') + '</em></button>'; }).join('') + '</div>'; D.T = T;
    seen = A.at();
  }
  // ---- go to: a surah by name (however it is spelt) or number, "juz 5", "page 101", "2:255" ----
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); };
  var core = function (s) { var x = String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(surah|surat|sura|soorah)\s+/, ''); x = x.replace(/^(al|an|ar|as|at|ash|adh|ad|az)[\s\-\u2019']+/, ''); return norm(x).replace(/ee|ii/g, 'i').replace(/oo|uu|ou/g, 'u').replace(/aa/g, 'a').replace(/(.)\1/g, '$1').replace(/q/g, 'k').replace(/h$/, ''); };
  function find() {
    var C = el.querySelector('.qhC'), s = q.trim(); C.classList.toggle('res', !!s);
    if (!s) { C.innerHTML = QUICK.map(function (x) { return '<button data-q="to" data-to="' + x[0] + '">' + x[1] + '</button>'; }).join(''); return; }
    if (!A) { C.innerHTML = '<p>Still opening\u2026</p>'; return; }
    var R = [], N = A.names, m, n, add = function (to, t, d) { R.push('<button data-q="to" data-to="' + to + '">' + esc(t) + '<small>' + esc(d || '') + '</small></button>'); };
    if ((m = /^(\d{1,3})\s*[:.]\s*(\d{1,3})$/.exec(s)) && +m[1] >= 1 && +m[1] <= 114 && +m[2] >= 1 && +m[2] <= A.verses(+m[1])) add('v' + m[1] + ':' + m[2], N[m[1] - 1] + ' ' + (+m[2]), 'Verse');
    else if (m = /^(juz|juzz|para|j)\s*'?\s*(\d{1,2})$/i.exec(s)) { n = +m[2]; if (n >= 1 && n <= 30) add('j' + n, 'Juz ' + n); }
    else if (m = /^(page|pg|p)\s*(\d{1,3})$/i.exec(s)) { n = +m[2]; if (n >= 1 && n <= A.last()) add('p' + n, 'Page ' + n); }
    else if (/^\d{1,3}$/.test(s)) { n = +s; if (n >= 1 && n <= A.last()) add('p' + n, 'Page ' + n); if (n >= 1 && n <= 114) add('s' + n, N[n - 1], 'Surah ' + n); if (n >= 1 && n <= 30) add('j' + n, 'Juz ' + n); }
    else { var a = core(s), ar = /[\u0600-\u06ff]/.test(s), hit = [];
      N.forEach(function (x, i) { var c = core(x), r = ar ? (A.ar[i].indexOf(s) >= 0 ? 1 : 9) : !a ? 9 : c === a ? 0 : c.indexOf(a) === 0 ? 1 : c.indexOf(a) > 0 && a.length > 1 ? 2 : norm(x).indexOf(norm(s)) >= 0 && a.length > 1 ? 3 : 9; if (r < 9) hit.push([r, i]); });
      hit.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).slice(0, 6).forEach(function (h) { add('s' + (h[1] + 1), N[h[1]], 'Surah ' + (h[1] + 1)); }); }
    C.innerHTML = R.join('') || '<p>Nothing found. Try a surah name, or a number.</p>';
  }
  function hide(push) { if (!el || !el.classList.contains('on')) return; el.classList.remove('on'); document.body.classList.remove('qhOn'); if (push) try { history.pushState({ hub: 1, qr: 1 }, ''); } catch (e) {} }
  function click(e) {
    var b = e.target.closest('[data-q]'); if (!b) return; var k = b.dataset.q;
    if (k === 'menu') { hide(); if (window.hubShow) window.hubShow(); return; }
    if (!A) return;
    if (k === 'set' || k === 'prog') { A[k](); return; }   // these open over this page
    if (k === 'mem' && innerWidth <= innerHeight) { A.mem(); return; }   // needs the phone on its side: say so, and stay here
    hide(true);
    if (k === 'do') { var t = el.querySelector('#qhDo').T[+b.dataset.i]; if (t) { A.reading(); t.go(); } }
    else if (k === 'to') { var v = b.dataset.to; q = ''; el.querySelector('#qhF').value = ''; find(); if (v === 'bm') A.marks(); else A.to(v[0], v.slice(1)); }
    else if (k !== 'go') A[k]();
  }
  // a page opened from a window over this one (the reading log, a finished plan …): show it
  document.addEventListener('click', function () { if (!A || !el || !el.classList.contains('on')) return; setTimeout(function () { if (el.classList.contains('on') && seen && A.at() !== seen) hide(true); }, 450); });
  window.qhShow = function () { if (window.nvFsOff) window.nvFsOff(); if (!el) build(); if (A) A.quiet(); document.querySelectorAll('.toast.show').forEach(function (t) { t.classList.remove('show'); }); q = ''; el.querySelector('#qhF').value = ''; find(); draw(); if (window.mvIn && !el.classList.contains('on')) mvIn([el.querySelector('.qhHero'), el.querySelector('.qhM')]); el.classList.add('on'); document.body.classList.add('qhOn'); el.scrollTop = 0; };
  window.qhHide = function () { hide(); };
  window.qhOpen = function () { return !!el && el.classList.contains('on'); };
  window.qhInit = function (a) { A = a; if (el) { draw(); find(); } };
  window.qhFresh = function () { if (A && window.qhOpen()) draw(); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden && window.qhOpen()) draw(); });
})();
