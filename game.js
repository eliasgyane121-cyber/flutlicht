// Korbjagd: kleines Wurfspiel. Physik in Metern, Kamera schaut frontal auf den Korb
(function (root) {
  const G = 9.81, R = .12, RIM = .23, TUBE = .012, HZ = 5, HY = 3.05, BZ = HZ + RIM + .15, CAM = 1.9, S0 = [0, 1.31, 1.6], EL = 68 * Math.PI / 180, DT = 1 / 240;
  const V0 = (() => { const d = HZ - S0[2], h = HY - S0[1]; return Math.sqrt(G * d * d / (2 * Math.cos(EL) ** 2 * (d * Math.tan(EL) - h))); })(), T0 = (HZ - S0[2]) / (V0 * Math.cos(EL));
  // aim: Zielpunkt links/rechts in Metern auf Korbhöhe, sp: Wischtempo (1 = genau richtig), hx: Korbposition
  function shoot(aim, sp, hx) {
    const e = aim - hx, k = Math.max(-1.7, Math.min(1.4, Math.log2(Math.max(.05, sp)))), x = hx + (Math.abs(e) < .8 ? e * .5 : e - Math.sign(e) * .4), v = V0 * (1 + .024 * k * Math.abs(k));
    return { p: [...S0], v: [(x - S0[0]) / T0, v * Math.sin(EL), v * Math.cos(EL)], t: 0, rim: 0, board: 0, hit: 0, floor: 0, over: 0 };
  }
  function step(b, hx, ev) { // ein Physikschritt
    const p = b.p, v = b.v; v[1] -= G * DT; for (let i = 0; i < 3; i++) p[i] += v[i] * DT; b.t += DT;
    if (!b.hit && v[2] > 0 && p[2] + R > BZ && p[2] < BZ && Math.abs(p[0] - hx) < .95 && p[1] > 2.85 && p[1] < 4) { p[2] = BZ - R; v[2] *= -.62; v[0] *= .9; b.board++; ev('board', b); }
    const dx = p[0] - hx, dz = p[2] - HZ, h = Math.hypot(dx, dz) || 1e-6;
    if (Math.abs(p[1] - HY) < .3 && h < .6) {
      const n = [p[0] - (hx + dx / h * RIM), p[1] - HY, p[2] - (HZ + dz / h * RIM)], d = Math.hypot(...n);
      if (d < R + TUBE && !b.hit) { for (let i = 0; i < 3; i++) { n[i] /= d; p[i] += n[i] * (R + TUBE - d); } const u = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (u < 0) { for (let i = 0; i < 3; i++) v[i] -= 1.5 * u * n[i]; b.rim++; if (u < -.5) ev('rim', b); } }
      if (p[1] > HY + .02) b.over = 1;
      if (b.over && !b.hit && v[1] < 0 && p[1] < HY - .02 && h < RIM) { b.hit = 1; b.th = b.t; v[0] *= .3; v[2] *= .3; v[1] *= .55; ev('hit', b); }
    }
    if (p[1] < R && v[1] < 0) { p[1] = R; v[1] *= -.62; v[0] *= .8; v[2] *= .8; b.floor++; ev('floor', b); }
  }
  const sim = (aim, sp, hx) => { const b = shoot(aim, sp, hx); while (b.t < 4 && !b.floor && !b.hit) step(b, hx, () => {}); return b; };

  const BALLS = [ // need: so viele fertige Trainings braucht der Ball
    { id: 'klassik', n: 'Klassik', need: 0, c: ['#ff9a45', '#e8650c', '#6e2703'], l: '#1d0d04' }, { id: 'nacht', n: 'Nacht', need: 1, c: ['#5a5552', '#1d1a19', '#050404'], l: '#ff7a10' },
    { id: 'eis', n: 'Eis', need: 3, c: ['#ffffff', '#a8dcf2', '#2a6487'], l: '#134260' }, { id: 'retro', n: 'Retro', need: 6, c: ['#ffffff', '#efe6da', '#7c7268'], l: '#4b443d', q: ['#d3262b', '#f3ece2', '#2352b8'] },
    { id: 'gold', n: 'Gold', need: 10, c: ['#fff6c8', '#e9b32c', '#6f4704'], l: '#5a3a04' }, { id: 'lava', n: 'Lava', need: 15, c: ['#7a2412', '#2a0c08', '#0a0202'], l: '#ff5a1a', glow: '#ff4a10' }];
  const DAY = [{ t: 'Triff 5 Körbe in einer Runde', k: 'hits', n: 5 }, { t: 'Triff 3 am Stück', k: 'row', n: 3 }, { t: 'Triff 2 Swishes in einer Runde', k: 'swish', n: 2 }, { t: 'Hol 10 Punkte', k: 'pts', n: 10 }, { t: 'Triff 1 Mal über das Brett', k: 'bank', n: 1 }, { t: 'Triff 5 am Stück', k: 'row', n: 5 }, { t: 'Hol 15 Punkte', k: 'pts', n: 15 }];
  const task = date => DAY[Math.floor(Date.parse(date + 'T00:00:00Z') / 864e5) % DAY.length];

  // Nähte auf der Kugel
  const seams = (() => { const o = [], N = 40, c = (f) => { const a = []; for (let i = 0; i <= N; i++) a.push(f(i / N * 2 * Math.PI)); o.push(a); }; c(a => [Math.cos(a), Math.sin(a), 0]); c(a => [Math.cos(a), 0, Math.sin(a)]); for (const s of [1, -1]) c(a => { const x = s * .62, r = Math.sqrt(1 - x * x), y = Math.cos(a) * r, z = Math.sin(a) * r; const q = [x - s * .16 * Math.cos(2 * a), y, z], m = Math.hypot(...q); return q.map(k => k / m); }); return o; })();
  function drawBall(g, x, y, r, sk, a) {
    const ca = Math.cos(a), sa = Math.sin(a), rot = ([X, Y, Z]) => { const x1 = X * .82 - Z * .57, z1 = X * .57 + Z * .82; return [x1, Y * ca - z1 * sa, Y * sa + z1 * ca]; };
    g.save(); g.translate(x, y); if (sk.glow) { const w = g.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.5); w.addColorStop(0, sk.glow + '88'); w.addColorStop(1, sk.glow + '00'); g.fillStyle = w; g.beginPath(); g.arc(0, 0, r * 1.5, 0, 7); g.fill(); }
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.clip();
    if (sk.q) { g.fillStyle = sk.q[1]; g.fillRect(-r, -r, 2 * r, 2 * r); for (const [s, c] of [[1, sk.q[0]], [-1, sk.q[2]]]) { g.fillStyle = c; g.beginPath(); let f = 1; for (let i = 0; i <= 24; i++) { const t = i / 24 * 2 * Math.PI, q = rot([s * .5, Math.cos(t) * .866, Math.sin(t) * .866]); g[f ? 'moveTo' : 'lineTo'](q[0] * r, q[1] * r); f = 0; } g.fill(); const o = rot([s, 0, 0]); if (o[2] > -.3) { g.beginPath(); g.ellipse(o[0] * r * .8, o[1] * r * .8, r * Math.max(.3, Math.abs(o[2])) * .8, r * .8, Math.atan2(o[1], o[0]), 0, 7); g.fill(); } } const w = g.createRadialGradient(-r * .35, -r * .45, r * .1, 0, 0, r); w.addColorStop(0, '#ffffff66'); w.addColorStop(.5, '#0000'); w.addColorStop(1, '#000b'); g.fillStyle = w; g.fillRect(-r, -r, 2 * r, 2 * r); }
    else { const w = g.createRadialGradient(-r * .35, -r * .45, r * .08, -r * .05, -r * .08, r * 1.08); w.addColorStop(0, sk.c[0]); w.addColorStop(.45, sk.c[1]); w.addColorStop(1, sk.c[2]); g.fillStyle = w; g.fillRect(-r, -r, 2 * r, 2 * r); }
    g.strokeStyle = sk.l; g.lineWidth = Math.max(1, r * .055); g.lineCap = 'round'; g.beginPath(); for (const s of seams) { let on = 0; for (const q0 of s) { const q = rot(q0); if (q[2] > 0) { g[on ? 'lineTo' : 'moveTo'](q[0] * r, q[1] * r); on = 1; } else on = 0; } } g.stroke(); g.restore(); g.restore();
  }

  // o: {el, best, date, done, trained, ball, sound(k,n), on(k,v), close()}
  function open(o) {
    const el = o.el, $ = q => el.querySelector(q), cv = $('canvas'), g = cv.getContext('2d'); let W = 0, H = 0, F = 1, HOR = 0, raf = 0, last = 0, acc = 0, T = 0, alive = true;
    let best = o.best, done = o.done, sk = BALLS.find(b => b.id === o.ball && b.need <= o.trained) || BALLS[0], st, ball, spin = 0, hx = 0, tx = 0, net = 0, shake = 0, parts = [], cal = 0, startBest;
    const reset = () => { st = { pts: 0, hits: 0, row: 0, swish: 0, bank: 0, miss: 0 }; startBest = best; ball = null; hx = tx = 0; parts = []; el.classList.remove('end'); hud(); };
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); F = Math.min(W / 390, H / 740) * 650; HOR = H * .5; };
    const pr = (x, y, z) => { const s = F / z; return [W / 2 + x * s, HOR + (CAM - y) * s, s]; };
    const hud = () => { $('.kj-p').textContent = st.pts; el.querySelectorAll('.kj-l i').forEach((x, i) => x.classList.toggle('off', i < st.miss)); el.classList.toggle('hot', st.row >= 3); };
    let popT; const pop = (t, s = '') => { const p = $('.kj-pop'); p.innerHTML = `<b class="h">${t}</b>${s ? `<span>${s}</span>` : ''}`; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); clearTimeout(popT); popT = setTimeout(() => p.classList.remove('on'), 1100); };
    const check = () => { const c = task(o.date); if (!done && st[c.k] >= c.n) { done = true; o.on('day', 1); $('.kj-d').classList.add('ok'); setTimeout(() => { if (alive) { pop('Challenge<br>geschafft'); o.sound('day'); } }, 750); } };
    const ev = (k, b) => {
      if (k === 'hit') {
        const clean = !b.rim && !b.board; st.hits++; st.row++; if (clean) st.swish++; if (b.board) st.bank++; const hot = st.row > 3, n = (clean ? 2 : 1) * (hot ? 2 : 1); st.pts += n; net = 1;
        const [x, y] = pr(hx, HY - .15, HZ); for (let i = 0; i < (clean ? 22 : 12); i++) { const a = Math.random() * 6.3, v = 40 + Math.random() * 130; parts.push([x, y, Math.cos(a) * v, Math.sin(a) * v - 60, 1]); }
        pop(clean ? 'Swish' : b.board ? 'Brett' : 'Drin', '+' + n + (st.row === 3 ? ', ab jetzt doppelt' : hot ? ', ' + st.row + ' am Stück' : '')); o.sound(clean ? 'swish' : 'hit', st.row); hud(); check();
        if (st.pts > best) { best = st.pts; o.on('best', best); }
      } else if (k === 'floor') { if (b.floor < 4) o.sound('floor', b.floor); } else { if (k === 'board') shake = 1; o.sound(k); }
    };
    const next = () => { if (!ball.hit) { st.miss++; st.row = 0; hud(); if (st.miss < 3) pop(ball.rim ? 'Knapp' : 'Daneben'); } ball = null; if (st.miss >= 3) return end(); tx = st.hits >= 3 ? (Math.random() * 1.1 - .55) : 0; };
    const end = () => {
      const rec = st.pts > startBest && st.pts > 0; o.sound(rec ? 'rec' : 'end'); $('.kj-s').textContent = st.pts; $('.kj-r').innerHTML = rec ? '<b>Neuer Rekord</b>' : 'Rekord ' + best; const c = task(o.date);
      $('.kj-c1').innerHTML = done ? '<b>Challenge heute geschafft.</b> Morgen kommt eine neue.' : `<b>Heute:</b> ${c.t}`; picker(); el.classList.add('end');
    };
    const picker = () => { const nx = BALLS.find(b => b.need > o.trained); $('.kj-b').innerHTML = BALLS.map(b => `<button data-ball="${b.id}" class="${b === sk ? 'on' : ''} ${b.need > o.trained ? 'lock' : ''}" aria-label="Ball ${b.n}${b.need > o.trained ? `, ab ${b.need} Trainings` : ''}"><canvas width="112" height="112"></canvas><span>${b.need > o.trained ? b.need + ' Tr.' : b.n}</span></button>`).join(''); $('.kj-n').textContent = nx ? `Noch ${nx.need - o.trained} ${nx.need - o.trained === 1 ? 'Training' : 'Trainings'} bis zum Ball „${nx.n}“.` : 'Du hast alle Bälle freigeschaltet.'; el.querySelectorAll('.kj-b canvas').forEach((c, i) => drawBall(c.getContext('2d'), 56, 56, 42, BALLS[i], .5)); };

    function rim(back) {
      const c = pr(hx, HY, HZ), rx = RIM * c[2], ry = Math.max(3, rx * .24), a = back ? Math.PI : 0, NB = 10, dp = .42 * c[2] * (1 + net * .22), w = Math.sin(T * 26) * net * 5; g.strokeStyle = back ? '#d9cfc466' : '#f4ede4e6'; g.lineWidth = back ? 1.2 : 1.8; g.beginPath();
      const P = (i, l) => { const t = a + i / NB * Math.PI, q = 1 - .42 * l ** .7 + net * .12 * Math.sin(l * 3); return [c[0] + Math.cos(t) * rx * q + w * l, c[1] + Math.sin(t) * ry * q + dp * l]; };
      for (let i = 0; i <= NB; i++) for (const s of [1, -1]) { let q = P(i, 0); g.moveTo(...q); for (let l = 1; l <= 4; l++) { const j = i + s * (l % 2 ? .5 : 0); if (j < 0 || j > NB) { g.moveTo(...P(i, l / 4)); continue; } g.lineTo(...P(j, l / 4)); } } g.stroke();
      g.lineWidth = Math.max(3.5, .028 * c[2]); g.strokeStyle = back ? '#a8400a' : '#ff6a10'; g.beginPath(); g.ellipse(c[0], c[1], rx, ry, 0, a, a + Math.PI); g.stroke();
    }
    function board() {
      const s = shake * Math.sin(T * 60) * 2.5, [x0, y0] = pr(hx - .9, 3.95, BZ), [x1, y1] = pr(hx + .9, 2.9, BZ), f = pr(hx, 0, BZ + .9), m = pr(hx, 3.1, BZ + .5);
      g.fillStyle = '#0c0a09'; g.fillRect(f[0] - 9, m[1], 18, f[1] - m[1]); g.fillStyle = '#ff7a1022'; g.fillRect(f[0] - 9, m[1], 3, f[1] - m[1]);
      g.save(); g.translate(s, 0); const gl = g.createLinearGradient(x0, y0, x1, y1); gl.addColorStop(0, '#ffffff30'); gl.addColorStop(.45, '#ffffff10'); gl.addColorStop(.5, '#ffffff24'); gl.addColorStop(1, '#ffffff0c'); g.fillStyle = gl; g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 6); g.fill(); g.strokeStyle = '#f8f3ec'; g.lineWidth = 5; g.stroke();
      const [a0, b0] = pr(hx - .295, 3.58, BZ), [a1, b1] = pr(hx + .295, 3.13, BZ); g.lineWidth = 4; g.strokeStyle = st.row >= 3 ? '#ff7a10' : '#f8f3ec'; g.strokeRect(a0, b0, a1 - a0, b1 - b0); const r = pr(hx, HY, HZ); g.fillStyle = '#a8400a'; g.fillRect(r[0] - 13, r[1] - 8, 26, 12); g.restore();
    }
    function draw() {
      g.clearRect(0, 0, W, H); board(); const p = ball ? ball.p : S0, q = pr(...p), r = R * q[2], fl = pr(p[0], 0, p[2]), h = Math.min(1, p[1] / 3.5), behind = ball && p[2] > HZ - RIM - R * 1.05 || ball && ball.hit;
      const sh = () => { if (fl[1] < H + 60) { g.fillStyle = `rgba(0,0,0,${.45 * (1 - h * .8)})`; g.beginPath(); g.ellipse(fl[0], fl[1], r * (1 + h), r * .28 * (1 + h), 0, 0, 7); g.fill(); } };
      const B = () => { const bob = ball ? 0 : Math.sin(T * 2.4) * 4; if (st.row >= 3) { const w = g.createRadialGradient(q[0], q[1] + bob, r * .7, q[0], q[1] + bob, r * 1.7); w.addColorStop(0, '#ff7a10aa'); w.addColorStop(1, '#ff7a1000'); g.fillStyle = w; g.beginPath(); g.arc(q[0], q[1] + bob, r * 1.7, 0, 7); g.fill(); } drawBall(g, q[0], q[1] + bob, r, sk, spin); };
      if (ball) sh(); rim(true); if (behind) B(); rim(false); if (!behind) B();
      for (const k of parts) { g.globalAlpha = Math.max(0, k[4]); g.fillStyle = '#ffa04d'; g.fillRect(k[0] - 2, k[1] - 2, 4, 4); } g.globalAlpha = 1;
    }
    function frame(now) {
      if (!alive) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += dt; net = Math.max(0, net - dt * 1.6); shake = Math.max(0, shake - dt * 3); for (const k of parts) { k[0] += k[2] * dt; k[1] += k[3] * dt; k[3] += 320 * dt; k[4] -= dt * 1.5; } parts = parts.filter(k => k[4] > 0);
      const mv = st.hits >= 8 ? .45 : 0; if (mv) hx = hx + (Math.sin(T * 1.1) * mv - hx) * Math.min(1, dt * 3); else hx += (tx - hx) * Math.min(1, dt * 5);
      if (ball) { acc += dt; while (acc >= DT) { step(ball, hx, ev); acc -= DT; } spin -= dt * (ball.hit ? 3 : 9); if ((ball.hit && ball.t - ball.th > .75) || ball.floor > 1 || ball.t > 3.2) next(); }
      draw(); raf = requestAnimationFrame(frame);
    }
    // Wischen
    let tr = null; const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.timeStamp]; };
    cv.addEventListener('pointerdown', e => { if (ball || el.classList.contains('end')) return; tr = [pt(e)]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (tr) { tr.push(pt(e)); if (tr.length > 60) tr.splice(1, 1); } });
    cv.addEventListener('pointercancel', () => tr = null);
    cv.addEventListener('pointerup', e => {
      if (!tr) return; tr.push(pt(e)); const b = tr[tr.length - 1], a = tr.find(x => b[2] - x[2] < 160) || tr[0]; tr = null; const dx = b[0] - a[0], dy = a[1] - b[1]; if (dy < 25 || dy < Math.abs(dx) * .5) return;
      const s = pr(...S0), c = pr(hx, HY, HZ), l2 = Math.log2(Math.hypot(dx, dy) / Math.max(16, b[2] - a[2]) / (H / 740) / 1.4), aim = (s[0] + dx / dy * (s[1] - c[1]) - W / 2) / c[2]; ball = shoot(aim, 2 ** (l2 - cal * .6), hx); cal = cal * .75 + Math.max(-1.5, Math.min(1.5, l2)) * .25; // merkt sich dein Wischtempo
      acc = 0; o.sound('throw'); $('.kj-h').classList.add('off');
    });
    const clk = e => { const b = e.target.closest('button'); if (!b || !el.contains(b)) return; if (b.dataset.g === 'x') o.close(); if (b.dataset.g === 'again') { o.sound('tap'); reset(); } if (b.dataset.ball) { const x = BALLS.find(y => y.id === b.dataset.ball); if (x.need > o.trained) return void ($('.kj-n').textContent = `„${x.n}“ gibt es ab ${x.need} fertigen Trainings.`); sk = x; o.sound('tap'); o.on('ball', x.id); picker(); } };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && alive) { last = performance.now(); raf = requestAnimationFrame(frame); } }, rs = () => { size(); };
    el.addEventListener('click', clk); document.addEventListener('visibilitychange', vis); addEventListener('resize', rs);
    $('.kj-d').classList.toggle('ok', done); size(); reset(); last = performance.now(); raf = requestAnimationFrame(frame);
    return { close() { alive = false; cancelAnimationFrame(raf); clearTimeout(popT); el.removeEventListener('click', clk); document.removeEventListener('visibilitychange', vis); removeEventListener('resize', rs); }, get st() { return st; }, get hx() { return hx; } };
  }
  root.Game = { open, sim, task, BALLS, DAY };
})(typeof window === 'undefined' ? module.exports : window);
