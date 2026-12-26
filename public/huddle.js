/* Daily Huddle Board. Saves on this device only. */
(function () {
  const M = window.MBT, { esc, h } = M, KEY = 'mb-huddle1', DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const TOP = [
    { k: 'win', t: 'Good news', q: 'What went right yesterday? Who helped you out?', m: 1 },
    { k: 'jobs', t: 'Today', q: 'Who is going where, and what does done look like by tonight?', m: 3 },
    { k: 'nums', t: 'Our numbers', q: 'Are we where we said we\u2019d be? If not, what got in the way?', m: 1 },
    { k: 'stuck', t: 'In the way', q: 'What could stop you today? Who will clear it, and by when?', m: 4 },
    { k: 'fix', t: 'One small fix', q: 'What\u2019s one thing we could make easier this week?', m: 1 }
  ];
  const KIND = {
    trades: ['Trades', { job: 'Smith kitchen rough-in', who: 'Truck 2', what: 'Breakers and the gate code', stuck: 'Permit isn\u2019t back yet', own: 'Office', by: 'Noon today', win: 'Truck 1 finished a day early', fix: 'Load tomorrow\u2019s material the night before', nums: [['Jobs finished', '6'], ['Extra trips for parts', '0'], ['Tickets turned in same day', '6']], time: '6:45 a.m.', place: 'By the trucks', jobs: 'Who\u2019s going where', need: 'What are they missing?' }],
    office: ['Office', { job: 'Send out Friday\u2019s invoices', who: 'Front desk', what: 'Two missing work orders', stuck: 'Printer is down', own: 'Sam', by: '10 a.m.', win: 'Zero missed calls yesterday', fix: 'One shared folder for open quotes', nums: [['Calls returned same day', '100%'], ['Invoices waiting', '3'], ['Quotes sent', '5']], time: '8:15 a.m.', place: 'At the board', jobs: 'What has to happen today', need: 'What\u2019s missing?' }],
    shop: ['Shop or plant', { job: 'Run the bracket order', who: 'Line 1', what: 'More bar stock', stuck: 'Saw blade is dull', own: 'Maintenance', by: 'First break', win: 'No rework all day', fix: 'Mark where the pallet jack lives', nums: [['Finished today', '120'], ['Pieces we had to redo', '0'], ['Orders shipped on time', '100%']], time: 'Start of shift', place: 'At the line', jobs: 'What we\u2019re running', need: 'What\u2019s missing?' }],
    food: ['Restaurant', { job: 'Party of 12 at 6:30', who: 'Section 3', what: 'Two high chairs', stuck: 'Out of salmon', own: 'Kitchen', by: 'Before doors open', win: 'Fastest Friday we\u2019ve had', fix: 'Prep lemons before lunch', nums: [['Ticket time, minutes', '14'], ['Dishes sent back', '0'], ['Tables turned', '40']], time: '3:45 p.m.', place: 'By the pass', jobs: 'What\u2019s on tonight', need: 'What\u2019s missing?' }],
    home: ['Family', { job: 'Soccer at 5', who: 'Dad drives', what: 'Clean socks', stuck: 'Permission slip', own: 'Mom', by: 'Tonight', win: 'Everybody made the bus', fix: 'Lunches packed the night before', nums: [['Out the door on time', '5'], ['Dinners at the table', '4']], time: 'Sunday, 6 p.m.', place: 'Kitchen table', jobs: 'What\u2019s coming up', need: 'What do we need?' }]
  };
  const monday = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const todayIx = () => { const d = new Date().getDay(); return d >= 1 && d <= 5 ? d - 1 : 0; };
  const five = () => ['', '', '', '', ''];
  const fresh = (k) => { const x = KIND[k || 'trades'][1]; return { kind: k || 'trades', co: '', time: '', place: '', lead: '', wk: monday(), win: '', fix: '', jobs: [{ a: '', b: '', c: '' }], stuck: [{ a: '', b: '', c: '', ok: false }], nums: x.nums.map(([n]) => ({ n, g: '', d: five() })), top: TOP.map((t) => ({ ...t })) }; };
  const str = (v, n) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n || 300) : '');
  const tidy = (x) => { if (!x || typeof x !== 'object') return fresh(); const s = fresh(KIND[x.kind] ? x.kind : 'trades'); ['co', 'time', 'place', 'lead', 'win', 'fix', 'wk'].forEach((k) => { if (x[k] != null) s[k] = str(x[k]); });
    ['jobs', 'stuck'].forEach((k) => { if (Array.isArray(x[k]) && x[k].length) s[k] = x[k].slice(0, 40).map((r) => ({ a: str(r.a), b: str(r.b), c: str(r.c), ...(k === 'stuck' ? { ok: !!r.ok } : {}) })); });
    if (Array.isArray(x.nums)) s.nums = x.nums.slice(0, 6).map((r) => ({ n: str(r.n, 60), g: str(r.g, 12), d: DAYS.map((_, i) => str((r.d || [])[i], 12)) }));
    if (Array.isArray(x.top) && x.top.length === TOP.length) s.top = TOP.map((t, i) => ({ ...t, q: str(x.top[i].q) || t.q, m: Math.min(15, Math.max(0, Number(x.top[i].m) || 0)) })); return s; };
  let S = tidy(M.load(KEY)), day = todayIx(), undo = null, run = null;
  const keep = () => M.save(KEY, S);
  const X = () => KIND[S.kind][1];
  const jobs = () => S.jobs.filter((r) => (r.a + r.b + r.c).trim()), stuck = () => S.stuck.filter((r) => (r.a + r.b + r.c).trim()), open = () => stuck().filter((r) => !r.ok), nums = () => S.nums.filter((r) => r.n.trim());
  const mins = () => S.top.reduce((a, t) => a + t.m, 0);
  const blank = () => !jobs().length && !stuck().length && !S.win.trim() && !S.fix.trim() && !S.nums.some((n) => n.d.some((v) => v.trim()));
  const join = (r) => [r.b && r.a ? r.b + ': ' + r.a : r.a || r.b].filter(Boolean)[0] || '';

  const host = h('<div class="lt"></div>');
  const I = (id, lab, ph, hint) => '<div class="lt-f"><label for="hd-' + id + '">' + lab + (hint ? ' <span>' + hint + '</span>' : '') + '</label><input id="hd-' + id + '" data-k="' + id + '" type="text" maxlength="160" autocomplete="off" placeholder="' + esc(ph || '') + '"></div>';
  const edit = h('<div>' +
    '<div class="lt-card"><h2>1. Set it up once</h2><p style="margin-bottom:10px"><b>What kind of team is it?</b></p><div class="lt-chips" id="hd-kind" role="group" aria-label="What kind of team is it?"></div><div class="lt-two">' + I('co', 'Company or team name', 'It goes at the top of the board') + I('time', 'When do you meet?') + I('place', 'Where?') + I('lead', 'Who runs it this week?', 'Take turns') + '</div></div>' +
    '<div class="lt-card" id="hd-board"><h2>2. Fill in today</h2><div id="hd-week" class="lt-week" hidden><p><b>It\u2019s a new week.</b> Clear last week\u2019s numbers?</p><div class="lt-row"><button type="button" class="lt-b" id="hd-wk1">Clear them</button><button type="button" class="lt-b" id="hd-wk0">Keep them</button></div></div>' +
      '<div class="lt-f"><label for="hd-win">Good news from yesterday</label><input id="hd-win" data-k="win" type="text" maxlength="160" autocomplete="off"></div>' +
      '<h3 id="hd-jh"></h3><ul class="lt-rows" id="hd-jobs"></ul><button type="button" class="lt-b" data-add="jobs">+ Add one</button>' +
      '<h3>Our numbers</h3><p>Three at most. Pick numbers the crew can change today.</p><div class="lt-chips" id="hd-days" role="group" aria-label="Which day?"></div><ul class="lt-rows" id="hd-nums"></ul><button type="button" class="lt-b" id="hd-addn">+ Add a number</button>' +
      '<h3>In the way</h3><p>Every one gets a person and a time. If nobody owns it, it\u2019ll be here tomorrow.</p><ul class="lt-rows" id="hd-stuck"></ul><button type="button" class="lt-b" data-add="stuck">+ Add one</button>' +
      '<div class="lt-f" style="margin-top:22px"><label for="hd-fix">One small fix this week</label><input id="hd-fix" data-k="fix" type="text" maxlength="160" autocomplete="off"></div></div>' +
    '<div class="lt-card" id="hd-run"><h2>3. Run it</h2><p id="hd-len"></p><div class="lt-row"><button type="button" class="lt-go" id="hd-go">Start the huddle</button></div><details class="lt-more"><summary>Change the questions or the times</summary><ul class="lt-rows" id="hd-top"></ul></details></div>' +
    '<div class="lt-card" id="hd-out"><h2>4. Make it yours</h2><p>Print it for the wall and write on it with a marker. The Excel copy is yours to change.</p><div class="lt-row"><button type="button" class="lt-go" id="hd-xl">Download for Excel</button><button type="button" class="lt-b" id="hd-print">Print or save a PDF</button><a class="lt-b" id="hd-sms" href="#">Text the recap</a><button type="button" class="lt-b" id="hd-copy">Copy the recap</button><button type="button" class="lt-b" id="hd-kan">Send what\u2019s stuck to my board</button></div><p class="lt-note lt-warn" id="hd-omsg" role="status"></p><details class="lt-more" id="hd-see"><summary>See the page</summary><div class="lt-paper" tabindex="0" role="group" aria-label="How the page will look"></div></details><div class="lt-week" style="margin-top:18px"><p><b>Ready for tomorrow?</b> This clears the good news and anything you marked done. Your jobs and whatever is still stuck stay put.</p><div class="lt-row"><button type="button" class="lt-b" id="hd-next">Set up tomorrow</button></div></div></div>' +
    '<div class="lt-card lt-coach" id="hd-coach"><h2>5. Take the coach with you</h2><p>Paste this into any free AI chat. It gets you ready in two minutes, then turns your messy notes into who does what by when. Your board goes along.</p><div class="lt-row"><button type="button" class="lt-go" id="hd-cc">Copy the coach</button></div><p style="margin:16px 0 6px"><b>Then say one of these</b></p><ul class="lt-say"><li><b>get me ready</b> Talking points for this morning</li><li><b>after</b> Turn my notes into a clean list</li><li><b>too long</b> Get it back under ten minutes</li><li><b>quiet crew</b> Questions that get people talking</li><li><b>numbers</b> Pick the one or two worth tracking</li></ul><details class="lt-more"><summary>See the instructions</summary><div class="lt-pre" id="hd-prompt"></div></details><details class="lt-more" id="hd-back"><summary>Bring the list back</summary><label for="hd-paste">Paste the board your coach printed. It replaces today\u2019s lists, and you can undo it.</label><textarea id="hd-paste" rows="7"></textarea><button type="button" class="lt-b" id="hd-load">Load this board</button><p class="lt-note" id="hd-msg" role="status"></p></details><p class="lt-note">Keep customer details, health news and anything private out of any AI chat. First names or truck numbers are plenty.</p></div>' +
    '<p class="lt-undo" hidden><span></span> <button type="button" class="lt-link">Undo</button></p></div>');
  const live = h('<div hidden></div>'); host.append(edit, live);
  const $ = (q) => edit.querySelector(q);

  const LAB = { jobs: () => [['b', S.kind === 'home' ? 'Who' : 'Who or which crew', X().who], ['a', S.kind === 'home' ? 'What' : 'Job', X().job], ['c', X().need, X().what]], stuck: () => [['a', 'What\u2019s in the way?', X().stuck], ['b', 'Who clears it?', X().own], ['c', 'By when?', X().by]] };
  function rows(k, focus) {
    const ul = $('#hd-' + k), word = k === 'jobs' ? 'Job' : 'Item'; ul.replaceChildren(...S[k].map((r, i) => {
      const li = h('<li class="lt-r' + (r.ok ? ' ok' : '') + '">' + LAB[k]().map(([f, l, p]) => '<div class="lt-f"><label for="hd-' + k + f + i + '"><span class="sr">' + word + ' ' + (i + 1) + ': </span>' + esc(l) + '</label><input id="hd-' + k + f + i + '" data-f="' + f + '" type="text" maxlength="160" autocomplete="off" placeholder="' + (i ? '' : esc(p)) + '"></div>').join('') + '<div class="lt-rb">' + (k === 'stuck' ? '<button type="button" class="lt-i lt-w" data-ok aria-pressed="' + r.ok + '">' + (r.ok ? '\u2713 Cleared' : 'Mark it cleared') + '</button>' : '') + '<button type="button" class="lt-i" data-del aria-label="Remove ' + word.toLowerCase() + ' ' + (i + 1) + '">\u2715</button></div></li>');
      li.querySelectorAll('[data-f]').forEach((e) => { e.value = r[e.dataset.f]; e.addEventListener('input', () => { r[e.dataset.f] = e.value; keep(); after(); }); });
      const ok = li.querySelector('[data-ok]'); if (ok) ok.addEventListener('click', () => { r.ok = !r.ok; keep(); rows(k); after(); ul.children[i].querySelector('[data-ok]').focus(); });
      li.querySelector('[data-del]').addEventListener('click', () => { mark('Removed.'); S[k].splice(i, 1); if (!S[k].length) S[k].push({ a: '', b: '', c: '', ...(k === 'stuck' ? { ok: false } : {}) }); keep(); rows(k, Math.min(i, S[k].length - 1)); after(); });
      return li; })); if (focus != null) ul.children[focus].querySelector('input').focus();
  }
  function numbers(focus) {
    $('#hd-days').replaceChildren(...DAYS.map((d, i) => { const b = h('<button type="button" class="lt-chip" aria-pressed="' + (i === day) + '">' + d + '</button>'); b.addEventListener('click', () => { day = i; numbers(); $('#hd-days').children[i].focus(); }); return b; }));
    const ul = $('#hd-nums'); ul.replaceChildren(...S.nums.map((r, i) => { const li = h('<li class="lt-r lt-num"><div class="lt-f lt-wide"><label for="hd-n' + i + '"><span class="sr">Number ' + (i + 1) + ': </span>What you count</label><input id="hd-n' + i + '" type="text" maxlength="60" autocomplete="off"></div><div class="lt-f"><label for="hd-g' + i + '"><span class="sr">Number ' + (i + 1) + ': </span>Goal</label><input id="hd-g' + i + '" type="text" maxlength="12" autocomplete="off"></div><div class="lt-f"><label for="hd-d' + i + '"><span class="sr">Number ' + (i + 1) + ': </span>' + DAYS[day] + '</label><input id="hd-d' + i + '" type="text" maxlength="12" autocomplete="off"></div><div class="lt-rb"><button type="button" class="lt-i" aria-label="Remove number ' + (i + 1) + '">\u2715</button></div></li>');
      const [a, b, c] = li.querySelectorAll('input'); b.placeholder = (X().nums.find((q) => q[0] === r.n) || [])[1] || ''; a.value = r.n; b.value = r.g; c.value = r.d[day]; [[a, (v) => { r.n = v; }], [b, (v) => { r.g = v; }], [c, (v) => { r.d[day] = v; }]].forEach(([e, f]) => e.addEventListener('input', () => { f(e.value); keep(); after(); }));
      li.querySelector('button').addEventListener('click', () => { mark('Number removed.'); S.nums.splice(i, 1); keep(); numbers(); after(); $('#hd-addn').focus(); }); return li; }));
    $('#hd-addn').hidden = S.nums.length >= 3; if (focus != null) ul.children[focus].querySelector('input').focus();
  }
  function topics() { $('#hd-top').replaceChildren(...S.top.map((t, i) => { const li = h('<li class="lt-r lt-tp"><div class="lt-f lt-wide"><label for="hd-q' + i + '">' + t.t + '</label><textarea class="lt-g" id="hd-q' + i + '" rows="2" maxlength="250"></textarea></div><div class="lt-f"><label for="hd-m' + i + '"><span class="sr">' + t.t + ': </span>Minutes</label><input id="hd-m' + i + '" type="text" inputmode="numeric" maxlength="2" autocomplete="off"></div></li>'); const q = li.querySelector('textarea'), m = li.querySelector('input'); q.value = t.q; m.value = t.m; q.addEventListener('input', () => { t.q = q.value; keep(); after(); }); m.addEventListener('input', () => { t.m = Math.min(15, Math.max(0, parseInt(m.value, 10) || 0)); keep(); after(); }); return li; })); }
  function after() {
    const n = mins(); $('#hd-len').textContent = n ? 'It\u2019s ' + n + (n === 1 ? ' minute' : ' minutes') + ', standing up. You get one question at a time with a clock on it. ' + (n > 15 ? 'That\u2019s long for a huddle. Try to get it under 15.' : 'Skip a topic by setting it to 0.') : 'Give at least one topic a minute.';
    $('#hd-go').disabled = !n; $('#hd-prompt').textContent = coach(); $('#hd-sms').href = 'sms:?&body=' + encodeURIComponent(recap()); if ($('#hd-see').open) $('.lt-paper').innerHTML = sheet(); }
  function fill() {
    $('#hd-kind').replaceChildren(...Object.entries(KIND).map(([k, [n]]) => { const b = h('<button type="button" class="lt-chip" aria-pressed="' + (S.kind === k) + '">' + n + '</button>'); b.addEventListener('click', () => { const old = KIND[S.kind][1].nums, same = S.nums.length === old.length && S.nums.every((r, i) => r.n === old[i][0] && !r.g.trim() && !r.d.some((v) => v.trim())); S.kind = k; if (same) S.nums = X().nums.map(([a]) => ({ n: a, g: '', d: five() })); keep(); fill(); [...$('#hd-kind').children].find((c) => c.textContent === n).focus(); }); return b; }));
    edit.querySelectorAll('[data-k]').forEach((e) => { e.value = S[e.dataset.k]; const p = X()[e.dataset.k]; if (p) e.placeholder = p; });
    $('#hd-jh').textContent = X().jobs; $('#hd-week').hidden = S.wk === monday() || !S.nums.some((r) => r.d.some((v) => v.trim())); if ($('#hd-week').hidden && S.wk !== monday()) { S.wk = monday(); keep(); }
    rows('jobs'); rows('stuck'); numbers(); topics(); after();
  }
  function mark(t) { undo = JSON.stringify(S); const u = $('.lt-undo'); u.hidden = false; u.querySelector('span').textContent = t; }
  $('.lt-undo button').addEventListener('click', () => { if (undo) { S = tidy(JSON.parse(undo)); undo = null; $('.lt-undo').hidden = true; keep(); fill(); M.say('Put back.'); $('#hd-win').focus(); } });
  edit.querySelectorAll('[data-k]').forEach((e) => e.addEventListener('input', () => { S[e.dataset.k] = e.value; keep(); after(); }));
  edit.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.add; S[k].push({ a: '', b: '', c: '', ...(k === 'stuck' ? { ok: false } : {}) }); keep(); rows(k, S[k].length - 1); }));
  $('#hd-addn').addEventListener('click', () => { S.nums.push({ n: '', g: '', d: five() }); keep(); numbers(S.nums.length - 1); });
  $('#hd-wk1').addEventListener('click', () => { mark('Last week\u2019s numbers are cleared.'); S.nums.forEach((r) => { r.d = five(); }); S.wk = monday(); keep(); fill(); $('#hd-win').focus(); });
  $('#hd-wk0').addEventListener('click', () => { S.wk = monday(); keep(); fill(); $('#hd-win').focus(); });
  $('#hd-next').addEventListener('click', () => { mark('Set up for tomorrow.'); S.win = ''; S.stuck = S.stuck.filter((r) => !r.ok); if (!S.stuck.length) S.stuck.push({ a: '', b: '', c: '', ok: false }); keep(); fill(); $('#hd-board').scrollIntoView({ block: 'start' }); $('#hd-win').focus({ preventScroll: true }); M.say('Set up for tomorrow.'); });

  function recap() {
    const o = open(), d = stuck().filter((r) => r.ok), L = [(S.co.trim() ? S.co.trim() + ' huddle' : 'Our huddle') + ', ' + new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })];
    if (S.win.trim()) L.push('', 'GOOD NEWS', S.win.trim()); if (jobs().length) L.push('', 'TODAY', ...jobs().map((r) => '- ' + join(r) + (r.c ? ' (needs: ' + r.c + ')' : '')));
    const n = nums().filter((r) => r.d[day].trim()); if (n.length) L.push('', 'NUMBERS, ' + DAYS[day].toUpperCase(), ...n.map((r) => '- ' + r.n + ': ' + r.d[day] + (r.g ? ' (goal ' + r.g + ')' : '')));
    if (o.length) L.push('', 'IN THE WAY', ...o.map((r) => '- ' + (r.a || 'Something') + (r.b ? '. ' + r.b + ' has it' + (r.c ? ', by ' + r.c : '') : (r.c ? ' (by ' + r.c + ')' : '') + '. Nobody has it yet'))); if (d.length) L.push('', 'CLEARED', ...d.map((r) => '- ' + r.a)); if (S.fix.trim()) L.push('', 'ONE SMALL FIX', S.fix.trim()); return L.join('\n');
  }
  const need = () => { if (!blank()) return true; $('#hd-omsg').textContent = 'Fill in something for today first.'; return false; };
  $('#hd-copy').addEventListener('click', (e) => { if (need()) M.copy(e.currentTarget, recap()); });
  $('#hd-sms').addEventListener('click', (e) => { if (!need()) e.preventDefault(); });
  $('#hd-kan').addEventListener('click', () => { const o = open(); if (!o.length) { $('#hd-omsg').textContent = 'Nothing is stuck right now. Good.'; return; }
    const b = M.load('jaw-board'), cards = b && Array.isArray(b.cards) ? b.cards : [], have = new Set(cards.map((c) => c.text)); o.forEach((r, i) => { const t = ('Clear: ' + r.a + (r.b ? ' (' + r.b + ')' : '') + (r.c ? ', by ' + r.c : '')).slice(0, 200); if (!have.has(t)) { have.add(t); cards.push({ id: 'h' + i + '-' + Date.now(), text: t, col: 'todo' }); } });
    if (M.save('jaw-board', { cards })) location.href = 'build-your-board.html'; else $('#hd-omsg').textContent = 'Your browser wouldn\u2019t save it. Copy the recap instead.'; });

  /* paper and Excel */
  const pad = (a, n, w) => a.concat(Array.from({ length: Math.max(0, n - a.length) }, () => Array(w).fill('')));
  const ago = () => [S.time.trim() && 'We meet: ' + S.time.trim(), S.place.trim(), S.lead.trim() && 'This week\u2019s lead: ' + S.lead.trim()].filter(Boolean).join('  |  ');
  const weekOf = () => { const [y, m, d] = S.wk.split('-').map(Number); return 'Week of ' + new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
  const T = (hd, rs, cl) => '<table class="pg-s ' + (cl || '') + '"><thead><tr>' + hd.map((x) => '<th scope="col">' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' + rs.map((r) => '<tr>' + r.map((c) => '<td>' + (c === '' ? '&nbsp;' : esc(c)) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const jr = () => pad(jobs().map((r) => [r.b, r.a, r.c]), 5, 3), sr = () => pad(stuck().map((r) => [r.a, r.b, r.c, r.ok ? '\u2713' : '']), 5, 4), nr = () => pad(nums().map((r) => [r.n, r.g, ...r.d]), 3, 7);
  const JH = () => LAB.jobs().map((x) => x[1]), SH = ['What\u2019s in the way', 'Who clears it', 'By when', 'Cleared'];
  function sheet() {
    let at = 0; return '<div class="pg wide"><h1>' + esc((S.co.trim() || 'Our') + (S.co.trim() ? ': daily huddle' : ' daily huddle')) + '</h1><p class="pg-co">' + esc([weekOf(), ago()].filter(Boolean).join('  |  ')) + '</p><p class="pg-w"><b>Good news:</b> ' + (esc(S.win) || '&nbsp;') + '</p><div class="pg-2"><div><h2>' + esc(X().jobs) + '</h2>' + T(JH(), jr()) + '</div><div><h2>In the way</h2>' + T(SH, sr()) + '</div></div><h2>Our numbers</h2>' + T(['What we count', 'Goal', ...DAYS], nr(), 'nums') + '<p class="pg-w"><b>One small fix this week:</b> ' + (esc(S.fix) || '&nbsp;') + '</p></div>' +
      '<div class="pg brk"><h1>How we run it</h1><p class="pg-co">' + mins() + ' minutes, standing up. Start on time, even if someone\u2019s late.</p><table class="pg-s"><thead><tr><th scope="col">Clock</th><th scope="col">Topic</th><th scope="col">Ask this</th></tr></thead><tbody>' + S.top.filter((t) => t.m).map((t) => { const a = at; at += t.m; return '<tr><td class="c">' + a + ' to ' + at + '</td><td><b>' + t.t + '</b></td><td>' + esc(t.q) + '</td></tr>'; }).join('') + '</tbody></table><h2>House rules</h2><ul><li>Name the problem, not the person.</li><li>If it takes more than a minute to solve, write it down. Two people stay after.</li><li>Everything in the way gets one person and a time.</li><li>If someone brings up bad news, thank them first.</li></ul><p class="pg-x">Made free at mudabusters.com</p></div>';
  }
  $('#hd-see').addEventListener('toggle', () => { if ($('#hd-see').open) $('.lt-paper').innerHTML = sheet(); });
  $('#hd-print').addEventListener('click', () => M.print(sheet(), true));
  $('#hd-xl').addEventListener('click', (e) => {
    const R = [], mg = [], ht = {}; const add = (r, g, hh) => { R.push(r); const n = R.length; (g || []).forEach((x) => mg.push(x.replace(/#/g, n))); if (hh) ht[n - 1] = hh; }; const fillr = (v, st, n) => Array.from({ length: n }, (_, i) => [i ? '' : v, st]);
    add([[(S.co.trim() ? S.co.trim() + ': daily huddle' : 'Our daily huddle'), 1]], ['A#:G#'], 34); add([[[weekOf(), ago()].filter(Boolean).join('  |  '), 5]], ['A#:G#']); add([]);
    add([['Good news', 4], ...fillr(S.win, 3, 6)], ['B#:G#'], 30); add([]);
    const [a, b, c] = JH(); add([[a, 2], ...fillr(b, 2, 3), ...fillr(c, 2, 3)], ['B#:D#', 'E#:G#']); pad(jobs().map((r) => [r.b, r.a, r.c]), 5, 3).forEach((r) => add([[r[0], 3], ...fillr(r[1], 3, 3), ...fillr(r[2], 3, 3)], ['B#:D#', 'E#:G#'], 30)); add([]);
    const cell = (v) => (/^-?\d+(\.\d+)?$/.test(String(v).trim()) ? Number(v) : v); add([['What we count', 2], ['Goal', 2], ...DAYS.map((d) => [d, 2])]); pad(nums().map((r) => [r.n, r.g, ...r.d]), 3, 7).forEach((r) => add([[r[0], 4], ...r.slice(1).map((v) => [cell(v), 6])], [], 28)); add([]);
    add([...fillr(SH[0], 2, 3), ...fillr(SH[1], 2, 2), [SH[2], 2], [SH[3], 2]], ['A#:C#', 'D#:E#']); pad(stuck().map((r) => [r.a, r.b, r.c, r.ok ? 'Yes' : '']), 5, 4).forEach((r) => add([...fillr(r[0], 3, 3), ...fillr(r[1], 3, 2), [r[2], 3], [r[3], 6]], ['A#:C#', 'D#:E#'], 30)); add([]);
    add([['One small fix', 4], ...fillr(S.fix, 3, 6)], ['B#:G#'], 30); add([['Made free at mudabusters.com', 5]], ['A#:G#']);
    let at = 0; const Q = [[['How we run it', 1]], [[mins() + ' minutes, standing up. Start on time, even if someone\u2019s late.', 5]], [], [['Clock', 2], ['Topic', 2], ['Ask this', 2]], ...S.top.filter((t) => t.m).map((t) => { const x = at; at += t.m; return [[x + ' to ' + at, 6], [t.t, 4], [t.q, 3]]; }), [], [['House rules', 0]], ...['Name the problem, not the person.', 'If it takes more than a minute to solve, write it down. Two people stay after.', 'Everything in the way gets one person and a time.', 'If someone brings up bad news, thank them first.'].map((t) => [[t, 3], ['', 3], ['', 3]])];
    const m2 = ['A1:C1', 'A2:C2'], q0 = Q.length - 4; for (let i = 1; i <= 4; i++) m2.push('A' + (q0 + i) + ':C' + (q0 + i));
    M.excel(M.slug(S.co ? S.co + ' huddle board' : 'Daily huddle board', 'huddle') + '.xlsx', [{ name: 'This week', rows: R, merges: mg, heights: ht, widths: [38, 17, 17, 17, 17, 19, 17] }, { name: 'How we run it', rows: Q, merges: m2, heights: { 0: 34, 4: 38, 5: 38, 6: 38, 7: 38, 8: 38 }, widths: [14, 24, 70] }]); M.flash(e.currentTarget, 'Downloaded'); });

  /* live run */
  const clock = (s) => { const a = Math.abs(s); return Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); };
  function start() { run = { list: S.top.filter((t) => t.m), i: 0, used: S.top.filter((t) => t.m).map(() => 0), at: Date.now(), hold: false, lock: null }; edit.hidden = true; live.hidden = false; awake(); stage(); run.t = setInterval(tick, 250); }
  async function awake() { try { if (navigator.wakeLock && run) run.lock = await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (run && !document.hidden) awake(); });
  const spent = () => run.used[run.i] + (run.hold ? 0 : Date.now() - run.at);
  const bank = () => { run.used[run.i] = spent(); run.at = Date.now(); };
  function tick() { if (!run) return; const lim = run.list[run.i].m * 60, left = lim - Math.floor(spent() / 1000), c = live.querySelector('.hd-c'); if (!c) return; c.textContent = left >= 0 ? clock(left) : '+' + clock(left); live.querySelector('.hd-o').textContent = left >= 0 ? 'left on this one' : 'over. Write it down and let two people stay after.'; live.querySelector('.hd-bar').style.width = Math.max(0, Math.min(100, 100 - left / lim * 100)) + '%'; live.querySelector('.hd-card').classList.toggle('late', left < 0); }
  function stage() {
    const t = run.list[run.i], last = run.i === run.list.length - 1; let mid = '';
    const li = (a) => a.length ? '<ul class="hd-l">' + a.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
    if (t.k === 'jobs') mid = li(jobs().map((r) => join(r) + (r.c ? '. Needs: ' + r.c : ''))) || '<p class="lt-note">Nothing written down yet. Go around the circle.</p>';
    if (t.k === 'nums') mid = '<div class="hd-n">' + S.nums.map((r, i) => '<div class="lt-f"><label for="hl-' + i + '">' + esc(r.n || 'Number ' + (i + 1)) + (r.g ? ' <span>goal ' + esc(r.g) + '</span>' : '') + '</label><input id="hl-' + i + '" data-n="' + i + '" type="text" maxlength="12" autocomplete="off" aria-label="' + esc(r.n) + ', ' + DAYS[day] + '"></div>').join('') + '</div>';
    if (t.k === 'win' || t.k === 'fix') mid = '<div class="lt-f"><label for="hl-x">Write it down</label><input id="hl-x" type="text" maxlength="160" autocomplete="off"></div>';
    if (t.k === 'stuck') mid = li(open().map((r) => (r.a || 'Something') + (r.b ? '. ' + r.b + (r.c ? ', by ' + r.c : '') : (r.c ? ' (by ' + r.c + ')' : '') + '. Who has it?'))) + '<div class="hd-add"><div class="lt-f"><label for="hl-a">What\u2019s in the way?</label><input id="hl-a" type="text" maxlength="160" autocomplete="off"></div><div class="lt-f"><label for="hl-b">Who clears it?</label><input id="hl-b" type="text" maxlength="80" autocomplete="off"></div><div class="lt-f"><label for="hl-c">By when?</label><input id="hl-c" type="text" maxlength="80" autocomplete="off"></div><button type="button" class="lt-b" data-v="add">Add it</button></div>';
    live.innerHTML = '<div class="lt-card hd-card"><p class="lt-k">' + (run.i + 1) + ' of ' + run.list.length + '</p><h2 tabindex="-1">' + t.t + '</h2><p class="hd-q">' + esc(t.q) + '</p><div class="hd-time" role="timer"><span class="hd-c"></span> <span class="hd-o"></span></div><div class="hd-track" aria-hidden="true"><div class="hd-bar"></div></div>' + mid + '<div class="lt-row hd-nav"><button type="button" class="lt-go" data-v="next">' + (last ? 'Finish' : 'Next: ' + run.list[run.i + 1].t) + '</button><button type="button" class="lt-b" data-v="hold" aria-pressed="' + run.hold + '">' + (run.hold ? 'Keep going' : 'Pause') + '</button>' + (run.i ? '<button type="button" class="lt-b" data-v="back">Back</button>' : '') + '<button type="button" class="lt-b" data-v="stop">Stop</button></div></div>';
    const x = live.querySelector('#hl-x'); if (x) { x.value = S[t.k]; x.addEventListener('input', () => { S[t.k] = x.value; keep(); }); }
    live.querySelectorAll('[data-n]').forEach((e) => { const r = S.nums[e.dataset.n]; e.value = r.d[day]; e.addEventListener('input', () => { r.d[day] = e.value; keep(); }); });
    const put = () => { const g = (i) => live.querySelector('#hl-' + i).value.trim(); if (!g('a')) return false; const r = { a: g('a'), b: g('b'), c: g('c'), ok: false }; if (S.stuck.length === 1 && !stuck().length) S.stuck = [r]; else S.stuck.push(r); keep(); return true; };
    live.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.v;
      if (v === 'add') { if (put()) { stage(); M.say('Added.'); live.querySelector('#hl-a').focus(); } else live.querySelector('#hl-a').focus(); return; }
      if (v === 'hold') { bank(); run.hold = !run.hold; b.textContent = run.hold ? 'Keep going' : 'Pause'; b.setAttribute('aria-pressed', String(run.hold)); return; }
      if (t.k === 'stuck') put(); bank(); if (v === 'stop') return stop(false); if (v === 'next' && last) return stop(true); run.i += v === 'next' ? 1 : -1; run.hold = false; run.at = Date.now(); stage(); }));
    tick(); const hd = live.querySelector('h2'); hd.focus({ preventScroll: true }); host.scrollIntoView({ block: 'start' });
  }
  function stop(end) {
    const sec = Math.round(run.used.reduce((a, b) => a + b, 0) / 1000), plan = run.list.reduce((a, t) => a + t.m, 0) * 60; clearInterval(run.t); try { if (run.lock) run.lock.release(); } catch (e) {} run = null; fill();
    if (!end) { live.hidden = true; edit.hidden = false; $('#hd-run').scrollIntoView({ block: 'start' }); $('#hd-go').focus({ preventScroll: true }); return; }
    const o = open(), no = o.filter((r) => !r.b.trim()).length;
    live.innerHTML = '<div class="lt-card"><p class="lt-k">All done</p><h2 tabindex="-1">That took ' + clock(sec) + '</h2><p>' + (sec > plan + 60 ? 'It ran a little long. That\u2019s normal the first week.' : 'Right on time.') + ' ' + (o.length ? o.length + (o.length === 1 ? ' thing is' : ' things are') + ' in the way.' + (no ? ' ' + no + (no === 1 ? ' still needs a name.' : ' still need names.') : ' Every one has a name on it.') : 'Nothing is in the way.') + '</p><div class="lt-pre" style="margin:0 0 16px">' + esc(recap()) + '</div><div class="lt-row"><a class="lt-go" href="sms:?&body=' + encodeURIComponent(recap()) + '">Text the recap</a><button type="button" class="lt-b" data-e="copy">Copy it</button><button type="button" class="lt-b" data-e="back">Back to the board</button></div></div>';
    live.querySelector('[data-e=copy]').addEventListener('click', (e) => M.copy(e.currentTarget, recap())); live.querySelector('[data-e=back]').addEventListener('click', () => { live.hidden = true; edit.hidden = false; $('#hd-board').scrollIntoView({ block: 'start' }); $('#hd-win').focus({ preventScroll: true }); });
    live.querySelector('h2').focus({ preventScroll: true }); host.scrollIntoView({ block: 'start' });
  }
  $('#hd-go').addEventListener('click', start);

  /* coach */
  const plain = () => 'GOOD NEWS: ' + S.win + '\nSMALL FIX: ' + S.fix + '\nJOBS\n' + (jobs().map((r) => '- ' + [r.b, r.a, r.c].map((x) => M.lineup(x).replace(/\|/g, '/')).join(' | ')).join('\n') || '- (none yet)') + '\nIN THE WAY\n' + (open().map((r) => '- ' + [r.a, r.b, r.c].map((x) => M.lineup(x).replace(/\|/g, '/')).join(' | ')).join('\n') || '- (none yet)');
  const coach = () => `You are my huddle coach. I run a short stand-up meeting with my team. Help me keep it quick, useful and kind. I'm busy and probably on a phone, so keep replies short and ask one question at a time.

MY HUDDLE
- Team: ${S.co.trim() || 'ask me'} (${KIND[S.kind][0].toLowerCase()})
- When and where: ${[S.time.trim(), S.place.trim()].filter(Boolean).join(', ') || 'ask me'}
- Length: ${mins()} minutes
- Topics, in order: ${S.top.filter((t) => t.m).map((t) => t.t + ' (' + t.m + ' min)').join(', ')}
- Numbers we track: ${nums().map((r) => r.n + (r.g ? ', goal ' + r.g : '') + (r.d.some((v) => v.trim()) ? ', this week ' + r.d.map((v, i) => DAYS[i] + ' ' + (v.trim() || 'blank')).join(', ') : '')).join('. ') || 'none yet'}

WHAT I CAN SAY
- "get me ready": ask me up to three quick questions about today. Then give me talking points I can read in 30 seconds: one real thank-you, the job most likely to go sideways, and the one thing in the way that matters most.
- "after": I'll paste or talk through messy notes. Turn them into a clean list of what's in the way, who clears it and by when. If something has no name or no time, ask me. Don't guess.
- "too long": ask what we talked about longest. Then tell me what to move out of the huddle and what to say when someone starts solving a problem in the circle.
- "quiet crew": give me three questions that can't be answered with "I'm good."
- "numbers": help me pick one or two numbers the crew can change today. Tell me who will write them down and where they come from.
- "same problem": if something keeps coming back, help me ask why until we reach a cause we can fix this week.

RULES
- Never make up a job, a name, a number or a win. Ask me.
- Look for problems in the process, not the person. No blame.
- If I'm about to call someone out in front of the team, stop me. Help me plan a private talk.
- Keep customer details, health news and private matters out of this chat. Remind me if I slip.
- If I ask about legal, medical or safety matters, send me to the person in charge of that.

WHEN I SAY "PRINT IT"
Print the board exactly like this, with nothing added, so I can paste it back:

GOOD NEWS: one line
SMALL FIX: one line
JOBS
- who | job | what they're missing
IN THE WAY
- what's in the way | who clears it | by when

MY BOARD RIGHT NOW
${plain()}

Start now. ${blank() ? 'My board is empty, so ask me what the team has going on today.' : 'Tell me the one thing on my board you would ask about first, and why.'}`;
  $('#hd-cc').addEventListener('click', (e) => M.copy(e.currentTarget, coach(), 'Copied! Paste it into a new chat'));
  function parse(t) {
    const o = { jobs: [], stuck: [] }; let on = '', hit = 0; const none = (s) => /^\(?(none|none yet|empty|n\/a|blank)\)?\.?$/i.test(s.trim());
    M.clean(t).split('\n').forEach((raw) => { const l = raw.replace(/[*`#]+/g, '').trim(); if (!l || /^\|?[\s:|-]+\|?$/.test(l)) return; let m;
      if ((m = l.match(/^(?:[-\u2022]\s*)?(good news|small fix)\s*:\s*(.*)$/i))) { o[/good/i.test(m[1]) ? 'win' : 'fix'] = none(m[2]) ? '' : m[2]; hit++; return; }
      if (/^jobs\s*:?$/i.test(l)) { on = 'jobs'; hit++; return; } if (/^in the way\s*:?$/i.test(l)) { on = 'stuck'; hit++; return; }
      if (on && /^([-\u2022]|\d+[.)]|\|)/.test(l)) { const c = l.replace(/^([-\u2022]|\d+[.)]|\|)\s*/, '').replace(/\|$/, '').split('|').map((x) => x.trim()); if (none(c[0]) && c.length < 2) return; if (/^(who|what.s in the way)$/i.test(c[0])) return; o[on].push(on === 'jobs' ? (c.length > 1 ? { b: c[0], a: c[1], c: c[2] || '' } : { a: c[0], b: '', c: '' }) : { a: c[0], b: c[1] || '', c: c[2] || '', ok: false }); }
    }); return hit ? o : null;
  }
  $('#hd-load').addEventListener('click', () => { const p = parse($('#hd-paste').value), m = $('#hd-msg'); if (!p) { m.textContent = 'I couldn\u2019t find a board in that. Ask your coach to \u201cprint it\u201d and paste the whole thing.'; return; }
    mark('Your coach\u2019s board is loaded.'); if (p.win != null) S.win = p.win; if (p.fix != null) S.fix = p.fix; if (p.jobs.length) S.jobs = p.jobs; if (p.stuck.length) S.stuck = p.stuck; S = tidy(S); keep(); fill(); $('#hd-paste').value = ''; m.textContent = 'Loaded ' + p.jobs.length + (p.jobs.length === 1 ? ' job and ' : ' jobs and ') + p.stuck.length + ' in the way. Scroll up to check them.'; });

  M.seat('huddle-mount', host); fill();
})();
