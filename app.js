{
const P = window.Plan, { EX, G } = P, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = n => (Math.round(n * 10) / 10).toLocaleString('de-DE');
const D = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], DS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const pad = n => String(n).padStart(2, '0');
const dm = d => +d.slice(8) + '.' + +d.slice(5, 7) + '.';
const today = () => { const x = new Date(); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
const hm = () => { const x = new Date(); return pad(x.getHours()) + ':' + pad(x.getMinutes()); };

/* ---------- Icons: eigene Form, alles aus schrägen Balken ---------- */
const I = {
  heute: '<path d="M4 9 7 3h13l-3 6zM9 13l-3 8M13 13l1 8M17 12l5 8"/>', woche: '<path d="M8 3 4 21M14 3l-4 18M20 3l-4 18M5 9h15"/>',
  workout: '<path d="M7 4 4 20M11 6 9 18M10 12h5M16 6l-2 12M21 4l-3 16"/>', progress: '<path d="M3 21l2-7h4l-2 7M10 21l3-12h4l-3 12M17 21l4-18"/>',
  check: '<path d="M3 13l6 6L21 4" stroke-width="4"/>', plus: '<path d="M13 3l-2 18M3 12h18" stroke-width="3.4"/>', minus: '<path d="M3 12h18" stroke-width="3.4"/>',
  x: '<path d="M5 4l14 16M20 4L4 20" stroke-width="3"/>', l: '<path d="M16 3 7 12l7 9" stroke-width="3.2"/>', r: '<path d="M10 3l7 9-9 9" stroke-width="3.2"/>',
  play: '<path d="M7 3l14 9L4 21z" fill="currentColor"/>', test: '<path d="M7 3h14l-4 18H3zM10 9h6M9 14h5"/>', match: '<path d="M6 3h15l-2 10H4zM10 6h7l-1 5H9zM9 13l1 8M15 13l-1 8M10 17h4"/>',
  tired: '<path d="M3 8h9L4 19h9M14 3h7l-6 8h7"/>', move: '<path d="M8 4 5 20M12 12h9M17 6l4 6-6 6"/>', pencil: '<path d="M4 20l2-6L17 3l4 4L10 18z"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- Gezeichnete Übungen, solange es kein Foto gibt ---------- */
const fig = (parts, extra) => `<svg class="pg" viewBox="0 0 360 240" aria-hidden="true"><defs><linearGradient id="gb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8d8379"/><stop offset="1" stop-color="#3b3530"/></linearGradient></defs><path d="M20 222H340" stroke="#ff7a10" stroke-width="2" opacity=".5"/>${extra}<g fill="none" stroke="#756b61" stroke-linecap="round" stroke-linejoin="round">${parts}</g></svg>`;
const hd = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#756b61" stroke="none"/>`;
const PIC = {
  box: fig(`<path d="M250 95 272 50" stroke-width="32"/><path d="M250 98 296 112 268 143 288 145" stroke-width="20"/><path d="M272 48 302 74 328 60" stroke-width="13"/>${hd(287, 20)}<path d="M256 101 292 112" stroke="#ff7a10" stroke-width="13"/>`, '<path d="M212 154h116l-8 68H220z" fill="#1f1a16" stroke="#ff7a10" stroke-width="3"/><path d="M70 212C80 90 150 40 218 82" fill="none" stroke="#ff7a10" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round"/><path d="M204 66l18 18-26 6" fill="none" stroke="#ff7a10" stroke-width="4"/>'),
  beinbeuger: fig(`<path d="M128 138 122 74" stroke-width="34"/><path d="M130 142 212 140 196 200" stroke-width="22"/><path d="M196 204 218 208" stroke-width="14"/><path d="M122 72 150 108 178 112" stroke-width="13"/>${hd(126, 36)}<path d="M142 147 198 146" stroke="#ff7a10" stroke-width="13"/>`, '<g fill="none" stroke="#2f2923" stroke-width="16" stroke-linecap="round"><path d="M92 54 100 162H190M140 166V218M176 112V140"/></g><path d="M212 140 290 158" stroke="#3a332d" stroke-width="20" stroke-linecap="round"/><path d="M284 182C270 204 250 212 236 210M248 200l-14 10 14 10" fill="none" stroke="#ff7a10" stroke-width="4"/><circle cx="182" cy="206" r="12" fill="#ff7a10"/>'),
  hipthrust: fig(`<path d="M104 112 190 112" stroke-width="33"/><path d="M192 112 274 112 268 206 290 208" stroke-width="22"/><path d="M108 106 140 80 184 84" stroke-width="12"/>${hd(70, 98)}<path d="M178 125 222 122" stroke="#ff7a10" stroke-width="14"/>`, '<path d="M48 134h72v16H48zM60 150v72M108 150v72" fill="#2f2923" stroke="#2f2923" stroke-width="9"/><path d="M196 200v-44M184 168l12-14 12 14" fill="none" stroke="#ff7a10" stroke-width="4"/>') .replace('</g></svg>', '</g><circle cx="196" cy="78" r="38" fill="#15110e" stroke="#ff7a10" stroke-width="4"/><circle cx="196" cy="78" r="9" fill="#ff7a10"/></svg>'),
};
const pic = id => EX[id].img ? `<img src="img/${EX[id].img}.webp" alt="" loading="eager" decoding="async">` : PIC[id];

/* ---------- Speicher: sofort lokal, dann in deinen privaten Online-Speicher ---------- */
const LS = 'flutlicht1', COL = 'flutlicht';
let docs = {}, dirty = new Set(), db = null, synced = false, cloud = 'wait', W = null, store;
try { const c = JSON.parse(localStorage.getItem(LS) || '{}'); docs = c.docs || {}; dirty = new Set(c.dirty || []); W = c.W || null; } catch (e) {}
const keep = () => { try { localStorage.setItem(LS, JSON.stringify({ docs, dirty: [...dirty], W })); } catch (e) {} };
const WEB = !(window.claude && claude.use);
function derive() {
  P.load(docs.plan || window.PLAN_DATA);
  store = { settings: docs.settings || {}, matches: {}, logs: {}, prog: { start: docs.prog_start, end: docs.prog_end } };
  for (const [k, v] of Object.entries(docs)) { if (k.startsWith('match_')) store.matches[k] = v; if (k.startsWith('log_') && !v.del) store.logs[k] = v; }
}
function save(id, o) { docs[id] = { ...o, u: Date.now() }; dirty.add(id); derive(); keep(); flushSoon(); }
const setS = (key, k, v) => { const s = { ...(docs.settings || {}) }; if (k === null) s[key] = v; else s[key] = { ...s[key], [k]: v }; save('settings', s); };
let ft, flushing = false;
const flushSoon = (ms = 500) => { clearTimeout(ft); ft = setTimeout(flush, ms); };
async function flush() {
  if (!db || !synced || flushing) return; flushing = true;
  try {
    for (const id of [...dirty]) { const d = docs[id], u = d.u; await db.doc(COL + '/' + id).set(JSON.parse(JSON.stringify(d))); if (docs[id].u === u) dirty.delete(id); }
    cloud = 'ok';
  } catch (e) { cloud = 'err'; flushSoon(15000); }
  flushing = false; keep(); if (dirty.size && cloud === 'ok') flushSoon(); showCloud();
}
function merge(snap) {
  let ch = false;
  snap.docs.forEach(s => {
    const r = s.data(), l = docs[s.id]; if (!r) return;
    if (!l || (!dirty.has(s.id) && (r.u || 0) > (l.u || 0))) { docs[s.id] = JSON.parse(JSON.stringify(r)); ch = true; }
    else if (dirty.has(s.id) && !synced && s.id === 'settings') {
      const m = { ...r, ...l }; for (const k in m) if (r[k] && l[k] && typeof l[k] === 'object') m[k] = { ...r[k], ...l[k] };
      docs[s.id] = m; ch = true;
    } else if (dirty.has(s.id) && (r.u || 0) > (l.u || 0)) { docs[s.id] = JSON.parse(JSON.stringify(r)); dirty.delete(s.id); ch = true; }
  });
  if (snap.metadata && snap.metadata.fromCache) { if (ch) { derive(); keep(); refresh(); } return; }
  synced = true; cloud = 'ok';
  Object.keys(docs).forEach(id => { if (!snap.docs.some(s => s.id === id)) dirty.add(id); });
  if (ch) { derive(); refresh(); } keep(); flushSoon(50); showCloud();
}
async function connect() {
  try { db = window.claude && claude.use ? await claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { cloud = 'local'; showCloud(); return; }
  try { db.collection(COL).onSnapshot(merge, () => { cloud = 'err'; showCloud(); }); } catch (e) { cloud = 'err'; showCloud(); }
}
const cloudText = () => ({ wait: 'Verbinde mit deinem Speicher', ok: 'Alles gespeichert', err: 'Auf dem Handy gesichert, Upload folgt', local: WEB ? 'Auf diesem Handy gespeichert' : 'Nur auf diesem Gerät gespeichert' })[cloud];
const showCloud = () => { const e = $('#cloud'); if (e) e.textContent = cloudText(); };
addEventListener('online', () => flushSoon(50));

/* ---------- Auswertung ---------- */
const logs = () => Object.entries(store.logs).map(([id, l]) => ({ id, ...l })).sort((a, b) => (a.start || 0) - (b.start || 0));
const doneSets = (l, ex) => ((l.ex || {})[ex] || []).filter(Boolean);
const lastSets = (ex, not) => { const l = logs().filter(l => l.id !== not && doneSets(l, ex).length).pop(); return l ? doneSets(l, ex) : null; };
const best = (ex, l) => { const s = doneSets(l, ex); return s.length ? Math.max(...s.map(x => EX[ex].t === 'time' ? x.r : x.kg || 0)) : 0; };
const setTxt = (ex, s) => EX[ex].t === 'time' ? `${s.r} Sek.${s.kg ? ' + ' + num(s.kg) + ' kg' : ''}` : (s.kg ? num(s.kg) + ' kg × ' : '') + s.r + (s.kg ? '' : ' Wdh.');
function stats(l) {
  let vol = 0, sets = 0, reps = 0, last = l.start; const rec = [], first = [];
  const prev = logs().filter(x => x.id !== l.id && (x.start || 0) < l.start);
  for (const { id } of l.items) {
    const s = doneSets(l, id); if (!s.length) continue; sets += s.length;
    for (const x of s) { last = Math.max(last, x.at || 0); if (EX[id].t !== 'time') { reps += x.r; vol += x.r * (x.kg || 0) * (EX[id].f || 1); } }
    const b = best(id, l), p = Math.max(0, ...prev.map(x => best(id, x)));
    if (b && EX[id].t !== 'body') (p ? (b > p && rec.push([id, b, p])) : first.push([id, b]));
  }
  return { vol, sets, reps, min: Math.max(1, Math.round((last - l.start) / 6e4)), rec, first };
}
const logId = (date, kind) => `log_${date}_${kind}`;
const dayDone = d => { const g = d.gym; return g && (store.logs[logId(d.date, g.kind)] || {}).end ? store.logs[logId(d.date, g.kind)] : null; };

/* ---------- Bausteine ---------- */
const fs = t => { const L = Math.max(...t.replace(/<[^>]+>/g, '').split(/[\s\u00ad]/).map(x => x.length)); return `--fs:${(200 / L).toFixed(1)}`; };
const embers = n => Array.from({ length: n }, (_, i) => `<i class="em" style="left:${(i * 37 + 11) % 100}%;--t:${6 + i * 1.7 % 6}s;--d:-${i * 2.3 % 9}s;--dx:${(i * 53 % 90) - 45}px"></i>`).join('');
const hallSvg = `<svg viewBox="0 0 390 620" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="none" stroke="#fff" opacity=".17"><path d="M236 84h140v92H236z" stroke-width="4"/><path d="M280 122h52v40h-52z" stroke-width="3"/></g><path d="M276 178h60" stroke="#ff7a10" stroke-width="5" opacity=".75"/><g stroke="#fff" opacity=".14" fill="none"><path d="M280 182l10 46M294 182l4 46M306 182v46M318 182l-4 46M332 182l-10 46M284 200h44M288 215h36"/></g><g stroke="#ff7a10" fill="none" opacity=".28" stroke-width="2"><path d="M-40 470H430M306 470 390 620M306 470 190 620"/><ellipse cx="306" cy="560" rx="150" ry="40"/></g></svg>`;
function events(d) {
  const e = []; const A = (t, b, s = '', c = '') => e.push({ t, b, s, c });
  if (d.school) A(d.school, 'Schule aus', d.exam ? d.exam + ' heute' : '');
  if (d.measure) A('11:00', 'Fortschritt messen', 'Sprunghöhe, Kraft, Plank', 'mess');
  if (d.gym) A(d.gym.time, `${G[d.gym.kind].n}: ${G[d.gym.kind].t}`, `${d.gym.min} Min.${d.gym.light ? ', leicht' : ''}${d.gym.tired ? ', weniger Sätze' : ''}`, 'gym');
  if (d.ball) A(d.ball[0], 'Basketball', d.ball[1] ? 'bis ' + d.ball[1] : 'Training');
  if (d.match) A(d.match.time, 'Match: ' + d.match.opp, d.match.loc, 'gym');
  e.sort((a, b) => a.t.localeCompare(b.t));
  if (d.learn) e.push({ t: 'Frei', b: d.learn, s: d.notes.join(', '), c: '' });
  return e;
}
const timeline = (d, live) => { const ev = events(d); let nxt = live ? ev.find(e => e.t >= hm() && e.t !== 'Frei') : null; return ev.map((e, i) => `<li class="in ${live && e.t < hm() && e.t !== 'Frei' ? 'past' : ''} ${e === nxt ? 'now' : ''}" style="--i:${i + 3}"><time class="h">${e.t}</time><div><b>${esc(e.b)}</b><span class="mut sm">${esc(e.s)}</span></div></li>`).join(''); };

/* ---------- Heute ---------- */
let tab = 'heute', wkMon = null, lit = false, exSel = null;
const V = {
  heute() {
    const t = today(), d = P.day(t, store), pre = t < P.START, g = d.gym, done = dayDone(d), open = g && store.logs[logId(t, g.kind)];
    let title, meta, btn = '';
    if (pre) { const n = P.diff(t, P.START); title = 'Bereit?'; meta = n === 1 ? 'Morgen geht’s los: Montag, 28.12.' : `Noch ${n} Tage bis zum Start am 28.12.`; btn = B('goWeek', 'Plan ansehen'); }
    else if (d.match) { title = 'Matchday'; meta = `<span class="h clock o">${d.match.time}</span><span>${esc(d.match.opp)}<br><span class="mut">${esc(d.match.loc)}</span></span>`; }
    else if (done) { title = 'Geschafft'; const s = stats(done); meta = `<span>${G[g.kind].n} erledigt: ${s.sets} Sätze in ${s.min} Min.</span>`; btn = B('showFin', 'Ergebnis ansehen', `data-id="${logId(t, g.kind)}"`); }
    else if (g) { title = G[g.kind].t; meta = `<span class="h clock o">${g.time}</span><span>${G[g.kind].n}<br><span class="mut">${g.items.length} Übungen, ${g.min} Min.</span></span>`; btn = B('start', open ? 'Weiter trainieren' : 'Training starten', `data-kind="${g.kind}"`, 'play'); }
    else if (d.ball) { title = 'Basketball'; meta = `<span class="h clock o">${d.ball[0]}</span><span>${d.ball[1] ? 'bis ' + d.ball[1] : 'Heute kein Gym'}</span>`; }
    else { title = esc(d.pause || 'Frei'); meta = d.learn ? `<span>${esc(d.learn)}</span>` : '<span>Erholung macht dich stärker.</span>'; }
    if (d.measure && !(store.prog[t === P.END5 ? 'end' : 'start'])) { const M = `data-slot="${t === P.END5 ? 'end' : 'start'}"`; btn = g && !done ? `<div class="go duo">${B('measure', 'Messen', M)}${B('start', open ? 'Weiter' : 'Training', `data-kind="${g.kind}"`, 'play', 'sec')}</div>` : B('measure', 'Fortschritt messen', M); }
    const show = pre ? P.day(P.START, store) : d, m = P.matches(store).find(m => m.date + m.time >= t + hm()), test = (store.settings.test || {})[P.monday(t)], tired = (store.settings.tired || {})[t];
    let nx = null; if (!g && !d.match) for (let i = 1; i < 21 && !nx; i++) { const x = P.day(P.add(t, i), store); if (x.gym) nx = x; }
    const Q = [['test', 'Testwoche', 'test', test], ['match', 'Match', 'match', 0], ['tired', 'Bin müde', 'tired', tired], ['move', 'Tag verschieben', 'move', 0]];
    const html = `<div class="hero ${lit ? '' : 'lit'}"><div class="hall">${hallSvg}</div><div class="beam"></div><div class="bulb"></div><img class="ath" src="img/hero.webp" alt="Athlet mit Basketball im Flutlicht"><div class="fade"></div>${embers(9)}
      <div class="hd in"><div><b class="h">${D[P.dow(t)]}</b><span class="mut">${dm(t)}</span></div></div>
      <div class="hx"><h1 class="h t in" style="--i:1;${fs(title)}">${title}</h1><div class="meta in" style="--i:2">${meta}</div>${btn ? `<div class="in" style="--i:3;margin-top:18px">${btn}</div>` : ''}</div></div>
      ${events(show).length ? `<h2 class="h sec">${pre ? 'Dein erster Tag' : 'Dein Tag'}</h2><ul class="tl">${timeline(show, !pre)}</ul>` : ''}
      ${nx && !pre ? `<h2 class="h sec">Als Nächstes</h2><ul class="tl"><li class="in"><time class="h">${DS[nx.i]}</time><div><b>${G[nx.gym.kind].n}: ${G[nx.gym.kind].t}</b><span class="mut sm">${D[nx.i]}, ${dm(nx.date)} um ${nx.gym.time}</span></div></li></ul>` : ''}
      <h2 class="h sec">Planänderung?</h2><div class="quick">${Q.map(([a, n, i, on], k) => `<button class="q in ${on ? 'on' : ''}" style="--i:${k + 4}" data-a="${a}">${ic(i)}<span class="h">${n}</span></button>`).join('')}</div>
      ${m ? `<button class="next in" data-a="match" style="--i:6"><span class="h big" data-n="${P.diff(t, m.date)}">${P.diff(t, m.date)}</span><span><span class="mut">${P.diff(t, m.date) === 1 ? 'Tag' : 'Tage'} bis zum Match</span><b class="h" style="display:block;font-size:34px;margin:4px 0">${esc(m.opp)}</b><span class="mut">${DS[P.dow(m.date)]} ${dm(m.date)}, ${m.time}, ${esc(m.loc)}</span></span></button>` : ''}
      <p class="rule"><b>2 bis 3 Wiederholungen vor dem Limit aufhören.</b> 8 bis 9 Stunden schlafen. Bei Gelenkschmerz oder stechendem Schmerz sofort stoppen.</p>`;
    lit = true; return html;
  },
  woche() {
    const w = P.week(wkMon, store), t = today(), s = store.settings, ex = P.canExtra(wkMon, store), trip = P.tripWeek(wkMon);
    const gyms = w.days.filter(d => d.gym).length;
    return `<div class="top"><div><h1 class="h">${w.nr <= 5 ? 'Woche ' + w.nr : dm(wkMon)}</h1><p>${dm(wkMon)} bis ${dm(P.add(wkMon, 6))} · ${gyms}× Gym${w.matches.length ? ` · ${w.matches.length} Match${w.matches.length > 1 ? 'es' : ''}` : ''}</p></div><div style="display:flex;gap:8px"><button class="sq" data-a="wk" data-d="-7" aria-label="Woche zurück" ${wkMon <= P.START ? 'disabled' : ''}>${ic('l')}</button><button class="sq" data-a="wk" data-d="7" aria-label="Nächste Woche" ${wkMon >= P.monday(P.LAST) ? 'disabled' : ''}>${ic('r')}</button></div></div>
    <div class="strip">${w.days.map((d, i) => `<button data-a="day" data-i="${i}" class="${d.date === t ? 'today' : ''}" aria-label="${D[i]}">${DS[i]}<b class="h">${+d.date.slice(8)}</b><i class="${d.match ? 'm' : d.gym ? 'g' : d.ball ? 'bl' : ''}"></i></button>`).join('')}</div>
    <div class="snap days" id="days">${w.days.map(dayCard).join('')}</div>
    <h2 class="h sec">Diese Woche</h2><div class="pad">
      ${sw('testT', 'Testwoche', 'Kurzes Gym am Di und Do, Sonntag lernen', w.test)}
      ${ex ? sw('extra', '4. Gym-Tag', 'Nur wenn du fit bist: Gym B auf Mi und Do geteilt', (s.extra || {})[wkMon]) : ''}
      <button class="row" data-a="match"><span class="o" style="font-size:28px;display:flex">${ic('match')}</span><span><b>Matches</b><span class="mut sm">Eintragen, ändern, löschen</span></span>${ic('r')}</button>
      ${trip ? `<div class="row" style="display:block"><b>${esc(P.trip.name)} ${dm(P.trip.from)} bis ${dm(P.trip.to)}</b><p class="mut sm" style="margin:2px 0 12px">Danach bis ${dm(P.trip.until)} nur einmal leicht Gym B</p><div class="seg" style="--n:3">${[['', 'Offen'], ['ja', 'Ja'], ['nein', 'Nein']].map(([v, n]) => `<button class="h ${(s.trip || '') === v ? 'on' : ''}" data-a="trip" data-v="${v}">${n}</button>`).join('')}</div></div>` : ''}</div>`;
  },
  workout() {
    const t = today(), d = t < P.START ? {} : P.day(t, store), k = d.gym && d.gym.kind, list = ['A', 'B', 'C']; if (k && !list.includes(k)) list.unshift(k); else if (k) { list.splice(list.indexOf(k), 1); list.unshift(k); }
    const L = logs().filter(l => l.end).reverse().slice(0, 12);
    return `<div class="top"><h1 class="h">Workout</h1></div>${list.map((x, i) => `<button class="gc in lk-${G[x].look}" style="--i:${i}" data-a="prev" data-kind="${x}"><span class="bgp"><img src="img/${{ A: 'goblet', B: 'kurzhantel', C: 'latzug' }[G[x].look]}.webp" alt=""></span><span class="h L">${G[x].look}</span>${x === k ? `<span class="slab td">Heute ${d.gym.time}</span>` : ''}<span class="x"><span class="h n">${G[x].of ? G[x].n + '<br>' : ''}${G[x].t}</span><span>${G[x].min} Min.</span></span></button>`).join('')}
    <h2 class="h sec">Verlauf</h2>${L.length ? `<div class="pad">${L.map(l => { const s = stats(l); return `<button class="row" data-a="showFin" data-id="${l.id}"><span class="h o" style="font-size:36px;width:34px">${G[l.kind].look}</span><span><b>${G[l.kind].t}</b><span class="mut sm">${DS[P.dow(l.date)]} ${dm(l.date)} · ${s.sets} Sätze · ${s.min} Min.</span></span><span class="h" style="font-size:28px">${num(s.vol)} kg</span></button>`; }).join('')}</div>` : '<p class="empty">Hier landet jedes fertige Training. Das erste wartet schon.</p>'}`;
  },
  progress() {
    const t = today(), all = logs().filter(l => l.end); let plan = 0, did = 0;
    const cols = [0, 1, 2, 3, 4].map(i => { const m = P.add(P.START, i * 7), n = P.week(m, store).days.filter(d => d.gym).length, x = all.filter(l => P.monday(l.date) === m).length; plan += n; did += x; return `<div><div class="c ${P.monday(t) === m ? 'now' : ''}">${Array.from({ length: Math.max(n, x) }, (_, j) => `<i class="${Math.max(n, x) - j <= x ? 'on' : ''}"></i>`).join('')}</div><p>W${i + 1}</p></div>`; }).join('');
    const ids = [...new Set(all.flatMap(l => l.items.map(x => x.id)))].filter(id => EX[id].t !== 'body' && all.some(l => best(id, l))); if (!ids.includes(exSel)) exSel = ids[0];
    const a = store.prog.start, b = store.prog.end;
    return `<div class="top"><div><h1 class="h">Progress</h1><p>5 Wochen, 28.12. bis 31.1.</p></div></div>
    <div class="pad" style="display:flex;align-items:baseline;gap:14px;margin-bottom:10px"><span class="h o" style="font-size:112px;line-height:.8" data-n="${did}">${did}</span><span class="mut">von ${plan} Gym-Trainings<br>in 5 Wochen geschafft</span></div><div class="wk5">${cols}</div>
    <h2 class="h sec">Deine 4 Werte</h2><div class="ms">${MS.map(([k, n, u], i) => { const x = a && a[k], y = b && b[k], v = y || x; return `<div class="mc in" style="--i:${i}"><h3>${n}</h3><div class="h v">${v ? `<span data-n="${v}">${num(v)}</span> <small>${u}</small>` : '<span class="mut">–</span>'}</div><p>${x && y ? `<b class="o">${y >= x ? '+' : '−'}${num(Math.abs(y - x))} ${u}</b> seit 30.12.` : x ? 'Start, Vergleich am 31.1.' : 'Messen am 30.12.'}</p></div>`; }).join('')}</div>
    <div class="pad" style="margin-top:16px">${B('measure', a && t > '2027-01-15' ? 'Endwerte eintragen' : a ? 'Startwerte ändern' : 'Startwerte eintragen', `data-slot="${a && t > '2027-01-15' ? 'end' : 'start'}"`, '', 'sec slim')}</div>
    <h2 class="h sec">Verlauf pro Übung</h2>${ids.length ? `<div class="chips">${ids.map(id => `<button class="${id === exSel ? 'on' : ''}" data-a="exsel" data-id="${id}">${EX[id].n}</button>`).join('')}</div><div class="ch">${chart(exSel, all)}</div>` : '<p class="empty">Nach deinem ersten Workout siehst du hier, wie deine Gewichte steigen.</p>'}
    <h2 class="h sec">Sicherung</h2><div class="pad"><p class="mut" style="margin-bottom:14px"><span id="cloud">${cloudText()}</span>. ${WEB ? 'Sichere ab und zu alles, zum Beispiel vor einem Handywechsel.' : 'Hier nimmst du Plan und Trainings in die installierte App mit.'}</p>${B('backup', 'Sichern oder laden', '', '', 'sec slim')}</div>`;
  },
};
const MS = [['jump', 'Sprunghöhe', 'cm', 1], ['goblet', 'Goblet Squat, 10 Wdh.', 'kg', 1], ['brust', 'Brustpresse, 10 Wdh.', 'kg', 2.5], ['plank', 'Plank', 'Sek.', 5]];
const B = (a, t, at = '', i = '', c = '') => `<button class="slab btn ${c}" data-a="${a}" ${at}>${i ? ic(i) : ''}${t}</button>`;
const sw = (a, n, s, on) => `<button class="row ${on ? 'on' : ''}" data-a="${a}" role="switch" aria-checked="${!!on}"><span><b>${n}</b><span class="mut sm">${s}</span></span><span class="sw"></span></button>`;
function dayCard(d, i) {
  const g = d.gym, done = dayDone(d), past = d.date < today(), title = d.match ? 'Match' : g ? G[g.kind].t : esc(d.pause) || (d.ball ? 'Basketball' : d.learn ? 'Lernen' : 'Frei');
  return `<article class="dc inx ${g ? 'lk-' + G[g.kind].look : ''}" style="--i:${i}">${g ? `<div class="bgp"><img src="img/${{ A: 'goblet', B: 'kurzhantel', C: 'latzug' }[G[g.kind].look]}.webp" alt=""></div>` : d.match || d.ball ? `<div class="bgp" style="opacity:${d.match ? 1 : .45}"><div class="hall">${hallSvg}</div><div class="beam"></div></div>` : ''}
  <p class="d">${D[i]}, ${dm(d.date)}${d.date === today() ? ' · Heute' : ''}</p><h2 class="h t ${d.match ? 'o' : ''}" style="${fs(title)}">${title}</h2>
  <ul>${events(d).map(e => `<li><span class="h ${e.c === 'gym' ? 'o' : ''}">${e.t}</span><span>${esc(e.b)}${e.b === 'Schule aus' && e.s ? ', ' + esc(d.exam) : ''}</span></li>`).join('') || `<li class="mut">${d.pause ? 'Pause vom Training' : 'Erholen und gut schlafen'}</li>`}</ul>
  ${done ? `<div class="acts"><button class="slab" data-a="showFin" data-id="${logId(d.date, g.kind)}">Erledigt ${ic('check')}</button></div>` : !past && (g || d.skipped) ? `<div class="acts">${g ? `<button class="slab sec2" data-a="edit" data-date="${d.date}">Ändern</button><button class="slab" data-a="prev" data-kind="${g.kind}" data-date="${d.date}">Übungen</button>` : `<button class="slab sec2" data-a="unrest" data-date="${d.date}">Doch trainieren</button>`}</div>` : ''}</article>`;
}
function chart(id, all) {
  const p = all.filter(l => best(id, l)).map(l => ({ d: l.date, v: best(id, l) })).slice(-12), u = EX[id].t === 'time' ? 'Sek.' : 'kg', w = Math.min(innerWidth, 480) - 40, h = 200;
  const mx = Math.max(...p.map(x => x.v)), mn = Math.min(...p.map(x => x.v)), sp = mx - mn || mx * .2 || 1, X = i => p.length === 1 ? w / 2 : 26 + i * (w - 62) / (p.length - 1), Y = v => 150 - (mx === mn ? .5 : (v - mn) / sp) * 100;
  const pts = p.map((x, i) => `${X(i)},${Y(x.v)}`).join(' '), e = p.length - 1;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${EX[id].n}: ${p.map(x => dm(x.d) + ' ' + num(x.v) + ' ' + u).join(', ')}"><path d="M0 170H${w}" stroke="#2b2621"/>${e ? `<polygon points="${X(0)},170 ${pts} ${X(e)},170" fill="#ff7a10" opacity=".13"/><polyline points="${pts}" fill="none" stroke="#ff7a10" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${p.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="${i === e ? 8 : 4.5}" fill="#ff7a10" stroke="#060504" stroke-width="2"/>${i === e || (i === 0 && e) ? `<text x="${X(i)}" y="${Y(x.v) - 18}" text-anchor="middle" fill="#f8f3ec" font-family="Halle" font-style="italic" font-weight="900" font-size="${i === e ? 34 : 24}">${num(x.v)} ${u}</text><text x="${X(i)}" y="192" text-anchor="middle" fill="#a59c92" font-size="15">${dm(x.d)}</text>` : ''}`).join('')}</svg>`;
}

/* ---------- Ansicht wechseln ---------- */
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function countUp(root) { if (still) return; root.querySelectorAll('[data-n]').forEach(e => { const n = +e.dataset.n, t0 = performance.now(), T = 900, dec = n % 1 ? 1 : 0; if (!n) return; const f = t => { const p = Math.min(1, Math.max(0, (t - t0) / T)), v = n * (1 - (1 - p) ** 4); e.textContent = p === 1 ? num(n) : num(+v.toFixed(dec)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); }
function go(t, enter = true) {
  tab = t; const v = $('#view'), y = v.scrollTop; if (t === 'woche' && (!wkMon || (enter && enter !== 'keep'))) wkMon = P.monday(today()) < P.START ? P.START : P.monday(today()) > P.monday(P.LAST) ? P.monday(P.LAST) : P.monday(today());
  const dx = !enter && $('#days') ? $('#days').scrollLeft : null;
  v.innerHTML = V[t](); v.classList.toggle('enter', !!enter); v.scrollTop = enter ? 0 : y;
  $('#nav').innerHTML = [['heute', 'Heute'], ['woche', 'Woche'], ['workout', 'Workout'], ['progress', 'Progress']].map(([k, n]) => `<button data-a="tab" data-t="${k}" class="${k === t ? 'on' : ''}" ${k === t ? 'aria-current="page"' : ''}>${ic(k)}${n}</button>`).join('');
  if (enter) countUp(v);
  if (t === 'woche') {
    const s = $('#days'), mark = () => { const c = [...s.children], m = s.scrollLeft + s.clientWidth / 2; let b = 0; c.forEach((e, i) => { if (Math.abs(e.offsetLeft + e.offsetWidth / 2 - m) < Math.abs(c[b].offsetLeft + c[b].offsetWidth / 2 - m)) b = i; }); document.querySelectorAll('.strip button').forEach((e, i) => e.classList.toggle('sel', i === b)); };
    let q; s.addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); }, { passive: true });
    s.style.scrollSnapType = 'none'; if (dx !== null) s.scrollLeft = dx; else toDay(P.monday(today()) === wkMon ? P.dow(today()) : 0, 'instant'); s.style.scrollSnapType = ''; mark();
  }
}
const toDay = (i, b = 'smooth') => { const s = $('#days'), c = s.children[i]; s.scrollTo({ left: c.offsetLeft - (s.clientWidth - c.offsetWidth) / 2, behavior: still ? 'instant' : b }); };
function refresh() { if (!W || $('#wo').hidden) go(tab, false); }
let tt; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
let opener; function sheet(html) { const s = $('#sheet'); if (!$('#app').classList.contains('open')) opener = document.activeElement; s.innerHTML = `<button class="sq x" data-a="close" aria-label="Schließen">${ic('x')}</button>${html}`; s.inert = false; s.scrollTop = 0; $('#app').classList.add('open'); s.focus({ preventScroll: true }); }
function close() { $('#app').classList.remove('open'); $('#sheet').inert = true; if (opener && opener.isConnected) opener.focus({ preventScroll: true }); }
const opt = (a, t, s, at = '', c = '') => `<button class="opt ${c}" data-a="${a}" ${at}><b class="h">${t}</b><span>${s}</span></button>`;

/* ---------- Workout ---------- */
const cur = () => W && store.logs[W.id];
function start(kind, date) {
  const id = logId(date, kind);
  if (!store.logs[id]) {
    const d = date < P.START ? {} : P.day(date, store), g = d.gym && d.gym.kind === kind ? d.gym : { noBox: P.week(P.monday(date), store).matches.length > 0, tired: (store.settings.tired || {})[date] === 'light' };
    save(id, { date, kind, start: Date.now(), light: !!g.light, items: P.items(kind, date, g), ex: {} });
  }
  audio(); W = { id, idx: 0, v: {} }; const l = cur(), f = l.items.findIndex(x => doneSets(l, x.id).length < x.sets); if (Object.keys(l.ex).length) W.idx = f < 0 ? l.items.length + 1 : f + 1;
  keep(); close(); openWo();
}
const val = (id, l) => {
  if (W.v[id]) return W.v[id]; const it = l.items.find(x => x.id === id), own = doneSets(l, id).pop(), old = lastSets(id, W.id), st = EX[id].step || 1;
  let kg = own ? own.kg : old ? Math.max(...old.map(x => x.kg || 0)) : 0; if (!own && l.light) kg = Math.floor(kg * .8 / st) * st;
  return W.v[id] = { kg: kg || 0, r: own ? own.r : it.lo };
};
const rng = it => it.lo === it.hi ? it.lo : it.lo + '–' + it.hi;
function openWo() {
  const l = cur(); if (!l) { W = null; keep(); return; } const n = l.items.length + 2;
  $('#wo').innerHTML = `<div class="wt"><div class="bars">${l.items.map(() => '<i></i>').join('')}</div><div class="r"><button class="sq" data-a="leave" aria-label="Workout verlassen">${ic('x')}</button><button class="pain" data-a="pain">Schmerz?</button></div></div><div class="snap" id="track">${Array.from({ length: n }, () => '<section class="px"></section>').join('')}</div>`;
  $('#wo').hidden = false; for (let i = 0; i < n; i++) panel(i);
  const tr = $('#track'); tr.scrollLeft = W.idx * tr.clientWidth; let q;
  tr.addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; if (!W) return; const i = Math.round(tr.scrollLeft / tr.clientWidth); if (i !== W.idx) { W.idx = i; keep(); bars(); } }); }, { passive: true });
  bars(); if (W.rest) restTick();
}
const slide = i => { const t = $('#track'); t.scrollTo({ left: i * t.clientWidth, behavior: still ? 'instant' : 'smooth' }); };
function bars() { const l = cur(); [...document.querySelectorAll('.bars i')].forEach((e, i) => { e.style.setProperty('--p', Math.min(1, doneSets(l, l.items[i].id).length / l.items[i].sets)); e.classList.toggle('cur', W.idx === i + 1); }); document.querySelectorAll('.px').forEach((p, i) => p.inert = i !== W.idx); }
function panel(i, fresh = -1) {
  const l = cur(), el = $('#track').children[i], g = G[l.kind];
  if (i === 0) { el.innerHTML = `<div class="pic"><img src="img/${{ A: 'beinpresse', B: 'schulter', C: 'latzug' }[g.look]}.webp" alt=""></div><div class="bd"><h2 class="h">Aufwärmen</h2><ul class="tick" style="margin-bottom:18px">${g.warm.map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul><div class="go">${B('nextp', 'Bin warm')}</div></div>`; return; }
  if (i > l.items.length) { const open = l.items.reduce((a, x) => a + Math.max(0, x.sets - doneSets(l, x.id).length), 0); el.innerHTML = `<div class="sum"><h2 class="h">${open ? 'Fast fertig' : 'Alles drin'}</h2>${l.items.map((x, k) => `<button class="row" data-a="jump" data-i="${k + 1}"><span class="h ${doneSets(l, x.id).length >= x.sets ? 'o' : 'mut'}" style="font-size:30px;width:48px">${doneSets(l, x.id).length}/${x.sets}</span><b>${EX[x.id].n}</b></button>`).join('')}</div><div class="bd" style="margin:0"><div class="go">${B('finish', open ? 'Trotzdem beenden' : 'Workout beenden', Object.values(l.ex).some(a => a.some(Boolean)) ? '' : 'disabled')}</div></div>`; return; }
  const it = l.items[i - 1], e = EX[it.id], sets = (l.ex[it.id] || []), n = Math.max(it.sets, sets.length), c = Array.from({ length: n }, (_, k) => k).find(k => !sets[k]), v = val(it.id, l), old = lastSets(it.id, W.id), time = e.t === 'time';
  const stp = (k, val, lab, st) => `<div class="stp"><div class="v"><input id="${it.id}-${k}" data-k="${k}" data-ex="${it.id}" inputmode="decimal" autocomplete="off" value="${String(val).replace('.', ',')}" aria-label="${lab}"><small>${lab}</small></div><button data-a="step" data-ex="${it.id}" data-k="${k}" data-s="${-st}" aria-label="${lab} weniger">${ic('minus')}</button><button data-a="step" data-ex="${it.id}" data-k="${k}" data-s="${st}" aria-label="${lab} mehr">${ic('plus')}</button></div>`;
  el.innerHTML = `<div class="pic">${pic(it.id)}</div><div class="bd"><h2 class="h">${e.n}</h2><div class="inf"><span class="slab chip">${it.sets} × ${rng(it)}${time ? ' Sek.' : ''}</span><span class="sm">${e.s || e.m}</span><button class="tq" data-a="tech" data-ex="${it.id}">Technik</button></div>
  <div class="last"><span>Letztes Mal</span><b>${old ? setTxt(it.id, old.reduce((a, b) => (time ? b.r > a.r : (b.kg || 0) > (a.kg || 0)) ? b : a)) : 'noch nichts, starte leicht'}</b></div>
  <div class="pips">${Array.from({ length: n }, (_, k) => `<button class="pip ${sets[k] ? 'ok' : k === c ? 'cur' : ''} ${k === fresh ? 'new' : ''}" data-a="undo" data-ex="${it.id}" data-i="${k}" ${sets[k] ? `aria-label="Satz ${k + 1} zurücknehmen"` : 'disabled'}>${sets[k] ? ic('check') + (n > 3 ? '' : time ? sets[k].r + ' s' : sets[k].kg ? num(sets[k].kg) + '×' + sets[k].r : sets[k].r + '×') : 'Satz ' + (k + 1)}</button>`).join('')}</div>
  <div class="st ${e.t === 'body' ? 'one' : ''}">${e.t === 'body' ? '' : stp('kg', v.kg, time ? 'kg extra' : it.id === 'kurzhantel' ? 'kg pro Hantel' : 'kg', e.step)}${stp('r', v.r, time ? 'Sekunden' : 'Wdh.' + (it.id === 'bulgarian' ? ' pro Seite' : ''), time ? 5 : 1)}</div>
  <div class="go">${c === undefined ? B('nextp', i === l.items.length ? 'Zum Abschluss' : 'Nächste Übung') : (time ? B('hold', '', `data-ex="${it.id}" aria-label="Zeit stoppen"`, 'play', 'sec') : '') + B('check', `Satz ${c + 1} fertig`, `data-ex="${it.id}"`, 'check')}</div></div>`;
}
function check(id, r) {
  const l = { ...cur() }, i = l.items.findIndex(x => x.id === id), it = l.items[i], v = val(id, l), arr = [...(l.ex[id] || [])]; let k = 0; while (arr[k]) k++;
  arr[k] = { kg: v.kg, r: r ?? v.r, at: Date.now() }; for (let j = 0; j < arr.length; j++) arr[j] = arr[j] || null; l.ex = { ...l.ex, [id]: arr }; save(W.id, l);
  buzz(20); panel(i + 1, k); panel(l.items.length + 1); bars();
  const more = arr.filter(Boolean).length < it.sets, all = l.items.every(x => doneSets(l, x.id).length >= x.sets), nx = more ? it : l.items.slice(i + 1).find(x => doneSets(l, x.id).length < x.sets) || l.items.find(x => doneSets(l, x.id).length < x.sets);
  if (all) return setTimeout(finish, 650);
  const T = EX[id].rest; W.rest = { end: Date.now() + T * 1e3 + 450, total: T, to: more ? null : l.items.indexOf(nx) + 1, a: EX[nx.id].n, b: more ? `Satz ${arr.filter(Boolean).length + 1} von ${it.sets}` : 'Nächste Übung' }; keep();
  setTimeout(() => W && W.rest && restTick(), 450);
}
/* ---------- Ring: Pause und Halten ---------- */
let rt, ac, wake;
const ring = (h, p, btns) => { $('#rest').innerHTML = `<div class="h h1">${h}</div><div class="ring"><svg viewBox="0 0 210 210"><circle cx="105" cy="105" r="95"/><circle class="p" cx="105" cy="105" r="95"/></svg><div class="h n" id="rn"></div></div><p>${p}</p><div class="go">${btns}</div>`; $('#rest').hidden = false; };
const setRing = (f, t) => { const c = $('#rest .p'), n = $('#rn'); if (!c) return; c.style.strokeDashoffset = 597 * (1 - Math.max(0, Math.min(1, f))); if (n.textContent !== String(t)) n.textContent = t; };
const mmss = s => s >= 60 ? Math.floor(s / 60) + ':' + pad(s % 60) : s;
function restTick() {
  clearInterval(rt); const r = W.rest; if (r.end < Date.now()) return endRest(false);
  ring('Pause', `${r.b}<br><b>${r.a}</b>`, B('radd', '−15', 'data-s="-15"', '', 'sec') + B('rskip', 'Weiter') + B('radd', '+15', 'data-s="15"', '', 'sec'));
  const f = () => { if (!W || !W.rest) return clearInterval(rt); const s = (W.rest.end - Date.now()) / 1e3; if (s <= 0) return endRest(true); setRing(s / W.rest.total, mmss(Math.ceil(s))); }; f(); rt = setInterval(f, 250);
}
function endRest(sig) { clearInterval(rt); $('#rest').hidden = true; if (!W || !W.rest) return; const to = W.rest.to; W.rest = null; keep(); if (sig) signal(); if (to) slide(to); }
function hold(id) {
  const l = cur(), v = val(id, l), t0 = Date.now() + 3000, T = v.r; let beep = false; clearInterval(rt);
  ring(EX[id].n, `Ziel <b>${T} Sekunden</b>`, B('hstop', 'Stopp', `data-ex="${id}"`)); $('#rest').dataset.t0 = t0;
  const f = () => { const s = (Date.now() - t0) / 1e3; if (s < 0) return setRing(0, Math.ceil(-s)); setRing(s / T, Math.floor(s)); if (s >= T && !beep) { beep = true; signal(); } }; f(); rt = setInterval(f, 200);
}
function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => wake = w, () => {}); } catch (e) {} }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function signal() { buzz([200, 90, 200]); if (!ac) return; try { [0, .22, .44].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.type = 'square'; o.frequency.value = i === 2 ? 990 : 660; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .2); }); } catch (e) {} }

