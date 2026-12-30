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
  tired: '<path d="M3 8h9L4 19h9M14 3h7l-6 8h7"/>', move: '<path d="M8 4 5 20M12 12h9M17 6l4 6-6 6"/>',  schlaf: '<path d="M15 3C8 3 4 8 4 13s4 8 9 8c4 0 6-2 7-4-7 1-11-6-5-14z"/>', fit: '<path d="M14 2 5 13h6l-3 9L19 10h-7z"/>', study: '<path d="M4 5l8 2 9-3-2 14-9 3-7-2zM12 7l-2 14"/>',
  ball: '<path d="M12 3a9 9 0 1 0 .1 0M5 6c5 3 7 9 6 15M19 7C14 9 8 9 3 13M14 3c-1 6 2 11 6 13"/>', recover: '<path d="M2 8c4-4 6 4 10 0s6 4 10 0M1 16c4-4 6 4 10 0s6 4 10 0"/>', sore: '<path d="M4 15 15 4l5 5L9 20zM9 10l5 5M11 14l2-2"/>',
  notime: '<path d="M6 3h14M4 21h14M8 3c0 6 6 7 5 9s-7 3-7 9M18 3c0 5-4 7-5 9s3 4 3 9"/>', home: '<path d="M3 12 13 3l8 9M6 11l-1 10h13l1-10M10 21l1-6h4l-1 6"/>', bolt: '<path d="M4 12h5l2-7 3 14 2-7h5"/>',
  note: '<path d="M9 18V5l11-2v12M9 9l11-2M9 18a3 3 0 1 1-6 1c0-2 3-3 6-1zM20 15a3 3 0 1 1-6 1c0-2 3-3 6-1z"/>',
  pencil: '<path d="M4 20l2-6L17 3l4 4L10 18z"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- Bewegte Übungen: Figuren aus figs.js ---------- */
const pic = id => EX[id].img ? `<img src="img/${EX[id].img}.webp" alt="" loading="eager" decoding="async"><button class="fgt" data-a="tech" data-ex="${id}" aria-label="Bewegung ansehen">${Figs.svg(id)}</button>` : Figs.svg(id, 'big');
let figT = 0, figP = false, figOn = false;
const figGo = () => { if (!figOn) { figOn = true; requestAnimationFrame(figLoop); } };
function figLoop(ms) { // läuft nur, solange eine Figur zu sehen ist, etwa 30 Bilder pro Sekunde
  const open = document.querySelector('#app').classList.contains('open'); if (open ? !document.querySelector('#sheet .fg') : document.querySelector('#wo').hidden) return void (figOn = false);
  if (!open && !document.querySelector('#rest').hidden) return void setTimeout(() => requestAnimationFrame(figLoop), 400); // Pause verdeckt die Figur
  requestAnimationFrame(figLoop); if (figP || !ms || ms - figT < 30 || document.hidden) return; figT = ms;
  const L = open ? document.querySelectorAll('#sheet .fg') : document.querySelectorAll('#wo:not([hidden]) .px:not([inert]) .fg');
  for (const f of L) { const t0 = +(f.dataset.t0 || (f.dataset.t0 = ms)), [s, w] = Figs.at(f.dataset.fig, still ? 1300 : ms - t0); f.querySelector('.fgb').innerHTML = s; const l = f.querySelector('.fgw'); if (l.textContent !== w) l.textContent = w; if (still) f.dataset.t0 = ms; }
}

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
function save(id, o) { docs[id] = { ...o, u: Date.now() }; dirty.add(id); derive(); keep(); flushSoon(); clearTimeout(awT); awT = setTimeout(awCheck, 1200); }
const night = () => new Date().getHours() < 5 ? P.add(today(), -1) : today(); // bis 5 Uhr zählt noch die laufende Nacht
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
    if (b && EX[id].t !== 'body' && !EX[id].nr) (p ? (b > p && rec.push([id, b, p])) : first.push([id, b]));
  }
  return { vol, sets, reps, min: Math.max(1, Math.round((last - l.start) / 6e4)), rec, first };
}
// Zählt, wenn mindestens die Hälfte der Sätze angekreuzt ist
const top = x => Math.max(x.max || 0, x.sets), srg = x => top(x) > x.sets ? x.sets + '–' + top(x) : x.sets;
const need = l => Math.ceil(l.items.reduce((a, x) => a + x.sets, 0) / 2);
const counts = l => stats(l).sets >= need(l);
const COUNT = 'Zählt, wenn du mindestens die Hälfte der Sätze ankreuzt.';
// Bestwerte: automatisch aus den Trainings, dazu eigene Einträge
const BIG = ['goblet', 'hipthrust', 'rudern', 'plank'], bigs = () => BIG.map((x, i) => { const c = (store.settings.big || {})[i]; return EX[c] ? c : x; });
const beats = (id, a, b) => EX[id].t === 'time' ? a.r - b.r || (a.kg || 0) - (b.kg || 0) : (a.kg || 0) - (b.kg || 0) || a.r - b.r;
const topSet = (id, L) => L.reduce((a, b) => beats(id, b, a) > 0 ? b : a);
function marks(id) {
  const m = {}, add = (d, s) => { (m[d] = m[d] || []).push(s); };
  for (const l of logs()) if (l.end) for (const s of doneSets(l, id)) add(l.date, s);
  for (const [k, v] of Object.entries(store.settings.marks || {})) if (v && k.startsWith(id + '_')) add(k.slice(id.length + 1), v);
  return Object.keys(m).sort().map(d => ({ d, ...topSet(id, m[d]) }));
}
function bigCard(id, i) {
  const M = marks(id), time = EX[id].t === 'time', T = M.length ? topSet(id, M) : null, F = M[0], u = time ? 'Sek.' : 'kg', dv = T ? (time ? T.r - F.r : (T.kg || 0) - (F.kg || 0)) : 0, dr = T && !time ? T.r - F.r : 0;
  const main = T ? (time ? T.r : T.kg || 0) : 0, sub = T ? (time ? (T.kg ? 'mit ' + num(T.kg) + ' kg extra' : 'ohne Gewicht') : '× ' + T.r + ' Wdh.') : 'Noch kein Eintrag';
  return `<button class="mc in" style="--i:${i}" data-a="mark" data-i="${i}"><h3>${EX[id].n}</h3><div class="h v">${T ? `<span data-n="${main}">${num(main)}</span> <small>${u}</small>` : '<span class="mut">–</span>'}</div><p><b class="ink">${sub}</b></p><p>${!T ? 'Kommt aus deinem Training' : dv > 0 ? `<b class="o">+${num(dv)} ${u}</b> seit ${dm(F.d)}` : !dv && dr > 0 ? `<b class="o">+${dr} Wdh.</b> seit ${dm(F.d)}` : 'Start am ' + dm(F.d)}</p></button>`;
}
function markSheet(i) {
  const id = bigs()[i], M = marks(id), T = M.length ? topSet(id, M) : { kg: 0, r: EX[id].t === 'time' ? 30 : 10 }, time = EX[id].t === 'time', all = Object.keys(EX).filter(x => EX[x].t !== 'body' && !EX[x].nr && x !== 'wallsit' && !bigs().includes(x) && ['A', 'B', 'C'].some(k => G[k].ex.some(e => e[0] === x)));
  const F = (k, n, v) => `<label class="f">${n}<input id="k-${k}" inputmode="decimal" autocomplete="off" value="${String(v || '').replace('.', ',')}"></label>`;
  sheet(`<h2 class="h">${EX[id].n}</h2><p>Dein bester Satz im Training landet automatisch hier. Du kannst auch selbst etwas eintragen:</p><div class="two">${time ? F('r', 'Sekunden', T.r) + F('kg', 'kg extra', T.kg) : F('kg', id === 'kurzhantel' ? 'kg pro Hantel' : 'kg', T.kg) + F('r', 'Wiederholungen', T.r)}</div>${B('marksave', 'Speichern', `data-i="${i}"`, '', 'slim')}
  ${(store.settings.marks || {})[id + '_' + today()] ? `<div style="height:12px"></div>${B('markdel', 'Heutigen Eintrag löschen', `data-i="${i}"`, '', 'sec slim')}` : ''}<h3 class="h" style="font-size:27px;margin:28px 0 12px">Andere Übung zeigen</h3><div class="kinds">${all.map(x => `<button data-a="markex" data-i="${i}" data-id="${x}">${EX[x].n}</button>`).join('')}</div>`);
}
const logId = (date, kind) => `log_${date}_${kind}`;
const dayDone = d => { const g = d.gym; return g && (store.logs[logId(d.date, g.kind)] || {}).end ? store.logs[logId(d.date, g.kind)] : null; };

/* ---------- Bausteine ---------- */
const fs = t => { const L = Math.max(...t.replace(/<[^>]+>/g, '').split(/[\s\u00ad]/).map(x => x.length)); return `--fs:${(200 / L).toFixed(1)}`; };
const embers = n => Array.from({ length: n }, (_, i) => `<i class="em" style="left:${(i * 37 + 11) % 100}%;--t:${6 + i * 1.7 % 6}s;--d:-${i * 2.3 % 9}s;--dx:${(i * 53 % 90) - 45}px"></i>`).join('');
const hallSvg = `<svg viewBox="0 0 390 620" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="none" stroke="#fff" opacity=".17"><path d="M236 84h140v92H236z" stroke-width="4"/><path d="M280 122h52v40h-52z" stroke-width="3"/></g><path d="M276 178h60" stroke="#ff7a10" stroke-width="5" opacity=".75"/><g stroke="#fff" opacity=".14" fill="none"><path d="M280 182l10 46M294 182l4 46M306 182v46M318 182l-4 46M332 182l-10 46M284 200h44M288 215h36"/></g><g stroke="#ff7a10" fill="none" opacity=".28" stroke-width="2"><path d="M-40 470H430M306 470 390 620M306 470 190 620"/><ellipse cx="306" cy="560" rx="150" ry="40"/></g></svg>`;
const GYMPIC = { A: 'k-hantel', B: 'k-kurz', C: 'k-kettle', M: 'k-rolle', H: 'k-rolle' }, gymPic = kind => GYMPIC[G[kind].look];
const wkNo = d => Math.max(0, Math.floor(P.diff(P.START, d.date) / 7));
function scene(d) { // passendes Bild für alles, was kein Gym-Tag ist
  const n = wkNo(d); if (d.match) return 'k-arena';
  if (d.act === 'recovery') return 'k-rolle'; if (d.ball) return ((d.i >> 1) + n) % 2 ? 'k-korb' : 'k-ball';
  if (d.learn || d.study || d.status === 'study') return 'k-buch'; return !d.pause && (d.i + n) % 3 === 2 ? 'k-rolle' : 'k-abend';
}
const STAT = { tired: ['Ich bin müde', 'tired'], study: ['Lernen oder Prüfung', 'study'], match: ['Ich habe ein Match', 'match'], ball: ['Basketballtraining', 'ball'], recover: ['Ich will mich erholen', 'recover'], fit: ['Ich bin fit', 'fit'], sore: ['Muskelkater oder Beschwerden', 'sore'], notime: ['Heute keine Zeit', 'notime'], home: ['Nur leicht zuhause', 'home'], own: ['Eigener Grund', 'pencil'] };
const REC = ['20 Min. locker spazieren', 'Faszienrolle oder leicht dehnen', 'Gut essen und viel trinken', 'Früher ins Bett'];
function events(d) {
  const e = []; const A = (t, b, s = '', c = '') => e.push({ t, b, s, c });
  if (d.school) A(d.school, 'Schule aus', d.exam ? d.exam + ' heute' : '');
  if (d.gym) A(d.gym.time, `${longName(d.gym.kind)}`, `${d.gym.min} Min.${d.gym.light ? ', leicht' : ''}${d.gym.short ? ', kurz' : ''}${d.gym.tired ? ', weniger Sätze' : ''}`, 'gym');
  if (d.ball) A(d.ball[0], 'Basketball', d.ball[1] ? 'bis ' + d.ball[1] : 'Training');
  if (d.match) A(d.match.time, 'Match: ' + d.match.opp, d.match.loc, 'gym');
  if (d.exam && !d.school) A('08:00', d.exam, 'Prüfung');
  e.sort((a, b) => a.t.localeCompare(b.t));
  if (d.study) A(d.study, 'Lernen fertig', 'so lange brauchst du heute');
  if (d.act === 'recovery') e.push({ t: 'Frei', b: 'Recovery', s: 'Spazieren, Rolle, gut essen', c: '' });
  if (d.learn) e.push({ t: d.free ? 'Frei' : 'Dazu', b: d.learn, s: d.notes.join(', '), c: '' });
  return e;
}
const timeline = (d, live) => { const ev = events(d); let nxt = live ? ev.find(e => e.t >= hm() && /^\d/.test(e.t)) : null; return ev.map((e, i) => `<li class="in ${live && e.t < hm() ? 'past' : ''} ${e === nxt ? 'now' : ''}" style="--i:${i + 3}"><time class="h">${e.t}</time><div><b>${esc(e.b)}</b><span class="mut sm">${esc(e.s)}</span></div></li>`).join(''); };

