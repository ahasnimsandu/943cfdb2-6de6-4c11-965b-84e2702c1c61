/* ==========================================================================
   idankal — reminders
   Desktop notifications that nudge you when a day is about to slip by.
   Works while the app is open (tab or installed window); the service worker
   also checks on periodic background sync where the browser allows it.

   No push server, no third-party service, nothing leaves the device.
   ========================================================================== */

(function () {
  const KEY = "idankal.reminder.v1";
  const PROGRESS_KEY = "idankal.v1";
  const CHECK_MS = 30000;

  const toggle = document.getElementById("remind-toggle");
  const timeInput = document.getElementById("remind-time");
  const note = document.getElementById("remind-note");
  const testBtn = document.getElementById("remind-test");
  if (!toggle || !note) return;

  let settings = load();
  let reg = null;
  let timer = null;

  const supported = "Notification" in window;
  const ymd = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  function load() {
    try {
      return Object.assign({ on: false, time: "19:00", lastNotified: null }, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch {
      return { on: false, time: "19:00", lastNotified: null };
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
    mirror();
  }

  function progress() {
    try {
      return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
    } catch {
      return {};
    }
  }

  /* The service worker cannot read localStorage, so mirror what it needs. */
  function mirror() {
    if (!reg || !reg.active) return;
    const p = progress();
    reg.active.postMessage({
      type: "reminder-settings",
      settings: { ...settings, streak: p.streak || 0, lastDay: p.lastDay || null },
    });
  }

  async function writeIdb(key, value) {
    try {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open("idankal", 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains("kv")) req.result.createObjectStore("kv");
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      await new Promise((resolve) => {
        const tx = db.transaction("kv", "readwrite").objectStore("kv").put(value, key);
        tx.onsuccess = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch {
      /* ignore */
    }
  }

  function paint() {
    toggle.setAttribute("aria-checked", String(settings.on));
    timeInput.value = settings.time;
    timeInput.disabled = !settings.on;

    if (!supported) {
      note.textContent = "This browser does not support notifications.";
      toggle.disabled = true;
      testBtn.disabled = true;
      return;
    }
    if (Notification.permission === "denied") {
      note.textContent = "Notifications are blocked for this site. Allow them in your browser settings, then reload.";
      toggle.disabled = true;
      testBtn.disabled = true;
      return;
    }
    if (!settings.on) {
      note.textContent = "A nudge at your time, if you have not done a lesson yet.";
      return;
    }
    if (Notification.permission !== "granted") {
      note.textContent = "Allow notifications to switch reminders on.";
      return;
    }
    const p = progress();
    note.textContent =
      p.lastDay === ymd()
        ? `On for today. Next nudge tomorrow at ${settings.time}.`
        : `On — next nudge at ${settings.time} if today is still empty.`;
  }

  async function askPermission() {
    if (!supported) return false;
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") return false;
    const result = await Notification.requestPermission();
    return result === "granted";
  }

  async function show(title, options) {
    try {
      if (reg) {
        await reg.showNotification(title, options);
        return true;
      }
      new Notification(title, options);
      return true;
    } catch {
      return false;
    }
  }

  async function notify(kind) {
    const p = progress();
    const streak = Number(p.streak) || 0;
    const title =
      kind === "test"
        ? "idankal reminders are on"
        : streak > 0
        ? `Your ${streak}-day streak is still alive`
        : "Ready for a two-minute lesson?";

    const body =
      kind === "test"
        ? `This is the nudge you will get at ${settings.time}. Pyi believes in you.`
        : streak > 0
        ? "One short lesson today keeps it going. Honestly, two minutes."
        : "Eight tiny Python lessons, no installs. Start with print().";

    const ok = await show(title, {
      body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: "idankal-daily",
      data: { url: "/" },
    });

    if (ok && kind !== "test") {
      settings.lastNotified = ymd();
      save();
      paint();
    }
    return ok;
  }

  function dueNow() {
    const now = new Date();
    const [h, m] = String(settings.time || "19:00").split(":").map(Number);
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins >= h * 60 + (m || 0);
  }

  function check() {
    if (!settings.on || Notification.permission !== "granted") return;
    const today = ymd();
    if (settings.lastNotified === today) return;
    if (progress().lastDay === today) return;
    if (!dueNow()) return;
    notify("daily");
  }

  async function boot() {
    if ("serviceWorker" in navigator) {
      try {
        reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        await navigator.serviceWorker.ready;
      } catch {
        reg = null;
      }
    }
    if (reg && "periodicSync" in reg) {
      try {
        await reg.periodicSync.register("idankal-reminder", { minInterval: 6 * 60 * 60 * 1000 });
      } catch {
        /* needs an installed PWA — fine, the in-page timer still runs */
      }
    }
    paint();
    check();
    clearInterval(timer);
    timer = setInterval(() => {
      mirror();
      check();
    }, CHECK_MS);
  }

  toggle.addEventListener("click", async () => {
    if (settings.on) {
      settings.on = false;
      save();
      paint();
      return;
    }
    const granted = await askPermission();
    if (!granted) {
      paint();
      note.textContent = "Notifications were not allowed, so reminders stay off.";
      return;
    }
    settings.on = true;
    settings.lastNotified = null;
    try {
      settings.time = timeInput.value || "19:00";
    } catch {
      /* ignore */
    }
    save();
    await writeIdb("reminder", settings);
    paint();
    await notify("test");
  });

  timeInput.addEventListener("change", () => {
    settings.time = timeInput.value || "19:00";
    save();
    writeIdb("reminder", settings);
    paint();
  });

  testBtn.addEventListener("click", async () => {
    const granted = await askPermission();
    if (!granted) {
      note.textContent = "Allow notifications first — check your browser site settings.";
      return;
    }
    const ok = await notify("test");
    note.textContent = ok ? "Test sent. If you did not see it, check your OS notification settings." : "Could not show a notification.";
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      mirror();
      check();
    }
  });

  window.addEventListener("idankal:progress", () => {
    mirror();
    writeIdb("progress", progress());
  });

  // keep the service worker's copy fresh
  if (window.idankal) writeIdb("progress", progress());

  boot();
})();
