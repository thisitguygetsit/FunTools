/* ============================================================
   El Baúl de los Juegos — script.js
   Lógica de la aplicación: navegación, estado, juegos,
   recompensas y progreso. Sin dependencias externas.
   ============================================================ */

/* global window, document, localStorage, speechSynthesis, SpeechSynthesisUtterance */

(function () {
  'use strict';

  /* ==========================================================
     CONSTANTES Y DATOS
     ========================================================== */

  var STORAGE_KEY = 'elBaulDeLosJuegos.v1';
  var GAMES = window.BAUL_GAMES || [];
  var BADGES = window.BAUL_BADGES || [];
  var QUESTIONS = window.BAUL_QUESTIONS || {};

  /* Niveles del estudiante según estrellas acumuladas */
  var LEVELS = [
    { stars: 0, name: 'Viajero Curioso', icon: '🎒' },
    { stars: 20, name: 'Explorador de Palabras', icon: '🗺️' },
    { stars: 45, name: 'Aventurero del Idioma', icon: '🧭' },
    { stars: 80, name: 'Detective del Inglés', icon: '🕵️' },
    { stars: 120, name: 'Maestro del Baúl', icon: '🏆' }
  ];

  var CORRECT_MESSAGES = [
    '¡Excelente!',
    '¡Muy bien!',
    '¡Respuesta correcta!',
    '¡Has encontrado una nueva pista!',
    '¡Genial, sigue así!'
  ];

  var RETRY_MESSAGES = [
    'Casi. Respira hondo y prueba otra vez.',
    'No pasa nada: cada error es una pista. Inténtalo de nuevo.',
    'Mmm, esa no era. ¡Tienes otro intento!'
  ];

  /* ==========================================================
     ESTADO Y ALMACENAMIENTO LOCAL
     ========================================================== */

  var storageBroken = false;   // true si localStorage no está disponible
  var corruptedSave = false;   // true si el guardado estaba dañado

  function defaultState() {
    return {
      version: 1,
      name: '',
      difficulty: 'beginner',
      soundOn: false,
      stars: 0,
      keys: 0,
      badges: [],
      games: {},          // { gameId: { completions, bestScorePct } }
      answers: { correct: 0, total: 0 },
      skills: {},         // { gameId: { correct, total } }
      activity: [],       // [{ date, text }]
      daily: { date: '', questionId: '', done: false }
    };
  }

  function loadState() {
    var base = defaultState();
    var raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      storageBroken = true;
      return base;
    }
    if (!raw) { return base; }
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || typeof parsed.name !== 'string') {
        throw new Error('Formato inválido');
      }
      // Fusiona con los valores por defecto para tolerar campos que falten
      var merged = defaultState();
      Object.keys(base).forEach(function (key) {
        if (parsed[key] !== undefined) { merged[key] = parsed[key]; }
      });
      if (merged.difficulty !== 'beginner' && merged.difficulty !== 'intermediate') {
        merged.difficulty = 'beginner';
      }
      if (!Array.isArray(merged.badges)) { merged.badges = []; }
      if (!Array.isArray(merged.activity)) { merged.activity = []; }
      merged.stars = Math.max(0, Number(merged.stars) || 0);
      merged.keys = Math.max(0, Number(merged.keys) || 0);
      return merged;
    } catch (err) {
      corruptedSave = true;
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* sin remedio */ }
      return base;
    }
  }

  function saveState() {
    if (storageBroken) { return; }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      storageBroken = true;
      showToast('⚠️ No se pudo guardar tu progreso en este navegador.');
    }
  }

  var state = loadState();
  var session = null;          // datos de la partida en curso
  var celebrationQueue = [];   // celebraciones pendientes de mostrar

  /* ==========================================================
     UTILIDADES
     ========================================================== */

  function $(id) { return document.getElementById(id); }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
  }

  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function getLevel(stars) {
    var current = LEVELS[0];
    LEVELS.forEach(function (level) {
      if (stars >= level.stars) { current = level; }
    });
    return current;
  }

  function getGame(gameId) {
    for (var i = 0; i < GAMES.length; i++) {
      if (GAMES[i].id === gameId) { return GAMES[i]; }
    }
    return null;
  }

  function isGameLocked(game) {
    return (game.lockedByKeys || 0) > state.keys;
  }

  function gameStats(gameId) {
    return state.games[gameId] || { completions: 0, bestScorePct: 0 };
  }

  function totalCompletions() {
    var total = 0;
    Object.keys(state.games).forEach(function (id) {
      total += state.games[id].completions || 0;
    });
    return total;
  }

  function distinctGamesCompleted() {
    var count = 0;
    GAMES.forEach(function (game) {
      if (gameStats(game.id).completions > 0) { count++; }
    });
    return count;
  }

  function overallProgressPct() {
    if (!GAMES.length) { return 0; }
    return Math.round((distinctGamesCompleted() / GAMES.length) * 100);
  }

  function accuracyPct() {
    if (!state.answers.total) { return 0; }
    return Math.round((state.answers.correct / state.answers.total) * 100);
  }

  function addActivity(text) {
    state.activity.unshift({ date: todayKey(), text: text });
    state.activity = state.activity.slice(0, 8);
  }

  /* Anuncio para lectores de pantalla */
  function announce(text) {
    var live = $('game-feedback-live');
    if (live) { live.textContent = text; }
  }

  var toastTimer = null;
  function showToast(message) {
    var toast = $('toast');
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3800);
  }

  /* ==========================================================
     SONIDO (generado con Web Audio, sin archivos)
     ========================================================== */

  var audioContext = null;

  function getAudioContext() {
    if (!audioContext) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { return null; }
      audioContext = new Ctx();
    }
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    return audioContext;
  }

  function playNote(frequency, startDelay, duration) {
    var ctx = getAudioContext();
    if (!ctx) { return; }
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    var t = ctx.currentTime + startDelay;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  function playSound(kind) {
    if (!state.soundOn) { return; }
    try {
      if (kind === 'correct') {
        playNote(523.25, 0, 0.18);
        playNote(659.25, 0.12, 0.22);
      } else if (kind === 'wrong') {
        playNote(196, 0, 0.25);
      } else if (kind === 'celebrate') {
        playNote(523.25, 0, 0.15);
        playNote(659.25, 0.12, 0.15);
        playNote(783.99, 0.24, 0.15);
        playNote(1046.5, 0.36, 0.3);
      } else if (kind === 'click') {
        playNote(880, 0, 0.06);
      }
    } catch (err) { /* el sonido nunca debe romper el juego */ }
  }

  function updateSoundUI() {
    var btn = $('sound-toggle');
    var icon = $('sound-toggle-icon');
    btn.setAttribute('aria-pressed', state.soundOn ? 'true' : 'false');
    btn.setAttribute('aria-label', state.soundOn ? 'Desactivar sonido' : 'Activar sonido');
    icon.textContent = state.soundOn ? '🔊' : '🔇';
    var welcomeSound = $('welcome-sound');
    if (welcomeSound) { welcomeSound.checked = state.soundOn; }
  }

  /* ==========================================================
     VOZ (SpeechSynthesis) PARA LISTENING DETECTIVE
     ========================================================== */

  function speechAvailable() {
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  function speak(text) {
    if (!speechAvailable()) { return false; }
    try {
      speechSynthesis.cancel();
      var utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = state.difficulty === 'beginner' ? 0.85 : 0.95;
      // Usa una voz en inglés si el navegador ofrece alguna
      var voices = speechSynthesis.getVoices();
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.indexOf('en') === 0) {
          utterance.voice = voices[i];
          break;
        }
      }
      speechSynthesis.speak(utterance);
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ==========================================================
     NAVEGACIÓN ENTRE VISTAS
     ========================================================== */

  var VIEW_IDS = ['welcome', 'dashboard', 'games', 'progress', 'howto', 'about', 'game'];
  /* Vistas que necesitan un nombre de estudiante guardado */
  var VIEWS_NEED_NAME = ['dashboard', 'progress'];

  function showView(name) {
    if (VIEW_IDS.indexOf(name) === -1) { name = 'welcome'; }

    // Algunas vistas requieren haber abierto el baúl primero
    if (VIEWS_NEED_NAME.indexOf(name) !== -1 && !state.name) {
      showToast('✏️ Primero escribe tu nombre y abre el baúl.');
      name = 'welcome';
    }

    // Si salimos de un juego, detén la voz
    if (name !== 'game' && speechAvailable()) {
      try { speechSynthesis.cancel(); } catch (err) { /* nada */ }
    }
    if (name !== 'game') { session = null; }

    VIEW_IDS.forEach(function (id) {
      $('view-' + id).hidden = (id !== name);
    });

    // Marca el enlace activo del menú
    var links = document.querySelectorAll('.nav-link');
    links.forEach(function (link) {
      if (link.dataset.view === name) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    closeMobileNav();

    // Redibuja las vistas dinámicas al entrar
    if (name === 'welcome') { fillWelcomeForm(); }
    if (name === 'dashboard') { renderDashboard(); }
    if (name === 'games') { renderGamesList(); }
    if (name === 'progress') { renderProgress(); }

    window.scrollTo(0, 0);
  }

  function closeMobileNav() {
    var nav = $('main-nav');
    var toggle = $('nav-toggle');
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  /* ==========================================================
     CABECERA
     ========================================================== */

  function updateHeader() {
    $('header-stars-count').textContent = state.stars;
    $('header-keys-count').textContent = state.keys;
    updateSoundUI();
  }

  /* ==========================================================
     1. PANTALLA DE BIENVENIDA
     ========================================================== */

  function fillWelcomeForm() {
    $('student-name').value = state.name || '';
    $('welcome-sound').checked = !!state.soundOn;
    var radios = document.querySelectorAll('input[name="difficulty"]');
    radios.forEach(function (radio) {
      radio.checked = (radio.value === state.difficulty);
    });
  }

  function handleWelcomeSubmit(event) {
    event.preventDefault();
    var nameInput = $('student-name');
    var errorBox = $('name-error');
    var name = nameInput.value.trim();

    if (!name) {
      errorBox.textContent = '✋ Necesitamos tu nombre para preparar tu baúl.';
      errorBox.hidden = false;
      nameInput.focus();
      return;
    }
    errorBox.hidden = true;

    var selected = document.querySelector('input[name="difficulty"]:checked');
    var isNew = !state.name;

    state.name = name.slice(0, 30);
    state.difficulty = selected ? selected.value : 'beginner';
    state.soundOn = $('welcome-sound').checked;
    saveState();
    updateHeader();
    playSound('celebrate');

    showToast(isNew
      ? '🧳 ¡Bienvenido/a, ' + state.name + '! Tu baúl te espera.'
      : '👋 ¡Hola de nuevo, ' + state.name + '!');
    showView('dashboard');
  }

  /* ==========================================================
     2. PANEL DEL BAÚL (DASHBOARD)
     ========================================================== */

  function renderDashboard() {
    var level = getLevel(state.stars);

    $('dashboard-greeting').textContent =
      '¡Hola, ' + state.name + '! Nivel actual: ' + level.icon + ' ' + level.name +
      ' · Dificultad: ' + (state.difficulty === 'beginner' ? 'Principiante' : 'Intermedio');

    // Tarjetas de estadísticas
    var stats = [
      { icon: '⭐', value: state.stars, label: 'Estrellas' },
      { icon: '🗝️', value: state.keys, label: 'Llaves' },
      { icon: '📈', value: overallProgressPct() + '%', label: 'Progreso' },
      { icon: '🎖️', value: state.badges.length + '/' + BADGES.length, label: 'Insignias' }
    ];
    var statsHtml = '';
    stats.forEach(function (stat) {
      statsHtml +=
        '<div class="stat-card">' +
        '<span class="stat-icon" aria-hidden="true">' + stat.icon + '</span>' +
        '<span class="stat-value">' + escapeHtml(stat.value) + '</span>' +
        '<span class="stat-label">' + stat.label + '</span>' +
        '</div>';
    });
    $('dashboard-stats').innerHTML = statsHtml;

    renderDailyChallenge();
    renderCompartments();
  }

  /* ---------- Reto del día ---------- */

  function dailyQuestionPool() {
    var pool = [];
    GAMES.forEach(function (game) {
      if (game.type === 'match') { return; } // las parejas no encajan aquí
      (QUESTIONS[game.id] || []).forEach(function (q) { pool.push(q); });
    });
    return pool;
  }

  function getDailyQuestion() {
    var pool = dailyQuestionPool();
    if (!pool.length) { return null; }
    // Índice determinista según la fecha: el mismo reto para todo el día
    var key = todayKey();
    var hash = 0;
    for (var i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) % 100000;
    }
    return pool[hash % pool.length];
  }

  function renderDailyChallenge() {
    var box = $('daily-challenge');
    var question = getDailyQuestion();
    if (!question) { box.hidden = true; return; }
    box.hidden = false;

    var doneToday = state.daily.date === todayKey() && state.daily.done;
    var html =
      '<span class="daily-icon" aria-hidden="true">📬</span>' +
      '<div class="daily-text">' +
      '<h3>Reto del día</h3>' +
      (doneToday
        ? '<p>✅ ¡Reto de hoy completado! Vuelve mañana a por más estrellas.</p>'
        : '<p>Una carta misteriosa espera en el baúl. Respóndela y gana <strong>1 estrella extra</strong>.</p>') +
      '</div>';
    if (!doneToday) {
      html += '<button type="button" class="btn btn-secondary" id="daily-play-btn">Abrir la carta</button>';
    }
    box.innerHTML = html;

    var playBtn = $('daily-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        startDailyChallenge(question);
      });
    }
  }

  /* ---------- Compartimentos del baúl ---------- */

  function renderCompartments() {
    var container = $('trunk-compartments');
    container.innerHTML = '';

    GAMES.forEach(function (game) {
      var locked = isGameLocked(game);
      var stats = gameStats(game.id);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'compartment' + (locked ? ' locked' : '');
      if (!locked && game.lockedByKeys > 0) {
        button.classList.add('unlocked-glow'); // brillo del cajón recién abierto
      }

      var statusHtml;
      if (locked) {
        var missing = game.lockedByKeys - state.keys;
        statusHtml = '<span class="comp-status">🔒 Necesitas ' + missing +
          (missing === 1 ? ' llave más' : ' llaves más') + '</span>';
      } else if (stats.completions > 0) {
        statusHtml = '<span class="comp-status done">✅ Completado ×' + stats.completions +
          ' · Mejor: ' + stats.bestScorePct + '%</span>';
      } else {
        statusHtml = '<span class="comp-status">✨ ¡Nuevo desafío!</span>';
      }

      button.innerHTML =
        (locked ? '<span class="comp-lock" aria-hidden="true">🔒</span>' : '') +
        '<span class="comp-icon" aria-hidden="true">' + game.icon + '</span>' +
        '<span class="comp-name">' + escapeHtml(game.name) + '</span>' +
        '<span class="comp-meta">' + escapeHtml(game.skillLabel) + '</span>' +
        statusHtml;

      button.setAttribute('aria-label',
        game.name + '. ' + game.skillLabel + '.' +
        (locked ? ' Bloqueado: necesitas ' + game.lockedByKeys + ' llaves.' : ' Pulsar para jugar.'));

      button.addEventListener('click', function () {
        startGame(game.id);
      });
      container.appendChild(button);
    });
  }

  function handleResetProgress() {
    var sure = window.confirm(
      '¿Seguro que quieres reiniciar todo tu progreso?\n' +
      'Perderás tus estrellas, llaves e insignias. Esta acción no se puede deshacer.');
    if (!sure) { return; }
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* nada */ }
    state = defaultState();
    saveState();
    updateHeader();
    showToast('🧹 Progreso reiniciado. ¡El baúl te espera de nuevo!');
    showView('welcome');
  }

  /* ==========================================================
     3. LISTA DE JUEGOS
     ========================================================== */

  function renderGamesList() {
    var container = $('game-cards');
    container.innerHTML = '';

    GAMES.forEach(function (game) {
      var locked = isGameLocked(game);
      var stats = gameStats(game.id);
      var card = document.createElement('article');
      card.className = 'game-card' + (locked ? ' locked' : '');

      var footer;
      if (locked) {
        footer = '<span class="lock-note">🔒 Se abre con ' + game.lockedByKeys + ' llaves</span>' +
          '<button type="button" class="btn btn-ghost btn-small" data-game="' + game.id + '">Ver</button>';
      } else {
        footer = '<span class="game-best">' +
          (stats.completions > 0
            ? '✅ Mejor resultado: ' + stats.bestScorePct + '%'
            : '✨ Aún sin jugar') +
          '</span>' +
          '<button type="button" class="btn btn-primary btn-small" data-game="' + game.id + '">Jugar</button>';
      }

      card.innerHTML =
        '<span class="game-card-icon" aria-hidden="true">' + game.icon + '</span>' +
        '<span class="game-skill">' + escapeHtml(game.skillLabel) + '</span>' +
        '<h3>' + escapeHtml(game.name) + '</h3>' +
        '<p>' + escapeHtml(game.shortDescription) + '</p>' +
        '<div class="game-card-footer">' + footer + '</div>';

      card.querySelector('button[data-game]').addEventListener('click', function () {
        startGame(game.id);
      });
      container.appendChild(card);
    });
  }

  /* ==========================================================
     MOTOR DE JUEGO — utilidades comunes
     ========================================================== */

  function questionsForSession(game) {
    var all = QUESTIONS[game.id] || [];
    if (!all.length) { return []; }
    // Filtra por dificultad; si hay pocas preguntas, usa todas
    var filtered = all.filter(function (q) {
      return q.difficulty === state.difficulty;
    });
    if (filtered.length < 4) { filtered = all; }
    var limit = game.questionsPerSession || filtered.length;
    return shuffle(filtered).slice(0, limit);
  }

  function startGame(gameId) {
    var game = getGame(gameId);
    if (!game) {
      showToast('🤔 Ese juego no existe todavía.');
      return;
    }
    if (!state.name) {
      showToast('✏️ Primero escribe tu nombre y abre el baúl.');
      showView('welcome');
      return;
    }
    if (isGameLocked(game)) {
      var missing = game.lockedByKeys - state.keys;
      playSound('wrong');
      showToast('🔒 Este cajón está cerrado. Consigue ' + missing +
        (missing === 1 ? ' llave más' : ' llaves más') +
        ' completando otros juegos.');
      return;
    }

    if (game.type === 'match') {
      var pairs = QUESTIONS[game.id] || [];
      if (pairs.length < 2) {
        showToast('📭 Este juego aún no tiene contenido. ¡Vuelve pronto!');
        return;
      }
      session = {
        game: game,
        mode: 'match',
        rounds: buildMatchRounds(pairs, game.pairsPerRound || 5),
        roundIndex: 0,
        stars: 0,
        correct: 0,
        total: 0,
        firstTryPairs: 0
      };
    } else {
      var questions = questionsForSession(game);
      if (!questions.length) {
        showToast('📭 Este juego aún no tiene preguntas. ¡Vuelve pronto!');
        return;
      }
      session = {
        game: game,
        mode: 'quiz',
        questions: questions,
        index: 0,
        stars: 0,
        correct: 0,
        firstTry: 0,
        attempts: 0,
        answered: false,
        isDaily: false
      };
    }

    playSound('click');
    showView('game');
    renderGameIntro();
  }

  function startDailyChallenge(question) {
    var game = getGame(question.game);
    if (!game) { return; }
    session = {
      game: game,
      mode: 'quiz',
      questions: [question],
      index: 0,
      stars: 0,
      correct: 0,
      firstTry: 0,
      attempts: 0,
      answered: false,
      isDaily: true
    };
    showView('game');
    $('game-title').textContent = '📬 Reto del día';
    setGameChromeVisible(true);
    renderCurrentQuestion();
  }

  function setGameChromeVisible(visible) {
    $('game-status').hidden = !visible;
    $('game-progress-track').hidden = !visible;
  }

  function updateGameStatus(current, total) {
    $('game-question-counter').textContent = 'Pregunta ' + current + ' de ' + total;
    $('game-session-score').innerHTML =
      '<span aria-hidden="true">⭐</span> ' + session.stars +
      ' <span class="visually-hidden">estrellas en esta partida</span>';
    var pct = Math.round(((current - 1) / total) * 100);
    $('game-progress-fill').style.width = pct + '%';
  }

  function stageTabsHtml(active) {
    function tab(id, label) {
      return '<span class="stage-tab tab-' + id + (active === id ? ' active' : '') + '">' + label + '</span>';
    }
    return '<div class="stage-tabs" aria-hidden="true">' +
      tab('discover', '🔍 Descubre') +
      tab('play', '🎮 Juega') +
      tab('learn', '💡 Aprende') +
      '</div>';
  }

  /* ---------- Introducción del juego (etapa DESCUBRE) ---------- */

  function renderGameIntro() {
    var game = session.game;
    $('game-title').textContent = game.icon + ' ' + game.name;
    setGameChromeVisible(false);

    var area = $('game-stage-area');
    area.innerHTML =
      '<div class="game-intro">' +
      '<span class="game-big-icon" aria-hidden="true">' + game.icon + '</span>' +
      '<div class="card">' +
      stageTabsHtml('discover') +
      '<span class="stage-chip stage-discover">Descubre</span>' +
      '<p>' + escapeHtml(game.discover) + '</p>' +
      '<h4>📋 Cómo se juega</h4>' +
      '<p>' + escapeHtml(game.instructions) + '</p>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-big" id="start-questions-btn">🎮 ¡A jugar!</button>' +
      '</div>';

    $('start-questions-btn').addEventListener('click', function () {
      playSound('click');
      setGameChromeVisible(true);
      if (session.mode === 'match') {
        renderMatchRound();
      } else {
        renderCurrentQuestion();
      }
    });
    $('start-questions-btn').focus();
  }

  /* ==========================================================
     MOTOR DE JUEGO — preguntas tipo quiz
     (opciones, oraciones y listening)
     ========================================================== */

  function renderCurrentQuestion() {
    var question = session.questions[session.index];
    session.attempts = 0;
    session.answered = false;
    updateGameStatus(session.index + 1, session.questions.length);

    var game = session.game;
    var area = $('game-stage-area');

    var html = '<div class="card question-card">' + stageTabsHtml('play');

    // Etapa DESCUBRE en miniatura
    if (question.discoverSpanish) {
      html += '<div class="discover-box"><p><strong>🔍 Descubre:</strong> ' +
        escapeHtml(question.discoverSpanish) + '</p></div>';
    }

    html += '<span class="question-category">' + escapeHtml(question.category || '') + '</span>' +
      '<p class="question-prompt">' + escapeHtml(question.prompt) + '</p>';

    // Zona de interacción según el tipo de juego
    if (game.type === 'sentence') {
      html += sentenceAreaHtml(question);
    } else if (game.type === 'listening') {
      html += listeningAreaHtml(question) + choiceOptionsHtml(question);
    } else {
      html += choiceOptionsHtml(question);
    }

    // Pista
    if (question.hintSpanish) {
      html += '<div class="hint-row">' +
        '<button type="button" class="btn btn-ghost btn-small" id="hint-btn" aria-expanded="false">💡 Pista</button>' +
        '<p class="hint-text" id="hint-text" hidden>' + escapeHtml(question.hintSpanish) + '</p>' +
        '</div>';
    }

    html += '<div id="feedback-area"></div><div id="learn-area"></div></div>';
    area.innerHTML = html;

    wireQuestionEvents(question);
    area.focus && area.setAttribute('tabindex', '-1');
    announce('Pregunta ' + (session.index + 1) + ' de ' + session.questions.length +
      ': ' + question.prompt);
  }

  function choiceOptionsHtml(question) {
    var html = '<div class="options-list" role="group" aria-label="Opciones de respuesta">';
    shuffle(question.options).forEach(function (option) {
      html += '<button type="button" class="option-btn" data-option="' +
        escapeHtml(option) + '">' + escapeHtml(option) + '</button>';
    });
    return html + '</div>';
  }

  function listeningAreaHtml(question) {
    var canSpeak = speechAvailable();
    var html = '<div class="listen-box">';
    if (canSpeak) {
      html += '<button type="button" class="btn btn-secondary" id="listen-btn">🔊 Escuchar la frase</button>' +
        '<button type="button" class="btn btn-ghost btn-small" id="transcript-btn" aria-expanded="false">' +
        '📝 ¿No puedes escuchar? Mostrar texto</button>' +
        '<p class="listen-transcript" id="listen-transcript" hidden>“' +
        escapeHtml(question.audioText) + '”</p>';
    } else {
      html += '<p class="speech-warning">🔇 Tu navegador no puede leer en voz alta. ' +
        'No pasa nada: lee la frase y responde.</p>' +
        '<p class="listen-transcript">“' + escapeHtml(question.audioText) + '”</p>';
    }
    return html + '</div>';
  }

  function sentenceAreaHtml(question) {
    var html = '<div class="sentence-answer empty" id="sentence-answer" aria-label="Tu oración" aria-live="polite"></div>' +
      '<div class="word-bank" id="word-bank" role="group" aria-label="Palabras disponibles">';
    shuffle(question.options).forEach(function (word, i) {
      html += '<button type="button" class="word-tile" data-word="' + escapeHtml(word) +
        '" data-tile="' + i + '">' + escapeHtml(word) + '</button>';
    });
    html += '</div>' +
      '<div class="sentence-controls">' +
      '<button type="button" class="btn btn-primary" id="check-sentence-btn" disabled>✔ Comprobar</button>' +
      '<button type="button" class="btn btn-ghost btn-small" id="undo-word-btn">↩ Borrar última</button>' +
      '<button type="button" class="btn btn-ghost btn-small" id="clear-sentence-btn">🧹 Empezar de nuevo</button>' +
      '</div>';
    return html;
  }

  function wireQuestionEvents(question) {
    var game = session.game;

    // Pista
    var hintBtn = $('hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        var hintText = $('hint-text');
        var isHidden = hintText.hidden;
        hintText.hidden = !isHidden;
        hintBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
        playSound('click');
      });
    }

    // Escuchar / transcripción
    var listenBtn = $('listen-btn');
    if (listenBtn) {
      listenBtn.addEventListener('click', function () {
        playSound('click');
        var ok = speak(question.audioText);
        if (!ok) {
          var transcript = $('listen-transcript');
          if (transcript) { transcript.hidden = false; }
          showToast('🔇 No se pudo reproducir la voz. Te mostramos el texto.');
        }
      });
    }
    var transcriptBtn = $('transcript-btn');
    if (transcriptBtn) {
      transcriptBtn.addEventListener('click', function () {
        var transcript = $('listen-transcript');
        var isHidden = transcript.hidden;
        transcript.hidden = !isHidden;
        transcriptBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      });
    }

    if (game.type === 'sentence') {
      wireSentenceEvents(question);
    } else {
      // Opciones de respuesta
      var buttons = document.querySelectorAll('#game-stage-area .option-btn');
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          handleChoiceAnswer(question, btn);
        });
      });
    }
  }

  /* ---------- Respuestas de opción múltiple ---------- */

  function handleChoiceAnswer(question, button) {
    if (session.answered) { return; }
    session.attempts++;
    var chosen = button.dataset.option;
    var isCorrect = chosen === question.correctAnswer;

    if (isCorrect) {
      button.classList.add('correct');
      finishQuestion(question, true);
    } else {
      button.classList.add('incorrect');
      button.disabled = true;
      playSound('wrong');
      if (session.attempts === 1) {
        setFeedback('bad', pickRandom(RETRY_MESSAGES));
        announce('Respuesta incorrecta. Tienes otro intento.');
      } else {
        finishQuestion(question, false);
      }
    }
  }

  /* ---------- Sentence Builder ---------- */

  function wireSentenceEvents(question) {
    var chosenWords = []; // [{ word, tileButton }]
    var answerBox = $('sentence-answer');
    var checkBtn = $('check-sentence-btn');

    function refreshAnswerBox() {
      answerBox.innerHTML = '';
      answerBox.classList.toggle('empty', chosenWords.length === 0);
      chosenWords.forEach(function (item, index) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'word-tile in-answer';
        chip.textContent = item.word;
        chip.setAttribute('aria-label', 'Quitar la palabra ' + item.word);
        chip.addEventListener('click', function () {
          if (session.answered) { return; }
          chosenWords.splice(index, 1);
          item.tileButton.disabled = false;
          refreshAnswerBox();
        });
        answerBox.appendChild(chip);
      });
      checkBtn.disabled = chosenWords.length !== question.options.length;
    }

    document.querySelectorAll('#word-bank .word-tile').forEach(function (tile) {
      tile.addEventListener('click', function () {
        if (session.answered || tile.disabled) { return; }
        playSound('click');
        chosenWords.push({ word: tile.dataset.word, tileButton: tile });
        tile.disabled = true;
        refreshAnswerBox();
      });
    });

    $('undo-word-btn').addEventListener('click', function () {
      if (session.answered || !chosenWords.length) { return; }
      var last = chosenWords.pop();
      last.tileButton.disabled = false;
      refreshAnswerBox();
    });

    $('clear-sentence-btn').addEventListener('click', function () {
      if (session.answered) { return; }
      chosenWords.forEach(function (item) { item.tileButton.disabled = false; });
      chosenWords = [];
      refreshAnswerBox();
    });

    checkBtn.addEventListener('click', function () {
      if (session.answered) { return; }
      session.attempts++;
      var attempt = chosenWords.map(function (item) { return item.word; }).join(' ');
      var isCorrect = attempt === question.correctAnswer;

      if (isCorrect) {
        finishQuestion(question, true);
      } else if (session.attempts === 1) {
        playSound('wrong');
        setFeedback('bad',
          'Casi. Ese orden no es el correcto. Revisa tu oración: ' +
          'recuerda que en inglés el orden suele ser sujeto + verbo + complemento. ¡Otro intento!');
        announce('Orden incorrecto. Tienes otro intento.');
      } else {
        finishQuestion(question, false);
      }
    });

    refreshAnswerBox();
  }

  /* ---------- Cierre de pregunta y panel APRENDE ---------- */

  function setFeedback(kind, html) {
    var area = $('feedback-area');
    if (!area) { return; }
    area.innerHTML = '<div class="feedback ' + (kind === 'good' ? 'good' : 'bad') + '">' + html + '</div>';
  }

  function finishQuestion(question, wasCorrect) {
    session.answered = true;
    var firstTry = session.attempts === 1;
    var starsEarned = 0;

    // Registra la respuesta en las estadísticas globales
    state.answers.total++;
    if (!state.skills[session.game.id]) {
      state.skills[session.game.id] = { correct: 0, total: 0 };
    }
    state.skills[session.game.id].total++;

    if (wasCorrect) {
      state.answers.correct++;
      state.skills[session.game.id].correct++;
      session.correct++;
      starsEarned = firstTry ? 2 : 1; // estrella extra por acertar a la primera
      if (firstTry) { session.firstTry++; }
      session.stars += starsEarned;
      state.stars += starsEarned;
      playSound('correct');

      var starsHtml = '';
      for (var i = 0; i < starsEarned; i++) {
        starsHtml += '<span class="star-pop" aria-hidden="true">⭐</span>';
      }
      setFeedback('good',
        '<strong>' + pickRandom(CORRECT_MESSAGES) + '</strong> ' +
        '<span class="feedback-stars">' + starsHtml + '</span> +' + starsEarned +
        (starsEarned === 1 ? ' estrella' : ' estrellas') +
        (firstTry ? ' (¡a la primera!)' : ''));
      announce('Respuesta correcta. Has ganado ' + starsEarned +
        (starsEarned === 1 ? ' estrella.' : ' estrellas.'));
    } else {
      playSound('wrong');
      setFeedback('bad',
        '<strong>No pasa nada: así también se aprende.</strong> ' +
        'La respuesta correcta era: <strong lang="en">' +
        escapeHtml(question.correctAnswer) + '</strong>');
      announce('Respuesta incorrecta. La respuesta correcta era: ' + question.correctAnswer);
    }

    saveState();
    updateHeader();
    updateGameStatus(session.index + 1, session.questions.length);
    showLearnPanel(question);
  }

  function showLearnPanel(question) {
    var learnArea = $('learn-area');
    var isLast = session.index === session.questions.length - 1;

    learnArea.innerHTML =
      '<div class="learn-panel">' +
      '<span class="stage-chip stage-learn">Aprende</span>' +
      '<dl>' +
      '<dt>Respuesta correcta</dt>' +
      '<dd lang="en"><strong>' + escapeHtml(question.correctAnswer) + '</strong></dd>' +
      '<dt>¿Por qué?</dt>' +
      '<dd>' + escapeHtml(question.explanationSpanish || '') + '</dd>' +
      (question.exampleEnglish
        ? '<dt>Otro ejemplo</dt><dd class="learn-example" lang="en">' +
          escapeHtml(question.exampleEnglish) + '</dd>'
        : '') +
      (question.takeawaySpanish
        ? '<dt>Idea clave</dt><dd>🧠 ' + escapeHtml(question.takeawaySpanish) + '</dd>'
        : '') +
      '</dl>' +
      '</div>' +
      '<div class="game-nav-row">' +
      '<button type="button" class="btn btn-primary" id="next-question-btn">' +
      (isLast ? '🏁 Ver resultados' : '➡ Siguiente') +
      '</button>' +
      '</div>';

    // Desactiva las opciones restantes
    document.querySelectorAll('#game-stage-area .option-btn, #game-stage-area .word-tile, #check-sentence-btn')
      .forEach(function (control) { control.disabled = true; });

    var nextBtn = $('next-question-btn');
    nextBtn.addEventListener('click', function () {
      playSound('click');
      if (session.isDaily) {
        finishDailyChallenge();
      } else if (isLast) {
        finishQuizGame();
      } else {
        session.index++;
        renderCurrentQuestion();
      }
    });
    nextBtn.focus();
  }

  /* ---------- Final de partida (quiz) ---------- */

  function finishQuizGame() {
    var game = session.game;
    var total = session.questions.length;
    var pct = Math.round((session.correct / total) * 100);

    if (!state.games[game.id]) {
      state.games[game.id] = { completions: 0, bestScorePct: 0 };
    }
    state.games[game.id].completions++;
    state.games[game.id].bestScorePct = Math.max(state.games[game.id].bestScorePct, pct);

    state.keys++; // 1 llave por completar un juego
    addActivity('Completaste ' + game.name + ' con ' + pct + '% de aciertos (+1 🗝️)');

    var newBadges = checkForNewBadges({ finishedGame: game.id, scorePct: pct });
    saveState();
    updateHeader();
    renderResults(pct, newBadges);
  }

  function finishDailyChallenge() {
    state.daily = { date: todayKey(), questionId: session.questions[0].id, done: true };
    var bonus = session.correct > 0 ? 1 : 0;
    if (bonus) {
      state.stars += bonus;
      addActivity('Completaste el reto del día (+' + bonus + ' ⭐ extra)');
    } else {
      addActivity('Intentaste el reto del día. ¡Mañana hay otro!');
    }
    saveState();
    updateHeader();
    if (bonus) {
      queueCelebration('📬', '¡Reto del día superado!',
        'Has ganado 1 estrella extra. Vuelve mañana a por otra carta.');
    }
    showView('dashboard');
    processCelebrationQueue();
  }

  /* ==========================================================
     MOTOR DE JUEGO — Vocabulary Match
     ========================================================== */

  function buildMatchRounds(pairs, perRound) {
    var shuffled = shuffle(pairs);
    var rounds = [];
    for (var i = 0; i < shuffled.length; i += perRound) {
      var chunk = shuffled.slice(i, i + perRound);
      if (chunk.length >= 2) { rounds.push(chunk); }
    }
    return rounds.length ? rounds : [shuffled];
  }

  function renderMatchRound() {
    var pairs = session.rounds[session.roundIndex];
    var totalRounds = session.rounds.length;
    updateGameStatus(session.roundIndex + 1, totalRounds);
    $('game-question-counter').textContent =
      'Ronda ' + (session.roundIndex + 1) + ' de ' + totalRounds;

    var area = $('game-stage-area');
    var englishItems = shuffle(pairs);
    var spanishItems = shuffle(pairs);

    var html = '<div class="card question-card">' + stageTabsHtml('play') +
      '<div class="discover-box"><p><strong>🔍 Descubre:</strong> Tema de esta ronda: <strong>' +
      escapeHtml(pairs[0].category) + '</strong> y más. Une cada palabra con su significado.</p></div>' +
      '<p class="question-prompt">Une las parejas: inglés ↔ español</p>' +
      '<div class="match-board">' +
      '<div class="match-col"><p class="match-col-title" lang="en">English</p>';

    englishItems.forEach(function (pair) {
      html += '<button type="button" class="match-item" data-side="en" data-pair="' +
        escapeHtml(pair.id) + '" lang="en">' + escapeHtml(pair.english) + '</button>';
    });
    html += '</div><div class="match-col"><p class="match-col-title">Español</p>';
    spanishItems.forEach(function (pair) {
      html += '<button type="button" class="match-item" data-side="es" data-pair="' +
        escapeHtml(pair.id) + '">' + escapeHtml(pair.spanish) + '</button>';
    });
    html += '</div></div>' +
      '<div class="hint-row">' +
      '<button type="button" class="btn btn-ghost btn-small" id="match-hint-btn">💡 Pista</button>' +
      '<p class="hint-text" id="match-hint-text" hidden></p>' +
      '</div>' +
      '<div id="feedback-area"></div><div id="learn-area"></div></div>';

    area.innerHTML = html;
    wireMatchEvents(pairs);
    announce('Ronda ' + (session.roundIndex + 1) + ' de ' + totalRounds +
      '. Une cada palabra en inglés con su significado en español.');
  }

  function wireMatchEvents(pairs) {
    var selectedEnglish = null;
    var matchedCount = 0;
    var failedPairs = {}; // parejas con algún fallo (sin estrella extra)

    function pairById(id) {
      for (var i = 0; i < pairs.length; i++) {
        if (pairs[i].id === id) { return pairs[i]; }
      }
      return null;
    }

    var items = document.querySelectorAll('#game-stage-area .match-item');
    items.forEach(function (item) {
      item.addEventListener('click', function () {
        if (item.classList.contains('matched')) { return; }
        playSound('click');

        if (item.dataset.side === 'en') {
          // Selecciona (o cambia) la palabra en inglés
          items.forEach(function (other) {
            if (other.dataset.side === 'en') { other.classList.remove('selected'); }
          });
          item.classList.add('selected');
          selectedEnglish = item;
          return;
        }

        // Se pulsó una palabra en español
        if (!selectedEnglish) {
          showToast('👉 Primero elige una palabra en inglés.');
          return;
        }

        var englishId = selectedEnglish.dataset.pair;
        var spanishId = item.dataset.pair;
        session.total++;

        if (englishId === spanishId) {
          // ¡Pareja correcta!
          var pair = pairById(englishId);
          var firstTry = !failedPairs[englishId];
          var starsEarned = firstTry ? 2 : 1;
          if (firstTry) { session.firstTryPairs++; }
          session.correct++;
          session.stars += starsEarned;
          state.stars += starsEarned;
          state.answers.total++;
          state.answers.correct++;
          if (!state.skills[session.game.id]) {
            state.skills[session.game.id] = { correct: 0, total: 0 };
          }
          state.skills[session.game.id].total++;
          state.skills[session.game.id].correct++;

          selectedEnglish.classList.remove('selected');
          selectedEnglish.classList.add('matched');
          selectedEnglish.disabled = true;
          item.classList.add('matched');
          item.disabled = true;
          selectedEnglish = null;
          matchedCount++;
          playSound('correct');

          setFeedback('good',
            '<strong>' + pickRandom(CORRECT_MESSAGES) + '</strong> ' +
            '<span lang="en">' + escapeHtml(pair.english) + '</span> = ' +
            escapeHtml(pair.spanish) +
            ' <span class="star-pop" aria-hidden="true">⭐</span> +' + starsEarned);
          announce('Pareja correcta: ' + pair.english + ' significa ' + pair.spanish + '.');

          saveState();
          updateHeader();
          updateGameStatus(session.roundIndex + 1, session.rounds.length);

          if (matchedCount === pairs.length) {
            showMatchRoundLearn(pairs);
          }
        } else {
          // Pareja incorrecta
          failedPairs[englishId] = true;
          state.answers.total++;
          if (!state.skills[session.game.id]) {
            state.skills[session.game.id] = { correct: 0, total: 0 };
          }
          state.skills[session.game.id].total++;
          item.classList.add('mismatch');
          setTimeout(function () { item.classList.remove('mismatch'); }, 400);
          playSound('wrong');
          setFeedback('bad',
            'Casi. <span lang="en">' + escapeHtml(pairById(englishId).english) +
            '</span> no significa «' + escapeHtml(pairById(spanishId).spanish) +
            '». ¡Prueba con otra pareja!');
          announce('Esa pareja no es correcta. Inténtalo de nuevo.');
          saveState();
        }
      });
    });

    // Pista: primera letra de la traducción de la palabra seleccionada
    $('match-hint-btn').addEventListener('click', function () {
      var hintText = $('match-hint-text');
      if (!selectedEnglish) {
        hintText.textContent = '👉 Elige primero una palabra en inglés y vuelve a pedir la pista.';
      } else {
        var pair = pairById(selectedEnglish.dataset.pair);
        var meaning = pair.spanish.replace(/^(el|la|los|las)\s+/i, '');
        hintText.textContent = '💡 La pareja de «' + pair.english +
          '» empieza por «' + meaning.charAt(0).toUpperCase() + '…»';
      }
      hintText.hidden = false;
      playSound('click');
    });
  }

  function showMatchRoundLearn(pairs) {
    var learnArea = $('learn-area');
    var isLastRound = session.roundIndex === session.rounds.length - 1;

    var listHtml = '';
    pairs.forEach(function (pair) {
      listHtml += '<dt lang="en">' + escapeHtml(pair.english) + ' = ' +
        escapeHtml(pair.spanish) + '</dt>' +
        '<dd class="learn-example" lang="en">' + escapeHtml(pair.exampleEnglish) + '</dd>';
    });

    learnArea.innerHTML =
      '<div class="learn-panel">' +
      '<span class="stage-chip stage-learn">Aprende</span>' +
      '<h4>¡Ronda completada! Repasa las parejas:</h4>' +
      '<dl>' + listHtml + '</dl>' +
      '</div>' +
      '<div class="game-nav-row">' +
      '<button type="button" class="btn btn-primary" id="next-round-btn">' +
      (isLastRound ? '🏁 Ver resultados' : '➡ Siguiente ronda') +
      '</button>' +
      '</div>';

    var nextBtn = $('next-round-btn');
    nextBtn.addEventListener('click', function () {
      playSound('click');
      if (isLastRound) {
        finishMatchGame();
      } else {
        session.roundIndex++;
        renderMatchRound();
      }
    });
    nextBtn.focus();
  }

  function finishMatchGame() {
    var game = session.game;
    var totalPairs = 0;
    session.rounds.forEach(function (round) { totalPairs += round.length; });
    // Precisión de la partida: parejas acertadas a la primera
    var pct = totalPairs ? Math.round((session.firstTryPairs / totalPairs) * 100) : 0;

    if (!state.games[game.id]) {
      state.games[game.id] = { completions: 0, bestScorePct: 0 };
    }
    state.games[game.id].completions++;
    state.games[game.id].bestScorePct = Math.max(state.games[game.id].bestScorePct, pct);

    state.keys++;
    addActivity('Completaste ' + game.name + ' (' + pct + '% a la primera) (+1 🗝️)');

    var newBadges = checkForNewBadges({ finishedGame: game.id, scorePct: pct });
    saveState();
    updateHeader();
    renderResults(pct, newBadges);
  }

  /* ==========================================================
     PANTALLA DE RESULTADOS
     ========================================================== */

  function renderResults(pct, newBadges) {
    var game = session.game;
    setGameChromeVisible(false);
    $('game-progress-fill').style.width = '100%';

    var message;
    if (pct >= 90) { message = '¡Impresionante! Dominas este compartimento. 🌟'; }
    else if (pct >= 60) { message = '¡Muy buen trabajo! Cada partida te acerca más. 💪'; }
    else { message = '¡Lo importante es intentarlo! Repite el juego y verás la mejora. 🌱'; }

    var area = $('game-stage-area');
    area.innerHTML =
      '<div class="game-results">' +
      '<span class="game-big-icon" aria-hidden="true">🎉</span>' +
      '<h3>¡Juego completado, ' + escapeHtml(state.name) + '!</h3>' +
      '<p>' + message + '</p>' +
      '<div class="results-stats">' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🎯</span>' +
      '<span class="stat-value">' + pct + '%</span><span class="stat-label">Aciertos</span></div>' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">⭐</span>' +
      '<span class="stat-value">' + session.stars + '</span><span class="stat-label">Estrellas ganadas</span></div>' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🗝️</span>' +
      '<span class="stat-value">+1</span><span class="stat-label">Llave</span></div>' +
      '</div>' +
      '<p class="results-rewards">🗝️ ¡Una llave nueva vuela hacia tu contador!</p>' +
      '<div class="results-actions">' +
      '<button type="button" class="btn btn-primary" id="results-trunk-btn">🧳 Volver al baúl</button>' +
      '<button type="button" class="btn btn-secondary" id="results-replay-btn">🔁 Jugar otra vez</button>' +
      '</div>' +
      '</div>';

    queueCelebration('🗝️', '¡Llave conseguida!',
      'Has completado ' + game.name + ' y ganado una llave nueva. Llaves totales: ' + state.keys + '.');
    (newBadges || []).forEach(function (badge) {
      queueCelebration(badge.icon, '¡Insignia nueva: ' + badge.name + '!', badge.description);
    });

    $('results-trunk-btn').addEventListener('click', function () {
      showView('dashboard');
    });
    var replayGameId = game.id;
    $('results-replay-btn').addEventListener('click', function () {
      startGame(replayGameId);
    });

    playSound('celebrate');
    processCelebrationQueue();
  }

  /* ==========================================================
     INSIGNIAS Y CELEBRACIONES
     ========================================================== */

  function hasBadge(id) { return state.badges.indexOf(id) !== -1; }

  function checkForNewBadges(context) {
    var earned = [];

    function tryAward(id, condition) {
      if (condition && !hasBadge(id)) {
        state.badges.push(id);
        var badge = null;
        BADGES.forEach(function (b) { if (b.id === id) { badge = b; } });
        if (badge) {
          earned.push(badge);
          addActivity('Insignia conseguida: ' + badge.icon + ' ' + badge.name);
        }
      }
    }

    tryAward('primer-paso', totalCompletions() >= 1);
    tryAward('cazador-de-palabras', gameStats('vocabulary-match').completions > 0);
    tryAward('detective-del-ingles', gameStats('listening-detective').completions > 0);
    tryAward('maestro-de-oraciones',
      context.finishedGame === 'sentence-builder' && context.scorePct >= 80);
    tryAward('cinco-juegos', totalCompletions() >= 5);
    tryAward('baul-desbloqueado', state.keys >= 4);

    return earned;
  }

  function queueCelebration(icon, title, text) {
    celebrationQueue.push({ icon: icon, title: title, text: text });
  }

  function processCelebrationQueue() {
    if (!celebrationQueue.length) { return; }
    var item = celebrationQueue.shift();
    $('celebration-icon').textContent = item.icon;
    $('celebration-title').textContent = item.title;
    $('celebration-text').textContent = item.text;
    $('celebration-overlay').hidden = false;
    $('celebration-close-btn').focus();
    playSound('celebrate');
  }

  function closeCelebration() {
    $('celebration-overlay').hidden = true;
    // Si hay más celebraciones pendientes, muéstralas en cadena
    if (celebrationQueue.length) {
      setTimeout(processCelebrationQueue, 250);
    }
  }

  /* ==========================================================
     4. VISTA DE PROGRESO
     ========================================================== */

  function renderProgress() {
    var container = $('progress-content');
    var level = getLevel(state.stars);

    /* Barras por destreza (una por juego) */
    var skillsHtml = '';
    GAMES.forEach(function (game) {
      var skill = state.skills[game.id] || { correct: 0, total: 0 };
      var pct = skill.total ? Math.round((skill.correct / skill.total) * 100) : 0;
      skillsHtml +=
        '<div class="skill-bar-row">' +
        '<div class="skill-bar-label"><span>' + game.icon + ' ' +
        escapeHtml(game.skillLabel) + '</span><span>' +
        (skill.total ? pct + '% (' + skill.correct + '/' + skill.total + ')' : 'Sin datos') +
        '</span></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '</div>';
    });

    /* Insignias */
    var badgesHtml = '';
    BADGES.forEach(function (badge) {
      var earned = hasBadge(badge.id);
      badgesHtml +=
        '<div class="badge-item ' + (earned ? 'earned' : 'locked-badge') + '" title="' +
        escapeHtml(badge.description) + '">' +
        '<span class="badge-icon" aria-hidden="true">' + (earned ? badge.icon : '🔒') + '</span>' +
        '<span class="badge-name">' + escapeHtml(badge.name) + '</span>' +
        '<span class="visually-hidden">' + (earned ? 'Conseguida. ' : 'Pendiente. ') +
        escapeHtml(badge.description) + '</span>' +
        '</div>';
    });

    /* Actividad reciente */
    var activityHtml = '';
    if (!state.activity.length) {
      activityHtml = '<p class="empty-note">Todavía no hay actividad. ¡Juega tu primera partida!</p>';
    } else {
      activityHtml = '<ul class="activity-list">';
      state.activity.forEach(function (entry) {
        activityHtml += '<li><span class="activity-date">' + escapeHtml(entry.date) +
          '</span>' + escapeHtml(entry.text) + '</li>';
      });
      activityHtml += '</ul>';
    }

    container.innerHTML =
      '<div class="dashboard-stats">' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">⭐</span>' +
      '<span class="stat-value">' + state.stars + '</span><span class="stat-label">Estrellas totales</span></div>' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🗝️</span>' +
      '<span class="stat-value">' + state.keys + '</span><span class="stat-label">Llaves totales</span></div>' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🎮</span>' +
      '<span class="stat-value">' + totalCompletions() + '</span><span class="stat-label">Partidas completadas</span></div>' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🎯</span>' +
      '<span class="stat-value">' + accuracyPct() + '%</span><span class="stat-label">Precisión</span></div>' +
      '<div class="stat-card"><span class="stat-icon" aria-hidden="true">' + level.icon + '</span>' +
      '<span class="stat-value">' + escapeHtml(level.name) + '</span><span class="stat-label">Nivel</span></div>' +
      '</div>' +
      '<div class="progress-grid">' +
      '<section class="card progress-section" aria-labelledby="skills-heading">' +
      '<h3 id="skills-heading">📊 Progreso por destreza</h3>' + skillsHtml + '</section>' +
      '<section class="card progress-section" aria-labelledby="badges-heading">' +
      '<h3 id="badges-heading">🎖️ Insignias</h3>' +
      '<div class="badges-grid">' + badgesHtml + '</div></section>' +
      '<section class="card progress-section" aria-labelledby="activity-heading">' +
      '<h3 id="activity-heading">🕰️ Actividad reciente</h3>' + activityHtml + '</section>' +
      '</div>';
  }

  /* ==========================================================
     INICIALIZACIÓN
     ========================================================== */

  function wireGlobalEvents() {
    // Navegación principal
    document.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        showView(link.dataset.view);
      });
    });
    $('brand-home').addEventListener('click', function () { showView('welcome'); });

    // Menú móvil
    $('nav-toggle').addEventListener('click', function () {
      var nav = $('main-nav');
      var isOpen = nav.classList.toggle('open');
      $('nav-toggle').setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Sonido
    $('sound-toggle').addEventListener('click', function () {
      state.soundOn = !state.soundOn;
      saveState();
      updateSoundUI();
      playSound('click');
      showToast(state.soundOn ? '🔊 Sonido activado' : '🔇 Sonido desactivado');
    });
    $('welcome-sound').addEventListener('change', function (event) {
      state.soundOn = event.target.checked;
      saveState();
      updateSoundUI();
    });

    // Formulario de bienvenida
    $('welcome-form').addEventListener('submit', handleWelcomeSubmit);

    // Reiniciar progreso
    $('reset-progress-btn').addEventListener('click', handleResetProgress);

    // Salir de un juego
    $('game-exit-btn').addEventListener('click', function () {
      showToast('↩ Partida cerrada. Tus estrellas ganadas se conservan.');
      showView('dashboard');
    });

    // Celebraciones
    $('celebration-close-btn').addEventListener('click', closeCelebration);
    $('celebration-overlay').addEventListener('click', function (event) {
      if (event.target === $('celebration-overlay')) { closeCelebration(); }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !$('celebration-overlay').hidden) {
        closeCelebration();
      }
    });

    // Algunas voces de SpeechSynthesis cargan de forma asíncrona
    if (speechAvailable() && typeof speechSynthesis.onvoiceschanged !== 'undefined') {
      speechSynthesis.onvoiceschanged = function () { /* precarga de voces */ };
    }
  }

  function init() {
    if (!GAMES.length || !Object.keys(QUESTIONS).length) {
      // Los archivos de datos no cargaron: aviso claro en pantalla
      document.body.insertAdjacentHTML('afterbegin',
        '<p style="background:#b3402a;color:#fff;padding:12px;text-align:center;margin:0">' +
        '⚠️ No se pudieron cargar los datos de los juegos. Comprueba que la carpeta ' +
        '<code>data/</code> esté junto a <code>index.html</code>.</p>');
    }

    wireGlobalEvents();
    updateHeader();
    fillWelcomeForm();

    // Si ya hay un nombre guardado, entra directamente al baúl
    if (state.name) {
      showView('dashboard');
    } else {
      showView('welcome');
    }

    if (corruptedSave) {
      showToast('⚠️ Tu progreso guardado estaba dañado y se ha reiniciado. ¡Lo sentimos!');
    } else if (storageBroken) {
      showToast('⚠️ Este navegador no permite guardar el progreso. Podrás jugar, pero sin memoria.');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
