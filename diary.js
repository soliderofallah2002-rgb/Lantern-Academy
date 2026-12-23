/* The reading diary: this week's time spent on each page, Monday to Sunday and the total, written in a child's
   handwriting. reading.js adds the seconds to "la.pglog" ({ book: { page: { 'YYYY-MM-DD': seconds } } }).
   Qaaidah: written into the Day / Time Spent table printed on each page (positions in diary.json).
   Bridge: a small diary table beside each section.
   Usage: Diary.init({ book: 'qd', pages: () => [{ id: 'p12', el: section }], spots: {12: [x, w, y Mon … y Sun, y Total]} })
          Diary.init({ book: 'br', pages: ..., side: true }) */
(function () {
  const css = `@font-face{font-family:KidHand;src:url(../fonts/kidhand.woff2) format('woff2');font-display:swap}
.dyW{position:absolute;transform:translate(-50%,-50%);font-family:KidHand,'Comic Sans MS',cursive;color:#1d4fb8;white-space:nowrap;pointer-events:none;z-index:2;line-height:.85;text-align:center}
.dyW b{display:block;font-weight:400}.dyW small{display:block;font-size:.42em;line-height:1}
.dyW.tot{color:#c0392b;font-weight:700}
.dySide{border:1px solid var(--bd,#d9d4c7);border-radius:10px;background:var(--card,#fff);overflow:hidden;font-size:14px;align-self:start}
.dySide table{border-collapse:collapse;width:100%}
.dySide th,.dySide td{border-bottom:1px solid var(--bd,#d9d4c7);padding:5px 8px;text-align:left}
.dySide th{font-size:12px;color:var(--mut,#6b6b6b)}
.dySide td.v{font-family:KidHand,'Comic Sans MS',cursive;color:#1d4fb8;font-size:26px;line-height:1;min-width:80px}
.dySide tr.tot td{font-weight:700}.dySide tr.tot td.v{color:#c0392b}
.dySide tr.today td{background:rgba(255,214,0,.16)}`;
  const DAYS = ['Mon', 'Tues', 'Wed', 'Thur', 'Fri', 'Sat', 'Sun'];
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function week() { const t = new Date(); t.setHours(12, 0, 0, 0); const m = new Date(t); m.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return DAYS.map((_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return key(d); }); }
  const fmt = (s) => (!s ? '' : s < 60 ? '1 min' : s < 3600 ? Math.round(s / 60) + ' min' : Math.floor(s / 3600) + ' h ' + Math.round((s % 3600) / 60) + ' m');
  const load = () => { try { return JSON.parse(localStorage.getItem('la.pglog')) || {}; } catch (e) { return {}; } };
  window.Diary = {
    init(o) {
      this.o = o; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      this.draw(); try { document.fonts.load('20px KidHand').then(() => this.draw()); } catch (e) {} addEventListener('reading-diary', () => this.draw()); addEventListener('resize', () => this.draw());
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.draw(); });
    },
    draw() {
      const o = this.o, L = (load()[o.book]) || {}, wk = week(), today = key(new Date());
      for (const pg of o.pages()) {
        const id = pg.id, d = L[id] || {}, vals = wk.map((k) => d[k] || 0), tot = vals.reduce((a, b) => a + b, 0);
        if (o.side) {
          let box = pg.el.querySelector(':scope > .dySide');
          if (!box) { box = document.createElement('aside'); box.className = 'dySide'; pg.el.appendChild(box); pg.el.classList.add('hasDiary'); }
          box.innerHTML = `<table><tr><th>Day</th><th>Time spent</th></tr>${DAYS.map((n, i) => `<tr${wk[i] === today ? ' class="today"' : ''}><td>${n}</td><td class="v">${fmt(vals[i])}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td class="v">${fmt(tot)}</td></tr></table>`;
        } else {
          const sp = o.spots[+id.replace(/\D/g, '')]; if (!sp) continue;
          pg.el.querySelectorAll(':scope > .dyW').forEach((e) => e.remove());
          const fs = Math.max(18, pg.el.clientWidth * 0.062);
          vals.concat([tot]).forEach((v, i) => { if (!v) return; const e = document.createElement('span'); e.className = 'dyW' + (i === 7 ? ' tot' : '');
            e.style.cssText = `left:${sp[0] + 3.95}%;top:${sp[2 + i] + (i === 7 ? 1.3 : 0)}%;font-size:${fs}px`; const m = Math.max(1, Math.round(v / 60)); e.innerHTML = `<b>${m}</b><small>min</small>`; pg.el.appendChild(e); });
        }
      }
    }
  };
})();
