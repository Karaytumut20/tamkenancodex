import { load } from "cheerio";
import { writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

const site = "https://www.primesecteknoloji.com";
const origin = process.argv[2] || "http://127.0.0.1:39877";
const local = new URL(origin).hostname === "127.0.0.1";
const output = process.argv[3] || "seo-audit.json";
async function read(path) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  return { status: response.status, html: await response.text(), robots: response.headers.get("x-robots-tag") };
}
const xml = await read("/sitemap.xml");
const sitemap = load(xml.html, { xml: true });
const paths = sitemap("loc").toArray().map(el => new URL(sitemap(el).text()).pathname);
if (!paths.length) throw Error("No sitemap entries");
const results = [];
let index = 0;
async function audit(path) {
  const { status, html, robots } = await read(path);
  const $ = load(html);
  const types = [];
  for (const el of $('script[type="application/ld+json"]')) {
    try {
      const json = JSON.parse($(el).text());
      for (const item of [json["@graph"] || json].flat()) types.push(item["@type"]);
    } catch { types.push("INVALID"); }
  }
  $("script, style, template, noscript").remove();
  const links = new Set();
  for (const el of $("a[href]")) {
    const url = new URL($(el).attr("href"),site + path);
    if (url.origin === site || url.origin === origin) links.add(url.pathname);
  }
  const clean = selector => $(selector).text().replace(/\s+/g," ").trim();
  const words = $("main").text().split(/\s+/).filter(Boolean).length;
  return { path, status, title:clean("title"), description:$('meta[name="description"]').attr("content") || "",
    canonical:$('link[rel="canonical"]').attr("href"), robots:[robots,$('meta[name="robots"]').attr("content")].filter(Boolean).join(","),
    h1:$("h1").length, heading:clean("h1"), words, bytes:Buffer.byteLength(html), types, missingAlt:$("img:not([alt])").length,
    links:[...links] };
}
async function worker() {
  while (index < paths.length) {
    const path = paths[index++];
    try {
      const row = await audit(path);
      results.push(row);
      if (row.status === 429) { index = paths.length; break; }
    } catch (error) { results.push({path, status:0, error:error.message}); }
    if (!local) await wait(350);
  }
}
await Promise.all(Array.from({length:local ? 5 : 3},worker));
results.sort((a,b)=>a.path.localeCompare(b.path));
for (const row of results) {
  row.inbound = results.filter(r=>r!==row && r.links?.includes(row.path)).length;
  row.issues = [];
  if (row.status !== 200) row.issues.push("HTTP "+row.status);
  if (row.h1 !== 1) row.issues.push("H1");
  if (row.canonical !== site+row.path && !(row.path === "/" && row.canonical === site)) row.issues.push("canonical");
  if (/noindex/i.test(row.robots)) row.issues.push("noindex");
  for (const field of ["title","description"]) {
    if (!row[field]) row.issues.push(field);
    else if (results.some(r=>r!==row && r[field]===row[field])) row.issues.push("duplicate "+field);
  }
  if (row.inbound === 1 && row.path.startsWith("/urunler/") && !row.path.startsWith("/urunler/katalog") &&
      results.some(r=>r.path.startsWith("/urunler/katalog") && r.links?.includes(row.path))) row.issues.push("catalog only");
  if (!row.inbound && row.path !== "/") row.issues.push("no inbound");
  if (row.types?.includes("INVALID")) row.issues.push("JSON-LD");
  if (row.missingAlt) row.issues.push("alt");
}
writeFileSync(output,JSON.stringify(results,null,2));
console.log(results.length, "of",paths.length, "pages",Object.fromEntries([...new Set(results.flatMap(r=>r.issues))].map(key=>[key,results.filter(r=>r.issues.includes(key)).length])));
