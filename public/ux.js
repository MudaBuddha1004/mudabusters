/* Share buttons and site search. Everything runs on the visitor's own device. Nothing typed here is sent anywhere. */
(function () {
  const say = (b, t) => { const old = b.innerHTML; b.textContent = t; setTimeout(() => { b.innerHTML = old; }, 2500); live.textContent = t; };
  const live = document.createElement('div'); live.setAttribute('role', 'status'); live.className = 'sr'; document.body.appendChild(live);
  async function share(b) {
    const url = location.origin + location.pathname, title = document.title.split(' | ')[0];
    if (navigator.share) { try { await navigator.share({ title, url }); } catch (e) { if (e.name !== 'AbortError') copy(b, url); } return; }
    copy(b, url);
  }
  async function copy(b, url) { try { await navigator.clipboard.writeText(url); say(b, 'Link copied. Paste it anywhere.'); } catch (e) { say(b, url); } }

  const ALSO = { anxious: 'calm stress breathe', anxiety: 'calm stress breathe', panic: 'calm breathe alarm', stressed: 'stress calm', mad: 'anger alarm', angry: 'anger alarm', anger: 'amygdala moves', tired: 'sleep food', insomnia: 'sleep', nap: 'sleep', snoring: 'sleep apnea', nights: 'sleep shift', bedtime: 'sleep', coffee: 'caffeine', focus: 'four slots attention', adhd: 'focus slots attention', sensor: 'biofeedback', pulse: 'biofeedback', holistic: 'body brain', memory: 'four slots hippocampus', distracted: 'focus attention', overwhelmed: 'slots board', procrastinate: 'habit reward', motivation: 'reward dopamine', forget: 'memory', messy: '5s', clutter: '5s', organize: '5s', veteran: 'veterans', military: 'veterans', marine: 'veterans', trauma: 'ptsd veterans', nightmares: 'ptsd veterans', kanban: 'board', scrum: 'board scrum', gemba: 'waste walk', muda: 'waste walk', lean: 'waste 5s', why: 'problem solver', whys: 'problem solver', root: 'problem solver', cause: 'problem solver', a3: 'problem solver', fix: 'problem solver', mistake: 'problem solver', mistakes: 'problem solver', solve: 'problem solver', sop: 'standard work', procedure: 'standard work checklist', instructions: 'standard work checklist', checklist: 'standard work', training: 'standard work memory', dave: 'standard work', meeting: 'huddle', standup: 'huddle', agenda: 'huddle', template: 'standard work huddle 5s', newsletter: 'good shift', studies: 'research sources', citations: 'research sources', diet: 'food', hungry: 'food hunger', breathing: 'breathe vagus', vagal: 'vagus', polyvagal: 'porges vagus', phone: 'contact', email: 'contact' };
  const CRISIS = /suicid|kill (my|him|her)|end (it all|my life)|want to die|self.?harm|hurt(ing)? myself|cut(ting)? myself|crisis|overdose|988|hopeless|no reason to live|better off (dead|without me)/i;
  let idx = null, box, input, list, last;
  const norm = (s) => s.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();
  const stem = (w) => w.length > 4 ? w.replace(/(ing|ers|ies|es|s)$/, '') : w;
  function find(q) {
    const base = norm(q).split(' ').filter((w) => w.length > 1 && !/^(the|and|for|how|what|why|are|can|you|my|do|to|is|of|in|me|with|does)$/.test(w));
    const extra = base.flatMap((w) => (ALSO[w] || '').split(' ')).filter(Boolean);
    const score = (p) => { let t = 0, hit = 0; for (const [ws, m] of [[base, 1], [extra, 0.6]]) for (const w0 of ws) { const w = stem(w0), re = new RegExp('\\b' + w, 'g'); let k = 0;
        if (re.test(p.a)) k += 12; if ((p.k.match(re) || []).length) k += 6; k += Math.min(4, (p.b.match(re) || []).length); if (k) { t += k * m; if (m === 1) hit++; } } return base.length && !hit && !extra.length ? 0 : t * (base.length ? (hit + 0.5) / (base.length + 0.5) : 1); };
    return idx.map((p) => [score(p), p]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 7).map((x) => x[1]);
  }
  const load = async () => { if (!idx) { try { idx = await (await fetch('/search.json')).json(); } catch (e) {} } return idx; };
  window.MBS = { CRISIS, find: async (q) => ((await load()) ? find(q) : []) };
  /* saved pages: a short list on this device */
  const here = () => '/' + location.pathname.replace(/^\/|\.html$/g, '').replace(/^index$/, ''), sv = () => { try { const a = JSON.parse(localStorage.getItem('mb-saved') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const star = () => document.querySelectorAll('[data-save]').forEach((b) => { const on = sv().some((x) => x.u === here()), t = on ? 'Saved. Tap to remove' : 'Save this page'; if (b.textContent !== t) { b.textContent = t; b.setAttribute('aria-pressed', String(on)); } });
  star(); new MutationObserver(star).observe(document.getElementById('app'), { childList: true });
  document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('[data-save]')) return; const a = sv(), u = here(), on = a.some((x) => x.u === u), h = document.querySelector('h1'); const n = on ? a.filter((x) => x.u !== u) : a.concat({ u, t: (h ? h.textContent.trim() : document.title).slice(0, 80) }).slice(-30); try { localStorage.setItem('mb-saved', JSON.stringify(n)); live.textContent = on ? 'Removed.' : 'Saved on this device. You’ll see it on the home page.'; } catch (x) { live.textContent = 'Your browser wouldn’t save it.'; } star(); });
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  function row(p) { const li = el('li'), a = el('a', 'sres'); a.href = p.u; a.append(el('b', '', p.t), el('span', '', p.d)); li.append(a); return li; }
  function draw() {
    const q = input.value.trim(); list.replaceChildren(); const st = box.querySelector('.scount'); const cr = box.querySelector('.scris'); cr.hidden = !CRISIS.test(q);
    if (!cr.hidden) { st.textContent = ''; return; }
    if (!idx) { st.textContent = 'Search needs a signal the first time you use it.'; return; }
    if (q.length < 2) { st.textContent = 'Popular pages'; ['start-here', 'waste-walk', 'vagus-nerve', 'for-veterans', '4-slot-brain'].forEach((u) => { const p = idx.find((x) => x.u.includes(u)); if (p) list.append(row(p)); }); return; }
    const r = find(q); r.forEach((p) => list.append(row(p)));
    st.textContent = r.length ? (r.length === 1 ? '1 page' : r.length + ' pages') : (cr.hidden ? 'Nothing for that yet. Try one word, like sleep, stress or 5S.' : '');
  }
  function make() {
    box = document.createElement('dialog'); box.className = 'sbox'; box.setAttribute('aria-label', 'Search the site');
    box.innerHTML = '<div class="sin"><div class="stop"><label for="sq">What do you need?</label><button type="button" class="sx" aria-label="Close search">\u2715</button></div><input id="sq" type="search" autocomplete="off" autocapitalize="off" enterkeyhint="search" placeholder="sleep, stress, 5S"><div class="scris" hidden><b>You matter, and you can talk to someone right now.</b><p>Call or text 988, day or night. If you\'re a veteran, press 1 after you call, or text 838255. If someone is in immediate danger, call 911.</p><div><a href="tel:988">Call 988</a><a href="sms:988">Text 988</a></div></div><p class="scount" role="status"></p><ul class="slist"></ul></div>';
    document.body.appendChild(box); input = box.querySelector('input'); list = box.querySelector('ul');
    input.addEventListener('input', draw); input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = list.querySelector('a'); if (a && box.querySelector('.scris').hidden && input.value.trim().length > 1) a.click(); } });
    box.querySelector('.sx').addEventListener('click', () => box.close()); box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => { document.body.style.overflow = ''; const b = document.querySelector('[data-search]'); if (b) b.focus(); });
  }
  async function open() { if (!box) make(); document.body.style.overflow = 'hidden'; box.showModal(); input.value = ''; input.focus();
    await load(); draw(); }
  const calm = () => document.documentElement.classList.contains('calm');
  const paint = () => document.querySelectorAll('[data-calm]').forEach((b) => { const v = String(calm()); if (b.getAttribute('aria-pressed') !== v) { b.setAttribute('aria-pressed', v); b.textContent = calm() ? 'Turn off calm view' : 'Turn on calm view'; } });
  paint(); new MutationObserver(paint).observe(document.getElementById('app'), { childList: true });
  document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('[data-calm]')) return; document.documentElement.classList.toggle('calm'); try { localStorage.setItem('mb-calm', calm() ? '1' : '0'); } catch (x) {} paint(); live.textContent = calm() ? 'Calm view is on.' : 'Calm view is off.'; });
  document.addEventListener('click', (e) => { const s = e.target.closest && e.target.closest('[data-share]'); if (s) return void share(s); if (e.target.closest && e.target.closest('[data-search]')) open(); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') && !(box && box.open)) { e.preventDefault(); open(); } });
})();
