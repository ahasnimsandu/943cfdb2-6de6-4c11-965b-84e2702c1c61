/* Uploads dist/ to IPFS through Pinata and prints the CID plus gateway URLs.
   Reads PINATA_JWT from .pinata.env (gitignored) — never from the command line.
   Usage: node scripts/deploy-ipfs.mjs */

import fs from "node:fs";
import path from "node:path";

const ENV = ".pinata.env";
const DIR = "dist";

function readEnv(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const clean = line.trim();
    if (!clean || clean.startsWith("#")) continue;
    const at = clean.indexOf("=");
    if (at === -1) continue;
    out[clean.slice(0, at).trim()] = clean.slice(at + 1).trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

function walk(dir, base = dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full, base));
    else files.push({ full, rel: path.relative(base, full).split(path.sep).join("/") });
  }
  return files;
}

const env = readEnv(ENV);
const jwt = env.PINATA_JWT || process.env.PINATA_JWT;

if (!jwt) {
  console.error(`No PINATA_JWT found. Create ${ENV} with one line:\n  PINATA_JWT=eyJhbGciOi...\n(from https://app.pinata.cloud → API Keys → New Key)`);
  process.exit(1);
}
if (!fs.existsSync(DIR)) {
  console.error(`No ${DIR}/ folder. Run: node scripts/build-ipfs.mjs`);
  process.exit(1);
}

const files = walk(DIR);
console.log(`uploading ${files.length} files from ${DIR}/`);

const form = new FormData();
for (const file of files) {
  const bytes = fs.readFileSync(file.full);
  form.append("file", new Blob([bytes]), file.rel);
}
form.append("network", "public");
form.append("name", "idankal");

async function upload(url, body, headers) {
  const res = await fetch(url, { method: "POST", headers, body });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {}
  return { ok: res.ok, status: res.status, data, text };
}

let result = await upload("https://uploads.pinata.cloud/v3/files", form, { Authorization: `Bearer ${jwt}` });

// Older accounts still answer on the legacy pinning endpoint.
if (!result.ok) {
  console.log(`v3 upload said ${result.status}, trying the legacy endpoint…`);
  const legacy = new FormData();
  for (const file of files) legacy.append("file", new Blob([fs.readFileSync(file.full)]), file.rel);
  legacy.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));
  legacy.append("pinataMetadata", JSON.stringify({ name: "idankal" }));
  result = await upload("https://api.pinata.cloud/pinning/pinFileToIPFS", legacy, { Authorization: `Bearer ${jwt}` });
}

if (!result.ok) {
  console.error(`Upload failed (${result.status}):\n${result.text.slice(0, 600)}`);
  process.exit(1);
}

const cid =
  (result.data && (result.data.data?.cid || result.data.IpfsHash || result.data.cid)) || null;

if (!cid) {
  console.error("Upload succeeded but no CID was returned:\n" + result.text.slice(0, 600));
  process.exit(1);
}

const gateway = (env.PINATA_GATEWAY || "https://gateway.pinata.cloud").replace(/\/$/, "");
console.log(`CID: ${cid}`);
console.log(`gateway: ${gateway}/ipfs/${cid}/`);
console.log(`subdomain gateway: https://${cid}.ipfs.dweb.link/`);
fs.writeFileSync(".ipfs-cid", cid + "\n");
console.log("saved to .ipfs-cid");
