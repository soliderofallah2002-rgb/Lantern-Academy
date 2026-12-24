/* What the school sets online for everybody (no sign-in needed): the lettering of the Qaaidah and Bridge, and the owner's own recordings.
   One small record (appcfg/pub) is read when a Qaaidah, Bridge or Arabic page opens; the list of recordings only when it has changed. */
(function () {
  var F = (window.SCHOOL || {}).firebase || {}, on = !!(F.apiKey && F.projectId), cbs = [];
  var J = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  // a pupil's own lettering, chosen on their page in Fruitful Deeds ('u' = Uthmani / 15-line, 'i' = IndoPak): it comes before the school's setting
  var own = function () { return (J('la.cls', {}).cid && J('la.passes', {}).qf) || ''; }, QF = own();
  var C = J('la.live', {}), blobs = {}, asked = {};   // { ip: 1, rv: time of the newest recording, x: { qd: {key: time}, br: {}, ar: {} } }
  var url = function (p) { return 'https://firestore.googleapis.com/v1/projects/' + F.projectId + '/databases/(default)/documents/' + p + '?key=' + F.apiKey; };
  var get = function (p) { return fetch(url(p)).then(function (r) { if (r.status === 404) return {}; if (!r.ok) throw new Error('live ' + r.status); return r.json(); }).then(function (d) { var o = {}, f = d.fields || {}; for (var k in f) o[k] = 'integerValue' in f[k] ? +f[k].integerValue : 'doubleValue' in f[k] ? f[k].doubleValue : f[k].stringValue; return o; }); };
  var sw = function () { return !!(navigator.serviceWorker && navigator.serviceWorker.controller); };
  var Live = window.Live = {
    get ip() { return QF ? QF === 'i' : C.ip === 1; },
    at: function (b, k) { return (((C.x || {})[b]) || {})[k] || 0; },
    // the address to play: the owner's recording if there is one (the page's worker fetches it once and keeps it), else the usual file
    src: function (b, k, file) {
      var t = Live.at(b, k); if (!t) return file; var id = b + '_' + k;
      if (sw()) return file + '?lr=' + t + '&id=' + id;
      if (blobs[id + t]) return blobs[id + t];
      Live.fetch(b, k); return file;
    },
    fetch: function (b, k) { var t = Live.at(b, k), id = b + '_' + k; if (!t || asked[id + t]) return asked[id + t]; 
      var name = location.origin + '/live-rec/' + id + '?t=' + t, box = window.caches ? caches.open('lantern-tilaawah-audio').catch(function () {}) : Promise.resolve();
      return asked[id + t] = box.then(function (c) { return (c ? c.match(name) : Promise.resolve()).then(function (hit) { if (hit) return hit.blob(); return get('rec/' + id).then(function (d) { if (!d.a) return; var s = atob(d.a), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); var b = new Blob([u], { type: 'audio/mpeg' }); if (c) c.put(name, new Response(b)).catch(function () {}); return b; }); }); })
        .then(function (b) { if (b) blobs[id + t] = URL.createObjectURL(b); }).catch(function () { delete asked[id + t]; }); },
    // where there is no page worker (the Android app): get this book's replaced sounds ready as it opens
    ready: function (b) { if (sw()) return; var L = Object.keys((C.x || {})[b] || {}), next = function () { var k = L.shift(); if (k) Live.fetch(b, k).then(next, next); }; for (var i = 0; i < 4; i++) next(); },
    // the lettering was changed since this device last looked: open the page again in the new one (only if the device can remember it)
    reload: function () { if ((J('la.live', {}).ip === 1) === (C.ip === 1)) location.reload(); },
    on: function (f) { cbs.push(f); },
    // the owner has just recorded these (t = when) or put the original back (t = 0): use it on this page straight away
    set: function (ids, t) { ids.forEach(function (i) { var b = i.slice(0, 2), k = i.slice(3); C.x = C.x || {}; C.x[b] = C.x[b] || {}; if (t) C.x[b][k] = t; else delete C.x[b][k]; }); put('la.live', C); cbs.forEach(function (f) { f(false); }); }
  };
  if (!on) return;
  get('appcfg/pub').then(function (d) {
    var ip = d.font === 'indopak' ? 1 : 0, ch = !QF && (C.ip || 0) !== ip, rv = d.rv || 0;
    C.ip = ip;
    if (rv === (C.rv || 0)) { put('la.live', C); if (ch) cbs.forEach(function (f) { f(true); }); return; }
    return Promise.all(['qd', 'br', 'ar', 'du'].map(function (b) { return get('recidx/' + b); })).then(function (r) {
      C.x = {}; ['qd', 'br', 'ar', 'du'].forEach(function (b, i) { try { C.x[b] = JSON.parse(r[i].j || '{}'); } catch (e) { C.x[b] = {}; } });
      C.rv = rv; put('la.live', C); cbs.forEach(function (f) { f(ch); });
    });
  }).catch(function () {});
})();
