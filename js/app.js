/* ===================================================================
   Bicara · app logic
   Translation pipeline: history cache → phrasebook → online API →
   offline word-by-word gist. Voice in via Web Speech API, voice out
   via speechSynthesis.
   =================================================================== */

(() => {
  "use strict";

  // ---------- state ----------
  const LANGS = {
    en: { code: "en", speech: "en-US", flag: "🇬🇧", name: "English" },
    id: { code: "id", speech: "id-ID", flag: "🇮🇩", name: "Indonesia" },
  };

  let srcLang = "en";
  let tgtLang = "id";

  const store = {
    get history() { try { return JSON.parse(localStorage.getItem("bicara.history") || "[]"); } catch { return []; } },
    set history(v) { localStorage.setItem("bicara.history", JSON.stringify(v.slice(0, 400))); },
    get rate() { return parseFloat(localStorage.getItem("bicara.rate") || "0.9"); },
    set rate(v) { localStorage.setItem("bicara.rate", String(v)); },
    get email() { return localStorage.getItem("bicara.email") || ""; },
    set email(v) { localStorage.setItem("bicara.email", v); },
    get autoSpeak() { return localStorage.getItem("bicara.autoSpeak") !== "0"; },
    set autoSpeak(v) { localStorage.setItem("bicara.autoSpeak", v ? "1" : "0"); },
  };

  // ---------- elements ----------
  const $ = (id) => document.getElementById(id);
  const el = {
    netStatus: $("netStatus"), settingsBtn: $("settingsBtn"),
    srcLangBtn: $("srcLangBtn"), tgtLangBtn: $("tgtLangBtn"), swapBtn: $("swapBtn"),
    srcLabel: $("srcLabel"), tgtLabel: $("tgtLabel"),
    sourceText: $("sourceText"), translateBtn: $("translateBtn"), clearBtn: $("clearBtn"),
    outputCard: $("outputCard"), resultText: $("resultText"), resultNote: $("resultNote"),
    copyBtn: $("copyBtn"), speakSrcBtn: $("speakSrcBtn"), speakTgtBtn: $("speakTgtBtn"),
    micBtn: $("micBtn"), micHint: $("micHint"), micLangName: $("micLangName"),
    autoSpeak: $("autoSpeak"),
    pbSearch: $("pbSearch"), pbCategories: $("pbCategories"), pbList: $("pbList"),
    historyList: $("historyList"), clearHistoryBtn: $("clearHistoryBtn"),
    settingsSheet: $("settingsSheet"), closeSettings: $("closeSettings"),
    rateSlider: $("rateSlider"), apiEmail: $("apiEmail"),
    toast: $("toast"),
  };

  // ---------- helpers ----------
  const normalize = (s) =>
    s.toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^\p{L}\p{N}' -]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

  let toastTimer;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2200);
  }

  // ---------- offline lookup tables ----------
  // phrase maps built from the phrasebook (both directions)
  const phraseEnId = new Map();
  const phraseIdEn = new Map();
  for (const cat of PHRASEBOOK) {
    for (const [en, id] of cat.phrases) {
      const cleanEn = normalize(en.replace(/\(.*?\)/g, ""));
      const cleanId = normalize(id.replace(/\(.*?\)/g, ""));
      if (cleanEn && !phraseEnId.has(cleanEn)) phraseEnId.set(cleanEn, id);
      if (cleanId && !phraseIdEn.has(cleanId)) phraseIdEn.set(cleanId, en);
    }
  }

  // word dictionaries (en→id from DICTIONARY, id→en inverted)
  const dictEnId = new Map();
  const dictIdEn = new Map();
  for (const [en, id] of Object.entries(DICTIONARY)) {
    const cleanEn = normalize(en.replace(/\(.*?\)/g, ""));
    const cleanId = normalize(id);
    if (cleanEn && !dictEnId.has(cleanEn)) dictEnId.set(cleanEn, id);
    if (cleanId && !dictIdEn.has(cleanId)) dictIdEn.set(cleanId, en.replace(/\(.*?\)/g, "").trim());
  }
  const maxKeyWords = (map) =>
    Math.max(...[...map.keys()].map((k) => k.split(" ").length));
  const MAX_EN_WORDS = maxKeyWords(dictEnId);
  const MAX_ID_WORDS = maxKeyWords(dictIdEn);

  /** Greedy longest-match word-by-word gist translation. */
  function gistTranslate(text, from) {
    const dict = from === "en" ? dictEnId : dictIdEn;
    const phrases = from === "en" ? phraseEnId : phraseIdEn;
    const maxWin = from === "en" ? MAX_EN_WORDS : MAX_ID_WORDS;
    const words = normalize(text).split(" ").filter(Boolean);
    const out = [];
    let covered = 0;
    let i = 0;
    while (i < words.length) {
      let matched = false;
      for (let win = Math.min(maxWin, words.length - i); win >= 1 && !matched; win--) {
        const chunk = words.slice(i, i + win).join(" ");
        const hit = phrases.get(chunk) || dict.get(chunk);
        if (hit) {
          out.push(hit);
          covered += win;
          i += win;
          matched = true;
        }
      }
      if (!matched) {
        out.push(words[i]); // keep unknown word as-is
        i++;
      }
    }
    return {
      text: out.join(" "),
      coverage: words.length ? covered / words.length : 0,
    };
  }

  function lookupExact(text, from) {
    const clean = normalize(text);
    const phrases = from === "en" ? phraseEnId : phraseIdEn;
    const dict = from === "en" ? dictEnId : dictIdEn;
    return phrases.get(clean) || dict.get(clean) || null;
  }

  function lookupHistory(text, from, to) {
    const clean = normalize(text);
    const hit = store.history.find(
      (h) => h.from === from && h.to === to && normalize(h.src) === clean
    );
    return hit ? hit.tgt : null;
  }

  // ---------- online translation (MyMemory, free) ----------
  async function onlineTranslate(text, from, to) {
    const params = new URLSearchParams({ q: text, langpair: `${from}|${to}` });
    const email = store.email;
    if (email) params.set("de", email);
    const res = await fetch(`https://api.mymemory.translated.net/get?${params}`, {
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    const out = data?.responseData?.translatedText;
    if (data.responseStatus !== 200 || !out) throw new Error(data.responseDetails || "empty result");
    if (/MYMEMORY WARNING/i.test(out)) throw new Error("daily quota reached");
    return out;
  }

  // ---------- main translate ----------
  let lastResult = null;

  async function translate(text, { speak = store.autoSpeak } = {}) {
    text = text.trim();
    if (!text) return;

    let result = null;
    let note = "";

    const exact = lookupExact(text, srcLang);
    if (exact) {
      result = exact;
      note = "offline · phrasebook";
    }

    if (!result) {
      const cached = lookupHistory(text, srcLang, tgtLang);
      if (cached) {
        result = cached;
        note = "offline · from your history";
      }
    }

    if (!result && navigator.onLine) {
      showResult("…", "translating…");
      try {
        result = await onlineTranslate(text, srcLang, tgtLang);
        note = "online translation";
      } catch (err) {
        console.warn("online translation failed:", err.message);
      }
    }

    if (!result) {
      const gist = gistTranslate(text, srcLang);
      if (gist.coverage >= 0.4) {
        result = gist.text;
        note = gist.coverage === 1
          ? "offline · dictionary"
          : "offline · word-by-word gist (unknown words kept as-is)";
      }
    }

    if (!result) {
      showResult("", "");
      el.outputCard.hidden = false;
      el.resultText.textContent = "—";
      el.resultNote.textContent = navigator.onLine
        ? "Could not translate. Try simpler words."
        : "Offline and not in the phrasebook — try simpler words, or reconnect once to cache it.";
      return;
    }

    showResult(result, note);
    saveHistory(text, result);
    lastResult = result;
    if (speak) speakText(result, tgtLang);
  }

  function showResult(text, note) {
    el.outputCard.hidden = false;
    el.resultText.textContent = text;
    el.resultNote.textContent = note;
  }

  function saveHistory(src, tgt) {
    const h = store.history.filter(
      (x) => !(normalize(x.src) === normalize(src) && x.from === srcLang && x.to === tgtLang)
    );
    h.unshift({ src, tgt, from: srcLang, to: tgtLang, t: Date.now() });
    store.history = h;
    renderHistory();
  }

  // ---------- speech synthesis ----------
  let voices = [];
  function loadVoices() { voices = speechSynthesis.getVoices(); }
  loadVoices();
  if ("speechSynthesis" in window) {
    speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }

  function pickVoice(lang) {
    const code = LANGS[lang].speech;
    const short = code.slice(0, 2);
    return (
      voices.find((v) => v.lang === code) ||
      voices.find((v) => v.lang.startsWith(short)) ||
      null
    );
  }

  function speakText(text, lang) {
    if (!("speechSynthesis" in window) || !text) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANGS[lang].speech;
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.rate = store.rate;
    speechSynthesis.speak(u);
  }

  // ---------- speech recognition (hold-to-talk) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let listening = false;

  function startListening() {
    if (!SR) {
      toast("Voice input isn't supported in this browser — try Chrome");
      return;
    }
    if (listening) return;
    speechSynthesis.cancel();
    recognition = new SR();
    recognition.lang = LANGS[srcLang].speech;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalText = "";
    recognition.onresult = (e) => {
      let interim = "";
      for (const r of e.results) {
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      el.sourceText.value = (finalText + interim).trim();
    };
    recognition.onerror = (e) => {
      stopListening();
      if (e.error === "not-allowed") toast("Microphone access denied — allow it in browser settings");
      else if (e.error === "network") toast("Voice recognition needs internet on this device");
      else if (e.error !== "aborted" && e.error !== "no-speech") toast(`Voice error: ${e.error}`);
    };
    recognition.onend = () => {
      setListeningUI(false);
      listening = false;
      const text = el.sourceText.value.trim();
      if (text) translate(text);
    };

    try {
      recognition.start();
      listening = true;
      setListeningUI(true);
    } catch { /* already started */ }
  }

  function stopListening() {
    if (recognition && listening) recognition.stop();
    setListeningUI(false);
  }

  function setListeningUI(on) {
    el.micBtn.classList.toggle("listening", on);
    el.micHint.innerHTML = on
      ? "Listening… release to translate"
      : `Hold to speak in <b id="micLangName">${LANGS[srcLang].name}</b>`;
  }

  el.micBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); startListening(); });
  el.micBtn.addEventListener("pointerup", stopListening);
  el.micBtn.addEventListener("pointercancel", stopListening);
  el.micBtn.addEventListener("pointerleave", () => { if (listening) stopListening(); });
  el.micBtn.addEventListener("contextmenu", (e) => e.preventDefault());

  // ---------- language swap ----------
  function renderLangs() {
    el.srcLangBtn.textContent = `${LANGS[srcLang].flag} ${LANGS[srcLang].name}`;
    el.tgtLangBtn.textContent = `${LANGS[tgtLang].flag} ${LANGS[tgtLang].name}`;
    el.srcLabel.textContent = srcLang === "en" ? "English" : "Bahasa Indonesia";
    el.tgtLabel.textContent = tgtLang === "en" ? "English" : "Bahasa Indonesia";
    el.sourceText.placeholder = srcLang === "en"
      ? "Type, or hold the mic and speak…"
      : "Ketik, atau tahan mikrofon dan bicara…";
    const nameEl = document.getElementById("micLangName");
    if (nameEl) nameEl.textContent = LANGS[srcLang].name;
  }

  el.swapBtn.addEventListener("click", () => {
    [srcLang, tgtLang] = [tgtLang, srcLang];
    // carry the translation back into the input for easy back-and-forth
    if (lastResult) {
      el.sourceText.value = lastResult;
      lastResult = null;
    }
    el.outputCard.hidden = true;
    renderLangs();
  });

  // ---------- translate panel events ----------
  el.translateBtn.addEventListener("click", () => translate(el.sourceText.value));
  el.sourceText.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      translate(el.sourceText.value);
    }
  });
  el.clearBtn.addEventListener("click", () => {
    el.sourceText.value = "";
    el.outputCard.hidden = true;
    el.sourceText.focus();
  });
  el.copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(el.resultText.textContent);
      toast("Copied ✓");
    } catch { toast("Could not copy"); }
  });
  el.speakSrcBtn.addEventListener("click", () => speakText(el.sourceText.value, srcLang));
  el.speakTgtBtn.addEventListener("click", () => speakText(el.resultText.textContent, tgtLang));

  el.autoSpeak.checked = store.autoSpeak;
  el.autoSpeak.addEventListener("change", () => { store.autoSpeak = el.autoSpeak.checked; });

  // ---------- tabs ----------
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      document.querySelectorAll(".panel").forEach((p) => {
        const active = p.id === tab.dataset.panel;
        p.classList.toggle("active", active);
        p.hidden = !active;
      });
    });
  });

  // ---------- phrasebook ----------
  let activeCategory = PHRASEBOOK[0].category;

  function renderCategories() {
    el.pbCategories.innerHTML = "";
    for (const cat of PHRASEBOOK) {
      const btn = document.createElement("button");
      btn.className = "pb-cat" + (cat.category === activeCategory ? " active" : "");
      btn.textContent = `${cat.icon} ${cat.category}`;
      btn.addEventListener("click", () => {
        activeCategory = cat.category;
        el.pbSearch.value = "";
        renderCategories();
        renderPhrases();
      });
      el.pbCategories.appendChild(btn);
    }
  }

  function renderPhrases() {
    const q = normalize(el.pbSearch.value);
    el.pbList.innerHTML = "";
    let items = [];
    if (q) {
      for (const cat of PHRASEBOOK) {
        for (const [en, id] of cat.phrases) {
          if (normalize(en).includes(q) || normalize(id).includes(q)) items.push([en, id]);
        }
      }
    } else {
      const cat = PHRASEBOOK.find((c) => c.category === activeCategory);
      items = cat ? cat.phrases : [];
    }

    if (!items.length) {
      el.pbList.innerHTML = '<p class="pb-empty">No phrases found.</p>';
      return;
    }

    for (const [en, id] of items) {
      const item = document.createElement("div");
      item.className = "pb-item";
      item.innerHTML = `
        <div class="pb-texts">
          <p class="pb-en"></p>
          <p class="pb-id"></p>
        </div>
        <button class="pb-speak" aria-label="Speak in Indonesian">🔊</button>`;
      item.querySelector(".pb-en").textContent = en;
      item.querySelector(".pb-id").textContent = id;
      item.querySelector(".pb-speak").addEventListener("click", (e) => {
        e.stopPropagation();
        speakText(id.replace(/\(.*?\)/g, ""), "id");
      });
      item.addEventListener("click", () => speakText(id.replace(/\(.*?\)/g, ""), "id"));
      el.pbList.appendChild(item);
    }
  }

  el.pbSearch.addEventListener("input", renderPhrases);

  // ---------- history ----------
  function renderHistory() {
    const h = store.history;
    el.historyList.innerHTML = "";
    if (!h.length) {
      el.historyList.innerHTML = '<p class="pb-empty">Nothing yet — your translations will appear here.</p>';
      return;
    }
    for (const item of h) {
      const div = document.createElement("div");
      div.className = "hist-item";
      div.innerHTML = `
        <p class="hist-src"></p>
        <p class="hist-tgt"></p>
        <p class="hist-langs"></p>`;
      div.querySelector(".hist-src").textContent = item.src;
      div.querySelector(".hist-tgt").textContent = item.tgt;
      div.querySelector(".hist-langs").textContent =
        `${LANGS[item.from].flag} → ${LANGS[item.to].flag}  ·  tap to speak`;
      div.addEventListener("click", () => speakText(item.tgt, item.to));
      el.historyList.appendChild(div);
    }
  }

  el.clearHistoryBtn.addEventListener("click", () => {
    store.history = [];
    renderHistory();
    toast("History cleared");
  });

  // ---------- settings ----------
  el.settingsBtn.addEventListener("click", () => {
    el.rateSlider.value = store.rate;
    el.apiEmail.value = store.email;
    el.settingsSheet.hidden = false;
  });
  el.closeSettings.addEventListener("click", () => {
    store.rate = parseFloat(el.rateSlider.value);
    store.email = el.apiEmail.value.trim();
    el.settingsSheet.hidden = true;
  });
  el.settingsSheet.addEventListener("click", (e) => {
    if (e.target === el.settingsSheet) el.closeSettings.click();
  });

  // ---------- online / offline ----------
  function renderNet() {
    const online = navigator.onLine;
    el.netStatus.textContent = online ? "online" : "offline";
    el.netStatus.className = `net-pill ${online ? "online" : "offline"}`;
  }
  window.addEventListener("online", renderNet);
  window.addEventListener("offline", renderNet);

  // ---------- service worker ----------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch((err) =>
        console.warn("SW registration failed:", err)
      );
    });
  }

  // ---------- init ----------
  renderLangs();
  renderNet();
  renderCategories();
  renderPhrases();
  renderHistory();
})();
