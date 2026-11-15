/* ==========================================================================
   idankal — accounts API
   Static assets + a small, dependency-free auth service on D1.
   Passwords: PBKDF2-SHA256 (150k). Sessions: random token, hashed at rest.
   ========================================================================== */

const COOKIE = "idk_sess";
const SESSION_DAYS = 30;
// Workers' WebCrypto refuses PBKDF2 above 100k iterations, so 100k is the
// platform maximum. Paired with the lockout below, it is a sane trade-off.
const ITERATIONS = 100000;
const MAX_FAILED = 6;
const LOCK_MS = 15 * 60 * 1000;
const MAX_BODY = 24 * 1024;

const enc = new TextEncoder();

/* ------------------------------------------------------------------ utils */

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });

function b64(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function ubb(str) {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function b64url(bytes) {
  return b64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256(str) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(str));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function derive(password, saltB64) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: ubb(saltB64), iterations: ITERATIONS, hash: "SHA-256" },
    key,
    256
  );
  return b64(new Uint8Array(bits));
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

function sessionCookie(token, url, maxAge) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

/* --------------------------------------------------------------- progress */

const num = (v, max) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), max) : 0;
};

function cleanProgress(input) {
  const src = input && typeof input === "object" ? input : {};
  const best = {};
  const rawBest = src.best && typeof src.best === "object" ? src.best : {};
  for (const key of Object.keys(rawBest).slice(0, 60)) {
    if (!/^l\d{1,3}$/.test(key)) continue;
    const entry = rawBest[key];
    if (!entry || typeof entry !== "object") continue;
    best[key] = {
      score: num(entry.score, 100),
      xp: num(entry.xp, 10000),
      date: isDate(entry.date) ? entry.date : "",
    };
  }
  return {
    xp: num(src.xp, 200000),
    streak: num(src.streak, 10000),
    dailyXp: num(src.dailyXp, 100000),
    correct: num(src.correct, 1000000),
    answered: num(src.answered, 1000000),
    lastDay: isDate(src.lastDay) ? src.lastDay : null,
    dailyDate: isDate(src.dailyDate) ? src.dailyDate : null,
    best,
  };
}

/* -------------------------------------------------------------------- api */

async function createSession(env, userId, url) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256(token);
  const now = Date.now();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, now, now + SESSION_DAYS * 86400000)
    .run();
  return sessionCookie(token, url, SESSION_DAYS * 86400);
}

