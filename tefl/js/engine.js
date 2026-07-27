/* ===================================================================
   Adaptive CEFR test engine — multistage adaptive testing (MST).
   The test runs in stages. Each stage draws items at the candidate's
   current provisional level; stage accuracy moves the level up, down
   or holds it (a staircase design, the standard lightweight
   alternative to full IRT-based CAT for small item banks).
   =================================================================== */

const LEVELS = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const LEVEL_INFO = {
  'Pre-A1': {
    name: 'Starter',
    summary: 'Is taking the very first steps in English: single words, set phrases and basic classroom language.',
    cando: [
      'Can recognise and use isolated everyday words (numbers, colours, days).',
      'Can understand very short, simple instructions delivered slowly.',
      'Can greet people and give their name and age with memorised phrases.'
    ]
  },
  A1: {
    name: 'Beginner',
    summary: 'Can understand and use familiar everyday expressions and very basic phrases.',
    cando: [
      'Can introduce themselves and answer simple personal questions.',
      'Can understand slow, clear speech about familiar topics.',
      'Can read very short, simple texts such as signs and menus.'
    ]
  },
  A2: {
    name: 'Elementary',
    summary: 'Can communicate in simple, routine tasks on familiar topics and activities.',
    cando: [
      'Can describe their background, daily routine and immediate environment.',
      'Can handle short social exchanges and simple transactions.',
      'Can find specific information in everyday material like ads and timetables.'
    ]
  },
  B1: {
    name: 'Intermediate',
    summary: 'Can deal with most situations likely to arise while travelling, and produce connected text on familiar topics.',
    cando: [
      'Can describe experiences, events, hopes and ambitions, and give reasons.',
      'Can understand the main points of clear standard speech on familiar matters.',
      'Can write simple connected text on topics of personal interest.'
    ]
  },
  B2: {
    name: 'Upper-intermediate',
    summary: 'Can interact with a degree of fluency and spontaneity that makes regular interaction with native speakers quite possible.',
    cando: [
      'Can understand the main ideas of complex text on both concrete and abstract topics.',
      'Can present clear, detailed arguments and discuss advantages and disadvantages.',
      'Can follow extended speech, films and lectures on reasonably familiar topics.'
    ]
  },
  C1: {
    name: 'Advanced',
    summary: 'Can use language flexibly and effectively for social, academic and professional purposes.',
    cando: [
      'Can understand a wide range of demanding, longer texts and recognise implicit meaning.',
      'Can express ideas fluently and spontaneously without much obvious searching for expressions.',
      'Can produce clear, well-structured, detailed text on complex subjects.'
    ]
  },
  C2: {
    name: 'Proficiency',
    summary: 'Can understand with ease virtually everything heard or read, and express themselves with precision and nuance.',
    cando: [
      'Can summarise information from different spoken and written sources coherently.',
      'Can express finer shades of meaning precisely, even in complex situations.',
      'Can understand idiomatic language, irony and implied attitudes.'
    ]
  }
};

class AdaptiveTest {
  /**
   * @param {Array} bank    items: {id, level, skill, topic?, text, passage?, tts?, options, answer}
   * @param {Object} opts   {stages, perStage, startLevel}
   */
  constructor(bank, opts = {}) {
    this.bank = bank.slice();
    this.stages = opts.stages ?? 5;
    this.perStage = opts.perStage ?? 4;
    this.levelIdx = opts.startLevel ?? LEVELS.indexOf('B1');
    this.stage = 0;
    this.used = new Set();
    this.history = [];                              // {item, choice, correct, ms}
    this.stageItems = [];
    this.stagePos = 0;
    this.startedAt = Date.now();
    this._qShownAt = null;
    this._buildStage();
  }

  /* Draw items for the current stage, spreading across skills where
     possible and borrowing from neighbouring levels if the bank at the
     exact level runs dry. */
  _buildStage() {
    const want = this.perStage;
    const pick = [];
    const tryLevels = [this.levelIdx, this.levelIdx + 1, this.levelIdx - 1,
                       this.levelIdx + 2, this.levelIdx - 2];
    for (const li of tryLevels) {
      if (li < 0 || li >= LEVELS.length) continue;
      const pool = this.bank.filter(it =>
        it.level === LEVELS[li] && !this.used.has(it.id) && !pick.includes(it));
      // prefer skills not yet represented in this stage
      pool.sort((a, b) => {
        const sa = pick.some(p => p.skill === a.skill) ? 1 : 0;
        const sb = pick.some(p => p.skill === b.skill) ? 1 : 0;
        return sa - sb || Math.random() - 0.5;
      });
      while (pick.length < want && pool.length) pick.push(pool.shift());
      if (pick.length >= want) break;
    }
    pick.forEach(it => this.used.add(it.id));
    this.stageItems = pick;
    this.stagePos = 0;
  }

