/* ==========================================================================
   idankal — app engine
   No frameworks, no build step. Just Python lessons that feel like a game.
   ========================================================================== */

const KEY = "idankal.v1";
const DAILY_GOAL = 60;
const XP_CORRECT = 10;
const XP_LESSON = 20;
const RANKS = [
  [0, "Hatchling"],
  [120, "Curious Cobra"],
  [300, "Loop Whisperer"],
  [600, "Code Charmer"],
  [1000, "Pythonista"],
];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ state */

function freshState() {
  return {
    xp: 0,
    streak: 0,
    lastDay: null,
    dailyXp: 0,
    dailyDate: null,
    sound: true,
    best: {},
    correct: 0,
    answered: 0,
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    return Object.assign(freshState(), JSON.parse(raw));
  } catch {
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode — the site still works, progress just will not persist */
  }
}

function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

function rollDay() {
  const today = dayKey();
  if (state.dailyDate !== today) {
    state.dailyDate = today;
    state.dailyXp = 0;
  }
  if (state.lastDay && state.lastDay !== today && state.lastDay !== yesterdayKey()) {
    state.streak = 0;
  }
}

function addXp(n) {
  state.xp += n;
  state.dailyXp += n;
  state.dailyDate = dayKey();
  saveState();
  renderStats(true);
}

function rankFor(xp) {
  let name = RANKS[0][1];
  for (const [need, label] of RANKS) if (xp >= need) name = label;
  return name;
}

function lessonDone(id) {
  return Boolean(state.best[id]);
}

function lessonsDone() {
  return LESSONS.filter((l) => lessonDone(l.id)).length;
}

function nextLesson() {
  return LESSONS.find((l) => !lessonDone(l.id)) || null;
}

function isUnlocked(i) {
  return i === 0 || lessonDone(LESSONS[i - 1].id) || Boolean(state.best[LESSONS[i].id]);
}

/* --------------------------------------------------------------- rendering */

function renderHeader() {
  $$("[data-streak]").forEach((el) => (el.textContent = state.streak));
  $$("[data-xp]").forEach((el) => (el.textContent = state.xp));
  document.body.classList.toggle("is-muted", !state.sound);
  $("#sound-btn").setAttribute("aria-pressed", String(state.sound));
}

function bumpChip(id) {
  const el = document.getElementById(id);
  el.classList.remove("is-bump");
  void el.offsetWidth;
  el.classList.add("is-bump");
}

function renderStats(animated) {
  const before = Number($("[data-xp]").textContent) || 0;
  renderHeader();
  if (animated && state.xp !== before) bumpChip("chip-xp");

  const pct = Math.min(100, Math.round((state.dailyXp / DAILY_GOAL) * 100));
  $("#goal-pct").textContent = pct + "%";
  $("#goal-xp").textContent = state.dailyXp;
  const circ = 2 * Math.PI * 31;
  $("#goal-ring").style.strokeDashoffset = String(circ * (1 - pct / 100));

  const done = lessonsDone();
  const totalEl = $("#lesson-total");
  if (totalEl) totalEl.textContent = LESSONS.length;
  $("#done-count").textContent = done;
  $("#progress-fill").style.width = (done / LESSONS.length) * 100 + "%";
  $("#stat-xp").textContent = state.xp;
  $("#stat-rank").textContent = rankFor(state.xp);
  $("#stat-acc").textContent = state.answered ? Math.round((state.correct / state.answered) * 100) + "%" : "—";

  const todayIdx = (new Date().getDay() + 6) % 7;
  $$("#week-dots span").forEach((el, i) => {
    el.classList.remove("on", "today");
    el.classList.toggle("today", i === todayIdx);
    const back = todayIdx - i;
    if (state.streak > 0 && back >= 0 && back < Math.min(state.streak, 7)) el.classList.add("on");
  });

  const note = $("#streak-note");
  if (state.streak === 0) note.textContent = "Finish a lesson today to start it.";
  else if (state.streak === 1) note.textContent = "Day one. Come back tomorrow.";
  else note.textContent = `${state.streak} days in a row. Do not blink.`;
}