/* ---------- Match, Rückblick, Prüfungen, Bettzeit ---------- */
const DY = () => store.settings.diary || {};
const locOf = v => P.atHome({ loc: v }) ? 'heim' : P.isHome({ loc: v }) ? 'auswärts in Wien' : 'auswärts';
function locRead() { const e = $('#m-loc'); if (e) document.querySelectorAll('[data-a=mloc]').forEach(b => b.classList.toggle('on', b.dataset.v === locOf(e.value.trim()))); }
const played = () => P.matches(store).filter(m => m.date <= today() && (m.date < today() || P.mins(hm()) >= P.mins(m.time) + 90));
const dueMatch = () => { const m = played().pop(); return m && !DY()[m.id] && P.diff(m.date, today()) < 5 ? m : null; };
const cardBtn = (a, at, icn, b, s, c = '') => `<button class="mood in ${c}" data-a="${a}" ${at} style="--i:3"><span class="o">${ic(icn)}</span><span><b class="h">${b}</b><span class="mut sm">${s}</span></span>${ic('r')}</button>`;
function diarySheet(id, txt) {
  const m = P.matches(store).find(x => x.id === id), o = DY()[id] || {}, x = m || o; mdId = id; mdRes = o.res ?? null;
  sheet(`<h2 class="h">Wie war’s?</h2><p>Gegen ${esc(x.opp)}, ${dayName(x.date)} Schreib einfach los oder tippe auf das Mikrofon deiner Tastatur und sprich.</p><label class="f">Dein Match<textarea id="dy-t" rows="3" maxlength="400" placeholder="Gewonnen 68:61, ich hatte 12 Punkte">${esc(txt ?? o.txt ?? '')}</textarea></label><div class="seg" id="dy-r">${[[1, 'Gewonnen'], [0, 'Verloren']].map(([v, n]) => `<button class="h" data-a="dres" data-v="${v}">${n}</button>`).join('')}</div>${B('dsave', 'Speichern', '', 'check', 'slim')}${o.txt === undefined ? `<button class="mini" style="margin-top:14px" data-a="dskip">Hab nicht gespielt</button>` : ''}${DY()[id] ? `<button class="mini" style="margin-top:14px" data-a="dydel">Eintrag löschen</button>` : ''}`); dyRead();
}
let mdId = null, mdRes = null; // null: aus dem Text lesen
function dyRead() { const e = $('#dy-t'); if (!e) return; const v = mdRes ?? P.matchText(e.value).res; document.querySelectorAll('#dy-r button').forEach(b => b.classList.toggle('on', v !== null && +b.dataset.v === v)); }
const mdRows = m => P.matchday(m, store.settings).map((x, i) => `<button class="row" data-a="mdc" data-id="${esc(m.id)}" data-i="${i}"><span class="box ${(store.settings.md || {})[m.id + '_' + i] ? 'on' : ''}">${ic('check')}</span><span class="h ${m.date === today() && x.t >= hm() ? 'o' : ''}" style="font-size:27px;width:66px">${x.t}</span><span><b>${esc(x.b)}</b><span class="mut sm">${esc(x.s)}</span></span></button>`).join('') + mdSet(m);
const mdSet = m => (!P.isHome(m) ? `<div class="trv"><label class="f" style="flex:1;margin:0">Wann trefft ihr euch?<input id="m-meet" type="time" data-id="${esc(m.id)}" value="${P.matchday(m, store.settings)[2].t}"></label></div>` : `<div class="trv"><span>Weg zur Halle</span><button class="sq" data-a="trv" data-id="${esc(m.id)}" data-s="-5" aria-label="Kürzer">${ic('minus')}</button><b class="h">${P.way(m, store.settings)} Min.</b><button class="sq" data-a="trv" data-id="${esc(m.id)}" data-s="5" aria-label="Länger">${ic('plus')}</button></div>`);
function review(mon) {
  const t = today(), D7 = P.week(mon, store).days, L = logs().filter(l => l.end && P.monday(l.date) === mon && !G[l.kind].soft), did = L.filter(counts).length, plan = Math.max(did, D7.filter(d => d.gym && !G[d.gym.kind].soft).length), sl = D7.map(d => slept(d.date)).filter(Boolean), av = sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : 0, rec = L.flatMap(l => stats(l).rec), M = P.matches(store).filter(m => P.monday(m.date) === mon && m.date <= t), ball = D7.filter(d => d.ball && d.date <= t).length, nx = P.week(P.add(mon, 7), store).days;
  const tip = av && av < 7 ? `Im Schnitt ${hrs(av)} Schlaf. Kein Stress, schon eine halbe Stunde mehr hilft.` : did < plan ? 'Nicht alles geschafft, das ist okay. Verschieb Gym-Tage lieber, statt sie auszulassen.' : did ? 'Alles geschafft. Genau so weiter.' : 'Neue Woche, neuer Start.';
  sheet(`<h2 class="h">Deine Woche</h2><p>${dm(mon)} bis ${dm(P.add(mon, 6))}</p><div class="g3 rv">${[[`${did}/${plan}`, 'Gym'], [ball, 'Basketball'], [av ? hrs(av).replace(' h', '') : '–', 'Std. Schlaf']].map(([a, b]) => `<div><b class="h o">${a}</b><span class="mut">${b}</span></div>`).join('')}</div>
  ${rec.length ? `<h3 class="h wkh">Neue Rekorde</h3>${rec.slice(0, 5).map(x => `<div class="rec"><span>${EX[x[0]].n}</span><span class="h">${num(x[1])} ${EX[x[0]].t === 'time' ? 'Sek.' : 'kg'}</span></div>`).join('')}` : ''}
  ${M.length ? `<h3 class="h wkh" style="margin-top:22px">Matches</h3>${M.map(mRow).join('')}` : ''}<p class="wy" style="margin:20px 0!important">${tip}</p>
  <h3 class="h wkh">Nächste Woche</h3><ul class="tl rvn">${nx.filter(d => d.match || d.gym || d.exam).map(d => `<li><time class="h">${DS[d.i]}</time><div><b>${[d.match && 'Match: ' + d.match.opp, d.exam && 'Prüfung: ' + d.exam, d.gym && longName(d.gym.kind)].filter(Boolean).map(esc).join('<br>')}</b></div></li>`).join('') || '<li><div>Nichts geplant</div></li>'}</ul>${B('close', 'Weiter geht’s', '', '', 'slim')}`);
}
const mRow = m => { const o = DY()[m.id] || {}, z = lastNight(m.date); return `<button class="row" data-a="diary" data-id="${esc(m.id)}"><span class="h ${o.res === 1 ? 'grn1' : o.res === 0 ? 'mut' : 'o'}" style="font-size:27px;width:66px">${o.score ? esc(o.score) : o.res === 1 ? 'Sieg' : dm(m.date)}</span><span><b>${esc(m.opp)}</b><span class="mut sm">${[o.score || o.res === 1 ? dm(m.date) : '', o.skip ? 'nicht gespielt' : o.res === 0 ? 'verloren' : o.res === 1 && o.score ? 'gewonnen' : '', o.pts != null ? o.pts + ' Punkte' : '', z ? hrs(z) + ' Schlaf' : '', !o.date ? 'Tippen und erzählen' : ''].filter(Boolean).join(' · ')}${o.txt ? '<br>' + esc(o.txt) : ''}</span></span>${ic('pencil')}</button>`; };
const revMon = () => { const t = today(), w = P.dow(t), m = P.monday(t), x = w === 6 && hm() >= '15:00' ? m : w < 2 ? P.add(m, -7) : null; return x && x >= P.START && !(store.settings.rev || {})[x] ? x : null; };
let exF = null;
function examSheet(f) {
  exF = f || {}; const L = Object.entries(store.settings.exams || {}).filter(([, x]) => x && x.date >= today()).sort((a, b) => a[1].date.localeCompare(b[1].date));
  sheet(`<h2 class="h">Prüfung</h2><label class="f">Fach<input id="x-s" maxlength="40" autocomplete="off" value="${esc(exF.subj || '')}" placeholder="Mathe"></label>${P.subjects().length ? `<div class="kinds" style="margin:0 0 12px">${P.subjects().filter(x => x !== 'Sport').map(x => `<button data-a="subj" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}<label class="f">Datum<input id="x-d" type="date" value="${exF.date || ''}"></label>${B('xsave', 'Speichern', '', '', 'slim')}${L.length ? `<h3 class="h wkh" style="margin-top:26px">Kommende</h3>${L.map(([id, x]) => `<div class="row"><span class="h o" style="font-size:27px;width:66px">${dm(x.date)}</span><span><b>${esc(x.subj)}</b><span class="mut sm">${D[P.dow(x.date)]}, noch ${P.diff(today(), x.date)} Tage</span></span><button class="sq" data-a="xdel" data-id="${id}" aria-label="Löschen">${ic('x')}</button></div>`).join('')}` : ''}`);
}
function examPlan(id) {
  const x = store.settings.exams[id], L = P.learnDays(x.date, store, today()), v = P.add(x.date, -1), g = v >= P.START && v >= today() && P.day(v, store).gym, names = L.map(d => DS[P.dow(d)] + ' ' + dm(d)).join(', ');
  sheet(`<h2 class="h">${esc(x.subj)}</h2><p>${dayName(x.date)} Soll ich dir beim Planen helfen?</p>${L.length ? opt('xplan', L.length > 1 ? 'Lerntage eintragen' : 'Lerntag eintragen', names, `data-id="${id}" data-how="a"`, g && !G[g.kind].soft ? '' : 'best') : ''}${L.length && g && !G[g.kind].soft ? opt('xplan', 'Lerntage und kürzer trainieren', `${names} Am Tag davor nur 3 Übungen`, `data-id="${id}" data-how="b"`, 'best') : ''}${opt('xplan', 'Nur merken', 'Den Rest mache ich selbst', `data-id="${id}" data-how="n"`)}`);
}
// Bettzeit: erscheint 90 Minuten vorher
function bedCard() {
  const h = new Date().getHours(), t = today(), late = h < 4, z = P.sleep(late ? P.add(t, -1) : t, store), m = P.mins(hm()) + (late ? 1440 : 0), l = Math.round(z.bedM - m), s = (z.wakeM - m) / 60;
  return l > 90 || s < 2 ? '' : cardBtn('tab', 'data-t="schlaf"', 'schlaf', l > 0 ? `Noch ${l} Min.` : 'Ab ins Bett', l > 0 ? `Um ${z.bed} ins Bett. Handy langsam weglegen` : `Jetzt einschlafen heißt ${hrs(s)} Schlaf`, 'bed');
}

const exRows = it => it.map(x => { const o = lastSets(x.id); return `<button class="row" data-a="tech" data-ex="${x.id}"><span class="h o" style="font-size:24px;width:112px">${srg(x)} × ${rng(x)}</span><span><b>${EX[x.id].n}</b><span class="mut sm">${o ? 'Zuletzt ' + setTxt(x.id, o[o.length - 1]) : EX[x.id].m}</span></span>${ic('r')}</button>`; }).join('');

/* ---------- Stundenplan ---------- */
const qSeg = date => P.hasQ() ? `<div class="qs"><span>Diese Woche ist</span><div class="seg">${[1, 2].map(v => `<button class="h ${P.qOf(date, store.settings) === v ? 'on' : ''}" data-a="setq" data-m="${P.monday(date)}" data-v="${v}">Q${v}</button>`).join('')}</div></div>` : '';
const lesRows = d => P.lessons(d, store).map(x => { const m = P.mins(hm()), now = d.date === today() && m >= P.mins(x.a) && m < P.mins(x.b); return `<div class="les ${x.gap ? 'gap' : ''} ${now ? 'now' : ''}"><time class="h">${x.a}</time><span><b>${esc(x.n)}</b><span class="mut sm">bis ${x.b}${x.r ? ' · ' + esc(x.r) : ''}${x.q ? ' · ' + x.q : ''}${x.n === 'Freistunde' ? ' · gut zum Lernen' : ''}</span></span>${now ? '<span class="slab">Jetzt</span>' : ''}</div>`; }).join('');
function lesCard() { // nächste Stunde auf „Heute“
  const t = today(); if (t < P.START) return ''; const d = P.day(t, store), L = P.lessons(d, store); if (!L.length) return ''; const m = P.mins(hm()), c = L.find(x => m >= P.mins(x.a) && m < P.mins(x.b)), n = L.find(x => P.mins(x.a) > m && !x.gap); if (!n && !c) return '';
  if (m < P.mins(L[0].a) - 120) return ''; const show = c && !c.gap && (!n || P.mins(c.b) - m > 10) ? c : n || c, now = show === c;
  return cardBtn('open', `data-date="${t}"`, 'study', esc(show.n), now ? `Bis ${show.b}${show.r ? ' · ' + esc(show.r) : ''}${n ? '. Danach ' + esc(n.n) : ''}` : `Um ${show.a}${show.r ? ' · ' + esc(show.r) : ''}`);
}

/* ---------- Tagesansicht ---------- */
let dv = null; const dayv = document.createElement('div'); dayv.id = 'dayv'; dayv.hidden = true; dayv.tabIndex = -1; dayv.setAttribute('role', 'dialog'); dayv.setAttribute('aria-label', 'Tagesansicht'); $('#wo').before(dayv);
function dayItems(d) {
  const L = [{ t: P.sleep(P.add(d.date, -1), store).wake, b: 'Aufstehen', s: '' }], bed = P.sleep(d.date, store);
  for (const e of events(d)) if (!d.match || !e.b.startsWith('Match: ')) L.push(e);
  const S0 = P.lessons(d, store)[0]; if (S0) L.push({ t: S0.a, b: 'Schule', s: 'Erste Stunde: ' + S0.n });
  if (d.match) P.matchday(d.match, store.settings).forEach((x, i) => L.push({ ...x, i, k: x.b === 'Anpfiff' }));
  const T = L.filter(x => /^\d/.test(x.t)).sort((a, b) => a.t.localeCompare(b.t));
  return [...T, ...L.filter(x => !/^\d/.test(x.t)), { t: bed.bed, b: 'Ins Bett', s: hrs(bed.hours) + ' Schlaf', z: bed.bedM }];
}
const inTxt = m => m < 60 ? `in ${m} Min.` : `in ${Math.floor(m / 60)} Std.${m % 60 ? ` ${m % 60} Min.` : ''}`;
function dayNext(d, L) { // was als Nächstes kommt
  const n = P.diff(today(), d.date); if (n < 0) return n === -1 ? 'Gestern' : `Vor ${-n} Tagen`; if (n) return n === 1 ? 'Morgen' : `In ${n} Tagen`;
  const m = P.mins(hm()), e = L.find(x => /^\d/.test(x.t) && (x.z ?? P.mins(x.t)) > m); return e ? `${esc(e.b)} ${inTxt((e.z ?? P.mins(e.t)) - m)}` : 'Schlaf gut';
}
function drawDay(enter) {
  const d = P.day(dv, store), g = d.gym, done = dayDone(d), t = today(), past = dv < t, L = dayItems(d), m = P.mins(hm()), at = e => /^\d/.test(e.t) ? e.z ?? P.mins(e.t) : null, nx = dv === t ? L.find(e => at(e) !== null && at(e) > m) : null;
  const title = d.match ? 'Matchday' : g ? G[g.kind].t : d.act === 'recovery' ? 'Recovery' : esc(d.pause) || (d.ball ? 'Basketball' : d.learn || d.study ? 'Lernen' : 'Frei'), md = store.settings.md || {}, log = g && store.logs[logId(dv, g.kind)], y = dayv.scrollTop;
  dayv.innerHTML = `<div class="dvh"><img src="img/${d.match || !g ? scene(d) : gymPic(g.kind, dv)}.webp" alt=""><i class="grab"></i>
  <div class="dvb"><button class="sq" data-a="dstep" data-d="-1" aria-label="Tag davor" ${dv <= P.START ? 'disabled' : ''}>${ic('l')}</button><button class="sq" data-a="dstep" data-d="1" aria-label="Tag danach" ${dv >= P.add(P.monday(P.LAST), 6) ? 'disabled' : ''}>${ic('r')}</button><button class="sq" data-a="dclose" aria-label="Schließen">${ic('x')}</button></div>
  <div class="dvt"><p>${D[d.i]}, ${dm(dv)}</p><h1 class="h" style="${fs(title)}">${title}</h1>${d.match ? `<p class="vs">Gegen ${esc(d.match.opp)} · ${esc(d.match.loc)}</p>` : ''}<span class="slab dvn">${dayNext(d, L)}</span></div></div>
  <div class="dvc">${done ? B('showFin', 'Ergebnis ansehen', `data-id="${logId(dv, g.kind)}"`) : g && dv === t ? B('start', log ? 'Weiter trainieren' : 'Training starten', `data-kind="${g.kind}"`, 'play') : ''}
  ${d.status || d.note ? `<p class="wy">${d.status ? STAT[d.status][0] : ''}${d.status && d.note ? ': ' : ''}${esc(d.note || '')}</p>` : ''}${past ? '' : P.warnings(dv, store).map(x => `<p class="wy">${esc(x)}</p>`).join('')}
  <h2 class="h">Ablauf</h2><ol class="ral">${L.map((e, i) => { const p = past || (dv === t && at(e) !== null && at(e) <= m), on = e.i !== undefined && md[d.match.id + '_' + e.i], chk = e.i !== undefined && !e.k, tag = chk ? 'button' : 'div'; return `<li style="--i:${i}" class="${p ? 'past' : ''} ${e === nx ? 'now' : ''} ${e.k ? 'key' : ''}"><${tag} class="rl" ${chk ? `data-a="mdc" data-id="${esc(d.match.id)}" data-i="${e.i}" aria-pressed="${!!on}"` : ''}><time class="h">${e.t}</time><i></i><span><b>${esc(e.b)}</b>${e.s ? `<span class="mut sm">${esc(e.s)}</span>` : ''}</span>${chk ? `<span class="box ${on ? 'on' : ''}">${ic('check')}</span>` : ''}</${tag}></li>`; }).join('')}</ol>
  ${d.match ? mdSet(d.match) + (played().some(x => x.id === d.match.id) ? `<h2 class="h">Dein Match</h2>${mRow(d.match)}` : '') : ''}
  ${g ? `<h2 class="h">${g.items.length} Übungen</h2><p class="mut">${g.min} Min. Tippe für die Technik.</p>${exRows(g.items)}` : ''}
  ${P.lessons(d, store).length ? `<h2 class="h">Stundenplan</h2>${qSeg(dv)}${lesRows(d)}` : ''}
  ${!g && !d.match && !d.ball ? `<h2 class="h">Gut für heute</h2>${REC.map(x => `<div class="row"><b>${x}</b></div>`).join('').replace(/<b>/g, '<span><b>').replace(/<\/b>/g, '</b></span>')}` : ''}
  ${savedAll().some(x => x.date === dv) ? `<h2 class="h sec">Gespeichert</h2><div>${savedAll().filter(x => x.date === dv).map(x => svRow(x)).join('')}</div>` : ''}
  ${past ? '' : `<div class="acts2"><button class="mini" data-a="edit" data-date="${dv}">Tag ändern</button><button class="mini" data-a="status" data-date="${dv}">Wie geht’s dir?</button></div>`}</div>`;
  dayv.classList.toggle('enter', !!enter); dayv.scrollTop = enter ? 0 : y;
}
const rectOf = e => { const a = $('#app').getBoundingClientRect(), r = e.getBoundingClientRect(), h = a.height; return r.width && r.bottom > 0 && r.top < a.bottom ? `inset(${Math.max(0, r.top - a.top)}px ${Math.max(0, a.right - r.right)}px ${Math.max(0, Math.min(h - 20, a.bottom - r.bottom))}px ${Math.max(0, r.left - a.left)}px round 20px)` : null; };
const srcOf = () => { const L = [...document.querySelectorAll(`#view .dc[data-date="${dv}"]`)]; return L[0] || $(`#view [data-a=open][data-date="${dv}"]`); };
let dvA = null, dvT = 0;
function openDay(date, from) {
  clearTimeout(dvT); const was = !dayv.hidden && dv !== null; dv = date; dayv.hidden = false; dayv.style.transform = ''; drawDay(true); for (const x of ['#view', '#nav']) $(x).inert = true; if (dvA) dvA.cancel(); dvA = null;
  const c = !was && !still && from && rectOf(from); if (c) dvA = dayv.animate([{ clipPath: c }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.25,1)' }); dayv.focus({ preventScroll: true });
}
function closeDay(fast) {
  if (dayv.hidden || dv === null) return; for (const x of ['#view', '#nav']) $(x).inert = false; const s = srcOf(), c = s && rectOf(s), y = +(dayv.dataset.y || 0); dv = null; delete dayv.dataset.y;
  const end = () => { if (dv === null) { dayv.hidden = true; dayv.innerHTML = ''; dayv.style.transform = ''; } }; if (dvA) dvA.cancel(); if (fast || still) return end();
  dvA = dayv.animate(c && !y ? [{ clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }, { opacity: 1, offset: .7 }, { clipPath: c, opacity: 0 }] : [{ transform: `translate3d(0,${y}px,0)` }, { transform: 'translate3d(0,102%,0)' }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); const a = dvA; dvT = setTimeout(() => { end(); a.cancel(); }, 290); if (s) s.focus({ preventScroll: true });
}
{ // Nach unten ziehen schließt die Ansicht
  let y0 = null, x0 = 0, t0 = 0, go2 = false;
  dayv.addEventListener('touchstart', e => { y0 = e.touches.length === 1 && dayv.scrollTop <= 0 && !e.target.closest('input') ? e.touches[0].clientY : null; x0 = e.touches[0].clientX; t0 = Date.now(); go2 = false; }, { passive: true });
  dayv.addEventListener('touchmove', e => { if (y0 === null) return; const y = e.touches[0].clientY - y0, x = Math.abs(e.touches[0].clientX - x0); if (!go2) { if (y < -4 || x > Math.max(10, y)) return void (y0 = null); if (y < 8) return; go2 = true; } e.preventDefault(); const v = Math.max(0, y - 8); dayv.dataset.y = v; dayv.style.transform = `translate3d(0,${v}px,0)`; dayv.classList.add('drag'); }, { passive: false });
  const up = () => { if (!go2) return; go2 = false; y0 = null; dayv.classList.remove('drag'); const y = +dayv.dataset.y || 0; if (y > 130 || (y > 40 && y / (Date.now() - t0) > .55)) { tick('soft'); return closeDay(); } delete dayv.dataset.y; dayv.style.transform = ''; if (!still) dayv.animate([{ transform: `translate3d(0,${y}px,0)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.25,1)' }); };
  dayv.addEventListener('touchend', up); dayv.addEventListener('touchcancel', up);
}

/* ---------- Heute ---------- */
let tab = 'heute', wkMon = null, lit = false, exSel = null;
const V = {
  heute() {
    const t = today(), d = P.day(t, store), pre = t < P.START, g = d.gym, done = dayDone(d), open = g && store.logs[logId(t, g.kind)];
    let title, meta, btn = '';
    if (pre) { const n = P.diff(t, P.START); title = 'Bereit?'; meta = n === 1 ? 'Morgen geht’s los: Montag, 28.12.' : `Noch ${n} Tage bis zum Start am 28.12.`; btn = B('goWeek', 'Plan ansehen'); }
    else if (d.match) { title = 'Matchday'; meta = `<span class="h clock o">${d.match.time}</span><span>${esc(d.match.opp)}<br><span class="mut">${esc(d.match.loc)}</span></span>`; }
    else if (done) { title = 'Geschafft'; const s = stats(done); meta = `<span>${G[g.kind].n} erledigt: ${s.sets} Sätze in ${s.min} Min.</span>`; btn = B('showFin', 'Ergebnis ansehen', `data-id="${logId(t, g.kind)}"`); }
    else if (g) { title = G[g.kind].t; meta = `<span class="h clock o">${g.time}</span><span>${G[g.kind].soft ? 'Ohne Geräte' : G[g.kind].n}<br><span class="mut">${g.items.length} Übungen, ${g.min} Min.</span></span>`; btn = B('start', open ? 'Weiter trainieren' : 'Training starten', `data-kind="${g.kind}"`, 'play'); }
    else if (d.ball) { title = 'Basketball'; meta = `<span class="h clock o">${d.ball[0]}</span><span>${d.ball[1] ? 'bis ' + d.ball[1] : 'Heute kein Gym'}</span>`; }
    else if (d.act === 'recovery') { title = 'Recovery'; meta = '<span>Heute lädst du auf.</span>'; }
    else { title = esc(d.pause || 'Frei'); meta = d.learn ? `<span>${esc(d.learn)}</span>` : '<span>Erholung macht dich stärker.</span>'; }
    const tmM = hm() >= '15:00' && P.matches(store).find(m => m.date === P.add(t, 1)), run = runLog(), any = (g && !done) || run ? `<div class="two hb">${B('spont', 'Anderes', '', '', 'sec slim')}${B('rmgym', 'Entfernen', '', '', 'sec slim')}</div>` : B('spont', 'Spontan trainieren', '', 'play', 'sec slim');
    if (run) btn = B('start', G[run.kind].t + ' weiter', `data-kind="${run.kind}"`, 'play') + (btn ? '<div style="height:12px"></div>' + btn.replace('slab btn ', 'slab btn sec slim ') : '');
    const show = pre ? P.day(P.START, store) : d, m = P.matches(store).find(m => m.date + m.time >= t + hm()), test = (store.settings.test || {})[P.monday(t)], tired = (store.settings.tired || {})[t];
    let nx = null; if (!g && !d.match) for (let i = 1; i < 21 && !nx; i++) { const x = P.day(P.add(t, i), store); if (x.gym) nx = x; }
    const Q = [['test', 'Testwoche', 'test', test], ['match', 'Match', 'match', 0], ['exam', 'Prüfung', 'study', 0], ['move', 'Tag verschieben', 'move', 0]];
    const html = `<div class="hero ${lit ? '' : 'lit'}">${pre || (g && !G[g.kind].soft && !done) ? `<div class="hall">${hallSvg}</div><div class="beam"></div><div class="bulb"></div><img class="ath" src="img/hero.webp" alt="Athlet mit Basketball im Flutlicht">` : `<img class="cov" src="img/${done ? 'k-abend' : g ? gymPic(g.kind, t) : scene(d)}.webp" alt="">`}<div class="fade"></div>${embers(9)}
      ${musBtn()}<div class="hd in"><div><b class="h">${D[P.dow(t)]}</b><span class="mut">${dm(t)}</span></div></div>
      <div class="hx"><h1 class="h t in" style="--i:1;${fs(title)}">${title}</h1><div class="meta in" style="--i:2">${meta}</div>${btn ? `<div class="in" style="--i:3;margin-top:18px">${btn}</div>` : ''}</div></div>
      ${(g && !done) || run ? `<div class="pad in" style="--i:3;margin-top:14px">${any}</div>` : ''}
      <div id="bedc">${bedCard()}</div><div id="lesc">${lesCard()}</div>
      ${dueMatch() ? cardBtn('diary', `data-id="${esc(dueMatch().id)}"`, 'match', 'Wie war das Match?', 'Gegen ' + esc(dueMatch().opp) + '. Erzähl kurz', 'hot') : ''}
      ${revMon() ? cardBtn('review', `data-m="${revMon()}"`, 'bolt', 'Deine Woche', 'Rückblick und was als Nächstes kommt', 'hot') : ''}
      ${!pre && new Date().getHours() >= 5 && !lastNight(t) ? cardBtn('slp', `data-date="${t}"`, 'schlaf', 'Wie hast du geschlafen?', slMis() ? slMis().join(' bis ') + '? Tippen und speichern' : 'Eingeschlafen und aufgewacht') : ''}
      ${!pre && hm() >= '13:00' && hm() < '19:00' && lastNight(t) && lastNight(t) < 8 && !napOf(t) ? cardBtn('nap', `data-date="${t}"`, 'schlaf', 'Mittagsschlaf?', 'Tippen und eintragen') : ''}
      ${tmM ? cardBtn('open', `data-date="${tmM.date}"`, 'match', 'Morgen ist Match', `${P.matchday(tmM, store.settings)[2].b} um ${P.matchday(tmM, store.settings)[2].t}. Ablauf ansehen`) : ''}
      ${d.match || (g && !done) || run ? '' : `<div class="pad in" style="--i:3;margin-top:14px">${any}</div>`}
      <button class="mood in" data-a="status" data-date="${pre ? P.START : t}" style="--i:3"><span class="o">${ic(d.status ? STAT[d.status][1] : 'bolt')}</span><span><b class="h">${d.status ? STAT[d.status][0] : 'Wie geht’s dir?'}</b><span class="mut sm">${d.note ? esc(d.note) : 'Status wählen oder Planänderung schreiben'}</span></span>${ic('r')}</button>
      ${!pre && !done && g && !G[g.kind].soft && lastNight(t) && lastNight(t) < 7 && !tired ? `<button class="tipp in" data-a="advice" data-st="tired" data-date="${t}"><b>${hrs(lastNight(t))} geschlafen.</b> Willst du heute leichter trainieren?</button>` : ''}
      ${pre || (g && g.kind === 'M' && !done) ? '' : strCard()}
      ${pre ? '' : didCard()}
      ${gameCard()}
      ${pre ? '' : cardBtn('ses', '', 'pencil', 'Eintragen', 'Lernen, Basketball oder etwas anderes')}
      ${d.act === 'recovery' ? `<h2 class="h sec">Dein Recovery-Tag</h2><div class="pad">${REC.map((x, i) => `<button class="row" data-a="rec" data-i="${i}"><span class="box ${((store.settings.day || {})[t].rec || [])[i] ? 'on' : ''}">${ic('check')}</span><span><b>${x}</b></span></button>`).join('')}</div>` : ''}
      ${d.match ? `<h2 class="h sec">Matchday-Ablauf</h2><div class="pad">${mdRows(d.match)}</div>` : ''}
      ${events(show).length ? `<h2 class="h sec">${pre ? 'Dein erster Tag' : 'Dein Tag'}</h2><ul class="tl">${timeline(show, !pre)}</ul><div class="pad"><button class="mini" data-a="open" data-date="${show.date}">Ganzen Tag ansehen</button></div>` : ''}
      ${sleepRow(night())}
      ${nx && !pre ? `<h2 class="h sec">Als Nächstes</h2><ul class="tl"><li class="in"><time class="h">${DS[nx.i]}</time><div><b>${longName(nx.gym.kind)}</b><span class="mut sm">${D[nx.i]}, ${dm(nx.date)} um ${nx.gym.time}</span></div></li></ul>` : ''}
      <h2 class="h sec">Planänderung?</h2><div class="quick">${Q.map(([a, n, i, on], k) => `<button class="q in ${on ? 'on' : ''}" style="--i:${k + 4}" data-a="${a}">${ic(i)}<span class="h">${n}</span></button>`).join('')}</div>
      ${m ? `<button class="next in" data-a="match" style="--i:6"><span class="h big" data-n="${P.diff(t, m.date)}">${P.diff(t, m.date)}</span><span><span class="mut">${P.diff(t, m.date) === 1 ? 'Tag' : 'Tage'} bis zum Match</span><b class="h" style="display:block;font-size:34px;margin:4px 0">${esc(m.opp)}</b><span class="mut">${DS[P.dow(m.date)]} ${dm(m.date)}, ${m.time}, ${esc(m.loc)}</span></span></button>` : ''}
      <p class="rule"><b>2 bis 3 Wiederholungen vor dem Limit aufhören.</b> Im besten Fall 8 bis 9 Stunden schlafen. Bei Gelenkschmerz oder stechendem Schmerz sofort stoppen.</p>`;
    lit = true; return html;
  },
  woche() {
    const w = P.week(wkMon, store), t = today(), s = store.settings, ex = P.canExtra(wkMon, store), trip = P.tripWeek(wkMon);
    const gyms = w.days.filter(d => d.gym && !G[d.gym.kind].soft).length;
    return `<div class="top"><div><h1 class="h">${w.nr <= 5 ? 'Woche ' + w.nr : dm(wkMon)}</h1><p>${dm(wkMon)} bis ${dm(P.add(wkMon, 6))} · ${gyms}× Gym${w.matches.length ? ` · ${w.matches.length} Match${w.matches.length > 1 ? 'es' : ''}` : ''}</p></div><div style="display:flex;gap:8px"><button class="sq" data-a="wk" data-d="-7" aria-label="Woche zurück" ${wkMon <= P.START ? 'disabled' : ''}>${ic('l')}</button><button class="sq" data-a="wk" data-d="7" aria-label="Nächste Woche" ${wkMon >= P.monday(P.LAST) ? 'disabled' : ''}>${ic('r')}</button></div></div>
    <div class="strip">${w.days.map((d, i) => `<button data-a="day" data-i="${i}" class="${d.date === t ? 'today' : ''}" aria-label="${D[i]}">${DS[i]}<b class="h">${+d.date.slice(8)}</b><i class="${d.match ? 'm' : d.gym ? 'g' : d.ball ? 'bl' : ''}"></i></button>`).join('')}</div>
    <div class="snap days" id="days">${w.days.map(dayCard).join('')}</div>
    <h2 class="h sec">Diese Woche</h2><div class="pad">
      ${sw('testT', 'Testwoche', 'Kurzes Gym am Di und Do, Sonntag lernen', w.test)}
      ${ex ? sw('extra', '4. Gym-Tag', 'Nur wenn du fit bist: Gym B auf Mi und Do geteilt', (s.extra || {})[wkMon]) : ''}
      ${wkMon > P.START || !w.hol ? sw('holT', 'Schulfrei', 'Ferien oder Feiertage in dieser Woche', (s.hol || {})[wkMon]) : ''}
      ${wkMon <= P.monday(today()) ? `<button class="row" data-a="review" data-m="${wkMon}"><span class="o" style="font-size:30px;display:flex">${ic('bolt')}</span><span><b>Rückblick</b><span class="mut sm">Wie die Woche lief</span></span>${ic('r')}</button>` : ''}
      ${P.hasQ() ? qSeg(wkMon) : ''}<button class="row" data-a="exam"><span class="o" style="font-size:30px;display:flex">${ic('study')}</span><span><b>Prüfungen</b><span class="mut sm">Eintragen und Lerntage planen</span></span>${ic('r')}</button>
      <button class="row" data-a="match"><span class="o" style="font-size:28px;display:flex">${ic('match')}</span><span><b>Matches</b><span class="mut sm">Eintragen, ändern, löschen</span></span>${ic('r')}</button>
      ${trip ? `<div class="row" style="display:block"><b>${esc(P.trip.name)} ${dm(P.trip.from)} bis ${dm(P.trip.to)}</b><p class="mut sm" style="margin:2px 0 12px">Danach bis ${dm(P.trip.until)} nur einmal leicht Gym B</p><div class="seg" style="--n:3">${[['', 'Offen'], ['ja', 'Ja'], ['nein', 'Nein']].map(([v, n]) => `<button class="h ${(s.trip || '') === v ? 'on' : ''}" data-a="trip" data-v="${v}">${n}</button>`).join('')}</div></div>` : ''}</div>`;
  },
  workout() {
    const t = today(), d = t < P.START ? {} : P.day(t, store), k = d.gym && d.gym.kind, list = ['A', 'B', 'C']; if (k && !list.includes(k)) list.unshift(k); else if (k) { list.splice(list.indexOf(k), 1); list.unshift(k); }
    const L = logs().filter(l => l.end).reverse().slice(0, 12);
    return `<div class="top"><h1 class="h">Workout</h1></div>${list.concat(['M', 'H'].filter(x => x !== k)).map((x, i) => `<button class="gc in lk-${G[x].look}" style="--i:${i}" data-a="prev" data-kind="${x}"><span class="bgp"><img src="img/${gymPic(x)}.webp" alt=""></span><span class="h L">${G[x].soft ? '' : G[x].look}</span>${x === k ? `<span class="slab td">Heute ${d.gym.time}</span>` : ''}<span class="x"><span class="h n">${G[x].of ? G[x].n + '<br>' : ''}${G[x].t}</span><span>${G[x].min} Min.</span></span></button>`).join('')}
    <h2 class="h sec">Verlauf</h2>${L.length ? `<div class="pad">${L.map(l => { const s = stats(l); return `<button class="row" data-a="showFin" data-id="${l.id}"><span class="h o" style="font-size:36px;width:34px">${G[l.kind].look}</span><span><b>${G[l.kind].t}</b><span class="mut sm">${DS[P.dow(l.date)]} ${dm(l.date)} · ${s.sets} Sätze · ${s.min} Min.${G[l.kind].soft || counts(l) ? '' : ' · zählt nicht'}</span></span><span class="h" style="font-size:28px">${s.vol ? num(s.vol) + ' kg' : s.min + ' Min.'}</span></button>`; }).join('')}<button class="mini" style="margin-top:14px;width:100%" data-a="saved" data-f="gym">Alles ansehen</button></div>` : '<p class="empty">Hier landet jedes fertige Training. Das erste wartet schon.</p>'}`;
  },
  progress() {
    const t = today(), all = logs().filter(l => l.end && !G[l.kind].soft); let plan = 0, did = 0;
    const cols = [0, 1, 2, 3, 4].map(i => { const m = P.add(P.START, i * 7), n = P.week(m, store).days.filter(d => d.gym && !G[d.gym.kind].soft).length, x = all.filter(l => P.monday(l.date) === m && counts(l)).length; plan += n; did += x; return `<div><div class="c ${P.monday(t) === m ? 'now' : ''}">${Array.from({ length: Math.max(n, x) }, (_, j) => `<i class="${Math.max(n, x) - j <= x ? 'on' : ''}"></i>`).join('')}</div><p>W${i + 1}</p></div>`; }).join('');
    const ids = [...new Set(all.flatMap(l => l.items.map(x => x.id)))].filter(id => EX[id] && EX[id].t !== 'body' && !EX[id].nr && all.some(l => best(id, l))); if (!ids.includes(exSel)) exSel = ids[0];
    return `<div class="top"><div><h1 class="h">Progress</h1><p>5 Wochen, 28.12. bis 31.1.</p></div></div>
    <div class="pad" style="display:flex;align-items:baseline;gap:14px;margin-bottom:10px"><span class="h o" style="font-size:112px;line-height:.8" data-n="${did}">${did}</span><span class="mut">von ${plan} Gym-Trainings<br>in 5 Wochen geschafft</span></div><div class="wk5">${cols}</div><p class="pad mut sm" style="margin-top:12px">${COUNT}</p>
    ${strMap()}
    ${awards()}
    <h2 class="h sec">Gespeichert</h2><div class="pad">${savedAll().slice(0, 4).map(x => svRow(x, 1)).join('') || '<p class="mut" style="margin-bottom:14px">Trainings, Lernen, Basketball und Schlaf. Alles, was du machst oder einträgst, steht hier.</p>'}<div class="two" style="margin-top:14px"><button class="mini" data-a="saved" data-f="all">Alles ansehen</button><button class="mini" data-a="ses">Eintragen</button></div><button class="mini" style="width:100%;margin-top:10px" data-a="claude">Für Claude kopieren</button></div>
    <h2 class="h sec">Deine 4 Übungen</h2><div class="ms">${bigs().map(bigCard).join('')}</div>
    ${played().length ? `<h2 class="h sec">Deine Matches</h2><div class="pad">${(() => { const X = Object.values(DY()).filter(x => x && !x.skip), w = X.filter(x => x.res === 1).length, l = X.filter(x => x.res === 0).length, pt = X.filter(x => x.pts != null); return w + l + pt.length ? `<p class="mut" style="margin-bottom:8px">${w + l ? `${w} gewonnen, ${l} verloren` : ''}${w + l && pt.length ? ' · ' : ''}${pt.length ? num(Math.round(pt.reduce((a, x) => a + x.pts, 0) / pt.length * 10) / 10) + ' Punkte im Schnitt' : ''}</p>` : ''; })()}${played().reverse().slice(0, 8).map(mRow).join('')}</div>` : ''}
    <h2 class="h sec">Verlauf pro Übung</h2>${ids.length ? `<div class="chips">${ids.map(id => `<button class="${id === exSel ? 'on' : ''}" data-a="exsel" data-id="${id}">${EX[id].n}</button>`).join('')}</div><div class="ch">${chart(exSel, all)}</div>` : '<p class="empty">Nach deinem ersten Workout siehst du hier, wie deine Gewichte steigen.</p>'}
    <h2 class="h sec">Einstellungen</h2><div class="pad">${sw('snd', 'Sounds', 'Leise Klicks und Töne', opts.snd)}${sw('mus', 'Jazz im Hintergrund', 'Ruhige Musik, solange die App offen ist', opts.mus)}${sw('hap', 'Vibration', 'Kurzes Tippen, falls dein iPhone es unterstützt', opts.hap)}</div>
    <h2 class="h sec">Sicherung</h2><div class="pad"><p class="mut" style="margin-bottom:14px"><span id="cloud">${cloudText()}</span>. ${WEB ? 'Sichere ab und zu alles, zum Beispiel vor einem Handywechsel.' : 'Hier nimmst du Plan und Trainings in die installierte App mit.'}</p>${B('backup', 'Sichern oder laden', '', '', 'sec slim')}</div>`;
  },
};
const lateDays = () => { // Tage mit späterem Schulbeginn, manche nur in Q1 oder Q2
  const c = P.sleepCfg(store.settings), m = '2027-01-25', F = [1, 2].map(q => [0, 1, 2, 3, 4].map(i => { const x = P.lessons({ i, date: P.add(m, i), school: '23:00' }, { settings: { q: { [m]: q } } })[0]; return x ? P.mins(x.a) : null; })), A = F.flat().filter(x => x !== null), f = Math.min(...A);
  return D.slice(0, 5).map((n, i) => { const L = F.map(x => x[i] !== null && x[i] - f >= 30); return c['w' + i] || !(L[0] || L[1]) ? null : L[0] && L[1] ? n : `${n} (${L[0] ? 'Q1' : 'Q2'})`; }).filter(Boolean);
};
V.schlaf = () => {
  const t = night(), z = P.sleep(t, store), c = P.sleepCfg(store.settings), o = store.settings.sleepLog || {}, ln = o[today()];
  return `<div class="hero slp"><img class="cov" src="img/bed.webp" alt=""><div class="fade"></div><div class="hx"><p class="in">Heute ins Bett um</p><h1 class="h t in" style="--fs:36;--i:1">${z.bed}</h1><div class="meta in" style="--i:2"><span class="h clock o">${hrs(z.hours)}</span><span>Schlaf<br><span class="mut">Aufstehen um ${z.wake}</span></span></div></div></div>
  ${z.why.length || !z.ok ? `<div class="pad">${z.why.map(x => `<p class="wy">${esc(x)}</p>`).join('')}${z.ok ? '' : `<button class="tipp" style="margin:14px 0 0;width:100%" data-a="short8" data-date="${t}"><b>Das wird eine kurze Nacht.</b> Ideen ansehen, wenn du magst</button>`}</div>` : ''}
  <div class="pad" style="margin-top:18px">${B('night', 'Bettzeit ändern', `data-date="${t}"`, '', 'sec slim')}</div>
  <h2 class="h sec">Letzte Nacht</h2><div class="pad">${ln ? `<button class="slast" data-a="slp" data-date="${today()}"><b class="h">${hrs(ln)}</b><span class="mut">${slT(today()) ? slT(today()).join(' bis ') : 'geschlafen'}</span>${ic('pencil')}</button>` : B('slp', 'Schlaf eintragen', `data-date="${today()}"`, '', 'slim')}</div>
  <h2 class="h sec">Mittagsschlaf</h2><div class="pad"><p class="mut" style="margin-bottom:12px">${napOf(today()) ? `${ln ? `Zusammen ${hrs(slept(today()))} Schlaf.` : 'Eingetragen.'} Noch mal tippen löscht es.` : 'Heute kurz hingelegt? Zählt zu deinem Schlaf dazu.'}</p>${napBtns(today())}</div>
  ${sleepHist()}
  ${lateDays().length && !c.auto ? `<div class="pad"><button class="tipp" style="margin:18px 0 0;width:100%" data-a="wauto"><b>${lateDays().join(' und ')} fängst du später an.</b> Tippe, dann darfst du an solchen Tagen länger schlafen</button></div>` : ''}
  <h2 class="h sec">Im besten Fall</h2><div class="pad"><p class="mut" style="margin-bottom:12px">So viel würdest du gern schlafen. Wird es weniger, ist das okay.</p><div class="seg" style="--n:3">${[8, 8.5, 9].map(g => `<button class="h ${c.goal === g ? 'on' : ''}" data-a="goal" data-v="${g}">${num(g)} Std.</button>`).join('')}</div><h3 class="h wkh">Aufstehen</h3><div class="two">${[0, 1, 2, 3, 4].map(i => `<label class="f">${D[i]}<input id="s-w${i}" type="time" value="${c['w' + i] || P.clock(P.wakeFor({ i, date: P.add(P.monday(today() < P.START ? P.START : today()), i), school: '23:00' }, store))}"></label>`).join('')}<label class="f">Wenn frei ist<input id="s-free" type="time" value="${c.free}"></label></div><p class="mut sm">Gilt immer, bis du es änderst. Einzelne Nächte änderst du oben.</p></div>`;
};
const hrs = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + pad(m % 60) + ' h'; };
// Mittagsschlaf in Minuten, zählt zum Schlaf des Tages dazu
const napOf = d => (store.settings.nap || {})[d] || 0, slept = d => lastNight(d) ? lastNight(d) + napOf(d) / 60 : 0;
const napBtns = (d, v = napOf(d), a = 'napset') => `<div class="kinds naps">${[20, 30, 45, 60, 90].map(m => `<button class="${v === m ? 'on' : ''}" aria-pressed="${v === m}" data-a="${a}" data-date="${d}" data-v="${m}" aria-label="${m} Minuten">${m}<small>Min.</small></button>`).join('')}</div>`;
const napSheet = d => sheet(`<h2 class="h">Mittagsschlaf</h2><p>${dayName(d)} Tipp an, wie lange. Noch mal tippen löscht es.</p>${napBtns(d)}<p class="mut sm" style="margin:14px 0 18px">20 bis 30 Minuten machen am besten wach. Leg dich lieber vor 16 Uhr hin, dann schläfst du abends gut ein.</p>${B('close', 'Fertig', '', '', 'slim')}`);
const lastNight = t => (store.settings.sleepLog || {})[t];
/* ---------- Dehnen: jeden Tag, ohne Druck ---------- */
const strOk = l => { if (l.kind !== 'M') return false; const s = stats(l); return s.sets >= 3 || !!(l.end && l.end - l.start >= 3e5); };
const strDays = () => new Set([...logs().filter(l => strOk(l)).map(l => l.date), ...Object.values(store.settings.ses || {}).filter(x => x && x.k === 'stretch').map(x => x.date)]);
const runEnd = (S, d) => { let n = 0; while (S.has(d)) { n++; d = P.add(d, -1); } return n; }, runMax = S => Math.max(0, ...[...S].map(d => runEnd(S, d)));
const strNow = S => { const t = today(); return runEnd(S, S.has(t) ? t : P.add(t, -1)); }, dys = n => n + (n === 1 ? ' Tag' : ' Tage');
// Streak: Tage am Stück und Wochen, in denen das eigene Ziel (4 bis 6 Mal) geschafft ist
const strGoal = () => (store.settings.str || {}).goal || 4, wkN = (S, m) => Array.from({ length: 7 }, (_, i) => S.has(P.add(m, i))).filter(Boolean).length;
const strWeeks = S => { const g = strGoal(); let m = P.monday(today()), n = wkN(S, m) >= g ? 1 : 0; while (wkN(S, m = P.add(m, -7)) >= g) n++; return n; };
const strNums = S => `<div class="stk"><div class="${strNow(S) ? 'on' : ''}"><b class="h">${strNow(S)}</b><span>${strNow(S) === 1 ? 'Tag' : 'Tage'} am Stück</span></div><div class="${strWeeks(S) ? 'on' : ''}"><b class="h">${strWeeks(S)}</b><span>${strWeeks(S) === 1 ? 'Woche' : 'Wochen'} mit Ziel</span></div><div><b class="h">${runMax(S)}</b><span>Rekord in Tagen</span></div></div>`;
const wkTxt = S => { const n = wkN(S, P.monday(today())), g = strGoal(); return n >= g ? `Wochenziel geschafft: ${n} Mal` : `Diese Woche ${n} von ${g}`; };
function strMap() { // immer 5 Wochen ab Planstart nach vorne, danach die nächsten 5
  const S = strDays(), t = today(), m0 = P.monday(P.START), m = P.add(m0, Math.max(0, Math.floor(P.diff(m0, P.monday(t)) / 35)) * 35); return `<h2 class="h sec">Dehn-Streak</h2><div class="pad">${strNums(S)}<button class="smap" data-a="stretch" aria-label="Dehnen öffnen"><span><em></em>${DS.map(x => `<em>${x}</em>`).join('')}<em></em></span>${Array.from({ length: 5 }, (_, w) => { const a = P.add(m, w * 7), n = wkN(S, a); return `<span class="${n >= strGoal() ? 'ok' : ''}"><em>${dm(a)}</em>${Array.from({ length: 7 }, (_, i) => { const d = P.add(a, i); return `<i class="${S.has(d) ? 'on' : ''} ${d === t ? 'now' : ''} ${d > t ? 'fu' : ''}"></i>`; }).join('')}<em>${n >= strGoal() ? ic('check') : n || ''}</em></span>`; }).join('')}</button><p class="mut sm">${wkTxt(S)}. Tippen zum Dehnen oder Ändern.</p></div>`;
}
const didCard = () => { const L = savedAll().filter(x => x.date === today() && x.icon !== 'schlaf'); return L.length ? cardBtn('saved', '', 'check', 'Heute eingetragen', esc([...new Set(L.map(x => x.t))].join(', ')), 'okd') : ''; };
const strCard = () => { const S = strDays(), t = today(), n = strNow(S), done = S.has(t); const c = cardBtn('stretch', '', done ? 'check' : 'recover', done ? 'Heute gedehnt' : 'Heute dehnen', n ? `${dys(n)} am Stück · ${wkTxt(S)}` : wkTxt(S), done ? 'okd' : ''); return n ? c.replace(/<span class="o">.*?<\/svg><\/span>/, `<span class="o h stn">${n}</span>`) : c; };
function strTog(d) { // Tag als gedehnt markieren oder wieder wegnehmen
  if (d > today()) return toast('Der Tag kommt erst noch.'); const L = logs().find(l => l.date === d && strOk(l)), S = Object.entries(store.settings.ses || {}).filter(([, x]) => x && x.k === 'stretch' && x.date === d);
  if (S.length) wipe(() => { const s = { ...store.settings.ses }; S.forEach(([k]) => s[k] = null); setS('ses', null, s); }, 'Eintrag gelöscht.'); else if (L) return logSheet(L.id); else wipe(() => setS('ses', 's' + Date.now().toString(36), { k: 'stretch', t: '', min: 10, date: d }), 'Als gedehnt eingetragen.');
  stretchSheet();
}
function stretchSheet() {
  const S = strDays(), t = today(), l = store.logs[logId(t, 'M')], n = strNow(S), W7 = Array.from({ length: 7 }, (_, i) => P.add(P.monday(t), i));
  sheet(`<h2 class="h">Dehnen</h2><p>${wkTxt(S)}</p>${strNums(S)}<div class="s7">${W7.map((d, i) => `<button data-a="strday" data-d="${d}" aria-label="${D[i]}, ${S.has(d) ? 'gedehnt' : 'nicht gedehnt'}" aria-pressed="${S.has(d)}" class="${S.has(d) ? 'on' : ''} ${d === t ? 'now' : ''}" ${d > t ? 'disabled' : ''}><i>${S.has(d) ? ic('check') : ''}</i>${DS[i]}</button>`).join('')}</div><p class="mut sm" style="margin:-8px 0 16px">Falsch eingetragen? Tipp auf den Tag, um ihn zu ändern.</p>
  ${l && l.end ? '' : l ? opt('start', 'Weiter dehnen', 'Du hast heute schon angefangen', 'data-kind="M"', 'best') : opt('strgo', 'Kurz', '3 Übungen, etwa 8 Min.', 'data-how="s"', 'best') + opt('strgo', 'Ganz', '7 Übungen, etwa 20 Min.', 'data-how="l"')}${S.has(t) ? l && l.end ? '' : opt('strday', 'Doch nicht gedehnt', 'Eintrag von heute löschen', `data-d="${t}"`) : opt('strgo', 'Schon gedehnt', 'Nur eintragen', 'data-how="d"')}${l && l.end ? opt('showFin', 'Ergebnis ansehen', 'Heute gedehnt', `data-id="${logId(t, 'M')}"`) : ''}<div class="qs" style="margin-top:10px"><span>Mein Ziel pro Woche</span><div class="seg" style="--n:3">${[4, 5, 6].map(g => `<button class="h ${strGoal() === g ? 'on' : ''}" data-a="strg" data-v="${g}">${g}×</button>`).join('')}</div></div>`);
}
/* ---------- Awards ---------- */
const gymLogs = () => logs().filter(l => l.end && !G[l.kind].soft && counts(l));
function fullWeeks(L) { // Wochen, in denen alle geplanten Gym-Trainings gemacht wurden
  const n = {}; L.forEach(l => { const m = P.monday(l.date); n[m] = (n[m] || 0) + 1; });
  return Object.entries(n).filter(([m, k]) => { const pl = P.week(m, store).days.filter(d => d.gym && !G[d.gym.kind].soft).length; return m >= P.START && k >= Math.max(2, pl); }).length;
}
const AW = [ // id, Name, so bekommst du ihn, Ziel, Einheit
  ['gummi', 'Gummiband', 'Dehne 3 Tage am Stück.', 3, 'Tage'], ['spagat', 'Fast Spagat', 'Dehne 7 Tage am Stück.', 7, 'Tage'], ['schlange', 'Schlangen\u00admensch', 'Dehne an 30 Tagen. Pausen sind okay.', 30, 'Tage'],
  ['schweiss', 'Erster Schweiß', 'Schließ dein erstes Gym-Training ab.', 1, 'Training'], ['work', 'Puttin’ in Work', 'Mach in einer Woche alle geplanten Gym-Trainings.', 1, 'Woche'], ['maschine', 'Maschine', 'Schaff 4 volle Trainingswochen.', 4, 'Wochen'],
  ['tonnen', 'Zehn Tonnen', 'Beweg insgesamt 10.000 kg im Gym.', 10000, 'kg'], ['level', 'Level Up', 'Stell 5 neue Rekorde im Gym auf.', 5, 'Rekorde'], ['home', 'Wohnzimmer-Profi', 'Mach 5 Homeworkouts.', 5, 'Workouts'],
  ['kopf', 'Kluger Kopf', 'Lern 3 Mal in einer Woche.', 3, 'Mal'], ['brain', 'Brain MVP', 'Lern insgesamt 10 Stunden.', 10, 'Stunden'], ['halle', 'Hallenkind', 'Trag 10 Mal Basketball ein.', 10, 'Mal'],
  ['match', 'Game Day', 'Erzähl von 3 Matches.', 3, 'Matches'], ['schlaf', 'Tiefschläfer', 'Schlaf in 7 Nächten mindestens 8 Stunden. Sie müssen nicht am Stück sein.', 7, 'Nächte'], ['sniper', 'Sniper', 'Hol 20 Punkte in einer Runde Korbjagd.', 20, 'Punkte'],
].map(([id, n, d, max, u]) => ({ id, n, d, max, u }));
function awVals() {
  const s = store.settings, L = gymLogs(), S = strDays(), ses = Object.values(s.ses || {}).filter(Boolean), le = ses.filter(x => x.k === 'learn'), wk = {}, st = L.map(stats); le.forEach(x => { const m = P.monday(x.date); wk[m] = (wk[m] || 0) + 1; }); const run = runMax(S), fw = fullWeeks(L);
  return { gummi: run, spagat: run, schlange: S.size, schweiss: L.length, work: fw, maschine: fw, tonnen: st.reduce((a, x) => a + x.vol, 0), level: st.reduce((a, x) => a + x.rec.length, 0), home: logs().filter(l => l.kind === 'H' && l.end && stats(l).sets >= 6).length, kopf: Math.max(0, ...Object.values(wk)), brain: le.reduce((a, x) => a + (x.min || 0), 0) / 60, halle: ses.filter(x => x.k === 'ball').length, match: Object.values(s.diary || {}).filter(x => x && !x.skip && x.date).length, schlaf: Object.values(s.sleepLog || {}).filter(h => h >= 8).length, sniper: (s.game || {}).best || 0 };
}
const awGot = () => store.settings.awards || {}, awImg = id => `<img src="img/a-${id}.webp" alt="" loading="lazy" decoding="async">`;
function awards() {
  const g = awGot(), v = awVals(), n = AW.filter(a => g[a.id]).length, nx = AW.filter(a => !g[a.id]).sort((a, b) => v[b.id] / b.max - v[a.id] / a.max)[0];
  return `<h2 class="h sec">Awards <span class="o">${n}/${AW.length}</span></h2>${nx && v[nx.id] ? `<p class="pad mut" style="margin:-4px 0 14px">Am nächsten dran: <b style="color:var(--ink)">${nx.n}</b></p>` : ''}<div class="aws">${AW.map(a => `<button class="aw ${g[a.id] ? 'on' : ''}" data-a="aw" data-id="${a.id}" aria-label="${a.n.replace('\u00ad', '')}, ${g[a.id] ? 'geschafft' : 'noch offen'}">${awImg(a.id)}<b>${a.n}</b>${g[a.id] ? '' : `<i style="--p:${Math.min(1, v[a.id] / a.max)}"></i>`}</button>`).join('')}</div>`;
}
function awSheet(id) {
  const a = AW.find(x => x.id === id), g = awGot()[id], v = Math.min(a.max, Math.floor(awVals()[id] * 10) / 10); sheet(`<div class="awd ${g ? 'on' : ''}">${awImg(id)}<h2 class="h">${a.n}</h2><p>${a.d}</p>${g ? `<span class="slab chip">Geschafft am ${dm(g)}</span>` : `<div class="awp"><i style="--p:${v / a.max}"></i></div><p class="mut">${num(v)} von ${num(a.max)} ${a.u}</p>`}</div>`);
}
let awT;
function awCheck() { // neue Awards zeigen, sobald gerade nichts anderes läuft
  clearTimeout(awT); if (needPlan()) return; const g = awGot(), v = awVals(), a = AW.find(a => !g[a.id] && v[a.id] >= a.max); if (!a) return;
  if ((W && cur() && !cur().end) || gm || $('#win') || $('#awv') || !$('#fin').hidden || $('#app').classList.contains('open') || document.hidden) return void (awT = setTimeout(awCheck, 1200));
  setS('awards', a.id, today()); const e = document.createElement('div'); e.id = 'awv'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Neuer Award: ' + a.n);
  e.innerHTML = `<div class="ray"></div><p>Neuer Award</p><div class="md">${awImg(a.id).replace('lazy', 'eager')}</div><h2 class="h">${a.n}</h2><p class="mut">${a.d}</p>${B('awok', 'Nice')}`; $('#app').append(e); winSound(true); buzz([40, 380, 90, 60, 200]); e.querySelector('.btn').focus({ preventScroll: true });
}
/* ---------- Gespeichert: alles, was eingetragen oder trainiert wurde ---------- */
const SK = { learn: ['Lernen', 'study'], ball: ['Basketball', 'ball'], stretch: ['Dehnen', 'recover'], other: ['Anderes', 'pencil'] };
const dur = m => m < 60 ? m + ' Min.' : Math.floor(m / 60) + ':' + pad(m % 60) + ' h';
function savedAll() {
  const s = store.settings, out = [], A = (date, f, icon, t, sub, val, a, at) => out.push({ date, f, icon, t, sub, val, a, at });
  for (const l of logs()) if (!l.end && (!W || W.id !== l.id) && stats(l).sets) { const x = stats(l); A(l.date, 'gym', 'workout', G[l.kind].t, `Nicht fertig, ${x.sets} ${x.sets === 1 ? 'Satz' : 'Sätze'}`, 'offen', 'logx', `data-id="${l.id}"`); }
  for (const l of logs()) if (l.end) { const x = stats(l); A(l.date, 'gym', 'workout', G[l.kind].t, `${x.sets} ${x.sets === 1 ? 'Satz' : 'Sätze'}${x.vol ? ', ' + num(Math.round(x.vol)) + ' kg bewegt' : ''}`, x.min + ' Min.', 'showFin', `data-id="${l.id}"`); }
  for (const [id, x] of Object.entries(s.ses || {})) if (x) A(x.date, x.k === 'stretch' ? 'gym' : x.k, SK[x.k][1], x.t || SK[x.k][0], x.t && x.k !== 'other' ? SK[x.k][0] : 'Selbst eingetragen', dur(x.min), 'ses', `data-id="${id}"`);
  for (const [d, h] of Object.entries(s.sleepLog || {})) if (h) A(d, 'sleep', 'schlaf', 'Schlaf', 'Nacht auf ' + D[P.dow(d)] + ((s.sleepT || {})[d] ? ', ' + s.sleepT[d].join(' bis ') : ''), hrs(h), 'slp', `data-date="${d}"`);
  for (const [d, m] of Object.entries(s.nap || {})) if (m) A(d, 'sleep', 'schlaf', 'Mittagsschlaf', '', m + ' Min.', 'nap', `data-date="${d}"`);
  for (const [id, x] of Object.entries(s.diary || {})) if (x && x.date && !x.skip) A(x.date, 'ball', 'match', 'Match gegen ' + x.opp, [x.res === 1 ? 'Gewonnen' : x.res === 0 ? 'Verloren' : '', x.pts != null ? x.pts + ' Punkte' : ''].filter(Boolean).join(', ') || x.txt || '', x.score || '', 'diary', `data-id="${esc(id)}"`);
  for (const [k, v] of Object.entries(s.marks || {})) if (v) { const i = k.lastIndexOf('_'), id = k.slice(0, i); if (EX[id]) A(k.slice(i + 1), 'gym', 'workout', EX[id].n, 'Bestwert eingetragen', setTxt(id, v), 'mkx', `data-k="${k}"`); }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
const svRow = (x, day) => `<${x.a ? 'button' : 'div'} class="row svr" ${x.a ? `data-a="${x.a}" ${x.at}` : ''}><span class="o svi">${ic(x.icon)}</span><span><b>${esc(x.t)}</b><span class="mut sm">${[day ? DS[P.dow(x.date)] + ' ' + dm(x.date) : '', esc(x.sub)].filter(Boolean).join(' · ')}</span></span><span class="h svv">${esc(x.val)}</span></${x.a ? 'button' : 'div'}>`;
let svF = 'all';
function savedSheet(f) {
  svF = f || svF; const all = savedAll(), L = all.filter(x => svF === 'all' || x.f === svF), wk = P.monday(today()), ses = Object.values(store.settings.ses || {}).filter(x => x && x.k === 'learn'), sum = a => a.reduce((n, x) => n + x.min, 0), sl = Object.keys(store.settings.sleepLog || {}).map(slept).filter(Boolean);
  const head = svF === 'learn' && ses.length ? `${dur(sum(ses.filter(x => P.monday(x.date) === wk)))} diese Woche, ${dur(sum(ses))} insgesamt` : svF === 'sleep' && sl.length ? `Im Schnitt ${hrs(sl.reduce((a, b) => a + b, 0) / sl.length)} aus ${sl.length} ${sl.length === 1 ? 'Nacht' : 'Nächten'}` : `${L.length} ${L.length === 1 ? 'Eintrag' : 'Einträge'}`; let last = '';
  sheet(`<h2 class="h">Gespeichert</h2><p>${head}${L.length ? '. Tipp auf einen Eintrag, um ihn zu ändern oder zu löschen.' : ''}</p><div class="kinds">${[['all', 'Alles'], ['gym', 'Training'], ['learn', 'Lernen'], ['ball', 'Basketball'], ['sleep', 'Schlaf'], ['other', 'Anderes']].map(([k, n]) => `<button class="${svF === k ? 'on' : ''}" data-a="saved" data-f="${k}">${n}</button>`).join('')}</div>
  ${L.map(x => { const h = x.date !== last ? `<h3 class="h svd">${x.date === today() ? 'Heute' : x.date === P.add(today(), -1) ? 'Gestern' : D[P.dow(x.date)] + ', ' + dm(x.date)}</h3>` : ''; last = x.date; return h + svRow(x); }).join('') || '<p class="empty" style="margin:18px 0">Hier ist noch nichts drin. Trag etwas ein, dann siehst du es hier.</p>'}
  <div style="height:18px"></div>${svF === 'sleep' ? B('slp', 'Schlaf eintragen', `data-date="${today()}"`, '', 'slim') : B('ses', 'Eintragen', svF === 'ball' || svF === 'other' ? `data-k="${svF}"` : '', '', 'slim')}<div style="height:12px"></div>${B('claude', 'Für Claude kopieren', '', '', 'sec slim')}<p class="mut sm" style="margin-top:10px">Kopiert deine letzten 7 Tage. Füg sie im Chat ein, dann weiß Claude Bescheid.</p>`);
}
function forClaude() { // lesbare Zusammenfassung der letzten 7 Tage zum Einfügen im Chat
  const t = today(), V = awVals(), g = awGot(), all = savedAll(), out = ['Meine letzten 7 Tage in Flutlicht (Stand ' + dm(t) + ')'];
  for (let i = 0; i < 7; i++) { const d = P.add(t, -i), L = all.filter(x => x.date === d).map(x => `- ${[x.t, x.sub, x.val].filter(Boolean).join(', ')}`), o = ((store.settings.day || {})[d]) || {}; if (o.st && STAT[o.st]) L.unshift('- Status: ' + STAT[o.st][0]); if (o.note) L.unshift('- Notiz: ' + o.note); for (const l of logs()) if (l.end && l.date === d) for (const x of l.items) { const s = doneSets(l, x.id); if (s.length) L.push(`  ${EX[x.id].n}: ${s.map(y => setTxt(x.id, y)).join(' | ')}`); } if (L.length) out.push('', D[P.dow(d)] + ' ' + dm(d), ...L); }
  out.push('', 'Geplant'); if (t >= P.START) for (let i = 0; i < 4; i++) { const d = P.day(P.add(t, i), store), L = [d.gym && kindName(d.gym.kind) + ' ' + d.gym.time, d.ball && 'Basketball ' + d.ball[0], d.match && 'Match ' + d.match.time].filter(Boolean); out.push(`- ${D[P.dow(d.date)]}: ${L.join(', ') || 'frei'}`); }
  out.push('', 'Awards: ' + AW.filter(a => g[a.id]).length + ' von ' + AW.length + ', am Stück gedehnt: ' + strNow(strDays())); return out.join('\n').replace(/\u00ad/g, '');
}
let sE = null;
function sesSheet(o) {
  sE = o || sE; const e = sE, d = P.day(today() < P.START ? P.START : today(), store);
  const T = e.k === 'learn' ? [...new Set([...P.lessons(d, store).filter(x => !x.gap).map(x => x.n), ...Object.values(store.settings.ses || {}).filter(x => x && x.k === 'learn').map(x => x.t)])].filter(x => typeof x === 'string' && x && !/pause/i.test(x)).slice(0, 8) : [];
  sheet(`<h2 class="h">${e.id ? 'Eintrag ändern' : 'Eintragen'}</h2><div class="seg" style="--n:2;margin-bottom:16px">${Object.entries(SK).map(([k, [n]]) => `<button class="h ${e.k === k ? 'on' : ''}" data-a="sesk" data-k="${k}">${n}</button>`).join('')}</div>
  <label class="f">${e.k === 'learn' ? 'Welches Fach?' : 'Was hast du gemacht?'}<input id="se-t" maxlength="60" autocomplete="off" enterkeyhint="done" value="${esc(e.t || '')}" placeholder="${e.k === 'learn' ? 'Mathe' : e.k === 'ball' ? 'Würfe im Park' : e.k === 'stretch' ? 'Hüfte und Beine' : 'Laufen'}"></label>${T.length ? `<div class="kinds">${T.map(x => `<button data-a="sest" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
  <div class="stp"><div class="v"><span class="h big2">${dur(e.min)}</span><small>Wie lange?</small></div><button data-a="sesm" data-s="-5" aria-label="Weniger">${ic('minus')}</button><button data-a="sesm" data-s="5" aria-label="Mehr">${ic('plus')}</button></div>
  <div class="kinds" style="margin-top:12px">${[30, 45, 60, 90, 120].map(m => `<button class="${e.min === m ? 'on' : ''}" data-a="sesm" data-v="${m}">${dur(m)}</button>`).join('')}</div>
  <label class="f">Wann?<input id="se-d" type="date" max="${today()}" value="${e.date}"></label>${B('sess', 'Speichern', '', '', 'slim')}${e.id ? `<div style="height:12px"></div>${B('sesx', 'Eintrag löschen', '', '', 'sec slim')}` : ''}`);
}
const seRead = () => { if ($('#se-t')) { sE.t = $('#se-t').value.trim(); sE.date = $('#se-d').value || today(); } };
let slE = null;
// Schlaf eintragen: nur eingeschlafen und aufgewacht, die Stunden rechnet die App
const slT = d => (store.settings.sleepT || {})[d], slH = (a, b) => ((P.mins(b) - P.mins(a) + 1440) % 1440) / 60;
function slMis() { // Zeiten von letzter Nacht, die aus Versehen im Plan für heute Nacht gelandet sind
  const t = today(), D0 = store.settings.day || {}, a = (D0[t] || {}).bed, b = (D0[P.add(t, 1)] || {}).wake; return a && b && !lastNight(t) && b >= '11:00' && b <= hm() && a >= '01:00' && a < '12:00' ? [a, b] : null;
}
function slpSheet(date, keepT) {
  const old = lastNight(date), z = P.sleep(P.add(date, -1), store), mis = date === today() && slMis(), wake = date === today() && z.wake > hm() ? hm() : z.wake;
  const T = keepT || slT(date) || mis || (old ? [P.clock((P.mins(wake) - Math.round(old * 60) + 1440) % 1440), wake] : [z.bed, wake]); slE = { date, a: T[0], b: T[1], n: keepT ? slE.n : napOf(date), mis: !!mis || !!(keepT && slE.mis) };
  sheet(`<h2 class="h">Wie hast du geschlafen?</h2><p>Nacht auf ${D[P.dow(date)]}, ${dm(date)}${slE.mis ? ' Deine Zeiten aus dem Plan habe ich übernommen.' : ''}</p><div class="two"><label class="f">Eingeschlafen<input id="sl-a" type="time" value="${slE.a}"></label><label class="f">Aufgewacht<input id="sl-b" type="time" value="${slE.b}"></label></div><div class="slsum"><b class="h" id="sl-h">${hrs(slH(slE.a, slE.b))}</b><span class="mut">Ungefähr reicht</span></div>
  ${date < today() ? `<h3 class="h wkh">Dazu Mittagsschlaf?</h3>${napBtns(date, slE.n, 'slpn')}<div style="height:16px"></div>` : ''}${B('slps', 'Speichern', '', 'check', 'slim')}${old ? `<div style="height:12px"></div>${B('slpx', 'Eintrag löschen', '', '', 'sec slim')}` : ''}`);
}
document.addEventListener('input', e => { if (e.target.id !== 'sl-a' && e.target.id !== 'sl-b') return; const a = $('#sl-a').value, b = $('#sl-b').value; if (a) slE.a = a; if (b) slE.b = b; $('#sl-h').textContent = a && b ? hrs(slH(a, b)) : '–'; });
function slpSave() {
  if (!$('#sl-a').value || !$('#sl-b').value) return toast('Trag beide Zeiten ein.'); const { date, a, b, n, mis } = slE, h = slH(a, b); if (h < .5 || h > 16) return toast('Schau die Zeiten noch mal an, das passt nicht ganz.');
  let s = store.settings; if (mis) { s = P.patchDay(s, date, { bed: null }); s = P.patchDay(s, P.add(date, 1), { wake: null }); }
  save('settings', { ...s, sleepLog: { ...s.sleepLog, [date]: h }, sleepT: { ...s.sleepT, [date]: [a, b] }, nap: { ...s.nap, [date]: n || null } }); close(); refresh(); win('Gespeichert');
}
// 7 Tage nach vorne: vergangene bleiben gefüllt stehen, kommende zeigen den Plan. Danach die nächsten 7
const SL0 = '2026-12-30';
const sleepHist = () => { const o = store.settings.sleepLog || {}, t = today(), a = t < SL0 ? t : P.add(SL0, Math.floor(P.diff(SL0, t) / 7) * 7), N = Array.from({ length: 7 }, (_, i) => P.add(a, i)), v = N.map(slept).filter(Boolean);
  return `<h2 class="h sec">Deine 7 Tage</h2><div class="pad nights">${v.length ? `<div class="smt"><span class="h clock o">${hrs(v.reduce((a, b) => a + b, 0) / v.length)}</span><span>im Schnitt<br><span class="mut">${v.length === 1 ? '1 Nacht' : v.length + ' Nächte'} eingetragen${N.some(napOf) ? ', mit Mittagsschlaf' : ''}</span></span></div>` : ''}${N.map(d => {
    if (d > t) { const z = P.sleep(P.add(d, -1), store); return `<button class="nt fu" data-a="night" data-date="${P.add(d, -1)}"><span class="h">${DS[P.dow(d)]}</span><span class="tr"><em class="mut sm">Plan: ${z.bed} bis ${z.wake}</em></span><span class="h">–</span></button>`; }
    const w = Math.min(100, (o[d] || 0) / 12 * 100); return `<button class="nt" data-a="slp" data-date="${d}"><span class="h ${d === t ? 'o' : ''}">${DS[P.dow(d)]}</span><span class="tr">${o[d] || napOf(d) ? `<i style="left:0;width:${w}%">${slT(d) && o[d] >= 5 ? `<b>${slT(d)[0]}</b><b>${slT(d)[1]}</b>` : ''}</i>${napOf(d) ? `<i class="np" style="left:${Math.min(94, w)}%;width:${napOf(d) / 7.2}%"></i>` : ''}` : '<em class="mut sm">Tippen und eintragen</em>'}</span><span class="h">${o[d] ? hrs(slept(d)) : napOf(d) ? hrs(napOf(d) / 60) : '–'}</span></button>`; }).join('')}</div>`; };
const sleepRow = t => { const z = P.sleep(t, store); return `<button class="slprow in" data-a="tab" data-t="schlaf" style="--i:5"><img src="img/room.webp" alt="" loading="lazy"><span><span class="mut">Heute ins Bett um</span><b class="h">${z.bed}</b><span class="mut sm">${hrs(z.hours)} Schlaf, Aufstehen ${z.wake}</span></span></button>`; };
const B = (a, t, at = '', i = '', c = '') => `<button class="slab btn ${c}" data-a="${a}" ${at}>${i ? ic(i) : ''}${t}</button>`;
const sw = (a, n, s, on) => `<button class="row ${on ? 'on' : ''}" data-a="${a}" role="switch" aria-checked="${!!on}"><span><b>${n}</b><span class="mut sm">${s}</span></span><span class="sw"></span></button>`;
function dayCard(d, i) {
  const g = d.gym, done = dayDone(d), past = d.date < today(), title = d.match ? 'Match' : g ? G[g.kind].t : d.act === 'recovery' ? 'Recovery' : esc(d.pause) || (d.ball ? 'Basketball' : d.learn || d.study ? 'Lernen' : 'Frei'), W1 = past ? [] : P.warnings(d.date, store);
  return `<article data-a="open" data-date="${d.date}" class="dc inx ph" style="--i:${i}"><div class="bgp"><img src="img/${g && !d.match ? gymPic(g.kind) : scene(d)}.webp" alt="" decoding="async"></div>
  <p class="d">${D[i]}, ${dm(d.date)}${d.date === today() ? ' · Heute' : ''}</p><h2 class="h t ${d.match ? 'o' : ''}" style="${fs(title)}">${title}</h2>${d.status || d.note ? `<p class="st1"><span class="slab">${d.status ? STAT[d.status][0] : 'Notiz'}</span></p>` : ''}
  <ul>${W1.map(x => `<li class="warn">${esc(x)}</li>`).join('')}${events(d).map(e => `<li><span class="h ${e.c === 'gym' ? 'o' : ''}">${e.t}</span><span>${esc(e.b)}${e.b === 'Schule aus' && e.s ? ', ' + esc(d.exam) : ''}</span></li>`).join('') || `<li>${d.pause ? 'Pause vom Training' : 'Erholen und gut schlafen'}</li>`}</ul>
  <div class="acts">${past ? '' : `<button class="slab sec2" data-a="edit" data-date="${d.date}">Ändern</button>`}<button class="slab ${done ? 'sec2' : ''}" data-a="open" data-date="${d.date}">${done ? 'Erledigt ' + ic('check') : 'Ansehen'}</button></div></article>`;
}
function chart(id, all) {
  const p = all.filter(l => best(id, l)).map(l => ({ d: l.date, v: best(id, l) })).slice(-12), u = EX[id].t === 'time' ? 'Sek.' : 'kg', w = Math.min(innerWidth, 480) - 40, h = 200;
  const mx = Math.max(...p.map(x => x.v)), mn = Math.min(...p.map(x => x.v)), sp = mx - mn || mx * .2 || 1, X = i => p.length === 1 ? w / 2 : 26 + i * (w - 62) / (p.length - 1), Y = v => 150 - (mx === mn ? .5 : (v - mn) / sp) * 100;
  const pts = p.map((x, i) => `${X(i)},${Y(x.v)}`).join(' '), e = p.length - 1;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${EX[id].n}: ${p.map(x => dm(x.d) + ' ' + num(x.v) + ' ' + u).join(', ')}"><path d="M0 170H${w}" stroke="#2b2621"/>${e ? `<polygon points="${X(0)},170 ${pts} ${X(e)},170" fill="#ff7a10" opacity=".13"/><polyline points="${pts}" fill="none" stroke="#ff7a10" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${p.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="${i === e ? 8 : 4.5}" fill="#ff7a10" stroke="#060504" stroke-width="2"/>${i === e || (i === 0 && e) ? `<text x="${X(i)}" y="${Y(x.v) - 18}" text-anchor="middle" fill="#f8f3ec" font-family="Halle" font-style="italic" font-weight="900" font-size="${i === e ? 34 : 24}">${num(x.v)} ${u}</text><text x="${X(i)}" y="192" text-anchor="middle" fill="#a59c92" font-size="15">${dm(x.d)}</text>` : ''}`).join('')}</svg>`;
}

/* ---------- Ansicht wechseln ---------- */
function countUp(root) { if (still) return; root.querySelectorAll('[data-n]').forEach(e => { const n = +e.dataset.n, t0 = performance.now(), T = 900, dec = n % 1 ? 1 : 0; if (!n) return; const f = t => { const p = Math.min(1, Math.max(0, (t - t0) / T)), v = n * (1 - (1 - p) ** 4); e.textContent = p === 1 ? num(n) : num(+v.toFixed(dec)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); }
const TABS = ['heute', 'woche', 'workout', 'schlaf', 'progress']; let lastTab = 0;
function go(t, enter = true) {
  tab = t; const v = $('#view'), y = v.scrollTop; if (t === 'woche' && (!wkMon || (enter && enter !== 'keep'))) wkMon = P.monday(today()) < P.START ? P.START : P.monday(today()) > P.monday(P.LAST) ? P.monday(P.LAST) : P.monday(today());
  const dx = !enter && $('#days') ? $('#days').scrollLeft : null;
  v.innerHTML = V[t](); v.classList.toggle('enter', !!enter); v.scrollTop = enter ? 0 : y;
  $('#nav').innerHTML = [['heute', 'Heute'], ['woche', 'Woche'], ['workout', 'Workout'], ['schlaf', 'Schlaf'], ['progress', 'Progress']].map(([k, n]) => `<button data-a="tab" data-t="${k}" class="${k === t ? 'on' : ''}" ${k === t ? 'aria-current="page"' : ''}>${ic(k)}${n}</button>`).join('');
  const ix = TABS.indexOf(t); if (enter && !still && ix !== lastTab) { v.style.setProperty('--dir', ix > lastTab ? 1 : -1); v.classList.remove('slide'); void v.offsetWidth; v.classList.add('slide'); } lastTab = ix;
  if (enter) countUp(v); if (dv) drawDay();
  if (t === 'woche') {
    const s = $('#days'), mark = () => { const c = [...s.children], m = s.scrollLeft + s.clientWidth / 2; let b = 0; c.forEach((e, i) => { if (Math.abs(e.offsetLeft + e.offsetWidth / 2 - m) < Math.abs(c[b].offsetLeft + c[b].offsetWidth / 2 - m)) b = i; }); document.querySelectorAll('.strip button').forEach((e, i) => e.classList.toggle('sel', i === b)); };
    let q; s.addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); }, { passive: true });
    s.style.scrollSnapType = 'none'; if (dx !== null) s.scrollLeft = dx; else toDay(P.monday(today()) === wkMon ? P.dow(today()) : 0, 'instant'); s.style.scrollSnapType = ''; mark();
  }
}
const toDay = (i, b = 'smooth') => { const s = $('#days'), c = s.children[i]; s.scrollTo({ left: c.offsetLeft - (s.clientWidth - c.offsetWidth) / 2, behavior: still ? 'instant' : b }); };
function refresh() { if (!W || $('#wo').hidden) go(tab, false); }
let tt; const toast = (m, u) => { const e = $('#toast'); e.textContent = m; e.classList.toggle('u', !!u); if (u) { const b = document.createElement('button'); b.dataset.a = 'undoS'; b.textContent = 'Rückgängig'; e.append(b); } e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), u ? 5000 : 2600); };
let opener, under = null; function sheet(html) { under = null; const s = $('#sheet'); if (!$('#app').classList.contains('open')) opener = document.activeElement; s.innerHTML = `<button class="sq x" data-a="close" aria-label="Schließen">${ic('x')}</button>${html}`; s.inert = false; s.scrollTop = 0; $('#app').classList.add('open'); figGo(); s.focus({ preventScroll: true }); }
function back() { // von der Übung zurück zur Liste darunter
  const u = under, s = $('#sheet'); if (!u) return false; under = null; figP = false; s.replaceChildren(...u.n); s.scrollTop = u.y; if (u.b.isConnected) u.b.focus({ preventScroll: true }); return true;
}
function close() { under = null; edS = null; figP = false; setTimeout(figGo, 0); $('#app').classList.remove('open'); $('#sheet').inert = true; if (opener && opener.isConnected) opener.focus({ preventScroll: true }); }
const opt = (a, t, s, at = '', c = '') => `<button class="opt ${c}" data-a="${a}" ${at}><b class="h">${t}</b><span>${s}</span></button>`;

/* ---------- Workout ---------- */
const cur = () => W && store.logs[W.id];
const SWAP = [['goblet', 'bulgarian', 'hipthrust', 'beinpresse', 'beinbeuger', 'kniebeuge', 'bruecke'], ['fliege', 'brustpresse', 'kurzhantel', 'schulter', 'seitheben', 'trizeps', 'liegestuetz'], ['rudern', 'latzug', 'butterfly', 'bizeps', 'hammer'], ['plank', 'seitstuetz', 'crunch'], ['box', 'waden', 'kniebeuge'], ['n9090', 'lungerock', 'siderock', 'beinheben', 'frosch', 'taube', 'uhr', 'huefte', 'rueckseite', 'katze', 'sprung', 'brust'], ['superman', 'handtuch', 'handtuch2', 'liegestuetz', 'pike', 'taps', 'kniebeuge', 'bruecke', 'seitstuetz', 'plank']];
const nowT = () => hm();
const runLog = () => { const t = today(), g = t >= P.START && P.day(t, store).gym; return logs().filter(l => l.date === t && !l.end && !(g && l.kind === g.kind)).pop(); };
// Wann ist dieses Training als Nächstes geplant?
function nextOf(kind) { const t = today(); for (let i = 1; i < 8; i++) { const x = P.day(P.add(t, i), store); if (x.date >= P.START && x.gym && x.gym.kind === kind && !dayDone(x)) return x; } return null; }
// Ein Weg für alles: egal wo du startest, der Plan passt sich an
// Trägt alles von selbst ein: leere Versuche verschwinden, liegen gebliebene Trainings werden abgeschlossen
const lastAt = l => Math.max(0, ...Object.values(l.ex || {}).flat().filter(Boolean).map(x => x.at || 0));
// Spontanes Training merkt sich, was vorher im Plan stand. Ohne fertigen Satz kommt der alte Plan zurück
const G2 = ['gym', 'act'];
function spontDiff(a, b, id) { const d = {}; for (const [k, v] of Object.entries(b.day || {})) { const o = (a.day || {})[k] || {}; if (G2.some(x => JSON.stringify(o[x]) !== JSON.stringify((v || {})[x]))) d[k] = Object.fromEntries(G2.filter(x => x in o).map(x => [x, o[x]])); } return { ...b, spont: { id, d } }; }
function spontBack(s, skip) { const r = s.spont; if (!r) return s; const day = { ...s.day }; for (const [k, o] of Object.entries(r.d)) if (k !== skip) { const x = { ...day[k] }; for (const n of G2) if (n in o) x[n] = o[n]; else delete x[n]; day[k] = x; } return { ...s, day, spont: null }; }
const dropLog = id => { save(id, { del: true }); const s = store.settings; if (s.spont && s.spont.id === id) save('settings', spontBack(s)); };
function rmGym() { // geplantes Training heute mit einem Tipp entfernen
  const t = today(), g = P.day(t, store).gym, run = runLog(), l = g && store.logs[logId(t, g.kind)]; if (l && !l.end) return logSheet(logId(t, g.kind)); if (run) return logSheet(run.id); if (!g) return;
  wipe(() => { let s = store.settings; if (s.spont && s.spont.id === logId(t, g.kind)) s = spontBack(s, t); save('settings', P.patchDay(s, t, { gym: null })); }, G[g.kind].t + ' entfernt.');
}
function tidy() {
  let ch = false; const now = Date.now();
  for (const { id, ...l } of logs()) {
    if (l.end || (W && W.id === id && !$('#wo').hidden)) continue; const mine = W && W.id === id, at = lastAt(l), some = Object.values(l.ex || {}).some(x => x.some(Boolean)), old = l.date < today() || now - Math.max(at, l.touch || 0, l.start || 0) > 72e5;
    if (mine && !old) continue;
    if (!some) dropLog(id); else if (old) save(id, { ...l, end: at || (l.start || now) + 6e5 }); else continue;
    if (mine) { W = null; keep(); } ch = true;
  }
  return ch;
}
// Ankreuzliste: jede Übung bestätigen, die du gemacht hast
const anySet = l => l.items.some(x => doneSets(l, x.id).length);
const tickList = l => `<div class="tl2">${l.items.map((x, k) => { const s = doneSets(l, x.id), ok = s.length >= x.sets; return `<div class="row"><button class="tn" data-a="jump" data-i="${k + 1}"><b>${EX[x.id].n}</b><span class="mut sm">${s.length ? `${s.length} ${s.length === 1 ? 'Satz' : 'Sätze'}, ${setTxt(x.id, s[s.length - 1])}` : `${srg(x)} Sätze`}</span></button><button class="box ${ok ? 'on' : s.length ? 'part' : ''}" data-a="xdone" data-ex="${x.id}" role="checkbox" aria-checked="${ok ? 'true' : s.length ? 'mixed' : 'false'}" aria-label="${EX[x.id].n} gemacht">${ic('check')}</button></div>`; }).join('')}<button class="mini addb" data-a="addo">Andere Übung dazu</button></div>`;
function xdone(id) {
  const l = { ...cur() }, it = l.items.find(x => x.id === id), s = doneSets(l, id), v = val(id, l), arr = s.length >= it.sets ? [] : [...s, ...Array.from({ length: it.sets - s.length }, () => ({ kg: v.kg, r: v.r, at: Date.now() }))];
  l.ex = { ...l.ex, [id]: arr }; save(W.id, l); buzz(20); panel(l.items.findIndex(x => x.id === id) + 1); panel(l.items.length + 1); bars(); if ($('#app').classList.contains('open')) keepScroll(leaveSheet);
}
let addL = false; // kam das Dazutippen aus der Liste beim Verlassen?
function addSheet() {
  const l = cur(), I = [...new Set((G[l.kind].soft ? SWAP.slice(5) : SWAP.slice(0, 5)).flat())].filter(x => EX[x] && !l.items.some(y => y.id === x)); addL = $('#app').classList.contains('open');
  sheet(`<h2 class="h">Was noch?</h2><p>Tipp auf die Übung, die du gemacht hast.</p><div class="kinds">${I.map(x => `<button data-a="addx" data-id="${x}">${EX[x].n}</button>`).join('')}</div>`);
}
function addx(id) {
  const l = cur(), n = l.items.length, t = EX[id].t === 'time' ? 30 : 10; save(W.id, { ...l, items: [...l.items, { id, sets: 2, max: 3, lo: t, hi: t }] });
  if (W.idx === n + 1) W.idx++; close(); openWo(); xdone(id); if (addL) leaveSheet(); toast(EX[id].n + ' ist dabei.');
}
function leaveSheet() {
  const l = cur(); if (!l || l.end) return leaveWo(); const n = anySet(l);
  sheet(`<h2 class="h">Was hast du gemacht?</h2><p>Kreuz jede Übung an, die du geschafft hast.</p>${tickList(l)}<div style="height:18px"></div>${B('lvfin', 'Fertig, speichern', n ? '' : 'disabled', 'check', 'slim')}<div style="height:12px"></div>${B('lvgo', n ? 'Später weitermachen' : 'Nichts gemacht', '', '', 'sec slim')}`);
}
function leaveWo() { // Verlassen speichert immer, ohne Nachfrage
  const l = cur(), id = W && W.id; $('#wo').hidden = true; $('#wo').innerHTML = ''; W = null; keep(); if (!l) return go(tab);
  const n = stats(l).sets, all = l.items.every(x => doneSets(l, x.id).length >= x.sets); let m = 'Nichts gespeichert, es war noch kein Satz fertig.';
  if (l.end) m = 'Gespeichert.'; else if (all) { save(id, { ...l, end: Date.now() }); m = G[l.kind].t + ' ist eingetragen.'; } else if (n) { save(id, { ...l, touch: Date.now() }); m = `${G[l.kind].t} eingetragen: ${n} ${n === 1 ? 'Satz' : 'Sätze'}. Du kannst später weitermachen.`; } else dropLog(id);
  go(tab); toast(m);
}
function askStart(kind) {
  const t = today(), l = store.logs[logId(t, kind)], pre = t < P.START, d = pre ? {} : P.day(t, store), g = d.gym, open = g && !dayDone(d);
  if (l || (g && g.kind === kind) || G[kind].soft) return l && l.end ? act.showFin({ dataset: { id: logId(t, kind) } }) : start(kind, t);
  const n = nextOf(kind), T = open && !G[g.kind].soft && P.targets(t, store, t).find(x => x.best), D1 = (o, a, b, c) => opt('spgo', a, b, `data-how="${o}" data-kind="${kind}"`, c);
  if (!n && !open) return spontGo('plan', kind);
  sheet(`<h2 class="h">${G[kind].t} jetzt</h2><p>Was soll mit deinem Plan passieren?</p>${n ? open ? D1('move', 'Tauschen', `${kindName(g.kind)} machst du dafür ${dayName(n.date)}`, 'best') : D1('move', 'Vorziehen', `Dafür fällt es ${dayName(n.date)} weg`, 'best') : ''}${open && T ? opt('spgo', `${kindName(g.kind)} verschieben`, `Auf ${dayName(T.date)}, ${T.time} Uhr`, `data-how="push" data-to="${T.date}" data-kind="${kind}"`, n ? '' : 'best') : ''}${open ? D1('plan', `Statt ${kindName(g.kind)}`, `${kindName(g.kind)} lässt du heute aus`) : ''}${D1('extra', 'Zusätzlich', 'Der Plan bleibt, wie er ist')}`);
}
function spontGo(how, kind, to) {
  const t = today(), pre = t < P.START; let s = store.settings; const n = nextOf(kind), done = !pre && dayDone(P.day(t, store)), g = !pre && P.day(t, store).gym, put = x => P.patchDay(x, t, { gym: { kind, time: nowT() }, act: null });
  if (how === 'move' && n) s = pre || done || !g ? P.patchDay(s, n.date, { gym: null }) : P.move(store, n.date, t);
  if (how === 'push' && to) s = P.move(store, t, to);
  if (!pre && !done && how !== 'extra') s = put(s);
  close(); if (s !== store.settings) { undoL = null; undoS = JSON.stringify(docs.settings || {}); save('settings', spontDiff(store.settings, s, logId(t, kind))); } start(kind, t);
}
function spontSheet() {
  const t = today(), g = t >= P.START && P.day(t, store).gym, K = ['A', 'B', 'C', 'M', 'H'], F = g && !K.includes(g.kind) ? [g.kind, ...K] : K;
  sheet(`<h2 class="h">Was trainierst du?</h2><p>Such dir was aus. Dein Plan passt sich an.</p>${F.map(k => { const n = nextOf(k), l = store.logs[logId(t, k)]; return opt('start', G[k].t, [l ? l.end ? 'Heute erledigt' : 'Weiter trainieren' : g && g.kind === k ? 'Heute geplant' : n ? 'Geplant: ' + dayName(n.date) : '', G[k].min + ' Min.'].filter(Boolean).join(' · '), `data-kind="${k}"`, g && g.kind === k && !(l && l.end) ? 'best' : ''); }).join('')}`);
}
// Mitten im Training anpassen
function adjSheet() {
  const l = cur(), i = W.idx - 1, it = l.items[i]; if (!it) return; const n = doneSets(l, it.id).length, rest = l.items.reduce((a, x) => a + Math.max(0, x.sets - doneSets(l, x.id).length), 0), alt = [...new Set(SWAP.filter(a => a.includes(it.id)).flat())].filter(x => EX[x] && !l.items.some(y => y.id === x));
  sheet(`<h2 class="h">Anpassen</h2><p>${EX[it.id].n}, ${n} von ${srg(it)} Sätzen fertig</p><div class="two"><button class="mini" data-a="setn" data-s="-1" ${top(it) <= Math.max(1, n) ? 'disabled' : ''}>Ein Satz weniger</button><button class="mini" data-a="setn" data-s="1" ${it.sets > 5 ? 'disabled' : ''}>Ein Satz mehr</button></div>${alt.length && n < it.sets ? `<h3 class="h wkh">Gerät besetzt? Tauschen gegen</h3><div class="kinds">${alt.map(x => `<button data-a="swapx" data-id="${x}">${EX[x].n}</button>`).join('')}</div>` : ''}${opt('skipx', 'Übung auslassen', 'Weiter mit der nächsten')}${rest > 3 ? opt('hurry', 'Wenig Zeit', 'Überall nur noch 1 Satz') : ''}${opt('pain', 'Schmerz', 'Stoppen oder Übung auslassen')}`);
}
function reItems(items, msg) { save(W.id, { ...cur(), items }); close(); openWo(); toast(msg); }
function start(kind, date, short) {
  const id = logId(date, kind);
  if (!store.logs[id]) {
    const d = date < P.START ? {} : P.day(date, store), g = d.gym && d.gym.kind === kind ? d.gym : { noBox: P.week(P.monday(date), store).matches.length > 0, tired: (store.settings.tired || {})[date] === 'light', short: (store.settings.tired || {})[date] === 'short' }, it = P.items(kind, date, short ? { ...g, short: 1 } : g);
    save(id, { date, kind, start: Date.now(), light: !!g.light, items: it, ex: {} });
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
  $('#wo').innerHTML = `<div class="wt"><div class="bars">${l.items.map(() => '<i></i>').join('')}</div><div class="r"><button class="sq" data-a="leave" aria-label="Workout verlassen">${ic('x')}</button>${musBtn()}<button class="pain" data-a="pain">Schmerz?</button></div></div><div class="snap" id="track">${Array.from({ length: n }, () => '<section class="px"></section>').join('')}</div>`;
  closeDay(true); $('#wo').hidden = false; figGo(); for (let i = 0; i < n; i++) panel(i);
  const tr = $('#track'); tr.scrollLeft = W.idx * tr.clientWidth; let q;
  tr.addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; if (!W) return; const i = Math.round(tr.scrollLeft / tr.clientWidth); if (i !== W.idx) { W.idx = i; keep(); bars(); } }); }, { passive: true });
  bars(); if (W.rest) restTick();
}
const slide = i => { const t = $('#track'); t.scrollTo({ left: i * t.clientWidth, behavior: still ? 'instant' : 'smooth' }); };
function bars() { const l = cur(); [...document.querySelectorAll('.bars i')].forEach((e, i) => { e.style.setProperty('--p', Math.min(1, doneSets(l, l.items[i].id).length / l.items[i].sets)); e.classList.toggle('cur', W.idx === i + 1); }); document.querySelectorAll('.px').forEach((p, i) => p.inert = i !== W.idx); }
function panel(i, fresh = -1) {
  const l = cur(), el = $('#track').children[i], g = G[l.kind];
  if (i === 0) { el.innerHTML = `<div class="pic"><img src="img/${GYMPIC[g.look]}.webp" alt=""></div><div class="bd"><h2 class="h">Aufwärmen</h2><ul class="tick" style="margin-bottom:18px">${g.warm.map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul><div class="go">${B('nextp', 'Bin warm')}</div><button class="mini finc" data-a="jump" data-i="${l.items.length + 1}">Schon gemacht? Nur ankreuzen</button></div>`; return; }
  if (i > l.items.length) { const open = l.items.reduce((a, x) => a + Math.max(0, x.sets - doneSets(l, x.id).length), 0); el.innerHTML = `<div class="sum"><h2 class="h">${open ? 'Fast fertig' : 'Alles drin'}</h2>${G[l.kind].soft || counts(l) ? '' : `<p class="wy">${COUNT}</p>`}<p class="mut" style="margin-bottom:6px">Kreuz an, was du gemacht hast.</p>${tickList(l)}</div><div class="bd" style="margin:0"><div class="go">${B('finish', 'Training abgeschlossen', Object.values(l.ex).some(a => a.some(Boolean)) ? '' : 'disabled', 'check', open ? '' : 'grn')}</div></div>`; return; }
  const it = l.items[i - 1], e = EX[it.id], sets = (l.ex[it.id] || []), n = Math.max(top(it), sets.length), c = Array.from({ length: n }, (_, k) => k).find(k => !sets[k]), v = val(it.id, l), old = lastSets(it.id, W.id), time = e.t === 'time';
  const stp = (k, val, lab, st) => `<div class="stp"><div class="v"><input id="${it.id}-${k}" data-k="${k}" data-ex="${it.id}" inputmode="decimal" autocomplete="off" value="${String(val).replace('.', ',')}" aria-label="${lab}"><small>${lab}</small></div><button data-a="step" data-ex="${it.id}" data-k="${k}" data-s="${-st}" aria-label="${lab} weniger">${ic('minus')}</button><button data-a="step" data-ex="${it.id}" data-k="${k}" data-s="${st}" aria-label="${lab} mehr">${ic('plus')}</button></div>`;
  el.innerHTML = `<div class="pic">${pic(it.id)}</div><div class="bd"><h2 class="h">${e.n}</h2><div class="inf"><span class="slab chip">${srg(it)} × ${rng(it)}${time ? ' Sek.' : ''}</span><span class="sm">${e.s || e.m}</span><button class="tq" data-a="tech" data-ex="${it.id}">Technik</button><button class="tq" data-a="adj">Anpassen</button></div>
  ${old && !time && e.t !== 'body' && c === 0 && !l.light && v.kg && v.kg === Math.max(...old.map(x => x.kg || 0)) && old.length >= it.sets && old.every(x => x.r >= it.hi) ? `<button class="kgup" data-a="kgup" data-ex="${it.id}" data-v="${v.kg + (e.step || 1)}">Letztes Mal alles geschafft. <b>Heute ${num(v.kg + (e.step || 1))} kg?</b></button>` : ''}<div class="last"><span>Letztes Mal</span><b>${old ? setTxt(it.id, old.reduce((a, b) => (time ? b.r > a.r : (b.kg || 0) > (a.kg || 0)) ? b : a)) : e.bg ? 'heute zum ersten Mal' : 'noch nichts, starte leicht'}</b></div>
  <div class="pips">${Array.from({ length: n }, (_, k) => `<button class="pip ${sets[k] ? 'ok' : k === c ? 'cur' : ''} ${k === fresh ? 'new' : ''} ${k >= it.sets && !sets[k] ? 'may' : ''}" data-a="undo" data-ex="${it.id}" data-i="${k}" ${sets[k] ? `aria-label="Satz ${k + 1} zurücknehmen"` : 'disabled'}>${sets[k] ? ic('check') + (n > 3 ? '' : time ? sets[k].r + ' s' : sets[k].kg ? num(sets[k].kg) + '×' + sets[k].r : sets[k].r + '×') : 'Satz ' + (k + 1)}</button>`).join('')}</div>
  <div class="st ${e.t === 'body' || e.nr ? 'one' : ''}">${e.t === 'body' || e.nr ? '' : stp('kg', v.kg, time ? 'kg extra' : it.id === 'kurzhantel' ? 'kg pro Hantel' : 'kg', e.step)}${stp('r', v.r, time ? 'Sekunden' : 'Wdh.' + (it.id === 'bulgarian' ? ' pro Seite' : ''), time ? 5 : 1)}</div>
  ${c >= it.sets ? `<p class="pick">Noch einen Satz oder weiter? Du entscheidest.</p>` : ''}<div class="go ${c >= it.sets ? 'two2' : ''}">${c >= it.sets ? B('nextp', i === l.items.length ? 'Fertig' : 'Weiter', '', '', 'sec') : ''}${c === undefined ? B('nextp', i === l.items.length ? 'Zum Abschluss' : 'Nächste Übung') : (time ? B('hold', '', `data-ex="${it.id}" aria-label="Zeit stoppen"`, 'play', 'sec') : '') + B('check', c >= it.sets ? `Satz ${c + 1}` : `Satz ${c + 1} fertig`, `data-ex="${it.id}"`, 'check')}</div></div>`;
}
function check(id, r) {
  const l = { ...cur() }, i = l.items.findIndex(x => x.id === id), it = l.items[i], v = val(id, l), arr = [...(l.ex[id] || [])]; let k = 0; while (arr[k]) k++;
  arr[k] = { kg: v.kg, r: r ?? v.r, at: Date.now() }; for (let j = 0; j < arr.length; j++) arr[j] = arr[j] || null; l.ex = { ...l.ex, [id]: arr }; save(W.id, l);
  buzz(20); panel(i + 1, k); panel(l.items.length + 1); bars();
  const dn = arr.filter(Boolean).length, may = dn >= it.sets && dn < top(it), more = dn < it.sets || may, all = l.items.every(x => doneSets(l, x.id).length >= x.sets), nx = more ? it : l.items.slice(i + 1).find(x => doneSets(l, x.id).length < x.sets) || l.items.find(x => doneSets(l, x.id).length < x.sets);
  if (all && !may) return setTimeout(() => W && slide(l.items.length + 1), 700);
  const T = EX[id].rest; W.rest = { end: Date.now() + T * 1e3 + 450, total: T, to: more ? null : l.items.indexOf(nx) + 1, a: EX[nx.id].n, b: may ? `Satz ${dn + 1} oder weiter` : more ? `Satz ${dn + 1} von ${srg(it)}` : 'Nächste Übung' }; keep();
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
/* ---------- Klick-Sound und Haptik ---------- */
let opts = { snd: true, hap: true, mus: false }; try { opts = { ...opts, ...JSON.parse(localStorage.getItem('flutlicht_opts') || '{}') }; } catch (e) {}
const keepOpts = () => { try { localStorage.setItem('flutlicht_opts', JSON.stringify(opts)); } catch (e) {} };
try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {} // Musik läuft weiter
function tone(f0, f1, len, vol, at = 0, type = 'sine') { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
function tick(kind) {
  if (!opts.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
    if (kind === 'ok') { tone(420, 520, .07, .07); tone(780, 840, .13, .06, .06); } else if (kind === 'soft') tone(260, 150, .045, .045); else { tone(340, 130, .05, .075); tone(2100, 1300, .012, .018); } } catch (e) {}
}
const swoosh = (vol, f0, f1, len) => { const b = ac.createBuffer(1, ac.sampleRate * len | 0, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * .2); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(ac.destination); s.start(t); };
/* ---------- Korbjagd: Wurfspiel ---------- */
let gm = null;
const trained = () => logs().filter(l => l.end && (G[l.kind].soft || counts(l))).length, gameS = () => (docs.settings || {}).game || {};
function gsound(k, n = 1) {
  if (k === 'hit' || k === 'swish') { haptic(); buzz(20); } else if (k === 'throw' || k === 'rim') haptic(); if (!opts.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
    if (k === 'throw') swoosh(.05, 500, 1400, .2); else if (k === 'rim') { tone(620, 590, .22, .05, 0, 'triangle'); tone(1480, 1440, .12, .02); } else if (k === 'board') { tone(170, 90, .12, .14); tone(420, 300, .05, .04); } else if (k === 'floor') tone(110, 52, .13, .16 / n);
    else if (k === 'hit' || k === 'swish') { swoosh(k === 'swish' ? .16 : .08, 4200, 1500, .28); const m = 64 + [0, 3, 5, 7, 10, 12, 15, 17][Math.min(7, n - 1)]; tone(hz(m), hz(m), .3, .05, .05, 'triangle'); tone(hz(m + 7), hz(m + 7), .4, .035, .13, 'triangle'); }
    else if (k === 'day' || k === 'rec') winSound(false); else if (k === 'end') { tone(196, 185, .35, .05, 0, 'triangle'); tone(147, 139, .5, .05, .2, 'triangle'); } else tick('soft'); } catch (e) {}
}
function openGame() {
  if (gm) return; const s = gameS(), d = today(), e = document.createElement('div'), n = trained(); e.id = 'game'; e.className = 'full'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Korbjagd'); audio();
  e.innerHTML = `<img class="kj-bg" src="img/k-halle.webp" alt=""><canvas class="kj-cv" aria-label="Spielfeld: nach oben wischen, um zu werfen"></canvas><div class="kj-t"><button class="sq" data-g="x" aria-label="Spiel schließen">${ic('x')}</button><b class="h kj-p">0</b><div class="kj-l" aria-hidden="true"><i></i><i></i><i></i></div></div><p class="kj-d">${ic('check')}<span>${Game.task(d).t}</span></p><div class="kj-pop" role="status"></div><p class="kj-h">Wisch vom Ball Richtung Korb</p>
  <div class="kj-e"><div class="kj-in"><h2 class="h kj-s">0</h2><p class="kj-r"></p><p class="kj-c1"></p><button class="slab btn" data-g="again">${ic('ball')}Nochmal</button><div class="kj-b"></div><p class="kj-n mut sm"></p></div></div>`;
  $('#app').append(e); if (n !== s.seen) setS('game', 'seen', n);
  gm = Game.open({ el: e, best: s.best || 0, date: d, done: !!(s.days || {})[d], trained: n, ball: s.ball, sound: gsound, on: (k, v) => { if (k === 'day') setS('game', 'days', { ...gameS().days, [d]: 1 }); else setS('game', k, v); }, close: closeGame });
  e.querySelector('[data-g=x]').focus({ preventScroll: true });
}
function closeGame() { if (!gm) return; gm.close(); gm = null; const e = $('#game'); e.classList.add('out'); setTimeout(() => e.remove(), 260); refresh(); }
const gameCard = () => { const s = gameS(), n = trained(), nw = Game.BALLS.filter(b => b.need > (s.seen || 0) && b.need <= n).pop(), dn = (s.days || {})[today()]; return cardBtn('game', '', 'ball', 'Korbjagd', nw ? `Neuer Ball „${nw.n}“ freigeschaltet` : dn ? `Rekord ${s.best || 0}. Schaffst du mehr?` : 'Heute: ' + Game.task(today()).t, nw ? 'hot' : ''); };
let hl; function haptic() { // iPhone: Schalter-Trick, Android: vibrate
  if (!opts.hap) return; try { if (navigator.vibrate) return void navigator.vibrate(8); if (!hl) { hl = document.createElement('label'); hl.setAttribute('aria-hidden', 'true'); hl.style.cssText = 'position:fixed;left:-99px;opacity:0;pointer-events:none'; hl.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(hl); } hl.click(); } catch (e) {}
}
/* ---------- Jazz: wird live auf dem Handy gespielt, ohne Dateien und ohne Internet ---------- */
const hz = m => 440 * 2 ** ((m - 69) / 12), BEAT = 60 / 74, SW = .66;
const JAZZ = [[43, [58, 62, 65, 69]], [36, [58, 62, 64, 69]], [41, [57, 60, 64, 67]], [38, [53, 57, 60, 64]], [43, [58, 62, 65, 70]], [36, [57, 62, 64, 70]], [45, [55, 60, 64, 67]], [38, [54, 60, 64, 69]]];
function band(c, out) {
  const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  let mel = 3; const SC = [69, 72, 74, 76, 77, 79, 81, 84];
  const osc = (f, t, len, vol, type, att = .008) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); };
  const keys = (m, t, len, v) => { osc(hz(m), t, len, v, 'sine'); osc(hz(m) * 2, t, len * .5, v * .22, 'sine'); osc(hz(m) * 1.003, t, len, v * .35, 'triangle'); };
  const bass = (m, t, len, v) => { osc(hz(m), t, len, v, 'triangle', .015); osc(hz(m) * 2, t, len * .6, v * .3, 'sine', .01); };
  const brush = (t, v, len) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = .6; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .4); s.stop(t + len + .05); };
  return (n, t0) => { // ein Takt
    const [b, ch] = JAZZ[n % 8], nx = JAZZ[(n + 1) % 8][0], at = x => t0 + x * BEAT, R = Math.random, up = b < 40 ? 12 : 0;
    ch.forEach((m, i) => keys(m, at(0) + i * .014, 2.9, .05)); if (R() < .7) ch.forEach((m, i) => keys(m, at(R() < .5 ? 1 + SW : 2 + SW) + i * .01, 1.1, .028));
    bass(b + up, at(0), 1.3, .17); bass(b + up + 7 - (b + up > 44 ? 12 : 0), at(2), 1.1, .12); if (R() < .6) bass(nx + (nx < 40 ? 12 : 0) + 1, at(3 + SW), .3, .08);
    [[0, .012], [1, .03], [1 + SW, .012], [2, .012], [3, .03], [3 + SW, .014]].forEach(([x, v]) => brush(at(x), v, x % 2 === 1 ? .32 : .16));
    if (n % 4 < 3) for (const x of [SW, 1, 1 + SW, 2 + SW, 3]) if (R() < .33) { mel = Math.max(0, Math.min(SC.length - 1, mel + (R() * 5 | 0) - 2)); keys(SC[mel], at(x), 1.5, .04 + R() * .02); }
  };
}
let mus = null;
function musicOut(c, vol) { const g = c.createGain(), f = c.createBiquadFilter(), d = c.createDelay(1), fb = c.createGain(); f.type = 'lowpass'; f.frequency.value = 2600; d.delayTime.value = .27; fb.gain.value = .22; g.gain.value = vol; f.connect(g); f.connect(d); d.connect(fb).connect(d); d.connect(g); return { inp: f, g }; }
function music(on) {
  if (on && !mus) try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
    const o = musicOut(ac, .0001), play = band(ac, o.inp); o.g.connect(ac.destination); o.g.gain.exponentialRampToValueAtTime(.9, ac.currentTime + 2.5);
    let n = 0, t = ac.currentTime + .15; const f = () => { if (t < ac.currentTime) t = ac.currentTime + .1; while (t < ac.currentTime + 1.6) { play(n++, t); t += BEAT * 4; } }; f(); mus = { g: o.g, i: setInterval(f, 400) };
  } catch (e) { mus = null; }
  if (!on && mus) { const m = mus; mus = null; clearInterval(m.i); try { const t = ac.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => m.g.disconnect(), 700); } catch (e) {} }
  document.querySelectorAll('.musb').forEach(b => { b.classList.toggle('on', opts.mus); b.setAttribute('aria-pressed', opts.mus); });
}
const duck = s => { if (mus) try { const t = ac.currentTime, g = mus.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.2, t + .15); g.linearRampToValueAtTime(.9, t + s); } catch (e) {} };
const musBtn = () => `<button class="musb ${opts.mus ? 'on' : ''}" data-a="mus" aria-label="Musik" aria-pressed="${opts.mus}">${ic('note')}</button>`;
/* ---------- Großer Moment: grüner Haken in Zeitlupe ---------- */
function winSound(big) {
  if (!opts.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
    if (!big) { duck(2); tone(70, 48, .6, .13, .3); [[67, .15], [72, .32], [76, .5], [79, .7]].forEach(([m, t]) => { tone(hz(m), hz(m), 1, .055, t, 'triangle'); tone(hz(m + 12), hz(m + 12), .6, .02, t); }); return; }
    duck(4); tone(55, 42, 1.1, .2, .5); tone(110, 220, .55, .03, 0, 'triangle');
    [[60, .55], [64, .7], [67, .85], [72, 1], [76, 1.25], [79, 1.5], [84, 1.8]].forEach(([m, t], i) => { tone(hz(m), hz(m), 1.9 - i * .08, .055, t, 'triangle'); tone(hz(m + 12), hz(m + 12), 1.1, .022, t + .01); }); } catch (e) {}
}
let winT;
function win(txt, big, then) {
  const o = $('#win'); if (o) o.remove(); clearTimeout(winT); const e = document.createElement('div'); e.id = 'win'; e.className = big ? 'big' : ''; e.setAttribute('role', 'status');
  e.innerHTML = `<div class="wv"></div><div class="wv w2"></div>${big ? Array.from({ length: 22 }, (_, i) => `<i style="--x:${Math.cos(i * 2.4) * (120 + i * 17 % 130) | 0}px;--y:${Math.sin(i * 2.4) * (130 + i * 23 % 170) | 0}px;--d:${(i % 5) * 40}ms"></i>`).join('') : ''}<svg viewBox="0 0 120 120"><circle class="gd" cx="60" cy="60" r="50"/><circle class="gr" cx="60" cy="60" r="50" pathLength="1"/><path class="gc1" d="M36 62 53 79 86 43" pathLength="1"/></svg><b class="h">${txt}</b>`;
  $('#app').append(e); winSound(big); if (big) buzz([40, 380, 90, 60, 200]); else buzz(25);
  let dn = false; const end = () => { if (dn) return; dn = true; clearTimeout(winT); if (then) then(); e.classList.add('out'); setTimeout(() => e.remove(), 320); };
  if (big) e.addEventListener('click', end); winT = setTimeout(end, big ? 3000 : 1650);
}
const buzz = p => { if (!opts.hap) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function signal() { buzz([200, 90, 200]); if (!ac || !opts.snd) return; try { [0, .22, .44].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.type = 'square'; o.frequency.value = i === 2 ? 990 : 660; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .2); }); } catch (e) {} }

