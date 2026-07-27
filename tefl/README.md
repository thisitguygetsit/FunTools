# LevelUp English 🎓 — CEFR Assessment Suite

A complete placement toolkit for online English teaching. Three activities, one link
to send to every new student:

1. **English Assessment** — a 20-question *adaptive* placement test (vocabulary,
   grammar in use, reading, and listening with real audio via the browser's speech
   engine). Questions get harder or easier depending on the student's answers —
   multistage adaptive testing, the same approach used by modern placement tests
   such as the Cambridge Linguaskill and Duolingo English Test families.
2. **Grammar Test** — a 20-question adaptive grammar diagnostic. Every item is tagged
   with a grammar point, so the report includes the *specific areas to review*
   (e.g. "third conditional (B2) — 0/1 correct"), ready to plan lessons around.
3. **Needs Analysis** — a guided questionnaire about goals, background, priorities
   and learning preferences, available in **English, Español, Português, Français
   and Bahasa Indonesia**. Whatever language the student uses, the emailed report
   arrives in English.

Both tests report a **CEFR level (Pre-A1–C2)** with a solid/developing band, a confidence
rating, can-do statements, and a skills breakdown.

## How results reach the teacher

When a student finishes, the app emails the full report to
**gabrielpadila@gmail.com** through [FormSubmit](https://formsubmit.co) — a free
form-to-email relay, no account or server needed.

> **⚠️ One-time activation:** the very first time a result is submitted, FormSubmit
> sends a confirmation email to your inbox. **Click the link in that email once**,
> and every result after that is delivered automatically. Easiest way: finish a test
> yourself as a trial student, then check your inbox (and spam folder).
>
> **Optional, recommended:** after activating, FormSubmit shows you a random alias
> string for your address. Replace the plain email in `tefl/js/email.js`
> (`TEACHER_EMAIL`) with that alias so your address isn't exposed in the public repo.

If the relay is ever unreachable, the student is offered two fallbacks: a
pre-filled email in their own mail app, or downloading the report as a text file.
Every result is *also* archived in the browser's local storage — open **teacher
area** from the home screen footer to browse or export results submitted from
that device.

## Launch checklist

1. Merge this branch into `main` — GitHub Pages redeploys automatically.
2. Open `https://<your-username>.github.io/FunTools/tefl/` and take a test yourself.
3. Click the FormSubmit confirmation link that arrives in your Gmail.
4. Send the link to your students. Done.

## Tech

Plain HTML/CSS/JS (ES modules) — no build step, no framework, no dependencies, no
tracking. Adaptive engine in `js/engine.js` (multistage staircase design), item
banks in `js/data/` (70 English + 70 grammar items, 10 per level from Pre-A1 to C2),
translations in `js/data/needs-i18n.js`. Installable as a PWA.

### Editing the item banks

Items live in `tefl/js/data/english-items.js` and `grammar-items.js`. Each item is:

```js
{ id: 'g-b1-2', level: 'B1', skill: 'grammar', topic: 'first conditional',
  text: 'If she ___ hard, she’ll pass the exam.',
  options: ['studies', 'will study', 'studied', 'would study'], answer: 0 }
```

`answer` is the index into `options` (options are shuffled on screen automatically).
Add as many items as you like — the engine draws from whatever is available at each
level.
