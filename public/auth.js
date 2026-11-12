/* ==========================================================================
   idankal — accounts (client)
   Local-first: everything still works signed out. Signing in syncs XP,
   streak and lesson history to D1 so progress follows you between devices.
   ========================================================================== */

(function () {
  const sheet = document.getElementById("account");
  if (!sheet) return;
  const body = document.getElementById("account-body");
  const btn = document.getElementById("account-btn");
  const closeBtn = document.getElementById("account-close");

  let me = null;
  let mode = "signin";
  let busy = false;
  let pushTimer = null;

  /* ---------------------------------------------------------------- utils */

  function toast(text) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = text;
    document.body.append(el);
    setTimeout(() => el.remove(), 2600);
  }

  const api = {
    async post(path, payload) {
      let res;
      try {
        res = await fetch(path, {
          method: "POST",
          headers: { "content-type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload || {}),
        });
      } catch {
        throw new Error("Network hiccup — check your connection and try again.");
      }
      let data = {};
      try {
        data = await res.json();
      } catch {
        /* ignore */
      }
      if (!res.ok) throw new Error(data.error || "That did not work. Try again.");
      return data;
    },
    async me() {
      const res = await fetch("/api/me", { credentials: "same-origin" });
      if (!res.ok) throw new Error("offline");
      return res.json();
    },
  };

  function initials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }

  function paintBadge() {
    if (me) {
      btn.classList.add("is-in");
      btn.innerHTML = `<span aria-hidden="true">${initials(me.name)}</span>`;
      btn.setAttribute("aria-label", `Account: ${me.name}`);
    } else {
      btn.classList.remove("is-in");
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8.6" r="3.5" stroke="currentColor" stroke-width="2"/><path d="M5 19.4c1.4-3.1 3.9-4.7 7-4.7s5.6 1.6 7 4.7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      btn.setAttribute("aria-label", "Sign in or create an account");
    }
  }

  /* ------------------------------------------------------------ rendering */

  function render() {
    if (!me) {
      body.innerHTML = `
        <span class="step__kicker">your account</span>
        <h2 class="sheet__title" id="account-title">Keep your streak.</h2>
        <p class="step__prose">Sign in and your XP, streak and finished lessons follow you to any device. No verification email — we send no mail at all.</p>
        <div class="auth__tabs" role="tablist">
          <button class="auth__tab ${mode === "signin" ? "is-on" : ""}" data-mode="signin" role="tab" aria-selected="${mode === "signin"}">Sign in</button>
          <button class="auth__tab ${mode === "signup" ? "is-on" : ""}" data-mode="signup" role="tab" aria-selected="${mode === "signup"}">Create account</button>
        </div>
        <form class="auth" id="auth-form" novalidate>
          ${
            mode === "signup"
              ? `<div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" placeholder="Ahas" maxlength="40" required /></div>`
              : ""
          }
          <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required /></div>
          <div class="field"><label for="f-pass">Password</label><input id="f-pass" name="password" type="password" autocomplete="${mode === "signup" ? "new-password" : "current-password"}" placeholder="${mode === "signup" ? "at least 8 characters" : "your password"}" minlength="8" required /></div>
          <p class="auth__err" id="auth-err" role="alert"></p>
          <button class="btn btn--lime auth__submit" type="submit" ${busy ? "disabled" : ""}>
            ${busy ? "Working…" : mode === "signup" ? "Create my account" : "Sign in"}
          </button>
        </form>
        <p class="muted auth__foot">Signed out, everything still works — progress just stays on this device.</p>
      `;

      body.querySelectorAll(".auth__tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          mode = tab.dataset.mode;
          render();
        });
      });

      const form = document.getElementById("auth-form");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (busy) return;
        const errEl = document.getElementById("auth-err");
        const data = {
          email: document.getElementById("f-email").value.trim(),
          password: document.getElementById("f-pass").value,
        };
        if (mode === "signup") data.name = document.getElementById("f-name").value.trim();

        busy = true;
        errEl.textContent = "";
        form.querySelector("button[type=submit]").disabled = true;
        try {
          const out = await api.post(mode === "signup" ? "/api/signup" : "/api/login", data);
          me = out.user;
          if (out.progress && out.progress.data && window.idankal) {
            window.idankal.mergeProgress(out.progress.data);
          }
          await pushNow();
          window.idankal && window.idankal.render();
          paintBadge();
          toast(mode === "signup" ? "Account created — progress is syncing." : "Welcome back. Progress synced.");
          close();
        } catch (err) {
          // keep the form on screen: re-rendering would wipe the message
          errEl.textContent = err.message;
          busy = false;
          const submit = form.querySelector('button[type="submit"]');
          if (submit) {
            submit.disabled = false;
            submit.textContent = mode === "signup" ? "Create my account" : "Sign in";
          }
        }
      });
      return;
    }

    const s = (window.idankal && window.idankal.state) || {};
    const done = Object.keys(s.best || {}).length;
    body.innerHTML = `
      <span class="step__kicker">signed in</span>
      <div class="acct">
        <div class="acct__avatar">${initials(me.name)}</div>
        <h2 class="sheet__title" id="account-title">${escapeHtml(me.name)}</h2>
        <p class="acct__email">${escapeHtml(me.email)}</p>
        <div class="acct__stats">
          <div><b>${s.xp || 0}</b><span>XP</span></div>
          <div><b>${s.streak || 0}</b><span>day streak</span></div>
          <div><b>${done}</b><span>lessons</span></div>
        </div>
        <p class="muted">Progress syncs automatically when you finish a lesson.</p>
        <div class="acct__row">
          <button class="btn btn--ghost" id="signout" type="button">Sign out</button>
          <button class="btn btn--lime" id="acct-done" type="button">Back to lessons</button>
        </div>
      </div>
    `;

    document.getElementById("acct-done").addEventListener("click", close);
    document.getElementById("signout").addEventListener("click", async () => {
      try {
        await api.post("/api/logout", {});
      } catch {
        /* ignore */
      }
      me = null;
      paintBadge();
      toast("Signed out. Local progress kept.");
      render();
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* -------------------------------------------------------------- syncing */

  async function pushNow() {
    if (!me || !window.idankal) return;
    try {
      await api.post("/api/progress", { progress: window.idankal.state });
    } catch {
      /* offline — local copy stays authoritative */
    }
  }

  function schedulePush() {
    if (!me) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushNow, 1200);
  }

  window.addEventListener("idankal:progress", schedulePush);

  /* ------------------------------------------------------------- controls */

  function open() {
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
    render();
    const first = body.querySelector("input");
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 120);
  }

  function close() {
    sheet.hidden = true;
    document.body.style.overflow = "";
  }

  btn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !sheet.hidden) close();
  });

  paintBadge();
  api
    .me()
    .then((out) => {
      if (!out || !out.user) return;
      me = out.user;
      paintBadge();
      if (out.progress && out.progress.data && window.idankal) {
        window.idankal.mergeProgress(out.progress.data);
        window.idankal.render();
      }
    })
    .catch(() => {});
})();