function renderPath() {
  const list = $("#path-list");
  list.innerHTML = "";
  const next = nextLesson();

  LESSONS.forEach((lesson, i) => {
    const done = lessonDone(lesson.id);
    const unlocked = isUnlocked(i);
    const current = !done && unlocked && (!next || next.id === lesson.id);

    const row = document.createElement("div");
    row.className = "node-row" + (i % 2 ? " rev" : "");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "node" + (done ? " is-done" : "") + (current ? " is-current" : "") + (!unlocked ? " is-locked" : "");
    btn.disabled = !unlocked;
    btn.setAttribute(
      "aria-label",
      `Lesson ${lesson.n}: ${lesson.title}${done ? " — completed" : unlocked ? "" : " — locked"}`
    );
    btn.innerHTML = `<span class="node__glyph">${lesson.glyph}</span>`;

    if (done) {
      btn.insertAdjacentHTML(
        "beforeend",
        `<span class="node__check"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`
      );
    } else if (!unlocked) {
      btn.insertAdjacentHTML(
        "beforeend",
        `<span class="node__lock"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" stroke-width="2"/></svg></span>`
      );
    }

    if (unlocked) btn.addEventListener("click", () => openLesson(lesson.id));

    const meta = document.createElement("div");
    meta.className = "node-meta";
    meta.innerHTML = `
      <span class="node-meta__kicker">Lesson ${lesson.n} · ${lesson.steps.length} steps · ${lesson.minutes} min</span>
      <span class="node-meta__title">${lesson.title}</span>
      <span class="node-meta__blurb">${lesson.blurb}</span>
      ${
        current
          ? `<span class="node-meta__go">${
              draftFor(lesson.id)
                ? `resume · step ${draftFor(lesson.id).index + 1}`
                : done
                ? "review"
                : i === 0 && !state.xp
                ? "start here"
                : "continue"
            }</span>`
          : ""
      }
    `;

    row.append(btn, meta);
    row.style.animation = reduced ? "none" : `nodeIn .55s var(--ease) ${0.04 * i}s both`;
    list.append(row);

    if (i < LESSONS.length - 1) {
      const conn = document.createElement("div");
      conn.className = "conn" + (i % 2 ? " rev" : "");
      conn.innerHTML = `<svg viewBox="0 0 470 46" preserveAspectRatio="none" aria-hidden="true"><path d="M43 0C43 26 427 18 427 46" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
      list.append(conn);
    }
  });

  const soon = document.createElement("div");
  soon.className = "soon";
  soon.innerHTML = `<strong>Next up:</strong> ${COMING_SOON.slice(0, 3).join(" · ")} — being written now.`;
  list.append(soon);
}

function updateStartButton() {
  const next = nextLesson();
  const label = $("#start-label");
  if (!next) {
    label.textContent = "Review lesson 1";
    return;
  }
  label.textContent = next.n === 1 ? "Start lesson 1" : `Continue — lesson ${next.n}`;
}

/* ------------------------------------------------------------------ sound */

let actx = null;

function tone(freq, dur, type = "sine", gain = 0.06, delay = 0) {
  const t0 = actx.currentTime + delay;
  const osc = actx.createOscillator();
  const g = actx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(actx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function sfx(kind) {
  if (!state.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    if (kind === "ok") {
      tone(660, 0.1, "triangle", 0.05);
      tone(990, 0.16, "triangle", 0.045, 0.07);
    } else if (kind === "no") {
      tone(200, 0.16, "sawtooth", 0.028);
      tone(150, 0.2, "sawtooth", 0.024, 0.08);
    } else if (kind === "tap") {
      tone(420, 0.05, "sine", 0.03);
    } else if (kind === "win") {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, "triangle", 0.05, i * 0.09));
    }
  } catch {
    /* audio is a nice-to-have */
  }
}

/* -------------------------------------------------------------- highlight */

const KEYWORDS = new Set([
  "if", "elif", "else", "for", "while", "in", "and", "or", "not", "def",
  "return", "import", "from", "break", "continue", "True", "False", "None",
]);

const esc = (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c);
const span = (cls, text) => `<span class="tok-${cls}">${text.replace(/[&<>]/g, esc)}</span>`;

function highlight(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "#") {
      let j = src.indexOf("\n", i);
      if (j < 0) j = src.length;
      out += span("cm", src.slice(i, j));
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < src.length && src[j] !== c) {
        if (src[j] === "\\") j++;
        j++;
      }
      j = Math.min(j + 1, src.length);
      out += span("str", src.slice(i, j));
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9._]/.test(src[j])) j++;
      out += span("num", src.slice(i, j));
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
      const word = src.slice(i, j);
      const isCall = src[j] === "(";
      if (KEYWORDS.has(word)) out += span("kw", word);
      else if (isCall) out += span("fn", word);
      else out += word.replace(/[&<>]/g, esc);
      i = j;
      continue;
    }
    out += c === "\n" ? "\n" : esc(c);
    i++;
  }
  return out;
}

/* --------------------------------------------------------------- typewriter */

function typewriter() {
  const codeEl = $("#typer");
  const outEl = $("#typer-out");
  const DEMO = [
    { code: 'print("Hello, idankal")', out: "Hello, idankal" },
    { code: "xp = 10 + 20\nprint(xp)", out: "30" },
    { code: "for i in range(3):\n    print(i)", out: "0\n1\n2" },
  ];
  if (!codeEl) return;

  if (reduced) {
    codeEl.innerHTML = highlight(DEMO[0].code);
    outEl.textContent = "› " + DEMO[0].out;
    return;
  }

  let idx = 0;
  let timer = null;

  function frame() {
    const item = DEMO[idx];
    const full = item.code;
    let n = 0;
    codeEl.textContent = "";
    outEl.textContent = "›";

    const type = () => {
      n++;
      codeEl.textContent = full.slice(0, n);
      if (n <= full.length) {
        timer = setTimeout(type, full[n - 1] === "\n" ? 90 : 34);
      } else {
        codeEl.innerHTML = highlight(full);
        timer = setTimeout(() => {
          outEl.textContent = "› " + item.out;
          timer = setTimeout(erase, 1900);
        }, 320);
      }
    };
    type();
  }

  function erase() {
    const full = DEMO[idx].code;
    let n = full.length;
    const step = () => {
      n -= 2;
      if (n <= 0) {
        idx = (idx + 1) % DEMO.length;
        timer = setTimeout(frame, 340);
        return;
      }
      codeEl.textContent = full.slice(0, n);
      timer = setTimeout(step, 12);
    };
    step();
  }

  frame();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(timer);
    else {
      clearTimeout(timer);
      frame();
    }
  });
}

/* -------------------------------------------------------------- lesson UI */

let session = null;

/* In-progress lesson is cached locally, so a refresh or a dead battery does
   not cost you the steps you already got through. */
const DRAFT_KEY = "idankal.draft.v1";

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
  } catch {
    return null;
  }
}

function draftFor(lessonId) {
  const draft = readDraft();
  if (!draft || draft.lessonId !== lessonId) return null;
  const lesson = LESSONS.find((l) => l.id === lessonId);
  if (!lesson || draft.index <= 0 || draft.index >= lesson.steps.length) return null;
  return draft;
}

function saveDraft() {
  if (!session) return;
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        lessonId: session.lesson.id,
        index: session.index,
        correct: session.correct,
        graded: session.graded,
        at: Date.now(),
      })
    );
  } catch {
    /* storage full or blocked — lessons still work */
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

function toast(text) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}

function openLesson(id) {
  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) return;
  const draft = draftFor(id);
  session = {
    lesson,
    index: draft ? draft.index : 0,
    correct: draft ? draft.correct : 0,
    graded: draft ? draft.graded : 0,
    answered: false,
    picked: null,
  };
  saveDraft();
  $("#home").setAttribute("aria-hidden", "true");
  $("#lesson").hidden = false;
  $("#results").hidden = true;
  document.body.style.overflow = "hidden";
  renderStep();
  if (draft) toast(`Picked up where you left off — step ${draft.index + 1} of ${lesson.steps.length}`);
}

function closeLesson() {
  $("#lesson").hidden = true;
  $("#results").hidden = true;
  hideFeedback();
  document.body.style.overflow = "";
  $("#home").removeAttribute("aria-hidden");
  session = null;
  renderPath();
  renderStats(false);
  updateStartButton();
}

function renderSegs() {
  const segs = $("#segs");
  segs.innerHTML = "";
  const total = session.lesson.steps.length;
  for (let i = 0; i < total; i++) {
    const d = document.createElement("div");
    d.className = "seg" + (i < session.index ? " is-on" : i === session.index ? " is-now" : "");
    segs.append(d);
  }
  segs.setAttribute("aria-valuenow", String(Math.round((session.index / total) * 100)));
  $("#lesson-count").textContent = `${session.index + 1} / ${total}`;
}

function renderStep() {
  const step = session.lesson.steps[session.index];
  session.answered = false;
  session.picked = null;
  hideFeedback();
  renderSegs();

  const stage = $("#stage");
  const wrap = document.createElement("div");
  wrap.className = "stage__inner";
  stage.innerHTML = "";
  stage.scrollTop = 0;

  if (step.k === "teach") wrap.append(teachView(step));
  if (step.k === "mcq") wrap.append(mcqView(step));
  if (step.k === "order") wrap.append(orderView(step));
  if (step.k === "type") wrap.append(typeView(step));

  stage.append(wrap);
  const firstFocus = wrap.querySelector("button, textarea");
  if (firstFocus && !reduced) setTimeout(() => firstFocus.focus({ preventScroll: true }), 260);
}

function codeBlock(code, label = "python", out = false) {
  const el = document.createElement("div");
  el.className = "code" + (out ? " code--out" : "");
  el.innerHTML = `<span class="code__tag">${label}</span><pre><code>${highlight(code)}</code></pre>`;
  return el;
}

function teachView(step) {
  const frag = document.createElement("div");
  const prose = step.prose.map((p) => `<p class="step__prose">${p}</p>`).join("");
  frag.innerHTML = `
    ${step.kicker ? `<span class="step__kicker">${step.kicker}</span>` : ""}
    <h2 class="step__title">${step.title}</h2>
    ${prose}
  `;
  if (step.code) frag.append(codeBlock(step.code));
  if (step.callout) {
    const c = document.createElement("div");
    c.className = "callout";
    c.innerHTML = `<span aria-hidden="true">★</span><div>${step.callout}</div>`;
    frag.append(c);
  }
  const btn = document.createElement("button");
  btn.className = "btn btn--lime";
  btn.type = "button";
  btn.style.marginTop = "22px";
  btn.textContent = "Got it";
  btn.addEventListener("click", () => advance());
  frag.append(btn);
  return frag;
}

function mcqView(step) {
  const frag = document.createElement("div");
  frag.innerHTML = `
    <span class="step__kicker">question ${session.index + 1}</span>
    <h2 class="prompt">${step.prompt}</h2>
    ${step.promptSub ? `<p class="prompt-sub">${step.promptSub}</p>` : ""}
  `;
  if (step.code) frag.append(codeBlock(step.code));

  const list = document.createElement("div");
  list.className = "choices";
  const keys = ["1", "2", "3", "4"];

  step.choices.forEach((choice, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "choice";
    b.innerHTML = `<span class="choice__key">${keys[i] || i + 1}</span><span>${choice.t.replace(/[&<>]/g, esc)}</span>`;
    b.addEventListener("click", () => {
      if (session.answered) return;
      gradeChoice(step, b, choice, list);
    });
    list.append(b);
  });

  frag.append(list);
  return frag;
}

function gradeChoice(step, btn, choice, list) {
  session.answered = true;
  session.graded++;
  state.answered++;
  const buttons = $$(".choice", list);
  buttons.forEach((b) => (b.disabled = true));

  if (choice.ok) {
    session.correct++;
    state.correct++;
    btn.classList.add("is-right");
    buttons.forEach((b) => b !== btn && b.classList.add("dim"));
    awardCorrect(btn);
    showFeedback(true, step.explain);
  } else {
    btn.classList.add("is-wrong");
    const rightIndex = step.choices.findIndex((c) => c.ok);
    if (rightIndex >= 0 && buttons[rightIndex]) buttons[rightIndex].classList.add("is-right");
    buttons.forEach((b) => {
      if (b !== btn && !b.classList.contains("is-right")) b.classList.add("dim");
    });
    sfx("no");
    showFeedback(false, step.explain);
  }
  saveState();
}

function awardCorrect(anchor) {
  sfx("ok");
  addXp(XP_CORRECT);
  if (reduced) return;
  const r = anchor.getBoundingClientRect();
  const pop = document.createElement("div");
  pop.className = "xp-pop";
  pop.textContent = `+${XP_CORRECT} XP`;
  pop.style.left = Math.min(window.innerWidth - 90, r.left + 18) + "px";
  pop.style.top = r.top + 2 + "px";
  document.body.append(pop);
  setTimeout(() => pop.remove(), 1150);
}

/* token ordering */

function orderView(step) {
  const frag = document.createElement("div");
  frag.innerHTML = `
    <span class="step__kicker">build it</span>
    <h2 class="prompt">${step.prompt}</h2>
    ${step.promptSub ? `<p class="prompt-sub">${step.promptSub}</p>` : ""}
  `;

  const build = document.createElement("div");
  build.className = "build";
  build.innerHTML = `<span class="build__hint">tap the pieces below…</span>`;

  const bank = document.createElement("div");
  bank.className = "bank";

  const chosen = [];

  function paint() {
    build.innerHTML = "";
    if (!chosen.length) build.innerHTML = `<span class="build__hint">tap the pieces below…</span>`;
    chosen.forEach((token, i) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "token";
      el.textContent = token.label || token.t;
      el.addEventListener("click", () => {
        if (session.answered) return;
        chosen.splice(i, 1);
        token.el.classList.remove("used");
        sfx("tap");
        paint();
      });
      build.append(el);
    });

    const join = step.join;
    if (!chosen.length) return;
    // visual newline hint for multi-line answers
    if (join === "\n" && chosen.length > 1) build.style.alignItems = "flex-start";
  }

  step.tokens.forEach((token) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "token";
    el.textContent = token.label || token.t;
    el.addEventListener("click", () => {
      if (session.answered) return;
      if (el.classList.contains("used")) return;
      token.el = el;
      chosen.push(token);
      el.classList.add("used");
      sfx("tap");
      paint();
    });
    bank.append(el);
  });

  const check = document.createElement("button");
  check.type = "button";
  check.className = "btn btn--lime";
  check.style.marginTop = "22px";
  check.textContent = "Check";
  check.addEventListener("click", () => {
    if (session.answered) return;
    if (chosen.length !== step.tokens.length) {
      build.classList.add("has-error");
      build.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }],
        { duration: 300, easing: "ease-out" }
      );
      setTimeout(() => build.classList.remove("has-error"), 700);
      sfx("no");
      return;
    }
    session.answered = true;
    session.graded++;
    state.answered++;
    const built = chosen.map((t) => t.t).join(step.join);
    const solution = step.tokens.map((t) => t.t).join(step.join);
    check.disabled = true;
    bank.querySelectorAll(".token").forEach((b) => (b.disabled = true));

    if (built === solution) {
      session.correct++;
      state.correct++;
      session.solved = { built, solution };
      awardCorrect(build);
      showFeedback(true, step.explain);
    } else {
      session.solved = { built, solution };
      sfx("no");
      showFeedback(false, step.explain, built, solution);
    }
    saveState();
  });

  frag.append(build, bank, check);
  return frag;
}

/* typing */

function norm(src) {
  return src
    .replace(/\r/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function typeView(step) {
  const frag = document.createElement("div");
  frag.innerHTML = `
    <span class="step__kicker">your code</span>
    <h2 class="prompt">${step.prompt}</h2>
    ${step.promptSub ? `<p class="prompt-sub">${step.promptSub}</p>` : ""}
  `;

  const wrap = document.createElement("div");
  wrap.className = "input-wrap";
  const ta = document.createElement("textarea");
  ta.spellcheck = false;
  ta.autocapitalize = "off";
  ta.autocomplete = "off";
  ta.placeholder = step.placeholder || "type here…";
  ta.setAttribute("aria-label", step.prompt);
  ta.rows = step.multiline ? 4 : 2;
  wrap.append(ta);

  if (step.hint) {
    const hint = document.createElement("p");
    hint.className = "hintline";
    hint.innerHTML = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M12 11v5.5M12 7.6v.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span>${step.hint}</span>`;
    wrap.append(hint);
  }

  const check = document.createElement("button");
  check.type = "button";
  check.className = "btn btn--lime";
  check.style.marginTop = "18px";
  check.textContent = "Run my code";
  wrap.append(check);

  const submit = () => {
    if (session.answered) return;
    const value = ta.value.trim();
    if (!value) {
      ta.focus();
      ta.animate([{ outline: "3px solid var(--coral)" }, { outline: "3px solid transparent" }], { duration: 600 });
      return;
    }
    const flat = norm(value);
    const ok = step.accept.some((re) => {
      re.lastIndex = 0;
      return re.test(flat);
    });

    session.answered = true;
    session.graded++;
    state.answered++;
    check.disabled = true;
    ta.readOnly = true;

    if (ok) {
      session.correct++;
      state.correct++;
      awardCorrect(check);
      showFeedback(true, step.explain);
    } else {
      sfx("no");
      showFeedback(false, step.explain, value, step.solution);
    }
    saveState();
  };

  check.addEventListener("click", submit);
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey || !step.multiline)) {
      e.preventDefault();
      submit();
    }
  });

  frag.append(wrap);
  return frag;
}

