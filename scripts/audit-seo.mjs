import { mkdir, writeFile } from 'node:fs/promises';

const base = (process.env.TOOLOUT_CHECK_URL || 'http://localhost:3000').replace(/\/$/, '');
const output = process.env.TOOLOUT_AUDIT_OUTPUT || 'docs/seo/local-audit.json';
const read = async path => {
  const start = performance.now();
  const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(30000) });
  const html = await response.text();
  const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  return { path, status: response.status, finalUrl: response.url,
    elapsedMs: Math.round(performance.now() - start), htmlBytes: Buffer.byteLength(html),
    cacheControl: response.headers.get('cache-control'), xRobots: response.headers.get('x-robots-tag'),
    title: visible.match(/<title>(.*?)<\/title>/s)?.[1],
    description: visible.match(/<meta name="description" content="([^"]*)"/)?.[1],
    canonical: visible.match(/<link rel="canonical" href="([^"]*)"/)?.[1],
    h1: [...visible.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(m => m[1].replace(/<[^>]+>/g, '')),
    links: [...new Set([...visible.matchAll(/<a\b[^>]*href="(\/[^"#]*)/g)].map(m => m[1].replaceAll('&amp;', '&')))],
    scripts: [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]),
    schemas: [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])),
    html };
};
const sitemap = await read('/sitemap.xml');
const paths = [...new Set([...sitemap.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname))];
const pages = [];
for (const path of [...paths, '/tools/does-not-exist-seo-check', '/tools', '/robots.txt', '/tools/quiz-maker/seo-check/edit']) {
  try { const { html, ...result } = await read(path); pages.push(result); console.log(path, result.status); }
  catch (error) { pages.push({ path, error: error.message }); }
}
const report = { checkedAt: new Date().toISOString(), base, note: 'Single HTTP samples, not Core Web Vitals or Lighthouse. No authenticated content fetched.', pages };
await mkdir(new URL('../docs/seo/', import.meta.url), { recursive: true });
await writeFile(output, JSON.stringify(report, null, 2) + '\n');
console.log(`Saved ${pages.length} HTTP observations to ${output}`);
