/* Pins the single-file build to Filebase so the CID outlives The Graph's node.
 *
 * Filebase's free tier (5 GB, 500 pinned files, 1 gateway + CDN, no card) keeps a
 * pinned CID while it sits in the bucket, and its shared gateway serves HTML —
 * which is exactly what Pinata's free gateway refuses to do.
 *
 * The file is uploaded again through Filebase's Kubo-compatible RPC so Filebase
 * holds the bytes itself instead of hunting for them across the DHT. Because
 * content addressing is deterministic, the upload must reproduce the same CID;
 * if it does not, the build changed and this script says so loudly.
 *
 * Token: console.filebase.com/keys -> "IPFS RPC API" -> Choose Bucket ->
 * generate, then put it in .filebase.env (gitignored) as:
 *   FILEBASE_IPFS_TOKEN=...
 *
 * Usage:
 *   node scripts/pin-filebase.mjs              upload, pin, verify
 *   node scripts/pin-filebase.mjs --pin-only   just re-pin the recorded CID
 */

import fs from "node:fs";

const ENV_FILE = ".filebase.env";
const FILE = "dist/idankal.html";
const CID_FILE = ".ipfs-cid";
const RECORD = ".filebase-pin.json";

const RPC = "https://rpc.filebase.io";
const PSA = "https://api.filebase.io/v1/ipfs/pins";
const gatewayFor = (cid) => `https://ipfs.filebase.io/ipfs/${cid}`;

const pinOnly = process.argv.includes("--pin-only");

/* ------------------------------------------------------------ environment */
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

const token = readEnv(ENV_FILE).FILEBASE_IPFS_TOKEN || process.env.FILEBASE_IPFS_TOKEN;
if (!token) {
  console.error(
    [
      `No FILEBASE_IPFS_TOKEN found in ${ENV_FILE}.`,
      "",
      "  1. Create a free account (no card): https://console.filebase.com/signup",
      "  2. Create one IPFS bucket, e.g. idankal",
      "  3. https://console.filebase.com/keys -> IPFS RPC API ->",
      "     Choose Bucket (idankal) -> copy the Secret Access Token",
      `  4. Put it in ${ENV_FILE} as one line:`,
      "       FILEBASE_IPFS_TOKEN=...",
      "",
      "Never paste the token into a chat.",
    ].join("\n")
  );
  process.exit(1);
}

const auth = { Authorization: `Bearer ${token}` };

function die(what, res, body) {
  const hint =
    res.status === 401 || res.status === 403
      ? "\n  The token is rejected: it is bucket-scoped, so generate it with the bucket selected."
      : "";
  console.error(`${what} failed: HTTP ${res.status}\n${String(body).slice(0, 400)}${hint}`);
  process.exit(1);
}

/* ------------------------------------------------------------------ upload */
let cid = fs.existsSync(CID_FILE) ? fs.readFileSync(CID_FILE, "utf8").trim() : null;

async function upload() {
  if (!fs.existsSync(FILE)) {
    console.error(`No ${FILE}. Run: node scripts/build-single.mjs`);
    process.exit(1);
  }
  const bytes = fs.readFileSync(FILE);
  console.log(`uploading ${FILE} (${(bytes.length / 1024).toFixed(0)} KB) to Filebase…`);

  const form = new FormData();
  form.append("file", new Blob([bytes]), "index.html");

  const res = await fetch(`${RPC}/api/v0/add?cid-version=0&pin=true`, {
    method: "POST",
    headers: auth,
    body: form,
  });
  const text = await res.text();
  if (!res.ok) die("upload", res, text);

  let added;
  try {
    added = JSON.parse(text.trim().split("\n").pop());
  } catch {
    die("upload", res, text);
  }
  if (!added?.Hash) die("upload", res, text);

  console.log(`  Filebase CID: ${added.Hash}`);
  if (cid && added.Hash !== cid) {
    console.warn(
      `\n  WARNING: different CID from ${CID_FILE} (${cid}).\n` +
        `  The bytes changed since that upload, so the old link and the new one are two\n` +
        `  different files. Writing the new CID — old links keep working only while\n` +
        `  something else still pins the old one.`
    );
  }
  cid = added.Hash;
  fs.writeFileSync(CID_FILE, cid);
  return cid;
}