/* ------------------------------------------------------------- feedback bar */

function showFeedback(ok, text, built, solution) {
  const bar = $("#feedback");
  bar.classList.remove("ok", "no");
  bar.classList.add("show", ok ? "ok" : "no");
  bar.dataset.ok = ok ? "1" : "0";

  const pool = ["Nice.", "That's it.", "Correct.", "Clean.", "Yes — exactly."];
  const miss = ["Not quite.", "Almost.", "Close, but no."];
  $("#fb-title").textContent = ok ? pool[Math.floor(Math.random() * pool.length)] : miss[Math.floor(Math.random() * miss.length)];

  let body = text || "";
  if (!ok && solution) {
    const safe = String(solution)
      .replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))
      .replace(/\n/g, " ↵ ");
    body = `The answer is <code>${safe}</code><br>${body}`;
  }
  $("#fb-text").innerHTML = body;

  const btn = $("#continue-btn");
  btn.textContent = session.index === session.lesson.steps.length - 1 ? "Finish lesson" : "Continue";
  btn.focus({ preventScroll: true });
}

function hideFeedback() {
  const bar = $("#feedback");
  bar.classList.remove("show", "ok", "no");
}

function advance() {
  hideFeedback();
  session.index++;
  if (session.index >= session.lesson.steps.length) {
    finishLesson();
    return;
  }
  saveDraft();
  renderStep();
}

