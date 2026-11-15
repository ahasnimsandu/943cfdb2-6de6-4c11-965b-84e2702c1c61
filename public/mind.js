/* ==========================================================================
   idankal · Pyi, the Python tutor
   A small retrieval model that runs entirely in the browser.

   - scores the hand-written answers with BM25 over a learned term index
   - every question is logged locally; thumbs up/down adjust entry weights,
     add the words of a good question to that answer's vocabulary, and pin
     an exact phrasing as an alias
   - the whole model lives in IndexedDB, so it is personal, offline and free
   ========================================================================== */

(() => {
  const KB = window.PY_KB || [];
  const EMAIL = "ahaspremakumara@icloud.com";
  const DB_NAME = "idankal-mind";
  const UNKNOWN_AT = 2.4; // below this score a Python note is not a match
  const GENERAL_AT = 8; // general knowledge needs a confident hit to answer

  /* ------------------------------------------------------- text processing */

  const STOP = new Set(
    ("a an the is are was were be been being am do does did doing done have has had having " +
      "i you he she it we they me my your our their his her its this that these those there " +
      "of to in on at for with about as by from into over under between out up down again " +
      "and or not but if then than so such very too just also only both each few more most " +
      "other some any all can could should would will shall may might must " +
      "how what why when where which who whom whose " +
      "please tell explain mean means meaning work works working use using used " +
      "get gets got want need know like help question python py code program " +
      "something anything thing things way difference").split(" ")
  );

  /* Words beginners use that the notes might not. Mapping them onto the
     index's own vocabulary fixes a lot of honest misses for free. */
  const SYNONYMS = {
    array: "list",
    arrays: "list",
    func: "function def",
    fn: "function def",
    method: "function",
    methods: "function",
    iterate: "loop for",
    iterating: "loop for",
    looped: "loop",
    crash: "error",
    crashes: "error",
    crashing: "error",
    bug: "error",
    bugs: "error",
    broken: "error",
    broke: "error",
    fail: "error",
    fails: "error",
    failing: "error",
    null: "none",
    nil: "none",
    dict: "dictionary",
    dicts: "dictionary",
    integer: "int",
    decimal: "float",
    decimals: "float",
    object: "class",
    objects: "class",
    oop: "class",
    display: "print",
    show: "print",
    output: "print",
    parse: "convert",
    parsing: "convert",
    folder: "files path",
    directory: "files path",
  };

  function stem(w) {
    if (w.length <= 3) return w;
    if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
    if (w.endsWith("ing") && w.length > 5) return w.slice(0, -3);
    if (w.endsWith("ed") && w.length > 4) return w.slice(0, -2);
    if (w.endsWith("ss")) return w;
    if (w.endsWith("s")) return w.slice(0, -1);
    return w;
  }

  function tokenize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9_%*/+\-=. ]/g, " ")
      .split(/\s+/)
      .map((w) => w.replace(/^[.]+|[.]+$/g, ""))
      .filter((w) => w && !STOP.has(w))
      // operators are real questions: keep ==, //, **, %, * and =
      .filter((w) => w.length > 1 || /^[%*/=]$/.test(w))
      .map(stem);
  }

  /* ------------------------------------------------------------- the index */

  /* One index per knowledge base: Python, and general knowledge. Titles and
     tags count 3x/2x, code samples are left out — they are full of words
     ("hello", "world") that drag the ranking off-topic. */
  function buildIndex(entries) {
    const docs = entries.map((entry) => {
      const text = [
        entry.title,
        entry.title,
        entry.title,
        entry.tags,
        entry.tags,
        entry.answer,
        entry.gotcha || "",
      ].join(" ");
      const tf = new Map();
      let len = 0;
      for (const t of tokenize(text)) {
        tf.set(t, (tf.get(t) || 0) + 1);
        len++;
      }
      return { entry, tf, len };
    });

    const df = new Map();
    for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
    const avg = docs.reduce((sum, d) => sum + d.len, 0) / (docs.length || 1);
    return { docs, df, avg };
  }

  const PY = buildIndex(KB);
  const GEN = buildIndex(window.GENERAL_KB || []);

  /* ------------------------------------------------------- learned weights */

  const model = {
    up: {},      // entryId -> thumbs up
    down: {},    // entryId -> thumbs down
    terms: {},   // entryId -> { token: weight } learned from good questions
    aliases: {}, // exact phrasing -> entryId
    taught: 0,   // explicit corrections
  };
  let log = []; // every question asked, newest last (capped at 300)
  let lastEntry = null;
  let lastQuestion = ""; // the real question behind the current answer

  const norm = (q) =>
    String(q || "")
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  /* --------------------------------------------------------------- storage */

  let dbPromise = null;
  function db() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve) => {
        try {
          const open = indexedDB.open(DB_NAME, 1);
          open.onupgradeneeded = () => open.result.createObjectStore("kv");
          open.onsuccess = () => resolve(open.result);
          open.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    }
    return dbPromise;
  }

  async function read(key) {
    const handle = await db();
    if (handle) {
      return new Promise((resolve) => {
        try {
          const req = handle.transaction("kv", "readonly").objectStore("kv").get(key);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(undefined);
        } catch {
          resolve(undefined);
        }
      });
    }
    try {
      return JSON.parse(localStorage.getItem("idankal-mind:" + key) || "null");
    } catch {
      return null;
    }
  }

  async function write(key, value) {
    const handle = await db();
    if (handle) {
      return new Promise((resolve) => {
        try {
          const tx = handle.transaction("kv", "readwrite");
          tx.objectStore("kv").put(value, key);
          tx.oncomplete = resolve;
          tx.onerror = resolve;
        } catch {
          resolve();
        }
      });
    }
    try {
      localStorage.setItem("idankal-mind:" + key, JSON.stringify(value));
    } catch {
      /* storage blocked — the tutor still answers, it just forgets */
    }
  }

  let saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => write("model", model), 250);
  }

  /* --------------------------------------------------------------- ranking */

  function rankIn(index, query) {
    const qTokens = tokenize(query);
    if (!qTokens.length) return [];
    const aliasKey = norm(query);

    // synonyms are added once each, so no term is ever double-counted
    const terms = [];
    for (const t of qTokens) if (!terms.includes(t)) terms.push(t);
    for (const t of qTokens) {
      const extra = SYNONYMS[t];
      if (extra) for (const e of extra.split(" ")) if (!terms.includes(e)) terms.push(e);
    }

    // learned two-word phrases, e.g. "make a function"
    const qBigrams = [];
    for (let i = 0; i < qTokens.length - 1; i++) qBigrams.push(qTokens[i] + " " + qTokens[i + 1]);

    const scored = index.docs.map((d) => {
      let score = 0;
      for (const t of terms) {
        const tf = d.tf.get(t);
        if (tf) {
          const hits = index.df.get(t) || 0;
          const idf = Math.log(1 + (index.docs.length - hits + 0.5) / (hits + 0.5));
          score += (idf * (tf * 2.2)) / (tf + 1.2 * (0.25 + 0.75 * (d.len / index.avg)));
        }
        const learned = model.terms[d.entry.id] && model.terms[d.entry.id][t];
        if (learned) score += 1.9 * learned;
      }

      for (const bg of qBigrams) {
        const learned = model.terms[d.entry.id] && model.terms[d.entry.id][bg];
        if (learned) score += 3.2 * learned;
      }

      if (norm(d.entry.title) === aliasKey) score += 7;

      // a short title that covers the whole question is almost always the answer
      const titleTokens = tokenize(d.entry.title);
      const covered = qTokens.filter((t) => titleTokens.includes(t)).length;
      if (covered) {
        score += 1;
        score += 4.5 * (covered / (titleTokens.length || 1)) * (covered / qTokens.length);
      }

      if (model.aliases[aliasKey] === d.entry.id) score += 14;

      const up = model.up[d.entry.id] || 0;
      const down = model.down[d.entry.id] || 0;
      score *= (1 + Math.min(up, 6) * 0.14) / (1 + Math.min(down, 6) * 0.22);

      return { entry: d.entry, score };
    });

    return scored.filter((r) => r.score > 0.01).sort((a, b) => b.score - a.score);
  }

  function rank(query) {
    return rankIn(PY, query);
  }

  /* ----------------------------------------------------------------- tools */

  const num = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1e6) / 1e6));

  const LENGTH = { km: 1000, kilometer: 1000, kilometers: 1000, m: 1, meter: 1, meters: 1, cm: 0.01, mm: 0.001, mi: 1609.344, mile: 1609.344, miles: 1609.344, ft: 0.3048, feet: 0.3048, foot: 0.3048, in: 0.0254, inch: 0.0254, inches: 0.0254 };
  const MASS = { kg: 1, kilogram: 1, kilograms: 1, g: 0.001, gram: 0.001, grams: 0.001, lb: 0.45359237, lbs: 0.45359237, pound: 0.45359237, pounds: 0.45359237, oz: 0.028349523, ounce: 0.028349523, ounces: 0.028349523 };
  const VOLUME = { l: 1, liter: 1, liters: 1, litre: 1, ml: 0.001, gal: 3.785411784, gallon: 3.785411784, gallons: 3.785411784 };

  function convert(value, from, to) {
    const f = from.replace(/\.$/, "");
    const t = to.replace(/\.$/, "");
    const tempFrom = /^(c|celsius|f|fahrenheit)$/.test(f);
    const tempTo = /^(c|celsius|f|fahrenheit)$/.test(t);
    if (tempFrom || tempTo) {
      if (!(tempFrom && tempTo)) return null;
      const celsius = /^(c|celsius)$/.test(f) ? value : ((value - 32) * 5) / 9;
      return /^(c|celsius)$/.test(t) ? celsius : (celsius * 9) / 5 + 32;
    }
    for (const table of [LENGTH, MASS, VOLUME]) {
      if (table[f] && table[t] && table[f] !== undefined && table[t] !== undefined) {
        // only convert within one family: metres to miles, never metres to kilos
        const sameFamily = (LENGTH[f] && LENGTH[t]) || (MASS[f] && MASS[t]) || (VOLUME[f] && VOLUME[t]);
        if (sameFamily) return (value * table[f]) / table[t];
      }
    }
    return null;
  }

  function runTool(query) {
    const text = query.toLowerCase().trim();

    if (/\b(what time|what'?s the time|today'?s date|what day is it|what'?s the date)\b/.test(text)) {
      const now = new Date();
      return {
        kind: "calc",
        title: "Right now",
        text: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        extra: now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " — from your device's clock",
      };
    }

    let m = text.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*of\s*(\d+(?:\.\d+)?)/);
    if (m) {
      const value = (parseFloat(m[1]) / 100) * parseFloat(m[2]);
      return { kind: "calc", title: `${m[1]}% of ${m[2]}`, text: num(value), extra: `${m[1]} ÷ 100 × ${m[2]}` };
    }

    m = text.match(/(-?\d+(?:\.\d+)?)\s*([a-z]+)\.?\s*(?:to|in|into|as)\s*([a-z]+)\.?/);
    if (m) {
      const result = convert(parseFloat(m[1]), m[2], m[3]);
      if (result !== null) {
        const rounded = Math.round(result * 10000) / 10000;
        return { kind: "calc", title: `${m[1]} ${m[2]} in ${m[3]}`, text: num(rounded), extra: "unit conversion" };
      }
    }

    m = text.match(/how many (words|characters|letters)\s*(?:are )?(?:in|does)?\s*["'](.+)["']/);
    if (m) {
      const body = m[2];
      const count = m[1] === "words" ? body.trim().split(/\s+/).filter(Boolean).length : body.replace(/\s/g, "").length;
      return { kind: "calc", title: `${count} ${m[1]}`, text: String(count), extra: body.length > 48 ? body.slice(0, 48) + "…" : body };
    }

    // arithmetic: only digits and operators ever reach the evaluator
    const clean = text.replace(/\bwhat is\b|\bcalculate\b|\bhow much is\b|=|\?/g, " ").replace(/\^/g, "**").trim();
    if (/^[\d\s+\-*/().%]+$/.test(clean) && /\d/.test(clean) && /[+\-*/%]/.test(clean)) {
      try {
        const value = Function('"use strict"; return (' + clean + ')')();
        if (typeof value === "number" && Number.isFinite(value)) {
          return { kind: "calc", title: clean.replace(/\*\*/g, "^"), text: num(Math.round(value * 1e9) / 1e9) };
        }
      } catch {
        /* not a valid expression — fall through to the notes */
      }
    }

    return null;
  }

  /* ------------------------------------------------------------- answering */

  const FOLLOW_UPS = [
    { kind: "example", re: /\b(example|show me|demo|sample)\b/ },
    { kind: "more", re: /\b(more|explain|why|detail|elaborate|deeper)\b/ },
    { kind: "simpler", re: /\b(simpler|simple|eli5|easier|plain english)\b/ },
    { kind: "run", re: /\b(run|try it|execute|playground)\b/ },
  ];

  function followUp(query) {
    const q = norm(query);
    if (!q || !lastEntry) return null;
    if (q.split(" ").length > 4) return null; // a real question, not a nudge
    for (const f of FOLLOW_UPS) if (f.re.test(q)) return f.kind;
    return null;
  }

  function respond(query) {
    const q = String(query || "").trim();
    if (!q) return { kind: "empty" };

    const follow = followUp(q);
    if (follow) {
      if (follow === "run") return { kind: "run", entry: lastEntry };
      return { kind: "follow", mode: follow, entry: lastEntry };
    }

    // arithmetic, percentages, units, the clock — deterministic, so answer first
    const tool = runTool(q);
    if (tool) {
      lastEntry = null;
      return tool;
    }

    const results = rank(q);
    const general = rankIn(GEN, q);
    const pyScore = results.length ? results[0].score : 0;
    const genScore = general.length ? general[0].score : 0;

    // a decisive general-knowledge hit beats a weak Python coincidence
    if (genScore >= GENERAL_AT && genScore > pyScore) {
      lastEntry = null;
      return {
        kind: "general",
        entry: general[0].entry,
        score: genScore,
        near: general.slice(1, 3).map((r) => r.entry),
      };
    }

    if (pyScore < UNKNOWN_AT) {
      lastEntry = null;
      const near = [...results.slice(0, 2), ...general.slice(0, 2)].map((r) => r.entry);
      return { kind: "unknown", query: q, near };
    }

    lastEntry = results[0].entry;
    lastQuestion = q;
    // a close runner-up usually means the question was two things at once
    const second = results[1];
    const also = second && second.score > results[0].score * 0.6 ? second.entry : null;
    return {
      kind: "answer",
      entry: results[0].entry,
      score: results[0].score,
      also,
      near: results.slice(1, 4).map((r) => r.entry),
    };
  }

  /* -------------------------------------------------------------- learning */

  function learn(entry, question) {
    model.up[entry.id] = (model.up[entry.id] || 0) + 1;
    const bag = (model.terms[entry.id] = model.terms[entry.id] || {});
    const toks = tokenize(question);
    for (const t of toks) bag[t] = Math.min((bag[t] || 0) + 1, 5);
    for (let i = 0; i < toks.length - 1; i++) {
      const bg = toks[i] + " " + toks[i + 1];
      bag[bg] = Math.min((bag[bg] || 0) + 1, 5);
    }
    const key = norm(question);
    if (key && key.split(" ").length <= 8) model.aliases[key] = entry.id;
    persist();
  }

  function dislike(entry) {
    model.down[entry.id] = (model.down[entry.id] || 0) + 1;
    persist();
  }

  function teach(question, entry) {
    model.aliases[norm(question)] = entry.id;
    model.up[entry.id] = (model.up[entry.id] || 0) + 1;
    model.taught += 1;
    persist();
  }

  function remember(question, entryId, verdict) {
    log.push({ q: question, id: entryId, verdict, at: Date.now() });
    if (log.length > 300) log = log.slice(-300);
    write("log", log);
  }

  if (typeof document === "undefined") {
    window.idankalMind = { rank, rankIn, respond, model, KB, GEN };
    return;
  }

  /* -------------------------------------------------------------------- UI */

  let logEl = null;
  let busy = false;

  const QUICK = [
    "Why do I get IndentationError?",
    "What is a list?",
    "How do I round to 2 decimals?",
    "What does // do?",
    "Explain f-strings",
    "How do I loop over a dictionary?",
  ];

  const panel = document.createElement("section");
  const fab = document.createElement("button");

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function mailbox(question) {
    const subject = encodeURIComponent("idankal question");
    const body = encodeURIComponent(`${question}\n\n— sent from idankal's Pyi tutor`);
    return `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  }

  function build() {
    fab.className = "fab";
    fab.type = "button";
    fab.id = "mind-fab";
    fab.setAttribute("aria-label", "Ask Pyi, the Python tutor");
    fab.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none">' +
      '<path d="M12 21c-4.4 0-7-2.6-7-6.1 0-3.4 3.1-4.7 5.4-6.1 2-1.2 2.8-2.6 1.8-4.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="15.8" cy="6.6" r="2.4" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M8.5 17.5h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      "<span>Ask Pyi</span>";

    panel.className = "mind";
    panel.id = "mind";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Python tutor");
    panel.innerHTML =
      '<div class="mind__panel" role="dialog" aria-modal="true" aria-labelledby="mind-title">' +
      '<header class="mind__top">' +
      '<span class="mind__avatar" aria-hidden="true">py</span>' +
      '<div class="mind__id"><b id="mind-title">Pyi</b><small>python tutor · notes here, AI for the rest</small></div>' +
      '<button class="chip-btn mind__quiz" id="mind-quiz" type="button">Quiz me</button>' +
      '<button class="icon-btn icon-btn--close" id="mind-close" type="button" aria-label="Close tutor">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>' +
      "</button></header>" +
      '<div class="mind__log" id="mind-log" role="log" aria-live="polite"></div>' +
      '<div class="mind__chips" id="mind-chips"></div>' +
      '<form class="mind__form" id="mind-form">' +
      '<input id="mind-input" type="text" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Ask anything about Python…" aria-label="Your question" />' +
      '<button class="mind__send" type="submit" aria-label="Send question">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M5 12h13m0 0-5-5m5 5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      "</button></form>" +
      '<p class="mind__foot" id="mind-foot">Learns from what you ask. Nothing leaves this device. Stuck for real? <a href="mailto:' +
      EMAIL +
      '">email Ahas</a>.</p>' +
      "</div>";

    document.body.append(fab, panel);
    logEl = document.getElementById("mind-log");
  }

  function renderChips(items, onClick) {
    const box = document.getElementById("mind-chips");
    box.innerHTML = "";
    items.forEach((item) => {
      const isEntry = typeof item === "object";
      const chip = el("button", "mind__chip", isEntry ? item.title : item);
      chip.type = "button";
      chip.onclick = () => {
        if (onClick) onClick(item);
        else ask(isEntry ? item.title : item);
      };
      box.append(chip);
    });
  }

  function scrollLog() {
    logEl.scrollTop = logEl.scrollHeight;
  }

  function finish(card) {
    logEl.append(card);
    scrollLog();
    return card;
  }

  function codeBlock(code, out) {
    const wrap = el("div", "msg__code");
    const head = el("div", "msg__code-head");
    head.append(el("span", null, "python"));
    const run = el("button", "msg__run", "Run");
    run.type = "button";
    run.onclick = () => openInPlayground(code);
    head.append(run);
    const pre = document.createElement("pre");
    pre.append(el("code", null, code));
    wrap.append(head, pre);
    if (out) {
      const outWrap = el("div", "msg__out");
      outWrap.append(el("span", "msg__out-label", "output"), el("code", null, out));
      wrap.append(outWrap);
    }
    return wrap;
  }

  function addUser(text) {
    const row = el("div", "msg msg--user");
    row.append(el("p", "msg__body", text));
    return finish(row);
  }

  function addBot(payload) {
    const card = el("div", "msg msg--bot");

    if (payload.kind === "hello" || payload.kind === "text") {
      if (payload.badge) card.append(el("p", "msg__kicker", payload.badge));
      card.append(prose(payload.text));
      return finish(card);
    }

    if (payload.kind === "calc") {
      card.classList.add("msg--calc");
      card.append(el("p", "msg__kicker", payload.title));
      card.append(el("p", "calc__value", payload.text));
      if (payload.extra) card.append(el("p", "msg__hint", payload.extra));
      return finish(card);
    }

    if (payload.kind === "general") {
      card.append(el("p", "msg__kicker", "general knowledge"));
      card.append(el("h4", "msg__title", payload.entry.title));
      card.append(el("p", "msg__body", payload.entry.answer));
      if (payload.near && payload.near.length) {
        const wrap = el("div", "msg__chips");
        payload.near.forEach((entry) => {
          const chip = el("button", "mind__chip", entry.title);
          chip.type = "button";
          chip.onclick = () => ask(entry.title);
          wrap.append(chip);
        });
        card.append(wrap);
      }
      return finish(card);
    }

    if (payload.kind === "unknown") {
      card.append(el("p", "msg__body", "I do not have a note on that yet."));
      if (payload.near && payload.near.length) {
        card.append(el("p", "msg__hint", "Closest things I do know:"));
        const wrap = el("div", "msg__chips");
        payload.near.forEach((entry) => {
          const chip = el("button", "mind__chip", entry.title);
          chip.type = "button";
          chip.onclick = () => ask(entry.title);
          wrap.append(chip);
        });
        card.append(wrap);
      }
      const help = el("p", "msg__hint");
      help.innerHTML =
        'Still lost? <a href="' + mailbox(payload.query) + '">Email Ahas</a> — he reads everything sent to <a href="mailto:' + EMAIL + '">' + EMAIL + "</a>.";
      card.append(help);
      return finish(card);
    }

    if (payload.kind === "run") {
      card.append(el("p", "msg__body", "Opening " + payload.entry.title + " in the playground."));
      finish(card);
      openInPlayground(payload.entry.code || "");
      return card;
    }

    const entry = payload.entry;
    card.append(el("h4", "msg__title", entry.title));

    if (payload.kind === "follow" && payload.mode === "simpler") {
      card.append(el("p", "msg__body", entry.answer.split(". ")[0] + "."));
      card.append(el("p", "msg__body", "The example is the whole idea in code — run it and change a number."));
    } else if (payload.kind === "follow" && payload.mode === "more") {
      card.append(el("p", "msg__body", entry.answer));
      card.append(el("p", "msg__body", entry.gotcha || "Try breaking the example on purpose, then read the error."));
    } else {
      card.append(el("p", "msg__body", entry.answer));
    }

    if (entry.code) card.append(codeBlock(entry.code, entry.out));
    if (entry.gotcha && !(payload.kind === "follow" && payload.mode === "more")) {
      card.append(el("p", "msg__gotcha", "Watch out: " + entry.gotcha));
    }

    if (payload.also && payload.also.id !== entry.id) {
      const also = el("p", "msg__also");
      also.append(document.createTextNode("Also relevant: "));
      const link = el("button", "msg__link", payload.also.title);
      link.type = "button";
      link.onclick = () => ask(payload.also.title);
      also.append(link);
      card.append(also);
    }

    if (entry.related && entry.related.length && !(payload.kind === "follow" && payload.mode === "simpler")) {
      const wrap = el("div", "msg__chips");
      entry.related.forEach((id) => {
        const rel = KB.find((e) => e.id === id);
        if (!rel) return;
        const chip = el("button", "mind__chip", rel.title);
        chip.type = "button";
        chip.onclick = () => ask(rel.title);
        wrap.append(chip);
      });
      if (wrap.children.length) card.append(wrap);
    }

    const question = payload.question || entry.title;
    const votes = el("div", "msg__votes");
    const yes = el("button", "vote", "Helpful");
    const no = el("button", "vote vote--no", "Not this");
    yes.type = "button";
    no.type = "button";

    yes.onclick = () => {
      learn(entry, question);
      remember(question, entry.id, "up");
      votes.replaceWith(el("p", "msg__thanks", "Saved — I will rank that higher next time."));
      updateFoot();
    };

    no.onclick = () => {
      dislike(entry);
      remember(question, entry.id, "down");
      const closer =
        payload.near && payload.near.length ? payload.near : KB.filter((e) => e.id !== entry.id).slice(0, 3);
      const hint = el("p", "msg__hint", "Which one did you mean? Teach me and I will remember.");
      const wrap = el("div", "msg__chips");
      closer.slice(0, 3).forEach((alt) => {
        const chip = el("button", "mind__chip", alt.title);
        chip.type = "button";
        chip.onclick = () => {
          teach(question, alt);
          wrap.replaceWith(
            el("p", "msg__thanks", 'Taught: "' + question + '" now points at ' + alt.title + ".")
          );
          updateFoot();
        };
        wrap.append(chip);
      });
      votes.replaceWith(hint, wrap);
      updateFoot();
    };

    votes.append(yes, no);
    card.append(votes);

    return finish(card);
  }

  function updateFoot() {
    const foot = document.getElementById("mind-foot");
    if (!foot) return;
    const asks = log.length;
    const taught = model.taught;
    foot.innerHTML =
      (asks ? asks + " question" + (asks === 1 ? "" : "s") + " seen on this device · " : "") +
      (taught ? taught + " taught · " : "") +
      'Notes stay on this device. Only questions they cannot answer are sent to Cloudflare\'s free AI. Stuck? <a href="mailto:' + EMAIL + '">email Ahas</a>.';
  }

  /* The bundled notes answer most things offline. When they cannot, the Worker
     streams an answer from Workers AI and caches the finished text. */
  const thread = []; // recent {q, a} pairs, so a follow-up keeps its subject

  async function askModel(question, onText) {
    if (!navigator.onLine) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ q: question, stream: true, history: thread.slice(-3) }),
        signal: controller.signal,
      });
      if (!res.ok) {
        clearTimeout(timer);
        return null;
      }

      // A cached answer arrives whole, as JSON.
      const type = res.headers.get("content-type") || "";
      if (type.indexOf("json") !== -1) {
        clearTimeout(timer);
        const data = await res.json();
        if (!data || !data.answer) return null;
        if (onText) onText(data.answer);
        return { answer: data.answer, cached: true };
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        if (onText) onText(text);
      }
      clearTimeout(timer);
      text = text.trim();
      return text ? { answer: text, cached: false } : null;
    } catch {
      clearTimeout(timer);
      return null;
    }
  }

  /* Answers from the model arrive with `code` in backticks; render those as code. */
  function prose(text) {
    const p = el("p", "msg__body");
    // a stray fenced block would otherwise land as one giant code span
    const clean = String(text).replace(/```[a-z]*\n?/gi, "").replace(/\n{3,}/g, "\n\n");
    clean.split(/`([^`]{1,160})`/g).forEach((part, i) => {
      if (!part) return;
      if (i % 2) p.append(el("code", "inline-code", part));
      else p.append(document.createTextNode(part));
    });
    return p;
  }

  function typing() {
    const row = el("div", "msg msg--bot msg--typing");
    row.innerHTML = '<span class="msg__dot"></span><span class="msg__dot"></span><span class="msg__dot"></span>';
    return finish(row);
  }

  function ask(question) {
    const q = String(question || "").trim();
    if (!q || busy || !logEl) return;
    busy = true;
    addUser(q);
    remember(q, null, "asked");
    const bubble = typing();
    const payload = respond(q);
    // a follow-up ("more", "run it") trains on the question that started it
    payload.question = payload.kind === "follow" || payload.kind === "run" ? lastQuestion || q : q;

    const weight = payload.entry ? payload.entry.answer.length : 40;
    const wait = Math.min(750, 220 + weight * 1.4);

    setTimeout(async () => {
      let remote = null;
      let liveCard = null;
      let liveBody = null;

      if (payload.kind === "unknown") {
        bubble.append(el("p", "msg__hint", "Not in my notes — asking the model…"));
        remote = await askModel(q, (text) => {
          if (!liveCard) {
            bubble.remove();
            liveCard = el("div", "msg msg--bot");
            liveCard.append(el("p", "msg__kicker", "answered by a language model"));
            liveBody = el("p", "msg__body", "");
            liveCard.append(liveBody);
            finish(liveCard);
          }
          if (liveBody) liveBody.textContent = text;
        });
      }

      bubble.remove();

      if (remote && remote.answer) {
        thread.push({ q: q, a: remote.answer.slice(0, 600) });
        if (thread.length > 3) thread.shift();

        if (liveCard) {
          liveCard.innerHTML = "";
          liveCard.append(el("p", "msg__kicker", remote.cached ? "saved answer" : "answered by a language model"));
          liveCard.append(prose(remote.answer));
        } else {
          addBot({
            kind: "text",
            badge: remote.cached ? "saved answer" : "answered by a language model",
            text: remote.answer,
          });
        }
      } else {
        addBot(payload);
      }

      updateFoot();
      busy = false;
      if (!remote && payload.near && payload.near.length) renderChips(payload.near.map((e) => ({ title: e.title })));
      else renderChips(QUICK);
    }, wait);
  }

  function openInPlayground(code) {
    const playBtn = document.getElementById("play-btn");
    if (!playBtn) return;
    close();
    playBtn.click();
    const area = document.getElementById("code");
    if (area && code) {
      area.value = code;
      area.dispatchEvent(new Event("input", { bubbles: true }));
      setTimeout(() => {
        const run = document.getElementById("play-run");
        if (run) run.click();
      }, 300);
    }
  }

  function open() {
    panel.hidden = false;
    document.body.classList.add("mind-open");
    if (!logEl.children.length) {
      addBot({
        kind: "hello",
        text: "Hi — I'm Pyi. Ask me about Python, or about maths, science, history, money, study habits and other everyday things. I answer from notes stored in this page first; if a question is outside them, I ask a language model running on Cloudflare. I will tell you when I am not sure.",
      });
      renderChips(QUICK);
    }
    updateFoot();
    setTimeout(() => {
      const input = document.getElementById("mind-input");
      if (input && !window.matchMedia("(hover: none)").matches) input.focus();
    }, 240);
  }

  function close() {
    panel.hidden = true;
    document.body.classList.remove("mind-open");
  }

  async function boot() {
    build();
    const savedModel = await read("model");
    if (savedModel && typeof savedModel === "object") Object.assign(model, savedModel);
    const savedLog = await read("log");
    if (Array.isArray(savedLog)) log = savedLog;
    updateFoot();

    fab.addEventListener("click", () => (panel.hidden ? open() : close()));
    document.getElementById("mind-close").addEventListener("click", close);
    panel.addEventListener("click", (e) => {
      if (e.target === panel) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) close();
    });
    document.getElementById("mind-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("mind-input");
      const value = input.value;
      input.value = "";
      ask(value);
    });

    const rail = document.getElementById("ask-hero");
    if (rail) rail.addEventListener("click", open);

    const quizBtn = document.getElementById("mind-quiz");
    if (quizBtn)
      quizBtn.addEventListener("click", () => {
        if (!quiz) startQuiz();
      });

    setTimeout(() => fab.classList.add("fab--in"), 1400);
  }

  /* ------------------------------------------------------------------ quiz */

  let quiz = null;

  function quizPool() {
    return KB.filter((e) => e.out && e.code && e.out.length > 1 && e.out.length < 46 && !/(different|each run| or )/i.test(e.out));
  }

  function startQuiz() {
    const pool = quizPool();
    quiz = { round: 0, score: 0, total: 5, pool };
    addBot({ kind: "text", text: "Five questions, straight from the notes. Tap the output you expect." });
    nextQuiz();
  }

  function nextQuiz() {
    if (!quiz) return;
    if (quiz.round >= quiz.total) {
      const pct = Math.round((quiz.score / quiz.total) * 100);
      addBot({
        kind: "text",
        text: `Quiz done — ${quiz.score}/${quiz.total} (${pct}%). ${pct === 100 ? "Flawless." : "Worth rereading the ones that bit you."}`,
      });
      quiz = null;
      renderChips(QUICK);
      return;
    }

    quiz.round++;
    const entry = quiz.pool[Math.floor(Math.random() * quiz.pool.length)];
    const options = [entry.out];
    let guard = 0;
    while (options.length < 4 && guard++ < 60) {
      const other = quiz.pool[Math.floor(Math.random() * quiz.pool.length)];
      if (other.id !== entry.id && !options.includes(other.out)) options.push(other.out);
    }
    options.sort(() => Math.random() - 0.5);

    const card = el("div", "msg msg--bot msg--quiz");
    card.append(el("p", "msg__kicker", `question ${quiz.round} of ${quiz.total} · what does this print?`));
    const pre = document.createElement("pre");
    pre.className = "msg__quiz-code";
    pre.append(el("code", null, entry.code));
    card.append(pre);

    const wrap = el("div", "quiz__opts");
    const opts = [];
    let locked = false;
    options.forEach((option) => {
      const button = el("button", "quiz__opt", option);
      button.type = "button";
      button.onclick = () => {
        if (locked) return;
        locked = true;
        const right = option === entry.out;
        if (right) quiz.score++;
        opts.forEach((b) => {
          b.disabled = true;
          if (b.textContent === entry.out) b.classList.add("is-right");
        });
        if (!right) button.classList.add("is-wrong");
        const next = el("button", "quiz__next", quiz.round >= quiz.total ? "See score" : "Next question");
        next.type = "button";
        next.onclick = () => {
          next.remove();
          nextQuiz();
        };
        card.append(el("p", "msg__hint", right ? "Correct." : `Not quite — it prints ${entry.out}.`), next);
        scrollLog();
      };
      opts.push(button);
      wrap.append(button);
    });
    card.append(wrap);
    finish(card);
  }

  window.idankalMind = {
    open,
    close,
    ask,
    quiz: startQuiz,
    rank,
    respond,
    model,
    KB,
    get log() {
      return log;
    },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
