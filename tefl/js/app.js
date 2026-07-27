/* ===================================================================
   LevelUp English · TEFL assessment suite
   Single-page app: home → (assessment | grammar | needs analysis)
   =================================================================== */

import { AdaptiveTest, LEVELS } from './engine.js';
import { ENGLISH_ITEMS } from './data/english-items.js';
import { GRAMMAR_ITEMS } from './data/grammar-items.js';
import { NEEDS_LANGS, NEEDS_UI, NEEDS_QUESTIONS } from './data/needs-i18n.js';
import { sendEmail, archiveLocally, mailtoLink, downloadReport, TEACHER_EMAIL } from './email.js';

const view = document.getElementById('view');

const TESTS = {
  english: {
    title: 'English Assessment',
    icon: '🧭',
    bank: ENGLISH_ITEMS,
    opts: { stages: 5, perStage: 4, startLevel: LEVELS.indexOf('B1') },
    blurb: 'An adaptive placement test of vocabulary, grammar in use, reading and listening. The questions adapt to your answers — it gets easier or harder depending on how you do, so every question counts.',
    details: ['20 questions · about 15 minutes', 'Includes listening — use headphones if you can', 'You can’t go back, so answer carefully', 'Your CEFR level (Pre-A1–C2) is calculated at the end']
  },
  grammar: {
    title: 'Grammar Test',
    icon: '🧩',
    bank: GRAMMAR_ITEMS,
    opts: { stages: 5, perStage: 4, startLevel: LEVELS.indexOf('B1') },
    blurb: 'An adaptive grammar diagnostic aligned to the CEFR. Beyond a level, it identifies the specific grammar points you should review — perfect for planning your classes.',
    details: ['20 questions · about 12 minutes', 'Every question targets a specific grammar point', 'You can’t go back, so answer carefully', 'You get a level plus a list of areas to work on']
  }
};

/* ---------------- utilities ---------------- */

function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function show(node) {
  view.replaceChildren(node);
  window.scrollTo({ top: 0 });
}

/* Shuffle a question's options, returning display order + new answer index. */
function shuffled(item) {
  const order = item.options.map((_, i) => i).sort(() => Math.random() - 0.5);
  return { order, answerAt: order.indexOf(item.answer) };
}

/* ---------------- speech (listening items) ---------------- */

const hasTTS = 'speechSynthesis' in window;
function speak(text, onend) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = 0.92;
  const voices = speechSynthesis.getVoices();
  u.voice = voices.find(v => /en[-_](GB|US)/i.test(v.lang) && /google|natural|premium/i.test(v.name))
         || voices.find(v => /^en/i.test(v.lang)) || null;
  if (onend) u.onend = onend;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
if (hasTTS) speechSynthesis.getVoices(); // warm the voice list

/* ---------------- student portal ---------------- */

/* The student signs in once; their identity is attached to every test
   and questionnaire result until "change student" is used. */
function getStudent() {
  try { return JSON.parse(sessionStorage.getItem('tefl-student')); } catch { return null; }
}
function setStudent(s) {
  try {
    if (s) sessionStorage.setItem('tefl-student', JSON.stringify(s));
    else sessionStorage.removeItem('tefl-student');
  } catch { /* private mode — identity just won't survive a refresh */ }
}

