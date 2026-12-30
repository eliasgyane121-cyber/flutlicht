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
    fliege: { n: 'Butterfly', s: 'Maschine', mi: 'brustpresse', t: 'kg', step: 2.5, rest: 60, m: 'Brust', tips: ['Rücken am Polster', 'Ellbogen leicht gebeugt', 'Arme vor der Brust schließen', 'Langsam wieder öffnen'] },
    hammer: { n: 'Hammer Curls', s: 'Gewicht pro Hantel', mi: 'bizeps', t: 'kg', step: 1, f: 2, rest: 60, m: 'Bizeps, Unterarm', tips: ['Daumen zeigen nach oben', 'Ellbogen bleiben am Körper', 'Kein Schwung holen', 'Langsam ablassen'] },
    seitheben: { n: 'Seitheben', s: 'Gewicht pro Hantel', bg: 'k-hantel', mi: 'schulter', t: 'kg', step: 1, f: 2, rest: 60, m: 'Seitliche Schulter', tips: ['Ellbogen leicht gebeugt', 'Nur bis Schulterhöhe heben', 'Kein Schwung holen', 'Langsam ablassen'] },
    crunch: { n: 'Crunches', s: 'auf der Matte', bg: 'k-hantel', mi: 'plankc', t: 'body', rest: 45, m: 'Bauch', tips: ['Füße aufstellen', 'Nur die Schultern anheben', 'Nicht am Kopf ziehen', 'Langsam ablegen'] },
    butterfly: { n: 'Reverse Butterfly', s: 'Maschine', img: 'butterfly', mi: 'butterfly', t: 'kg', step: 2.5, rest: 60, m: 'Hintere Schulter', tips: ['Brust an das Polster', 'Arme leicht gebeugt', 'Schultern nach hinten', 'Sauber bewegen'] },
    bizeps: { n: 'Bizeps Curl', s: 'Maschine', img: 'bizeps', mi: 'bizeps', t: 'kg', step: 2.5, rest: 60, m: 'Bizeps', tips: ['Oberarme am Polster', 'Ruhige Bewegung', 'Oben kurz anspannen', 'Langsam ablassen'] },
    trizeps: { n: 'Trizeps Pushdown', s: 'Kabelzug', img: 'trizeps', mi: 'trizeps', t: 'kg', step: 2.5, rest: 60, m: 'Trizeps', tips: ['Ellbogen am Körper', 'Nur Unterarm bewegen', 'Unten kurz anspannen', 'Kontrolliert hochlassen'] },
    latzug: { n: 'Latzug', s: 'Maschine', img: 'latzug', mi: 'latzug', t: 'kg', step: 2.5, rest: 90, m: 'Rücken', tips: ['Aufrechter Oberkörper', 'Stange zur oberen Brust', 'Schulterblätter nach unten', 'Kontrolliert hochlassen'] },
    brustpresse: { n: 'Brustpresse', s: 'Maschine', img: 'brustpresse', mi: 'brustpresse', t: 'kg', step: 2.5, rest: 90, m: 'Brust', tips: ['Rücken am Polster', 'Griffe auf Brusthöhe', 'Kontrolliert nach vorne', 'Langsam zurück'] },
    huefte: { n: 'Hüftbeuger dehnen', s: 'pro Seite', bg: 'stretch', t: 'time', nr: 1, rest: 10, m: 'Hüfte', tips: ['Ein Knie am Boden', 'Becken nach vorne schieben', 'Ruhig weiteratmen', 'Kein Schmerz, nur Zug'] },
    rueckseite: { n: 'Beinrückseite dehnen', s: 'pro Seite', bg: 'stretch', t: 'time', nr: 1, rest: 10, m: 'Beinrückseite', tips: ['Bein lang ausstrecken', 'Aus der Hüfte vorbeugen', 'Rücken bleibt lang', 'Nicht wippen'] },
    katze: { n: 'Katze und Kuh', s: 'langsam wechseln', bg: 'roller', t: 'body', rest: 10, m: 'Rücken', tips: ['Vierfüßlerstand', 'Rücken rund machen', 'Dann sanft durchhängen', 'Mit dem Atem bewegen'] },
    sprung: { n: 'Knie zur Wand', s: 'pro Seite', bg: 'roller', t: 'body', rest: 10, m: 'Sprunggelenk', tips: ['Fuß nah an die Wand', 'Knie nach vorne schieben', 'Ferse bleibt am Boden', 'Langsam zurück'] },
    brust: { n: 'Brust öffnen', s: 'am Türrahmen', bg: 'stretch', t: 'time', nr: 1, rest: 10, m: 'Brust, Schultern', tips: ['Unterarm an den Rahmen', 'Schritt nach vorne', 'Schulter bleibt tief', 'Ruhig atmen'] },
    kniebeuge: { n: 'Kniebeugen', s: 'ohne Gewicht', bg: 'floor', t: 'body', rest: 45, m: 'Oberschenkel, Po', tips: ['Füße schulterbreit', 'Brust hoch', 'Knie nach außen', 'Kontrolliert runter'] },
    liegestuetz: { n: 'Liegestütze', s: 'auch auf den Knien', bg: 'floor', t: 'body', rest: 45, m: 'Brust, Trizeps', tips: ['Körper bleibt gerade', 'Ellbogen schräg nach hinten', 'Langsam runter', 'Sauber hochdrücken'] },
    bruecke: { n: 'Glute Bridge', s: 'auf dem Rücken', bg: 'roller', t: 'body', rest: 45, m: 'Po, Beinrückseite', tips: ['Füße nah am Po', 'Hüfte ganz strecken', 'Oben kurz halten', 'Langsam ablassen'] },
    seitstuetz: { n: 'Seitstütz', s: 'pro Seite', bg: 'floor', t: 'time', nr: 1, rest: 30, m: 'Seitlicher Rumpf', tips: ['Ellbogen unter der Schulter', 'Hüfte bleibt oben', 'Körper in einer Linie', 'Ruhig atmen'] },
    n9090: { n: '90/90 Switches', s: 'im Wechsel', bg: 'k-rolle', t: 'body', rest: 20, m: 'Hüftrotation', tips: ['Hände hinten abstützen', 'Beide Knie zur Seite kippen', 'Fersen bleiben am Boden', 'Langsam wechseln'] },
    lungerock: { n: 'Lunge Rocks', s: 'pro Seite', bg: 'k-rolle', t: 'body', rest: 20, m: 'Hüftbeuger, Beinrückseite', tips: ['Hinteres Knie am Boden', 'Hüfte nach vorne schieben', 'Zurück, bis das vordere Bein lang ist', 'Rücken bleibt gerade'] },
    siderock: { n: 'Side Lunge Rocks', s: 'pro Seite', bg: 'k-rolle', t: 'body', rest: 20, m: 'Innenseite der Beine', tips: ['Ein Knie am Boden, Fuß zur Seite', 'Hüfte zum Fuß schieben', 'Knie zeigt Richtung Zehen', 'Ruhig hin und her'] },
    beinheben: { n: 'Leg Lifts', s: 'pro Seite, Bein gestreckt', bg: 'k-rolle', t: 'body', rest: 30, m: 'Hüftbeuger', tips: ['Aufrecht sitzen, Hände am Boden', 'Bein bleibt ganz gestreckt', 'Über die Flasche heben', 'Langsam ablegen'] },
    frosch: { n: 'Frog Stretch', s: 'pro Seite, ein Bein gestreckt', bg: 'k-rolle', t: 'body', rest: 20, m: 'Innenseite der Beine', tips: ['Hände und ein Knie am Boden', 'Anderes Bein zur Seite strecken', 'Hüfte langsam nach hinten', 'Nur Zug, kein Schmerz'] },
    taube: { n: 'Pigeon Stretch', s: 'pro Seite, kleine Bewegungen', bg: 'k-rolle', t: 'body', rest: 20, m: 'Po, Hüfte', tips: ['Vorderes Bein angewinkelt ablegen', 'Hinteres Bein lang', 'Oberkörper langsam vor und zurück', 'Bei Knieschmerz stoppen'] },
    uhr: { n: 'Clock Stretch', s: 'pro Seite', bg: 'k-rolle', t: 'body', rest: 20, m: 'Hüfte rundum', tips: ['Ein Knie am Boden', 'Fuß wandert von 12 bis 3 Uhr', 'Jedes Mal in die Dehnung schieben', 'Oberkörper bleibt aufrecht'] },
    superman: { n: 'Superman', s: 'auf dem Bauch', bg: 'k-rolle', t: 'body', rest: 45, m: 'Unterer Rücken, Po', tips: ['Arme lang nach vorne', 'Arme und Beine leicht anheben', 'Oben kurz halten', 'Blick bleibt am Boden'] },
    handtuch: { n: 'Towel Extensions', s: 'auf dem Bauch, mit Handtuch', bg: 'k-rolle', t: 'body', rest: 45, m: 'Oberer Rücken', tips: ['Handtuch fest auseinanderziehen', 'Brust leicht anheben', 'Zur Brust ziehen, dann lang machen', 'Nacken bleibt locker'] },
    handtuch2: { n: 'Towel Extensions im Wechsel', s: 'mit Handtuch', bg: 'k-rolle', t: 'body', rest: 45, m: 'Oberer Rücken, Schultern', tips: ['Handtuch bleibt gespannt', 'Ein Arm lang, der andere zieht', 'Langsam die Seite wechseln', 'Nacken bleibt locker'] },
    pike: { n: 'Pike Push-ups', s: 'Hüfte hoch', bg: 'k-rolle', t: 'body', rest: 60, m: 'Schultern, Trizeps', tips: ['Hüfte weit nach oben', 'Kopf Richtung Boden', 'Ellbogen schräg nach hinten', 'Kräftig hochdrücken'] },
    taps: { n: 'Shoulder Taps', s: 'im Wechsel, beide Seiten zählen', bg: 'k-rolle', t: 'body', rest: 45, m: 'Rumpf, Schultern', tips: ['Hohe Plank, Füße etwas breiter', 'Hand tippt andere Schulter', 'Hüfte bleibt ruhig', 'Langsam wechseln'] },
  };
  const G = {
    A: { look: 'A', n: 'Gym A', t: 'Beine', min: 60, warm: ['5 Min. locker Rad oder Laufband', 'Hüfte mobil machen', 'Knie locker beugen', 'Sprunggelenk kreisen'], ex: [['box', 3, 4], ['goblet', 3, 10], ['bulgarian', 2, 8], ['hipthrust', 3, 10], ['waden', 2, 12], ['beinbeuger', 3, 10], ['plank', 2, 30, 45], ['beinpresse', 3, 10]] },
    B: { look: 'B', n: 'Gym B', t: 'Oberkörper', min: 45, warm: ['5 Min. Rudern oder Ergometer', 'Schultern kreisen', 'Arme lockern'], ex: [['fliege', 2, 12], ['rudern', 3, 10], ['schulter', 2, 10], ['bizeps', 2, 12], ['hammer', 2, 10, 12], ['trizeps', 2, 12], ['crunch', 2, 12, 15]] },
    C: { look: 'C', n: 'Gym C', t: 'Ganzkörper', min: 60, warm: ['5 bis 10 Min. Cardio', 'Hüfte mobil machen', 'Schultern kreisen', 'Sprunggelenk kreisen'], ex: [['box', 2, 4], ['hipthrust', 3, 10], ['latzug', 3, 8, 12], ['beinpresse', 3, 10, 12], ['brustpresse', 3, 10, 12], ['schulter', 2, 10], ['waden', 3, 12, 15], ['plank', 3, 30, 45]] },
    B1: { look: 'B', n: 'Gym B Teil 1', t: 'Brust, Schultern, Bauch', min: 30, pick: ['fliege', 'schulter', 'crunch'], of: 'B' },
    B2: { look: 'B', n: 'Gym B Teil 2', t: 'Rücken und Arme', min: 30, pick: ['rudern', 'bizeps', 'hammer', 'trizeps'], of: 'B' },
    TA: { look: 'A', n: 'Testwoche', t: 'Beine kurz', min: 30, pick: ['goblet', 'bulgarian', 'beinbeuger'], of: 'A' },
    TB: { look: 'B', n: 'Testwoche', t: 'Ober\u00adkörper kurz', min: 25, pick: ['fliege', 'rudern'], of: 'B' },
  };
  G.M = { look: 'M', soft: 1, n: 'Mobility', t: 'Mobility', min: 20, warm: ['Kurz locker bewegen', 'Matte bereitlegen', 'Ruhig atmen'], ex: [['n9090', 2, 8, 10], ['lungerock', 2, 8, 10], ['siderock', 2, 8, 12], ['beinheben', 2, 8, 12], ['frosch', 2, 10], ['taube', 2, 15], ['uhr', 2, 5]] };
  G.H = { look: 'H', soft: 1, n: 'Zuhause', t: 'Home\u00adworkout', min: 25, warm: ['2 Min. auf der Stelle gehen', 'Schultern und Handgelenke kreisen', 'Handtuch bereitlegen'], ex: [['superman', 2, 10], ['handtuch', 2, 10], ['handtuch2', 2, 10], ['liegestuetz', 2, 10], ['pike', 2, 8], ['taps', 2, 16]] };
  const SHORT = { A: ['goblet', 'bulgarian', 'hipthrust'], B: ['fliege', 'rudern', 'schulter'], C: ['latzug', 'beinpresse', 'brustpresse'], M: ['n9090', 'lungerock', 'siderock'] };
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
    return G[kind].ex.filter(e => !(e[0] === 'box' && (o.noBox || o.tired || o.short)) && !(o.short && SHORT[kind] && !SHORT[kind].includes(e[0]))).map(([id, sets, lo, hi]) => {
      if (G[kind].look === 'A' && id !== 'box' && date <= '2027-01-10') sets = Math.min(sets, 2);
      if (o.light) sets = Math.min(sets, 2);
      if (o.tired) sets = Math.max(1, sets - 1);
      if (!o.light && !o.tired) return { id, sets: 2, max: 3, lo, hi: hi || lo }; // 2 bis 3 Sätze, entschieden wird im Training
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
        if (!wed) G_(3, test ? 'TB' : 'B', C.slots[3]);
        if (!test && !wkd) G_(6, 'C', '11:00');
        if (canExtra(mon, store) && (s.extra || {})[mon]) { G_(2, 'B1', '16:15'); G_(3, 'B2', C.slots[3]); }
      }
      if (test) days[6].learn = 'Lernen';
    }

    days.forEach(d => { d.exam = [C.days[d.date], ...Object.values(s.exams || {}).filter(x => x && x.date === d.date).map(x => x.subj)].filter(Boolean).join(', ') || null; });
    // Reise: 'ja' = weg, 'nein' = normaler Plan, offen = Gym-Pause eingeplant
    if (C.trip && s.trip !== 'nein') {
      for (const d of days) {
        if (between(d.date, C.trip.from, C.trip.to)) {
          d.gym = null; d.pause = s.trip === 'ja' ? C.trip.name : 'Gym-Pause';
          if (s.trip === 'ja') { d.school = d.ball = d.learn = null; }
        } else if (between(d.date, C.trip.to, C.trip.until)) d.gym = null;
        if (d.date === C.trip.light && !d.match) { G_(d.i, 'B', slot(d.date, false)); d.gym.light = true; }
      }
    }
    days.forEach(d => { if (d.match) { d.ball = null; d.gym = null; } });
    if (days[6].date === END5 && days[6].gym) days[6].gym.time = '11:30';

    // verschobene Gym-Tage
    for (const d of days.slice()) {
      const to = (s.moves || {})[d.date]; if (!to || !d.gym || d.gym.from !== d.date) continue;
      const t = days.find(x => x.date === to);
      if (t && !t.gym && !t.match && !t.pause) { t.gym = { ...d.gym, time: slot(t.date, hol), moved: true }; d.gym = null; }
    }
    // Eigene Änderungen gewinnen immer
    for (const d of days) {
      if ((s.hol || {})[mon]) d.school = null;
      const o = (s.day || {})[d.date]; if (!o) continue;
      if ('gym' in o) d.gym = o.gym ? { ...o.gym, from: d.date, own: true } : null;
      if ('ball' in o) d.ball = o.ball;
      if ('school' in o) d.school = o.school;
      if (o.study) d.study = o.study;
      if (o.learn) d.learn = o.learn;
      d.act = o.act || null; d.status = o.st || null; d.note = o.note || '';
    }
    return finish();

    function finish() {
      for (const d of days) {
        const mode = (s.tired || {})[d.date];
        if (d.gym) {
          const g = d.gym;
          if ((s.times || {})[d.date] && !g.own) g.time = s.times[d.date];
          g.noBox = mdays.length > 0; g.tired = mode === 'light'; g.short = mode === 'short';
          g.items = items(g.kind, d.date, g); g.min = g.short ? 30 : G[g.kind].min;
          if (mode === 'rest') { d.skipped = g; d.gym = null; }
        }
        d.free = (!d.gym || !!G[d.gym.kind].soft) && !d.ball && !d.match;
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

  /* ---------- Zeiten ---------- */
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const clock = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  const ballEnd = b => b[1] ? mins(b[1]) : mins(b[0]) + 90;

  // Hinweise zu einem Tag. Sie verbieten nichts, die Entscheidung bleibt beim Nutzer
  function warnings(date, store) {
    const w = week(monday(date), store), d = w.days[dow(date)], out = [], g = d.gym; if (!g) return out;
    const a = mins(g.time), e = a + g.min, soft = G[g.kind].soft;
    if (d.school && a < mins(d.school)) out.push('Gym beginnt vor Schulschluss (' + d.school + ')');
    if (d.ball && a < ballEnd(d.ball) && e > mins(d.ball[0])) out.push('Gym überschneidet sich mit Basketball (' + d.ball[0] + ')');
    if (soft) return out;
    if (d.match) out.push('Am Matchtag besser kein Gym');
    else if (G[g.kind].look !== 'B' && day(add(date, 1), store).match) out.push('Morgen ist Match, deine Beine brauchen Ruhe');
    if (!w.days.some(x => x.free)) out.push('Diese Woche bleibt kein freier Tag');
    return out;
  }

  // Tag gezielt ändern, ohne andere Einstellungen zu verlieren
  const patchDay = (s, date, o) => ({ ...s, day: { ...s.day, [date]: { ...(s.day || {})[date], ...o } } });
  const bare = g => ({ kind: g.kind, time: g.time, ...(g.light ? { light: true } : {}) });
  function move(store, from, to) {
    const a = day(from, store).gym, b = day(to, store), hol = d => !d.school; if (!a || from === to) return store.settings || {};
    let s = patchDay(store.settings || {}, to, { gym: { ...bare(a), time: hol(b) ? '11:00' : slot(to, false) }, act: null });
    s = patchDay(s, from, { gym: b.gym ? { ...bare(b.gym), time: a.time } : null });
    return { ...s, tired: { ...s.tired, [from]: null, [to]: null } };
  }
  function targets(from, store, today) {
    const m0 = monday(from), list = []; let d = today > m0 ? today : m0; if (d < START) d = START;
    for (const end = add(from, 7); d <= end; d = add(d, 1)) if (d !== from) list.push(d);
    return list.map(date => {
      const x = day(date, store), s = { ...store, settings: move(store, from, date) }, warn = warnings(date, s);
      return { date, swap: x.gym ? x.gym.kind : null, ball: x.ball, match: x.match, pause: x.pause, time: day(date, s).gym ? day(date, s).gym.time : null, warn, best: !x.gym && !x.match && !x.ball && !x.pause && !x.learn && !warn.length };
    });
  }

  /* ---------- Stundenplan ---------- */
  // Woche Q1 oder Q2: einmal gewählt, danach abwechselnd
  function qOf(date, s) {
    const m = monday(date), Q = { ...C.q, ...(s || {}).q }, K = Object.keys(Q).filter(k => Q[k]).sort(); if (!K.length) return 0;
    const k = K.filter(x => x <= m).pop() || K[0]; return Math.abs(Math.round(diff(k, m) / 7)) % 2 ? 3 - Q[k] : Q[k];
  }
  function lessons(d, store) { // Stunden eines Tages, mit Lücken
    const L = (C.tt || [])[d.i]; if (!L || !d.school) return []; const q = qOf(d.date, store.settings), X = [];
    for (const [a, b, n, r, w] of L) {
      if (w && q && w !== q) continue; if (mins(a) >= mins(d.school)) continue;
      const p = X[X.length - 1]; if (p && p.a === a) { p.n += ' oder ' + n; p.r = ''; p.q = ''; continue; }
      if (p && mins(a) - mins(p.b) > 30) X.push({ a: p.b, b: a, n: mins(p.b) < 780 && mins(a) > 780 ? (mins(a) - mins(p.b) > 80 ? 'Lange Mittagspause' : 'Mittagspause') : 'Freistunde', gap: true });
      X.push({ a, b, n, r: r || '', q: w && !q ? 'nur Q' + w : '' });
    }
    return X;
  }
  const hasQ = () => (C.tt || []).some(L => L.some(x => x[4])), subjects = () => [...new Set((C.tt || []).flat().map(x => x[2]))];
  // Startet die Schule später, darf der Wecker später gehen. Bei unklarer Woche zählt der frühe Beginn
  function wakeFor(d, store) {
    const s = store.settings || {}, c = sleepCfg(s), own = c['w' + d.i]; if (own || !c.auto || !C.tt) return mins(own || c.school);
    const L = lessons(d, store)[0], f = Math.min(...C.tt.flat().map(x => mins(x[0]))); return mins(c.school) + (L ? Math.max(0, Math.floor((mins(L.a) - f) / 5) * 5) : 0);
  }
  /* ---------- Schlaf ---------- */
  const sleepCfg = s => ({ goal: 8.5, school: '06:30', free: '08:00', ...((s || {}).sleep || {}) });
  function sleep(date, store) {
    const s = store.settings || {}, c = sleepCfg(s), next = add(date, 1), d = day(date, store), n = day(next, store), o = (s.day || {})[date] || {}, on = (s.day || {})[next] || {}, why = [];
    let wake = n.school ? wakeFor(n, store) : mins(c.free);
    if (!n.school) { const f = [n.match && Math.min(mins(n.match.time) - 210, mins(matchday(n.match, s)[0].t) - 45), n.gym && mins(n.gym.time) - 90, n.ball && mins(n.ball[0]) - 120].filter(x => x !== null && x !== undefined && x !== false); if (f.length && Math.min(...f) < wake) { wake = Math.max(300, Math.min(...f)); why.push(n.match ? 'Morgen ist Match, steh rechtzeitig auf.' : 'Morgen startest du früh.'); } }
    if (on.wake) wake = mins(on.wake);
    const want = wake + 1440 - c.goal * 60; let early = 0, cause = '';
    const late = (m, t) => { if (m > early) { early = m; cause = t; } };
    if (d.gym) late(mins(d.gym.time) + d.gym.min + 75, 'Gym bis ' + clock(mins(d.gym.time) + d.gym.min) + ', danach essen und runterkommen.');
    if (d.ball) late(ballEnd(d.ball) + 75, 'Basketball bis ' + clock(ballEnd(d.ball)) + ', danach essen und runterkommen.');
    if (d.match) late(mins(d.match.time) + (isHome(d.match) ? 210 : 270), 'Nach dem Match brauchst du Zeit zum Runterkommen.');
    if (d.study) late((mins(d.study) < 300 ? 1440 : 0) + mins(d.study) + 30, 'Lernen bis ' + d.study + ', danach 30 Min. abschalten.');
    let bed = Math.max(want, early); if (early > want) why.unshift(cause);
    if (o.bed) { bed = mins(o.bed); if (bed < 900) bed += 1440; }
    const h = (wake + 1440 - bed) / 60;
    return { date, bed: clock(bed), wake: clock(wake), bedM: bed, wakeM: wake + 1440, hours: Math.round(h * 100) / 100, ok: h >= 8, why, own: !!(o.bed || on.wake), next: n };
  }

  /* ---------- Vorschläge je nach Tagesstatus ---------- */
  function advise(date, st, store, today, x = {}) {
    const d = day(date, store), g = d.gym && !G[d.gym.kind].soft ? d.gym : null, out = [], A = (id, t, s, o) => out.push({ id, t, s, ...o });
    const T = g ? targets(date, store, today) : [], to = T.find(t => t.best && t.date > date) || T.find(t => t.best) || T.find(t => !t.swap && !t.match && !t.pause && !t.warn.length && t.date > date);
    const light = () => A('light', 'Leichter trainieren', 'Ein Satz weniger pro Übung, keine Box Jumps'), short = () => g && SHORT[g.kind] && A('short', 'Kurz trainieren', 'Nur 3 Hauptübungen, etwa 30 Min.');
    const mv = () => to && A('move', 'Verschieben', 'move', { to: to.date, time: to.time, ball: to.ball }), rec = () => A('recovery', 'Recovery-Tag', g ? 'Kein Gym, dafür Spaziergang, Rolle und Schlaf' : 'Spaziergang, Rolle und früher schlafen'), mob = () => A('M', 'Mobility', '20 Min. Hüfte und Beine locker machen'), off = () => g && A('off', 'Gym auslassen', 'Der Rest vom Tag bleibt wie geplant');
    // Heute nur dehnen, das geplante Gym rückt auf einen freien Tag
    const free = T.filter(t => !t.swap && !t.match && !t.pause && t.date > date), tm = free.find(t => t.best) || free.find(t => !t.warn.length), mm = () => { if (!g) return mob(); if (tm) A('mm', 'Heute nur Mobility', 'mm', { to: tm.date, time: tm.time }); A('M', tm ? 'Mobility ohne Nachholen' : 'Heute nur Mobility', G[g.kind].n + ' fällt diese Woche aus'); };
    if (st === 'tired') { if (x.mob) mm(); if (g) light(); if (g && !x.mob) mm(); rec(); mv(); if (!g && !x.mob) mob(); }
    if (st === 'study') { if (g) { short(); mv(); off(); } }
    if (st === 'match' && g) { off(); mv(); }
    if (st === 'ball' && g) { if (G[g.kind].look !== 'B') light(); mv(); off(); }
    if (st === 'recover') { rec(); mob(); mv(); }
    if (st === 'fit' && !g && canExtra(monday(date), store) && !(store.settings.extra || {})[monday(date)] && date <= add(monday(date), 2)) A('extra', '4. Gym-Tag', 'Gym B auf Mi und Do geteilt, nur diese Woche');
    if (st === 'notime') { mv(); short(); off(); }
    if (st === 'home') { A('H', 'Homeworkout', '25 Min. Rücken, Schultern und Rumpf'); mob(); }
    if (st === 'sore') {
      const L = g && G[g.kind].look, hit = g && (L === 'C' || (x.area === 'arme' && L === 'B') || (x.area === 'beine' && L === 'A') || x.area === 'ruecken');
      if (x.area === 'schmerz' || x.area === 'krank') { A('pause', 'Pause machen', 'Kein Gym, kein Basketball. Sag Eltern und Trainer Bescheid'); mv(); }
      else if (x.area) { if (x.mob) mm(); if (g && !hit) light(); rec(); mv(); if (x.area !== 'ruecken' && !x.mob) mob(); }
    }
    if (out[0]) out[0].best = true;
    return out;
  }

  // Matchday: alles rückwärts vom Anpfiff gerechnet
  // Heim und Wien: selbst zur Halle. Außerhalb: Treffpunkt und gemeinsam hin
  const atHome = m => /heim|home/i.test(m.loc || 'heim'), isHome = m => atHome(m) || (/wien|vienna/i.test(m.loc) && !/au(ß|ss)erhalb/i.test(m.loc));
  const way = (m, s) => (!atHome(m) ? (s.trv || {})[m.id] : null) ?? s.travel ?? 30;
  function matchday(m, s = {}) {
    const t0 = mins(m.time), home = isHome(m), tr = way(m, s), own = (s.meet || {})[m.id], go = home ? t0 - 60 - tr : own ? mins(own) : t0 - 120;
    return [[go - 60, go < 690 ? 'Gut frühstücken' : 'Essen', 'Nudeln, Reis oder Brot, dazu viel trinken'], [go - 20, 'Tasche packen', 'Schuhe, Trikot, Socken, Flasche, Handtuch'], home ? [go, 'Losfahren', tr + ' Min. Weg'] : [go, 'Treffpunkt', own ? 'Gemeinsam mit dem Team hinfahren' : 'Geschätzt, stell die Zeit unten ein'], [t0 - 60, home && !atHome(m) ? 'Treffpunkt in der Halle' : 'In der Halle sein', 'Umziehen und mit dem Team aufwärmen'], [t0, 'Anpfiff', 'Gegen ' + m.opp], [t0 + 105, 'Runterkommen', 'Trinken, essen, locker dehnen']].map(([t, b, x]) => ({ t: clock(t), b, s: x }));
  }
  // Beste Lerntage vor einer Prüfung: lieber ohne Match und Basketball
  function learnDays(date, store, today) {
    const L = []; for (let i = 1; i < 6; i++) { const d = add(date, -i); if (d >= today && d >= START) { const x = day(d, store); L.push({ d, v: (x.match ? 10 : 0) + (x.ball ? 2 : 0) + (x.gym ? 1 : 0) + i * .8 }); } }
    return L.sort((a, b) => a.v - b.v).slice(0, 3).map(x => x.d).sort();
  }
  // Match in einem Satz: Ergebnis, Spielstand und Punkte herauslesen
  function matchText(txt) {
    const N = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'], t = txt.toLowerCase(), sc = t.match(/(\d{2,3})\s*(?::|-|zu)\s*(\d{2,3})/), p = t.match(/(\d{1,2}|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)\s*(punkte?|pkt)/);
    const lost = /verloren|niederlage|(nicht|nix) gewonnen/.test(t), won = !lost && /gewonnen|sieg|gewinn/.test(t);
    return { res: won ? 1 : lost ? 0 : null, score: sc ? sc[1] + ':' + sc[2] : null, pts: p ? (N.indexOf(p[1]) > 0 ? N.indexOf(p[1]) : +p[1]) : null };
  }

  /* ---------- Freitext: erkennt typische Sätze, komplett auf dem Handy ---------- */
  function parseText(txt, today) {
    const t = ' ' + txt.toLowerCase().replace(/[!?,;]/g, ' ') + ' ', W = ['montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag', 'sonntag'], has = r => r.test(t), base = today < START ? START : today;
    const dayAt = [...t.matchAll(/(auf |von )?(?:am |den )?(übermorgen|morgen|heute|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)/g)].map(m => { const w = m[2]; let d = w === 'heute' ? today : w === 'morgen' ? add(today, 1) : w === 'übermorgen' ? add(today, 2) : null; if (!d) { d = base; while (dow(d) !== W.indexOf(w)) d = add(d, 1); } return { d: d < START ? START : d, auf: m[1] === 'auf ' }; });
    const times = [...t.matchAll(/(?:^|[^\d])([01]?\d|2[0-4])(?:[:.]([0-5]\d)(?!\d|\.)(?:\s*uhr)?|\s*uhr(?:\s*([0-5]\d))?)/g)].map(m => pad(+m[1] % 24) + ':' + (m[2] || m[3] || '00'));
    if (!times.length) { const m = t.match(/(?:um|bis|ab)\s+([01]?\d|2[0-4])\s/); if (m) times.push(pad(+m[1] % 24) + ':00'); }
    const MO = ['jän|jan', 'feb', 'mär', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'], dn = t.match(/(\d{1,2})\.\s?(1[0-2]|0?[1-9])\.(?!\d)/), dw = t.match(/(\d{1,2})\.\s?(jän|jan|feb|mär|apr|mai|jun|jul|aug|sep|okt|nov|dez)/); let dm = null;
    if (dn || dw) { const M = dn ? +dn[2] : MO.findIndex(x => x.split('|').includes(dw[2])) + 1, T = +(dn || dw)[1]; if (T > 0 && T < 32) { dm = today.slice(0, 4) + '-' + pad(M) + '-' + pad(T); if (dm < today) dm = (+today.slice(0, 4) + 1) + dm.slice(4); } }
    const to = dayAt.find(x => x.auf), src = dayAt.find(x => !x.auf) || (dm ? { d: dm } : null), date = src ? src.d : base, time = times[0], no = has(/fällt .*aus|fällt aus|ausgefallen|abgesagt|entfällt|\bkein(e|en)?\b|gestrichen/), R = (type, o) => ({ type, date, time, ...(dm ? { dm: true } : {}), ...o });
    if (has(/gewonnen|verloren|\d\s*(punkte|pkt)/)) return R('diary');
    if (has(/test(?!woche)|prüfung|schularbeit|klausur/) && !has(/lern/) && src && date > today) { const f = t.match(/mathe\w*|deutsch|englisch|physik|chemie|bio\w*|geschichte|geo\w*|franz\w*|latein|spanisch|italienisch|info\w*|religion|musik|wirtschaft|rechnungswesen/); return R('exam', { subj: f ? f[0][0].toUpperCase() + f[0].slice(1) : '' }); }
    const mob = has(/mobili|dehn|stretch/), tr = has(/müde|kaputt|erschöpft|platt|schwere? beine|beine .*schwer/), kind = mob ? 'M' : has(/\bgym a\b|\bbeine?(training)?\b|leg ?day/) ? 'A' : has(/\bgym b\b|oberkörper|\barme\b|\bbrust\b/) ? 'B' : has(/\bgym c\b|ganzkörper/) ? 'C' : null;
    const sh = t.match(/(halbe|eine|1|2|zwei|\d\d)\s*(stunden?|std|min\w*)?\s*(später|früher|nach hinten|nach vorne)/), gymW = has(/\bgym\b|krafttraining|workout/) || kind;
    if (sh && !time) { const n = sh[1] === 'halbe' ? 30 : /min/.test(sh[2] || '') ? +sh[1] || 0 : (sh[1] === 'zwei' || sh[1] === '2' ? 2 : +sh[1] > 9 ? +sh[1] / 60 : 1) * 60; if (n) return R('shift', { what: gymW ? 'gym' : 'ball', min: /früher|vorne/.test(sh[3]) ? -n : n }); }
    const past = has(/morgen/) ? {} : { date: base }; // „müde vom Donnerstag“ meint heute
    if (has(/krank|erkältet|fieber/)) return R('status', { st: 'sore', area: 'krank' });
    if (has(/schmerz|\btu(t|n) .*weh|verletz|muskelkater|cooked|beschwerd/)) return R('status', { st: 'sore', mob, ...past, area: has(/schmerz|weh|verletz/) ? null : has(/\barme?\b/) && has(/\bbeine?\b/) ? 'ruecken' : has(/arm|brust|schulter|bizeps|trizeps/) ? 'arme' : has(/bein|wade|knie|oberschenkel/) ? 'beine' : null });
    if (tr && !time && !to && (mob || !gymW || !no)) return R('status', { st: 'tired', mob, ...past });
    if (has(/keine zeit|schaff.* nicht|stress/)) return R('status', { st: 'notime' });
    if (has(/aufsteh|aufwach|wecker/) && time) return R('wake', src ? {} : { date: add(base, 1) });
    if (has(/schlafen|ins bett/) && time) return R('bed');
    if (has(/schulfrei|keine schule/)) return R('school', { time: null });
    if (has(/schule|unterricht/) && time) return R('school');
    if (has(/lern|test|prüfung|schularbeit|hausübung|hausaufgabe/)) return R('study');
    if (has(/match|spiel /) && !no) return R('match');
    if (has(/\bgym\b|krafttraining/)) { if (to) return R('move', { to: to.d }); if (no) return R('gymoff'); if (time) return R('gym', { kind }); return R('spont', { kind }); }
    if (kind && !no && !to && (mob || has(/trainier|machen|training|mach |lust|will /))) return time ? R('gym', { kind }) : R('spont', { kind });
    if (has(/basketball|training|bball/)) { if (no) return R('balloff'); if (time && !times[1] && has(/(bis|länger)/) && !has(/\bum\b|\bab\b/)) return R('ballend', { end: time }); if (time) return R('ball', { end: times[1] || null }); }
    if (has(/müde|kaputt|erschöpft|fertig/)) return R('status', { st: 'tired' });
    if (has(/zuhause|zu hause|daheim/)) return R('status', { st: 'home' });
    if (has(/erhol|pause|recovery|chillen/)) return R('status', { st: 'recover' });
    if (has(/\bfit\b|topfit|motiviert/)) return R('status', { st: 'fit' });
    return null;
  }

  root.Plan = { EX, G, load, tripWeek, get trip() { return C.trip; }, START, END5, LAST, add, dow, monday, diff, matches, items, week, day, canExtra, targets, move, warnings, advise, parseText, sleep, sleepCfg, patchDay, bare, slot, mins, clock, ballEnd, qOf, lessons, hasQ, subjects, wakeFor, matchday, isHome, atHome, way, learnDays, matchText, get cfg() { return C; } };
})(typeof window === 'undefined' ? module.exports : window);