/* ---------------------------------------------------------------- finish */

function finishLesson() {
  const { lesson, graded, correct } = session;
  clearDraft();
  const acc = graded ? Math.round((correct / graded) * 100) : 100;
  const earned = correct * XP_CORRECT + XP_LESSON;

  const prev = state.best[lesson.id];
  state.best[lesson.id] = {
    score: Math.max(prev ? prev.score : 0, acc),
    date: dayKey(),
    xp: Math.max(prev ? prev.xp : 0, earned),
  };

  const today = dayKey();
  if (state.lastDay !== today) {
    state.streak = state.lastDay === yesterdayKey() ? state.streak + 1 : 1;
    state.lastDay = today;
  }
  saveState();

  // XP: correct answers were already added as you went, so add only the bonus.
  state.xp += XP_LESSON;
  state.dailyXp += XP_LESSON;
  saveState();

  $("#lesson").hidden = true;
  $("#results").hidden = false;

  const next = nextLesson();
  $("#results-title").textContent = lesson.finish.title;
  $("#results-line").textContent = lesson.finish.line;
  $("#res-acc").textContent = acc + "%";
  $("#res-streak").textContent = state.streak;

  countUp($("#res-xp"), earned);
  confetti();
  sfx("win");

  const nextBtn = $("#next-lesson-btn");
  if (next) {
    nextBtn.textContent = `Lesson ${next.n}: ${next.title}`;
    nextBtn.onclick = () => openLesson(next.id);
    nextBtn.hidden = false;
  } else {
    nextBtn.hidden = true;
  }

  renderStats(true);
  renderPath();
  session = null;

  // lets the account + reminder modules react to a finished lesson
  window.dispatchEvent(new CustomEvent("idankal:progress"));
}

