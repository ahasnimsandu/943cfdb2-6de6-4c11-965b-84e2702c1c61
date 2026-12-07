/* Builds a static bundle for IPFS (or any dumb file host).
   - no Worker: accounts and the AI are left out, everything else works
   - root-relative paths become relative so /ipfs/<cid>/ gateways resolve
   Usage: node scripts/build-ipfs.mjs */

import fs from "node:fs";
import path from "node:path";

const SRC = "public";
const OUT = "dist";
const SKIP = new Set(["sw.js", "_headers", "sitemap.xml", "robots.txt"]);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const entry of fs.readdirSync(SRC)) {
  if (SKIP.has(entry)) continue;
  fs.cpSync(path.join(SRC, entry), path.join(OUT, entry), { recursive: true });
}

let html = fs.readFileSync(path.join(OUT, "index.html"), "utf8");

// The mirror has no server, so no account code and no account button.
html = html.replace('<script src="/auth.js" defer></script>', "");
html = html.replace("</head>", '<style>#account-btn{display:none}</style></head>');

// /styles.css breaks under https://gateway/ipfs/<cid>/styles.css
html = html.replace(/(src|href)="\/(?!\/)([^"]*)"/g, (_m, attr, rest) => `${attr}="${rest || "."}"`);

const banner = [
  '<div class="mirror-note" role="note">',
  "This copy is served from IPFS. Every lesson, the Python playground and the tutor notes work;",
  ' accounts and the AI need the live site at <a href="https://j.ahas.workers.dev">j.ahas.workers.dev</a>.',
  "</div>",
].join("");

const css = [
  ".mirror-note{position:relative;z-index:60;margin:0;padding:10px 18px;background:var(--lime,#c7f36b);",
  "color:#12240a;border-bottom:2px solid #12240a;font:500 13px/1.45 system-ui,sans-serif;text-align:center}",
  ".mirror-note a{color:#12240a;font-weight:700}",
].join("");

html = html.replace(/(<body[^>]*>)/, `$1<style>${css}</style>${banner}`);

fs.writeFileSync(path.join(OUT, "index.html"), html);

const files = fs.readdirSync(OUT).length;
console.log(`built ${OUT} · ${files} entries`);
console.log("run: python3 -m http.server 8080 --bind 127.0.0.1 --directory dist");
