/* Carry Less: a one-minute game about finishing before you start more. Runs on the visitor's own device. */
(function () {
  const W = 13, H = 13, ROUND = 60, LIMIT = 3;
  const BASE = 135, DRAG = 85;            // ms per step, and extra ms for each job past three
  const WASTE = [
    ['Waiting', 'Nothing moves until someone else is ready.'], ['Extra trips', 'It moved, and it got no better.'],
    ['Extra motion', 'Walking, reaching and hunting.'], ['Too much stuff', 'More than you need right now.'],
    ['Making too much', 'Nobody asked for it yet.'], ['Doing extra', 'A step nobody would miss.'], ['Fixing mistakes', 'Now you get to do it twice.']];
  const DOCK = [[5, 6], [6, 6], [7, 6], [5, 7], [6, 7], [7, 7]];
  const inDock = (x, y) => DOCK.some((d) => d[0] === x && d[1] === y);

  /* The rules, with no drawing, so they can be tested on their own. */
  class Game {
    constructor(rnd, easy) { this.r = rnd || Math.random; this.easy = !!easy; this.t = ROUND * 1000; this.cart = { x: 2, y: 2 }; this.dir = [1, 0]; this.q = []; this.trail = []; this.carry = 0; this.done = 0; this.most = 0; this.drops = []; this.jobs = []; this.bad = []; this.hits = 0; this.nextBad = 7000; this.el = 0; this.msg = ''; this.over = false; for (let i = 0; i < 5; i++) this.addJob(); }
    free() { for (let k = 0; k < 300; k++) { const x = Math.floor(this.r() * W), y = Math.floor(this.r() * H); if (inDock(x, y) || (x === this.cart.x && y === this.cart.y)) continue; if (Math.abs(x - this.cart.x) + Math.abs(y - this.cart.y) < 3) continue; if (this.jobs.some((j) => j.x === x && j.y === y) || this.bad.some((j) => j.x === x && j.y === y) || this.tail().some((j) => j.x === x && j.y === y)) continue; return { x, y }; } return null; }
    addJob() { const c = this.free(); if (c) this.jobs.push(c); }
    tail() { return this.trail.slice(0, this.carry); }
    step() { return (this.easy ? 1.45 : 1) * (BASE + DRAG * Math.max(0, this.carry - LIMIT)); }
    turn(d) { const last = this.q.length ? this.q[this.q.length - 1] : this.dir; if (d[0] === -last[0] && d[1] === -last[1] && this.carry > 0) return; if (d[0] === last[0] && d[1] === last[1]) return; if (this.q.length < 2) this.q.push(d); }
    tick() {
      if (this.over) return null; const ms = this.step(); this.t -= ms; this.el += ms; let ev = null;
      if (this.q.length) this.dir = this.q.shift();
      this.trail.unshift({ x: this.cart.x, y: this.cart.y }); this.trail.length = Math.min(this.trail.length, 60);
      const c = this.cart = { x: (this.cart.x + this.dir[0] + W) % W, y: (this.cart.y + this.dir[1] + H) % H };
      const j = this.jobs.findIndex((o) => o.x === c.x && o.y === c.y);
      if (j >= 0) { this.jobs.splice(j, 1); this.carry++; this.most = Math.max(this.most, this.carry); this.addJob(); ev = 'pick'; }
      const b = this.bad.findIndex((o) => o.x === c.x && o.y === c.y);
      if (b >= 0) { const w = WASTE[this.bad[b].k]; this.bad.splice(b, 1); this.t -= 3000; this.hits++; ev = 'waste'; this.msg = w[0] + ': ' + w[1] + ' That cost you 3 seconds.'; }
      if (inDock(c.x, c.y) && this.carry) { this.done += this.carry; this.drops.push(this.carry); this.msg = this.carry === 1 ? '1 job done.' : this.carry + ' jobs done.'; this.carry = 0; ev = 'done'; }
      else if (this.tail().slice(1).some((o) => o.x === c.x && o.y === c.y)) { this.msg = 'Tangled! You dropped ' + this.carry + (this.carry === 1 ? ' job.' : ' jobs.'); this.carry = 0; ev = 'tangle'; }
      if (this.el > this.nextBad && this.bad.length < 5) { this.nextBad += 8000; const f = this.free(); if (f) { f.k = Math.floor(this.r() * 7); this.bad.push(f); } }
      if (this.t <= 0) { this.t = 0; this.over = true; } return ev;
    }
  }
  if (typeof module !== 'undefined') { module.exports = { Game, W, H, DOCK, inDock }; return; }

  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const host = el('div', 'cl'); let g = null, raf = 0, last = 0, acc = 0, paused = false, easy = false;
  const top = el('div', 'cl-top', '<span><b class="cl-t">60</b> seconds</span><span>Carrying <b class="cl-c">0</b></span><span>Done <b class="cl-d">0</b></span>');
  const wrap = el('div', 'cl-wrap'), cv = el('canvas', 'cl-cv'), veil = el('div', 'cl-veil');
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Game floor. Drive the cart with the arrow keys, by swiping or with the arrow buttons.');
  const live = el('p', 'cl-msg', 'Pick up jobs. Bring them to DONE.'); live.setAttribute('role', 'status');
  const pad = el('div', 'cl-pad'); [['Up', '\u2191', [0, -1]], ['Left', '\u2190', [-1, 0]], ['Down', '\u2193', [0, 1]], ['Right', '\u2192', [1, 0]]].forEach(([n, a, d]) => { const b = el('button', 'cl-b cl-' + n.toLowerCase(), a); b.type = 'button'; b.setAttribute('aria-label', n); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g) g.turn(d); }); b.addEventListener('click', (e) => { if (e.detail === 0 && g) g.turn(d); }); pad.append(b); });
  const pz = el('button', 'cl-pz', 'Pause'); pz.type = 'button'; pz.hidden = true; pz.addEventListener('click', () => setPause(!paused));
  wrap.append(cv, veil); host.append(top, wrap, live, pad, pz);
  const best = () => { try { return Number(localStorage.getItem('mb-carry-best') || 0); } catch (e) { return 0; } };

  function draw() {
    const px = Math.min(wrap.clientWidth || 340, 560), dpr = window.devicePixelRatio || 1; if (cv.width !== Math.round(px * dpr)) { cv.width = cv.height = Math.round(px * dpr); cv.style.width = cv.style.height = px + 'px'; }
    const x = cv.getContext('2d'), s = px / W; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#0D1730'; x.fillRect(0, 0, px, px);
    x.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { x.beginPath(); x.arc((i + .5) * s, (j + .5) * s, 1.3, 0, 7); x.fill(); }
    const rr = (a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
    rr(5 * s, 6 * s, 3 * s, 2 * s, 8, '#B7E27A'); x.fillStyle = '#14213D'; x.font = '800 ' + s * .82 + 'px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DONE', 6.5 * s, 7.05 * s);
    const note = (o, f) => { rr(o.x * s + s * .14, o.y * s + s * .14, s * .72, s * .72, 3, f); x.fillStyle = '#14213D'; x.fillRect(o.x * s + s * .28, o.y * s + s * .36, s * .44, Math.max(2, s * .07)); x.fillRect(o.x * s + s * .28, o.y * s + s * .56, s * .3, Math.max(2, s * .07)); };
    if (!g) return; g.jobs.forEach((o) => note(o, '#FFFFFF'));
    g.bad.forEach((o) => { const cx = (o.x + .5) * s, cy = (o.y + .5) * s; x.fillStyle = '#FF9FCB'; x.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? s * .33 : s * .48, a = i * Math.PI / 8; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.fill(); x.strokeStyle = '#14213D'; x.lineWidth = Math.max(2.5, s * .1); x.beginPath(); const k = s * .15; x.moveTo(cx - k, cy - k); x.lineTo(cx + k, cy + k); x.moveTo(cx + k, cy - k); x.lineTo(cx - k, cy + k); x.stroke(); });
    g.tail().forEach((o, i) => note(o, i < LIMIT ? '#5ED4D0' : '#C9B6F2'));
    const c = g.cart; rr(c.x * s + s * .05, c.y * s + s * .05, s * .9, s * .9, 6, '#FFD166'); x.save(); x.translate((c.x + .5) * s, (c.y + .5) * s); x.rotate(Math.atan2(g.dir[1], g.dir[0])); x.fillStyle = '#14213D'; x.beginPath(); x.moveTo(s * .28, 0); x.lineTo(-s * .16, -s * .24); x.lineTo(-s * .16, s * .24); x.fill(); x.restore();
  }
  function hud() { top.querySelector('.cl-t').textContent = g ? Math.ceil(g.t / 1000) : ROUND; const c = top.querySelector('.cl-c'); c.textContent = (g ? g.carry : 0) + (g && g.carry > LIMIT ? ' (slow)' : ''); top.querySelector('.cl-d').textContent = g ? g.done : 0; }
  function loop(ts) { if (!g || paused) return; if (!last) last = ts; acc += Math.min(200, ts - last); last = ts; let ch = false; while (!g.over && acc >= g.step()) { acc -= g.step(); const ev = g.tick(); ch = true; if (ev && ev !== 'pick') live.textContent = g.msg; if (ev === 'pick' && g.carry === LIMIT + 1) live.textContent = 'That\u2019s a fourth job. You\u2019re slower now.'; } if (ch) { draw(); hud(); } if (g.over) return end(); raf = requestAnimationFrame(loop); }
  function setPause(v) { if (!g || g.over) return; paused = v; pz.textContent = v ? 'Keep going' : 'Pause'; if (!v) { last = 0; raf = requestAnimationFrame(loop); } else live.textContent = 'Paused.'; }
  function start(e) { easy = e; cancelAnimationFrame(raf); g = new Game(null, easy); last = acc = 0; paused = false; pz.hidden = false; pz.textContent = 'Pause'; veil.hidden = true; live.textContent = 'Pick up jobs. Bring them to DONE.'; draw(); hud(); wrap.scrollIntoView({ block: 'center', behavior: 'auto' }); cv.tabIndex = -1; cv.focus({ preventScroll: true }); raf = requestAnimationFrame(loop); }
  const btns = (a) => '<div class="cl-go"><button type="button" class="cl-start">' + a + '</button><button type="button" class="cl-easy">Slower speed</button></div>';
  function show(h) { veil.innerHTML = h; veil.hidden = false; veil.querySelector('.cl-start').addEventListener('click', () => start(false)); veil.querySelector('.cl-easy').addEventListener('click', () => start(true)); }
  function end() {
    pz.hidden = true; const n = g.drops.length, avg = n ? g.drops.reduce((a, b) => a + b, 0) / n : 0, b = best(), rec = g.done > b; if (rec) { try { localStorage.setItem('mb-carry-best', String(g.done)); } catch (e) {} }
    const say = !n ? 'Nothing made it to Done this time. Grab two or three, then head for the green dock.' : avg > LIMIT + .4 ? 'You carried about ' + avg.toFixed(1) + ' at a time. Everything past three slows the cart. Try three and see what happens.' : avg < 1.9 ? 'You carried about ' + avg.toFixed(1) + ' at a time. That\u2019s calm, but it\u2019s a lot of trips. Try two or three.' : 'You carried about ' + avg.toFixed(1) + ' at a time. That\u2019s the sweet spot in this game.';
    live.textContent = 'Time. ' + g.done + ' jobs done.';
    show('<p class="cl-big">' + g.done + ' done</p><p>' + (rec && b ? 'New best! ' : b ? 'Your best is ' + Math.max(b, g.done) + '. ' : '') + say + '</p>' + btns('Play again') + '<p class="cl-sm"><a href="/build-your-board">Try it on your real work</a></p>'); veil.querySelector('.cl-start').focus({ preventScroll: true });
  }
  const KEY = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  document.addEventListener('keydown', (e) => { if (!g || g.over || !veil.hidden || /INPUT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; const d = KEY[e.key]; if (d) { e.preventDefault(); g.turn(d); } else if (e.key === 'p' || e.key === 'Escape') setPause(!paused); });
  let sx = 0, sy = 0; cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', (e) => { if (!sx || !g) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; g.turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); sx = e.clientX; sy = e.clientY; });
  cv.addEventListener('pointerup', () => { sx = 0; }); document.addEventListener('visibilitychange', () => { if (document.hidden && veil.hidden) setPause(true); });
  show('<p class="cl-big">Carry Less</p><p>Pick up jobs and bring them to DONE. Past three, your cart slows down.</p>' + btns('Play') + '');
  const seat = () => { const m = document.getElementById('game-mount'); if (m && host.parentNode !== m) { m.replaceChildren(host); draw(); } };
  seat(); new MutationObserver(seat).observe(document.getElementById('app'), { childList: true }); addEventListener('resize', draw);
})();
