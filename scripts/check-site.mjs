import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base = (process.env.TOOLOUT_CHECK_URL || "http://localhost:3000").replace(/\/$/, "");
const canonicalOrigin = "https://www.toolout.online";
const config = await readFile(new URL("../src/lib/site-config.ts", import.meta.url), "utf8");
const publisher = config.match(/ADSENSE_CLIENT\s*=\s*"(ca-pub-\d+)"/)?.[1];
assert.ok(publisher, "Site configuration must define an AdSense publisher");
const catalog = await readFile(new URL("../src/lib/tools.ts", import.meta.url), "utf8");
const expectedLinks = new Set([...catalog.matchAll(/path:\s*"(\/tools\/[^"]+)"/g)].map(match => match[1]));
assert.ok(expectedLinks.size > 0, "Tool catalog must contain public tools");

const fetchResponse = async path => {
  const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `${path} should return 200`);
  assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex|none/i, `${path} must allow indexing`);
  return response;
};
const fetchText = async path => (await fetchResponse(path)).text();
const homepageResponse = await fetchResponse("/");
if (base.startsWith("https://") && new URL(homepageResponse.url).origin !== canonicalOrigin) {
  console.warn(`WARNING: Hosting serves ${new URL(homepageResponse.url).origin}, while canonical URLs use ${canonicalOrigin}. Align the primary domain in hosting settings.`);
}
const homepage = await homepageResponse.text();
const initialHtml = homepage.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
const links = new Set([...initialHtml.matchAll(/<a\b[^>]*href="(\/tools\/[^"#]+)"/g)].map(match => match[1].replaceAll("&amp;", "&")));
for (const link of expectedLinks) assert.ok(links.has(link), `${link} must be discoverable in homepage HTML`);
for (const path of ["/tools/irctc", "/tools/terabox-downloader"]) {
  assert.ok(!links.has(path), `${path} must not be promoted as a working directory tool`);
}
assert.match(initialHtml, new RegExp(`<meta name="google-adsense-account" content="${publisher}"`));
for (const match of homepage.matchAll(/ca-pub-\d+/g)) assert.equal(match[0], publisher, "AdSense publisher IDs must agree");
assert.ok(!initialHtml.includes("250K+"), "Unsupported usage claim should be absent");

const sitemap = await fetchText("/sitemap.xml");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, "Sitemap URLs must be unique");
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>/g)) assert.ok(new URL(loc).pathname.startsWith("/blog/"), "Only articles have recorded modification dates");
const paths = new Set(["/", "/blog", ...[...expectedLinks].map(link => link.split("?")[0]), "/about", "/contact", "/privacy", "/terms", "/sitemap"]);
const titles = new Map();
const descriptions = new Map();
const internalLinks = new Set();
for (const url of sitemapUrls) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, canonicalOrigin, "Sitemap must use the canonical origin");
  assert.equal(parsed.search, "", "Sitemap should list canonical paths without query parameters");
  paths.add(parsed.pathname);
}
for (const path of paths) {
  const canonicalUrl = `${canonicalOrigin}${path === "/" ? "" : path}`;
  assert.ok(sitemapUrls.includes(canonicalUrl), `${path} must be listed in the sitemap`);
  const html = path === "/" ? homepage : await fetchText(path);
  const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const title = visible.match(/<title>(.*?)<\/title>/s)?.[1];
  const description = visible.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && description, `${path} needs title and description`);
  assert.ok(!titles.has(title), `${path} duplicates title on ${titles.get(title)}`);
  assert.ok(!descriptions.has(description), `${path} duplicates description on ${descriptions.get(description)}`);
  titles.set(title, path); descriptions.set(description, path);
  assert.equal([...visible.matchAll(/<h1\b/g)].length, 1, `${path} must have one primary heading`);
  for (const match of visible.matchAll(/<a\b[^>]*href="(\/[^"#]*)/g)) internalLinks.add(match[1].replaceAll("&amp;", "&").split(/[?#]/)[0] || "/");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  assert.equal(canonical?.[1], canonicalUrl, `${path} canonical must match the page`);
  const robots = [...html.matchAll(/<meta name="(?:robots|googlebot)" content="([^"]+)"/g)];
  for (const match of robots) assert.doesNotMatch(match[1], /noindex|none/i, `${path} is in the sitemap and must allow indexing`);
  assert.ok(html.includes("site-header"), `${path} should use the shared header`);
  if (path.startsWith("/tools/")) assert.ok(html.includes("workspace-nav"), `${path} should have workspace actions`);
  const schemaIds = new Set();
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    const schema = JSON.parse(match[1]);
    assert.ok(!JSON.stringify(schema).includes("aggregateRating"), `${path} must not include unverified ratings`);
    for (const node of schema["@graph"] || [schema]) {
      assert.ok(node["@type"], `${path} schema node requires a type`);
      if (node["@id"]) { assert.ok(!schemaIds.has(node["@id"]), `${path} repeats schema ID`); schemaIds.add(node["@id"]); }
    }
  }
}
for (const path of internalLinks) {
  if (!paths.has(path)) await fetchResponse(path);
}
for (const path of ["/tools/does-not-exist-seo-check", "/does-not-exist-seo-check", "/tools/terabox-downloader"]) {
  const response = await fetch(`${base}${path}`);
  assert.equal(response.status, 404, `${path} must be a real 404`);
}
for (const path of ["/tools/quiz-maker/seo-check/edit", "/tools/quiz-maker/seo-check/results"]) {
  const response = await fetch(`${base}${path}`);
  const html = await response.text();
  assert.match(html, /<meta name="robots" content="[^"]*noindex/, `${path} needs noindex`);
  assert.match(response.headers.get("cache-control") || "", /private|no-store/, `${path} cannot be publicly cached`);
}
// AdSense rejects ad code on screens without content, and these pages must not be indexed.
const AD_LOADER = /adsbygoogle\.js\?client=/;
for (const path of ["/", "/tools/pdf-compressor", sitemapUrls.map(url => new URL(url).pathname).find(p => p.startsWith("/blog/"))]) {
  assert.doesNotMatch(await fetchText(path), AD_LOADER, `${path} must wait for cookie consent before loading ads`);
}
for (const path of ["/login", "/account", "/dashboard", "/invoices", "/invoices/trash", "/invoices/seo-check", "/clients/seo-check", "/org/members", "/invite/seo-check"]) {
  const html = await (await fetch(`${base}${path}`)).text();
  assert.match(html, /<meta name="robots" content="[^"]*noindex/, `${path} needs noindex`);
  assert.doesNotMatch(html, AD_LOADER, `${path} must not load ads`);
}
for (const path of ["/contact", "/privacy", "/terms", "/does-not-exist-seo-check", "/tools/does-not-exist-seo-check"]) {
  assert.doesNotMatch(await (await fetch(`${base}${path}`)).text(), AD_LOADER, `${path} must not load ads`);
}
for (const [tab, page] of [["compress", "pdf-compressor"], ["word-to-pdf", "word-to-pdf"], ["pdf-to-word", "pdf-to-word"]]) {
  const response = await fetch(`${base}/tools/pdf-suite?tab=${tab}`, { redirect: "manual" });
  assert.equal(response.status, 308, `tab=${tab} must redirect to its own page`);
  assert.equal(new URL(response.headers.get("location"), base).pathname, `/tools/${page}`);
}
const splitHtml = await fetchText("/tools/pdf-suite?tab=split");
assert.ok(splitHtml.includes(`rel="canonical" href="${canonicalOrigin}/tools/pdf-suite"`), "Other tabs must canonicalize to the PDF suite");
// Google leaves weakly linked pages uncrawled, so every guide and tool needs several links.
const inbound = new Map([...paths].map(path => [path, new Set()]));
for (const from of paths) {
  const main = (await fetchText(from)).match(/<main[\s\S]*?<\/main>/)?.[0].replace(/<script[\s\S]*?<\/script>/g, "") ?? "";
  for (const match of main.matchAll(/<a\b[^>]*href="(\/[^"?#]*)/g)) if (match[1] !== from) inbound.get(match[1])?.add(from);
}
for (const [path, from] of inbound) {
  if (/^\/(tools|blog)\/./.test(path)) assert.ok(from.size >= 4, `${path} has only ${from.size} internal links`);
}
const og = await fetchResponse("/og-image.png");
assert.match(og.headers.get("content-type") || "", /image\/png/);
for (const body of ["{", "null", "{}", '{"domain":42}']) {
  const response = await fetch(`${base}/api/domain-lookup`, { method: "POST", headers: { "content-type": "application/json" }, body });
  assert.equal(response.status, 400, "Malformed domain lookup inputs must return 400 without an upstream call");
  assert.ok((await response.json()).error);
}
for (const path of ["/tools/terabox-downloader", "/tools/irctc", "/account", "/login"]) {
  assert.ok(!sitemapUrls.includes(`${canonicalOrigin}${path}`), `${path} should stay out of sitemap`);
}
const adsResponse = await fetchResponse("/ads.txt");
assert.match(adsResponse.headers.get("content-type") || "", /text\/plain/, "ads.txt must be plain text");
assert.equal((await adsResponse.text()).trim(), `google.com, ${publisher.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0`);
const robots = await fetchText("/robots.txt");
assert.match(robots, /^User-Agent: \*$/m);
assert.match(robots, /^Allow: \/$/m);
assert.doesNotMatch(robots, /^Disallow: \/\s*$/m, "Do not block the whole website");
assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));
console.log(`PASS: All ${expectedLinks.size} catalog entries are discoverable in homepage HTML. ${paths.size} public pages return 200 with matching canonicals and allow indexing. AdSense ownership, ads.txt, robots.txt, sitemap, navigation, and structured data checks passed.`);
