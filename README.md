# FunTools

Two browser apps, both live from this repo via GitHub Pages:

- **Bicara** (this page, at the repo root) — English ⇄ Bahasa Indonesia voice translator.
- **[LevelUp English](tefl/)** (`/tefl/`) — CEFR-aligned adaptive English assessment,
  grammar diagnostic and multilingual needs analysis for TEFL students, with results
  emailed to the teacher. See [tefl/README.md](tefl/README.md) for setup.

---

# Bicara 🌺 — English ⇄ Bahasa Indonesia

*Bicara* (Indonesian for “speak”) is an elegant, dark-themed translator made for everyday
life in Bali — chatting with strangers, asking for directions, ordering at the warung,
bargaining at the market. It runs entirely in the browser, installs to your phone's home
screen like a native app, and keeps working when you have no signal.

## Features

- **Two-way translation** — English ⇄ Bahasa Indonesia with one-tap swap.
- **Voice input** — hold the mic button and speak in either language.
- **Speaks back** — translations are read aloud with Indonesian / English text-to-speech,
  so you can just show your phone and press play. Auto-speak is on by default.
- **Works offline** — a built-in phrasebook (~240 phrases across 10 everyday categories)
  and a ~700-entry dictionary translate without internet. Every online translation is also
  cached to your history, so anything you've translated once stays available offline.
- **Online mode** — when connected, unknown sentences go through the free
  [MyMemory](https://mymemory.translated.net/) translation API (no key needed).
- **Phrasebook browser** — searchable, categorised Bali-life phrases; tap any phrase to hear
  it spoken in Indonesian.
- **History** — every translation saved on your device, tap to replay out loud.
- **Installable PWA** — dark, elegant, fits in your pocket.

## Set it up (one time, ~2 minutes)

1. **Merge this branch into `main`** (or push this code to `main`).
2. On GitHub, open **Settings → Pages**, set **Source** to **Deploy from a branch**,
   choose branch **`main`** and folder **`/ (root)`**, then **Save**.
3. Wait a minute for the first deploy. Your app is live at:
   `https://<your-username>.github.io/FunTools/`
4. Any future push to `main` redeploys it automatically.

## Install it on your phone

1. Open the URL above in **Chrome** (Android) or **Safari** (iPhone).
2. Android: tap **⋮ → Add to Home screen**. iPhone: tap **Share → Add to Home Screen**.
3. Open it once while online so it caches itself — after that it works offline.

## Good to know

- **Typed translation, the phrasebook, and text-to-speech work fully offline.**
  Voice *recognition* (speech-to-text) uses the phone's speech service, which on most
  devices needs a connection — on many Android phones it works offline if you download
  the English/Indonesian voice packs in **Settings → Google → Voice input**.
- For the best Indonesian voice, install/enable **Google Text-to-speech** with the
  Indonesian language pack (Android) or add an Indonesian Siri voice (iOS).
- The free MyMemory API allows ~5,000 chars/day anonymously. Adding your email in the
  app's **Settings** raises this to ~50,000 chars/day (the email is stored only on your
  device and sent only to MyMemory).

## Tech

Plain HTML/CSS/JS — no build step, no framework, no tracking. A service worker caches the
app shell for offline use; `localStorage` holds history and settings.

Selamat jalan-jalan! 🛵