/* ---------- Abschluss ---------- */
function finish() { if (!W || !cur()) return; clearInterval(rt); const id = W.id, soft = G[cur().kind].soft; save(id, { ...cur(), end: Date.now() }); W = null; keep(); $('#rest').hidden = true; try { wake && wake.release(); } catch (e) {} win(soft ? 'Geschafft' : 'Training<br>abgeschlossen', true, () => { showFin(id, true); $('#wo').hidden = true; $('#wo').innerHTML = ''; go('heute', false); }); }
function showFin(id, fresh) {
  const l = store.logs[id], s = stats(l); s.first.sort((a, b) => b[1] - a[1]);
  const R = (x, t) => `<div class="rec in" style="--i:${6 + t}"><span>${EX[x[0]].n}</span><span class="h">${num(x[1])} ${EX[x[0]].t === 'time' ? 'Sek.' : 'kg'}</span></div>`;
  $('#fin').innerHTML = `<div class="fb"></div>${fresh ? Array.from({ length: 26 }, (_, i) => `<i class="sp" style="--x:${Math.cos(i * 2.4) * (90 + i * 9 % 170) | 0}px;--y:${Math.sin(i * 2.4) * (90 + i * 13 % 190) | 0}px"></i>`).join('') : ''}<div class="fin enter"><div class="fath"><img src="img/hero.webp" alt=""></div><h2 class="h in">${s.rec.length ? 'Neuer<br>Rekord' : 'Stark<br>gemacht'}</h2><p class="in" style="--i:1">${longName(l.kind)}, ${D[P.dow(l.date)]} ${dm(l.date)}${G[l.kind].soft || counts(l) ? '' : `<br><b>${COUNT}</b>`}</p>
  ${s.vol ? `<div class="h vol in" style="--i:2"><span data-n="${Math.round(s.vol)}">${num(Math.round(s.vol))}</span> <small>kg bewegt</small></div>` : ''}${s.rec.length ? `<h3 class="h" style="font-size:30px;margin-bottom:12px">Rekorde</h3>${s.rec.map(R).join('')}` : s.first.length ? `<h3 class="h" style="font-size:30px;margin-bottom:12px">Erste Bestwerte</h3>${s.first.slice(0, 3).map(R).join('')}` : ''}<div class="g3">${[[s.sets, 'Sätze'], [s.reps, 'Wdh.'], [s.min, 'Min.']].map(([n, t], i) => `<div class="in" style="--i:${3 + i}"><b class="h" data-n="${n}">${n}</b><span class="mut">${t}</span></div>`).join('')}</div>
  <div class="stick">${B('finx', 'Fertig')}<button class="mini finc" data-a="logx" data-id="${id}">Ändern oder löschen</button></div></div>`;
  $('#fin').hidden = false; $('#fin').scrollTop = 0; countUp($('#fin'));
}

