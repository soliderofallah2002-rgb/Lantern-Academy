// As-Suffa Maktab's details, used by both SchoolTilaawah and Fruitful Deeds (fruitful-deeds/).
// This is the only file to change when something about the school changes.
window.SCHOOL = {
  name: 'As-Suffa Maktab',
  formerNames: ['Lantern Academy', 'Assuffa Institute', 'As-Suffa Institute'],             // the school's record in the database may still have this name: keep it here so its classes are found
  logo: 'img/school-logo.png',                  // the school's logo (dark letters, for light backgrounds)
  logoLight: 'img/school-logo-white.png',       // the same with white letters, for dark backgrounds
  logoSince: 1798215999000,                     // a logo saved in the database before this moment is the old one: not used. One uploaded later is.
  headName: '',                                 // name on certificates until the owner types it in Fruitful Deeds
  ownerName: 'The owner',                       // shown on the Super admin page
  ownerHash: '424e441a6928218045ebb59c3e9ae6eeb68576b6bffd585615dea55b0a2d2867',   // SHA-256 of the owner's email (so the address itself is not published)
  firebase: { apiKey: 'AIzaSyCy7zNfaAnWmtuNMMXWxjeg5DYXQp9rsb4', authDomain: 'lantern-academy-b27c1.firebaseapp.com', projectId: 'lantern-academy-b27c1', storageBucket: 'lantern-academy-b27c1.firebasestorage.app', messagingSenderId: '413537557877', appId: '1:413537557877:web:e905b9a5f00244a9a6873c' },   // As-Suffa Maktab's OWN Firebase project (its id keeps the old name: ids can't be changed)
  tracker: true,                                // Fruitful Deeds is in use, in the same Firebase project: one teacher login for both
  sync: null,                                   // null = people use the login the school gave them to sync their devices
  site: ''                                      // the website's address, ending in / (needed by the Android app)
};

// ---------- stamps: every class has its teacher's stamp ----------
// The owner can choose another stamp for a class in Fruitful Deeds (Admin → Classes); until then a class named in "classStamps" has the
// stamp given here (names are compared without spaces, "&" or "and"), and every other class has the first stamp of the list.
window.SCHOOL.stamps = {
  hasan: { n: 'Ustaadh Hasan', f: 'img/stamp.png?v=2' },
  ahmadullah: { n: 'Ustaadh Ahmadullah', f: 'img/stamp-ahmadullah.png?v=2' }
};
window.SCHOOL.classStamps = { year56: 'ahmadullah' };
// the stamp a class has by its name alone ('' = none of its own)
window.SCHOOL.stampByName = function (name) { return window.SCHOOL.classStamps[String(name || '').toLowerCase().replace(/\band\b/g, '').replace(/[^a-z0-9]/g, '')] || ''; };
// where the picture is (from the top of the website), or the picture itself when it was uploaded; chosen = what the owner chose for the class
window.SCHOOL.stampFile = function (name, chosen, other) {
  var S = window.SCHOOL.stamps; if (/^data:image\/png;base64,/.test(chosen || '')) return chosen;
  var k = S[chosen] ? chosen : window.SCHOOL.stampByName(name); return k ? S[k].f : other || S.hasan.f;
};
// the stamp for the pupil using this device (their class's)
window.SCHOOL.myStamp = function () {
  var J = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, c = J('la.cls'), t = J('la.clsStamp');
  return window.SCHOOL.stampFile(c.cid ? c.cname : '', c.cid && t.cid === c.cid ? t.s : '', J('la.schLook').stamp);
};
