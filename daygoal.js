/* Daily reading goals (school web app, pupils and teachers): fireworks when a child or teacher reaches 15 minutes of reading in a day, a bigger show for
   30 minutes and the biggest for an hour (Qur'an, Qaaidah and Bridge added together). They play when the child finishes:
   on going back to the menu, on coming back to the app after leaving it, or — if the app was closed — the next time it opens. */
(function () {
  var TIERS = [[7200, 'hero', '2 hours', 'ساعتان'], [3600, 'juz', '1 hour', 'ساعة كاملة'], [1800, 'surah', '30 minutes', '٣٠ دقيقة'], [900, 'plan', '15 minutes', '١٥ دقيقة']];
  function J(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fmt(s) { var m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : ''); }
  var busy = false;
  function check() {
    if (busy || !window.Celebrate || document.hidden || document.body.classList.contains('celebrating')) return;
    var o = J('la.opt') || {}; if (!o.role) return;   // pupils and teachers alike
    var L = J('la.log') || {}, seen = J('la.dayGoal') || {};
    var days = [day(0), day(-1)];
    for (var i = 0; i < days.length; i++) {
      var k = days[i], t = (L[k] && L[k].t) || 0, tier = null;
      for (var j = 0; j < TIERS.length; j++) if (t >= TIERS[j][0]) { tier = TIERS[j]; break; }
      if (!tier || (seen[k] || 0) >= tier[0]) continue;
      seen[k] = tier[0];
      Object.keys(seen).sort().slice(0, -7).forEach(function (x) { delete seen[x]; });
      try { localStorage.setItem('la.dayGoal', JSON.stringify(seen)); } catch (e) {}
      var nm = (o.student || (o.role === 'teacher' ? J('la.tchName') : '') || '').trim(), when = i ? 'yesterday' : 'today';
      busy = true;
      window.Celebrate.show(tier[1], { name: nm, ar: tier[3], arFont: "system-ui,'Segoe UI',Roboto,sans-serif", big: tier[3],
        top: (tier[0] >= 7200 ? 'Two hours' : tier[0] >= 3600 ? 'An hour' : tier[2]) + ' of reading ' + when + (nm ? ' – Masha’Allah, ' + nm + '!' : ' – Masha’Allah!'),
        title: tier[2] + ' of reading ' + when + '!', line: 'You read for ' + fmt(t) + ' ' + when + '. Keep it up every day!',
        onClose: function () { busy = false; } });
      return;
    }
  }
  function soon(ms) { setTimeout(check, ms || 400); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#bHub')) soon(600); }, true);   // back to the menu from the Qur'an
  document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(800); });
  addEventListener('pageshow', function () { soon(2500); });                                               // opening the app, or back from the Qaaidah / Bridge
  window.dayGoalCheck = check;
  // today's show again (from the league) — only today's, and only once it has been earned
  function todayTier() { var L = J('la.log') || {}, t = (L[day(0)] && L[day(0)].t) || 0; for (var j = 0; j < TIERS.length; j++) if (t >= TIERS[j][0]) return { tier: TIERS[j], t: t }; return null; }
  function replayed() { try { return localStorage.getItem('la.fwRe') === day(0); } catch (e) { return false; } }   // once a day only
  window.dayGoalToday = function () { var x = todayTier(); return x && !replayed() ? x.tier[2] : ''; };
  window.dayGoalReplay = function () {
    var x = todayTier(); if (!x || busy || !window.Celebrate || replayed()) return false;
    try { localStorage.setItem('la.fwRe', day(0)); } catch (e) {}
    var o = J('la.opt') || {}, nm = (o.student || (o.role === 'teacher' ? J('la.tchName') : '') || '').trim(), tier = x.tier;
    busy = true;
    window.Celebrate.show(tier[1], { name: nm, ar: tier[3], arFont: "system-ui,'Segoe UI',Roboto,sans-serif", big: tier[3],
      top: (tier[0] >= 7200 ? 'Two hours' : tier[0] >= 3600 ? 'An hour' : tier[2]) + ' of reading today' + (nm ? ' – Masha’Allah, ' + nm + '!' : ' – Masha’Allah!'),
      title: tier[2] + ' of reading today!', line: 'You read for ' + fmt(x.t) + ' today. Keep it up every day!', onClose: function () { busy = false; } });
    return true;
  };
})();
