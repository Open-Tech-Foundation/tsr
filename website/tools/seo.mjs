#!/usr/bin/env node
// SEO audit for every prerendered page. Serves ./dist on a throwaway static
// server, loads each page in headless Chromium (puppeteer-core), and checks
// on-page SEO. Exits non-zero on any issue. Run after `esdev build`. `pnpm seo`.
//
//   node tools/seo.mjs [--dir dist] [--chrome <path>]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync, existsSync, statSync } from "node:fs";
import { extname, join, resolve, relative } from "node:path";
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const DIST = resolve(opt("dir", "dist"));
const CHROME = opt("chrome", process.env.CHROME_PATH || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : "chromium"));

const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml", ".woff2": "font/woff2", ".ttf": "font/ttf" };

function findPages(dir, base = dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) findPages(p, base, out);
    else if (name === "index.html") out.push(p);
  }
  return out;
}

if (!existsSync(DIST)) { console.error(`✗ no built site at ${DIST} — run \`esdev build\` first.`); process.exit(1); }

const pages = findPages(DIST)
  .map((p) => "/" + relative(DIST, p).replace(/index\.html$/, "").replace(/\\/g, "/"))
  .map((u) => (u === "/" ? "/" : u.replace(/\/$/, ""))).sort();

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    let fp = join(DIST, urlPath);
    if (fp.endsWith("/") || !extname(fp)) fp = join(fp, "index.html");
    const data = await readFile(fp);
    res.setHeader("content-type", MIME[extname(fp)] || "application/octet-stream");
    res.end(data);
  } catch { res.statusCode = 404; res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await puppeteer.launch({ executablePath: CHROME, args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"], headless: true });

const get = (attr, name) => `document.querySelector('meta[${attr}="${name}"]')?.getAttribute('content') ?? null`;

let issues = 0;
const results = [];
try {
  for (const path of pages) {
    const page = await browser.newPage();
    await page.goto(origin + path, { waitUntil: "networkidle0", timeout: 30000 });
    const s = await page.evaluate(`(() => ({
      title: document.title || null,
      description: ${get("name", "description")},
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      lang: document.documentElement.getAttribute('lang'),
      viewport: ${get("name", "viewport")},
      robots: ${get("name", "robots")},
      ogTitle: ${get("property", "og:title")},
      ogDescription: ${get("property", "og:description")},
      ogImage: ${get("property", "og:image")},
      ogUrl: ${get("property", "og:url")},
      twitterCard: ${get("name", "twitter:card")},
      h1: document.querySelectorAll('h1').length,
      imgsNoAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
      jsonLd: !!document.querySelector('script[type="application/ld+json"]'),
    }))()`);
    const pageIssues = [];
    if (!s.title || !s.title.trim()) pageIssues.push("missing <title>");
    else if (s.title.length > 65) pageIssues.push(`<title> long (${s.title.length} chars)`);
    if (!s.description || !s.description.trim()) pageIssues.push("missing meta description");
    else if (s.description.length > 170) pageIssues.push(`meta description long (${s.description.length} chars)`);
    if (!s.canonical) pageIssues.push("missing canonical");
    else if (!/^https?:\/\//.test(s.canonical)) pageIssues.push(`canonical not absolute (${s.canonical})`);
    if (!s.lang) pageIssues.push("missing <html lang>");
    if (!s.viewport) pageIssues.push("missing viewport");
    if (s.robots && /noindex/i.test(s.robots)) pageIssues.push(`robots noindex (${s.robots})`);
    if (!s.ogTitle) pageIssues.push("missing og:title");
    if (!s.ogDescription) pageIssues.push("missing og:description");
    if (!s.twitterCard) pageIssues.push("missing twitter:card");
    if (s.h1 !== 1) pageIssues.push(`h1 count = ${s.h1}`);
    if (s.imgsNoAlt > 0) pageIssues.push(`${s.imgsNoAlt} <img> without alt`);
    issues += pageIssues.length;
    results.push({ path, pageIssues, ogImage: s.ogImage, jsonLd: s.jsonLd });
    await page.close();
  }
} finally { await browser.close(); server.close(); }

for (const r of results) {
  if (r.pageIssues.length) { console.log(`✗ ${r.path}`); for (const i of r.pageIssues) console.log(`   • ${i}`); }
}
// site-level artifacts
const siteArtifacts = [];
for (const f of ["sitemap.xml", "robots.txt"]) {
  if (existsSync(join(DIST, f))) siteArtifacts.push(`✓ ${f}`); else { siteArtifacts.push(`✗ missing ${f}`); issues++; }
}

console.log(`\n${pages.length} page(s) checked · chrome=${CHROME}`);
console.log(siteArtifacts.join("\n"));
if (issues === 0) { console.log("✓ no SEO issues."); process.exit(0); }
console.log(`✗ ${issues} SEO issue(s).`); process.exit(1);
