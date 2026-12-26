/* Tool pages: switch examples and copy the coach. No forms, nothing saved, nothing sent. */
(function () {
  const app = document.getElementById('app'), pick = (r, i) => { r.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === String(i)))); r.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== String(i); }); r.dataset.on = i; };
  app.addEventListener('click', async (e) => {
    const r = e.target.closest('.take'); if (!r) return; const c = e.target.closest('[data-pick]'); if (c) return pick(r, c.dataset.pick);
    const o = e.target.closest('[data-more]'); if (o) { const p = o.previousElementSibling, on = p.classList.toggle('open'); o.setAttribute('aria-expanded', String(on)); o.textContent = on ? 'Show less' : 'See the whole page'; if (!on) p.scrollIntoView({ block: 'center' }); return; }
    const b = e.target.closest('[data-coach]'); if (!b) return; const pane = r.querySelector('[data-pane="' + (r.dataset.on || 0) + '"]');
    const text = r.querySelector('.lt-pre').textContent + '\n\n' + pane.dataset.tail, st = r.querySelector('[data-say]');
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied! Paste it into a new chat'; st.textContent = 'Copied.'; } catch (x) { b.textContent = 'Couldn\u2019t copy'; st.textContent = 'Open the instructions below and copy them by hand.'; r.querySelector('details').open = true; }
    setTimeout(() => { b.textContent = 'Copy the coach'; }, 3500);
  });
})();