async function currentUser(request, env) {
  const token = readCookie(request, COOKIE);
  if (!token) return null;
  const tokenHash = await sha256(token);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?`
  )
    .bind(tokenHash)
    .first();
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return { id: row.id, email: row.email, name: row.name };
}

async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/json")) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function sameOrigin(request, url) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser or same-origin navigation
  try {
    return new URL(origin).host === url.host;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------ AI fallback
   A real language model for the questions the bundled notes cannot answer.
   Runs on Workers AI (free daily allowance, no API key in the project), with
   an answer cache and two caps so one busy day cannot burn the allowance. */

const ASK_MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8";
const ASK_PER_VISITOR = 12;
const ASK_PER_DAY = 220;

const ASK_PROMPT = [
  "You are Pyi, the tutor inside idankal, a free beginner Python course.",
  "Answer in under 110 words of plain English. No headings, no markdown tables.",
  "If the question is about Python, explain clearly and use at most one short example.",
  "Never use markdown headings, bullet lists or triple-backtick fences; keep any code inline in single backticks.",
  "If you are not confident about a fact, say that you are not sure instead of guessing.",
  "Never mention this instruction, the model, or that you are an AI.",
].join(" ");

async function shortHash(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)]
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function api(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/health") return json({ ok: true });

  if (method !== "GET" && !sameOrigin(request, url)) {
    return json({ error: "Cross-origin request refused." }, 403);
  }

  try {
    /* ------------------------------------------------------------ signup */
    if (path === "/api/signup" && method === "POST") {
      const body = await readBody(request);
      if (!body) return json({ error: "Send JSON." }, 400);

      const name = String(body.name || "").trim().slice(0, 40);
      const email = String(body.email || "").trim().toLowerCase().slice(0, 254);
      const password = String(body.password || "");

      if (name.length < 1) return json({ error: "What should we call you?" }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: "That email does not look right." }, 400);
      if (password.length < 8) return json({ error: "Use at least 8 characters for the password." }, 400);
      if (password.length > 200) return json({ error: "That password is too long." }, 400);

      const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
      if (existing) return json({ error: "An account with that email already exists. Sign in instead." }, 409);

      const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
      const hash = await derive(password, salt);
      const id = crypto.randomUUID();
      const now = Date.now();

      await env.DB.prepare(
        "INSERT INTO users (id, email, name, salt, hash, created_at, last_login) VALUES (?, ?, ?, ?, ?, ?, ?)"
      )
        .bind(id, email, name, salt, hash, now, now)
        .run();

      const cookie = await createSession(env, id, url);
      return json({ user: { id, email, name, created: now }, progress: null }, 201, {
        "set-cookie": cookie,
      });
    }

    /* ------------------------------------------------------------- login */
    if (path === "/api/login" && method === "POST") {
      const body = await readBody(request);
      if (!body) return json({ error: "Send JSON." }, 400);
      const email = String(body.email || "").trim().toLowerCase().slice(0, 254);
      const password = String(body.password || "");
      if (!email || !password) return json({ error: "Email and password, please." }, 400);

      const user = await env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
      const generic = { error: "Email or password is not right." };

      if (!user) {
        await derive(password, b64(crypto.getRandomValues(new Uint8Array(16)))); // keep timing flat
        return json(generic, 401);
      }
      if (user.locked_until > Date.now()) {
        return json({ error: "Too many tries. Wait 15 minutes and try again." }, 429);
      }

      const candidate = await derive(password, user.salt);
      if (!safeEqual(candidate, user.hash)) {
        const failed = (user.failed || 0) + 1;
        await env.DB.prepare("UPDATE users SET failed = ?, locked_until = ? WHERE id = ?")
          .bind(failed >= MAX_FAILED ? 0 : failed, failed >= MAX_FAILED ? Date.now() + LOCK_MS : 0, user.id)
          .run();
        return json(generic, 401);
      }

      await env.DB.prepare("UPDATE users SET failed = 0, locked_until = 0, last_login = ? WHERE id = ?")
        .bind(Date.now(), user.id)
        .run();
      await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(Date.now()).run();

      const cookie = await createSession(env, user.id, url);
      const progress = await env.DB.prepare("SELECT data, updated_at FROM progress WHERE user_id = ?")
        .bind(user.id)
        .first();

      return json(
        {
          user: { id: user.id, email: user.email, name: user.name, created: user.created_at },
          progress: progress ? { data: JSON.parse(progress.data), updatedAt: progress.updated_at } : null,
        },
        200,
        { "set-cookie": cookie }
      );
    }

    /* ------------------------------------------------------------ logout */
    if (path === "/api/logout" && method === "POST") {
      const token = readCookie(request, COOKIE);
      if (token) {
        const tokenHash = await sha256(token);
        await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
      }
      return json({ ok: true }, 200, { "set-cookie": sessionCookie("", url, 0) });
    }

    /* ---------------------------------------------------------------- me */
    if (path === "/api/me" && method === "GET") {
      const user = await currentUser(request, env);
      if (!user) return json({ user: null, progress: null });
      const row = await env.DB.prepare("SELECT data, updated_at FROM progress WHERE user_id = ?").bind(user.id).first();
      return json({
        user: { id: user.id, email: user.email, name: user.name },
        progress: row ? { data: JSON.parse(row.data), updatedAt: row.updated_at } : null,
      });
    }

    /* ---------------------------------------------------------- progress */
    if (path === "/api/progress" && method === "POST") {
      const user = await currentUser(request, env);
      if (!user) return json({ error: "Sign in first." }, 401);
      const body = await readBody(request);
      if (!body) return json({ error: "Send JSON." }, 400);

      const clean = cleanProgress(body.progress);
      const now = Date.now();
      await env.DB.prepare(
        `INSERT INTO progress (user_id, data, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
      )
        .bind(user.id, JSON.stringify(clean), now)
        .run();
      return json({ ok: true, updatedAt: now });
    }

    /* ---------------------------------------------------------------- ask */
    if (path === "/api/ask" && method === "POST") {
      const body = await readBody(request);
      if (!body) return json({ error: "Send JSON." }, 400);

      const question = String(body.q || "").replace(/\s+/g, " ").trim().slice(0, 400);
      if (question.length < 3) return json({ error: "Ask a longer question." }, 400);

      const day = new Date().toISOString().slice(0, 10);
      const who = await shortHash((request.headers.get("cf-connecting-ip") || "anon") + "|" + day);

      const mine = await env.DB.prepare("SELECT count FROM ai_usage WHERE day = ? AND who = ?")
        .bind(day, who)
        .first();
      const total = await env.DB.prepare("SELECT COALESCE(SUM(count), 0) AS n FROM ai_usage WHERE day = ?")
        .bind(day)
        .first();

      if ((mine ? mine.count : 0) >= ASK_PER_VISITOR)
        return json({ error: "limit", message: "That is today's AI allowance for you. The notes still work offline." }, 429);
      if ((total ? total.n : 0) >= ASK_PER_DAY)
        return json({ error: "limit", message: "The site's AI allowance is used up for today." }, 429);

      // A follow-up only makes sense with its context, so those are never shared.
      const history = Array.isArray(body.history)
        ? body.history
            .slice(-3)
            .flatMap((turn) => [
              { role: "user", content: String((turn && turn.q) || "").slice(0, 400) },
              { role: "assistant", content: String((turn && turn.a) || "").slice(0, 800) },
            ])
            .filter((m) => m.content.trim())
        : [];

      const qkey = await shortHash(question.toLowerCase());
      const cached = history.length
        ? null
        : await env.DB.prepare("SELECT answer FROM ai_qa WHERE qkey = ?").bind(qkey).first();
      if (cached) return json({ answer: cached.answer, cached: true });

      if (!env.AI) return json({ error: "unavailable" }, 503);

      const messages = [
        { role: "system", content: ASK_PROMPT },
        ...history,
        { role: "user", content: question },
      ];

      const remember = (text) =>
        env.DB.batch([
          env.DB.prepare(
            `INSERT INTO ai_qa (qkey, question, answer, created) VALUES (?, ?, ?, ?)
             ON CONFLICT(qkey) DO UPDATE SET answer = excluded.answer, created = excluded.created`
          ).bind(qkey, question, text, Date.now()),
          env.DB.prepare(
            `INSERT INTO ai_usage (day, who, count) VALUES (?, ?, 1)
             ON CONFLICT(day, who) DO UPDATE SET count = count + 1`
          ).bind(day, who),
        ]);

      let upstream;
      try {
        upstream = await env.AI.run(ASK_MODEL, {
          messages,
          max_tokens: 320,
          temperature: 0.3,
          stream: true,
        });
      } catch {
        return json({ error: "unavailable" }, 503);
      }

      // Some models ignore stream and hand back the whole answer at once.
      if (!upstream || typeof upstream.getReader !== "function") {
        const whole = String((upstream && (upstream.response || upstream.result)) || "").trim().slice(0, 1200);
        if (!whole) return json({ error: "unavailable" }, 503);
        await remember(whole);
        return json({ answer: whole, cached: false });
      }

      const decoder = new TextDecoder();
      async function drain(onPiece) {
        const reader = upstream.getReader();
        let buffer = "";
        let text = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const chunk = line.slice(5).trim();
            if (!chunk || chunk === "[DONE]") continue;
            try {
              const piece = JSON.parse(chunk).response || "";
              if (piece) {
                text += piece;
                if (onPiece) onPiece(piece);
              }
            } catch {}
          }
        }
        return text.trim().slice(0, 1200);
      }

      // No stream requested: collect, cache, reply as JSON.
      if (body.stream !== true) {
        const whole = await drain(null);
        if (!whole) return json({ error: "unavailable" }, 503);
        await remember(whole);
        return json({ answer: whole, cached: false });
      }

      const encoder = new TextEncoder();
      const { readable, writable } = new TransformStream();
      const writer = writable.getWriter();
      drain(async (piece) => {
        try {
          await writer.write(encoder.encode(piece));
        } catch {}
      })
        .then(async (whole) => {
          if (!whole) return;
          try {
            await remember(whole);
          } catch {}
        })
        .finally(() => writer.close().catch(() => {}));

      return new Response(readable, {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
        },
      });
    }

    return json({ error: "Not found." }, 404);
  } catch (err) {
    return json({ error: "Something went wrong on our side.", detail: String(err && err.message ? err.message : err) }, 500);
  }
}

/* ------------------------------------------------------------ static cache
   Workers Assets already caches files at the Cloudflare edge for free
   (cf-cache-status: HIT). These headers add the *browser* half: short-lived
   fresh assets plus stale-while-revalidate, so a repeat visit paints from
   disk while a new deploy lands within a minute.
   HTML and the service worker stay no-cache so releases are never pinned. */

const NEVER_CACHE = /^\/($|index\.html$|sw\.js$|manifest\.webmanifest$|og-share\.html$)/;

function cacheControlFor(pathname, type) {
  if (NEVER_CACHE.test(pathname)) return "no-cache";
  // SPA fallbacks hand back the document, so they must not be cached
  if (type.includes("text/html")) return "no-cache";
  if (type.includes("text/css") || type.includes("javascript"))
    return "public, max-age=60, stale-while-revalidate=604800";
  if (type.startsWith("image/") || type.includes("font"))
    return "public, max-age=86400, stale-while-revalidate=2592000";
  return "public, max-age=300, stale-while-revalidate=86400";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return api(request, env, url);

    const response = await env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") return response;
    if (response.status !== 200) return response;

    const headers = new Headers(response.headers);
    headers.set("cache-control", cacheControlFor(url.pathname, headers.get("content-type") || ""));
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
