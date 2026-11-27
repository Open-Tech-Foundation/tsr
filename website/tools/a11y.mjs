#!/usr/bin/env node
// WCAG accessibility audit for every prerendered page, in BOTH light + dark.
//
// Serves ./dist on a throwaway static server, drives headless Chromium
// (puppeteer-core), injects axe-core, and runs WCAG 2.0/2.1/2.2 A + AA rules
// per page per theme (`data-theme` = "light" | "dark"). Exits non-zero if any
// page fails in either mode. Run after `esdev build`. See `pnpm a11y`.
//
//   node tools/a11y.mjs [--dir dist] [--level a|aa] [--tags wcag2a,wcag2aa,…]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { readdirSync, existsSync, statSync } from "node:fs";
import { extname, join, resolve, relative } from "node:path";
import puppeteer from "puppeteer-core";
const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const DIST = resolve(opt("dir", "dist"));
const CHROME = opt(
  "chrome",
  process.env.CHROME_PATH ||
    "/usr/bin/chromium || /usr/bin/google-chrome".split(" || ").find((p) => existsSync(p)) ||
    "chromium",
);
// WCAG levels: A + AA across WCAG 2.0/2.1/2.2 (override with --tags).
const LEVEL = opt("level", "aa").toLowerCase();
const TAGS =
  opt("tags", "") ||
  (LEVEL === "a"
    ? "wcag2a,wcag21a"
    : "wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa");
const TAGS_LIST = TAGS.split(",").map((t) => t.trim()).filter(Boolean);
const THEMES = ["light", "dark"];

const MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
  ".xml": "application/xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

function findPages(dir, base = dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) findPages(p, base, out);
    else if (name === "index.html") out.push(p);
  }
  return out;
}

if (!existsSync(DIST)) {
  console.error(`✗ no built site at ${DIST} — run \`esdev build\` first.`);
  process.exit(1);
}

const pages = findPages(DIST)
  .map((p) => "/" + relative(DIST, p).replace(/index\.html$/, "").replace(/\\/g, "/"))
  .map((u) => (u === "/" ? "/" : u.replace(/\/$/, "")))
  .sort();

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    let filePath = join(DIST, urlPath);
    if (filePath.endsWith("/") || !extname(filePath)) filePath = join(filePath, "index.html");
    const data = await readFile(filePath);
    res.setHeader("content-type", MIME[extname(filePath)] || "application/octet-stream");
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end("not found");
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  headless: true,
});

let totalViolations = 0;
const results = [];

try {
  for (const path of pages) {
    for (const theme of THEMES) {
      const page = await browser.newPage();
      await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme }]);
      await page.goto(origin + path, { waitUntil: "networkidle0", timeout: 30000 });
      await page.evaluate((t) => {
        document.documentElement.setAttribute("data-theme", t);
        try { localStorage.setItem("theme", t); } catch {}
      }, theme);
      // Re-run the page's own no-flash logic state, then audit.
      await page.evaluate(axeSource);
      const res = await page.evaluate(
        async (tags) =>
          await window.axe.run(document, {
            runOnly: { type: "tag", values: tags },
            resultTypes: ["violations"],
          }),
        TAGS_LIST,
      );
      const violations = res.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        helpUrl: v.helpUrl,
        nodes: v.nodes.map((n) => n.target.join(" ")),
        data: v.nodes.map((n) => n.any?.[0]?.data ?? null),
      }));
      totalViolations += violations.length;
      results.push({ path, theme, violations });
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

// ---- report ----
let failedPages = 0;
for (const r of results) {
  if (r.violations.length === 0) continue;
  failedPages++;
  console.log(`\n✗ ${r.path}  [${r.theme}]  — ${r.violations.length} violation(s)`);
  for (const v of r.violations) {
    console.log(`  • ${v.id} (${v.impact ?? "n/a"}): ${v.help}`);
    console.log(`    ${v.helpUrl}`);
    const seen = new Set();
    let shown = 0;
    for (let i = 0; i < v.nodes.length; i++) {
      const d = v.data?.[i];
      const tag = d ? `  [${d.contrastRatio ?? "?"}:1 need ${d.expectedContrastRatio ?? "?"}; fg ${d.fgColor} bg ${d.bgColor} ${d.fontSize} ${d.fontWeight}]` : "";
      console.log(`      - ${v.nodes[i]}${tag}`);
      if (++shown >= 12) break;
    }
    if (v.nodes.length > 12) console.log(`      … +${v.nodes.length - 12} more`);
  }
}

const checks = results.length;
console.log(
  `\nWCAG ${LEVEL.toUpperCase()} (${TAGS_LIST.join(", ")}) · ${pages.length} page(s) × ${THEMES.length} theme(s) = ${checks} checks · chrome=${CHROME}`,
);
if (totalViolations === 0) {
  console.log(`✓ no violations in light or dark mode.`);
  process.exit(0);
} else {
  console.log(`✗ ${totalViolations} violation type(s) across ${failedPages} page/theme check(s).`);
  process.exit(1);
}
