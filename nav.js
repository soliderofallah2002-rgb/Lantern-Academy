// The labelled buttons round the mushaf. One page: a bar along the bottom. Two pages: the same buttons down the sides.
// The older buttons are still in the page (hidden) and do the work; these press them.
window.navInit = function (A) {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, B = document.body;
  var P = {
    home: 'M4 11l8-7 8 7M6 9.5V20h12V9.500M10 20v-5h4v5', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.600 9.300a2.500 2.500 0 1 1 3.500 2.500c-.8.4-1.100.9-1.100 1.700M12 16.600v.1',
    find: 'M11 4.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM16 16l4.500 4.500', mean: 'M4 5h16v11H12l-4.500 4v-4H4zM8 9h8M8 12.300h5',
    eye: 'M3 12s3.200-6 9-6 9 6 9 6-3.200 6-9 6-9-6-9-6zM12 9.400a2.600 2.600 0 1 0 0 5.200 2.600 2.600 0 0 0 0-5.200z', more: 'M5.500 4h3.500A1.500 1.500 0 0 1 10.500 5.500V9A1.500 1.500 0 0 1 9 10.500H5.500A1.500 1.500 0 0 1 4 9V5.500A1.500 1.500 0 0 1 5.500 4zM15 4h3.500A1.500 1.500 0 0 1 20 5.500V9a1.500 1.500 0 0 1-1.500 1.500H15A1.500 1.500 0 0 1 13.500 9V5.500A1.500 1.500 0 0 1 15 4zM5.500 13.500H9a1.500 1.500 0 0 1 1.500 1.500v3.500A1.500 1.500 0 0 1 9 20H5.500A1.500 1.500 0 0 1 4 18.500V15a1.500 1.500 0 0 1 1.500-1.500zM15 13.500h3.500A1.500 1.500 0 0 1 20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15a1.500 1.500 0 0 1-1.500-1.500V15a1.500 1.500 0 0 1 1.500-1.500z',
    mark: 'M6.500 4h11v16l-5.500-3.800L6.500 20z', plan: 'M4 6.500h16V20H4zM4 10.500h16M8.500 4v4M15.500 4v4M8.800 15l2.200 2 4-4', log: 'M5 20v-8M12 20V5M19 20v-5M3.500 20h17', two: 'M3.500 5H11v14H3.500zM13 5h7.500v14H13z', one: 'M6.500 4h11v16h-11z',
    heart: 'M12 20s-7.500-4.500-8.800-9C2.200 7.500 4.300 5 7 5c2 0 3.500 1 5 3 1.500-2 3-3 5-3 2.700 0 4.800 2.500 3.800 6-1.300 4.500-8.800 9-8.800 9z', book: 'M12 7c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5.500C17 5 14 5.500 12 7zM12 7v12.500', pen: 'M15.500 4.500l4 4L9 19l-5 1 1-5zM13 7l4 4',
    taj: 'M4 6h16M4 12h10M4 18h7M17 12.500v6M14 15.500h6', ear: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5.500A1.500 1.500 0 0 1 4 18.500zM20 14h-3v6h1.500a1.500 1.500 0 0 0 1.500-1.500z', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21',
    echo: 'M4 10v4M8 7v10M12 4.500v15M16 7v10M20 10v4', cup: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6M10 17h4', school: 'M4 20h16M5.500 20V11M18.500 20V11M9 20v-5h6v5M4 11h16L12 5z', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', word: 'M12 3v5M12 8l-3.500 3.500M12 8l3.500 3.500M5 15h14v5H5z', swipe: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4' };
  var ic = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + P[n] + '"/></svg>'; };
  var btn = function (id, n, t, f) { var b = document.createElement('button'); b.className = 'nvB'; b.id = id; b.type = 'button'; b.innerHTML = ic(n) + '<span>' + t + '</span>'; b.onclick = f; return b; };
  var press = function (id) { var e = $(id); if (e) e.click(); };
  var openS = function (id) { document.querySelectorAll('.sheet').forEach(function (s) { s.classList.remove('open'); }); $(id).classList.add('open'); $(id + '>div').scrollTop = 0; };
  var shut = function () { document.querySelectorAll('.nvS.open').forEach(function (s) { s.classList.remove('open'); }); };

  // ---- the buttons ----
  var find = btn('nvFind', 'find', 'Find', function () { press('#bGo'); }), mean = btn('nvMean', 'mean', 'Meaning', function () { press('#trmBtn'); });
  var hide = btn('nvHide', 'eye', 'Hide words', function () { if (held) { held = false; return; } press('#bHint'); }), more = btn('nvMore', 'more', 'More', function () { drawMore(); openS('#sMore'); });
  var home = btn('nvHome', 'home', 'Home', function () { press('#bHub'); }), help = btn('nvHelp', 'help', 'Help', function () { drawHelp(); openS('#sHelp'); });
  var rec = document.createElement('button'); rec.id = 'nvRec'; rec.type = 'button'; rec.innerHTML = '<i></i><span>Record</span>'; rec.onclick = function () { press('#recBtn'); };
  // hold it to look at the words for a moment; they hide again when you let go
  var held = false, hT = 0, peeking = false;
  hide.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  hide.addEventListener('pointerdown', function () { held = false; clearTimeout(hT); if (!B.classList.contains('hidemode') || A.revising()) return; hT = setTimeout(function () { held = peeking = true; A.holdShow(true); }, 380); });
  var up = function () { clearTimeout(hT); if (peeking) { peeking = false; A.holdShow(false); setTimeout(function () { held = false; }, 60); } };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { hide.addEventListener(t, up); });

  var hb = $('#bHub'), sp = hb.querySelector('span'); if (sp) sp.textContent = 'Home'; hb.setAttribute('aria-label', 'Home: the Qur\u2019an\u2019s home page'); hb.title = 'Home'; hb.querySelector('svg').outerHTML = ic('home');
  var he = $('#bHelp'); if (he) { he.innerHTML = ic('help') + '<span>Help</span>'; he.onclick = help.onclick; }
  var mic = $('#mic'), mt = document.createElement('span'); mt.className = 'nvT'; mt.setAttribute('aria-hidden', 'true'); mic.appendChild(mt);

  // ---- full screen: only the mushaf. A tap brings the buttons back for a few seconds ----
  P.full = 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'; P.small = 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5';
  var fsT = 0, dn = null, D = document;
  var fsOn = function () { return B.classList.contains('fsr'); };
  var bars = function (on, ms) { clearTimeout(fsT); B.classList.toggle('fsrShow', on); if (on) fsT = setTimeout(function again() { if (D.querySelector('.sheet.open')) fsT = setTimeout(again, 1500); else bars(false); }, ms || 5000); };
  var fsSet = function (on) {
    if (on === fsOn()) return;
    if (on) { shut(); if (B.classList.contains('trMode')) press('#trmBtn'); }
    B.classList.toggle('fsr', on); bars(false); fsLab(); if (A.relayout) A.relayout();
    if (on) A.toast('Tap the page to show the buttons. Swipe to turn the page.', 4500);
  };
  var fsB = btn('nvFs', 'full', 'Full screen', function () { fsSet(!fsOn()); });
  function fsLab() { fsB.innerHTML = ic(fsOn() ? 'small' : 'full') + '<span>' + (fsOn() ? 'Exit' : 'Full screen') + '</span>'; }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (t) { D.addEventListener(t, function () { if (fsOn() && !D.fullscreenElement && !D.webkitFullscreenElement) fsSet(false); }); });   // Esc, or the back gesture
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fsOn() && !D.querySelector('.sheet.open')) fsSet(false); });
  D.addEventListener('pointerdown', function (e) { dn = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  D.addEventListener('click', function (e) {   // a plain tap on the page shows or hides the buttons; swipes, pinches and long presses do what they always do
    if (!fsOn() || !e.target.closest) return;
    if (e.target.closest('#mic')) return bars(true, 1500);
    if (!e.target.closest('main') || e.target.closest('button:not(.edge),input,select,a')) { if (B.classList.contains('fsrShow')) bars(true); return; }
    if (dn && (Math.abs(e.clientX - dn.x) > 10 || Math.abs(e.clientY - dn.y) > 10 || performance.now() - dn.t > 420)) return;
    e.stopPropagation(); e.preventDefault(); bars(!B.classList.contains('fsrShow'));
  }, true);
  // tools with their own bars need the ordinary screen
  new MutationObserver(function () { if (fsOn() && ['trMode', 'annot', 'memo', 'tajweed', 'ilm'].some(function (c) { return B.classList.contains(c); })) fsSet(false); }).observe(B, { attributes: true, attributeFilter: ['class'] });
  window.nvFsOff = function () { fsSet(false); };

  // where the buttons go: called by the mushaf each time it is laid out
  function place() {
    var rail = B.classList.contains('rail'), box = rail ? $('#mzSide .mzBtns') : $('footer'), nav = $('#trmNav');
    var anchor = mic.parentElement === box ? mic : box.firstElementChild;
    if (find.nextElementSibling !== mean || mean.nextElementSibling !== mic) { box.insertBefore(find, anchor); box.insertBefore(mean, anchor); }
    var after = nav && nav.parentElement === box ? nav : mic.parentElement === box ? mic : mean;
    if (after.nextElementSibling !== hide || hide.nextElementSibling !== more) { after.after(hide); hide.after(more); }
    var ft = $('#mzRail .fsTools');
    if (home.parentElement !== ft) { ft.appendChild(home); ft.appendChild(help); }
    if (rail) { if (fsB.parentElement !== ft) ft.insertBefore(fsB, home); } else if (he && fsB.nextElementSibling !== he) he.before(fsB);
    if (rail) { if (rec.parentElement !== ft) ft.insertBefore(rec, home); } else if (rec.parentElement !== box) box.insertBefore(rec, find);
    state();
  }
  function set(e, t) { if (e.textContent !== t) e.textContent = t; }
  function state() {
    var h = B.classList.contains('hidemode'), tr = B.classList.contains('trMode'), on = mic.classList.contains('on'), ls = B.classList.contains('listenmode'), k = mic.dataset.icon;
    set(hide.querySelector('span'), h ? 'Show words' : 'Hide words'); hide.setAttribute('aria-pressed', h); hide.classList.toggle('on', h);
    mean.classList.toggle('on', tr); mean.setAttribute('aria-pressed', tr);
    set(mt, on ? 'Stop' : ls ? (k === 'pause' ? 'Pause' : 'Play') : mic.classList.contains('starting') || mic.classList.contains('wait') ? 'Wait…' : 'Recite');
    var r = $('#recBtn'), vis = !!r && !r.hidden; if (B.classList.contains('nvRec') !== vis) B.classList.toggle('nvRec', vis);
    if (vis) { var ro = r.classList.contains('on'); rec.classList.toggle('on', ro); set(rec.querySelector('span'), ro ? 'Stop ' + r.querySelector('span').textContent : (B.classList.contains('rail') ? 'Record' : 'Record my voice')); }
  }
  new MutationObserver(state).observe(B, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(state).observe(mic, { attributes: true, attributeFilter: ['class', 'data-icon'] });
  if ($('#recBtn')) new MutationObserver(state).observe($('#recBtn'), { attributes: true, childList: true, subtree: true, characterData: true });

  // ---- More ----
  var sheet = function (id, title) {
    var s = document.createElement('div'); s.className = 'sheet nvS'; s.id = id;
    s.innerHTML = '<div role="dialog" aria-label="' + title + '"><div class="shead"><h2>' + title + '</h2><button class="btn alt" data-close>Close</button></div><div class="nvC"></div></div>';
    s.addEventListener('click', function (e) { if (e.target === s) shut(); }); B.appendChild(s); return s.querySelector('.nvC');
  };
  var MC = sheet('sMore', 'More'), HC = sheet('sHelp', 'What each button does'), acts = [];
  var two = function () { return A.pages() > 1; };
  // tools that use the space beside the open page
  var wide = function (id) { return function () { if (two()) return press(id); if (innerWidth > innerHeight) { A.toggleView(); setTimeout(function () { press(id); }, 500); return; } A.toast('Turn your phone or iPad sideways to use this', 4000); }; };
  window.nvWide = function (id) { wide(id)(); };
  function groups() {
    var L = [
      ['My reading', '', [
        ['mark', 'Bookmarks and notes', function () { press('#bMarks'); }, '', 'Save your place and go back to it'],
        ['plan', 'My plan', function () { press('#bPlan'); }, '', 'Your khatm, revision and memorising, day by day'],
        ['log', 'Reading log', function () { press('#bStats'); }, '', 'How long and how much you have read'],
        [fsOn() ? 'small' : 'full', fsOn() ? 'Exit full screen' : 'Full screen', function () { fsSet(!fsOn()); }, '', 'Only the mushaf. Tap the page to see the buttons again'],
        !$('#bView').hidden && (two() || innerWidth >= 500) ? [two() ? 'one' : 'two', two() ? 'One page' : 'Two pages', A.toggleView, '', 'Show one page or two pages'] : 0]],
      ['Learn', 'g', [
        ['heart', 'Memorise a part', wide('#mmBtn'), '', 'Choose some āyāt, then listen, loop and say them by heart'],
        ['taj', 'Tajweed rules', wide('#tjBtn'), '', 'The rules coloured on the words, with examples'],
        ['book', 'Tafseer', wide('#tfBtn'), $('#tfBtn') && $('#tfBtn').classList.contains('on') ? 'On' : '', 'The explanation, on the page beside it'],
        ['pen', 'Write on the page', wide('#anBtn'), '', 'Pen, highlighter and rubber']]],
      ['Sound and settings', 'p', [
        A.listen() ? ['mic', 'Recite myself', function () { A.setListen(false); }, 'Back to reciting', ''] : ['ear', 'Listen to a reciter', function () { A.setListen(true); A.listenOpen(); }, '', 'Choose a reciter and play any part'],
        ['echo', 'Echo', function () { press('#fxBtn'); }, $('#fxBtn').classList.contains('on') ? 'On' : 'Off', 'Hear your voice with an echo in headphones, and record it'],
        A.league() ? ['cup', 'Class league', A.league(), '', 'Your class and the points'] : 0,
        ['school', 'My madrasah', A.madrasah, '', 'Your class, name and report card', 's'],
        ['set', 'Settings', function () { press('#bSet'); }, '', 'Mushaf, colours, reciter, prayer times and more', 's']]]];
    L.forEach(function (g) { g[2] = g[2].filter(Boolean); }); return L;
  }
  function drawMore() {
    acts = []; MC.innerHTML = groups().map(function (g) {
      return '<section><h3>' + g[0] + '</h3><div class="nvG">' + g[2].map(function (t) { acts.push(t[2]); return '<button class="nvTl' + (t[3] === 'On' ? ' on' : '') + '" data-i="' + (acts.length - 1) + '"><span class="nvI ' + (t[5] || g[1]) + '">' + ic(t[0]) + '</span><span>' + t[1] + (t[3] ? '<small>' + t[3] + '</small>' : '') + '</span></button>'; }).join('') + '</div></section>'; }).join('');
  }
  MC.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; shut(); acts[+b.dataset.i](); setTimeout(state, 50); });
  // ---- Help: the same buttons, each with a line saying what it does ----
  function drawHelp() {
    var row = function (n, c, t, d) { return '<li><span class="nvI ' + c + '">' + ic(n) + '</span><div><b>' + t + '</b><span class="d">' + d + '</span></div></li>'; };
    HC.innerHTML = '<h3>On the screen</h3><ul class="nvH">' + row('mic', 'a', 'Recite', 'Read out loud and it follows you. Tap Stop when you finish. Hold it down to switch to listening') +
      row('find', 'k', 'Find', 'Go to any surah, juz or page') + row('mean', 'k', 'Meaning', 'The meaning of each āyah. Tap it again to close') +
      row('eye', 'k', 'Hide words', 'Say the page by heart. Each word appears as you say it. Hold the button for a quick look') +
      row('full', 'k', 'Full screen', 'Only the mushaf. Tap the page to see the buttons, then Exit') +
      row('home', 'k', 'Home', 'The Qur\u2019an\u2019s home page. From there, Menu takes you to the Qaaidah, duaas and games') + row('swipe', 'k', 'Turn the page', 'Swipe the page, or tap its edge') + row('word', 'k', 'Start from any word', 'Tap the word, then tap Recite') + '</ul>' +
      groups().map(function (g) { return '<h3>In More: ' + g[0] + '</h3><ul class="nvH">' + g[2].map(function (t) { return t[4] ? row(t[0], t[5] || g[1], t[1], t[4]) : ''; }).join('') + '</ul>'; }).join('');
  }
  // short messages sit just above the bottom bar, not over it
  try { new ResizeObserver(function () { B.style.setProperty('--nvF', $('footer').offsetHeight + 'px'); }).observe($('footer')); } catch (e) {}
  B.classList.add('nv'); window.nvPlace = place; place();
};
