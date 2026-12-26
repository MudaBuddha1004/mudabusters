/* Brain games. No clocks to beat, no lives and nothing saved. Everything runs on the visitor's own device. */
(function () {
  /* ---- Carry Less rules, kept apart from the drawing so they can be tested ---- */
  const W = 9, LIMIT = 3, DOCK = [[4, 4], [3, 4], [5, 4]];
  const SCENES = [
    ['The crew stands around until the lift shows up.', 'Waiting', 'Extra motion', 'The people are ready and the work isn\u2019t. Ask what holds up the next step.'],
    ['Pipe goes to the shop, then the yard, then the site.', 'Extra trips', 'Making too much', 'It moved three times and got no better. Send it straight to where it\u2019s used.'],
    ['Sam walks back to the truck for one drill bit.', 'Extra motion', 'Waiting', 'That\u2019s a person walking and hunting. Give the bit a home near the work.'],
    ['There are six open boxes of the same gloves.', 'Too much stuff', 'Fixing mistakes', 'It takes up room and nobody needs it today. Use one box at a time.'],
    ['We printed 500 menus, then the prices changed.', 'Making too much, too soon', 'Extra trips', 'Nobody had asked for them yet. Make what the next step needs.'],
    ['The same notes get typed into two systems.', 'Doing more than needed', 'Too much stuff', 'The customer never asked for the second copy. Ask who uses it.'],
    ['The label was wrong, so we shipped it twice.', 'Fixing mistakes', 'Doing more than needed', 'You did the job again. Look for what let the first one slip by.']];
  class Floor {
    constructor(rnd) { this.r = rnd || Math.random; this.cart = { x: 0, y: 8 }; this.carry = 0; this.done = 0; this.steps = 0; this.drops = []; this.jobs = []; this.bad = []; this.trail = []; this.total = 9; for (let i = 0; i < 9; i++) this.jobs.push(this.free()); const k = [0, 1, 2, 3, 4, 5, 6].sort(() => this.r() - 0.5); for (let i = 0; i < 3; i++) this.bad.push(Object.assign(this.free(), { k: k[i] })); }
    dock(x, y) { return DOCK.some((d) => d[0] === x && d[1] === y); }
    free() { for (;;) { const x = Math.floor(this.r() * W), y = Math.floor(this.r() * W); if (this.dock(x, y) || (x === this.cart.x && y === this.cart.y) || [...this.jobs, ...this.bad].some((o) => o.x === x && o.y === y)) continue; return { x, y }; } }
    cost() { return 1 + Math.max(0, this.carry - LIMIT); }
    move(d) { const x = this.cart.x + d[0], y = this.cart.y + d[1]; if (x < 0 || y < 0 || x >= W || y >= W || this.done >= this.total) return null; this.steps += this.cost(); this.trail.unshift({ x: this.cart.x, y: this.cart.y }); this.trail.length = Math.min(9, this.trail.length); this.cart = { x, y };
      const j = this.jobs.findIndex((o) => o.x === x && o.y === y); if (j >= 0) { this.jobs.splice(j, 1); this.carry++; return 'pick'; }
      const b = this.bad.findIndex((o) => o.x === x && o.y === y); if (b >= 0) { this.scene = this.bad.splice(b, 1)[0].k; return 'waste'; }
      if (this.dock(x, y) && this.carry) { this.done += this.carry; this.drops.push(this.carry); this.carry = 0; return 'done'; } return 'step'; }
  }
  if (typeof module !== 'undefined') { module.exports = { Floor, W, DOCK }; return; }

  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const mid = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : 0; };
  const shuf = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const host = el('div', 'gm'); let stop = null, only = '';
  const set = (h) => { host.innerHTML = h; const f = host.querySelector('[data-f]'); if (f) f.focus({ preventScroll: true }); };
  const on = (s, f) => host.querySelectorAll(s).forEach((n) => n.addEventListener('click', () => f(n)));
  const back = () => '<button type="button" class="gm-x">' + (only ? 'Start over' : 'All games') + '</button>';
  function intro(g) { if (stop) stop(); stop = null; host.style.setProperty('--gc', g.c); set('<p class="gm-k">' + g.kind + '</p><p class="gm-h">' + g.name + '</p><p>' + g.how + '</p><button type="button" class="gm-b" data-f>Start</button>' + (only ? '' : back())); on('.gm-b', () => g.run()); on('.gm-x', menu); }
  function finish(g, head, what) { if (stop) stop(); stop = null; set('<p class="gm-h" role="status">' + head + '</p><p>' + what + '</p><div class="gm-n"><p><b>What you just saw.</b> ' + g.saw + '</p><p><b>Use it today.</b> ' + g.use + '</p><p><a href="' + g.link[1] + '">' + g.link[0] + '</a></p></div><div class="gm-r"><button type="button" class="gm-b" data-f>Play again</button>' + (only ? '' : back()) + '</div>'); on('.gm-b', () => g.run()); on('.gm-x', menu); }
  function menu() { if (stop) stop(); stop = null; if (only) return intro(G[only]); set('<p class="gm-h">Pick one</p><ul class="gm-m">' + Object.entries(G).map(([k, g]) => '<li><button type="button" data-g="' + k + '" style="--gc:' + g.c + '"><b>' + g.name + '</b><span>' + g.line + '</span></button></li>').join('') + '</ul>'); on('[data-g]', (n) => { intro(G[n.dataset.g]); host.scrollIntoView({ block: 'nearest' }); }); }
  const bar = (t) => '<div class="gm-top"><span>' + t + '</span>' + '<button type="button" class="gm-x">Stop</button></div>';

  /* ---- Slow Tide: hold to breathe in, let go to breathe out ---- */
  function tide() {
    const g = G.tide; let n = 0, down = false, lv = 0, t0 = 0, raf = 0, last = performance.now(), wait = true; const N = 6;
    set(bar('Breath <b class="gm-c">1</b> of ' + N) + '<div class="gm-sea" aria-hidden="true"><i class="gm-sun"></i><i class="gm-w"></i></div><p class="gm-s" role="status">Hold the button and breathe in.</p><button type="button" class="gm-b gm-hold" data-f>Hold</button>');
    const sun = host.querySelector('.gm-sun'), s = host.querySelector('.gm-s'), b = host.querySelector('.gm-hold');
    const press = (e) => { if (e.type === 'keydown' && (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))) return; e.preventDefault(); if (down || !wait) return; down = true; wait = false; t0 = performance.now(); s.textContent = 'Breathe in\u2026'; b.textContent = 'Let go when you\u2019re full'; };
    const lift = (e) => { if (e.type === 'keyup' && e.key !== ' ' && e.key !== 'Enter') return; if (!down) return; down = false; const d = (performance.now() - t0) / 1000; s.textContent = d < 2.5 ? 'That was quick. No rush. Let it all the way out\u2026' : 'And let it out slowly\u2026'; b.textContent = 'Breathe out'; };
    b.addEventListener('pointerdown', press); b.addEventListener('keydown', press); addEventListener('pointerup', lift); addEventListener('pointercancel', lift); b.addEventListener('keyup', lift); b.addEventListener('contextmenu', (e) => e.preventDefault());
    const tick = (now) => { const dt = Math.min(0.1, (now - last) / 1000); last = now; if (down) lv = Math.min(1, lv + dt / 4); else if (!wait) { lv = Math.max(0, lv - dt / 6); if (lv === 0) { n++; if (n >= N) return finish(g, 'Six slow breaths', 'Check your shoulders. They may have dropped a little. If they didn\u2019t, that\u2019s fine too.'); wait = true; host.querySelector('.gm-c').textContent = n + 1; s.textContent = 'Whenever you\u2019re ready, hold and breathe in.'; b.textContent = 'Hold'; } } sun.style.bottom = (6 + lv * 54) + '%'; raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    stop = () => { cancelAnimationFrame(raf); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); }; on('.gm-x', menu);
  }

  /* ---- Four Slots: loose squares, then squares that make shapes ---- */
  function slots() {
    const g = G.slots, S = 5, K = 7; let round = 0; const sc = [[], []]; let to = 0; stop = () => clearTimeout(to);
    const key = (x, y) => y * S + x, near = (i) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i % S + a, Math.floor(i / S) + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < S && y < S).map(([x, y]) => key(x, y));
    const loose = () => { for (;;) { const p = shuf([...Array(S * S).keys()]).slice(0, K); if (p.reduce((t, i) => t + near(i).filter((j) => p.includes(j)).length, 0) <= 6) return p; } };
    const shapes = () => { const F = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [0, 3]]], H = [[[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [0, 1], [1, 1]]]; for (;;) { const put = (sh) => { const a = Math.floor(Math.random() * S), b = Math.floor(Math.random() * S); const p = sh.map(([x, y]) => [x + a, y + b]); return p.every(([x, y]) => x < S && y < S) ? p.map(([x, y]) => key(x, y)) : null; }; const p = put(shuf(F)[0]), q = put(shuf(H)[0]); if (!p || !q || q.some((i) => p.includes(i) || near(i).some((j) => p.includes(j)))) continue; return [...p, ...q]; } };
    function go() {
      const part = round < 3 ? 0 : 1, want = part ? shapes() : loose(), pick = new Set();
      set(bar('Round ' + (round + 1) + ' of 6') + '<p class="gm-s" role="status">' + (part ? 'These make shapes. Look\u2026' : 'Look at the squares\u2026') + '</p><div class="gm-g">' + [...Array(S * S).keys()].map((i) => '<button type="button" aria-label="Row ' + (Math.floor(i / S) + 1) + ', column ' + (i % S + 1) + (want.includes(i) ? ', lit' : '') + '" aria-pressed="false" class="' + (want.includes(i) ? 'lit' : '') + '" disabled></button>').join('') + '</div><button type="button" class="gm-b" disabled>Check</button>'); on('.gm-x', menu);
      const cells = [...host.querySelectorAll('.gm-g button')], s = host.querySelector('.gm-s'), ck = host.querySelector('.gm-b');
      to = setTimeout(() => { cells.forEach((c, i) => { c.className = ''; c.disabled = false; c.setAttribute('aria-label', 'Row ' + (Math.floor(i / S) + 1) + ', column ' + (i % S + 1)); c.addEventListener('click', () => { if (ck.dataset.d) return; if (pick.has(i)) pick.delete(i); else if (pick.size < K) pick.add(i); c.classList.toggle('on', pick.has(i)); c.setAttribute('aria-pressed', String(pick.has(i))); s.textContent = pick.size < K ? 'Tap the ' + K + ' you saw. ' + (K - pick.size) + ' to go.' : 'That\u2019s ' + K + '. Check it when you\u2019re ready.'; ck.disabled = pick.size < K; }); }); s.textContent = 'Now tap the ' + K + ' you saw. Guessing is fine.'; }, 2200);
      ck.addEventListener('click', () => { if (ck.dataset.d) { round++; return round < 6 ? go() : end(); } const ok = want.filter((i) => pick.has(i)).length; sc[part].push(ok); ck.dataset.d = 1; cells.forEach((c, i) => { if (want.includes(i)) c.classList.add('yes'); }); s.textContent = 'You got ' + ok + ' of ' + K + '. The outlined squares are the ones you saw.'; ck.textContent = round < 5 ? 'Next' : 'See what happened'; });
    }
    function end() { const a = sc[0].reduce((x, y) => x + y) / 3, b = sc[1].reduce((x, y) => x + y) / 3, f = (n) => n.toFixed(1).replace('.0', ''); finish(g, f(a) + ' loose, ' + f(b) + ' in shapes', b > a + 0.3 ? 'Same number of squares both times. When they made shapes, you held more of them.' : 'It came out about even for you this time. Many people hold more when the squares make shapes. Try it again and see.'); }
    go();
  }

  /* ---- Reaction games share this: one card, two to four buttons, no clock on screen ---- */
  function deck(g, list, end) {
    let i = 0, t = 0; const out = []; let to = 0; stop = () => { clearTimeout(to); removeEventListener('keydown', kd); };
    const kd = (e) => { const n = Number(e.key); const b = host.querySelectorAll('.gm-a button')[n - 1]; if (b) b.click(); }; addEventListener('keydown', kd);
    function go() { if (i >= list.length) { removeEventListener('keydown', kd); return end(out); } const q = list[i]; if (q.say && !q.ok) { set('<p class="gm-h">' + q.say + '</p><p>' + q.more + '</p><button type="button" class="gm-b" data-f>Ready</button>'); on('.gm-b', () => { q.ok = 1; go(); }); return; }
      set(bar((i + 1) + ' of ' + list.length) + '<p class="gm-q">' + q.rule + '</p><div class="gm-card">' + q.card + '</div><div class="gm-a">' + q.opts.map((o) => '<button type="button">' + o + '</button>').join('') + '</div><p class="gm-s" role="status"></p>'); on('.gm-x', menu); t = performance.now(); let miss = false;
      host.querySelectorAll('.gm-a button').forEach((b, k) => b.addEventListener('click', () => { if (k !== q.a) { miss = true; host.querySelector('.gm-s').textContent = 'Not that one. Try again.'; return; } out.push({ q, ms: performance.now() - t, miss }); host.querySelectorAll('.gm-a button').forEach((x) => { x.disabled = true; }); host.querySelector('.gm-s').textContent = 'Yes.'; i++; to = setTimeout(go, 280); })); }
    go();
  }
  const secs = (ms) => (ms / 1000).toFixed(1);
  function one() {
    const g = G.one, num = () => shuf([1, 2, 3, 4, 6, 7, 8, 9])[0], mk = (r, tag) => { const n = num(); return r ? { rule: 'Is it <b>more or less than 5</b>?', card: n, opts: ['Less', 'More'], a: n > 5 ? 1 : 0, tag } : { rule: 'Is it <b>odd or even</b>?', card: n, opts: ['Odd', 'Even'], a: n % 2 ? 0 : 1, tag }; };
    const A = [...Array(8)].map(() => mk(0, 'one')), B = [...Array(8)].map(() => mk(1, 'one')), M = [...Array(16)].map((_, i) => mk(Math.floor(i / 2) % 2, i % 2 ? 'same' : 'switch'));
    A[0].say = 'First, odd or even'; A[0].more = 'You\u2019ll do one kind of question at a time. Go at your own pace.'; B[0].say = 'Now, more or less than 5'; B[0].more = 'Still just one kind of question.'; M[0].say = 'Now both, mixed up'; M[0].more = 'The question keeps changing. Read it each time.';
    A[0].tag = B[0].tag = M[0].tag = 'skip';
    deck(g, [...A, ...B, ...M], (o) => { const p = (t) => mid(o.filter((x) => x.q.tag === t && !x.miss).map((x) => x.ms)), a = p('one'), b = p('switch'), d = b - a; finish(g, d > 80 ? 'Switching cost you ' + secs(d) + ' seconds' : 'Switching didn\u2019t slow you down', d > 80 ? 'You took about ' + secs(a) + ' seconds when you did one thing at a time. Right after a switch, it was about ' + secs(b) + '. That\u2019s for a tiny question.' : 'You took about ' + secs(a) + ' seconds either way. That happens, and most people do slow down. Real work is harder to switch than this.'); });
  }
  function clash() {
    const g = G.clash, C = [['Red', '#FF8A8A'], ['Blue', '#8AB8FF'], ['Green', '#7BE495'], ['Yellow', '#FFD166']], opts = C.map((c) => c[0]);
    const mk = (m) => { const a = Math.floor(Math.random() * 4), w = m ? a : (a + 1 + Math.floor(Math.random() * 3)) % 4; return { rule: 'What color is the <b>ink</b>?', card: '<span style="color:' + C[a][1] + '">' + C[w][0].toUpperCase() + '</span>', opts, a, tag: m ? 'match' : 'clash' }; };
    const L = shuf([...Array(20).keys()].map((i) => mk(i < 10))); L.unshift(mk(true), mk(false)); L[0].tag = L[1].tag = 'skip';
    deck(g, L, (o) => { const p = (t) => mid(o.filter((x) => x.q.tag === t && !x.miss).map((x) => x.ms)), d = p('clash') - p('match'), e = o.filter((x) => x.miss && x.q.tag === 'clash').length; finish(g, d > 40 ? 'The word slowed you by ' + secs(Math.max(d, 100)) + ' seconds' : 'The word didn\u2019t trip you up much', (e ? 'You also tapped the word instead ' + (e === 1 ? 'once' : e + ' times') + '. ' : '') + 'You weren\u2019t asked to read it. You read it anyway, because reading runs on autopilot.'); });
  }

  /* ---- Carry Less: nothing moves until you do ---- */
  function carry() {
    const g = G.carry, f = new Floor(); let ask = false;
    set(bar('Done <b class="gm-d">0</b> of 9 \u00b7 Carrying <b class="gm-l">0</b>') + '<div class="gm-f"><canvas role="img" aria-label="A shop floor with nine jobs, three waste spots and a green DONE dock in the middle"></canvas><div class="gm-v" hidden></div></div><p class="gm-s" role="status">Nothing moves until you do. Swipe or use the arrows.</p><div class="gm-p"></div>'); on('.gm-x', menu);
    const cv = host.querySelector('canvas'), box = host.querySelector('.gm-f'), v = host.querySelector('.gm-v'), s = host.querySelector('.gm-s'), pad = host.querySelector('.gm-p');
    const D = { Up: ['\u2191', [0, -1]], Left: ['\u2190', [-1, 0]], Down: ['\u2193', [0, 1]], Right: ['\u2192', [1, 0]] }; Object.entries(D).forEach(([n, [a, d]]) => { const b = el('button', 'cl-' + n.toLowerCase(), a); b.type = 'button'; b.setAttribute('aria-label', n); b.addEventListener('click', () => go(d)); pad.append(b); });
    function draw() { const px = Math.min(box.clientWidth || 330, 520), r = window.devicePixelRatio || 1; cv.width = cv.height = Math.round(px * r); cv.style.width = cv.style.height = px + 'px'; const x = cv.getContext('2d'), c = px / W; x.setTransform(r, 0, 0, r, 0, 0); x.fillStyle = '#0D1730'; x.fillRect(0, 0, px, px); x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < W; i++) for (let j = 0; j < W; j++) { x.beginPath(); x.arc((i + .5) * c, (j + .5) * c, 1.5, 0, 7); x.fill(); }
      const rr = (a, b, w, h, q, k) => { x.fillStyle = k; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); }; rr(3 * c, 4 * c, 3 * c, c, 8, '#9FE0C9'); x.fillStyle = '#14213D'; x.font = '800 ' + c * .6 + 'px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DONE', 4.5 * c, 4.54 * c);
      const note = (o, k) => { rr(o.x * c + c * .18, o.y * c + c * .18, c * .64, c * .64, 4, k); x.fillStyle = '#14213D'; x.fillRect(o.x * c + c * .3, o.y * c + c * .38, c * .4, Math.max(2, c * .06)); x.fillRect(o.x * c + c * .3, o.y * c + c * .55, c * .26, Math.max(2, c * .06)); };
      f.jobs.forEach((o) => note(o, '#fff')); f.bad.forEach((o) => { x.fillStyle = '#F5A9C8'; x.beginPath(); x.arc((o.x + .5) * c, (o.y + .5) * c, c * .34, 0, 7); x.fill(); x.fillStyle = '#14213D'; x.font = '800 ' + c * .46 + 'px system-ui,sans-serif'; x.fillText('?', (o.x + .5) * c, (o.y + .53) * c); });
      f.trail.slice(0, f.carry).reverse().forEach((o) => note(o, '#C9B6F2')); rr(f.cart.x * c + c * .1, f.cart.y * c + c * .1, c * .8, c * .8, 8, '#FFD166'); x.fillStyle = '#14213D'; x.font = '800 ' + c * .46 + 'px system-ui,sans-serif'; x.fillText(f.carry || '\u2022', (f.cart.x + .5) * c, (f.cart.y + .54) * c); }
    function go(d) { if (ask) return; const e = f.move(d); if (!e) return; draw(); host.querySelector('.gm-d').textContent = f.done; host.querySelector('.gm-l').textContent = f.carry;
      if (e === 'pick') s.textContent = f.carry > LIMIT ? 'That\u2019s ' + f.carry + '. Each step now costs ' + f.cost() + '.' : f.carry === LIMIT ? 'That\u2019s three. A good time to go finish.' : 'Got one.';
      if (e === 'done') s.textContent = f.done >= 9 ? 'All done.' : 'Finished. Feels lighter.'; if (e === 'waste') return scene(); if (f.done >= 9) end(); }
    function scene() { ask = true; const [t, a, b, why] = SCENES[f.scene], o = shuf([a, b]); v.hidden = false; v.innerHTML = '<p>' + t + '</p><p><b>Which waste is that?</b></p><div class="gm-a">' + o.map((z) => '<button type="button">' + z + '</button>').join('') + '</div>'; v.querySelector('button').focus({ preventScroll: true }); v.querySelectorAll('button').forEach((n, i) => n.addEventListener('click', () => { v.innerHTML = '<p><b>' + (o[i] === a ? 'Yes. ' : 'Close. It\u2019s ') + a + '.</b></p><p>' + why + '</p><button type="button" class="gm-b">Keep going</button>'; const k = v.querySelector('button'); k.focus({ preventScroll: true }); k.addEventListener('click', () => { v.hidden = true; ask = false; s.textContent = 'One less thing in the way.'; }); })); }
    function end() { const avg = 9 / f.drops.length; finish(g, 'Floor\u2019s clear', 'It took you ' + f.steps + ' steps, carrying about ' + avg.toFixed(1).replace('.0', '') + ' at a time. ' + (avg > 3.4 ? 'Everything past three made each step cost more. Try it again with three and compare.' : avg < 2.4 ? 'That\u2019s a light load and a lot of trips. Try three and compare.' : 'Three at a time works well here.')); }
    const kd = (e) => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d && !ask && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); go(d); } }; document.addEventListener('keydown', kd); let sx = 0, sy = 0, live = false;
    cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; live = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} }); cv.addEventListener('pointermove', (e) => { if (!live) return; const a = e.clientX - sx, b = e.clientY - sy; if (Math.max(Math.abs(a), Math.abs(b)) < 26) return; go(Math.abs(a) > Math.abs(b) ? [Math.sign(a), 0] : [0, Math.sign(b)]); sx = e.clientX; sy = e.clientY; }); cv.addEventListener('pointerup', () => { live = false; });
    addEventListener('resize', draw); draw(); stop = () => { document.removeEventListener('keydown', kd); removeEventListener('resize', draw); };
  }
  const G = {
    tide: { name: 'Slow Tide', c: '#9FE0C9', kind: 'Calm down', line: 'Raise the sun with your breath', how: 'Hold the button while you breathe in and the sun comes up. Let go, breathe out slowly and watch it set. Six breaths and you\u2019re done.', saw: 'A slow breath presses your body\u2019s brake, the vagus nerve.', use: 'Take one slow breath out before you answer the next hard question.', link: ['Learn about the vagus nerve', '/vagus-nerve'], run: tide },
    slots: { name: 'Four Slots', c: '#C9B6F2', kind: 'Memory', line: 'See how much your head holds', how: 'Seven squares light up for two seconds. Tap the ones you saw. Halfway through, something changes.', saw: 'Your mind holds only a few things at once. Grouping turns a lot of small things into a few bigger ones.', use: 'Sort your list into three groups before you start on it.', link: ['Read about the four slots', '/4-slot-brain'], run: slots },
    one: { name: 'One at a Time', c: '#5ED4D0', kind: 'Focus', line: 'Find out what switching costs you', how: 'Answer easy questions about numbers. First one kind, then the other, then both mixed together.', saw: 'Every time the question changes, your brain has to load the new rule. That takes time, even when the work is easy.', use: 'Answer your messages in one batch instead of all day long.', link: ['See why switching is slow', '/4-slot-brain'], run: one },
    clash: { name: 'Say the Ink', c: '#F5A9C8', kind: 'Self-control', line: 'Catch your autopilot in the act', how: 'You\u2019ll see a color word. Ignore the word and tap the color of the ink. This one won\u2019t work well if you have trouble telling colors apart.', saw: 'Two answers showed up and your brain had to pick. The anterior cingulate helps notice that kind of conflict.', use: 'When something feels off, slow down for a second and read it again.', link: ['Meet the anterior cingulate', '/anterior-cingulate'], run: clash },
    carry: { name: 'Carry Less', c: '#FFD166', kind: 'Finish what you start', line: 'Clear the floor, one trip at a time', how: 'Pick up all nine jobs and bring them to DONE. Nothing moves until you do. Past three jobs, each step costs you more. Stop at a pink spot to name the waste.', saw: 'More work in your hands feels faster. It just makes every step heavier. We built the game that way to give you the feeling, so it isn\u2019t proof.', use: 'Before you start something new, finish one thing that\u2019s already open.', link: ['Set up your own board', '/build-your-board'], run: carry } };
  const seat = () => { const m = document.getElementById('game-mount'); if (!m || host.parentNode === m) return; if (!host.childNodes.length) { only = m.dataset.g || ''; menu(); } m.replaceChildren(host); };
  seat(); new MutationObserver(seat).observe(document.getElementById('app'), { childList: true });
})();