/* ---------- Abschluss ---------- */
function finish() { if (!W || !cur()) return; clearInterval(rt); const id = W.id; save(id, { ...cur(), end: Date.now() }); W = null; keep(); $('#rest').hidden = true; try { wake && wake.release(); } catch (e) {} showFin(id, true); $('#wo').hidden = true; $('#wo').innerHTML = ''; buzz([60, 40, 60, 40, 180]); go('heute', false); }
function showFin(id, fresh) {
  const l = store.logs[id], s = stats(l); s.first.sort((a, b) => b[1] - a[1]);
  const R = (x, t) => `<div class="rec in" style="--i:${6 + t}"><span>${EX[x[0]].n}</span><span class="h">${num(x[1])} ${EX[x[0]].t === 'time' ? 'Sek.' : 'kg'}</span></div>`;
  $('#fin').innerHTML = `<div class="fb"></div>${fresh ? Array.from({ length: 26 }, (_, i) => `<i class="sp" style="--x:${Math.cos(i * 2.4) * (90 + i * 9 % 170) | 0}px;--y:${Math.sin(i * 2.4) * (90 + i * 13 % 190) | 0}px"></i>`).join('') : ''}<div class="fin enter"><div class="fath"><img src="img/hero.webp" alt=""></div><h2 class="h in">${s.rec.length ? 'Neuer<br>Rekord' : 'Stark<br>gemacht'}</h2><p class="in" style="--i:1">${G[l.kind].n}: ${G[l.kind].t}, ${D[P.dow(l.date)]} ${dm(l.date)}</p>
  ${s.vol ? `<div class="h vol in" style="--i:2"><span data-n="${Math.round(s.vol)}">${num(Math.round(s.vol))}</span> <small>kg bewegt</small></div>` : ''}${s.rec.length ? `<h3 class="h" style="font-size:30px;margin-bottom:12px">Rekorde</h3>${s.rec.map(R).join('')}` : s.first.length ? `<h3 class="h" style="font-size:30px;margin-bottom:12px">Erste Bestwerte</h3>${s.first.slice(0, 3).map(R).join('')}` : ''}<div class="g3">${[[s.sets, 'Sätze'], [s.reps, 'Wdh.'], [s.min, 'Min.']].map(([n, t], i) => `<div class="in" style="--i:${3 + i}"><b class="h" data-n="${n}">${n}</b><span class="mut">${t}</span></div>`).join('')}</div>
  <div class="stick">${B('finx', 'Fertig')}</div></div>`;
  $('#fin').hidden = false; $('#fin').scrollTop = 0; countUp($('#fin'));
}