function showPortal() {
  const node = h(`
    <div class="stack">
      <section class="hero card">
        <h2>Welcome! 👋</h2>
        <p>Before you start, tell us who you are so your teacher knows whose
        results these are. Then you can take the activities in any order.</p>
        <label class="field"><span>Your full name *</span>
          <input id="p-name" type="text" autocomplete="name" placeholder="e.g. María González"></label>
        <label class="field"><span>Your email (optional)</span>
          <input id="p-email" type="email" autocomplete="email" placeholder="you@example.com"></label>
        <p class="err" id="err" hidden>Please enter your name to continue.</p>
        <button class="primary" id="next">Next ›</button>
      </section>
    </div>`);
  const go = () => {
    const name = node.querySelector('#p-name').value.trim();
    if (!name) { node.querySelector('#err').hidden = false; return; }
    setStudent({ name, email: node.querySelector('#p-email').value.trim() });
    showHome();
  };
  node.querySelector('#next').addEventListener('click', go);
  node.querySelectorAll('input').forEach(i =>
    i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
  show(node);
}

/* ---------------- home ---------------- */

function showHome() {
  const student = getStudent();
  if (!student) { showPortal(); return; }
  const node = h(`
    <div class="stack">
      <section class="hero card">
        <h2>Hi, ${esc(student.name.split(' ')[0])}! 👋</h2>
        <p>These three short activities help your teacher understand your English and design
        the right course for you. Do them in any order — your results are sent to your
        teacher automatically when you finish.</p>
        <p class="student-line">Signed in as <strong>${esc(student.name)}</strong> ·
          <a href="#" id="change-student">not you? change</a></p>
      </section>
      <section class="menu">
        <button class="card menu-card" data-go="english">
          <span class="menu-icon">🧭</span>
          <span class="menu-body"><strong>English Assessment</strong>
          <small>Find your CEFR level (Pre-A1–C2) — vocabulary, reading &amp; listening · ~15 min</small></span>
        </button>
        <button class="card menu-card" data-go="grammar">
          <span class="menu-icon">🧩</span>
          <span class="menu-body"><strong>Grammar Test</strong>
          <small>Adaptive grammar diagnostic with areas to review · ~12 min</small></span>
        </button>
        <button class="card menu-card" data-go="needs">
          <span class="menu-icon">🗺️</span>
          <span class="menu-body"><strong>Needs Analysis</strong>
          <small>Tell your teacher about your goals — in your own language · ~5 min</small></span>
        </button>
      </section>
      <p class="foot-note">Powered by CEFR-aligned adaptive testing · <a href="#" id="teacher-link">teacher area</a></p>
    </div>`);
  node.querySelectorAll('[data-go]').forEach(b =>
    b.addEventListener('click', () => {
      const k = b.dataset.go;
      if (k === 'needs') showNeedsLanguagePicker();
      else showTestIntro(k);
    }));
  node.querySelector('#teacher-link').addEventListener('click', e => { e.preventDefault(); showTeacherArea(); });
  node.querySelector('#change-student').addEventListener('click', e => {
    e.preventDefault();
    setStudent(null);
    showPortal();
  });
  show(node);
}

/* ---------------- test intro ---------------- */

function showTestIntro(kind) {
  const t = TESTS[kind];
  const student = getStudent();
  const node = h(`
    <div class="stack">
      <button class="back-btn" id="back">‹ Back to menu</button>
      <section class="card">
        <h2>${t.icon} ${t.title}</h2>
        <p>${t.blurb}</p>
        <ul class="bullets">${t.details.map(d => `<li>${d}</li>`).join('')}</ul>
        <p class="student-line">Taking the test: <strong>${esc(student.name)}</strong></p>
        <button class="primary" id="start">Start the test</button>
      </section>
    </div>`);
  node.querySelector('#back').addEventListener('click', showHome);
  node.querySelector('#start').addEventListener('click', () => runTest(kind, student));
  show(node);
}

/* ---------------- test runner ---------------- */

function runTest(kind, student) {
  const t = TESTS[kind];
  const session = new AdaptiveTest(t.bank, t.opts);
  nextQuestion();

  function nextQuestion() {
    if (session.done) { showTestResults(kind, student, session.results()); return; }
    const item = session.current();
    if (!item) { showTestResults(kind, student, session.results()); return; }
    const { order, answerAt } = shuffled(item);
    const isListening = item.skill === 'listening';
    const canSpeak = isListening && hasTTS;
    let plays = 0;

    const node = h(`
      <div class="stack">
        <button class="back-btn" id="exit">‹ Back to menu</button>
        <div class="progress"><div class="progress-fill" style="width:${(session.answered / session.total) * 100}%"></div></div>
        <p class="q-count">Question ${session.answered + 1} of ${session.total}</p>
        <section class="card q-card">
          ${canSpeak ? `
            <div class="listen-box">
              <button class="listen-btn" id="play">🔊 Play audio</button>
              <small id="plays-left">You can listen twice</small>
            </div>` : ''}
          ${isListening && !canSpeak ? `<blockquote class="passage">“${esc(item.tts)}”</blockquote>` : ''}
          ${item.passage ? `<blockquote class="passage">${esc(item.passage)}</blockquote>` : ''}
          <h3 class="q-text">${esc(item.text)}</h3>
          <div class="options">
            ${order.map((oi, di) => `<button class="option" data-i="${di}">${esc(item.options[oi])}</button>`).join('')}
          </div>
        </section>
      </div>`);

    node.querySelector('#exit').addEventListener('click', () => {
      if (session.answered === 0 ||
          confirm('Leave this test and go back to the menu? Your progress will be lost.')) {
        if (hasTTS) speechSynthesis.cancel();
        showHome();
      }
    });

    if (canSpeak) {
      const btn = node.querySelector('#play');
      const left = node.querySelector('#plays-left');
      btn.addEventListener('click', () => {
        if (plays >= 2) return;
        plays++;
        btn.disabled = true;
        speak(item.tts, () => {
          if (plays < 2) { btn.disabled = false; left.textContent = 'You can listen once more'; }
          else { left.textContent = 'No plays left'; }
        });
      });
    }

    node.querySelectorAll('.option').forEach(btn =>
      btn.addEventListener('click', () => {
        node.querySelectorAll('.option').forEach(b => (b.disabled = true));
        if (hasTTS) speechSynthesis.cancel();
        session.answer(Number(btn.dataset.i) === answerAt ? item.answer : -1);
        setTimeout(nextQuestion, 180);
      }));
    show(node);
  }
}

/* ---------------- results ---------------- */

const SKILL_NAMES = { vocab: 'Vocabulary', use: 'Grammar in use', reading: 'Reading', listening: 'Listening', grammar: 'Grammar' };

function showTestResults(kind, student, r) {
  const t = TESTS[kind];
  const date = new Date().toLocaleString();
  const skillRows = Object.entries(r.perSkill).map(([s, v]) => {
    const pct = Math.round((v.right / v.total) * 100);
    return `<div class="skill-row"><span>${SKILL_NAMES[s] || s}</span>
      <div class="bar"><div class="bar-fill" style="width:${pct}%"></div></div>
      <span class="skill-score">${v.right}/${v.total}</span></div>`;
  }).join('');

  const weakList = r.weakTopics.length
    ? `<section class="card"><h3>Areas to review</h3><ul class="bullets">
        ${r.weakTopics.map(w => `<li><strong>${esc(w.topic)}</strong> (${w.level}) — ${w.score} correct</li>`).join('')}
      </ul></section>` : '';

  const node = h(`
    <div class="stack">
      <section class="card result-hero">
        <p class="result-label">${t.title} · result for <strong>${esc(student.name)}</strong></p>
        <div class="cefr-badge${r.level.length > 2 ? ' long' : ''}">${r.level}</div>
        <h2>${r.info.name}</h2>
        <p>${r.info.summary}</p>
        <p class="result-meta">${r.correct}/${r.total} correct · ${r.minutes} min ·
          ${r.band === 'solid' ? 'solid' : 'developing'} ${r.level} · confidence: ${r.confidence}</p>
      </section>
      <section class="card"><h3>At this level, learners…</h3>
        <ul class="bullets">${r.info.cando.map(c => `<li>${c}</li>`).join('')}</ul></section>
      <section class="card"><h3>Skills breakdown</h3>${skillRows}</section>
      ${weakList}
      <section class="card" id="send-card">
        <h3>Sending results to your teacher…</h3>
        <p id="send-status">⏳ One moment…</p>
        <div id="send-fallback" hidden>
          <a class="primary as-btn" id="mailto-btn">📧 Send by email app</a>
          <button class="ghost" id="dl-btn">⬇ Download report</button>
        </div>
      </section>
      <button class="ghost" id="home">Back to start</button>
    </div>`);

  const subject = `TEFL ${t.title} — ${student.name} — ${r.level}`;
  const fields = {
    Student: student.name,
    'Student email': student.email || '(not given)',
    Test: t.title,
    'CEFR level': `${r.level} (${r.info.name}) — ${r.band}, confidence ${r.confidence}`,
    Score: `${r.correct}/${r.total} correct in ${r.minutes} min`,
    ...Object.fromEntries(Object.entries(r.perSkill).map(([s, v]) =>
      [`Skill: ${SKILL_NAMES[s] || s}`, `${v.right}/${v.total}`])),
    ...(r.weakTopics.length
      ? { 'Areas to review': r.weakTopics.map(w => `${w.topic} (${w.level}, ${w.score})`).join('; ') }
      : {}),
    Date: date
  };
  archiveLocally(kind, fields);

  const status = node.querySelector('#send-status');
  const fallback = node.querySelector('#send-fallback');
  sendEmail(subject, fields).then(ok => {
    if (ok) {
      node.querySelector('#send-card h3').textContent = 'Results sent ✓';
      status.textContent = 'Your teacher has received a copy of these results by email.';
    } else {
      node.querySelector('#send-card h3').textContent = 'Automatic sending didn’t work';
      status.textContent = 'No problem — use one of these buttons instead:';
      fallback.hidden = false;
    }
  });
  node.querySelector('#mailto-btn').href = mailtoLink(subject, fields);
  node.querySelector('#dl-btn').addEventListener('click', () => downloadReport(subject, fields));
  node.querySelector('#home').addEventListener('click', showHome);
  show(node);
}

/* ---------------- needs analysis ---------------- */

function showNeedsLanguagePicker() {
  const node = h(`
    <div class="stack">
      <button class="back-btn" id="back">‹ Back</button>
      <section class="card">
        <h2>🗺️ Needs Analysis</h2>
        <p>Choose your language · Elige tu idioma · Escolha seu idioma ·
           Choisissez votre langue · Pilih bahasamu</p>
        <div class="lang-grid">
          ${Object.entries(NEEDS_LANGS).map(([code, name]) =>
            `<button class="option lang-opt" data-lang="${code}">${name}</button>`).join('')}
        </div>
      </section>
    </div>`);
  node.querySelector('#back').addEventListener('click', showHome);
  node.querySelectorAll('[data-lang]').forEach(b =>
    b.addEventListener('click', () => runNeeds(b.dataset.lang)));
  show(node);
}

function runNeeds(lang) {
  const ui = NEEDS_UI[lang];
  const student = getStudent();
  const answers = { _name: student.name, _email: student.email };
  let step = 0;

  function renderIntro() {
    const node = h(`
      <div class="stack">
        <button class="back-btn" id="back">‹</button>
        <section class="card">
          <h2>${ui.title}</h2>
          <p>${ui.intro}</p>
          <p class="student-line"><strong>${esc(student.name)}</strong></p>
          <button class="primary" id="next">${ui.next} ›</button>
        </section>
      </div>`);
    node.querySelector('#back').addEventListener('click', showNeedsLanguagePicker);
    node.querySelector('#next').addEventListener('click', () => { step = 0; renderStep(); });
    show(node);
  }

  function renderStep() {
    if (step >= NEEDS_QUESTIONS.length) { submit(); return; }
    const q = NEEDS_QUESTIONS[step];
    const prev = answers[q.id];
    let body = '';
    if (q.type === 'text') {
      body = `<input class="free" id="free" type="text" value="${esc(prev || '')}">`;
    } else if (q.type === 'textarea') {
      body = `<textarea class="free" id="free" rows="4">${esc(prev || '')}</textarea>`;
    } else {
      body = `${q.type === 'multi' ? `<p class="hint">${ui.selectAll}</p>` : ''}
        <div class="options">
          ${q.opts.map(o => `<button class="option needs-opt ${Array.isArray(prev) && prev.includes(o.v) || prev === o.v ? 'selected' : ''}"
             data-v="${esc(o.v)}">${esc(o.l[lang])}</button>`).join('')}
        </div>`;
    }
    const node = h(`
      <div class="stack">
        <div class="progress"><div class="progress-fill" style="width:${(step / NEEDS_QUESTIONS.length) * 100}%"></div></div>
        <p class="q-count">${step + 1} / ${NEEDS_QUESTIONS.length}</p>
        <section class="card">
          <h3 class="q-text">${esc(q.q[lang])}</h3>
          ${body}
          <p class="err" id="err" hidden>${ui.required}</p>
          <div class="nav-row">
            <button class="ghost" id="back">‹ ${ui.back}</button>
            <button class="primary" id="next">${step === NEEDS_QUESTIONS.length - 1 ? ui.submit : ui.next + ' ›'}</button>
          </div>
        </section>
      </div>`);

    if (q.type === 'multi') {
      node.querySelectorAll('.needs-opt').forEach(b =>
        b.addEventListener('click', () => b.classList.toggle('selected')));
    } else if (q.type === 'select') {
      node.querySelectorAll('.needs-opt').forEach(b =>
        b.addEventListener('click', () => {
          node.querySelectorAll('.needs-opt').forEach(x => x.classList.remove('selected'));
          b.classList.add('selected');
        }));
    }

    node.querySelector('#back').addEventListener('click', () => {
      if (step === 0) renderIntro(); else { step--; renderStep(); }
    });
    node.querySelector('#next').addEventListener('click', () => {
      let val;
      if (q.type === 'text' || q.type === 'textarea') {
        val = node.querySelector('#free').value.trim();
      } else if (q.type === 'multi') {
        val = [...node.querySelectorAll('.needs-opt.selected')].map(b => b.dataset.v);
        if (!val.length) val = '';
      } else {
        val = node.querySelector('.needs-opt.selected')?.dataset.v || '';
      }
      if (!val && !q.optional) { node.querySelector('#err').hidden = false; return; }
      answers[q.id] = val;
      step++; renderStep();
    });
    show(node);
  }

  async function submit() {
    const labels = {
      age: 'Age group', native: 'Native language', why: 'Motivation',
      skills: 'Priority skills', selflevel: 'Self-assessed level',
      background: 'Learning background', situations: 'Situations needing English',
      topics: 'Topics of interest', style: 'Preferred learning styles',
      hours: 'Weekly study time', notes: 'Additional notes'
    };
    const subject = `TEFL Needs Analysis — ${answers._name}`;
    const fields = {
      Student: answers._name,
      'Student email': answers._email || '(not given)',
      'Form language': NEEDS_LANGS[lang],
      ...Object.fromEntries(NEEDS_QUESTIONS.map(q => [
        labels[q.id] || q.id,
        Array.isArray(answers[q.id]) ? answers[q.id].join('; ') : (answers[q.id] || '(blank)')
      ])),
      Date: new Date().toLocaleString()
    };
    archiveLocally('needs', fields);

    const node = h(`
      <div class="stack"><section class="card">
        <h2>${ui.title}</h2><p id="st">${ui.sending}</p>
        <div id="fb" hidden>
          <a class="primary as-btn" id="mailto-btn">📧 Email</a>
          <button class="ghost" id="dl-btn">⬇ Download</button>
        </div>
        <button class="ghost" id="home">‹</button>
      </section></div>`);
    node.querySelector('#home').addEventListener('click', showHome);
    node.querySelector('#mailto-btn').href = mailtoLink(subject, fields);
    node.querySelector('#dl-btn').addEventListener('click', () => downloadReport(subject, fields));
    show(node);

    const ok = await sendEmail(subject, fields);
    node.querySelector('#st').textContent = ok ? `✓ ${ui.sent}` : '✗';
    if (!ok) node.querySelector('#fb').hidden = false;
  }

  renderIntro();
}

/* ---------------- teacher area (local archive) ---------------- */

function showTeacherArea() {
  let all = [];
  try { all = JSON.parse(localStorage.getItem('tefl-results') || '[]'); } catch { /* ignore */ }
  const node = h(`
    <div class="stack">
      <button class="back-btn" id="back">‹ Back</button>
      <section class="card">
        <h2>Teacher area</h2>
        <p>Results are emailed to <strong>${TEACHER_EMAIL}</strong>. A backup copy of every
        result submitted <em>from this device</em> is also kept here.</p>
        ${all.length ? `
          <ul class="bullets">${all.slice().reverse().map(r =>
            `<li><strong>${esc(r.fields.Student || '?')}</strong> — ${esc(r.kind)} —
             ${esc(r.fields['CEFR level'] || r.fields['Self-assessed level'] || '')}
             <small>(${new Date(r.at).toLocaleString()})</small></li>`).join('')}</ul>
          <button class="ghost" id="export">⬇ Export all as JSON</button>`
        : '<p><em>No results stored on this device yet.</em></p>'}
      </section>
    </div>`);
  node.querySelector('#back').addEventListener('click', showHome);
  node.querySelector('#export')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tefl-results.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  show(node);
}

/* ---------------- boot ---------------- */
showHome();