/* ---------- Dialoge ---------- */
let mf = null;
function matchSheet() {
  const L = P.matches(store).filter(m => m.date >= today()), f = mf || { loc: 'heim', date: '', time: '', opp: '' };
  sheet(`<h2 class="h">${mf && mf.id ? 'Match ändern' : 'Match'}</h2><label class="f">Gegner<input id="m-opp" value="${esc(f.opp)}" autocomplete="off" maxlength="40"></label><div class="two"><label class="f">Datum<input id="m-date" type="date" value="${esc(f.date)}"></label><label class="f">Uhrzeit<input id="m-time" type="time" value="${esc(f.time)}"></label></div><div class="kinds" style="margin-bottom:10px">${[['heim', 'Heimspiel'], ['auswärts in Wien', 'Auswärts in Wien'], ['auswärts', 'Außerhalb von Wien']].map(([v, n]) => `<button data-a="mloc" data-v="${v}" class="${locOf(f.loc) === v ? 'on' : ''}">${n}</button>`).join('')}</div><label class="f">Ort<input id="m-loc" value="${esc(f.loc)}" autocomplete="off" maxlength="40"></label>${B('msave', 'Speichern', '', '', 'slim')}${mf && mf.id ? `<div style="height:12px"></div>${B('mdel', 'Match löschen', '', '', 'sec slim')}` : ''}
  <h3 class="h" style="font-size:30px;margin:28px 0 8px">Kommende Matches</h3>${L.map(m => `<button class="row" data-a="medit" data-id="${esc(m.id)}"><span class="h o" style="font-size:28px;width:66px">${dm(m.date)}</span><span><b>${esc(m.opp)}</b><span class="mut sm">${DS[P.dow(m.date)]} ${esc(m.time)}, ${esc(m.loc)}</span></span>${ic('pencil')}</button>`).join('') || '<p class="mut">Keine Matches eingetragen.</p>'}`);
}

