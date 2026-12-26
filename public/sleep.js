/* Works backward from wake-up time. Nothing is saved or sent. */
(function () {
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const host = el('div', 'pl sl'); let hrs = 8;
  host.innerHTML = '<p class="pl-h">Plan tonight backward</p><label for="sl-w">When do you have to be up?</label><input id="sl-w" type="time" value="06:00"><p id="sl-q">How much sleep do you want?</p><div class="sl-o" role="group" aria-labelledby="sl-q"></div><ul class="sl-l"></ul><button type="button" class="pl-b">Copy my plan</button><p class="pl-s">This is a target, not a test. One short night is just a short night.</p>';
  const o = host.querySelector('.sl-o'), w = host.querySelector('input'), l = host.querySelector('.sl-l'), b = host.querySelector('.pl-b');
  const f = (m) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), x = String(m % 60).padStart(2, '0'); return (h % 12 || 12) + ':' + x + (h < 12 ? ' a.m.' : ' p.m.'); };
  let rows = [];
  function plan() {
    const p = (w.value || '').split(':').map(Number); if (p.length < 2 || p.some(isNaN)) { rows = []; l.innerHTML = '<li><span>Pick a wake-up time and your plan shows up here.</span></li>'; b.hidden = true; return; } b.hidden = false;
    const up = p[0] * 60 + p[1], out = up - hrs * 60 - 20;
    rows = [[f(out - 360), 'Last coffee', 'Earlier is better. Six hours can still be too close.'], [f(out - 45), 'Write tomorrow down', 'Take five minutes and be specific. Then it isn\u2019t your job until morning.'], [f(out - 30), 'Dim it and slow down', 'Lights low. Do something a little boring.'], [f(out), 'Lights out', 'This gives you about 20 minutes to drift off.'], [f(up), 'Up', 'Try to keep this one the same, even on days off.']];
    l.replaceChildren(...rows.map((r) => { const li = el('li'); li.append(el('b', '', r[0]), el('span', '', '<strong>' + r[1] + '.</strong> ' + r[2])); return li; }));
  }
  [7, 7.5, 8, 9].forEach((h) => { const x = el('button', 'sl-h', h + ' hours'); x.type = 'button'; x.setAttribute('aria-pressed', String(h === hrs)); x.addEventListener('click', () => { hrs = h; o.querySelectorAll('button').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); plan(); }); o.append(x); });
  w.addEventListener('input', plan);
  b.addEventListener('click', async () => { const t = 'My plan for tonight\n' + rows.map((r) => r[0] + '  ' + r[1]).join('\n'); try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Couldn\u2019t copy. Take a screenshot.'; } setTimeout(() => { b.textContent = 'Copy my plan'; }, 2500); });
  plan(); const seat = () => { const m = document.getElementById('sleep-mount'); if (m && host.parentNode !== m) m.replaceChildren(host); };
  seat(); new MutationObserver(seat).observe(document.getElementById('app'), { childList: true });
})();