/* -------------------------------------------------------------------- pin */
async function ensurePin(target) {
  const listed = await fetch(`${PSA}?cid=${encodeURIComponent(target)}`, { headers: auth });
  const body = await listed.text();
  if (!listed.ok) die("list pins", listed, body);

  const existing = (JSON.parse(body).results || []).find(
    (r) => r.pin?.cid === target && r.status !== "failed"
  );
  if (existing) {
    console.log(`  already recorded as a pin (${existing.status})`);
    return existing;
  }

  console.log(`  creating a pin for ${target}…`);
  const res = await fetch(PSA, {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ cid: target, name: "idankal", meta: { project: "idankal" } }),
  });
  const text = await res.text();
  if (!res.ok) die("create pin", res, text);
  console.log(`  pin accepted: ${JSON.parse(text).requestid || "(no request id)"}`);
  return JSON.parse(text);
}

async function waitForPin(pin) {
  if (!pin?.requestid) return pin;
  const deadline = Date.now() + 5 * 60 * 1000;
  let status = pin.status || "queued";
  process.stdout.write(`  status: ${status}`);
  while (Date.now() < deadline) {
    if (status === "pinned") break;
    if (status === "failed") break;
    await new Promise((r) => setTimeout(r, 4000));
    const res = await fetch(`${PSA}/${pin.requestid}`, { headers: auth });
    const text = await res.text();
    if (!res.ok) die("pin status", res, text);
    const next = JSON.parse(text);
    if (next.status !== status) {
      status = next.status;
      process.stdout.write(` -> ${status}`);
    }
    pin = next;
  }
  process.stdout.write("\n");
  return pin;
}

/* ---------------------------------------------------------------- verify */
async function verify(target) {
  const url = gatewayFor(target);
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(url, { redirect: "follow" });
    const type = res.headers.get("content-type") || "";
    const body = await res.text();
    const okHtml = res.ok && type.includes("text/html") && body.includes("idankal");
    const expected = fs.existsSync(FILE) ? fs.statSync(FILE).size : body.length;
    console.log(
      `  gateway ${res.status} · ${type || "no type"} · ${body.length} bytes` +
        (body.length === expected ? " · size matches the build" : ` · expected ${expected}`)
    );
    if (okHtml) return { url, bytes: body.length, contentType: type };
    if (attempt < 6) await new Promise((r) => setTimeout(r, 5000));
  }
  return null;
}

/* ------------------------------------------------------------------- main */
console.log(pinOnly ? "re-pinning only" : "uploading and pinning");
if (!pinOnly || !cid) {
  if (pinOnly && !cid) console.warn(`  no ${CID_FILE}; falling back to an upload`);
  await upload();
}

const pin = await waitForPin(await ensurePin(cid));
const state = pin.status || "unknown";
console.log(`\npin: ${state}${pin.requestid ? ` (request ${pin.requestid})` : ""}`);

const served = await verify(cid);
fs.writeFileSync(
  RECORD,
  JSON.stringify(
    {
      cid,
      provider: "filebase",
      pin: { requestid: pin.requestid || null, status: state },
      gateway: served?.url || gatewayFor(cid),
      verified: Boolean(served),
      checkedAt: new Date().toISOString(),
    },
    null,
    2
  ) + "\n"
);

console.log(`\nCID     ${cid}`);
console.log(`gateway ${served?.url || gatewayFor(cid)}`);
console.log(`mirror  https://ipfs.thegraph.com/ipfs/${cid}`);
if (state === "pinned" && served) {
  console.log("\nPinned on Filebase and serving HTML from its gateway.");
} else {
  console.log(
    `\nNOT fully confirmed (pin: ${state}, gateway: ${served ? "ok" : "unreachable"}).` +
      "\nThe pin may still be settling — rerun with --pin-only in a minute."
  );
  process.exitCode = 2;
}
