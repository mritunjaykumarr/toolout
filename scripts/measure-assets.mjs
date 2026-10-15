import { readFile, writeFile } from 'node:fs/promises';

const input = process.argv[2] || 'docs/seo/production-baseline.json';
const output = process.argv[3] || 'docs/seo/production-assets.json';
const audit = JSON.parse(await readFile(input, 'utf8'));
const sizes = new Map();
const measurements = [];
for (const path of ['/', '/tools/image-resizer', '/tools/word-counter', '/tools/pdf-editor', '/tools/hd-background-remover']) {
  const page = audit.pages.find(page => page.path === path);
  let bytes = 0;
  const failures = [];
  for (const src of page.scripts) {
    if (!src.startsWith('/_next/')) continue;
    if (!sizes.has(src)) {
      try {
        const response = await fetch(new URL(src, audit.base), { signal: AbortSignal.timeout(30000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        sizes.set(src, (await response.arrayBuffer()).byteLength);
      } catch (error) { failures.push({ src, error: error.message }); continue; }
    }
    bytes += sizes.get(src);
  }
  measurements.push({ path, htmlBytes: page.htmlBytes, initialScriptCount: page.scripts.filter(src => src.startsWith('/_next/')).length, initialScriptDecodedBytes: bytes, failures });
}
await writeFile(output, JSON.stringify({ checkedAt: new Date().toISOString(), base: audit.base, note: 'Decoded bytes of initial first-party script tags only; excludes lazy imports, third parties and model downloads. Not compressed transfer bytes, execution time or field CWV.', measurements }, null, 2) + '\n');
console.log(JSON.stringify(measurements, null, 2));