/* ---------- Tag ändern, Status, Vorschläge ---------- */
const longName = k => G[k].soft ? G[k].t : G[k].n + ': ' + G[k].t;
const kindName = k => G[k].soft ? G[k].t : G[k].n + ' ' + G[k].t;
const dayName = d => (d === today() ? 'Heute' : d === P.add(today(), 1) ? 'Morgen' : D[P.dow(d)]) + ', ' + dm(d);
let undoS = null, undoL = null; // undoL: gelöschtes oder geändertes Training
// Löschen und Korrigieren: immer rückgängig zu machen, falsch verdiente Awards gehen wieder weg
function wipe(change, msg, id) {
  const a = awVals(); undoS = JSON.stringify(docs.settings || {}); undoL = id ? [id, docs[id]] : null; change(); const b = awVals(), g = { ...awGot() }; let x = 0;
  for (const w of AW) if (g[w.id] && a[w.id] >= w.max && b[w.id] < w.max) { g[w.id] = null; x = 1; } if (x) setS('awards', null, g); refresh(); toast(msg, true);
}
const logDel = id => { const w = W && W.id === id; if (w) { $('#wo').hidden = true; $('#wo').innerHTML = ''; W = null; keep(); } $('#fin').hidden = true; $('#fin').innerHTML = ''; close(); wipe(() => dropLog(id), 'Training gelöscht.', id); };
function logSheet(id) {
  const l = store.logs[id]; if (!l) return; const s = stats(l), td = l.date === today();
  sheet(`<h2 class="h">${G[l.kind].t}</h2><p>${dayName(l.date)} ${s.sets} ${s.sets === 1 ? 'Satz' : 'Sätze'}${l.end ? '' : ', noch nicht fertig'}</p>${!l.end || td ? opt('logopen', l.end ? 'Sätze ändern' : 'Weiter trainieren', l.end ? 'Training noch mal öffnen' : 'Dort weiter, wo du warst', `data-id="${id}"`, 'best') : ''}${opt('logdel', 'Training löschen', 'Du kannst es danach kurz rückgängig machen', `data-id="${id}"`)}${opt('close', 'Abbrechen', 'Nichts ändern')}`);
}
const reMd = () => refresh();
function apply(s, msg) { undoL = null; undoS = JSON.stringify(docs.settings || {}); save('settings', s); refresh(); toast(msg, true); }
const patch = (date, o, msg) => apply(P.patchDay(store.settings, date, o), msg);
function editSheet(date) {
  const d = P.day(date, store), g = d.gym, b = d.ball, W1 = P.warnings(date, store), end = b ? P.clock(P.ballEnd(b)) : '', o = (store.settings.day || {})[date] || {}, own = Object.keys(o).some(k => k !== 'rec') || (store.settings.tired || {})[date];
  sheet(`<h2 class="h">${dayName(date)}</h2>${W1.map(x => `<p class="wy">${esc(x)}</p>`).join('')}
  <div class="grp"><h3 class="h">Gym</h3>${g ? `<div class="kinds">${['A', 'B', 'C', 'M', 'H'].map(k => `<button class="${G[g.kind].look === k ? 'on' : ''}" data-a="gkind" data-date="${date}" data-k="${k}">${kindName(k)}</button>`).join('')}</div><label class="f">Uhrzeit<input id="d-time" type="time" value="${g.time}" data-date="${date}"></label><div class="two">${`<button class="mini" data-a="mv1" data-date="${date}">Verschieben oder tauschen</button><button class="mini" data-a="gdel" data-date="${date}">Entfernen</button>`}</div>` : `<p class="mut sm">Kein Gym geplant. Tippe zum Hinzufügen:</p><div class="kinds">${['A', 'B', 'C', 'M', 'H'].map(k => `<button data-a="gkind" data-date="${date}" data-k="${k}">${kindName(k)}</button>`).join('')}</div>`}</div>
  <div class="grp"><h3 class="h">Basketball</h3>${d.match ? '<p class="mut sm">Heute ist Match.</p>' : b ? `<div class="two"><label class="f">Von<input id="b-from" type="time" value="${b[0]}" data-date="${date}"></label><label class="f">Bis<input id="b-to" type="time" value="${end}" data-date="${date}"></label></div><div class="two"><button class="mini" data-a="bdel" data-date="${date}">Fällt aus</button><button class="mini" data-a="ballw" data-date="${date}">Ab jetzt jeden ${D[d.i]}</button></div>` : `<div class="two"><button class="mini" data-a="badd" data-date="${date}">Training hinzufügen</button>${P.cfg.ball[d.i] ? `<button class="mini" data-a="ballw" data-date="${date}">Jeden ${D[d.i]} frei</button>` : '<span></span>'}</div>`}</div>
  <div class="grp"><h3 class="h">Match</h3>${d.match ? `<button class="row" data-a="medit" data-id="${esc(d.match.id)}"><span class="h o" style="font-size:26px;width:62px">${esc(d.match.time)}</span><span><b>${esc(d.match.opp)}</b><span class="mut sm">${esc(d.match.loc)}</span></span>${ic('pencil')}</button>` : `<button class="mini" data-a="madd" data-date="${date}">Match eintragen</button>`}</div>
  <div class="grp"><h3 class="h">Schule und Lernen</h3><div class="two"><label class="f">Schule aus um<input id="d-school" type="time" value="${d.school || ''}" data-date="${date}"></label><label class="f">Lernen bis<input id="d-study" type="time" value="${d.study || ''}" data-date="${date}"></label></div><div class="two">${d.school ? `<button class="mini" data-a="sfree" data-date="${date}">Schulfrei</button>` : '<span></span>'}${d.study ? `<button class="mini" data-a="nostudy" data-date="${date}">Kein Lernen</button>` : '<span></span>'}</div></div>
  <div class="grp">${opt('status', 'Status und Vorschläge', 'Müde, lernen, fit, keine Zeit und mehr', `data-date="${date}"`)}${own ? opt('dreset', 'Zurück zum Plan', 'Alle eigenen Änderungen an diesem Tag entfernen', `data-date="${date}"`) : ''}</div>${B('close', 'Fertig', '', '', 'slim')}`);
}
const keepScroll = f => { const y = $('#sheet').scrollTop; f(); $('#sheet').scrollTop = y; };
const redo = date => keepScroll(() => editSheet(date));
function moveSheet(date) {
  const t = today(), base = t < P.START ? P.START : t, w = P.week(P.monday(base), store), src = w.days.filter(d => d.gym && d.date >= base && !dayDone(d));
  if (!date && !src.length) { const n = P.week(P.add(w.mon, 7), store).days.filter(d => d.gym); if (!n.length) return sheet('<h2 class="h">Verschieben</h2><p>Kein Gym-Tag offen. Neue Gym-Tage fügst du in der Woche über „Ändern“ hinzu.</p>'); src.push(...n); }
  const d = date ? P.day(date, store) : src[0], T = P.targets(d.date, store, t).filter(x => !dayDone(P.day(x.date, store)));
  sheet(`<h2 class="h">Verschieben</h2><p>${kindName(d.gym.kind)} von ${dayName(d.date)} auf:</p>${src.length > 1 ? `<div class="seg" style="--n:${src.length}">${src.map(x => `<button class="h ${x.date === d.date ? 'on' : ''}" data-a="movesrc" data-date="${x.date}">${DS[x.i]} ${G[x.gym.kind].look}</button>`).join('')}</div>` : ''}${T.map(x => opt('moveto', dayName(x.date), [x.swap ? 'Tauschen mit ' + kindName(x.swap) : x.time + ' Uhr', x.ball ? 'Basketball ' + x.ball[0] : '', x.best ? 'passt am besten' : '', ...x.warn].filter(Boolean).map(esc).join(' · '), `data-from="${d.date}" data-to="${x.date}"`, x.best ? 'best' : x.warn.length ? 'dim' : '')).join('')}`);
}
const setT = (s, date, v) => ({ ...s, tired: { ...s.tired, [date]: v } });
function statusSheet(date) {
  const d = P.day(date, store);
  sheet(`<h2 class="h">Wie geht’s dir?</h2><p>${dayName(date)} · Ich ändere nichts ohne dein OK.</p><form id="say" class="say"><input id="say-t" autocomplete="off" enterkeyhint="go" maxlength="140" placeholder="Basketball heute erst um 20 Uhr" aria-label="Planänderung schreiben"><button class="slab" data-a="say" data-date="${date}" type="submit">Los</button></form>
  <div class="stat">${Object.entries(STAT).map(([k, [n, i]]) => `<button class="${d.status === k ? 'on' : ''}" data-a="advice" data-st="${k}" data-date="${date}">${ic(i)}<span>${n}</span></button>`).join('')}</div>${d.status || d.note ? B('stclear', 'Status entfernen', `data-date="${date}"`, '', 'sec slim') : ''}`);
}
function adviceSheet(st, date, x = {}) {
  const d = P.day(date, store), g = d.gym, back = `<button class="mini" style="margin-top:6px" data-a="status" data-date="${date}">Anderen Status wählen</button>`, H = t => `<h2 class="h">${t}</h2>`;
  if (st === 'own') return sheet(`${H('Eigener Grund')}<p>${dayName(date)}</p><label class="f">Was ist los?<input id="own-t" autocomplete="off" maxlength="120" value="${esc(d.note)}"></label>${B('ownsave', 'Speichern', `data-date="${date}"`, '', 'slim')}`);
  if (st === 'match' && !d.match) { mf = { loc: 'heim', date, time: '', opp: '' }; return matchSheet(); }
  if (st === 'sore' && !x.area) return sheet(`${H('Wo tut’s weh?')}<p>Muskelkater ist normal. Ein stechender Schmerz oder Schmerz im Gelenk nicht.</p>${[['arme', 'Arme, Brust, Schultern', 'Muskelkater'], ['beine', 'Beine', 'Muskelkater'], ['ruecken', 'Rücken oder überall', 'Muskelkater'], ['schmerz', 'Stechend oder im Gelenk', 'Kein normaler Muskelkater']].map(([k, n, s]) => opt('area', n, s, `data-k="${k}" data-date="${date}"`)).join('')}`);
  const A = P.advise(date, st, store, today(), x), z = P.sleep(date, store);
  const intro = { tired: 'Dein Körper entscheidet mit.', study: 'Schule geht vor. Trag ein, bis wann du lernst, dann passt sich dein Schlafplan an.', match: 'Matchtag: Beine frisch halten.', ball: g ? 'Gym und Basketball an einem Tag sind viel.' : 'Trag deine Zeiten ein, der Schlafplan zieht mit.', recover: 'Gute Idee, Erholung macht dich stärker.', fit: g ? 'Stark. Dein Plan steht:' : 'Stark. Heute steht kein Gym an.', notime: g ? 'Kein Problem, das Gym läuft nicht weg.' : 'Heute steht kein Gym an, alles gut.', home: 'Reicht völlig, um dranzubleiben.', sore: x.area === 'krank' ? 'Heute nicht trainieren, auch kein Basketball. Werd erst wieder gesund.' : x.area === 'schmerz' ? 'Heute nicht trainieren, auch kein Basketball. Bleibt der Schmerz, lass es anschauen.' : 'Schone, was müde ist.' }[st];
  const ttl = a => a.id === 'move' ? `Auf ${dayName(a.to)} verschieben` : a.t, sub = a => a.id === 'mm' ? `${G[g.kind].n} rückt auf ${dayName(a.to)}, ${a.time} Uhr` : a.id === 'move' ? `${a.time} Uhr${a.ball ? ', Basketball ' + a.ball[0] : ''}` : a.s;
  sheet(`${H(st === 'sore' ? x.area === 'krank' ? 'Krank' : x.area === 'schmerz' ? 'Schmerzen' : 'Muskelkater' : STAT[st][0])}<p>${intro}</p>${st === 'study' ? `<label class="f">Lernen bis<input id="d-study" type="time" value="${d.study || ''}" data-date="${date}" data-ad="1"></label>` : ''}${st === 'ball' && !d.match ? `<div class="two"><label class="f">Von<input id="b-from" type="time" value="${d.ball ? d.ball[0] : ''}" data-date="${date}" data-ad="1"></label><label class="f">Bis<input id="b-to" type="time" value="${d.ball ? P.clock(P.ballEnd(d.ball)) : ''}" data-date="${date}" data-ad="1"></label></div>` : ''}${st === 'fit' && g ? `<div class="opt"><b class="h">${kindName(g.kind)}</b><span>${g.time} Uhr, ${g.items.length} Übungen, ${g.min} Min.</span></div>` : ''}
  ${A.map(a => opt('doit', ttl(a), sub(a), `data-id="${a.id}" data-to="${a.to || ''}" data-st="${st}" data-date="${date}"`, a.best ? 'best' : '')).join('')}
  ${['tired', 'study', 'ball', 'recover'].includes(st) ? `<div class="opt" style="background:none;padding:6px 2px 10px"><span>Schlaf: ins Bett um <b style="display:inline;font-size:inherit;color:var(--ink)">${z.bed}</b>, das sind ${hrs(z.hours)}.</span></div>` : ''}
  ${opt('doit', st === 'fit' ? 'So machen wir’s' : 'Plan so lassen', 'Nur den Status merken', `data-id="none" data-st="${st}" data-date="${date}"`)}${back}`);
}
function doAdvice(id, date, st, to) {
  let s = P.patchDay(store.settings, date, { st, note: '' }), m = 'Status gemerkt.'; const d = P.day(date, store), mon = P.monday(date);
  if (id === 'light' || id === 'short') { s = setT(s, date, id); m = id === 'light' ? 'Training ist leichter.' : 'Training ist gekürzt.'; }
  if (id === 'move') { s = P.patchDay(P.move(store, date, to), date, { st, note: '' }); m = 'Verschoben auf ' + D[P.dow(to)] + '.'; }
  if (id === 'mm') { s = setT(P.patchDay(P.move(store, date, to), date, { st, note: '', gym: { kind: 'M', time: d.gym.time }, act: null }), date, null); m = 'Mobility steht. ' + G[d.gym.kind].n + ' ist am ' + D[P.dow(to)] + '.'; }
  if (id === 'off') { s = setT(P.patchDay(s, date, { gym: null }), date, null); m = 'Gym ist raus.'; }
  if (id === 'recovery') { s = setT(P.patchDay(s, date, { gym: null, act: 'recovery', rec: [] }), date, null); m = 'Recovery-Tag steht.'; }
  if (id === 'pause') { s = setT(P.patchDay(s, date, { gym: null, ball: null, act: 'recovery', rec: [] }), date, null); m = 'Pause. Gute Besserung.'; }
  if (id === 'M' || id === 'H') { s = setT(P.patchDay(s, date, { gym: { kind: id, time: d.gym ? d.gym.time : P.slot(date, !d.school) }, act: null }), date, null); m = kindName(id) + ' ist eingeplant.'; }
  if (id === 'extra') { s = { ...s, extra: { ...s.extra, [mon]: true } }; m = '4. Gym-Tag ist an.'; }
  close(); apply(s, m); if (id !== 'none') win(id === 'mm' ? 'Mobility<br>steht' : m.replace(/\.$/, '')); else if (st === 'fit') win('Los geht’s');
}
function say(txt, date) {
  const p = P.parseText(txt, today()); if (!txt.trim()) return;
  const hasDay = /heute|morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag/i.test(txt); if (p && !hasDay && !p.dm && p.type !== 'wake') p.date = date; if (p && p.type === 'bed' && !p.dm && (!hasDay || p.date === today())) p.date = night();
  if (!p) return sheet(`<h2 class="h">Nicht verstanden</h2><p>„${esc(txt)}“</p><p>Schreib zum Beispiel: „Training fällt morgen aus“, „Gym von Donnerstag auf Mittwoch“ oder „Lernen bis 22 Uhr“.</p>${opt('saynote', 'Als Notiz speichern', dayName(date), `data-t="${esc(txt)}" data-date="${date}"`)}${opt('status', 'Status wählen', 'Zurück zur Auswahl', `data-date="${date}"`)}`);
  if (p.type === 'diary') { const m = played().filter(m => P.diff(m.date, today()) < 8).pop(); return m ? diarySheet(m.id, txt) : sheet(`<h2 class="h">Kein Match gefunden</h2><p>In den letzten Tagen ist keins eingetragen.</p>${opt('match', 'Match eintragen', 'Danach kannst du erzählen, wie es war')}`); }
  if (p.type === 'exam') return examSheet({ subj: p.subj, date: p.date });
  const d = P.day(p.date, store), nm = dayName(p.date);
  if (p.type === 'status') return adviceSheet(p.st, p.date, { ...(p.area ? { area: p.area } : {}), mob: p.mob });
  if (p.type === 'match') { mf = d.match ? { ...d.match, time: p.time || d.match.time } : { loc: 'heim', date: p.date, time: p.time || '', opp: '' }; return matchSheet(); }
  if (p.type === 'study' && !p.time) return adviceSheet('study', p.date);
  if (p.type === 'move' && !d.gym) return sheet(`<h2 class="h">Kein Gym</h2><p>${nm} ist kein Gym geplant.</p>${opt('edit', 'Tag ansehen', 'Gym hinzufügen oder ändern', `data-date="${p.date}"`)}`);
  if (p.type === 'spont') { if (p.date === today() || (today() < P.START && !hasDay)) return p.kind ? (close(), askStart(p.kind)) : spontSheet(); if (!p.kind) return editSheet(p.date); p.type = 'gym'; p.time = d.gym ? d.gym.time : P.slot(p.date, !d.school); }
  if (p.type === 'shift' || p.type === 'ballend') { const w = p.what || 'ball', o = w === 'gym' ? d.gym && d.gym.time : d.ball && d.ball[0]; if (!o) return sheet(`<h2 class="h">Nichts geplant</h2><p>${nm} ist kein ${w === 'gym' ? 'Gym' : 'Basketball'} geplant.</p>${opt('edit', 'Tag ansehen', 'Hinzufügen oder ändern', `data-date="${p.date}"`)}`); const len = w === 'ball' ? P.ballEnd(d.ball) - P.mins(o) : 0; if (p.type === 'shift') { p.time = P.clock(P.mins(o) + p.min); if (len) p.end = P.clock(P.mins(p.time) + len); } else p.time = o; p.type = w; }
  if (p.type === 'gym' && !d.gym && !p.kind) p.kind = 'B';
  const L = { ball: `Basketball um ${p.time}${p.end ? ' bis ' + p.end : ''}`, balloff: 'Basketball fällt aus', gym: `${kindName(p.kind || (d.gym ? d.gym.kind : 'B'))} um ${p.time}`, gymoff: 'Kein Gym', move: `${d.gym ? kindName(d.gym.kind) : ''} auf ${p.to ? dayName(p.to) : ''}`, study: `Lernen bis ${p.time}`, school: p.time ? `Schule aus um ${p.time}` : 'Schulfrei', wake: `Aufstehen um ${p.time}`, bed: `Ins Bett um ${p.time}` }[p.type];
  sayP = p; sheet(`<h2 class="h">Meinst du das?</h2><p>„${esc(txt)}“</p><div class="opt"><b class="h">${L}</b><span>${nm}</span></div>${B('sayok', 'Ja, übernehmen', '', 'check', 'slim')}<div style="height:12px"></div>${B('status', 'Nein, zurück', `data-date="${date}"`, '', 'sec slim')}`);
}
let sayP = null, edS = null; const snapS = () => JSON.stringify([docs.settings || {}, docs.plan || {}].map(({ u, ...x }) => x));
const doneEdit = () => { if (back()) return; const a = edS; edS = null; close(); if (a && a !== snapS()) win('Plan steht'); };
function sayOk() {
  const p = sayP, d = P.day(p.date, store); let s = store.settings, m = 'Übernommen.'; const X = o => { s = P.patchDay(s, p.date, o); };
  if (p.type === 'ball') X({ ball: p.end ? [p.time, p.end] : [p.time] }); if (p.type === 'balloff') X({ ball: null });
  if (p.type === 'gym') X({ gym: { ...(d.gym ? P.bare(d.gym) : {}), ...(p.kind ? { kind: p.kind } : {}), time: p.time } }); if (p.type === 'gymoff') X({ gym: null });
  if (p.type === 'move') { s = P.move(store, p.date, p.to); m = 'Verschoben auf ' + D[P.dow(p.to)] + '.'; }
  if (p.type === 'study') X({ study: p.time, st: 'study' }); if (p.type === 'school') X({ school: p.time }); if (p.type === 'wake') X({ wake: p.time }); if (p.type === 'bed') X({ bed: p.time });
  close(); apply(s, m); win('Übernommen'); const after = P.day(p.date, store), W1 = P.warnings(p.date, store), z = P.sleep(p.date, store);
  if (['ball', 'study', 'gym', 'move', 'bed', 'wake'].includes(p.type) && (W1.length || !z.ok)) setTimeout(() => sheet(`<h2 class="h">Kurzer Hinweis</h2>${W1.map(x => `<p class="wy">${esc(x)}</p>`).join('')}${z.ok ? '' : `<p class="wy">So bleiben nur ${hrs(z.hours)} Schlaf (${z.bed} bis ${z.wake}).</p>`}<div style="height:8px"></div>${after.gym ? opt('advice', 'Vorschläge fürs Gym', 'Leichter, kürzer oder verschieben', `data-st="tired" data-date="${p.date}"`) : ''}${opt('edit', 'Tag ansehen', 'Alle Zeiten ändern', `data-date="${p.date}"`)}${z.ok ? '' : opt('night', 'Schlaf ändern', 'Aufstehen oder Bettzeit', `data-date="${p.date}"`)}${opt('close', 'Passt so', 'Nichts weiter ändern')}`), 1850);
}
function nightSheet(date) {
  const z = P.sleep(date, store); sheet(`<h2 class="h">Nacht auf ${D[P.dow(P.add(date, 1))]}</h2><p>Das ist der Plan, wann du schlafen willst.</p>${z.why.map(x => `<p class="wy">${esc(x)}</p>`).join('')}<div class="two"><label class="f">Ins Bett<input id="n-bed" type="time" value="${z.bed}" data-date="${date}"></label><label class="f">Aufstehen<input id="n-wake" type="time" value="${z.wake}" data-date="${date}"></label></div><p>Das sind <b>${hrs(z.hours)}</b>. Im besten Fall 8 bis 9 Stunden.</p>${z.own ? opt('nreset', 'Automatisch berechnen', 'Eigene Zeiten für diese Nacht entfernen', `data-date="${date}"`) : ''}${lastNight(today()) ? '' : opt('slp', 'Schon geschlafen?', 'Letzte Nacht hier eintragen', `data-date="${today()}"`)}${date < P.START ? '' : opt('edit', 'Lernen oder Training später?', 'Zeiten von ' + D[P.dow(date)] + ' ändern', `data-date="${date}"`)}${B('close', 'Fertig', '', '', 'slim')}`);
}
function short8(date) {
  const z = P.sleep(date, store), n = P.day(P.add(date, 1), store), late = P.clock(z.bedM + P.sleepCfg(store.settings).goal * 60);
  sheet(`<h2 class="h">${hrs(z.hours)}</h2><p>${z.bed} bis ${z.wake}. Wenn du magst:</p>${n.school ? '' : opt('nwake', 'Länger schlafen', `Erst um ${late} aufstehen`, `data-date="${date}" data-v="${late}"`, 'best')}${n.gym && !G[n.gym.kind].soft ? opt('advice', 'Morgen leichter trainieren', 'Vorschläge für ' + D[n.i], `data-st="tired" data-date="${n.date}"`, n.school ? 'best' : '') : ''}${opt('edit', 'Heute etwas kürzen', 'Lernen oder Training früher beenden', `data-date="${date}"`)}${opt('night', 'Zeiten selbst ändern', 'Bettzeit und Aufstehen', `data-date="${date}"`)}${opt('close', 'Ist okay für eine Nacht', 'Passiert. Morgen ist eine neue Nacht')}`);
}

