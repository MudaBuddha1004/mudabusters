/* Standard Work Builder. Saves on this device only. */
(function () {
  const M = window.MBT, { esc, h } = M, KEY = 'mb-standard1';
  const EX = [
    ['Close out a service call', { who: 'The tech, then the office', start: "The work is done and you're still on site", done: "The invoice goes out the same day and nobody has to chase anything", need: 'Phone, work order, parts list', steps: [
      ['Walk the customer through what you did', 'Show them it works before you pack up', "If something's off, you're still there to fix it", 5],
      ['Take photos of the finished work', 'One wide and one close', 'The office can answer questions without calling you', 2],
      ['Write down every part you used', 'Count the empty packages. Don\u2019t go from memory', "Parts you forget don't get billed or restocked", 3],
      ['Write what you did in two or three sentences', "What was wrong, what you fixed and what's left", 'The customer reads this on the invoice', 3],
      ["Get the customer's OK", 'A signature or a text, before you leave', 'It heads off arguments later', 1],
      ['Send it all in before you drive off', 'Check that it says sent', 'Sent today means billed today', 1],
      ['Office: check it and send the invoice', 'Hours, parts and photos are all there', 'It only has to go out once', 5]] }],
    ['Take a service call', { who: 'Whoever answers the phone', start: 'The phone rings', done: 'The tech could show up without calling the customer back', need: 'Schedule, service area map, call notes page', steps: [
      ['Say the company name and your name', 'Smile. They can hear it', 'They know they called the right place', 1],
      ['Ask what\u2019s going on and write it in their words', "Don't guess at the fix", 'The tech hears what the customer sees', 2],
      ["Ask if it can wait", "Follow the shop's own rule for emergencies before you go on", 'The urgent ones go first', 1],
      ['Get the name, address and phone number', 'Read the number back to them', 'One wrong digit costs a whole trip', 1],
      ['Ask how to get in', 'Gate code, dogs, parking and who will be there', "Nobody sits in the driveway waiting", 1],
      ['Give a time window and say it twice', 'Offer two choices', "They're home when you get there", 1],
      ['Send the notes to the tech while you still have them on the line', 'Read it once as if you were the tech', "It's faster to ask now than to call back", 2]] }],
    ['Restock the van', { who: 'The person who drives it', start: 'Friday, after the last job', done: 'Every bin is at its mark and Monday can start without a supply run', need: 'Van stock list, order sheet, trash bag', steps: [
      ['Pull out the trash and empty boxes', 'Check the cab too', "You can't count what you can't see", 5],
      ['Put loose parts back in their own bins', "If it has no bin, set it aside", 'Next week you grab it without looking', 5],
      ['Count each bin against the list', 'Only write down what is under the mark', 'You restock what you use and skip what you have', 8],
      ['Fill what you can from the shop shelf', 'Take the oldest first', 'Less buying and less waste', 8],
      ['Write what the shelf is short on the order sheet', 'Part number and how many', 'The office can order it in one go', 3],
      ['Take one photo with the doors open', 'Compare it with the photo from last week', 'You can spot a problem in five seconds', 1]] }],
    ['Order material for a job', { who: 'Project lead and the office', start: 'The job is on the schedule', done: 'Everything is checked in and set aside two days before the job', need: 'Material list, quote, schedule', steps: [
      ['Check the list against the job notes', 'Look for changes since the quote', "Wrong lists turn into extra trips", 10],
      ['Check the shelf first', "Write the job name on what you're taking", "You don't buy what you already own", 10],
      ['Ask what takes a long time to get', 'Order those today', 'One late part holds up the whole job', 5],
      ['Place the order with the job name on it', 'Say where and when you want it', "It doesn't get mixed in with another job", 5],
      ['Put the delivery date on the job', 'Tell the lead if it lands late', "Bad news is cheaper early", 2],
      ['Check it in when it shows up', 'Count it against the order while the driver is there', 'Shorts get fixed that day', 10]] }],
    ["New hire's first day", { who: 'Office and the person training them', start: 'The day before they start', done: 'They know where to be, who to ask and what tomorrow looks like', need: 'Phone, logins, keys, shirt, one-week plan', steps: [
      ['Set up the phone, logins and keys the day before', 'Try every login yourself', "They don't spend the morning waiting on you", 30],
      ['Meet them at the door', 'Use their name and introduce two people', "Everyone's nervous on day one", 10],
      ['Show them where things live', 'Restroom, coffee, supplies and parking', "They won't have to ask for the small stuff", 15],
      ['Introduce the one person they can ask anything', 'Make sure that person has time today', 'New people stay quiet when they feel in the way', 5],
      ['Teach one real job', 'You do it, then they do it, then they explain it', 'They go home having done something', 60],
      ['End the day with two questions', 'What made sense? What didn\u2019t?', 'Their fresh eyes find gaps you stopped seeing', 10]] }],
    ['School morning at home', { who: 'Everybody', start: 'The alarm goes off', done: 'Everyone is out the door on time and nobody yelled', need: 'Bags, shoes, lunches, one clock everyone can see', steps: [
      ['The night before: bags and shoes by the door', 'Homework is in the bag', 'Mornings are a bad time to hunt', 5],
      ['Get dressed before breakfast', 'Clothes were picked last night', 'Fewer decisions while half asleep', 10],
      ['Eat', 'Sitting down, no screens', 'Hungry kids and hungry parents have short fuses', 15],
      ['Teeth, hair and water bottle', 'Set a timer for five minutes', 'The timer nags so you don\u2019t have to', 5],
      ['Stand at the door and say the three things out loud', 'Bag, lunch, coat', 'You catch it before you hit the road', 1]] }]
  ];
  const blank = () => ({ d: '', k: '', w: '', m: '' });
  const fresh = () => ({ co: '', job: '', who: '', start: '', done: '', need: '', keep: '', check: '', per: '', steps: [blank(), blank(), blank()] });
  const tidy = (x) => { const s = fresh(); if (!x || typeof x !== 'object') return s; Object.keys(s).forEach((k) => { if (k !== 'steps' && (typeof x[k] === 'string' || typeof x[k] === 'number')) s[k] = String(x[k]).slice(0, 400); }); if (Array.isArray(x.steps) && x.steps.length) s.steps = x.steps.slice(0, 40).map((q) => { q = q || {}; return { d: String(q.d || '').slice(0, 500), k: String(q.k || '').slice(0, 500), w: String(q.w || '').slice(0, 500), m: String(q.m || '').slice(0, 6) }; }); return s; };
  let S = tidy(M.load(KEY)), undo = null, ticks = {};
  const keep = () => M.save(KEY, S);
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
  const used = (s) => s.steps.filter((q) => (q.d + q.k + q.w).trim());
  const title = (s) => s.job.trim() || 'Standard work';
  const total = (s) => Math.round(used(s).reduce((a, q) => a + num(q.m), 0) * 10) / 10;
  const span = (m) => { if (m < 60) return m + (m === 1 ? ' minute' : ' minutes'); const H = Math.floor(m / 60), r = Math.round(m - H * 60); return H + (H === 1 ? ' hour' : ' hours') + (r ? ' ' + r + ' min' : ''); };
  const empty = (s) => !used(s).length && !['job', 'who', 'start', 'done', 'need'].some((k) => s[k].trim());

  const host = h('<div class="lt"></div>');
  const F = (k, lab, ph, hint) => '<div class="lt-f"><label for="sw-' + k + '">' + lab + (hint ? ' <span>' + hint + '</span>' : '') + '</label><input id="sw-' + k + '" data-k="' + k + '" type="text" maxlength="200" autocomplete="off" placeholder="' + esc(ph) + '"></div>';
  const edit = h('<div>' +
    '<div class="lt-card"><h2>1. Pick a job</h2><p>Start with one of these and change it, or start blank. Pick something people ask you about every week.</p><div class="lt-chips" id="sw-ex" role="group" aria-label="Ready-made examples"></div></div>' +
    '<div class="lt-card"><h2>2. Say what done looks like</h2><div class="lt-two">' + F('job', 'What\u2019s the job?', 'Close out a service call') + F('co', 'Your company or team', 'It goes at the top of the page', '(optional)') + F('who', 'Who does it?', 'The tech, then the office') + F('start', 'It starts when', "The work is done and you're still on site") + F('done', 'It\u2019s done when', 'The invoice is out and nothing is missing') + F('need', 'What do you need first?', 'Phone, work order, parts list') + '</div>' +
    '<details class="lt-more"><summary>Keep it current</summary><div class="lt-two">' + F('keep', 'Who keeps this page up to date?', 'Pat in the office') + F('check', 'When will you look at it again?', 'First Monday of March') + '</div></details></div>' +
    '<div class="lt-card"><h2>3. Write the steps</h2><p>One action in each step. Five to nine is plenty. If you can, write it standing next to the person who does the job.</p><ol class="lt-steps" id="sw-steps"></ol><button type="button" class="lt-b" id="sw-add">+ Add a step</button><div class="lt-sum"><p id="sw-total" role="status"></p><div class="lt-f lt-short"><label for="sw-per">How many times a week do you do it?</label><input id="sw-per" data-k="per" type="text" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="20"></div></div></div>' +
    '<div class="lt-card" id="sw-out"><h2>4. Make it yours</h2><p>Print it and hang it where the work happens. The Word copy is yours to change.</p><div class="lt-row"><button type="button" class="lt-go" id="sw-word">Download for Word</button><button type="button" class="lt-b" id="sw-print">Print or save a PDF</button><button type="button" class="lt-b" id="sw-phone">Use it on my phone</button><button type="button" class="lt-b" id="sw-link">Copy a link for the crew</button></div><p class="lt-note lt-warn" id="sw-warn" role="status"></p><p class="lt-note">The link opens a checklist they can tap through. The page is inside the link itself, so anyone who has it can read it. Leave out names, gate codes and passwords.</p><details class="lt-more" id="sw-see"><summary>See the page</summary><div class="lt-paper" tabindex="0" role="group" aria-label="How the page will look"></div></details></div>' +
    '<div class="lt-card lt-coach" id="sw-coach"><h2>5. Take the coach with you</h2><p>Paste this into any free AI chat. It interviews the person who knows the job, one question at a time, and writes the page for you. Whatever you\u2019ve filled in goes along.</p><div class="lt-row"><button type="button" class="lt-go" id="sw-cc">Copy the coach</button></div><p style="margin:16px 0 6px"><b>Then say one of these</b></p><ul class="lt-say"><li><b>interview</b> Get it out of someone\u2019s head</li><li><b>tighten</b> Make my draft shorter and clearer</li><li><b>test it</b> It plays the new person and tells you where it got lost</li><li><b>two ways</b> Two people do it differently and you need one best way</li><li><b>teach</b> Plan how to train someone on it</li></ul><details class="lt-more"><summary>See the instructions</summary><div class="lt-pre" id="sw-prompt"></div></details><details class="lt-more" id="sw-back"><summary>Bring the draft back</summary><label for="sw-paste">Paste the page your coach printed. It replaces what\u2019s here, and you can undo it.</label><textarea id="sw-paste" rows="7"></textarea><button type="button" class="lt-b" id="sw-load">Load this page</button><p class="lt-note" id="sw-msg" role="status"></p></details><p class="lt-note">Keep names, passwords and customer details out of any AI chat. It can get things wrong, so check the page with the person who does the job.</p></div><p class="lt-undo" hidden><span></span> <button type="button" class="lt-link">Undo</button></p></div>');
  const view = h('<div hidden></div>');
  host.append(edit, view);
  const $ = (q) => edit.querySelector(q);

  function areas() { host.querySelectorAll('textarea.lt-g').forEach((t) => { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = t.scrollHeight + 2 + 'px'; }); }
  function steps(focus) {
    const ol = $('#sw-steps'); ol.replaceChildren(...S.steps.map((q, i) => {
      const li = h('<li class="lt-step"><div class="lt-top"><span class="lt-n" aria-hidden="true">' + (i + 1) + '</span><button type="button" class="lt-i" data-a="up" aria-label="Move step ' + (i + 1) + ' up">\u2191</button><button type="button" class="lt-i" data-a="down" aria-label="Move step ' + (i + 1) + ' down">\u2193</button><button type="button" class="lt-i" data-a="del" aria-label="Remove step ' + (i + 1) + '">\u2715</button></div>' +
        ['d|What do you do?|Start with a verb', 'k|What do you watch for?|The trick to getting it right', 'w|Why does it matter?|So people know when to be picky'].map((x) => { const [k, l, p] = x.split('|'); return '<div class="lt-f"><label for="sw-' + k + i + '"><span class="sr">Step ' + (i + 1) + ': </span>' + l + '</label><textarea class="lt-g" id="sw-' + k + i + '" data-s="' + k + '" rows="1" maxlength="400" placeholder="' + p + '"></textarea></div>'; }).join('') +
        '<div class="lt-f lt-min"><label for="sw-m' + i + '"><span class="sr">Step ' + (i + 1) + ': </span>Minutes</label><input id="sw-m' + i + '" data-s="m" type="text" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="3"></div></li>');
      li.querySelectorAll('[data-s]').forEach((e) => { e.value = q[e.dataset.s]; e.addEventListener('input', () => { q[e.dataset.s] = e.value; keep(); if (e.tagName === 'TEXTAREA') { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; } sums(); }); });
      li.querySelector('[data-a=up]').disabled = !i; li.querySelector('[data-a=down]').disabled = i === S.steps.length - 1;
      li.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { const a = b.dataset.a; let to = i;
        if (a === 'del') { mark('Step ' + (i + 1) + ' removed.'); S.steps.splice(i, 1); if (!S.steps.length) S.steps.push(blank()); to = Math.min(i, S.steps.length - 1); } else { to = a === 'up' ? i - 1 : i + 1; [S.steps[i], S.steps[to]] = [S.steps[to], S.steps[i]]; M.say('Moved to step ' + (to + 1)); }
        keep(); steps(); sums(); const n = ol.children[to]; let f = n.querySelector('[data-a=' + a + ']'); if (f.disabled) f = n.querySelector('textarea'); f.focus(); }));
      return li; }));
    areas(); if (focus != null) ol.children[focus].querySelector('textarea').focus();
  }
  function sums() {
    const t = total(S), p = num(S.per), n = used(S).length;
    $('#sw-total').textContent = !t ? 'Add minutes and you\u2019ll see what this job takes.' : 'About ' + span(t) + ' each time.' + (p ? ' At ' + p + ' a week, that\u2019s about ' + span(Math.round(t * p)) + ' of work every week.' : '') + (n > 9 ? ' That\u2019s a lot of steps. Could it be two jobs?' : '');
    $('#sw-prompt').textContent = coach(); if ($('#sw-see').open) $('.lt-paper').innerHTML = sheet(S);
    if (!empty(S)) $('#sw-warn').textContent = '';
  }
  function fill() { edit.querySelectorAll('[data-k]').forEach((e) => { e.value = S[e.dataset.k]; }); steps(); sums(); chips(); }
  function chips() { $('#sw-ex').replaceChildren(...EX.map(([n, x]) => { const b = h('<button type="button" class="lt-chip"></button>'); b.textContent = n; b.setAttribute('aria-pressed', String(S.job === n)); b.addEventListener('click', () => { mark(empty(S) ? '' : 'Loaded \u201c' + n + '.\u201d'); const co = S.co; S = tidy({ ...x, job: n, co, steps: x.steps.map(([d, k, w, m]) => ({ d, k, w, m })) }); keep(); fill(); M.say(n + ' loaded. Change anything you like.'); }); return b; }), (() => { const b = h('<button type="button" class="lt-chip lt-dash">Start blank</button>'); b.addEventListener('click', () => { mark(empty(S) ? '' : 'Cleared.'); const co = S.co; S = fresh(); S.co = co; keep(); fill(); $('#sw-job').focus(); }); return b; })()); }
  function mark(t) { const u = $('.lt-undo'); if (!t) { u.hidden = true; undo = null; return; } undo = JSON.stringify(S); u.hidden = false; u.querySelector('span').textContent = t; if (t !== 'Cleared.') $('#sw-msg').textContent = ''; }
  $('.lt-undo button').addEventListener('click', () => { if (undo) { S = tidy(JSON.parse(undo)); undo = null; $('.lt-undo').hidden = true; keep(); fill(); M.say('Put back.'); $('#sw-job').focus(); } });
  edit.querySelectorAll('[data-k]').forEach((e) => e.addEventListener('input', () => { S[e.dataset.k] = e.value; keep(); sums(); if (e.dataset.k === 'job') edit.querySelectorAll('#sw-ex .lt-chip').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === S.job))); }));
  $('#sw-add').addEventListener('click', () => { S.steps.push(blank()); keep(); steps(S.steps.length - 1); });

  const facts = (s) => [['Who does it', s.who], ['Starts when', s.start], ['Done when', s.done], ['Have ready', s.need]].filter((x) => x[1].trim());
  const foot = (s) => ['Updated ' + M.today(), s.keep.trim() && 'Kept by ' + s.keep.trim(), s.check.trim() && 'Look at it again: ' + s.check.trim()].filter(Boolean).join('  |  ');
  function sheet(s) {
    const u = used(s), t = total(s), any = (k) => u.some((q) => String(q[k]).trim()), K = any('k'), W = any('w'), N = any('m');
    return '<div class="pg">' + (s.co.trim() ? '<p class="pg-co">' + esc(s.co) + '</p>' : '') + '<h1>' + esc(title(s)) + '</h1><table class="pg-f"><tbody>' + facts(s).map((f) => '<tr><th scope="row">' + f[0] + '</th><td>' + esc(f[1]) + '</td></tr>').join('') + '</tbody></table><table class="pg-s"><thead><tr><th scope="col">Step</th><th scope="col">Do this</th>' + (K ? '<th scope="col">Watch for</th>' : '') + (W ? '<th scope="col">Why</th>' : '') + (N ? '<th scope="col">Min</th>' : '') + '</tr></thead><tbody>' + u.map((q, i) => '<tr><td class="c">' + (i + 1) + '</td><td><b>' + esc(q.d) + '</b></td>' + (K ? '<td>' + esc(q.k) + '</td>' : '') + (W ? '<td>' + esc(q.w) + '</td>' : '') + (N ? '<td class="c">' + esc(q.m) + '</td>' : '') + '</tr>').join('') + '</tbody></table>' + (t ? '<p>About ' + span(t) + ' each time.</p>' : '') + '<p class="pg-n">Found a better way? Write it here and tell the person who keeps this page.</p><div class="pg-l"></div><div class="pg-l"></div><p class="pg-x">' + esc(foot(s)) + '  |  Made free at mudabusters.com</p></div>';
  }
  const ready = () => { if (used(S).length) return true; $('#sw-warn').textContent = 'Write at least one step first, or pick an example up top.'; return false; };
  $('#sw-see').addEventListener('toggle', () => { if ($('#sw-see').open) $('.lt-paper').innerHTML = sheet(S); });
  $('#sw-print').addEventListener('click', () => { if (ready()) M.print(sheet(S)); });
  $('#sw-word').addEventListener('click', (e) => { if (!ready()) return;
    const P = M.para, R = M.run, u = used(S), t = total(S), f = facts(S);
    M.word(M.slug(title(S), 'standard-work') + '.docx', (S.co.trim() ? P(R(S.co, { b: 1, s: 22, c: '3D5A80' }), { after: 0 }) : '') + P(R(title(S), { b: 1, s: 44 }), { style: 'Heading1', after: 160 }) + (f.length ? M.table([1900, 8620], f, { lab: 1 }) : '') + P(R('Steps', { b: 1, s: 26 }), { style: 'Heading2', before: 240, after: 100 }) +
      M.table([700, 3700, 2900, 2500, 720], [['#', 'Do this', 'Watch for', 'Why', 'Min'], ...u.map((q, i) => [String(i + 1), q.d, q.k, q.w, q.m])], { head: 1, bold: [1] }) + (t ? P(R('About ' + span(t) + ' each time.', {}), { before: 120 }) : '') + P(R('Found a better way? Write it here and tell the person who keeps this page.', { b: 1 }), { before: 240, after: 80, keep: 1 }) + M.table([10520], [['\n'], ['\n']], {}) + P(R(foot(S) + '  |  Made free at mudabusters.com', { s: 17, c: '4A5360' }), { before: 160 }), title(S));
    M.flash(e.currentTarget, 'Downloaded'); });

  const pack = (s) => { const a = [1, s.co, s.job, s.who, s.start, s.done, s.need, s.keep, s.check, used(s).map((q) => [q.d, q.k, q.w, q.m])]; const b = new TextEncoder().encode(JSON.stringify(a)); let x = ''; b.forEach((c) => { x += String.fromCharCode(c); }); return btoa(x).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unpack = (t) => { try { const x = atob(t.replace(/-/g, '+').replace(/_/g, '/')); const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(x, (c) => c.charCodeAt(0)))); if (!Array.isArray(a) || a[0] !== 1 || !Array.isArray(a[9])) return null; const [, co, job, who, start, done, need, k, check, st] = a; return tidy({ co, job, who, start, done, need, keep: k, check, steps: st.map((q) => ({ d: q[0], k: q[1], w: q[2], m: q[3] })) }); } catch (e) { return null; } };
  $('#sw-link').addEventListener('click', (e) => { if (ready()) M.copy(e.currentTarget, location.origin + location.pathname + '#sw=' + pack(S), 'Link copied'); });
  $('#sw-phone').addEventListener('click', () => { if (ready()) { ticks = {}; show(S, true); } });

  function show(s, mine) {
    edit.hidden = true; view.hidden = false; const u = used(s);
    view.innerHTML = '<div class="lt-card"><p class="lt-k">' + esc(s.co || 'Checklist') + '</p><h2 tabindex="-1">' + esc(title(s)) + '</h2>' + (facts(s).length ? '<dl class="lt-facts">' + facts(s).map((f) => '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') + '<ul class="lt-check">' + u.map((q, i) => '<li><button type="button" aria-pressed="' + !!ticks[i] + '" data-i="' + i + '"><span class="lt-box" aria-hidden="true"></span><span><b>' + (i + 1) + '. ' + esc(q.d) + '</b>' + (q.k.trim() ? '<span>' + esc(q.k) + '</span>' : '') + '</span></button>' + (q.w.trim() ? '<p>Why: ' + esc(q.w) + '</p>' : '') + '</li>').join('') + '</ul><p id="sw-left" role="status"></p><div class="lt-row"><button type="button" class="lt-b" data-v="again">Start over</button><button type="button" class="lt-b" data-v="print">Print it</button><button type="button" class="lt-b" data-v="edit">' + (mine ? 'Back to editing' : 'Make my own copy') + '</button></div></div>';
    const left = () => { const n = u.length - Object.values(ticks).filter(Boolean).length; view.querySelector('#sw-left').textContent = n ? n + (n === 1 ? ' step' : ' steps') + ' to go' : 'All done. Nice work.'; }; left();
    view.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { const i = b.dataset.i; ticks[i] = !ticks[i]; b.setAttribute('aria-pressed', String(!!ticks[i])); left(); }));
    view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.v; if (v === 'print') return M.print(sheet(s)); if (v === 'again') { ticks = {}; return show(s, mine); }
      if (!mine) { if (!empty(S)) mark('Your copy is open. The page you had before is saved.'); S = tidy(s); keep(); history.replaceState(null, '', location.pathname); }
      view.hidden = true; edit.hidden = false; fill(); top(edit.querySelector('h2')); }));
    top(view.querySelector('h2'));
  }
  const top = (e) => { e.tabIndex = -1; e.focus({ preventScroll: true }); (host.isConnected ? host : e).scrollIntoView({ block: 'start' }); };

  const plain = (s) => 'JOB: ' + s.job + '\nWHO: ' + s.who + '\nSTARTS WHEN: ' + s.start + '\nDONE WHEN: ' + s.done + '\nHAVE READY: ' + s.need + '\nSTEPS\n' + (used(s).map((q, i) => (i + 1) + '. ' + [q.d, q.k, q.w, q.m].map((x) => M.lineup(x).replace(/\|/g, '/')).join(' | ')).join('\n') || '(none yet)');
  const coach = () => `You are my Standard Work coach. Help me get one job out of somebody's head and onto one page that a new person could follow. Be warm, plain and quick. I'm probably busy and on a phone.

HOW TO WORK
- Ask one question at a time and wait for my answer. Keep replies short.
- If I sit down with the person who knows the job, ask your questions so I can read them out loud.
- Never make up a step, a time or a number. If we don't know, put a question mark and tell me who to ask.
- Look for problems in the process, not the person.
- Use my words. No fancy language.

WHAT I CAN SAY
- "interview": ask about the last time this job was really done, from the first thing they touched to the last. After each step ask "What do you do next?" Then go back and ask what a new person gets wrong, what they watch for and why it matters. Finish by asking what goes sideways and what they do then.
- "tighten": cut my draft down. One action in each step, starting with a verb. Five to nine steps. If it needs more, ask if it's really two jobs.
- "test it": act like a careful new person on day one. Walk through my page and tell me every place you'd have to stop and ask. Then help me fix those.
- "two ways": two people do this differently. Ask how each one does it, how long it takes and how often it has to be redone. Help us pick one way to try for two weeks. Keep the good idea from the other one.
- "teach": plan how to train one person. I do it and explain it, they do it, they explain it back, then I check on them the next day and the next week.

EACH STEP HAS FOUR PARTS
- What to do. Starts with a verb.
- What to watch for. The trick or the check that makes it come out right.
- Why it matters. One short reason.
- Minutes. My best guess is fine.

RULES
- Keep out names of customers, passwords, gate codes and anything private. Remind me if I slip.
- Don't write safety, electrical code, legal or medical steps. Leave a line that says "Follow our own rules here" and tell me to check with the person in charge of that.
- Before you finish, ask me who does this job every day and when I'll walk through the page with them.

WHEN I SAY "PRINT IT"
Print the page exactly like this, with nothing added, so I can paste it back into my page builder:

JOB: name of the job
WHO: who does it
STARTS WHEN: what kicks it off
DONE WHEN: what done looks like
HAVE READY: what they need first
STEPS
1. what to do | what to watch for | why it matters | minutes
2. what to do | what to watch for | why it matters | minutes

` + (empty(S) ? "I haven't written anything yet. Start by asking which job I want to write down and why that one." : 'HERE IS WHAT I HAVE SO FAR\n' + plain(S) + '\n\nStart by telling me in one sentence what this page does well. Then ask me the one question that would help it most.');
  $('#sw-cc').addEventListener('click', (e) => M.copy(e.currentTarget, coach(), 'Copied! Paste it into a new chat'));
  function parse(t) {
    const s = fresh(); s.steps = []; let on = false, hit = 0; const lab = [['job', /^(job|title)\b/i], ['who', /^who\b/i], ['start', /^starts?( when)?\b/i], ['done', /^done( when)?\b/i], ['need', /^(have ready|need|you need)\b/i]];
    M.clean(t).split('\n').forEach((raw) => {
      let l = raw.replace(/[*`#]+/g, '').replace(/^\s*[-\u2022>]\s+/, '').trim(); if (!l || /^\|?[\s:|-]+\|?$/.test(l)) return;
      if (/^steps\b/i.test(l) && l.length < 14) { on = true; return; }
      const f = !/\|/.test(l) && lab.find((x) => x[1].test(l) && /^[^:]{1,14}:/.test(l)); if (f) { s[f[0]] = l.slice(l.indexOf(':') + 1).trim(); hit++; return; }
      const n = l.match(/^\|?\s*(\d{1,2})\s*[.):|]\s*(.+)$/); if (!n && !(on && l.includes('|'))) return; if (!n && /what to do/i.test(l)) return;
      const c = (n ? n[2] : l).replace(/^\||\|$/g, '').split('|').map((x) => x.trim()); if (!c[0]) return;
      const m = c[3] || ''; s.steps.push({ d: c[0], k: c[1] || '', w: c[2] || '', m: (m.match(/\d+(\.\d+)?/) || [''])[0] });
    });
    return s.steps.length ? s : (hit > 1 ? Object.assign(s, { steps: [blank()] }) : null);
  }
  $('#sw-load').addEventListener('click', () => { const p = parse($('#sw-paste').value), m = $('#sw-msg');
    if (!p) { m.textContent = 'I couldn\u2019t find any steps in that. Ask your coach to \u201cprint it\u201d and paste the whole thing.'; return; }
    mark('Your coach\u2019s draft is loaded.'); const o = S; S = tidy({ ...p, co: o.co, keep: o.keep, check: o.check, per: o.per }); keep(); fill(); $('#sw-paste').value = ''; m.textContent = 'Loaded ' + used(S).length + ' steps. Scroll up to check them.'; });

  M.seat('standard-mount', host); fill(); setTimeout(areas, 300); window.addEventListener('resize', areas);
  const open = () => { const t = (location.hash.match(/^#sw=(.+)$/) || [])[1]; if (!t) return; const s = unpack(t); if (s && used(s).length) { ticks = {}; show(s, false); } else M.say('That link looks cut off. Ask for it again.'); };
  open(); window.addEventListener('hashchange', open);
})();
