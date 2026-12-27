// Trainingsplan: reine Logik, ohne Oberfläche. Läuft im Browser und in Node.
(function (root) {
  const pad = n => String(n).padStart(2, '0');
  const parse = d => { const [y, m, t] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, t)); };
  const fmt = x => x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate());
  const add = (d, n) => { const x = parse(d); x.setUTCDate(x.getUTCDate() + n); return fmt(x); };
  const dow = d => (parse(d).getUTCDay() + 6) % 7; // 0 = Montag
  const monday = d => add(d, -dow(d));
  const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const START = '2026-12-28', END5 = '2027-01-31', LAST = '2027-04-04';

  // t: kg = Gewicht + Wdh., body = nur Wdh., time = Sekunden + optional Gewicht. f: Faktor fürs bewegte Gewicht
  const EX = {
    box: { n: 'Box Jumps', s: 'niedrige Box, runtersteigen', t: 'body', rest: 90, m: 'Sprungkraft', tips: ['Niedrige Box wählen', 'Weich und leise landen', 'Knie bleiben stabil', 'Runtersteigen, nicht springen'] },
    goblet: { n: 'Goblet Squat', img: 'goblet', mi: 'goblet', t: 'kg', step: 1, rest: 90, m: 'Oberschenkel, Po', tips: ['Gerader Rücken', 'Brust hoch', 'Knie nach außen', 'Kontrolliert runter'] },
    bulgarian: { n: 'Bulgarian Split Squat', s: 'pro Seite', img: 'bulgarian', mi: 'goblet', t: 'kg', step: 1, f: 2, rest: 90, m: 'Oberschenkel, Po', tips: ['Hinterer Fuß auf Bank', 'Rumpf stabil, leicht vorbeugen', 'Knie bleibt stabil', 'Volle Kontrolle'] },
    hipthrust: { n: 'Hip Thrust', s: 'Schultern auf der Bank', t: 'kg', step: 2.5, rest: 90, m: 'Po, Beinrückseite', tips: ['Schulterblätter auf der Bank', 'Hüfte ganz strecken', 'Oben Po kurz anspannen', 'Kein Hohlkreuz'] },
    waden: { n: 'Wadenheben', s: 'Maschine', img: 'waden', mi: 'waden', t: 'kg', step: 2.5, rest: 60, m: 'Waden', tips: ['Voller Bewegungsradius', 'Langsam ablassen', 'Oben kurz anspannen', 'Stabiler Stand'] },
    beinbeuger: { n: 'Beinbeuger', s: 'Maschine', t: 'kg', step: 2.5, rest: 60, m: 'Beinrückseite', tips: ['Rücken am Polster', 'Kontrolliert beugen', 'Kurz anspannen', 'Langsam zurück'] },
    plank: { n: 'Plank', img: 'plankc', mi: 'plankc', t: 'time', step: 2.5, rest: 60, m: 'Bauch, Rumpf', tips: ['Gerader Körper', 'Bauch und Po anspannen', 'Nicht ins Hohlkreuz fallen', 'Ruhig und stabil halten'] },
    beinpresse: { n: 'Beinpresse', s: 'Maschine', img: 'beinpresse', mi: 'goblet', t: 'kg', step: 5, rest: 90, m: 'Oberschenkel, Po', tips: ['Rücken komplett am Polster', 'Füße schulterbreit', 'Kontrolliert wegdrücken', 'Knie nicht komplett strecken'] },
    kurzhantel: { n: 'Kurzhantel\u00addrücken', s: 'Gewicht pro Hantel', img: 'kurzhantel', mi: 'kurzhantel', t: 'kg', step: 1, f: 2, rest: 90, m: 'Brust, Schultern', tips: ['Schulterblätter hinten, unten', 'Hanteln kontrolliert hoch', 'Leichte Kurve, nicht gerade', 'Langsam ablassen'] },
    rudern: { n: 'Rudern', s: 'Maschine', img: 'rudern', mi: 'rudern', t: 'kg', step: 2.5, rest: 90, m: 'Rücken', tips: ['Aufrechter Rücken', 'Schultern nach hinten ziehen', 'Ellbogen nah am Körper', 'Kontrollierte Bewegung'] },
    schulter: { n: 'Schulter\u00addrücken', s: 'Maschine', img: 'schulter', mi: 'schulter', t: 'kg', step: 2.5, rest: 60, m: 'Schultern', tips: ['Rücken am Polster', 'Kontrolliert hochdrücken', 'Ellbogen nicht sperren', 'Langsam ablassen'] },
    butterfly: { n: 'Reverse Butterfly', s: 'Maschine', img: 'butterfly', mi: 'butterfly', t: 'kg', step: 2.5, rest: 60, m: 'Hintere Schulter', tips: ['Brust an das Polster', 'Arme leicht gebeugt', 'Schultern nach hinten', 'Sauber bewegen'] },
    bizeps: { n: 'Bizeps Curl', s: 'Maschine', img: 'bizeps', mi: 'bizeps', t: 'kg', step: 2.5, rest: 60, m: 'Bizeps', tips: ['Oberarme am Polster', 'Ruhige Bewegung', 'Oben kurz anspannen', 'Langsam ablassen'] },
    trizeps: { n: 'Trizeps Pushdown', s: 'Kabelzug', img: 'trizeps', mi: 'trizeps', t: 'kg', step: 2.5, rest: 60, m: 'Trizeps', tips: ['Ellbogen am Körper', 'Nur Unterarm bewegen', 'Unten kurz anspannen', 'Kontrolliert hochlassen'] },
    latzug: { n: 'Latzug', s: 'Maschine', img: 'latzug', mi: 'latzug', t: 'kg', step: 2.5, rest: 90, m: 'Rücken', tips: ['Aufrechter Oberkörper', 'Stange zur oberen Brust', 'Schulterblätter nach unten', 'Kontrolliert hochlassen'] },
    brustpresse: { n: 'Brustpresse', s: 'Maschine', img: 'brustpresse', mi: 'brustpresse', t: 'kg', step: 2.5, rest: 90, m: 'Brust', tips: ['Rücken am Polster', 'Griffe auf Brusthöhe', 'Kontrolliert nach vorne', 'Langsam zurück'] },
  };
  const G = {
    A: { look: 'A', n: 'Gym A', t: 'Beine', min: 60, warm: ['5 Min. locker Rad oder Laufband', 'Hüfte mobil machen', 'Knie locker beugen', 'Sprunggelenk kreisen'], ex: [['box', 3, 4], ['goblet', 3, 10], ['bulgarian', 2, 8], ['hipthrust', 3, 10], ['waden', 2, 12], ['beinbeuger', 3, 10], ['plank', 2, 30, 45], ['beinpresse', 3, 10]] },
    B: { look: 'B', n: 'Gym B', t: 'Oberkörper', min: 45, warm: ['5 Min. Rudern oder Ergometer', 'Schultern kreisen', 'Arme lockern'], ex: [['kurzhantel', 3, 8, 10], ['rudern', 3, 10], ['schulter', 2, 10], ['butterfly', 2, 12], ['bizeps', 2, 12], ['trizeps', 2, 12]] },
    C: { look: 'C', n: 'Gym C', t: 'Ganzkörper', min: 60, warm: ['5 bis 10 Min. Cardio', 'Hüfte mobil machen', 'Schultern kreisen', 'Sprunggelenk kreisen'], ex: [['latzug', 3, 8, 12], ['bizeps', 3, 10, 12], ['beinpresse', 3, 10, 12], ['brustpresse', 3, 10, 12], ['schulter', 2, 10], ['waden', 3, 12, 15], ['plank', 3, 30, 45]] },
    B1: { look: 'B', n: 'Gym B Teil 1', t: 'Drücken', min: 30, pick: ['kurzhantel', 'schulter', 'trizeps'], of: 'B' },
    B2: { look: 'B', n: 'Gym B Teil 2', t: 'Ziehen', min: 30, pick: ['rudern', 'butterfly', 'bizeps'], of: 'B' },
    TA: { look: 'A', n: 'Testwoche', t: 'Beine kurz', min: 30, pick: ['goblet', 'bulgarian', 'beinbeuger'], of: 'A' },
    TB: { look: 'B', n: 'Testwoche', t: 'Ober\u00adkörper kurz', min: 25, pick: ['kurzhantel', 'rudern'], of: 'B' },
  };
  for (const g of Object.values(G)) if (g.of) { g.warm = G[g.of].warm; g.ex = g.pick.map(id => G[g.of].ex.find(e => e[0] === id)); }

  // Persönliche Zeiten stehen nicht im Code, sie kommen über load() dazu
  let C; const load = c => { C = { school: [], ball: {}, slots: ['17:00', '18:00', '16:15', '16:00', '16:15'], weeks: {}, days: {}, matches: [], trip: null, ...(c || {}) }; };
  load();
  const tripWeek = mon => !!C.trip && mon >= monday(C.trip.from) && mon <= monday(C.trip.until);

  function matches(store) {
    const m = {}; C.matches.forEach(x => m[x.id] = x);
    for (const x of Object.values(store.matches || {})) { if (x.del) delete m[x.id]; else m[x.id] = x; }
    return Object.values(m).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }

  function items(kind, date, o = {}) {
    return G[kind].ex.filter(e => !(e[0] === 'box' && (o.noBox || o.tired))).map(([id, sets, lo, hi]) => {
      if (G[kind].look === 'A' && id !== 'box' && date <= '2027-01-10') sets = Math.min(sets, 2);
      if (o.light) sets = Math.min(sets, 2);
      if (o.tired) sets = Math.max(1, sets - 1);
      return { id, sets, lo, hi: hi || lo };
    });
  }

  const slot = (date, hol) => hol || dow(date) > 4 ? '11:00' : C.slots[dow(date)];
  const between = (d, a, b) => d >= a && d <= b;

  function week(mon, store) {
    const s = store.settings || {}, ms = matches(store), test = !!(s.test || {})[mon];
    const days = Array.from({ length: 7 }, (_, i) => ({ date: add(mon, i), i, school: null, ball: null, gym: null, match: null, notes: [], learn: null, measure: false }));
    days.forEach(d => d.match = ms.find(m => m.date === d.date) || null);
    const mdays = days.filter(d => d.match), wkd = !!(days[5].match || days[6].match), own = C.weeks[mon], hol = !!own;
    const G_ = (i, kind, time) => { days[i].gym = { kind, time, from: days[i].date }; };
    if (mon < START) return finish();

    if (hol) {
      for (const [i, [kind, time]] of Object.entries(own.gym || {})) G_(+i, kind, time);
      for (const [i, t] of Object.entries(own.ball || {})) days[i].ball = t;
      for (const [i, t] of Object.entries(own.learn || {})) days[i].learn = t;
      for (const [i, t] of Object.entries(own.notes || {})) days[i].notes.push(t);
    } else {
      C.school.forEach((t, i) => days[i].school = t);
      for (const [i, t] of Object.entries(C.ball)) days[i].ball = t;
      if (mdays.length >= 2) G_(1, test ? 'TB' : 'B', '18:00');
      else {
        const wed = !!days[2].match;
        G_(1, test ? (wed ? 'TB' : 'TA') : (wed ? 'B' : 'A'), '18:00');
        if (!wed) G_(3, test ? 'TB' : 'B', '16:00');
        if (!test && !wkd) G_(6, 'C', '11:00');
        if (canExtra(mon, store) && (s.extra || {})[mon]) { G_(2, 'B1', '16:15'); G_(3, 'B2', '16:00'); }
      }
      if (test) days[6].learn = 'Lernen';
    }

    days.forEach(d => { d.exam = C.days[d.date] || null; });
    // Reise: 'ja' = weg, 'nein' = normaler Plan, offen = Gym-Pause eingeplant
    if (C.trip && s.trip !== 'nein') {
      for (const d of days) {
        if (between(d.date, C.trip.from, C.trip.to)) {
          d.gym = null; d.pause = s.trip === 'ja' ? C.trip.name : 'Gym-Pause';
          if (s.trip === 'ja') { d.school = d.ball = d.learn = null; }
        } else if (between(d.date, C.trip.to, C.trip.until)) d.gym = null;
        if (d.date === C.trip.light && !d.match) { G_(d.i, 'B', '16:00'); d.gym.light = true; }
      }
    }
    days.forEach(d => { if (d.match) { d.ball = null; d.gym = null; } if (d.date === '2026-12-30' || d.date === END5) d.measure = true; });
    if (days[6].date === END5 && days[6].gym) days[6].gym.time = '11:30';

    // verschobene Gym-Tage
    for (const d of days.slice()) {
      const to = (s.moves || {})[d.date]; if (!to || !d.gym || d.gym.from !== d.date) continue;
      const t = days.find(x => x.date === to);
      if (t && !t.gym && !t.match && !t.pause) { t.gym = { ...d.gym, time: slot(t.date, hol), moved: true }; d.gym = null; }
    }
    return finish();

    function finish() {
      for (const d of days) {
        const mode = (s.tired || {})[d.date];
        if (d.gym) {
          const g = d.gym;
          if ((s.times || {})[d.date]) g.time = s.times[d.date];
          g.noBox = mdays.length > 0; g.tired = mode === 'light';
          g.items = items(g.kind, d.date, g); g.min = G[g.kind].min;
          if (mode === 'rest') { d.skipped = g; d.gym = null; }
        }
        d.free = !d.gym && !d.ball && !d.match;
      }
      return { mon, days, test, matches: mdays.map(d => d.match), hol, nr: diff(START, mon) / 7 + 1 };
    }
  }

  function canExtra(mon, store) {
    const s = store.settings || {};
    if (mon <= START || (s.test || {})[mon]) return false;
    if (s.trip !== 'nein' && tripWeek(mon)) return false;
    if (Object.keys(s.tired || {}).some(d => s.tired[d] && monday(d) === mon)) return false;
    return !matches(store).some(m => monday(m.date) === mon);
  }

  const day = (date, store) => week(monday(date), store).days[dow(date)];

  // Mögliche Zieltage für einen Gym-Tag (from = ursprünglicher Tag)
  function targets(cur, store, today) {
    const w = week(monday(cur), store), src = w.days[dow(cur)]; if (!src.gym) return [];
    const from = src.gym.from, wkd = w.days[5].match || w.days[6].match;
    return w.days.filter(d => {
      if (d.date === cur || d.date < today || d.gym || d.match || d.pause || d.skipped) return false;
      if (wkd && d.i > 4) return false;
      const next = day(add(d.date, 1), store);
      if (next.match && G[src.gym.kind].look !== 'B') return false;
      const s = JSON.parse(JSON.stringify(store.settings || {})); s.moves = { ...s.moves, [from]: d.date === from ? null : d.date };
      return week(w.mon, { ...store, settings: s }).days.some(x => x.free);
    }).map(d => ({ date: d.date, best: !d.ball && !d.learn, ball: d.ball, time: slot(d.date, w.hol) }));
  }

  root.Plan = { EX, G, load, tripWeek, get trip() { return C.trip; }, START, END5, LAST, add, dow, monday, diff, matches, items, week, day, canExtra, targets };
})(typeof window === 'undefined' ? module.exports : window);