/* ---------- Dialoge ---------- */
let mf = null;
function matchSheet() {
  const L = P.matches(store).filter(m => m.date >= today()), f = mf || { loc: 'heim', date: '', time: '', opp: '' };
  sheet(`<h2 class="h">${mf && mf.id ? 'Match ändern' : 'Match'}</h2><label class="f">Gegner<input id="m-opp" value="${esc(f.opp)}" autocomplete="off" maxlength="40"></label><div class="two"><label class="f">Datum<input id="m-date" type="date" value="${esc(f.date)}"></label><label class="f">Uhrzeit<input id="m-time" type="time" value="${esc(f.time)}"></label></div><label class="f">Ort<input id="m-loc" value="${esc(f.loc)}" autocomplete="off" maxlength="40"></label>${B('msave', 'Speichern', '', '', 'slim')}${mf && mf.id ? `<div style="height:12px"></div>${B('mdel', 'Match löschen', '', '', 'sec slim')}` : ''}
  <h3 class="h" style="font-size:30px;margin:28px 0 8px">Kommende Matches</h3>${L.map(m => `<button class="row" data-a="medit" data-id="${esc(m.id)}"><span class="h o" style="font-size:28px;width:66px">${dm(m.date)}</span><span><b>${esc(m.opp)}</b><span class="mut sm">${DS[P.dow(m.date)]} ${esc(m.time)}, ${esc(m.loc)}</span></span>${ic('pencil')}</button>`).join('') || '<p class="mut">Keine Matches eingetragen.</p>'}`);
}
function moveSheet(date) {
  const t = today(), base = t < P.START ? P.START : t, w = P.week(P.monday(base), store), src = w.days.filter(d => d.gym && d.date >= base && !dayDone(d));
  if (!src.length) return sheet('<h2 class="h">Tag verschieben</h2><p>Diese Woche ist kein Gym-Tag mehr offen.</p>');
  const d = date ? P.day(date, store) : src[0], T = P.targets(d.date, store, t);
  sheet(`<h2 class="h">Tag verschieben</h2><p>${G[d.gym.kind].n} vom ${D[d.i]} auf:</p>${!date && src.length > 1 ? `<div class="seg" style="--n:${src.length}">${src.map(x => `<button class="h ${x.date === d.date ? 'on' : ''}" data-a="movesrc" data-date="${x.date}">${DS[x.i]} ${G[x.gym.kind].look}</button>`).join('')}</div>` : ''}${T.map(x => opt('moveto', D[P.dow(x.date)] + ', ' + dm(x.date), `${x.time} Uhr${x.ball ? ', danach Basketball ' + x.ball[0] : x.best ? ', ohne Basketball' : ''}`, `data-from="${d.gym.from}" data-to="${x.date}"`, x.best ? 'best' : '')).join('') || '<p>Kein passender Tag frei. Matches und dein freier Tag gehen vor.</p>'}`);
}
function tiredSheet(date) {
  const d = date < P.START ? {} : P.day(date, store), m = (store.settings.tired || {})[date];
  sheet(`<h2 class="h">Bin müde</h2><p>${d.gym || d.skipped ? 'Dein Körper entscheidet mit. Was passt heute?' : 'Heute steht kein Gym an. Trag es trotzdem ein, dann gibt es diese Woche keinen 4. Gym-Tag.'}</p>${opt('tset', 'Leichter trainieren', 'Ein Satz weniger pro Übung, keine Box Jumps', `data-date="${date}" data-v="light"`, m === 'light' ? 'on' : '')}${opt('tset', 'Heute kein Gym', 'Erholen und 8 bis 9 Stunden schlafen', `data-date="${date}" data-v="rest"`, m === 'rest' ? 'on' : '')}${m ? opt('tset', 'Bin wieder fit', 'Normales Training', `data-date="${date}" data-v=""`) : ''}`);
}
function testSheet() {
  const m = P.monday(today()) < P.START ? P.START : P.monday(today()), T = store.settings.test || {}, L = [m, P.add(m, 7), P.add(m, 14)];
  sheet(`<h2 class="h">Testwoche</h2><p>Di: Goblet Squat, Bulgarian, Beinbeuger. Do: Kurzhanteldrücken, Rudern. Sonntag lernen statt Gym.</p>${L.filter(x => x !== P.START).map(x => opt('testset', `${dm(x)} bis ${dm(P.add(x, 6))}`, T[x] ? 'Testwoche ist an, tippen zum Ausschalten' : 'Tippen zum Einschalten', `data-m="${x}"`, T[x] ? 'on' : '')).join('')}`);
}
function measureSheet(slot) {
  const x = store.prog[slot] || {}; sheet(`<h2 class="h">${slot === 'end' ? 'Endwerte' : 'Startwerte'}</h2><p>Aufwärmen, sauber bleiben und bei Schmerz stoppen. Leer lassen geht auch.</p><div class="two">${MS.map(([k, n, u]) => `<label class="f">${n} (${u})<input id="p-${k}" inputmode="decimal" autocomplete="off" value="${x[k] ? String(x[k]).replace('.', ',') : ''}"></label>`).join('')}</div>${B('psave', 'Speichern', `data-slot="${slot}"`, '', 'slim')}`);
}
/* ---------- Sicherung und erster Start ---------- */
const pack = () => 'FLUTLICHT1:' + JSON.stringify({ ...docs, plan: docs.plan || { ...window.PLAN_DATA, u: 1 } });
function unpack(txt) {
  const i = txt.indexOf('FLUTLICHT1:'); let d; if (i < 0) return false;
  try { d = JSON.parse(txt.slice(i + 11, txt.lastIndexOf('}') + 1)); } catch (e) { return false; }
  if (!d.plan || !Array.isArray(d.plan.matches)) return false;
  for (const [k, v] of Object.entries(d)) if (/^(plan|settings|prog_(start|end)|match_[\w-]+|log_[\w-]+)$/.test(k) && v && typeof v === 'object' && (!docs[k] || (v.u || 0) > (docs[k].u || 0))) { docs[k] = v; dirty.add(k); }
  derive(); keep(); flushSoon(); return true;
}
const loadForm = `<label class="f">Sicherung hier einfügen<textarea id="b-txt" rows="3" autocomplete="off" spellcheck="false" placeholder="FLUTLICHT1:"></textarea></label>${B('bload', 'Laden', '', '', 'slim')}`;
const backupSheet = () => sheet(`<h2 class="h">Sicherung</h2><p>Enthält Plan, Matches, Trainings und Messwerte. Teile sie mit niemandem.</p>${B('bcopy', 'Alles kopieren', '', '', 'slim')}${WEB ? `<div style="height:12px"></div>${B('bfile', 'Als Datei sichern', '', '', 'sec slim')}` : ''}<h3 class="h" style="font-size:30px;margin:28px 0 12px">Laden</h3>${loadForm}${WEB ? '<label class="f" style="margin-top:14px">Oder Datei wählen<input id="b-file" type="file" accept=".txt,text/plain"></label>' : ''}`);
const installed = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
let prompt_ = null, here = false; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt_ = e; if (needPlan()) welcome(); });
const needPlan = () => WEB && !docs.plan && !window.PLAN_DATA;
function welcome() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), inst = !installed() && !here;
  const L = inst ? (ios ? ['Auf das Teilen-Symbol tippen', '„Zum Home-Bildschirm“ wählen', 'Auf „Hinzufügen“ tippen', 'Flutlicht über das neue Symbol öffnen'] : ['Oben rechts auf die drei Punkte tippen', '„App installieren“ oder „Zum Startbildschirm“ wählen', 'Flutlicht über das neue Symbol öffnen']) : ['Flutlicht in Claude öffnen', 'Progress, ganz unten „Sichern oder laden“', '„Alles kopieren“ antippen', 'Hier einfügen und laden'];
  $('#nav').innerHTML = ''; $('#view').innerHTML = `<div class="hero lit" style="height:46dvh"><div class="hall">${hallSvg}</div><div class="beam"></div><div class="bulb"></div><img class="ath" src="img/hero.webp" alt=""><div class="fade"></div><div class="hx"><h1 class="h t" style="white-space:nowrap;--fs:${inst ? 18 : 20}">${inst ? 'Installieren' : 'Plan laden'}</h1></div></div><div class="pad"><ol class="steps">${L.map((x, i) => `<li><b class="h o">${i + 1}</b>${x}</li>`).join('')}</ol>${inst ? (prompt_ ? B('install', 'Jetzt installieren') + '<div style="height:12px"></div>' : '') + B('here', 'Ohne Installieren weiter', '', '', 'sec slim') : loadForm + '<label class="f" style="margin-top:14px">Oder Datei wählen<input id="b-file" type="file" accept=".txt,text/plain"></label>'}</div>`;
}
const loaded = ok => { if (!ok) return toast('Das ist keine vollständige Flutlicht-Sicherung.'); close(); go('heute'); toast('Alles geladen.'); };
const nOf = s => { const n = parseFloat(String(s).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? Math.min(999, Math.round(n * 100) / 100) : 0; };

const act = {
  backup: backupSheet, bload: () => loaded(unpack($('#b-txt').value)), here: () => { here = true; welcome(); },
  install: async () => { const p = prompt_; prompt_ = null; if (p) { p.prompt(); await p.userChoice; } welcome(); },
  bcopy: async () => { const t = pack(); try { await navigator.clipboard.writeText(t); toast('Kopiert. Jetzt in der anderen App einfügen.'); } catch (e) { const x = $('#b-txt'); x.value = t; x.focus(); x.select(); toast('Bitte den markierten Text selbst kopieren.'); } },
  bfile: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([pack()], { type: 'text/plain' })); a.download = `flutlicht-${today()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); },
  tab: e => go(e.dataset.t), close, goWeek: () => go('woche'),
  wk: e => { wkMon = P.add(wkMon, +e.dataset.d); go('woche', 'keep'); }, day: e => toDay(+e.dataset.i),
  test: testSheet, match: () => { mf = null; matchSheet(); }, tired: () => tiredSheet(today()), move: () => moveSheet(),
  testset: e => { const m = e.dataset.m, v = !(store.settings.test || {})[m]; setS('test', m, v); close(); refresh(); toast(v ? 'Testwoche ist an. Viel Erfolg!' : 'Testwoche ist aus.'); },
  testT: () => { setS('test', wkMon, !(store.settings.test || {})[wkMon]); refresh(); }, extra: () => { setS('extra', wkMon, !(store.settings.extra || {})[wkMon]); refresh(); },
  trip: e => { setS('trip', null, e.dataset.v); refresh(); },
  tset: e => { setS('tired', e.dataset.date, e.dataset.v || null); close(); refresh(); toast(e.dataset.v === 'light' ? 'Training ist angepasst.' : e.dataset.v ? 'Kein Gym heute. Schlaf gut!' : 'Stark, weiter nach Plan.'); }, unrest: e => { setS('tired', e.dataset.date, null); refresh(); },
  movesrc: e => { const d = e.dataset.date; moveSheet(d); }, moveto: e => { setS('moves', e.dataset.from, e.dataset.from === e.dataset.to ? null : e.dataset.to); close(); refresh(); toast('Verschoben auf ' + D[P.dow(e.dataset.to)] + '.'); },
  medit: e => { mf = P.matches(store).find(m => m.id === e.dataset.id); matchSheet(); },
  msave: () => { const o = { opp: $('#m-opp').value.trim(), date: $('#m-date').value, time: $('#m-time').value, loc: $('#m-loc').value.trim() || 'heim' }; if (!o.opp || !o.date || !o.time) return toast('Gegner, Datum und Uhrzeit fehlen noch.'); o.id = mf && mf.id || 'x' + Date.now().toString(36); save('match_' + o.id, o); mf = null; close(); refresh(); toast('Match gespeichert. Der Plan passt sich an.'); },
  mdel: () => { save('match_' + mf.id, { id: mf.id, del: true }); mf = null; close(); refresh(); toast('Match gelöscht.'); },
  edit: e => { const d = P.day(e.dataset.date, store); sheet(`<h2 class="h">${D[d.i]}</h2><p>${G[d.gym.kind].n}: ${G[d.gym.kind].t}</p><label class="f">Uhrzeit<input id="d-time" type="time" value="${d.gym.time}" data-date="${d.date}"></label>${opt('mv1', 'Tag verschieben', 'Passende Tage dieser Woche', `data-date="${d.date}"`)}${opt('td1', 'Bin müde', 'Leichter trainieren oder ausfallen lassen', `data-date="${d.date}"`)}`); },
  mv1: e => moveSheet(e.dataset.date), td1: e => tiredSheet(e.dataset.date),
  measure: e => measureSheet(e.dataset.slot), psave: e => { const o = { date: today() }; MS.forEach(([k]) => o[k] = nOf($('#p-' + k).value)); save('prog_' + e.dataset.slot, o); close(); go(tab, true); toast('Werte gespeichert.'); },
  exsel: e => { exSel = e.dataset.id; const x = document.querySelector('.chips').scrollLeft; go('progress', false); document.querySelector('.chips').scrollLeft = x; },
  prev: e => { const k = e.dataset.kind, t = today(), date = e.dataset.date || t, d = date < P.START ? {} : P.day(date, store), it = d.gym && d.gym.kind === k ? d.gym.items : P.items(k, date, { noBox: P.week(P.monday(date), store).matches.length > 0 }), l = store.logs[logId(t, k)]; sheet(`<h2 class="h">${G[k].t}</h2><p>${G[k].n}, ${G[k].min} Min. Zuerst aufwärmen.</p>${it.map(x => { const o = lastSets(x.id); return `<button class="row" data-a="tech" data-ex="${x.id}"><span class="h o" style="font-size:26px;width:96px">${x.sets} × ${rng(x)}</span><span><b>${EX[x.id].n}</b><span class="mut sm">${o ? 'Zuletzt ' + setTxt(x.id, o[o.length - 1]) : EX[x.id].m}</span></span>${ic('r')}</button>`; }).join('')}${date === t ? `<div style="height:18px"></div>${l && l.end ? B('showFin', 'Ergebnis ansehen', `data-id="${logId(t, k)}"`) : B('start', l ? 'Weiter trainieren' : 'Jetzt starten', `data-kind="${k}"`, 'play')}` : ''}`); },
  tech: e => { const x = EX[e.dataset.ex]; sheet(`<h2 class="h">${x.n}</h2><p>${x.m}</p><div class="tips" ${x.mi ? '' : 'style="grid-template-columns:1fr"'}>${x.mi ? `<img src="img/m-${x.mi}.webp" alt="Beanspruchte Muskeln: ${x.m}">` : ''}<ul class="tick">${x.tips.map(t => `<li>${ic('check')}${t}</li>`).join('')}</ul></div><p>2 bis 3 Wiederholungen vor dem Limit aufhören.</p>`); },
  start: e => start(e.dataset.kind, today()), showFin: e => { close(); showFin(e.dataset.id); }, finx: () => { $('#fin').hidden = true; $('#fin').innerHTML = ''; go(tab); },
  leave: () => { $('#wo').hidden = true; $('#wo').innerHTML = ''; W = null; keep(); go(tab); toast('Pausiert. Dein Stand ist gespeichert.'); },
  pain: () => sheet(`<h2 class="h">Stopp</h2><p>Bei Gelenkschmerz oder stechendem Schmerz hörst du auf. Bleibt der Schmerz, sag es deinen Eltern oder dem Trainer und lass es anschauen.</p>${W.idx > 0 && W.idx <= cur().items.length ? opt('skipx', 'Übung auslassen', 'Weiter mit der nächsten Übung') : ''}${Object.values(cur().ex).some(a => a.some(Boolean)) ? opt('fin1', 'Workout beenden', 'Deine Sätze bleiben gespeichert') : opt('stop0', 'Workout abbrechen', 'Heute nicht weitermachen')}`),
  skipx: () => { close(); slide(W.idx + 1); }, fin1: () => { close(); finish(); }, stop0: () => { close(); save(W.id, { del: true }); act.leave(); toast('Abgebrochen. Gute Besserung.'); },
  nextp: () => slide(W.idx + 1), jump: e => slide(+e.dataset.i), finish,
  step: e => bump(e), check: e => { const now = Date.now(); if (now - (act.lc || 0) < 500) return; act.lc = now; audio(); check(e.dataset.ex); },
  undo: e => { const l = { ...cur() }, a = [...l.ex[e.dataset.ex]]; a.splice(+e.dataset.i, 1); l.ex = { ...l.ex, [e.dataset.ex]: a }; save(W.id, l); panel(W.idx); panel(l.items.length + 1); bars(); toast('Satz zurückgenommen.'); },
  hold: e => { audio(); hold(e.dataset.ex); }, hstop: e => { clearInterval(rt); const s = Math.floor((Date.now() - $('#rest').dataset.t0) / 1e3); $('#rest').hidden = true; if (s > 0) check(e.dataset.ex, s); },
  radd: e => { const r = W.rest; r.end += +e.dataset.s * 1e3; r.total = Math.max(r.total, (r.end - Date.now()) / 1e3); keep(); if (r.end <= Date.now()) endRest(false); }, rskip: () => endRest(false),
};
function bump(e) { const { ex, k, s } = e.dataset, v = val(ex, cur()); v[k] = Math.min(999, Math.max(k === 'r' ? 1 : 0, Math.round((v[k] + +s) * 100) / 100)); document.getElementById(ex + '-' + k).value = String(v[k]).replace('.', ','); keep(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { if (b.dataset.held) { delete b.dataset.held; return; } act[b.dataset.a](b); } });
let ht; const hoff = () => { clearTimeout(ht); clearInterval(ht); };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a=step]'); if (!b) return; delete b.dataset.held; hoff(); ht = setTimeout(() => { b.dataset.held = 1; ht = setInterval(() => bump(b), 90); }, 420); });
['pointerup', 'pointercancel', 'scroll'].forEach(t => document.addEventListener(t, hoff, true)); document.addEventListener('contextmenu', e => { if (e.target.closest('[data-a=step]')) e.preventDefault(); });
document.addEventListener('focusin', e => { if (e.target.dataset.k && e.target.select) e.target.select(); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'b-file' && t.files[0]) t.files[0].text().then(x => loaded(unpack(x))); if (t.dataset.k) { const v = val(t.dataset.ex, cur()); v[t.dataset.k] = t.dataset.k === 'r' ? Math.max(1, Math.round(nOf(t.value))) : nOf(t.value); t.value = String(v[t.dataset.k]).replace('.', ','); keep(); } if (t.id === 'd-time' && t.value) { setS('times', t.dataset.date, t.value); refresh(); toast('Uhrzeit gespeichert.'); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.k) e.target.blur(); if (e.key === 'Escape' && $('#app').classList.contains('open')) close(); if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.tagName !== 'INPUT') { const d = e.key === 'ArrowRight' ? 1 : -1; if (W && !$('#wo').hidden && $('#rest').hidden) slide(Math.max(0, W.idx + d)); else if (tab === 'woche') { const i = [...document.querySelectorAll('.strip button')].findIndex(x => x.classList.contains('sel')); toDay(Math.max(0, Math.min(6, i + d))); } } });
let seen = today(); document.addEventListener('visibilitychange', () => { if (document.hidden || needPlan()) return; if (W && W.rest) restTick(); if (seen !== today()) { seen = today(); if (!W) go(tab); } flushSoon(50); });
let rz = innerWidth; addEventListener('resize', () => { if (innerWidth === rz) return; rz = innerWidth; if (W && $('#track')) $('#track').scrollLeft = W.idx * $('#track').clientWidth; });

derive();
const boot = d => { if (needPlan()) return welcome(); go(d && V[d.tab] ? d.tab : 'heute'); if (W && cur() && !cur().end) openWo(); else W = null; };
const hot = window.claude && claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ tab }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
connect();
if (WEB && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
