import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base = (process.env.TOOLOUT_CHECK_URL || "http://localhost:3000").replace(/\/$/, "");
const canonicalOrigin = "https://toolout.online";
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
assert.ok(!sitemap.includes("<lastmod>"), "Do not invent modification dates");
const paths = new Set(["/", ...[...expectedLinks].map(link => link.split("?")[0]), "/about", "/contact", "/privacy", "/terms", "/sitemap"]);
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
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  assert.equal(canonical?.[1], canonicalUrl, `${path} canonical must match the page`);
  const robots = [...html.matchAll(/<meta name="(?:robots|googlebot)" content="([^"]+)"/g)];
  for (const match of robots) assert.doesNotMatch(match[1], /noindex|none/i, `${path} is in the sitemap and must allow indexing`);
  assert.ok(html.includes("site-header"), `${path} should use the shared header`);
  if (path.startsWith("/tools/")) assert.ok(html.includes("workspace-nav"), `${path} should have workspace actions`);
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const schema = JSON.parse(match[1]);
    assert.ok(!JSON.stringify(schema).includes("aggregateRating"), `${path} must not include unverified ratings`);
  }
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
