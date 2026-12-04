import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, "dist");
const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html")).sort();
const assets = ["assets/styles.css", "assets/site.js", "assets/og-cover.png", "assets/favicon.svg"];
const dataFiles = ["data/status.json", "data/status.schema.json", "data/changes.md"];

const STATUS_KEYS = [
  "last_backup",
  "last_incremental_copy",
  "last_restore_drill",
  "cards",
  "open_risks",
  "last_verified",
];
const DATE_RE = /^\d{4}-\d{2}(-\d{2})?$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const CHANGE_FIELDS = ["为什么", "怎么验证", "怎么回滚", "状态"];

function fail(message) {
  console.error(`BUILD FAILED: ${message}`);
  process.exit(1);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function inline(value) {
  return escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>");
}

function validateStatus(status) {
  const keys = Object.keys(status).sort();
  const expected = [...STATUS_KEYS].sort();
  if (JSON.stringify(keys) !== JSON.stringify(expected)) {
    fail(`status.json keys must be exactly: ${STATUS_KEYS.join(", ")}; found: ${keys.join(", ")}`);
  }
  for (const key of ["last_backup", "last_incremental_copy", "last_restore_drill"]) {
    if (status[key] !== null && !DATE_RE.test(status[key])) {
      fail(`${key} must be YYYY-MM, YYYY-MM-DD, or null`);
    }
  }
  if (!DAY_RE.test(status.last_verified)) fail("last_verified must be YYYY-MM-DD");
  for (const key of ["cards", "open_risks"]) {
    if (!Number.isInteger(status[key]) || status[key] < 0) fail(`${key} must be a non-negative integer`);
  }
}

function formatStatus(key, value) {
  if (value === null) return key === "last_restore_drill" ? "未演练" : "—";
  if (key === "cards") return `${value} 张`;
  return String(value);
}

function parseChanges(markdown) {
  const entries = [];
  const blocks = markdown.split(/^## /m).slice(1);
  for (const block of blocks) {
    const lines = block.trim().split(/\r?\n/);
    const heading = lines.shift().trim();
    const match = heading.match(/^(\d{4}-\d{2}(?:-\d{2})?)\s*[·/]\s*([^·/]+?)\s*[·/]\s*(.+)$/);
    if (!match) fail(`changes.md heading is not "date · type · title": ${heading}`);
    const [, date, type, title] = match;
    const fields = {};
    for (const line of lines) {
      if (!line.trim()) continue;
      const field = line.match(/^- \*\*(.+?)\*\*：(.+)$/);
      if (!field) fail(`changes.md line is not a known field: ${line}`);
      if (fields[field[1]]) fail(`changes.md duplicate field "${field[1]}" in "${title}"`);
      fields[field[1]] = field[2].trim();
    }
    for (const required of CHANGE_FIELDS) {
      if (!fields[required]) fail(`changes.md missing "${required}" in "${title}"`);
    }
    for (const key of Object.keys(fields)) {
      if (!CHANGE_FIELDS.includes(key)) fail(`changes.md has unknown field "${key}" in "${title}"`);
    }
    entries.push({ date, type: type.trim(), title: title.trim(), fields });
  }
  if (!entries.length) fail("changes.md has no entries");
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

function renderChanges(entries) {
  return entries
    .map(
      ({ date, type, title, fields }) => `          <div class="timeline-item">
            <div class="timeline-date">${escapeHtml(date)} / ${escapeHtml(type)}</div>
            <h3>${escapeHtml(title)}</h3>
            <p><strong>为什么：</strong>${inline(fields["为什么"])}<br><strong>验证：</strong>${inline(fields["怎么验证"])}<br><strong>回滚：</strong>${inline(fields["怎么回滚"])}<br><strong>状态：</strong>${inline(fields["状态"])}</p>
          </div>`
    )
    .join("\n");
}

function injectCsp(html) {
  const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const hashes = inlineScripts.map((source) => {
    const digest = crypto.createHash("sha256").update(source, "utf8").digest("base64");
    return `'sha256-${digest}'`;
  });
  const scriptSrc = ["'self'", ...hashes].join(" ");
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'none'",
    "media-src 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "worker-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join("; ");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp.replaceAll('"', "&quot;")}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`;
  return html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n${meta}`);
}

function injectStatus(html, status) {
  return html.replace(/<span([^>]*?)\bdata-status="([^"]+)"([^>]*)><\/span>/g, (match, before, key, after) => {
    if (!(key in status)) fail(`page references unknown status key "${key}"`);
    return `<span${before}data-status="${key}"${after}>${escapeHtml(formatStatus(key, status[key]))}</span>`;
  });
}

const status = JSON.parse(fs.readFileSync(path.join(root, "data/status.json"), "utf8"));
validateStatus(status);
const changes = parseChanges(fs.readFileSync(path.join(root, "data/changes.md"), "utf8"));

if (pages.length !== 7) fail(`expected 7 pages, found ${pages.length}: ${pages.join(", ")}`);

const issues = [];
for (const page of pages) {
  const file = path.join(root, page);
  const html = fs.readFileSync(file, "utf8");
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const ref = m[1];
    if (/^(https?:|mailto:|data:)/.test(ref)) continue;
    if (ref === "#") continue;
    if (ref.startsWith("#")) {
      if (!ids.has(ref.slice(1))) issues.push(`${page}: missing anchor ${ref}`);
      continue;
    }
    const [rel, hash] = ref.split("#");
    const target = path.resolve(path.dirname(file), decodeURIComponent(rel));
    if (!fs.existsSync(target)) {
      issues.push(`${page}: missing file ${ref}`);
      continue;
    }
    if (hash) {
      const targetHtml = fs.readFileSync(target, "utf8");
      if (!new RegExp(`\\bid="${hash}"`).test(targetHtml)) issues.push(`${page}: missing anchor ${ref}`);
    }
  }
}
if (issues.length) fail(`link/anchor issues:\n- ${issues.join("\n- ")}`);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "assets"), { recursive: true });
fs.mkdirSync(path.join(out, "data"), { recursive: true });

for (const page of pages) {
  let html = fs.readFileSync(path.join(root, page), "utf8");
  html = injectCsp(html);
  html = injectStatus(html, status);
  if (page === "changes.html") {
    if (!html.includes("<!-- BUILD:CHANGES -->")) fail("changes.html is missing <!-- BUILD:CHANGES -->");
    html = html.replace("<!-- BUILD:CHANGES -->", renderChanges(changes));
  }
  fs.writeFileSync(path.join(out, page), html);
}
for (const asset of assets) fs.copyFileSync(path.join(root, asset), path.join(out, asset));
for (const file of dataFiles) fs.copyFileSync(path.join(root, file), path.join(out, file));

console.log(`BUILD OK: ${pages.length} pages -> ${out}`);
console.log(`STATUS OK: ${STATUS_KEYS.join(", ")}`);
console.log(`CHANGES OK: ${changes.length} entries`);
console.log(pages.join(", "));
