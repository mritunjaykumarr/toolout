import assert from "node:assert/strict";

const base = process.env.TOOLOUT_CHECK_URL || "http://localhost:3000";
const publisher = "ca-pub-7211021479773356";
const fetchText = async path => {
  const response = await fetch(`${base}${path}`);
  assert.equal(response.status, 200, `${path} should return 200`);
  return response.text();
};
const homepage = await fetchText("/");
const initialHtml = homepage.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
const links = [...initialHtml.matchAll(/<a\b[^>]*href="(\/tools\/[^"#]+)"/g)].map(match => match[1].replaceAll("&amp;", "&"));
assert.ok(new Set(links).size >= 30, "All 30 tool entries should be in the initial HTML");
assert.match(initialHtml, /Less busywork/);
assert.match(initialHtml, new RegExp(`<meta name="google-adsense-account" content="${publisher}"`));
assert.match(homepage, new RegExp(`adsbygoogle.js\\?client=${publisher}`));
assert.ok(!initialHtml.includes("250K+"), "Unsupported usage claim should be absent");
const pages = [...new Set(links.map(link => link.split("?")[0])), "/about", "/contact", "/privacy", "/terms", "/sitemap"];
for (const path of pages) {
  const html = await fetchText(path);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  assert.equal(canonical?.[1], `https://toolout.online${path}`, `${path} canonical must match the page`);
  assert.ok(html.includes("site-header"), `${path} should use the shared header`);
  if (path.startsWith("/tools/")) assert.ok(html.includes("workspace-nav"), `${path} should have workspace actions`);
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const schema = JSON.parse(match[1]);
    assert.ok(!JSON.stringify(schema).includes("aggregateRating"), `${path} must not include unverified ratings`);
  }
}
const ads = await fetchText("/ads.txt");
assert.equal(ads.trim(), "google.com, pub-7211021479773356, DIRECT, f08c47fec0942fa0");
const robots = await fetchText("/robots.txt");
assert.match(robots, /Sitemap: https:\/\/toolout.online\/sitemap.xml/);
const sitemap = await fetchText("/sitemap.xml");
for (const path of pages) assert.ok(sitemap.includes(`https://toolout.online${path}`), `${path} must be listed in the sitemap`);
assert.ok(!sitemap.includes("terabox-downloader"), "Noindex tool should stay out of sitemap");
assert.ok(!sitemap.includes("<lastmod>"), "Do not invent modification dates");
console.log(`PASS: Homepage HTML contains all 30 tool entries. ${pages.length} pages return 200 with matching canonicals. Shared navigation, JSON-LD, AdSense metadata, ads.txt, robots.txt, and sitemap checks passed.`);