function testSheet() {
  const m = P.monday(today()) < P.START ? P.START : P.monday(today()), T = store.settings.test || {}, L = [m, P.add(m, 7), P.add(m, 14)];
  sheet(`<h2 class="h">Testwoche</h2><p>Di: Goblet Squat, Bulgarian, Beinbeuger. Do: Butterfly, Rudern. Sonntag lernen statt Gym.</p>${L.filter(x => x !== P.START).map(x => opt('testset', `${dm(x)} bis ${dm(P.add(x, 6))}`, T[x] ? 'Testwoche ist an, tippen zum Ausschalten' : 'Tippen zum Einschalten', `data-m="${x}"`, T[x] ? 'on' : '')).join('')}`);
}
/* ---------- Sicherung und erster Start ---------- */
const pack = () => 'FLUTLICHT1:' + JSON.stringify({ ...docs, plan: docs.plan || { ...window.PLAN_DATA, u: 1 } });
function unpack(txt) {
  const i = txt.indexOf('FLUTLICHT1:'); let d; if (i < 0) return false;
  try { d = JSON.parse(txt.slice(i + 11, txt.lastIndexOf('}') + 1)); } catch (e) { return false; }
  if (d.plan ? !Array.isArray(d.plan.matches) : needPlan() || !Object.keys(d).some(k => /^log_/.test(k))) return false; // einzelne Trainings gehen auch ohne Plan
  for (const [k, v] of Object.entries(d)) if (/^(plan|settings|prog_(start|end)|match_[\w-]+|log_[\w-]+)$/.test(k) && v && typeof v === 'object' && (!docs[k] || (v.u || 0) > (docs[k].u || 0))) { docs[k] = v; dirty.add(k); }
  derive(); keep(); flushSoon(); return true;
}
const loadForm = `<label class="f">Sicherung hier einfügen<textarea id="b-txt" rows="3" autocomplete="off" spellcheck="false" placeholder="FLUTLICHT1:"></textarea></label>${B('bload', 'Laden', '', '', 'slim')}`;
const backupSheet = () => sheet(`<h2 class="h">Sicherung</h2><p>Enthält Plan, Matches, Trainings und Bestwerte. Teile sie mit niemandem.</p>${B('bcopy', 'Alles kopieren', '', '', 'slim')}${WEB ? `<div style="height:12px"></div>${B('bfile', 'Als Datei sichern', '', '', 'sec slim')}` : ''}<h3 class="h" style="font-size:30px;margin:28px 0 12px">Laden</h3>${loadForm}${WEB ? '<label class="f" style="margin-top:14px">Oder Datei wählen<input id="b-file" type="file" accept=".txt,text/plain"></label>' : ''}`);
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
  tab: e => go(e.dataset.t), close: doneEdit, goWeek: () => go('woche'),
  wk: e => { wkMon = P.add(wkMon, +e.dataset.d); go('woche', 'keep'); }, day: e => { const i = +e.dataset.i; toDay(i, 'instant'); openDay(P.add(wkMon, i), $('#days').children[i]); },
  test: testSheet, match: () => { mf = null; matchSheet(); }, tired: () => adviceSheet('tired', act.t0()), move: () => moveSheet(), t0: () => today() < P.START ? P.START : today(),
  testset: e => { const m = e.dataset.m, v = !(store.settings.test || {})[m]; setS('test', m, v); close(); refresh(); toast(v ? 'Testwoche ist an. Viel Erfolg!' : 'Testwoche ist aus.'); if (v) win('Testwoche steht'); },
  testT: () => { const v = !(store.settings.test || {})[wkMon]; setS('test', wkMon, v); refresh(); if (v) win('Testwoche steht'); }, extra: () => { const v = !(store.settings.extra || {})[wkMon]; setS('extra', wkMon, v); refresh(); if (v) win('4. Gym-Tag steht'); },
  trip: e => { setS('trip', null, e.dataset.v); refresh(); },
  movesrc: e => moveSheet(e.dataset.date), moveto: e => { const { from, to } = e.dataset; close(); apply(P.move(store, from, to), P.day(to, store).gym ? 'Getauscht.' : 'Verschoben auf ' + D[P.dow(to)] + '.'); win(D[P.dow(to)]); },
  undoS: () => { if (undoS) { if (undoL) save(undoL[0], undoL[1]); undoL = null; save('settings', JSON.parse(undoS)); undoS = null; if ($('#app').classList.contains('open')) close(); refresh(); toast('Rückgängig gemacht.'); } },
  edit: e => { edS = snapS(); editSheet(e.dataset.date); }, mv1: e => moveSheet(e.dataset.date), status: e => statusSheet(e.dataset.date), advice: e => adviceSheet(e.dataset.st, e.dataset.date), area: e => adviceSheet('sore', e.dataset.date, { area: e.dataset.k }),
  doit: e => doAdvice(e.dataset.id, e.dataset.date, e.dataset.st, e.dataset.to), say: e => say($('#say-t').value, e.dataset.date), sayok: sayOk,
  saynote: e => { close(); patch(e.dataset.date, { note: e.dataset.t, st: 'own' }, 'Notiz gespeichert.'); }, ownsave: e => { const t = $('#own-t').value.trim(), x = P.parseText(t, today()); if (x && x.type !== 'status') return say(t, e.dataset.date); if (x && x.st !== 'own') { save('settings', P.patchDay(store.settings, e.dataset.date, { note: t })); return adviceSheet(x.st, e.dataset.date, { ...(x.area ? { area: x.area } : {}), mob: x.mob }); } close(); patch(e.dataset.date, { note: t, st: 'own' }, 'Gespeichert.'); },
  stclear: e => { close(); const d = e.dataset.date; apply(setT(P.patchDay(store.settings, d, { st: null, note: '' }), d, null), 'Status entfernt.'); },
  gkind: e => { const { date, k } = e.dataset, d = P.day(date, store); patch(date, { gym: { kind: k, time: d.gym ? d.gym.time : P.slot(date, !d.school) }, act: null }, kindName(k) + ' ist eingeplant.'); redo(date); }, gdel: e => { patch(e.dataset.date, { gym: null }, 'Gym entfernt.'); redo(e.dataset.date); },
  badd: e => { patch(e.dataset.date, { ball: ['19:00', '20:30'] }, 'Basketball hinzugefügt.'); redo(e.dataset.date); }, bdel: e => { patch(e.dataset.date, { ball: null }, 'Basketball fällt aus.'); redo(e.dataset.date); },
  ballw: e => { const d = P.day(e.dataset.date, store), { u, ...c } = docs.plan || window.PLAN_DATA, b = { ...c.ball }; if (d.ball) b[d.i] = d.ball; else delete b[d.i]; save('plan', { ...c, ball: b }); refresh(); toast(d.ball ? `Gilt jetzt jeden ${D[d.i]}.` : `${D[d.i]} ist jetzt immer frei.`); redo(e.dataset.date); },
  madd: e => { mf = { loc: 'heim', date: e.dataset.date, time: '', opp: '' }; matchSheet(); }, sfree: e => { patch(e.dataset.date, { school: null }, 'Schulfrei.'); redo(e.dataset.date); }, nostudy: e => { patch(e.dataset.date, { study: null }, 'Lernen entfernt.'); redo(e.dataset.date); },
  dreset: e => { const d = e.dataset.date, s = JSON.parse(JSON.stringify(store.settings)); s.day = { ...s.day, [d]: {} }; for (const k of ['tired', 'moves', 'times']) if (s[k]) s[k][d] = null; apply(s, 'Zurück zum Plan.'); redo(d); },
  holT: () => { const v = !(store.settings.hol || {})[wkMon]; setS('hol', wkMon, v); refresh(); if (v) win('Schulfrei'); }, rec: e => { const t = today(), a = [...(((store.settings.day || {})[t] || {}).rec || [])]; a[+e.dataset.i] = !a[+e.dataset.i]; for (let i = 0; i < REC.length; i++) a[i] = !!a[i]; save('settings', P.patchDay(store.settings, t, { rec: a })); refresh(); },
  night: e => { edS = snapS(); nightSheet(e.dataset.date); }, short8: e => short8(e.dataset.date), nwake: e => { close(); patch(P.add(e.dataset.date, 1), { wake: e.dataset.v }, 'Aufstehzeit geändert.'); }, nreset: e => { const d = e.dataset.date; let s = P.patchDay(store.settings, d, { bed: null }); s = P.patchDay(s, P.add(d, 1), { wake: null }); apply(s, 'Wird wieder berechnet.'); nightSheet(d); },
  saved: e => savedSheet(e.dataset.f), ses: e => { const x = e.dataset.id && store.settings.ses[e.dataset.id]; if (x) return sesSheet({ ...x, id: e.dataset.id }); const d = P.day(today() < P.START ? P.START : today(), store); sesSheet({ k: e.dataset.k || 'learn', t: !e.dataset.k && d.learn ? d.learn.replace(/ lernen$/, '') : '', min: 45, date: today() }); },
  sesk: e => { seRead(); if (sE.k !== e.dataset.k) { sE.k = e.dataset.k; sE.t = ''; } sesSheet(); }, sest: e => { seRead(); $('#se-t').value = e.dataset.v; }, sesm: e => { seRead(); const y = $('#sheet').scrollTop; sE.min = e.dataset.v ? +e.dataset.v : Math.max(5, Math.min(600, sE.min + +e.dataset.s)); sesSheet(); $('#sheet').scrollTop = y; },
  sess: () => { seRead(); const { id, k, t, min, date } = sE; if (date > today()) return toast('Das Datum liegt in der Zukunft.'); setS('ses', id || 's' + Date.now().toString(36), { k, t, min, date }); close(); refresh(); win('Gespeichert'); }, sesx: () => { close(); wipe(() => setS('ses', sE.id, null), 'Eintrag gelöscht.'); },
  slp: e => slpSheet(e.dataset.date), slpn: e => { slE.n = slE.n === +e.dataset.v ? 0 : +e.dataset.v; slpSheet(slE.date, [slE.a, slE.b]); }, nap: e => napSheet(e.dataset.date || today()), napset: e => { const d = e.dataset.date, v = napOf(d) === +e.dataset.v ? null : +e.dataset.v, o = $('#app').classList.contains('open'); setS('nap', d, v); refresh(); if (o) napSheet(d); toast(v ? `Mittagsschlaf: ${v} Min. eingetragen.` : 'Mittagsschlaf gelöscht.'); }, slps: slpSave, slpx: () => { close(); wipe(() => { setS('sleepLog', slE.date, null); setS('sleepT', slE.date, null); }, 'Eintrag gelöscht.'); },
  dydel: () => { close(); wipe(() => setS('diary', mdId, null), 'Eintrag gelöscht.'); }, logx: e => logSheet(e.dataset.id), logdel: e => logDel(e.dataset.id), logopen: e => { const id = e.dataset.id, l = store.logs[id], { end, ...o } = l; if (end) save(id, o); $('#fin').hidden = true; $('#fin').innerHTML = ''; start(l.kind, l.date); if (end) { W.idx = cur().items.length + 1; keep(); openWo(); } },
  mkx: e => { const [id, d] = e.dataset.k.split('_'); sheet(`<h2 class="h">${EX[id].n}</h2><p>Bestwert vom ${dm(d)}: ${setTxt(id, store.settings.marks[e.dataset.k])}</p>${opt('mkdel', 'Eintrag löschen', 'Du kannst es danach kurz rückgängig machen', `data-k="${e.dataset.k}"`)}${opt('close', 'Abbrechen', 'Nichts ändern')}`); }, mkdel: e => { const k = e.dataset.k; close(); wipe(() => setS('marks', k, null), 'Eintrag gelöscht.'); },
  strg: e => { setS('str', 'goal', +e.dataset.v); refresh(); stretchSheet(); }, strday: e => strTog(e.dataset.d),
  goal: e => { setS('sleep', 'goal', +e.dataset.v); refresh(); win(num(+e.dataset.v) + ' Stunden<br>Schlaf'); },
  claude: async () => { const t = forClaude(); try { await navigator.clipboard.writeText(t); win('Kopiert'); } catch (e) { sheet(`<h2 class="h">Kopieren</h2><p>Halt den Text gedrückt und kopier ihn.</p><label class="f">Deine letzten 7 Tage<textarea rows="10" readonly>${esc(t)}</textarea></label>`); } },
  game: openGame, stretch: () => stretchSheet(), aw: e => awSheet(e.dataset.id),
  awok: () => { const e = $('#awv'); if (!e) return; e.classList.add('out'); setTimeout(() => { e.remove(); refresh(); awCheck(); }, 300); },
  strgo: e => { const h = e.dataset.how, t = today(); if (h !== 'd') return W && cur() && !cur().end ? askStart('M') : start('M', t, h === 's'); close(); wipe(() => setS('ses', 's' + Date.now().toString(36), { k: 'stretch', t: '', min: 10, date: t }), 'Gedehnt eingetragen.'); win('Gedehnt'); },
  mus: () => { opts.mus = !opts.mus; keepOpts(); music(opts.mus); if (tab === 'progress' && !W) refresh(); }, kgup: e => { const v = val(e.dataset.ex, cur()); v.kg = +e.dataset.v; panel(W.idx); },
  snd: () => { opts.snd = !opts.snd; keepOpts(); refresh(); tick(); }, hap: () => { opts.hap = !opts.hap; keepOpts(); refresh(); haptic(); },
  diary: e => diarySheet(e.dataset.id), dres: e => { const v = +e.dataset.v; mdRes = mdRes === v ? null : v; dyRead(); }, dskip: () => { const m = P.matches(store).find(x => x.id === mdId); setS('diary', mdId, { skip: true, date: m.date, opp: m.opp }); close(); refresh(); },
  dsave: () => { const txt = $('#dy-t').value.trim(), x = P.matchText(txt), m = P.matches(store).find(y => y.id === mdId); if (mdRes !== null) x.res = mdRes; if (!txt && x.res === null) return toast('Schreib kurz, wie es war.'); setS('diary', mdId, { txt, ...x, date: m.date, opp: m.opp }); close(); refresh(); win(x.res === 1 ? 'Sieg!' : 'Gespeichert'); },
  open: e => openDay(e.dataset.date, e.closest('.dc') || e), dclose: () => closeDay(), dstep: e => openDay(P.add(dv, +e.dataset.d)), mdc: e => { const k = e.dataset.id + '_' + e.dataset.i; setS('md', k, !(store.settings.md || {})[k]); reMd(e); }, trv: e => { const m = P.matches(store).find(x => x.id === e.dataset.id), v = Math.max(0, Math.min(240, P.way(m, store.settings) + +e.dataset.s)); if (P.atHome(m)) setS('travel', null, v); else setS('trv', m.id, v); reMd(e); }, mloc: e => { $('#m-loc').value = e.dataset.v; locRead(); },
  review: e => { const m = e.dataset.m; setS('rev', m, true); refresh(); review(m); }, exam: () => examSheet(),
  subj: e => { $('#x-s').value = e.dataset.v; document.querySelectorAll('[data-a=subj]').forEach(b => b.classList.toggle('on', b === e)); }, setq: e => { setS('q', e.dataset.m, +e.dataset.v); refresh(); toast('Gespeichert. Ab jetzt wechselt es jede Woche.'); }, wauto: e => { setS('sleep', 'auto', true); refresh(); win('Länger<br>schlafen'); },
  xsave: () => { const subj = $('#x-s').value.trim() || 'Prüfung', date = $('#x-d').value; if (!date) return toast('Wann ist die Prüfung?'); if (date < today()) return toast('Das Datum ist schon vorbei.'); const id = 'e' + Date.now().toString(36); setS('exams', id, { subj, date }); refresh(); examPlan(id); },
  xdel: e => { const x = store.settings.exams[e.dataset.id]; let s = { ...store.settings, exams: { ...store.settings.exams, [e.dataset.id]: null } }; for (const [k, v] of Object.entries(s.day || {})) if (v && v.learn === x.subj + ' lernen') s = P.patchDay(s, k, { learn: null }); save('settings', s); refresh(); examSheet(); toast('Prüfung gelöscht.'); },
  xplan: e => { const { id, how } = e.dataset, x = store.settings.exams[id]; let s = store.settings; if (how !== 'n') for (const k of P.learnDays(x.date, store, today())) s = P.patchDay(s, k, { learn: x.subj + ' lernen' }); if (how === 'b') s = setT(s, P.add(x.date, -1), 'short'); close(); if (how !== 'n') apply(s, 'Lerntage sind eingetragen.'); win(how === 'n' ? 'Gemerkt' : 'Lernplan steht'); },
  medit: e => { mf = P.matches(store).find(m => m.id === e.dataset.id); matchSheet(); },
  msave: () => { const o = { opp: $('#m-opp').value.trim(), date: $('#m-date').value, time: $('#m-time').value, loc: $('#m-loc').value.trim() || 'heim' }; if (!o.opp || !o.date || !o.time) return toast('Gegner, Datum und Uhrzeit fehlen noch.'); o.id = mf && mf.id || 'x' + Date.now().toString(36); save('match_' + o.id, o); mf = null; close(); refresh(); toast('Match gespeichert. Der Plan passt sich an.'); win('Match steht'); if (P.day(o.date, store).gym) setTimeout(() => adviceSheet('match', o.date), 1850); },
  mdel: () => { save('match_' + mf.id, { id: mf.id, del: true }); mf = null; close(); refresh(); toast('Match gelöscht.'); },