  get total() { return this.stages * this.perStage; }
  get answered() { return this.history.length; }
  get done() { return this.stage >= this.stages || this.stageItems.length === 0; }

  current() {
    if (this.done) return null;
    const item = this.stageItems[this.stagePos];
    if (!item) return null;
    this._qShownAt = Date.now();
    return item;
  }

  answer(choiceIdx) {
    const item = this.stageItems[this.stagePos];
    if (!item) return;
    this.history.push({
      item,
      choice: choiceIdx,
      correct: choiceIdx === item.answer,
      ms: this._qShownAt ? Date.now() - this._qShownAt : 0
    });
    this.stagePos++;
    if (this.stagePos >= this.stageItems.length) this._endStage();
  }

  _endStage() {
    const recent = this.history.slice(-this.stageItems.length);
    const acc = recent.filter(r => r.correct).length / recent.length;
    this.lastStageAcc = acc;
    if (acc >= 0.75)      this.levelIdx = Math.min(this.levelIdx + 1, LEVELS.length - 1);
    else if (acc <= 0.25) this.levelIdx = Math.max(this.levelIdx - 1, 0);
    this.stage++;
    if (this.stage < this.stages) this._buildStage();
  }

  /* Final CEFR estimate: the highest level at which the candidate
     demonstrated mastery (≥60% accuracy over at least 3 items). The
     staircase guarantees the levels around the candidate's ability get
     the most items, so this is where the measurement is densest. */
  results() {
    const perLevel = {};
    for (const h of this.history) {
      (perLevel[h.item.level] ??= { right: 0, total: 0 });
      perLevel[h.item.level].total++;
      if (h.correct) perLevel[h.item.level].right++;
    }
    let idx = 0;
    let mastered = false;
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      const p = perLevel[LEVELS[i]];
      if (!p || p.total < 3 || p.right / p.total < 0.6) continue;
      // consistency guard: a fluked hard stage doesn't count as mastery
      // if the candidate then failed clearly easier material
      const contradicted = LEVELS.slice(0, i).some(lv => {
        const q = perLevel[lv];
        return q && q.total >= 3 && q.right / q.total < 0.5;
      });
      if (!contradicted) { idx = i; mastered = true; break; }
    }
    const at = perLevel[LEVELS[idx]];
    const accAt = at ? at.right / at.total : 0;
    const band = mastered && accAt >= 0.85 ? 'solid' : 'developing';

    // confidence: did the staircase settle, or was it still bouncing?
    const trail = this.history.map(h => LEVELS.indexOf(h.item.level));
    const lastThird = trail.slice(-Math.ceil(trail.length / 3));
    const settled = new Set(lastThird).size <= 2;

    const perSkill = {};
    const perTopic = {};
    for (const h of this.history) {
      const s = h.item.skill || 'general';
      (perSkill[s] ??= { right: 0, total: 0 });
      perSkill[s].total++; if (h.correct) perSkill[s].right++;
      if (h.item.topic) {
        (perTopic[h.item.topic] ??= { right: 0, total: 0, level: h.item.level });
        perTopic[h.item.topic].total++; if (h.correct) perTopic[h.item.topic].right++;
      }
    }
    const weakTopics = Object.entries(perTopic)
      .filter(([, v]) => v.right < v.total)
      .map(([k, v]) => ({ topic: k, level: v.level, score: `${v.right}/${v.total}` }));

    return {
      level: LEVELS[idx],
      band,
      confidence: settled ? 'high' : 'medium',
      info: LEVEL_INFO[LEVELS[idx]],
      correct: this.history.filter(h => h.correct).length,
      total: this.history.length,
      minutes: Math.max(1, Math.round((Date.now() - this.startedAt) / 60000)),
      perSkill,
      weakTopics,
      history: this.history
    };
  }
}

export { AdaptiveTest, LEVELS, LEVEL_INFO };
