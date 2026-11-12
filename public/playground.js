/* ==========================================================================
   idankal — Python playground
   Real Python that runs in the browser (Skulpt), loaded only when opened.
   Nothing is sent to a server, so it costs no Workers CPU on the free plan.
   ========================================================================== */

(function () {
  const KEY = "idankal.code.v1";
  const EXEC_LIMIT = 4000;
  const OUTPUT_LIMIT = 120000;

  const overlay = document.getElementById("play");
  if (!overlay) return;

  const codeEl = document.getElementById("code");
  const outEl = document.getElementById("play-output");
  const statusEl = document.getElementById("play-status");
  const timeEl = document.getElementById("play-time");
  const runBtn = document.getElementById("play-run");
  const clearBtn = document.getElementById("play-clear");
  const quitBtn = document.getElementById("play-quit");
  const examplesEl = document.getElementById("play-examples");

  const START = `# any Python you like — it runs on this device, not on a server
name = "idankal"

for i in range(3):
    print(f"{name} says {i}")

print(7 // 2, 7 % 2, 2 ** 5)
`;

  const EXAMPLES = [
    {
      name: "hello, f-strings",
      code: `who = "Ahas"
print(f"hi {who}! 2 + 2 = {2 + 2}")`,
    },
    {
      name: "receive input",
      code: `name = input("Your name: ")
print(f"Hello, {name}! Welcome to idankal.")`,
    },
    {
      name: "number games",
      code: `for n in range(1, 6):
    print(n, n * n, n % 2 == 0)`,
    },
    {
      name: "fizzbuzz",
      code: `for n in range(1, 16):
    if n % 15 == 0:
        print("fizzbuzz")
    elif n % 3 == 0:
        print("fizz")
    elif n % 5 == 0:
        print("buzz")
    else:
        print(n)`,
    },
    {
      name: "a tiny function",
      code: `def double(x):
    return x * 2

print([double(n) for n in range(5)])`,
    },
  ];

  let runtimePromise = null;
  let outputBuf = "";
  let outputTruncated = false;
  let running = false;

  /* ------------------------------------------------------------- utilities */

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
  }

  function builtinRead(path) {
    if (typeof Sk === "undefined" || !Sk.builtinFiles || !Sk.builtinFiles.files[path]) {
      throw new Error("File not found: '" + path + "'");
    }
    return Sk.builtinFiles.files[path];
  }

  function ensureRuntime() {
    if (runtimePromise) return runtimePromise;
    setStatus("warming up python…");
    runtimePromise = loadScript("/vendor/skulpt/skulpt.min.js")
      .then(() => loadScript("/vendor/skulpt/skulpt-stdlib.js"))
      .then(() => {
        Sk.configure({
          output: write,
          read: builtinRead,
          __future__: Sk.python3,
          execLimit: EXEC_LIMIT,
          inputfun: (prompt) => window.prompt(prompt || "input") ?? "",
          inputfunTakesPrompt: true,
        });
        setStatus("ready");
      })
      .catch((err) => {
        setStatus("python could not load");
        write(String(err.message || err) + "\n", true);
        runtimePromise = null;
        throw err;
      });
    return runtimePromise;
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function clearOutput() {
    outputBuf = "";
    outputTruncated = false;
    outEl.textContent = "";
    timeEl.textContent = "";
  }

  function write(text, isError) {
    if (isError) {
      const span = document.createElement("span");
      span.className = "err";
      span.textContent = text;
      outEl.append(span);
      outEl.scrollTop = outEl.scrollHeight;
      return;
    }
    if (outputBuf.length > OUTPUT_LIMIT) {
      if (!outputTruncated) {
        outputTruncated = true;
        const span = document.createElement("span");
        span.className = "dim";
        span.textContent = "\n… output stopped after 120,000 characters. That is a lot of printing.\n";
        outEl.append(span);
      }
      return;
    }
    outputBuf += text;
    outEl.append(document.createTextNode(text));
    outEl.scrollTop = outEl.scrollHeight;
  }

  function describe(err) {
    if (!err) return "Python stopped unexpectedly.";
    if (typeof err === "string") return err;
    const raw = String(err);
    if (
      err.tp$name === "TimeLimitError" ||
      err.tp$name === "TimeoutError" ||
      /exceeded run time limit|timeout/i.test(raw)
    ) {
      return "That took too long, so I stopped it after 4 seconds.\nCheck for a loop that never ends (a while True with no break, for example).";
    }
    if (err.tp$name === "SystemExit") return "";
    let text = "";
    try {
      text = typeof err.toString === "function" ? err.toString() : String(err);
    } catch {
      text = String(err);
    }
    return text;
  }

  /* ------------------------------------------------------------------ run */

  async function run() {
    if (running) return;
    const code = codeEl.value;
    if (!code.trim()) {
      setStatus("nothing to run");
      codeEl.focus();
      return;
    }

    running = true;
    runBtn.disabled = true;
    clearOutput();
    setStatus("running…");

    try {
      await ensureRuntime();
      const started = performance.now();
      await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code, true));
      const ms = Math.round(performance.now() - started);
      timeEl.textContent = ms + " ms";
      setStatus("done");
      if (!outputBuf) write("(no output — try print(\"hello\"))\n", false);
    } catch (err) {
      timeEl.textContent = "";
      const msg = describe(err);
      if (msg) {
        write(msg.endsWith("\n") ? msg : msg + "\n", true);
        setStatus("error");
      } else {
        setStatus("done");
      }
    } finally {
      running = false;
      runBtn.disabled = false;
    }
  }

  /* --------------------------------------------------------------- editor */

  function indentUnit() {
    return "    ";
  }

  codeEl.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = codeEl.selectionStart;
      const end = codeEl.selectionEnd;
      if (start !== end && codeEl.value.slice(start, end).includes("\n")) {
        const before = codeEl.value.slice(0, start);
        const block = codeEl.value.slice(start, end);
        const indented = block.replace(/^/gm, indentUnit());
        codeEl.value = before + indented + codeEl.value.slice(end);
        codeEl.selectionStart = start;
        codeEl.selectionEnd = end + indented.length - block.length;
      } else {
        codeEl.value = codeEl.value.slice(0, start) + indentUnit() + codeEl.value.slice(end);
        codeEl.selectionStart = codeEl.selectionEnd = start + indentUnit().length;
      }
      remember();
      return;
    }

    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      run();
      return;
    }

    if (e.key === "Enter") {
      const start = codeEl.selectionStart;
      const line = codeEl.value.slice(codeEl.value.lastIndexOf("\n", start - 1) + 1, start);
      const lead = (line.match(/^[ \t]*/) || [""])[0];
      const extra = /:\s*$/.test(line) ? indentUnit() : "";
      if (lead || extra) {
        e.preventDefault();
        const insert = "\n" + lead + extra;
        codeEl.value = codeEl.value.slice(0, start) + insert + codeEl.value.slice(codeEl.selectionEnd);
        codeEl.selectionStart = codeEl.selectionEnd = start + insert.length;
        remember();
      }
    }
  });

  let saveTimer = null;
  function remember() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, codeEl.value);
      } catch {
        /* ignore */
      }
    }, 300);
  }
  codeEl.addEventListener("input", remember);

  /* ------------------------------------------------------------- examples */

  EXAMPLES.forEach((ex) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-btn";
    b.textContent = ex.name;
    b.addEventListener("click", () => {
      codeEl.value = ex.code + "\n";
      clearOutput();
      setStatus("loaded — press run");
      remember();
      codeEl.focus();
      codeEl.selectionStart = codeEl.selectionEnd = codeEl.value.length;
    });
    examplesEl.append(b);
  });

  /* ------------------------------------------------------------- controls */

  runBtn.addEventListener("click", run);
  clearBtn.addEventListener("click", () => {
    clearOutput();
    setStatus("ready");
  });

  /* On phones the on-screen keyboard shrinks the visual viewport, not the
     layout viewport — follow it so the editor is never hidden underneath. */
  const vv = window.visualViewport;

  function fitViewport() {
    if (!vv) return;
    overlay.style.height = vv.height + "px";
    overlay.style.top = vv.offsetTop + "px";
  }

  function open() {
    try {
      codeEl.value = localStorage.getItem(KEY) || START;
    } catch {
      codeEl.value = START;
    }
    clearOutput();
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    setStatus("ready");
    fitViewport();
    if (vv) {
      vv.addEventListener("resize", fitViewport);
      vv.addEventListener("scroll", fitViewport);
    }
    ensureRuntime().catch(() => {});
    setTimeout(() => codeEl.focus({ preventScroll: true }), 120);
  }

  function close() {
    overlay.hidden = true;
    overlay.style.height = "";
    overlay.style.top = "";
    document.body.style.overflow = "";
    if (vv) {
      vv.removeEventListener("resize", fitViewport);
      vv.removeEventListener("scroll", fitViewport);
    }
  }

  quitBtn.addEventListener("click", close);
  document.getElementById("play-btn").addEventListener("click", open);
  const cta = document.getElementById("play-cta");
  if (cta) cta.addEventListener("click", open);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) close();
  });

  window.openPlayground = open;
})();