mark: e => markSheet(+e.dataset.i), markex: e => { setS('big', e.dataset.i, e.dataset.id); refresh(); markSheet(+e.dataset.i); },
  marksave: e => { const id = bigs()[+e.dataset.i], n = k => parseFloat($('#k-' + k).value.replace(',', '.')) || 0, kg = Math.min(500, Math.max(0, n('kg'))), r = Math.min(999, Math.max(0, Math.round(n('r')))); if (!r) return toast(EX[id].t === 'time' ? 'Trag deine Sekunden ein.' : 'Trag deine Wiederholungen ein.'); setS('marks', id + '_' + today(), { kg, r }); close(); refresh(); win('Eingetragen'); },
  markdel: e => { const k = bigs()[+e.dataset.i] + '_' + today(); close(); wipe(() => setS('marks', k, null), 'Eintrag gelöscht.'); },
  exsel: e => { exSel = e.dataset.id; const x = document.querySelector('.chips').scrollLeft; go('progress', false); document.querySelector('.chips').scrollLeft = x; },
  prev: e => { const k = e.dataset.kind, t = today(), date = e.dataset.date || t, d = date < P.START ? {} : P.day(date, store), it = d.gym && d.gym.kind === k ? d.gym.items : P.items(k, date, { noBox: P.week(P.monday(date), store).matches.length > 0 }), l = store.logs[logId(t, k)]; sheet(`<h2 class="h">${G[k].t}</h2><p>${G[k].n}, ${d.gym && d.gym.kind === k ? d.gym.min : G[k].min} Min. Zuerst aufwärmen.</p>${exRows(it)}${date === t ? `<div style="height:18px"></div>${l && l.end ? B('showFin', 'Ergebnis ansehen', `data-id="${logId(t, k)}"`) : B('start', l ? 'Weiter trainieren' : 'Jetzt starten', `data-kind="${k}"`, 'play')}${l ? `<button class="mini" style="margin-top:16px" data-a="logx" data-id="${logId(t, k)}">Ändern oder löschen</button>` : ''}` : ''}`); },
  figp: e => { figP = !figP; e.querySelector('.sm').textContent = figP ? 'Tippen zum Abspielen' : 'Tippen zum Anhalten'; }, tech: e => { const x = EX[e.dataset.ex], s = $('#sheet'), u = s.contains(e) ? { n: [...s.childNodes], y: s.scrollTop, b: e } : null; figP = false; sheet(`<h2 class="h">${x.n}</h2><p>${x.m}</p><button class="fgs" data-a="figp" aria-label="Bewegung anhalten oder abspielen">${Figs.svg(e.dataset.ex)}<span class="mut sm">Tippen zum Anhalten</span></button><div class="tips" ${x.mi ? '' : 'style="grid-template-columns:1fr"'}>${x.mi ? `<img src="img/m-${x.mi}.webp" alt="Beanspruchte Muskeln: ${x.m}">` : ''}<ul class="tick">${x.tips.map(t => `<li>${ic('check')}${t}</li>`).join('')}</ul></div><p>2 bis 3 Wiederholungen vor dem Limit aufhören.</p>${u ? B('close', 'Alle Übungen', '', 'l', 'sec slim') : ''}`); if (u) { under = u; const x = $('#sheet .x'); x.innerHTML = ic('l'); x.setAttribute('aria-label', 'Zurück zu allen Übungen'); } },
  start: e => askStart(e.dataset.kind), spont: () => spontSheet(), rmgym: rmGym, spgo: e => spontGo(e.dataset.how, e.dataset.kind, e.dataset.to), adj: () => adjSheet(),
  setn: e => { const i = W.idx - 1, L = cur().items.map((x, k) => k === i ? { ...x, max: 0, sets: top(x) > x.sets ? (+e.dataset.s > 0 ? top(x) : x.sets) : Math.max(1, x.sets + +e.dataset.s) } : x); reItems(L, `Jetzt ${L[i].sets} ${L[i].sets === 1 ? 'Satz' : 'Sätze'}.`); },
  swapx: e => { const l = cur(), i = W.idx - 1, it = l.items[i], n = doneSets(l, it.id).length, id = e.dataset.id, a = EX[id].t === 'time', b = EX[it.id].t === 'time', nw = { id, ...(n ? { sets: Math.max(1, top(it) - n) } : { sets: it.sets, max: it.max }), ...(a === b ? { lo: it.lo, hi: it.hi } : a ? { lo: 30, hi: 30 } : { lo: 10, hi: 10 }) }, L = [...l.items]; L.splice(i, 1, ...(n ? [{ ...it, sets: n, max: 0 }, nw] : [nw])); if (n) W.idx++; reItems(L, 'Getauscht: ' + EX[id].n + '.'); },
  hurry: () => { const l = cur(), L = l.items.map(x => { const n = doneSets(l, x.id).length; return { ...x, max: 0, sets: n || 1 }; }); reItems(L, 'Gekürzt.'); }, showFin: e => { close(); showFin(e.dataset.id); }, finx: () => { $('#fin').hidden = true; $('#fin').innerHTML = ''; go(tab); },
  leave: leaveSheet, lvgo: () => { close(); leaveWo(); }, lvfin: () => { close(); finish(); }, xdone: e => xdone(e.dataset.ex), addo: () => addSheet(), addx: e => addx(e.dataset.id),
  pain: () => sheet(`<h2 class="h">Stopp</h2><p>Bei Gelenkschmerz oder stechendem Schmerz hörst du auf. Bleibt der Schmerz, sag es deinen Eltern oder dem Trainer und lass es anschauen.</p>${W.idx > 0 && W.idx <= cur().items.length ? opt('skipx', 'Übung auslassen', 'Weiter mit der nächsten Übung') : ''}${Object.values(cur().ex).some(a => a.some(Boolean)) ? opt('fin1', 'Workout beenden', 'Deine Sätze bleiben gespeichert') : opt('stop0', 'Workout abbrechen', 'Heute nicht weitermachen')}`),
  skipx: () => { close(); slide(W.idx + 1); }, fin1: () => { close(); finish(); }, stop0: () => { close(); save(W.id, { del: true }); $('#wo').hidden = true; $('#wo').innerHTML = ''; W = null; keep(); go(tab); toast('Abgebrochen. Gute Besserung.'); },
  nextp: () => slide(W.idx + 1), jump: e => { if ($('#app').classList.contains('open')) close(); slide(+e.dataset.i); }, finish,
  step: e => bump(e), check: e => { const now = Date.now(); if (now - (act.lc || 0) < 500) return; act.lc = now; audio(); check(e.dataset.ex); },
  undo: e => { const l = { ...cur() }, a = [...l.ex[e.dataset.ex]]; a.splice(+e.dataset.i, 1); l.ex = { ...l.ex, [e.dataset.ex]: a }; save(W.id, l); panel(W.idx); panel(l.items.length + 1); bars(); toast('Satz zurückgenommen.'); },
  hold: e => { audio(); hold(e.dataset.ex); }, hstop: e => { clearInterval(rt); const s = Math.floor((Date.now() - $('#rest').dataset.t0) / 1e3); $('#rest').hidden = true; if (s > 0) check(e.dataset.ex, s); },
  radd: e => { const r = W.rest; r.end += +e.dataset.s * 1e3; r.total = Math.max(r.total, (r.end - Date.now()) / 1e3); keep(); if (r.end <= Date.now()) endRest(false); }, rskip: () => endRest(false),
};
function bump(e) { const { ex, k, s } = e.dataset, v = val(ex, cur()); v[k] = Math.min(999, Math.max(k === 'r' ? 1 : 0, Math.round((v[k] + +s) * 100) / 100)); document.getElementById(ex + '-' + k).value = String(v[k]).replace('.', ','); keep(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { if (b.dataset.held) { delete b.dataset.held; return; } haptic(); tick({ check: 'ok', finish: 'ok', sayok: 'ok', doit: 'ok', close: 'soft', step: 'soft', leave: 'soft' }[b.dataset.a]); act[b.dataset.a](b); } if (opts.mus && !mus) music(true); });
let ht; const hoff = () => { clearTimeout(ht); clearInterval(ht); };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a=step]'); if (!b) return; delete b.dataset.held; hoff(); ht = setTimeout(() => { b.dataset.held = 1; ht = setInterval(() => bump(b), 90); }, 420); });
['pointerup', 'pointercancel', 'scroll'].forEach(t => document.addEventListener(t, hoff, true)); document.addEventListener('contextmenu', e => { if (e.target.closest('[data-a=step]')) e.preventDefault(); });
document.addEventListener('focusin', e => { if (e.target.dataset.k && e.target.select) e.target.select(); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'b-file' && t.files[0]) t.files[0].text().then(x => loaded(unpack(x))); if (t.dataset.k) { const v = val(t.dataset.ex, cur()); v[t.dataset.k] = t.dataset.k === 'r' ? Math.max(1, Math.round(nOf(t.value))) : nOf(t.value); t.value = String(v[t.dataset.k]).replace('.', ','); keep(); } const dt = t.dataset.date, later = f => { const go2 = () => setTimeout(() => t.isConnected && f(), 250); if (document.activeElement === t) t.onblur = go2; else go2(); }, inS = f => later(() => $('#app').classList.contains('open') && f()), re = () => t.dataset.ad ? null : inS(() => redo(dt));
  if (t.id === 'd-time' && t.value) { const g = P.day(dt, store).gym; if (g) patch(dt, { gym: { ...P.bare(g), time: t.value } }, 'Uhrzeit gespeichert.'); re(); }
  if (t.id === 'b-from' || t.id === 'b-to') { const a = $('#b-from').value, b = $('#b-to').value, o = P.day(dt, store).ball; if (a) { let e = b; if (t.id === 'b-from' && o) e = P.clock(P.mins(a) + P.ballEnd(o) - P.mins(o[0])); patch(dt, { ball: e && P.mins(e) > P.mins(a) ? [a, e] : [a] }, 'Basketball gespeichert.'); const E = $('#b-to'); if (E) E.value = P.clock(P.ballEnd(P.day(dt, store).ball)); } re(); }
  if (t.id === 'm-meet' && t.value) { setS('meet', t.dataset.id, t.value); toast('Treffpunkt gespeichert.'); later(() => reMd({ dataset: { id: t.dataset.id } })); }
  if (t.id === 'd-study') { patch(dt, { study: t.value || null }, 'Lernzeit gespeichert.'); if (t.dataset.ad) inS(() => adviceSheet('study', dt)); re(); }
  if (t.id === 'd-school') { patch(dt, { school: t.value || null }, 'Schulzeit gespeichert.'); re(); }
  if ((t.id === 'n-bed' || t.id === 'n-wake') && t.value) { patch(t.id === 'n-bed' ? dt : P.add(dt, 1), t.id === 'n-bed' ? { bed: t.value } : { wake: t.value }, 'Schlafzeit gespeichert.'); inS(() => nightSheet(dt)); }
  if (/^s-(w\d|free)$/.test(t.id) && t.value) { setS('sleep', t.id.slice(2), t.value); later(refresh); toast('Aufstehzeit gespeichert.'); } });