function countUp(el, target) {
  if (reduced) {
    el.textContent = target;
    return;
  }
  const start = performance.now();
  const dur = 900;
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* --------------------------------------------------------------- confetti */

function confetti() {
  const canvas = $("#confetti");
  if (!canvas || reduced) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = (canvas.width = canvas.clientWidth * dpr);
  const h = (canvas.height = canvas.clientHeight * dpr);
  ctx.scale(dpr, dpr);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  const colors = ["#c9f45e", "#fa5a32", "#f6b33f", "#0f3d33", "#ffffff"];
  const bits = Array.from({ length: 110 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.5,
    y: H * 0.42 + (Math.random() - 0.5) * 60,
    vx: (Math.random() - 0.5) * 9,
    vy: -Math.random() * 11 - 3,
    w: 6 + Math.random() * 7,
    h: 4 + Math.random() * 9,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1,
  }));

  const start = performance.now();
  const step = (now) => {
    const t = now - start;
    ctx.clearRect(0, 0, W, H);
    bits.forEach((b) => {
      b.vy += 0.28;
      b.vx *= 0.995;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vr;
      b.life = Math.max(0, 1 - t / 2600);
      ctx.save();
      ctx.globalAlpha = b.life;
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    });
    if (t < 2600) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, W, H);
  };
  requestAnimationFrame(step);
}

