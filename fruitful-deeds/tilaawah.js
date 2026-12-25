/* SchoolTilaawah reading time → Fruitful Deeds points (20 points an hour), after a teacher approves them.
   The pupils' reading minutes come from the SchoolTilaawah database (the same Firebase project), read with
   the login the teacher already has here. What has been approved is kept on each tracker pupil (d.tl), so nothing
   is counted twice. SchoolTilaawah keeps each pupil's minutes for this week and last week, so approve at least
   once a fortnight. */
(() => {
  const TL = { apiKey: window.SCHOOL.firebase.apiKey, projectId: window.SCHOOL.firebase.projectId, school: window.SCHOOL.name };
  const AUTH = 'https://identitytoolkit.googleapis.com/v1', TOK = 'https://securetoken.googleapis.com/v1', FS = 'https://firestore.googleapis.com/v1';
  const DOCS = () => `${FS}/projects/${TL.projectId}/databases/(default)/documents`;
  const PTS_HR = 20, MIN_PER_PT = 60 / PTS_HR;   // 20 points an hour = 1 point for every 3 minutes
  const KEY = 'lfd.tilaawah';
  const A = () => window.APP;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const hm = (m) => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h ${r} min` : `${r} min`; };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  const nid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  // ---------- SchoolTilaawah sign-in (kept on this device) ----------
  let S = null; try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
  const saveS = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { } };
  const errText = (j) => {
    const m = String(j?.error?.message || 'Could not connect: check the internet.'), c = m.split(/[ :]/)[0];
    return ({ INVALID_LOGIN_CREDENTIALS: 'Wrong email or password.', EMAIL_NOT_FOUND: 'No SchoolTilaawah teacher account with that email.', INVALID_PASSWORD: 'Wrong password.',
      TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries: wait a little and try again.', INVALID_REFRESH_TOKEN: 'Please sign in again.', TOKEN_EXPIRED: 'Please sign in again.',
      USER_DISABLED: 'This account has been switched off.', PERMISSION_DENIED: 'Not allowed: ask the owner to check your teacher login.' })[c] || m;
  };
  async function post(url, body, form) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? body : JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(errText(j)); return j;
  }
  function keep(j) {
    S = { email: j.email || S?.email, uid: j.localId || j.user_id || S?.uid, id: j.idToken || j.id_token, rt: j.refreshToken || j.refresh_token, exp: Date.now() + (+(j.expiresIn || j.expires_in || 3600) - 120) * 1000 };
    saveS();
  }
  // one login: whoever is signed in to Fruitful Deeds is signed in to SchoolTilaawah too
  function auto() { const u = A()?.fb?.auth?.currentUser; if (!u) { if (S) { S = null; saveS(); } return; } if (S?.uid !== u.uid || !S.rt) { S = { email: u.email, uid: u.uid, id: '', rt: u.refreshToken, exp: 0 }; saveS(); } }
  setInterval(auto, 1500);
  async function token() {
    auto();
    if (!S?.rt) throw new Error('signin');
    if (!S.id || Date.now() > S.exp) {
      try { keep(await post(`${TOK}/token?key=${TL.apiKey}`, 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(S.rt), 1)); }
      catch (e) { if (/sign in again|switched off/i.test(e.message)) { S = null; saveS(); throw new Error('signin'); } throw e; }
    }
    return S.id;
  }
  async function fs(method, path, body, q = '') {
    const r = await fetch(DOCS() + path + q, { method, headers: { Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(errText(j)); e.code = r.status; throw e; } return j;
  }
  const val = (v) => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? +v.doubleValue : 'booleanValue' in v ? v.booleanValue : null;
  const obj = (d) => { const o = { id: d.name.split('/').pop() }; for (const k in d.fields || {}) o[k] = val(d.fields[k]); return o; };
  async function list(path) { const out = []; let pt = ''; do { const j = await fs('GET', path, null, '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : '')); out.push(...(j.documents || []).map(obj)); pt = j.nextPageToken; } while (pt); return out; }

  // every SchoolTilaawah pupil in the madrasah, with their reading minutes by week
  // As-Suffa Institute in SchoolTilaawah, found the same way the app finds it: the teacher's own madrasah, the madrasah of the
  // teacher's classes, or any madrasah called As-Suffa Institute. If there is more than one copy, all their classes are shown.
  const nk = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9]/g, ''), isOurs = (n) => [TL.school, ...(window.SCHOOL.formerNames || ['Lantern Academy'])].some((x) => nk(n).includes(nk(x)));   // (or its name from before it changed)
  const SCH = { v: null, at: 0 };
  async function findSchool(force) {
    if (!force && SCH.v && Date.now() - SCH.at < 300000) return SCH.v;
    await token();
    const uid = S?.uid, mine = uid ? { fieldFilter: { field: { fieldPath: 'owner' }, op: 'EQUAL', value: { stringValue: uid } } } : null;
    const run = async (sq) => { try { const r = await fs('POST', ':runQuery', { structuredQuery: sq }); return (Array.isArray(r) ? r : []).filter((x) => x.document).map((x) => obj(x.document)); } catch (e) { if (e.message === 'signin' || e.code === 401) throw e; return []; } };
    const [owned, myCls, scan] = await Promise.all([mine ? run({ from: [{ collectionId: 'schools' }], where: mine }) : [], mine ? run({ from: [{ collectionId: 'tclasses' }], where: mine }) : [], run({ from: [{ collectionId: 'schools' }], limit: 50 })]);
    const sch = new Map(); for (const x of [...owned, ...scan]) if (isOurs(x.name)) sch.set(x.id, x);
    for (const id of new Set(myCls.map((c) => c.school).filter(Boolean))) if (!sch.has(id)) { try { const x = obj(await fs('GET', `/schools/${id}`)); if (isOurs(x.name)) sch.set(id, x); } catch (e) { } }
    if (!sch.size) throw new Error(`${TL.school} is not set up in SchoolTilaawah yet: the owner needs to open SchoolTilaawah and sign in as a teacher once.`);
    const classes = new Map();
    await Promise.all([...sch.values()].map(async (x) => { let cs = []; try { cs = await list(`/schools/${x.id}/classes`); } catch (e) { } for (const c of cs) if (!classes.has(c.id)) classes.set(c.id, { ...c, sid: x.id }); }));
    for (const c of myCls) if (sch.has(c.school) && !classes.has(c.id)) classes.set(c.id, { id: c.id, name: c.name, teacher: c.teacher, sid: c.school });
    for (const c of myCls) if (classes.has(c.id) && c.fd) classes.get(c.id).fd = c.fd;   // classes imported from this tracker remember which class they came from   // your own classes, even if not listed yet
    const main = owned.find((x) => isOurs(x.name)) || [...sch.values()].find((x) => isOurs(x.name)) || [...sch.values()][0];
    SCH.v = { ...main, classes: [...classes.values()].sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))) }; SCH.at = Date.now();
    return SCH.v;
  }

  async function readPupils(all) {
    // the Ex-Students group is left out of the reading approval
    const cls = (await findSchool()).classes.filter((c) => all || !/^\s*ex[\s-]*(students?|pupils?)\b/i.test(c.name || '')), out = [];
    await Promise.all(cls.map(async (c) => {
      let kids = []; try { kids = await list(`/tclasses/${c.id}/students`); } catch (e) { return; }
      for (const k of kids) {
        const wk = {}; if (k.w) wk[k.w] = k.wrd || 0; if (k.pw && !(k.pw in wk)) wk[k.pw] = k.pwrd || 0;
        if (k.teacher) continue;
        // how much of each week was the Audio Qaaidah (wqd) or the Bridge to Quraan (wbr): it is already inside the week's total
        const wq = {}, wb = {}; if (k.w) { wq[k.w] = k.wqd || 0; wb[k.w] = k.wbr || 0; } if (k.pw && !(k.pw in wq)) { wq[k.pw] = k.pwqd || 0; wb[k.pw] = k.pwbr || 0; }
        let gm = null; try { gm = k.gm ? JSON.parse(k.gm) : null; } catch (e) { }
        let lq = null, tm = null; try { lq = k.lq ? JSON.parse(k.lq) : null; } catch (e) { } try { tm = k.tm ? JSON.parse(k.tm) : null; } catch (e) { }
        out.push({ lq, tm, gm, src: c.id + '/' + k.id, name: k.name || '', cls: c.name || '', wk, wq, wb, up: k.up || 0, fd: k.fd || (String(k.id).startsWith('F') ? String(k.id).slice(1) : '') });
      }
    }));
    return out.sort((a, b) => a.cls.localeCompare(b.cls) || a.name.localeCompare(b.name));
  }

  // ---------- what is still to approve ----------
  const pendingOf = (st, tp) => { const ap = tp?.tl?.ap || {}; let n = 0; for (const w in st.wk) n += Math.max(0, st.wk[w] - (ap[w] || 0)); return n; };
  // the time waiting for approval, split into Qur'an, Audio Qaaidah and Bridge to Quraan (one approval covers all three)
  const KINDS = [['qd', 'wq', 'aq', 'the Audio Qaaidah', '🔤'], ['br', 'wb', 'ab', 'the Bridge to Quraan', '🌉']];
  function splitOf(st, tp) {
    const tot = pendingOf(st, tp), tl = tp?.tl || {}, o = { tot }; let left = tot;
    for (const [k, wf, af] of KINDS) { const ap = tl[af] || {}; let n = 0; for (const w in (st[wf] || {})) n += Math.max(0, (st[wf][w] || 0) - (ap[w] || 0)); o[k] = Math.min(n, left); left -= o[k]; }
    o.qr = left; return o;
  }
  const splitTxt = (x) => (x.qd || x.br) ? `<br><span class="muted" style="font-size:.86em">${[x.qr ? `Qur'an ${hm(x.qr)}` : '', x.qd ? `Qaaidah ${hm(x.qd)}` : '', x.br ? `Bridge ${hm(x.br)}` : ''].filter(Boolean).join(' · ')}</span>` : '';
  // the tracker pupil linked to a SchoolTilaawah pupil: a saved link first, then the same full name, then a first name only one pupil has
  function matchAll(sts, tps) {
    // links to SchoolTilaawah pupils who no longer exist (a deleted class) are dropped, so those pupils link again
    const live = new Set(sts.map((st) => st.src)), byId = new Map(tps.map((p) => [p.id, p]));
    const bySrc = new Map(tps.filter((p) => p.tl?.src && live.has(p.tl.src)).map((p) => [p.tl.src, p]));
    const full = new Map(), first = new Map();
    for (const p of tps) { const f = norm(`${p.first} ${p.last}`), fn = norm(p.first); full.set(f, full.has(f) ? null : p); first.set(fn, first.has(fn) ? null : p); }
    const used = new Set([...bySrc.values()].map((p) => p.id));
    for (const st of sts) {
      if (bySrc.has(st.src)) { st.tp = bySrc.get(st.src); st.linked = true; continue; }
      const n = norm(st.name), t = n.split(' ');
      let c = (st.fd && byId.get(st.fd)) || full.get(n) || first.get(n) || null;   // imported from this tracker first   // "Aisha Khan" or just "Aisha"
      if (!c && t.length > 1) { const f = first.get(t[0]); if (f && norm(f.last).startsWith(t[t.length - 1])) c = f; }   // "Aisha K"
      if (c && !used.has(c.id)) { st.tp = c; used.add(c.id); }
    }
  }

  async function approve(st, give) {
    const app = A(), tp = st.tp; if (!tp) return;
    const mins = pendingOf(st, tp), pts = give ? Math.floor(mins / MIN_PER_PT) : 0, use = give ? pts * MIN_PER_PT : mins;   // leftover minutes (under 3) wait for next time
    const weeks = Object.keys(st.wk).sort(), sp = splitOf(st, tp);
    // the points are given separately for the Qaaidah, the Bridge and the Qur'an, so the pupil's record shows what they read
    const pq = give ? Math.floor(sp.qd / MIN_PER_PT) : 0, pb = give ? Math.floor(sp.br / MIN_PER_PT) : 0, pr = pts - pq - pb;
    const entries = [[pr, sp.qr || (use - sp.qd - sp.br), 'Reading Qur\'an in SchoolTilaawah', '📖'], [pq, sp.qd, 'Reading the Audio Qaaidah in SchoolTilaawah', '🔤'], [pb, sp.br, 'Reading the Bridge to Quraan in SchoolTilaawah', '🌉']];
    const mark = (tl) => {
      tl.ap = tl.ap || {};
      let left = use; for (const w of weeks) { const a = Math.min(left, Math.max(0, st.wk[w] - (tl.ap[w] || 0))); tl.ap[w] = (tl.ap[w] || 0) + a; left -= a; }
      for (const [k, wf, af] of KINDS) { tl[af] = tl[af] || {}; let left2 = sp[k]; for (const w of Object.keys(st[wf] || {}).sort()) { const a = Math.min(left2, Math.max(0, (st[wf][w] || 0) - (tl[af][w] || 0))); tl[af][w] = (tl[af][w] || 0) + a; left2 -= a; } }
      for (const f of ['ap', 'aq', 'ab']) if (tl[f]) for (const w of Object.keys(tl[f]).sort().slice(0, -6)) delete tl[f][w];   // only the last few weeks are needed
    };
    await app.mutate(tp.id, (d) => {
      const tl = d.tl = d.tl && d.tl.src === st.src ? d.tl : { src: st.src, ap: {} }; mark(tl);
      if (pts > 0) { d.log = d.log || []; for (const [v, m, r, e] of entries) if (v > 0) d.log.push({ i: nid(), t: Date.now(), v, r: `${r} (${hm(m)})`, e, k: 'ind', by: app.me?.name || 'Teacher' }); }
    });
    tp.tl = tp.tl && tp.tl.src === st.src ? tp.tl : { src: st.src, ap: {} };   // (local copy for the list)
    mark(tp.tl);
    return pts;
  }
  async function link(st, tps, pid) {
    const app = A(), old = tps.find((p) => p.tl?.src === st.src);
    if (old && old.id !== pid) { await app.mutate(old.id, (d) => { if (d.tl?.src === st.src) delete d.tl; }); delete old.tl; }
    const tp = tps.find((p) => p.id === pid); st.tp = tp || null; st.linked = !!tp;
    if (tp && tp.tl?.src !== st.src) {
      // a new link starts from now: reading before it was linked can still be approved
      await app.mutate(tp.id, (d) => { d.tl = { src: st.src, ap: {} }; }); tp.tl = { src: st.src, ap: {} };
    }
  }

  // ---------- the window ----------
  async function signInBox(msg) {
    const r = await A().dialog(`<h2>📖 Reading in SchoolTilaawah</h2>
      <p>Sign in with your <b>SchoolTilaawah teacher account</b> (the same login as here) to see how long each pupil has read in the app. Every hour earns ${PTS_HR} points once you approve it.</p>
      ${msg ? `<p class="neg"><b>${esc(msg)}</b></p>` : ''}
      <label>Email<br><input name="em" type="email" autocomplete="username" value="${esc(S?.email || '')}" style="width:100%"></label><br><br>
      <label>Password<br><input name="pw" type="password" autocomplete="current-password" style="width:100%"></label>
      <div class="row" style="margin-top:14px"><button class="btn p" data-v="in">Sign in</button><button class="btn" data-v="x">Cancel</button></div>`);
    if (r.v !== 'in') return false;
    try { keep(await post(`${AUTH}/accounts:signInWithPassword?key=${TL.apiKey}`, { email: r.form.em.trim(), password: r.form.pw, returnSecureToken: true })); return true; }
    catch (e) { return signInBox(e.message); }
  }
  // Arabic & Islamic Studies points earned in SchoolTilaawah since the last approval
  const quizOf = (st, tp) => tp ? Math.max(0, ((st.lq && st.lq.p) || 0) - ((tp.lqA || {})[st.src] || 0)) : 0;
  async function approveQuiz(st, give) {
    const app = A(), tp = st.tp; if (!tp) return 0; const now = (st.lq && st.lq.p) || 0;
    let a = 0; await app.mutate(tp.id, (d) => { d.lqA = d.lqA || {}; a = Math.max(0, now - (d.lqA[st.src] || 0)); d.lqA[st.src] = now;
      if (give && a > 0) { d.log = d.log || []; const s2 = (st.lq && st.lq.s) || {}; d.log.push({ i: nid(), t: Date.now(), v: a, r: `Arabic & Islamic Studies in SchoolTilaawah (${a} right answer${a === 1 ? '' : 's'})`, e: '📚', k: 'ind', by: app.me?.name || 'Teacher' }); } });
    tp.lqA = { ...(tp.lqA || {}), [st.src]: now }; return give ? a : 0;
  }
  // Qur'an games: 1 point for every 5 right answers since the last approval (what is left over, under 5, waits for next time)
  const PER_GAME_PT = 5;
  const gamesNew = (st, tp) => tp ? Math.max(0, ((st.gm && st.gm.r) || 0) - ((tp.gmA || {})[st.src] || 0)) : 0;
  const gamesPts = (st, tp) => Math.floor(gamesNew(st, tp) / PER_GAME_PT);
  async function approveGames(st, give) {
    const app = A(), tp = st.tp; if (!tp) return 0; const now = (st.gm && st.gm.r) || 0; let pts = 0, mark = 0;
    await app.mutate(tp.id, (d) => { d.gmA = d.gmA || {}; const was = d.gmA[st.src] || 0; pts = Math.floor(Math.max(0, now - was) / PER_GAME_PT); mark = d.gmA[st.src] = give ? was + pts * PER_GAME_PT : Math.max(was, now);
      if (give && pts > 0) { d.log = d.log || []; d.log.push({ i: nid(), t: Date.now(), v: pts, r: `Qur'an games in SchoolTilaawah (${pts * PER_GAME_PT} right answers)`, e: '🎮', k: 'ind', by: app.me?.name || 'Teacher' }); } });
    tp.gmA = { ...(tp.gmA || {}), [st.src]: mark }; return give ? pts : 0;
  }
  async function open() {
    const app = A(); if (!app?.db) return;
    if (!S?.rt && !await signInBox()) return;
    app.toast('Getting the reading times…', 6000);
    let sts, tps;
    try { [sts, tps] = await Promise.all([readPupils(), app.db.collection('pupils').get().then((s) => s.docs.map((d) => ({ id: d.id, ...d.data() })))]); }
    catch (e) { if (e.message === 'signin' || e.code === 401 || e.code === 403) { S = null; saveS(); if (await signInBox(e.code === 403 ? errText({ error: { message: 'PERMISSION_DENIED' } }) : '')) return open(); return; } app.toast(e.message, 5000); return; }
    tps.sort((a, b) => `${a.first} ${a.last}`.localeCompare(`${b.first} ${b.last}`));
    matchAll(sts, tps);
    const clsName = (p) => (app.classes?.[p.cid]?.name) || '';
    const opts = (st) => `<option value="">Not linked</option>` + tps.map((p) => `<option value="${esc(p.id)}"${st.tp?.id === p.id ? ' selected' : ''}>${esc(`${p.first} ${p.last}`.trim())}${clsName(p) ? ' · ' + esc(clsName(p)) : ''}</option>`).join('');
    let showAll = false;
    const rows = () => {
      const vis = sts.filter((st) => showAll || pendingOf(st, st.tp) > 0 || quizOf(st, st.tp) > 0 || gamesPts(st, st.tp) > 0);
      return vis.map((st) => {
        const i = sts.indexOf(st), m = pendingOf(st, st.tp), pts = Math.floor(m / MIN_PER_PT), sp = m ? splitOf(st, st.tp) : {}, q = quizOf(st, st.tp), gp = gamesPts(st, st.tp);
        return `<tr data-i="${i}"><td><b>${esc(st.name)}</b><br><span class="muted">${esc(st.cls)}</span></td>
          <td>${m ? `<b>${hm(m)}</b>${splitTxt(sp)}` : '<span class="muted">nothing new</span>'}</td><td><b style="color:#1faa59">${pts ? '+' + pts : ''}</b></td><td>${q ? `<b style="color:#19528e">+${q}</b><br><span class="muted">${(() => { const S2 = (st.lq && st.lq.s) || {}; return `🔤 ${(S2.ar || {}).p || 0} · 🕌 ${(S2.is || {}).p || 0} in all`; })()}</span>` : ''}</td><td>${gp ? `<b style="color:#c2410c">+${gp}</b><br><span class="muted">🎮 ${gamesNew(st, st.tp)} right</span>` : ''}</td>
          <td><select data-l="${i}" style="max-width:190px">${opts(st)}</select>${st.tp && !st.linked ? '<br><span class="muted">matched by name</span>' : ''}</td>
          <td style="white-space:nowrap">${st.tp && (m || q || gp) ? `<button class="btn sm p" data-ok="${i}"${pts || q || gp ? '' : ' disabled title="Under 3 minutes: it waits for more reading"'}>Approve</button> <button class="btn sm r" data-no="${i}">Don't approve</button>` : ''}</td></tr>`;
      }).join('') || `<tr><td colspan="7" class="muted">No reading, quiz or games points waiting for approval.</td></tr>`;
    };
    await app.dialog(`<h2>📖 Reading in SchoolTilaawah</h2>
      <p class="muted">Time read in the SchoolTilaawah app since it was last approved: the Qur'an, the Audio Qaaidah and the Bridge to Quraan together, with the Qaaidah and Bridge shown underneath. One approval covers all of a pupil's reading. Every hour is worth ${PTS_HR} points (1 point for every 3 minutes). Arabic and Islamic Studies points (one for each right answer) and Qur'an games points (one for every ${PER_GAME_PT} right answers) also wait here for your approval. Approve, or don't approve, each pupil's time. SchoolTilaawah keeps the last two weeks, so approve at least once a fortnight.</p>
      <div class="row" style="gap:8px;margin-bottom:8px"><button class="btn sm p" id="tlAll">Approve everyone shown</button><button class="btn sm" id="tlTp" title="Release Arabic, Islamic Studies, Tajweed and Duaas to a class">📚 Release lessons to class</button><button class="btn sm" id="tlPs" title="Send every pupil's passes, comments and stamps to SchoolTilaawah now">📤 Send stamps & passes</button><label class="sw"><input type="checkbox" id="tlShow"> Show pupils with nothing new</label><span class="grow"></span><span class="muted">${esc(S?.email || '')}</span></div>
      <div style="max-height:60vh;overflow:auto"><table class="stack"><thead><tr><th>SchoolTilaawah pupil</th><th>Time read</th><th>Points</th><th title="Arabic and Islamic Studies points (one for each right answer) since the last approval">Arabic & IS</th><th title="One point for every 5 right answers in the Qur'an Games since the last approval">Qur'an games</th><th>Fruitful Deeds pupil</th><th></th></tr></thead><tbody id="tlRows">${rows()}</tbody></table></div>
      <div class="row" style="margin-top:12px"><button class="btn" data-v="x">Close</button></div>`, (d, close) => {
      { const bx = d.querySelector('#tlRows').closest('dialog, .dlg, .modal') || d; bx.style.width = 'min(94vw, 960px)'; bx.style.maxWidth = 'none'; }   // room for every column
      const redraw = () => { d.querySelector('#tlRows').innerHTML = rows(); };
      d.addEventListener('change', async (e) => {
        if (e.target.id === 'tlShow') { showAll = e.target.checked; return redraw(); }
        const l = e.target.dataset.l; if (l == null) return;
        await link(sts[+l], tps, e.target.value); redraw();
      });
      d.addEventListener('click', async (e) => {
        const ok = e.target.closest('[data-ok]'), no = e.target.closest('[data-no]');
        if (ok || no) { e.stopPropagation(); const st = sts[+(ok || no).dataset[ok ? 'ok' : 'no']]; (ok || no).disabled = true;
          if (!st.linked) await link(st, tps, st.tp.id);
          const p = pendingOf(st, st.tp) ? await approve(st, !!ok) || 0 : 0, qq = quizOf(st, st.tp) ? await approveQuiz(st, !!ok) : 0, gg = gamesPts(st, st.tp) ? await approveGames(st, !!ok) : 0;
          app.toast(ok ? `+${p + qq + gg} points for ${st.tp.first}${qq || gg ? ` (${[qq ? `${qq} for Arabic & Islamic Studies` : '', gg ? `${gg} for Qur'an games` : ''].filter(Boolean).join(', ')})` : ''}` : `${st.tp.first}'s points were not approved`); redraw(); return; }
        if (e.target.id === 'tlTp') { e.stopPropagation(); topicsBox(); return; }
        if (e.target.id === 'tlPs') { e.stopPropagation(); e.target.disabled = true; e.target.textContent = 'Sending…';
          psMap(true).then(() => psPush(null, true)).then((n) => { e.target.disabled = false; e.target.textContent = '📤 Send stamps & passes'; app.toast(psErr ? `Sent for ${n} pupils — some failed: ${psErr}` : `Stamps and passes sent for ${n} pupils.`, 6000); })
            .catch((er) => { e.target.disabled = false; e.target.textContent = '📤 Send stamps & passes'; app.toast('Could not send: ' + er.message, 6000); }); return; }
        if (e.target.id === 'tlAll') { e.stopPropagation(); const todo = sts.filter((st) => st.tp && (Math.floor(pendingOf(st, st.tp) / MIN_PER_PT) > 0 || quizOf(st, st.tp) > 0 || gamesPts(st, st.tp) > 0));
          if (!todo.length) return app.toast('Nothing to approve.');
          let n = 0; for (const st of todo) { if (!st.linked) await link(st, tps, st.tp.id); if (Math.floor(pendingOf(st, st.tp) / MIN_PER_PT) > 0) n += (await approve(st, true)) || 0; if (quizOf(st, st.tp) > 0) n += await approveQuiz(st, true); if (gamesPts(st, st.tp) > 0) n += await approveGames(st, true); }
          app.toast(`Approved: ${n} points for ${todo.length} pupil${todo.length > 1 ? 's' : ''}`); redraw(); return; }
        if (e.target.id === 'tlOut') { e.stopPropagation(); S = null; saveS(); close({ v: null }); app.toast('Signed out of SchoolTilaawah on this device.'); }
      });
    });
  }


  // ---------- SchoolTilaawah league: the class's league and the whole madrasah's, drawn like the app ----------
  const LGI = {
    cls: `<svg viewBox="0 0 24 24"><rect x="3" y="13.5" width="5" height="7.5" rx="1" fill="#2f9be8"/><rect x="9.5" y="10.5" width="5" height="10.5" rx="1" fill="#2e9d5a"/><rect x="16" y="15.5" width="5" height="5.5" rx="1" fill="#ef5a8f"/><path d="M12 1.8l1.3 2.6 2.9.4-2.1 2 .5 2.9L12 8.3l-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#f5b400"/></svg>`,
    sch: `<svg viewBox="0 0 24 24"><path d="M7 3h10v3.5a5 5 0 0 1-10 0z" fill="#f5b400"/><path d="M7 4.5H4.2a3 3 0 0 0 3.3 4M17 4.5h2.8a3 3 0 0 1-3.3 4" fill="none" stroke="#f5b400" stroke-width="1.6"/><rect x="10.8" y="11" width="2.4" height="4" fill="#d99a00"/><rect x="8" y="15" width="8" height="2.6" rx="1" fill="#2e9d5a"/><rect x="6.5" y="18.6" width="11" height="2.8" rx="1.2" fill="#23824a"/></svg>`
  };
  const MAPK = 'lfd.tlmap', LG = { tab: 't', sv: 'c', cl: '' }, CACHE = {};
  const p2 = (n) => String(n).padStart(2, '0');
  const monKey = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; };
  const monName = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const nextMon = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7), 1).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  const fmtRd = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} <small>${h === 1 ? 'HR' : 'HRS'}</small>${h < 10 && r ? ` ${r} <small>min</small>` : ''}` : `${m} <small>min</small>`; };
  const AVC = ['#e8f59a', '#ffe08a', '#d9f99d', '#f9a8d4', '#bbf7a0', '#a7f3c0', '#a5e4f7', '#fbcfe8', '#fef08a', '#c7d2fe'];
  const ini = (n) => n.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
  const col = (n) => AVC[[...n].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % AVC.length];
  const medal = (n) => { const c = [['#f6c445', '#c98a14'], ['#d9dde3', '#8d949e'], ['#e0915a', '#a35a2a']][n - 1];
    return `<svg class="medal" viewBox="0 0 40 52" aria-label="${['Gold', 'Silver', 'Bronze'][n - 1]}"><path d="M9 1h8l5 16h-8z" fill="#3b5bdb"/><path d="M23 1h8l-5 16h-8z" fill="#e03131"/><path d="M14 1h3l5 16h-3zM26 1h-3l-5 16h3z" fill="#fff" opacity=".85"/><circle cx="20" cy="33" r="15" fill="${c[1]}"/><circle cx="20" cy="33" r="12" fill="${c[0]}"/><text x="20" y="38.5" text-anchor="middle" font-size="15" font-weight="800" fill="${c[1]}">${n}</text></svg>`; };
  const avatar = (n, f) => { try { if (f && window.ART && window.ART.fruit) return `<span class="av fr">${window.ART.fruit(f)}</span>`; } catch (e) { } return `<span class="av" style="background:${col(n)}">${esc(ini(n))}</span>`; };
  const CNT = (n) => `<span class="cnt"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M12 9v4M12 13l-6 4M12 13l6 4" stroke="currentColor" stroke-width="2" fill="none"/></svg>${n}</span>`;
  const when = (t) => new Date(t || Date.now()).toLocaleString('en-GB', { weekday: 'long', month: 'long', day: '2-digit', hour: 'numeric', minute: '2-digit' });
  async function cached(key, ttl, fn, force) { const c = CACHE[key]; if (!force && c && Date.now() - c.at < ttl) return c; const v = await fn(); CACHE[key] = { v, at: Date.now() }; return CACHE[key]; }
  async function school(force) { return { v: await findSchool(force), at: SCH.at }; }
  const kidsOf = (cid, force) => cached('k:' + cid, 120000, () => list(`/tclasses/${cid}/students`), force);
  const classDoc = (cid, force) => cached('c:' + cid, 120000, async () => obj(await fs('GET', `/tclasses/${cid}`)), force);
  const getMap = () => { try { return JSON.parse(localStorage.getItem(MAPK) || '{}'); } catch (e) { return {}; } };
  const setMap = (m) => { try { localStorage.setItem(MAPK, JSON.stringify(m)); } catch (e) { } };

  // Fruitful Deeds pupils who are not in SchoolTilaawah yet (or haven't joined) are added to the league with 0, as
  // their full name with their fruit — the same way SchoolTilaawah's import names them.
  const fdNm = (p) => `${p.first || ''} ${p.last || ''}`.trim().replace(/\s+/g, ' ').slice(0, 40);
  const fdSh = (p) => { const f = String(p.first || '').trim().split(/\s+/)[0] || '', l = String(p.last || '').trim(); return (f + (l ? ' ' + l[0].toUpperCase() + '.' : '')).slice(0, 40); };   // how names were shortened before: still recognised
  async function trackerPupils(force) { return (await cached('fdp', 60000, async () => (await A().db.collection('pupils').get()).docs.map((d) => ({ id: d.id, ...d.data() })), force)).v; }
  function withTracker(kids, tps) {
    const out = kids.map((k) => ({ ...k })), used = new Set();
    for (const p of tps.slice().sort((a, b) => fdNm(a).localeCompare(fdNm(b)))) {
      const full = norm(`${p.first} ${p.last}`), short = norm(fdSh(p)), free = (k) => !used.has(k) && !k.teacher;
      const k = out.find((k) => free(k) && (k.fd === p.id || k.id === 'F' + p.id)) || out.find((k) => free(k) && (norm(k.name) === full || norm(k.name) === short));
      if (k) { used.add(k); if (!k.fruit) k.fruit = p.fruit; if (norm(k.name) === short) k.name = fdNm(p); continue; }
      const n = { id: 'fd:' + p.id, name: fdNm(p), fruit: p.fruit || '', m: '', rd: 0, mem: 0, fdOnly: true }; out.push(n); used.add(n);
    }
    return out;
  }
  // the tracker class that goes with a SchoolTilaawah class (imported from it, remembered, or the same name)
  function trackerClassOf(c) {
    const app = A(), map = getMap(), cls = app.classes || {};
    if (c.fd && cls[c.fd]) return c.fd;
    for (const id in map) if (map[id] === c.id && cls[id]) return id;
    return Object.keys(cls).find((id) => norm(cls[id].name) === norm(c.name)) || null;
  }
  async function setStamp(fdId, s) {   // the class's stamp, kept with its SchoolTilaawah class; returns how many classes were found
    const Sc = await findSchool(true); let n = 0;
    for (const c of Sc.classes) if (trackerClassOf(c) === fdId) { await fs('PATCH', `/schools/${c.sid}/classes/${c.id}?updateMask.fieldPaths=stamp&currentDocument.exists=true`, { fields: { stamp: { stringValue: s } } }); n++; }
    return n;
  }
  // ---------- deleting a class or a pupil from SchoolTilaawah (after confirming), like the app's own league ----------
  const BIN = (a, v, t) => `<button class="lgDel" data-${a}="${esc(v)}" title="${esc(t)}" aria-label="${esc(t)}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const delOk = (p) => fs('DELETE', p).catch((e) => { if (e.code !== 404) throw e; });
  const forget = () => { for (const k in CACHE) delete CACHE[k]; SCH.v = null; };
  async function sure(title, msg, yes) { const r = await A().dialog(`<h2>${esc(title)}</h2><p>${msg}</p><div class="row" style="margin-top:14px"><button class="btn r" data-v="y">${esc(yes)}</button><button class="btn" data-v="x">Cancel</button></div>`); return r.v === 'y'; }
  async function binClick(e, redraw) {
    const b = e.target.closest('[data-dk],[data-dc]'); if (!b) return false;
    e.stopPropagation(); const app = A();
    try {
      if (b.dataset.dk) { const [cid, kid, ...n] = b.dataset.dk.split('|'), name = n.join('|');
        if (!await sure(`Delete ${name}?`, `<b>${esc(name)}</b> will be removed from this SchoolTilaawah class and its league. Their phone leaves the class. This cannot be undone.`, 'Delete')) return true;
        await delOk(`/tclasses/${cid}/students/${kid}`); forget(); app.toast(`${name} deleted.`); }
      else { const [cid, sid, ...n] = b.dataset.dc.split('|'), name = n.join('|');
        if (!await sure(`Delete the class ${name}?`, `This deletes <b>${esc(name)}</b> from SchoolTilaawah: every pupil in it, its QR code and its league, for everyone. Your Fruitful Deeds class and pupils are not changed. This cannot be undone.`, 'Delete the class')) return true;
        // check first who made the class, so nothing is half-deleted
        let cd = null; try { cd = obj(await fs('GET', `/tclasses/${cid}`)); } catch (e2) { if (e2.code !== 404) throw e2; }
        if (cd && cd.owner && S?.uid && cd.owner !== S.uid) { await A().dialog(`<h2>Can't delete ${esc(name)}</h2><p>This class was made with a <b>different SchoolTilaawah teacher account</b> from the one signed in here (<b>${esc(S.email || '')}</b>). Only the account that made a class can delete it.</p><p>Sign in to SchoolTilaawah with the account that made it (an older or personal email, perhaps) and delete it from <b>Teacher</b> there, or ask Claude to help find that account.</p><div class="row" style="margin-top:14px"><button class="btn" data-v="x">OK</button></div>`); return true; }
        app.toast(`Deleting ${name}…`, 8000);
        for (const k of await list(`/tclasses/${cid}/students`).catch(() => [])) await delOk(`/tclasses/${cid}/students/${k.id}`);
        if (sid) await delOk(`/schools/${sid}/classes/${cid}`); await delOk(`/tclasses/${cid}`);
        const map = getMap(); for (const k in map) if (map[k] === cid) delete map[k]; setMap(map); forget(); app.toast(`${name} deleted.`); }
      await redraw();
    } catch (err) { await A().dialog(`<h2>It couldn't be deleted</h2><p>${esc(err.code === 403 ? 'SchoolTilaawah said “not allowed”: only the teacher account that made this class (or the madrasah) can delete it.' : err.message)}</p><p class="muted">Signed in to SchoolTilaawah as ${esc(S?.email || '')}${err.code ? ' · code ' + err.code : ''}</p><div class="row" style="margin-top:14px"><button class="btn" data-v="x">OK</button></div>`); forget(); try { await redraw(); } catch (e3) { } }
    return true;
  }
  // league values: reading time, āyāt memorised, or Arabic / Islamic Studies points (all time) from SchoolTilaawah
  const RWT = { s: ['🍉 Fruity Slice', (k) => (+k.slc || 0) + (+k.sla || 0), 'pts', "each pupil's best Classic score + best Arcade score ever, added together"], f: ['🍓 Fruity Flight', (k) => +k.fly || 0, '★', "each pupil's best score ever (stars in one flight)"], d: ['🏃 Fruity Dash', (k) => +k.dash || 0, 'pts', "each pupil's best score ever (metres run + 5 for every star)"] };   // the reward games
  const LQT = () => LG.tab === 'a' || LG.tab === 'i' || LG.tab === 'g' || !!RWT[LG.tab];
  const gmPts = (k) => { let g = k.gm; try { if (typeof g === 'string') g = JSON.parse(g); } catch (e) { g = null; } const b = g && g.m === monKey() && !k.teacher ? g.b || {} : {}; return (b.n || 0) + (b.w || 0) + (b.g || 0); };   // Qur'an Games: the month's best score in each game, added together
  const lqPts = (k) => { if (RWT[LG.tab]) return k.teacher ? 0 : RWT[LG.tab][1](k); if (LG.tab === 'g') return gmPts(k); let l = k.lq; try { if (typeof l === 'string') l = JSON.parse(l); } catch (e) { l = null; } const a = l && l.s ? l.s[LG.tab === 'a' ? 'ar' : 'is'] : null; return a ? a.p || 0 : 0; };
  const fmtV = (v) => LG.tab === 't' ? fmtRd(v) : `${v} <small>${RWT[LG.tab] ? RWT[LG.tab][2] : LQT() ? 'pts' : 'āyāt'}</small>`;
  const LTABS = (cls) => `<div class="lgTabs${cls || ''}"><button data-lt="t" class="${LG.tab === 't' ? 'on' : ''}">Reading time</button><button data-lt="m" class="${LG.tab === 'm' ? 'on' : ''}">Memorised</button><button data-lt="a" class="${LG.tab === 'a' ? 'on' : ''}">🔤 Arabic</button><button data-lt="i" class="${LG.tab === 'i' ? 'on' : ''}">🕌 Islamic Studies</button><button data-lt="g" class="${LG.tab === 'g' ? 'on' : ''}">🎮 Games</button>${Object.keys(RWT).map((t) => `<button data-lt="${t}" class="${LG.tab === t ? 'on' : ''}">${RWT[t][0]}</button>`).join('')}</div>${RWT[LG.tab] ? `<p class="note">${RWT[LG.tab][0].slice(3)} in SchoolTilaawah: ${RWT[LG.tab][3]}. It never starts again.</p>` : LG.tab === 'g' ? "<p class=\"note\">Qur'an Games in SchoolTilaawah: each pupil's best scores this month in the three games, added together.</p>" : LQT() ? `<p class="note">${LG.tab === 'a' ? 'Arabic' : 'Islamic Studies'} points in SchoolTilaawah: one for each right answer, since they started.</p>` : ''}`;
  function classTable(c, kids, at) {
    const m = monKey(), key = LG.tab === 't' ? 'rd' : 'mem', joined = kids.filter((k) => !k.teacher);
    const rows = kids.map((k) => ({ n: k.name || '', v: LQT() ? lqPts(k) : k.m === m ? (k[key] || 0) : 0, on: !!k.dev, t: !!k.teacher, f: k.fruit, del: !k.fdOnly && !k.teacher && c.id && !String(c.id).startsWith('fd:') ? `${c.id}|${k.id}|${k.name || ''}` : '' })).sort((a, b) => b.v - a.v || a.n.localeCompare(b.n));
    const logo = 'logo.png';
    return `${c.msg ? `<div class="lgMsg"><p>${esc(c.msg).replace(/\n/g, '<br>')}</p>${c.teacher ? `<p class="lgBy">${esc(c.teacher)}</p>` : ''}<p class="dt">${new Date(c.msgT || Date.now()).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}</p></div><hr class="lgHr">` : ''}
      <div class="lgTitle"><h2>${logo ? `<img class="lgLogo" src="${esc(logo)}" alt="">` : ''}${esc(c.name || 'Class')}</h2>${CNT(joined.length)}</div>
      <p class="lgUpd"><b>Last updated:</b> ${esc(when(at))} <span>(local time)</span>${RWT[LG.tab] ? ' · best scores ever' : ` · ${monName(m)}, starts again on ${nextMon(m)}`}</p>
      <div class="lgTot"><span>Class total this month</span><b>${fmtRd(kids.reduce((a, k) => a + (k.m === m ? k.rd || 0 : 0), 0))}</b><b>${kids.reduce((a, k) => a + (k.m === m ? k.mem || 0 : 0), 0)} <small>āyāt memorised</small></b></div>
      ${LTABS()}
      <table class="lgT"><thead><tr><th>Pos</th><th>Name</th><th>${LG.tab === 't' ? 'Time' : LQT() ? 'Points' : 'Āyāt'}</th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr><td class="pos">${i < 3 && r.v ? medal(i + 1) : i + 1}</td><td class="who"><div class="whow">${avatar(r.n, r.f)}<span class="nm">${esc(r.n)}${r.t ? ' <span class="tBadge">teacher</span>' : ''}</span>${r.del ? BIN('dk', r.del, 'Delete ' + r.n) : ''}</div></td>
        <td class="v">${fmtV(r.v)}</td></tr>`).join('') || '<tr><td colspan="3" class="note">Nobody yet this month.</td></tr>'}</tbody></table>`;
  }
  function schoolTable(S, all, at) {
    const m = monKey(), key = LG.tab === 't' ? 'rd' : 'mem', val = (k) => LQT() ? lqPts(k) : (k.m === m ? (k[key] || 0) : 0), byC = LG.sv === 'c';
    const rows = byC
      ? S.classes.map((c) => { const ks = all[c.id] || [], j = ks.filter((k) => !k.teacher).length, tot = ks.reduce((a, k) => a + val(k), 0), avg = j ? Math.round(tot / j) : 0;
          return { id: c.id, del: c.id.startsWith('fd:') ? '' : `${c.id}|${c.sid || ''}|${c.name || 'Class'}`, n: c.name || 'Class', sub: `${c.teacher ? c.teacher + ' · ' : ''}${j} pupil${j === 1 ? '' : 's'} · ${LG.tab === 't' ? `${avg} min` : LQT() ? `${avg} points` : `${avg} āyāt`} each on average`, v: tot }; })
      : S.classes.flatMap((c) => (all[c.id] || []).filter((k) => !k.teacher).map((k) => ({ n: k.name || '', sub: c.name, v: val(k), f: k.fruit, kd: !k.fdOnly && !c.id.startsWith('fd:') ? `${c.id}|${k.id}|${k.name || ''}` : '' })));
    rows.sort((a, b) => b.v - a.v || a.n.localeCompare(b.n));
    const pupils = S.classes.reduce((a, c) => a + (all[c.id] || []).filter((k) => !k.teacher).length, 0), logo = S.logo && (S.up || 0) >= (window.SCHOOL.logoSince || 0) ? S.logo : 'logo.png';
    return `<div class="lgTitle"><h2>${logo ? `<img class="lgLogo" src="${esc(logo)}" alt="">` : ''}${esc(isOurs(S.name) ? TL.school : S.name || 'Whole school')}</h2>${CNT(pupils)}</div>
      <p class="lgUpd"><b>Last updated:</b> ${esc(when(at))} <span>(local time)</span> · ${S.classes.length} classes${RWT[LG.tab] ? ' · best scores ever' : ` · ${monName(m)}, starts again on ${nextMon(m)}`}</p>
      ${S.id ? `<p class="lgUpd"><b>Madrasah code:</b> <span class="lgCode">${esc(String(S.id).replace(/(.{4})(?=.)/g, '$1-'))}</span> <span>(teachers type this in SchoolTilaawah if the app can't find the madrasah)</span></p>` : ''}
      <div class="lgTabs"><button data-sv="c" class="${byC ? 'on' : ''}">Classes</button><button data-sv="p" class="${byC ? '' : 'on'}">Pupils</button></div>
      ${LTABS(' sm')}
      <table class="lgT"><thead><tr><th>Pos</th><th>${byC ? 'Class' : 'Name'}</th><th>${byC ? 'Class total' : LG.tab === 't' ? 'Time' : LQT() ? 'Points' : 'Āyāt'}</th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr class="${r.id ? 'clk' : ''}"${r.id ? ` data-cl="${esc(r.id)}" title="See the pupils"` : ''}><td class="pos">${i < 3 && r.v ? medal(i + 1) : i + 1}</td><td class="who"><div class="whow">${r.id ? `<span class="av" style="background:${col(r.n)}">${esc(ini(r.n))}</span>` : avatar(r.n, r.f)}<span class="nm">${esc(r.n)}<span class="sub">${esc(r.sub)}</span></span>${r.del ? BIN('dc', r.del, 'Delete the class ' + r.n) : r.kd ? BIN('dk', r.kd, 'Delete ' + r.n) : ''}</div></td>
        <td class="v">${fmtV(r.v)}</td></tr>`).join('') || '<tr><td colspan="3" class="note">Nobody yet this month.</td></tr>'}</tbody></table>
      ${byC ? '<p class="note">Classes are ranked by their total for the month — everyone in the class added together. Under each class is the average for each pupil. Tap a class to see its pupils.</p>' : ''}`;
  }
  function overlay() {
    let ov = document.getElementById('tlLgOv'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'tlLgOv';
    ov.innerHTML = `<div class="lgBar"><button class="lgBack" aria-label="Back">‹</button><h1>League</h1><button class="lgRef" aria-label="Update" title="Update">⟳</button></div><div class="lgv"><p class="note" style="text-align:center;margin-top:30vh">Loading the league…</p></div>`;
    document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('open'));
    const close = () => { ov.remove(); removeEventListener('keydown', key); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', key); ov.querySelector('.lgBack').onclick = close;
    return { ov, body: ov.querySelector('.lgv'), close };
  }
  async function needSignIn() { if (S?.rt) return true; return await signInBox(); }
  async function retry(e, again) {
    if (e.message === 'signin' || e.code === 401 || e.code === 403) { S = null; saveS(); if (await signInBox(e.code === 403 ? errText({ error: { message: 'PERMISSION_DENIED' } }) : '')) return again(); return true; }
    return false;
  }
  // which SchoolTilaawah class goes with the tracker class that is open: same name, or the teacher picks it once
  async function pickClass(Sc, force) {
    const app = A(), fd = app.classes?.[app.cid], map = getMap();
    const imp = Sc.classes.find((c) => c.fd && c.fd === app.cid && !map['!' + app.cid]); if (!force && imp) return imp.id;
    if (!force && map[app.cid] && Sc.classes.some((c) => c.id === map[app.cid])) return map[app.cid];
    const n = norm(fd?.name), hit = !force && (Sc.classes.find((c) => c.fd && c.fd === app.cid) || Sc.classes.find((c) => norm(c.name) === n) || Sc.classes.find((c) => n && (norm(c.name).includes(n) || n.includes(norm(c.name)))));
    if (hit) return hit.id;
    const r = await app.dialog(`<h2>🏅 Which SchoolTilaawah class?</h2><p>Choose the SchoolTilaawah class that goes with <b>${esc(fd?.name || 'this class')}</b>. This is remembered on this device.</p>
      <select name="c" style="width:100%">${Sc.classes.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map((c) => `<option value="${esc(c.id)}"${map[app.cid] === c.id ? ' selected' : ''}>${esc(c.name || c.id)}${c.teacher ? ' · ' + esc(c.teacher) : ''}</option>`).join('')}</select>
      <div class="row" style="margin-top:14px"><button class="btn p" data-v="ok">Show the league</button><button class="btn" data-v="x">Cancel</button></div>`);
    if (r.v !== 'ok' || !r.form.c) return null;
    map[app.cid] = r.form.c; map['!' + app.cid] = 1; setMap(map); return r.form.c;
  }
  async function classLeague(force, cidIn) {
    const app = A(); if (!app?.db || !await needSignIn()) return;
    let O = null;
    try {
      const Sc = (await school()).v; if (!Sc.classes.length) throw new Error('There are no SchoolTilaawah classes yet.');
      const cid = cidIn || await pickClass(Sc, false); if (!cid) return;
      O = overlay();
      const draw = async (f) => { const [c, k, tps] = await Promise.all([classDoc(cid, f), kidsOf(cid, f), trackerPupils(f)]);
        const tc = trackerClassOf({ ...(Sc.classes.find((x) => x.id === cid) || {}), id: cid }) || app.cid, kids = withTracker(k.v, tps.filter((p) => p.cid === tc));
        O.body.innerHTML = `<div class="lgTabs lgScope"><button data-ch="1" title="Choose a different SchoolTilaawah class">Change class</button><button data-sc="s">Whole madrasah</button><button data-rl="1" title="Link every SchoolTilaawah class to its Fruitful Deeds class again">Relink</button></div>` + classTable(c.v, kids, k.at); };
      await draw(force);
      O.ov.querySelector('.lgRef').onclick = () => school(true).then(() => draw(true)).catch((e) => app.toast(e.message, 4000));
      O.body.onclick = async (e) => {
        if (await binClick(e, () => draw(true))) return;
        const t = e.target.closest('[data-lt]'); if (t) { LG.tab = t.dataset.lt; return draw(); }
        if (e.target.closest('[data-sc]')) { O.close(); return schoolLeague(); }
        if (e.target.closest('[data-rl]')) { setMap({}); forget(); O.close(); app.toast('Relinked: each SchoolTilaawah class is matched to its Fruitful Deeds class again.', 4000); return classLeague(true); }
        if (e.target.closest('[data-ch]')) { const n = await pickClass(Sc, true); if (n) { O.close(); classLeague(false, n); } }
      };
    } catch (e) { O && O.close(); if (!await retry(e, () => classLeague(force, cidIn))) app.toast(e.message, 5000); }
  }
  async function schoolLeague(force) {
    const app = A(); if (!app?.db || !await needSignIn()) return;
    let O = null;
    try {
      O = overlay(); LG.cl = '';
      const load = async (f) => { const Sc = await school(f), all = {}; let at = Date.now();
        await Promise.all(Sc.v.classes.map(async (c) => { const k = await cached('k:' + c.id, 600000, () => list(`/tclasses/${c.id}/students`).catch(() => []), f); all[c.id] = k.v; at = Math.min(at, k.at); }));
        // add the Fruitful Deeds pupils: to the SchoolTilaawah class they belong to, or as their own class if it isn't in SchoolTilaawah yet
        const tps = await trackerPupils(f), app = A(), done = new Set(), S2 = { ...Sc.v, classes: Sc.v.classes.slice() };
        for (const c of S2.classes) { const tc = trackerClassOf(c); if (tc && !done.has(tc)) { done.add(tc); all[c.id] = withTracker(all[c.id] || [], tps.filter((p) => p.cid === tc)); } }
        for (const [id, fc] of Object.entries(app.classes || {})) { if (done.has(id)) continue; const ps = tps.filter((p) => p.cid === id); if (!ps.length) continue;
          S2.classes.push({ id: 'fd:' + id, name: fc.name || 'Class', teacher: '' }); all['fd:' + id] = withTracker([], ps); }
        return { S: S2, all, at }; };
      let D = await load(force);
      const draw = async () => {
        if (LG.cl) { const c = D.S.classes.find((x) => x.id === LG.cl); if (c) { const cd = c.id.startsWith('fd:') ? { v: c } : await classDoc(c.id).catch(() => ({ v: c }));
          O.body.innerHTML = `<div class="lgTabs"><button data-clx="1">← ${esc(isOurs(D.S.name) ? TL.school : D.S.name || 'All classes')}</button></div>` + classTable({ ...c, ...cd.v }, D.all[c.id] || [], D.at); return; } LG.cl = ''; }
        O.body.innerHTML = schoolTable(D.S, D.all, D.at);
      };
      await draw();
      O.ov.querySelector('.lgRef').onclick = async () => { try { D = await load(true); draw(); } catch (e) { app.toast(e.message, 4000); } };
      O.body.onclick = async (e) => {
        if (e.target.closest('[data-dk],[data-dc]')) { await binClick(e, async () => { D = await load(true); draw(); }); return; }
        const t = e.target.closest('[data-lt]'), v = e.target.closest('[data-sv]'), c = e.target.closest('[data-cl]');
        if (t) { LG.tab = t.dataset.lt; return draw(); }
        if (v) { LG.sv = v.dataset.sv; return draw(); }
        if (e.target.closest('[data-clx]')) { LG.cl = ''; return draw(); }
        if (c) { LG.cl = c.dataset.cl; O.ov.scrollTop = 0; return draw(); }
      };
    } catch (e) { O && O.close(); if (!await retry(e, () => schoolLeague(force))) app.toast(e.message, 5000); }
  }

  const TLICON = `<svg viewBox="0 0 24 24"><rect x="1" y="1" width="22" height="22" rx="5" fill="#1d3461"/><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="3.6" fill="none" stroke="#e0b040" stroke-width=".7" opacity=".8"/><text x="12" y="15.6" text-anchor="middle" font-family="Amiri,'Traditional Arabic',serif" font-weight="700" font-size="10.5" fill="#f2c94c" direction="rtl">تلاوة</text></svg>`;   // flat version of the SchoolTilaawah app icon
  // after a Fruitful Deeds restore: delete the SchoolTilaawah league classes that don't go with a ticked class (asks first)
  async function pruneLeague(keep, keepNames) {
    const app = A(), names = new Set((keepNames || []).map(norm));
    const ask = await app.dialog(`<h2>Tidy the SchoolTilaawah league too?</h2><p>The league may have classes that weren't ticked in the restore. Check now and choose which to delete from SchoolTilaawah?</p><div class="row" style="margin-top:14px"><button class="btn p" data-v="y">Check the league</button><button class="btn" data-v="x">Not now</button></div>`);
    if (ask.v !== 'y') return;
    try {
      if (!S?.rt && !await signInBox()) return;
      const Sc = await findSchool(true), extra = Sc.classes.filter((c) => { const tc = trackerClassOf(c); return !((tc && keep.has(tc)) || (c.fd && keep.has(c.fd)) || names.has(norm(c.name))); });
      if (!extra.length) return app.toast('The SchoolTilaawah league only has the ticked classes. Nothing to delete.', 4000);
      const r = await app.dialog(`<h2>Delete these from SchoolTilaawah?</h2><p>These league classes don't go with any class you ticked. Tick the ones to delete: each goes with its pupils, QR code and league, for everyone. This cannot be undone.</p>
        <div class="xclist">${extra.map((c) => `<label class="sw"><input type="checkbox" name="t_${esc(c.id)}" checked> ${esc(c.name || 'Class')}${c.teacher ? ' <small>· ' + esc(c.teacher) + '</small>' : ''}</label>`).join('')}</div>
        <div class="row" style="margin-top:14px"><button class="btn r" data-v="del">🗑 Delete the ticked classes</button><button class="btn" data-v="x">Keep them</button></div>`);
      if (r.v !== 'del') return;
      let ok = 0; const no = [];
      for (const c of extra) { if (!r.form['t_' + c.id]) continue; const res = await delTlClass(c.id, c.sid, c.name || 'Class'); if (res === 'ok') ok++; else no.push(c.name || 'Class'); }
      forget();
      app.toast(`${ok} SchoolTilaawah class${ok === 1 ? '' : 'es'} deleted.${no.length ? ` Not deleted (made by another teacher account): ${no.join(', ')}.` : ''}`, 7000);
    } catch (e) { if (!await retry(e, () => pruneLeague(keep, keepNames))) app.toast(e.message, 6000); }
  }
  // delete one SchoolTilaawah class (only if this account made it, so nothing is half-deleted)
  async function delTlClass(cid, sid) {
    let cd = null; try { cd = obj(await fs('GET', `/tclasses/${cid}`)); } catch (e) { if (e.code !== 404) throw e; }
    if (cd && cd.owner && S?.uid && cd.owner !== S.uid) return 'notowner';
    for (const k of await list(`/tclasses/${cid}/students`).catch(() => [])) await delOk(`/tclasses/${cid}/students/${k.id}`);
    if (sid) await delOk(`/schools/${sid}/classes/${cid}`); await delOk(`/tclasses/${cid}`);
    const map = getMap(); for (const k in map) if (map[k] === cid) delete map[k]; setMap(map);
    return 'ok';
  }

  // ---------- Admin (owner only): the SchoolTilaawah league's classes, each with a delete button ----------
  // when SchoolTilaawah opens Arabic and Islamic Studies to pupils: always, or after 5, 10 or 15 minutes of reading that day
  // (Qaaidah, Bridge or Qur'an). Kept on the madrasah's record in SchoolTilaawah as learnMin; pupils' apps pick it up within about 10 minutes.
  const LM = [[0, 'Always open', 'No reading needed first'], [5, 'After 5 min', 'of reading that day'], [10, 'After 10 min', 'of reading that day'], [15, 'After 15 min', 'of reading that day']];
  function lmDraw(box, cur, msg) {
    box.innerHTML = `<h3>🔓 Arabic and Islamic Studies in SchoolTilaawah</h3><p class="muted">When pupils can open the Arabic and Islamic Studies sections each day. Reading the Audio Qaaidah, the Bridge or the Qur'an counts. Teachers and Ex-Students can always open them.</p>
      <div class="lmRow" role="radiogroup" aria-label="When Arabic and Islamic Studies open">${LM.map(([m, t, sub]) => `<button type="button" role="radio" aria-checked="${cur === m}" class="lmOpt${cur === m ? ' on' : ''}" data-lm="${m}"><b>${t}</b><small>${sub}</small></button>`).join('')}</div>
      <p class="muted lmMsg">${msg || (cur == null ? 'Tap a choice to set it (you may be asked to sign in to SchoolTilaawah). Until it is changed, pupils need 15 minutes.' : `Now: <b>${esc(LM.find((x) => x[0] === cur)[1].toLowerCase())}</b>. Pupils' apps update within about 10 minutes.`)}</p>`;
  }
  async function lmIds(force) { const Sc = await findSchool(force); return [...new Set([Sc.id, ...Sc.classes.map((c) => c.sid)].filter(Boolean))]; }
  async function lmLoad(box, force) {
    try { const Sc = await findSchool(force); const v = Sc.learnMin == null ? 15 : +Sc.learnMin; lmDraw(box, [0, 5, 10, 15].includes(v) ? v : 15); }
    catch (e) { lmDraw(box, null, esc(e.message)); }
  }
  async function lmSet(box, m) {
    if (!S?.rt && !await signInBox()) return;
    lmDraw(box, m, 'Saving…');
    try {
      const ids = await lmIds(true);
      for (const id of ids) await fs('PATCH', `/schools/${id}`, { fields: { learnMin: { integerValue: String(m) } } }, '?updateMask.fieldPaths=learnMin');
      SCH.at = 0; lmDraw(box, m, `Saved: <b>${esc(LM.find((x) => x[0] === m)[1].toLowerCase())}</b>. Pupils' apps update within about 10 minutes.`);
    } catch (e) {
      if (e.code === 403) { lmDraw(box, null, `<span class="neg">SchoolTilaawah did not allow this change. Publish the latest SchoolTilaawah Firestore rules (they let super admins change this setting), or sign in to SchoolTilaawah as the madrasah's owner.</span>`); return; }
      if (await retry(e, () => lmSet(box, m))) return; lmDraw(box, null, `<span class="neg">${esc(e.message)}</span>`);
    }
  }
  // the lettering of the Audio Qaaidah and the Bridge, for everybody using this school's SchoolTilaawah, and the owner's recordings page
  const FT = [['uthmani', 'Uthmani', 'As in the Madinah mushaf'], ['indopak', 'IndoPak', 'As in the South Asian mushaf']];
  function ftDraw(box, cur, msg) {
    box.innerHTML = `<h3>✒️ Lettering of the Qaaidah and the Bridge</h3><p class="muted">Changes the Audio Qaaidah and the Bridge to Quraan for everyone in SchoolTilaawah. The sounds, passes and diaries stay the same.</p>
      <div class="lmRow" role="radiogroup" aria-label="Lettering of the Qaaidah and the Bridge">${FT.map(([k, t, sub]) => `<button type="button" role="radio" aria-checked="${cur === k}" class="lmOpt${cur === k ? ' on' : ''}" data-ft="${k}"><b>${t}</b><small>${sub}</small><span style="display:block;margin-top:8px;background:#fff;border-radius:10px;padding:8px"><img style="display:block;height:40px;max-width:100%;margin:auto;object-fit:contain" alt="${t} example" src="../bridge/${k === 'indopak' ? 'cells-ip' : 'cells'}/01-08.webp"></span></button>`).join('')}</div>
      <p class="muted lmMsg">${msg || (cur ? `Now: <b>${esc(FT.find((x) => x[0] === cur)[1])}</b>.` : 'Loading…')}</p>
      ${A().isOwner ? `<h3>🎙 Recordings</h3><p class="muted">Record your own voice for the Qaaidah, the Bridge and the Arabic lessons, and see how much is left to do. Only you, the owner, can see this link or open the page.</p><div class="row"><a class="btn p" href="../recordings/#qd">Qaaidah sounds</a><a class="btn p" href="../recordings/#br">Bridge sounds</a><a class="btn p" href="../recordings/#ar">Arabic sounds</a></div>` : ''}`;
  }
  async function ftGet() { const d = await A().fb.db.doc('appcfg/pub').get(); return d.exists ? d.data() : {}; }
  async function ftLoad(box) { ftDraw(box, null); try { ftDraw(box, (await ftGet()).font === 'indopak' ? 'indopak' : 'uthmani'); } catch (e) { ftDraw(box, null, `<span class="neg">Could not read the setting: ${esc(e.message)}</span>`); } }
  async function ftSet(box, k) {
    ftDraw(box, k, 'Saving…');
    try { await A().fb.db.doc('appcfg/pub').set({ ...(await ftGet()), font: k }); ftDraw(box, k, `Saved: <b>${esc(FT.find((x) => x[0] === k)[1])}</b>. Everyone sees it the next time they open the Qaaidah or the Bridge.`); }
    catch (e) { ftDraw(box, null, `<span class="neg">${e.code === 'invalid_argument' ? 'The database refused this. Publish the newest database rules, then try again.' : 'Not saved: ' + esc(e.message)}</span>`); }
  }

  function adminCard(el) {
    { const box = document.createElement('div'); box.className = 'card'; box.id = 'ftAdm'; el.before(box); box.onclick = (e) => { const b = e.target.closest('[data-ft]'); if (b) ftSet(box, b.dataset.ft); }; ftLoad(box); }
    el.innerHTML = '<div id="tlLm"></div><hr class="lmHr"><div id="tlLc"></div>';
    const lmBox = el.querySelector('#tlLm'); lmDraw(lmBox, null); if (S?.rt) lmLoad(lmBox);
    lmBox.onclick = (e) => { const b = e.target.closest('[data-lm]'); if (b) lmSet(lmBox, +b.dataset.lm); };
    el = el.querySelector('#tlLc');
    const head = `<h3>🏆 SchoolTilaawah league classes</h3><p class="muted">Every class in the SchoolTilaawah league for ${esc(TL.school)}. Deleting a class removes it, its pupils, its QR code and its league from SchoolTilaawah for everyone. Your Fruitful Deeds classes and pupils are not changed.</p>`;
    el.innerHTML = head + `<div class="row"><button class="btn p" data-ta="show">Show the league classes</button></div>`;
    const show = async (force) => {
      el.innerHTML = head + `<p class="muted">Loading…</p>`;
      try {
        if (!S?.rt && !await signInBox()) { el.innerHTML = head + `<div class="row"><button class="btn p" data-ta="show">Show the league classes</button></div>`; return; }
        const Sc = await findSchool(force), cls = Sc.classes;
        const counts = await Promise.all(cls.map((c) => cached('k:' + c.id, 120000, () => list(`/tclasses/${c.id}/students`).catch(() => []), force).then((k) => k.v.filter((x) => !x.teacher).length)));
        el.innerHTML = head + `<p class="muted">Madrasah code: <b style="font-family:monospace;letter-spacing:1px">${esc(String(Sc.id).replace(/(.{4})(?=.)/g, '$1-'))}</b> · signed in to SchoolTilaawah as ${esc(S?.email || '')}</p>` +
          (cls.length ? `<div class="tlAdmList">${cls.map((c, i) => `<div class="tlAdmRow"><div class="grow"><b>${esc(c.name || 'Class')}</b><br><span class="muted">${c.teacher ? esc(c.teacher) + ' · ' : ''}${counts[i]} pupil${counts[i] === 1 ? '' : 's'}</span></div><button class="btn sm r" data-dc="${esc(`${c.id}|${c.sid || ''}|${c.name || 'Class'}`)}">🗑 Delete class</button></div>`).join('')}</div>` : `<p class="muted">There are no classes in the league.</p>`) +
          `<div class="row" style="margin-top:8px"><button class="btn sm" data-ta="re">⟳ Update</button></div>`;
      } catch (e) { if (await retry(e, () => show(true))) return; el.innerHTML = head + `<p class="neg">${esc(e.message)}</p><div class="row"><button class="btn sm" data-ta="re">Try again</button></div>`; }
    };
    el.onclick = async (e) => {
      if (e.target.closest('[data-dc]')) { await binClick(e, () => show(true)); return; }
      const b = e.target.closest('[data-ta]'); if (b) show(b.dataset.ta === 're');
    };
  }

  // the banner button (teachers and admins only)
  function button() {
    const app = A(), b = document.getElementById('strip'); if (!b) return;
    let btn = document.getElementById('tlBtn');
    const show = !!(app?.me && !app.parent && app.db);
    if (!show) { [btn, document.getElementById('tlLgC'), document.getElementById('tlLgS')].forEach((x) => { if (x) x.hidden = true; }); return; }
    if (!btn) { btn = document.createElement('button'); btn.id = 'tlBtn'; btn.className = 'tlb'; btn.type = 'button'; btn.innerHTML = '<span>Reading points</span>'; btn.setAttribute('aria-label', 'Reading in SchoolTilaawah'); btn.dataset.tip = 'Approve points for reading in SchoolTilaawah'; btn.onclick = open; b.appendChild(btn); }
    btn.hidden = false;
    [['tlLgC', 'cls', 'SchoolTilaawah league for this class', () => classLeague()], ['tlLgS', 'sch', 'SchoolTilaawah league for the whole madrasah: every class', () => schoolLeague()]].forEach(([id, ic, tip, go], i) => {
      let x = document.getElementById(id);
      if (!x) { x = document.createElement('button'); x.id = id; x.type = 'button'; x.className = 'tlb tlbi'; x.innerHTML = '<span>' + (i ? 'Madrasah league' : 'Class league') + '</span>'; x.setAttribute('aria-label', tip); x.dataset.tip = tip; x.onclick = go;
        (i ? document.getElementById('tlLgC') : btn).after(x); }
      x.hidden = false;
    });
  }
  // ---------- passes → SchoolTilaawah ----------
  // Each pupil's passed tests (memorisation, recitation, Qaaidah, Bridge) are copied onto their SchoolTilaawah record
  // (field "ps"), with where to memorise and read up to next time from their own weekly average. The app highlights
  // the passed parts light green with the date and teacher, and puts a flashing marker at the next target.
  const PSK = 'lfd.psSent2', PMK = 'lfd.psMap2', DAY = 864e5;
  const jget = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { return {}; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  function psOf(p) {
    const app = A(), Nn = window.SCHL, mx = app.gmax(app.yearP(p)), ok = (t) => !t.ab && t.g / mx > 0.4;
    const T = (p.tests || []).filter(ok).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    // teacher's comments (the tracker's comment box): each goes with the test just before it, and SchoolTilaawah writes it on
    // that Qaaidah page, Bridge section or Qur'an page (the page where the tested āyāt end)
    const tm = (x) => x.at || new Date(x.d).getTime() || 0, all = (p.tests || []).filter((x) => !x.ab).sort((a, b) => tm(a) - tm(b)), cmOf = new Map();
    for (const c of p.cm || []) { let last = null; for (const x of all) { if (tm(x) <= c.t) last = x; else break; } if (last) cmOf.set(last, String(c.x || '').slice(0, 300)); }
    const t = T.slice(-150).map((x) => x.ty === 'memo' || x.ty === 'recit' ? [x.ty === 'memo' ? 'm' : 'r', x.d, x.by || '', x.s, x.a, x.b, cmOf.get(x) || '']
      : x.ty === 'qaidah' ? ['q', x.d, x.by || '', x.pg || 1, x.bx || 0, cmOf.get(x) || ''] : x.ty === 'bridge' ? ['b', x.d, x.by || '', x.lv || '', cmOf.get(x) || ''] : null).filter(Boolean);
    const since = Date.now() - 56 * DAY, weeks = (list) => Math.max(1, (Date.now() - new Date(list[0].d).getTime()) / (7 * DAY));
    // memorisation: lines a week (new verses only), walked on in the tracker's own order from where they've reached
    const prev = {}, mem = []; for (const x of T) if (x.ty === 'memo' && x.s && x.b) { const nv = Math.max(0, x.b - Math.max(prev[x.s] || 0, (x.a || 1) - 1)); prev[x.s] = Math.max(prev[x.s] || 0, x.b); if (new Date(x.d).getTime() >= since) mem.push({ d: x.d, l: nv * Nn.LINES[x.s - 1] / Nn.SURAH[x.s - 1][2] }); }
    let mt = null, f = app.frontier(p);
    { const lm = T.filter((x) => x.ty === 'memo' && x.s && x.b).pop(), mm = app.memMap(p);   // carry on from where they last memorised
      if (lm) { let i = Nn.ORDER.indexOf(lm.s); while (i >= 0 && i < Nn.ORDER.length && (mm[Nn.ORDER[i]] || 0) >= Nn.SURAH[Nn.ORDER[i] - 1][2]) i++; if (i >= 0 && i < Nn.ORDER.length) f = { s: Nn.ORDER[i], v: mm[Nn.ORDER[i]] || 0 }; } }
    if (f) { let L = mem.length ? mem.reduce((a, x) => a + x.l, 0) / weeks(mem) : (p.paceMode === 'day' ? (p.pace || 5) * 5 : p.pace || 5); const per = L;
      let s2 = f.s, v = f.v, i = Nn.ORDER.indexOf(s2);
      while (L > 0 && i < Nn.ORDER.length) { s2 = Nn.ORDER[i]; const tot = Nn.SURAH[s2 - 1][2], lpv = Nn.LINES[s2 - 1] / tot, need = (tot - v) * lpv;
        if (L >= need) { L -= need; v = tot; if (L <= 0.01 || i === Nn.ORDER.length - 1) break; i++; v = 0; } else { v += Math.max(1, Math.floor(L / lpv)); L = 0; } }
      mt = [s2, Math.min(v, Nn.SURAH[s2 - 1][2]), Math.round(per * 10) / 10]; }
    // recitation: verses a week, on from the last recitation passed, in the mushaf's order
    const rec = T.filter((x) => x.ty === 'recit' && x.s && x.b); let rt = null;
    if (rec.length) { const w = rec.filter((x) => new Date(x.d).getTime() >= since), per = w.length ? w.reduce((a, x) => a + (x.b - (x.a || 1) + 1), 0) / weeks(w) : 0;
      if (per) { const last = rec[rec.length - 1]; let s2 = last.s, v = last.b + Math.max(1, Math.round(per)); while (s2 < 114 && v > Nn.SURAH[s2 - 1][2]) { v -= Nn.SURAH[s2 - 1][2]; s2++; } rt = [s2, Math.min(v, Nn.SURAH[s2 - 1][2]), Math.round(per * 10) / 10]; } }
    // every surah memorised in full (from any test, or marked as known), with the date it was completed when there is one
    const sd = []; { const mm = app.memMap(p);
      for (const k in mm) { const sN = +k, full = Nn.SURAH[sN - 1][2]; if ((mm[k] || 0) < full) continue;
        const done = (p.tests || []).filter((x) => x.ty === 'memo' && !x.ab && x.s === sN && x.b >= full).map((x) => x.d).sort()[0] || '';
        sd.push(done ? [sN, done] : [sN]); } }
    // the revision plan (7 or 14 days, as set on the pupil's page): SchoolTilaawah shows the day's part each day as a reminder
    let rv = null; try { if (p.hifz && app.hifzPlan) {   // Hifdth mode: each day = new juz + a quarter of the last juz + the old hifdh part, labelled by juz
        const H = app.hifzPlan(p), tag = (its, lab) => its.map((it) => [it.s, it.a, it.b, lab]);
        const nw = H.nw ? tag(H.nw.items, `New juz · Juz ${H.nw.j}`) : [];
        if (H.nw || H.lq.length || H.op.length) rv = { h: 1, d: H.days.map((d) => [...nw, ...(d.last ? tag(d.last.items, `Last juz · Juz ${d.last.j}${app.partName(4, d.last.i)}`) : []), ...(d.old ? tag(d.old.items, `Old hifdh · Juz ${d.old.j}${app.partName(d.old.k, d.old.i)}`) : [])]) };
      } else { const R = app.revision ? app.revision(p, app.revDays ? app.revDays(p) : (p.rev14 ? 14 : 7)) : null; if (R && R.days && R.days.length && R.total) rv = { d: R.days.map((d) => d.items.map((it) => [it.s, it.a, it.b])) }; } } catch (e) { }
    return { t, mt, rt, sd, rv, qd: !!(p.lv && p.lv.q && p.lv.q.on), ...(p.qf ? { qf: p.qf } : {}), ...(p.tj && p.tj.on && (p.tj.r || []).length ? { tj: p.tj.r } : {}) };   // tj: the tajweed rules this pupil is to practise; qf: this pupil's own Qaaidah lettering ('u' 15-line, 'i' IndoPak)
    // qd: the Qaaidah is switched on (unlocks the Qaaidah games)
  }
  async function psMap(force) {   // tracker pupil → their SchoolTilaawah record
    const m = jget(PMK); if (!force && m.at && Date.now() - m.at < DAY) return m.v || {};
    // a pupil can have more than one record (imported + typed/joined): send to every one that is theirs — by import id, by
    // the link made in the reading-approval box, or by name (the same matching that box uses)
    const sts = await readPupils(true), tps = (await A().db.collection('pupils').get()).docs.map((d) => ({ id: d.id, ...d.data() })); matchAll(sts, tps);
    const v = {}, add = (id, src) => { const l = v[id] || (v[id] = []); if (!l.includes(src)) l.push(src); };
    for (const st of sts) { if (st.fd) add(st.fd, st.src); if (st.tp) add(st.tp.id, st.src); }
    jset(PMK, { at: Date.now(), v }); return v;
  }
  async function linked(pid) { if (!S?.rt) return false; let m = await psMap(); if (!m[pid]) m = await psMap(true); return !!m[pid]; }   // has this pupil a SchoolTilaawah record?
  let psBusy = false;
  let psErr = '';
  async function psPush(pids, force) {   // send the passes that changed since last time
    if (!S?.rt) { psErr = 'not signed in to SchoolTilaawah'; return 0; } if (psBusy) return 0; psBusy = true; let n = 0; psErr = '';
    try {
      const map = await psMap(force), sent = jget(PSK), app = A();
      const ps = pids ? (await Promise.all(pids.map((id) => app.db.collection('pupils').doc(id).get()))).filter((d) => d.exists).map((d) => ({ id: d.id, ...d.data() }))
        : (await app.db.collection('pupils').get()).docs.map((d) => ({ id: d.id, ...d.data() }));
      for (const p of ps) {
        const srcs = [].concat(map[p.id] || []); if (!srcs.length) continue;
        const o = psOf(p), body = JSON.stringify(o) + srcs.join(); if (!force && sent[p.id] === body) continue;
        let ok = 0;
        for (const src of srcs) { const [cid, sid] = src.split('/');
          try { await fs('PATCH', `/tclasses/${cid}/students/${sid}`, { fields: { ps: { stringValue: JSON.stringify({ u: Date.now(), ...o }) } } }, '?updateMask.fieldPaths=ps'); ok++; }
          catch (e) { psErr = (e && e.message) || 'error'; console.warn('[tilaawah] passes not sent to', src, psErr); } }
        if (ok) { sent[p.id] = body; n++; }
      }
      jset(PSK, sent);
    } catch (e) { psErr = (e && e.message) || 'error'; console.warn('[tilaawah] passes', e); } finally { psBusy = false; }
    return n;
  }
  // after a test is saved (or deleted), that pupil's passes go to SchoolTilaawah a few seconds later; everyone's once a day
  const psT = {}; let psHooked = false;
  function changed(pid) { if (!S?.rt || !pid) return; clearTimeout(psT[pid]); psT[pid] = setTimeout(() => psPush([pid]).then((n) => { if (!n) setTimeout(() => psPush([pid], true), 8000); }), 3000); }
  function psHook() {
    const app = A(); if (psHooked || !app?.mutate) return; psHooked = true; const orig = app.mutate;
    app.mutate = function (pid, fn, ...rest) { const r = orig.call(this, pid, fn, ...rest); changed(pid); return r; };
  }
  setInterval(() => { psHook(); const app = A(); if (!S?.rt && app?.me && !app.parent && app.db && !psFirst && /teacher|owner|admin/.test(app.role || 'teacher')) { psFirst = true; app.toast?.('To send stamps and passes to SchoolTilaawah, press the Reading points button at the top and sign in.', 8000); }
    if (S?.rt && app?.me && !app.parent && app.db && (!psFirst || Date.now() - (+localStorage.getItem('lfd.psAll2') || 0) > DAY / 4)) { psFirst = true; localStorage.setItem('lfd.psAll2', Date.now()); psMap(true).then(() => psPush(null)).then(() => learnAward().catch(() => { })).then(() => { if (psErr) app.toast('Stamps could not be sent to SchoolTilaawah: ' + psErr + ' — press the Reading points button, then "Send stamps & passes".', 8000); }).catch((er) => app.toast('Stamps could not be sent to SchoolTilaawah: ' + er.message, 8000)); } }, 20000);
  let psFirst = false;
  // ---------- Arabic and Islamic Studies in SchoolTilaawah ----------
  // Points pupils earn for right answers there are added here (once each: what has been added is kept on the pupil, per
  // SchoolTilaawah record), and each pupil's time in every part of the app is kept for the student report.
  async function learnAward() {
    const app = A(); if (!app?.db) return;
    const sts = await readPupils(true), tps = (await app.db.collection('pupils').get()).docs.map((d) => ({ id: d.id, ...d.data() })); matchAll(sts, tps);
    for (const st of sts) {
      const tp = st.tp; if (!tp || (!st.lq && !st.tm)) continue;
      const tmNew = st.tm ? JSON.stringify(st.tm) : null, lqNew = st.lq && st.lq.s ? JSON.stringify(st.lq.s) : null, tpNew = st.lq ? JSON.stringify({ bs: st.lq.bs || {}, ps: st.lq.ps || [], ...(st.lq.du && Object.keys(st.lq.du).length ? { du: st.lq.du } : {}) }) : null;
      if ((!tmNew || JSON.stringify(tp.stt || null) === tmNew) && (!lqNew || JSON.stringify(tp.slq || null) === lqNew) && (!tpNew || JSON.stringify(tp.slqt || null) === tpNew)) continue;
      await app.mutate(tp.id, (d) => { if (st.tm) d.stt = st.tm; if (st.lq && st.lq.s) d.slq = st.lq.s; if (tpNew) d.slqt = JSON.parse(tpNew); });   // points wait for a teacher's approval
    }
  }
  // ---------- releasing Arabic / Islamic Studies topics to a class ----------
  const LEARN = '../learn/', TOPICS = {};
  const yearOf = (n) => { const m = /(?:year|yr|y)\s*(\d)/i.exec(n || ''); return m ? +m[1] : 0; };
  async function topics(subj) {
    if (subj === 'tj') { if (!TOPICS.tj) { const d = await (await fetch('../data/tjbook.json?v=' + Date.now())).json(); TOPICS.tj = Object.keys(d).sort((a, b) => d[a].o - d[b].o).map((k) => ({ id: k, n: d[k].o, title: d[k].r[2], unit: d[k].r[3] })); } return TOPICS.tj; }   // the 26 tajweed lessons, for any class
    if (!TOPICS[subj] || Date.now() - (TOPICS[subj + 'At'] || 0) > 60000) { TOPICS[subj + 'At'] = Date.now(); TOPICS[subj] = null; } if (!TOPICS[subj]) TOPICS[subj] = await (await fetch((subj === 'du' ? '../duaas/duaas.json' : LEARN + (subj === 'is' ? 'islamic.json' : 'arabic.json')) + '?v=' + Date.now())).json(); return TOPICS[subj]; }
  async function topicsBox() {
    const app = A(); let sch; try { sch = await findSchool(); } catch (e) { app.toast(e.message, 5000); return; }
    const cls = sch.classes.filter((c) => !/^\s*ex[\s-]*(students?|pupils?)\b/i.test(c.name || ''));
    if (!cls.length) { app.toast('No SchoolTilaawah classes were found.', 6000); return; }
    let cur = cls[0], subj = 'ar', rel = {}, dy = 0, dn = 0;
    const box = document.createElement('div'); box.className = 'modal-bg'; box.style.cssText = 'position:fixed;inset:0;z-index:10050;background:#0007;display:flex;align-items:center;justify-content:center;padding:12px';
    document.body.appendChild(box);
    const close = () => box.remove();
    async function load() { try { const c = obj(await fs('GET', `/schools/${cur.sid}/classes/${cur.id}`)); rel = c.rel ? JSON.parse(c.rel) : {}; } catch (e) { rel = {}; } }
    async function draw() {
      const me = ++dn;   // (a slower, earlier list must not appear under the subject or class chosen since)
      box.innerHTML = `<div class="card" style="max-width:760px;width:100%;max-height:90vh;overflow:auto;background:#fff;border-radius:18px;padding:18px">
        <div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">📚 Release lessons to class</h3><button class="btn sm" id="tpX">Close</button></div>
        <p class="muted">Tick the topics you have taught. Pupils of the class can open them in SchoolTilaawah (after 15 minutes of reading that day), earn points for right answers and pass each topic. Each class only sees its own year. <b>Duaas</b> can come from any year, and pupils can open them at any time from the Duaas button on the menu. <b>Tajweed</b> lessons are the same for every class, and pupils can open the ones you tick at any time from the Tajweed button on the menu.</p>
        <div class="row" style="gap:8px;flex-wrap:wrap"><select id="tpC">${cls.map((c) => `<option value="${c.id}" ${c === cur ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
          <button class="btn sm ${subj === 'ar' ? 'p' : ''}" data-s="ar">Arabic</button><button class="btn sm ${subj === 'is' ? 'p' : ''}" data-s="is">Islamic Studies</button><button class="btn sm ${subj === 'du' ? 'p' : ''}" data-s="du">🤲 Duaas</button><button class="btn sm ${subj === 'tj' ? 'p' : ''}" data-s="tj">Tajweed</button></div>${subj === 'du' ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px" role="group" aria-label="Duaa book">${[1, 2, 3, 4, 5, 6].map((n) => `<button class="btn sm ${(dy || yearOf(cur.name) || 1) === n ? 'p' : ''}" data-dy="${n}">Year ${n} book</button>`).join('')}</div>` : ''}
        <div id="tpL" style="margin-top:10px">Loading…</div></div>`;
      box.querySelector('#tpX').onclick = close; box.onclick = (e) => { if (e.target === box) close(); };
      box.querySelector('#tpC').onchange = async (e) => { cur = cls.find((c) => c.id === e.target.value); await load(); draw(); };
      box.querySelectorAll('[data-dy]').forEach((b) => b.onclick = () => { dy = +b.dataset.dy; draw(); }); box.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { subj = b.dataset.s; draw(); });
      let all = []; try { all = await topics(subj); } catch (e) { if (me === dn) box.querySelector('#tpL').textContent = 'Could not load the topics.'; return; }
      if (me !== dn) return;
      const y = subj === 'du' ? dy || yearOf(cur.name) || 1 : yearOf(cur.name), mine = subj === 'tj' ? all : all.filter((t) => t.year === y), on = new Set(rel[subj] || []);
      const L = box.querySelector('#tpL');
      if (!mine.length) { L.innerHTML = y ? `<p class="muted">No ${subj === 'is' ? 'Islamic Studies' : 'Arabic'} topics for Year ${y} yet.</p>` : `<p class="muted">This class has no year number in its name (e.g. "Year 3"), so it has no topics here. Duaas and Tajweed can still be released to it.</p>`; return; }
      L.innerHTML = `<div class="row" style="gap:8px;margin-bottom:6px"><button class="btn sm" id="tpAll">Tick all</button><button class="btn sm" id="tpNone">Untick all</button><span class="muted" id="tpN"></span></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px">${mine.map((t) => `<label style="display:flex;gap:8px;align-items:flex-start;padding:6px 8px;border-radius:10px;background:#f6f3fb;cursor:pointer"><input type="checkbox" data-id="${t.id}" ${on.has(t.id) ? 'checked' : ''}><span><b${subj === 'tj' ? ' style="font-family:system-ui,-apple-system,Roboto,sans-serif"' : ''}>${t.n}. ${t.title}</b><br><span class="muted" style="font-size:.85em">${t.unit || ''}</span></span></label>`).join('')}</div>`;
      const cnt = () => { box.querySelector('#tpN').textContent = `${L.querySelectorAll('input:checked').length} of ${mine.length} released`; };
      const sj = subj, cu = cur, rl = rel; let saveT = 0; const save = () => { clearTimeout(saveT); cnt(); saveT = setTimeout(async () => {
        const ids = [...L.querySelectorAll('input:checked')].map((x) => x.dataset.id), other = (rl[sj] || []).filter((id) => !mine.some((t) => t.id === id));
        rl[sj] = other.concat(ids);
        try { await fs('PATCH', `/schools/${cu.sid}/classes/${cu.id}?updateMask.fieldPaths=rel`, { fields: { rel: { stringValue: JSON.stringify(rl) } } }); app.toast(`Saved for ${cu.name}.`, 2000); }
        catch (e) { app.toast('Could not save: ' + (e.message === 'signin' ? 'sign in to SchoolTilaawah first' : e.message) + '. (Have the new database rules been published?)', 7000); } }, 600); };
      L.querySelectorAll('input').forEach((x) => x.onchange = save); cnt();
      box.querySelector('#tpAll').onclick = () => { L.querySelectorAll('input').forEach((x) => { x.checked = true; }); save(); };
      box.querySelector('#tpNone').onclick = () => { L.querySelectorAll('input').forEach((x) => { x.checked = false; }); save(); };
    }
    await load(); draw();
  }
  // for the class overview: which topics have been released to the tracker class (needs the SchoolTilaawah sign-in)
  async function learnRel(trackerCid) {
    if (!S?.rt) return null;
    const sch = await findSchool(), c = sch.classes.find((x) => trackerClassOf(x) === trackerCid); if (!c) return null;
    const d = obj(await fs('GET', `/schools/${c.sid}/classes/${c.id}`)); try { return d.rel ? JSON.parse(d.rel) : {}; } catch (e) { return {}; }
  }
  setInterval(button, 1500); addEventListener('load', () => setTimeout(button, 800));
  window.TILAAWAH_READING = { learnRel, learnTopics: topics, learnAward, topicsBox, setStamp, changed, linked, psPush, psOf, open, classLeague, schoolLeague, adminCard, pruneLeague };
})();
