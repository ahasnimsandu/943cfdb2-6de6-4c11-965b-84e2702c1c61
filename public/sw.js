/* ==========================================================================
   idankal service worker
   - keeps the shell available offline
   - shows streak reminders (page-scheduled, plus periodic background sync
     where the browser supports it)
   ========================================================================== */

const CACHE = "idankal-v6";
const SHELL = [
  "/",
  "/styles.css",
  "/app.js",
  "/lessons.js",
  "/playground.js",
  "/auth.js",
  "/reminders.js",
  "/kb.js",
  "/general.js",
  "/mind.js",
  "/favicon.svg",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => {})
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Pages: network-first, so a deploy shows up immediately, cache as fallback.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/")))
    );
    return;
  }

  // Everything else: stale-while-revalidate. Cached copy paints instantly,
  // a fresh copy lands in the background for the next visit.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);

      const network = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === "basic") cache.put(req, res.clone()).catch(() => {});
          return res;
        })
        .catch(() => null);

      if (cached) {
        // no await: the refresh happens after the cached response is returned
        network.catch(() => {});
        return cached;
      }

      const fresh = await network;
      return fresh || new Response("Offline", { status: 503, statusText: "Offline" });
    })()
  );
});

/* --------------------------------------------------------------- storage */

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("idankal", 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains("kv")) req.result.createObjectStore("kv");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function get(key) {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction("kv", "readonly").objectStore("kv").get(key);
      tx.onsuccess = () => resolve(tx.result || null);
      tx.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function put(key, value) {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction("kv", "readwrite").objectStore("kv").put(value, key);
      tx.onsuccess = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

async function reminder() {
  const settings = (await get("reminder")) || {};
  if (!settings.on) return false;

  const now = new Date();
  const [h, m] = String(settings.time || "19:00").split(":").map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + (m || 0)) return false;

  const today = ymd(now);
  if (settings.lastNotified === today) return false;

  const progress = (await get("progress")) || {};
  if (progress.lastDay === today) return false;

  const streak = Number(progress.streak) || 0;
  await self.registration.showNotification(
    streak > 0 ? `Your ${streak}-day streak is still alive` : "Ready for a two-minute lesson?",
    {
      body:
        streak > 0
          ? "One short lesson today keeps it going. Honestly, two minutes."
          : "Eight tiny Python lessons, no installs. Start with print().",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: "idankal-daily",
      data: { url: "/" },
    }
  );
  await put("reminder", { ...settings, lastNotified: today });
  return true;
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "idankal-reminder") event.waitUntil(reminder());
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "reminder-check") event.waitUntil(reminder());
  if (data.type === "skip-waiting") self.skipWaiting();
  if (data.type === "reminder-settings" && data.settings) {
    const s = data.settings;
    event.waitUntil(
      (async () => {
        await put("reminder", s);
        if (s.lastDay || s.streak) await put("progress", { lastDay: s.lastDay || null, streak: Number(s.streak) || 0 });
      })()
    );
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if (client.url.startsWith(self.location.origin)) {
          await client.focus();
          return;
        }
      }
      await self.clients.openWindow("/");
    })()
  );
});