document.addEventListener('submit', e => { e.preventDefault(); });
document.addEventListener('touchstart', () => {}, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && gm) return closeGame(); if (e.key === 'Enter' && e.target.dataset.k) e.target.blur(); if (e.key === 'Escape' && $('#app').classList.contains('open')) { if (!back()) close(); } else if (e.key === 'Escape' && dv) closeDay(); if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.tagName !== 'INPUT') { const d = e.key === 'ArrowRight' ? 1 : -1; if (W && !$('#wo').hidden && $('#rest').hidden) slide(Math.max(0, W.idx + d)); else if (tab === 'woche') { const i = [...document.querySelectorAll('.strip button')].findIndex(x => x.classList.contains('sel')); toDay(Math.max(0, Math.min(6, i + d))); } } });
let seen = today(); document.addEventListener('visibilitychange', () => { if (document.hidden) return music(false); if (needPlan()) return; if (opts.mus) music(true); if (W && W.rest) restTick(); if (seen !== today()) { seen = today(); if (!W) go(tab); } flushSoon(50); });
let rz = innerWidth; addEventListener('resize', () => { if (innerWidth === rz) return; rz = innerWidth; if (W && $('#track')) $('#track').scrollLeft = W.idx * $('#track').clientWidth; });

derive();
function nightFix() { // alte Version: „heute“ vor dem Start landete auf der Nacht nach dem ersten Tag
  const s = store.settings, b = P.START, v = P.add(b, -1), a = P.add(b, 1), D1 = s.day || {}; if (!docs.settings || s.nfix || night() > v) return;
  let n = { ...s, nfix: 1 }; if (D1[b] && D1[b].bed) { n = P.patchDay(n, v, { bed: D1[b].bed }); n = P.patchDay(n, b, { bed: null }); if (D1[a] && D1[a].wake) { n = P.patchDay(n, b, { wake: D1[a].wake }); n = P.patchDay(n, a, { wake: null }); } } save('settings', n);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !needPlan() && tidy() && $('#wo').hidden && !$('#app').classList.contains('open')) refresh(); });
const boot = d => { nightFix(); if (!needPlan()) tidy(); if (needPlan()) return welcome(); awT = setTimeout(awCheck, 2500); go(d && V[d.tab] ? d.tab : 'heute'); if (W && cur() && !cur().end) openWo(); else W = null; };
const hot = window.claude && claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ tab }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
connect();
if (WEB && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
document.addEventListener('input', e => { if (e.target.id === 'dy-t') dyRead(); if (e.target.id === 'm-loc') locRead(); });
setInterval(() => { const q = $('#dayv .dvn'); if (q && dv && !document.hidden) { const d = P.day(dv, store); q.textContent = dayNext(d, dayItems(d)).replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c)); } const lc = $('#lesc'); if (lc && !document.hidden) { const h = lesCard(); if (lc.dataset.h !== h) { lc.innerHTML = h; lc.dataset.h = h; } } const b = $('#bedc'); if (b && !document.hidden) { const h = bedCard(); if (b.innerHTML.slice(0, 400) !== h.slice(0, 400) || !h) b.innerHTML = h; } }, 30000);
/* Plus und Minus gedrückt halten zählt schnell weiter */
let hp, hr; const hstop2 = () => { clearTimeout(hp); clearInterval(hr); };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a=step]'); hstop2(); if (!b || b.dataset.a !== 'step') return; hp = setTimeout(() => { hr = setInterval(() => { if (!b.isConnected) return hstop2(); bump(b); tick('soft'); }, 110); }, 420); });
for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'scroll', 'blur']) addEventListener(n, hstop2, true);
}