/* ------------------------------------------------------------------ wiring */

$("#start-btn").addEventListener("click", () => {
  const next = nextLesson() || LESSONS[0];
  openLesson(next.id);
});
$("#sound-btn").addEventListener("click", () => {
  state.sound = !state.sound;
  saveState();
  renderHeader();
  if (state.sound) sfx("tap");
});
$("#quit-btn").addEventListener("click", closeLesson);
$("#continue-btn").addEventListener("click", () => {
  if (session && session.answered) advance();
});
$("#back-home-btn").addEventListener("click", closeLesson);

document.addEventListener("keydown", (e) => {
  if (!session) return;
  if (e.key === "Escape") closeLesson();
  const tag = document.activeElement && document.activeElement.tagName;
  if (e.key === "Enter" && !e.metaKey && session.answered && tag !== "TEXTAREA" && tag !== "BUTTON") {
    advance();
  }
});

$("#year").textContent = new Date().getFullYear();

/* --------------------------------------------------------- public surface */

window.idankal = {
  state,
  save: saveState,
  today: dayKey,
  render() {
    renderStats(false);
    renderPath();
    updateStartButton();
  },
  /* Merge cloud progress into the local copy, keeping the better of each. */
  mergeProgress(remote) {
    if (!remote || typeof remote !== "object") return;
    state.xp = Math.max(state.xp, Number(remote.xp) || 0);
    state.streak = Math.max(state.streak, Number(remote.streak) || 0);
    state.correct = Math.max(state.correct, Number(remote.correct) || 0);
    state.answered = Math.max(state.answered, Number(remote.answered) || 0);
    if (remote.dailyDate === state.dailyDate) {
      state.dailyXp = Math.max(state.dailyXp, Number(remote.dailyXp) || 0);
    }
    if (remote.lastDay && (!state.lastDay || remote.lastDay > state.lastDay)) state.lastDay = remote.lastDay;
    const best = remote.best && typeof remote.best === "object" ? remote.best : {};
    for (const id of Object.keys(best)) {
      const incoming = best[id] || {};
      const current = state.best[id];
      if (!current || (Number(incoming.score) || 0) > (Number(current.score) || 0)) {
        state.best[id] = {
          score: Number(incoming.score) || 0,
          xp: Math.max(Number(incoming.xp) || 0, Number(current && current.xp) || 0),
          date: incoming.date || (current && current.date) || "",
        };
      }
    }
    if (state.streak > 0 && !state.lastDay) state.lastDay = dayKey();
    saveState();
  },
};

rollDay();
renderHeader();
renderStats(false);
renderPath();
updateStartButton();
typewriter();
