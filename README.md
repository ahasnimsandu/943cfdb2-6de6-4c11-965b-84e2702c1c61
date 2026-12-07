# idankal

**learn Python from scratch — twenty-one lessons, real code in the browser, and a tutor that runs on your own device.**

[![Live](https://img.shields.io/badge/live-j.ahas.workers.dev-C9F45E?style=flat-square&labelColor=0F3D33)](https://j.ahas.workers.dev)
[![License](https://img.shields.io/badge/license-MIT-C9F45E?style=flat-square&labelColor=0F3D33)](LICENSE)
[![No build step](https://img.shields.io/badge/build-none%20required-C9F45E?style=flat-square&labelColor=0F3D33)](#run-it-locally)

![idankal](public/og.png)

idankal is a free Python course that behaves like a game and costs nothing to run. No installs, no sign-up wall, no build tools, no framework. One Worker, one SQLite database, and about 200 KB of hand-written JavaScript.

---

## What is in it

| | |
|---|---|
| **21 lessons, 278 steps** | From `print("hello")` to classes, files, error handling, APIs and a contact book that saves to disk. Teaching cards, multiple choice, ordering puzzles and typed answers, all graded instantly. |
| **A real Python playground** | [Skulpt](https://skulpt.org) compiles Python to JavaScript and runs it in the page. `print`, f-strings, functions, comprehensions, `import math` and `input()` all work. Infinite loops are stopped at 4 seconds. Nothing is sent to a server. |
| **Pyi, the tutor** | Ask any question in plain English. 95 Python answers plus 55 general notes, arithmetic, percentages, unit conversion and a quiz — retrieved by a BM25 model in your browser that *learns from you*. |
| **Streaks, XP and ranks** | Daily goal ring, seven-day streak dots, XP per correct answer, ranks from Hatchling upwards. |
| **Accounts that sync** | Email + password on Cloudflare D1, so XP and lesson history follow you between devices. Passwords are PBKDF2-SHA256 with a random salt; sessions are HttpOnly cookies. |
| **Reminders** | Pick a time and idankal nudges you if you have not done a lesson that day — locally, through a service worker. |
| **Offline** | A service worker keeps the shell, lessons, playground and tutor available with no connection. Repeat visits transfer 0 bytes of JavaScript. |

## Pyi, the tutor

The honest version: **this is not an LLM, and it does not call an API.** There is no key, no quota, no bill and no network request. It is a small retrieval system with a learning layer, which for a beginner Python course turns out to be sharper than a 0.5B model would be, because every answer is human-written and correct.

```
question ─► tokenize ─► BM25 over 95 notes ─┬─► best answer + code + gotcha
                  │                         │
                  └─ learned terms ─────────┘
```

- **Two corpora, one router.** Python notes are tried first; a decisive general-knowledge hit wins over a weak Python coincidence; the two engines share the same scorer. Titles are weighted 3×, tags 2×, answers 1×, and code samples are excluded — they introduced noise ("hello world" pulled towards the strings note). Scoring is BM25 with `k1=1.2, b=0.75` over a length-normalised corpus, plus a title-coverage bonus that settles questions like *what is a list*.
- **Learning.** Every question is logged. **Helpful** raises that answer's weight, folds the question's words into that answer's vocabulary, and pins the exact phrasing as an alias, so the next person who types it gets it instantly. **Not this** lowers the weight and asks which note you meant — picking one teaches the mapping directly.
- **Storage.** The model and the log live in IndexedDB (`idankal-mind`), so learning is per-device, survives reloads and works offline. Nothing about your questions leaves the browser.
- **Follow-ups.** *more*, *example*, *simpler* and *run it* act on the topic you were just reading; *run it* opens the answer's code in the playground and executes it.
- **Tools.** Arithmetic, `n% of m`, length/mass/volume conversions, Celsius↔Fahrenheit, the clock, and word counts are answered deterministically instead of guessed.
- **When it does not know**, it says so, offers the closest notes, and hands you a pre-filled email to the author instead of inventing something.
- **When the notes truly run out**, the Worker calls `@cf/meta/llama-3.1-8b-instruct` on Workers AI — the free daily allowance on the project's own Cloudflare account, so there is no API key stored anywhere. Only the question text is sent. Answers are cached in D1 and shared between visitors, and two caps (12 questions per visitor per day, 220 per day overall) keep the allowance from being burned. Offline, or when a cap is reached, the old honest fallback appears instead.

Retrieval accuracy on a 25-question eval set is 21/25 — and the four "misses" are defensible (*how to join strings* lands on the note titled "Joining strings"). Off-topic questions return nothing rather than a wrong answer.

## Run it locally

```bash
npm install
npm run dev          # http://127.0.0.1:8787
```

The local database is created automatically. To load the schema into it:

```bash
npx wrangler d1 execute idankal-db --local --file=./schema.sql
```

## Deploy it

```bash
npx wrangler d1 create idankal-db                 # once
# put the returned database_id into wrangler.jsonc
npx wrangler d1 execute idankal-db --remote --file=./schema.sql
npx wrangler deploy
```

That is the whole pipeline. There is no bundler, no transpiler and no CI file to maintain.

> `wrangler.jsonc` deploys to the worker named `j`, so the site lives at **j.ahas.workers.dev**. Rename it there if you fork this.

## How the pieces fit

```
public/
  index.html          the shell: hero, path, stats rail, overlays
  styles.css           paper + ink + lime design system, mobile first
  app.js               lesson engine, XP, streaks, path rendering
  lessons.js           the 21 lessons, 278 steps, as plain data
  playground.js        Skulpt loader, editor, run/stop, keyboard handling
  auth.js              account sheet, sign-up/sign-in, progress sync
  reminders.js         permission flow, daily scheduler, service worker bridge
  kb.js                75 hand-written Python answers
  mind.js              Pyi: BM25 index, learning layer, chat UI
  sw.js                offline cache (stale-while-revalidate + network-first pages)
  _headers             per-file Cache-Control for browser caching
src/
  worker.js            the only server code: auth API + asset fallback
schema.sql             users, sessions, progress
wrangler.jsonc         Worker, assets and D1 bindings
```

**Caching, both halves.** Cloudflare's asset layer serves everything from the edge for free (`cf-cache-status: HIT`). `_headers` gives browsers `max-age=60, stale-while-revalidate=604800` for code and a day for images, while HTML, `sw.js` and the manifest stay `no-cache` so a deploy is never pinned. The service worker adds stale-while-revalidate for scripts, so a returning visitor paints from disk in single-digit milliseconds and picks up new code in the background. `/api/*` is `no-store`, always.

**Privacy.** Progress and the tutor model are stored on the device. Signing in is optional and only syncs XP, streak and completed lessons. There is no analytics, no third-party script and no tracker; the only outbound requests are Google Fonts and the Skulpt bundle the first time you open the playground.

## Adding your own answers

`public/kb.js` is a plain array. Add an entry and the tutor indexes it on the next load:

```js
{
  id: "walrus",
  title: "The walrus operator",
  tags: "walrus := assign inside expression",
  answer: ":= assigns a value in the middle of an expression.",
  code: "if (n := 10) > 5:\n    print(n)",
  out: "10",
  gotcha: "PEP 8 asks you to add spaces around := in an if.",
  related: ["variables", "if"],
}
```

## Structured data and search

The page ships four JSON-LD blocks — `WebSite`, `Person`, `Course`, plus `ItemList` (the full 16-lesson syllabus), `FAQPage` (six real questions about the course) and `SoftwareApplication` (free, educational) — alongside canonical, Open Graph, Twitter, `theme-color`, `robots` and hreflang metadata. `sitemap.xml` and `robots.txt` point at the canonical origin. Nothing is cloaked: every claim in the structured data is visible on the page.

## Roadmap

- [x] Lessons 9–12: errors, files, classes, and a contact-book project
- [x] Tutor: synonym expansion, learned phrases, quiz mode
- [ ] Tutor: keyboard shortcuts and a "recent questions" view
- [ ] Import/export your learned model as JSON
- [ ] Keyboard-only lesson navigation
- [ ] A silent mode for classrooms

## Built by

**Ahas Nimsandu** — design and code.
Questions, bugs or ideas: [ahaspremakumara@icloud.com](mailto:ahaspremakumara@icloud.com)

## License

MIT — see [LICENSE](LICENSE). The Skulpt runtime in `public/vendor/skulpt/` is MIT too.
