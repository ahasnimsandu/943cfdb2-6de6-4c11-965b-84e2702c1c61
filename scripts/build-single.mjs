/* Builds one self-contained HTML file for IPFS (or email, or a USB stick).
   Everything is inlined: CSS, every script, Skulpt's runtime and stdlib.
   Accounts and the AI need a server, so they are left out.
   Usage: node scripts/build-single.mjs */

import fs from "node:fs";

const read = (p) => fs.readFileSync(`public/${p}`, "utf8");
const missing = [];
let html = read("index.html");

/* ---------------------------------------------------------------- styles */
html = html.replace(/<link[^>]*href="\/styles\.css"[^>]*>/, () => `<style>\n${read("styles.css")}\n</style>`);

/* icons and manifest cannot be fetched from a single file */
html = html.replace(/<link[^>]*(rel="manifest"|rel="icon"|rel="apple-touch-icon")[^>]*>\s*/g, "");
html = html.replace(
  /<\/title>/,
  `</title>\n<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23C7F36B'/%3E%3Ctext x='32' y='44' font-size='34' text-anchor='middle' font-family='Georgia,serif' fill='%23122A0A'%3EP%3C/text%3E%3C/svg%3E" />`
);

/* --------------------------------------------------------------- scripts */
html = html.replace(/<script src="\/([^"]+)"[^>]*><\/script>/g, (_m, file) => {
  if (file === "auth.js") return ""; // no server, no accounts
  if (!fs.existsSync(`public/${file}`)) {
    missing.push(file);
    return "";
  }
  return `<script>\n/* ${file} */\n${read(file)}\n</script>`;
});

/* Skulpt is not fetched from /vendor when it is already in the page */
const skulpt = `<script>\n/* vendor/skulpt/skulpt.min.js */\n${read("vendor/skulpt/skulpt.min.js")}\n</script>\n<script>\n/* vendor/skulpt/skulpt-stdlib.js */\n${read("vendor/skulpt/skulpt-stdlib.js")}\n</script>`;

/* a replacement *function* keeps $&, $1 and $` inside Skulpt from being expanded */
html = html.replace(/<script>\n\/\* playground\.js \*\//, () => skulpt + "\n<script>\n/* playground.js */");
html = html.replace(/loadScript\("\/vendor\/skulpt\/[^"]+"\)/g, "Promise.resolve()");
const stillLoading = [...html.matchAll(/loadScript\("\/vendor\/[^"]+"\)/g)].map((m) => m[0]);

/* a service worker cannot be registered from a gateway path */
html = html.replace('if ("serviceWorker" in navigator) {', "if (false) {");

/* links inside a single document */
html = html.replace(/href="\/#/g, 'href="#').replace(/href="\/"/g, 'href="#"');

/* the honest note about what a static copy cannot do */
const note = [
  '<div style="margin:0;padding:10px 18px;background:#C7F36B;color:#12240A;',
  "border-bottom:2px solid #12240A;font:500 13px/1.45 system-ui,sans-serif;text-align:center\">",
  "This file is a single-page copy of idankal served from IPFS. Every lesson, the playground and the tutor notes work.",
  ' Accounts and the AI live at <a href="https://j.ahas.workers.dev" style="color:#12240A;font-weight:700">j.ahas.workers.dev</a>.',
  "</div>",
].join("");
html = html.replace(/(<body[^>]*>)/, `$1${note}`);

/* anything still pointing at a file would break silently */
const leftovers = [...html.matchAll(/(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]).filter((p) => !p.startsWith("//"));

fs.mkdirSync("dist", { recursive: true });
const out = "dist/idankal.html";
fs.writeFileSync(out, html);

const kb = (fs.statSync(out).size / 1024).toFixed(0);
console.log(`built ${out} · ${kb} KB`);
if (leftovers.length) console.log("still absolute:", [...new Set(leftovers)].join(", "));
if (stillLoading.length) console.log("still fetching:", [...new Set(stillLoading)].join(", "));
if (missing.length) console.log("missing scripts:", missing.join(", "));
