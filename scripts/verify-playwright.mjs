import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, '..');

const require = createRequire(import.meta.url);
// Look for playwright-core or playwright in scratch or local node_modules
let chromium;
const pwCandidates = [
  'playwright',
  'playwright-core',
  path.resolve('C:/Users/mritu/.gemini/antigravity/brain/f160e9c9-89d1-46e0-8c95-bbfad05a33b0/scratch/pw/node_modules/playwright-core'),
];

for (const candidate of pwCandidates) {
  try {
    const mod = require(candidate);
    if (mod?.chromium) {
      chromium = mod.chromium;
      break;
    }
  } catch {
    // ignore
  }
}

if (!chromium) {
  console.error('Could not load playwright or playwright-core. Install playwright-core in scratch first.');
  process.exit(1);
}

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 360, height: 740 },
  { width: 393, height: 852 },
  { width: 414, height: 896 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

const THEMES = ['light', 'dark'];
const PAGES = [
  { name: 'upi-qr', route: '/tools/upi-qr-generator' },
  { name: 'tools', route: '/tools' },
  { name: 'home', route: '/' },
  { name: 'code-playground', route: '/tools/code-playground' },
  { name: 'whois-checker', route: '/tools/whois-checker' },
];

const CHROME_EXECUTABLE = fs.existsSync('C:/Users/mritu/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe')
  ? 'C:/Users/mritu/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
  : fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
  ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  : undefined;

const PORT = Number(process.env.QA_PORT || 3099);
const BASE_URL = process.env.QA_BASE_URL || `http://127.0.0.1:${PORT}`;
const SCREENSHOT_DIR = path.resolve(APP_ROOT, 'qa-screenshots');
const ROOT_SCREENSHOT_DIR = path.resolve(APP_ROOT, '../qa-screenshots');

function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) {
            reject(new Error(`Server at ${url} did not start within ${timeoutMs}ms`));
          } else {
            setTimeout(tick, 500);
          }
        });
    };
    tick();
  });
}

async function run() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_SCREENSHOT_DIR, { recursive: true });

  let serverProc = null;
  let browser = null;
  const failures = [];
  const summary = [];

  try {
    if (!process.env.QA_BASE_URL) {
      console.log(`Starting Next.js production server on port ${PORT}...`);
      const nextBin = path.resolve(APP_ROOT, 'node_modules/next/dist/bin/next');
      serverProc = spawn(process.execPath, [nextBin, 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
        cwd: APP_ROOT,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, NODE_ENV: 'production' },
      });
      serverProc.stderr.on('data', (d) => process.stderr.write(d));
      await waitForServer(`${BASE_URL}/tools`);
      console.log('Server ready!');
    }

    browser = await chromium.launch({
      headless: true,
      executablePath: CHROME_EXECUTABLE,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    for (const theme of THEMES) {
      for (const vp of VIEWPORTS) {
        const context = await browser.newContext({
          viewport: vp,
          colorScheme: theme,
        });

        await context.route(
          /googletagmanager|googlesyndication|doubleclick|cloudflare|fonts\.googleapis\.com/i,
          (route) => route.abort()
        );

        await context.addInitScript((t) => {
          if (window.self !== window.top) return;
          try {
            window.localStorage.setItem('toolout-theme', t);
            window.localStorage.setItem(
              'toolout-toolbox',
              JSON.stringify({
                saved: ['upi-qr-generator'],
                recent: ['pdf-suite', 'pdf-editor', 'ats-checker'],
              })
            );
          } catch {
            // ignore opaque sandboxed origins
          }
        }, theme);

        for (const pg of PAGES) {
          const page = await context.newPage();
          const pageErrors = [];
          page.on('pageerror', (err) => pageErrors.push(err.message));
          await page.goto(`${BASE_URL}${pg.route}`, { waitUntil: 'load' });

          // Ensure theme matches cleanly
          await page.evaluate(async (t) => {
            document.documentElement.setAttribute('data-theme', t);
            if (t === 'dark') {
              document.documentElement.classList.add('dark');
              document.documentElement.classList.remove('light');
            } else {
              document.documentElement.classList.add('light');
              document.documentElement.classList.remove('dark');
            }
            if (document.fonts && document.fonts.ready) {
              await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
            }
          }, theme);
          await page.waitForTimeout(150);

          const check = await page.evaluate((pageName) => {
            const innerW = window.innerWidth;
            const scrollW = document.documentElement.scrollWidth;
            const result = {
              innerW,
              scrollW,
              noOverflow: scrollW <= innerW,
              headerOpaque: true,
              headerBg: '',
              qrChecks: null,
              cardChecks: null,
              linkChecks: [],
              issues: [],
            };

            if (!result.noOverflow) {
              // Find overflowing elements for diagnostics
              const offenders = [];
              document.querySelectorAll('*').forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && (r.right > innerW + 1 || r.left < -1)) {
                  offenders.push(`${el.tagName}.${el.className?.toString().slice(0, 40)} [right=${Math.round(r.right)}, left=${Math.round(r.left)}]`);
                }
              });
              result.issues.push(`Horizontal overflow: scrollWidth=${scrollW} > innerWidth=${innerW}. Offenders: ${offenders.slice(0, 5).join('; ')}`);
            }

            // Header & workspace sub-nav opacity checks
            const header = document.querySelector('.site-header');
            if (header) {
              const style = getComputedStyle(header);
              result.headerBg = style.backgroundColor;
              const match = style.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
              if (match && match[4] !== undefined && parseFloat(match[4]) < 0.99) {
                result.headerOpaque = false;
                result.issues.push(`Header background not 100% opaque: ${style.backgroundColor}`);
              }
            }
            const workspaceNav = document.querySelector('.workspace-nav-wrap');
            if (workspaceNav) {
              const style = getComputedStyle(workspaceNav);
              const match = style.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
              if (match && match[4] !== undefined && parseFloat(match[4]) < 0.99) {
                result.headerOpaque = false;
                result.issues.push(`Workspace nav background not 100% opaque: ${style.backgroundColor}`);
              }
            }

            // UPI QR generator checks
            if (pageName === 'upi-qr') {
              const card = document.querySelector('[data-testid="upi-preview-card"]');
              const tile = document.querySelector('[data-testid="upi-qr-tile"]');
              const svg = tile?.querySelector('svg');
              if (!card || !tile || !svg) {
                result.issues.push('Missing UPI preview card, QR tile, or inline SVG');
              } else {
                const cr = card.getBoundingClientRect();
                const tr = tile.getBoundingClientRect();
                const sr = svg.getBoundingClientRect();
                const inside =
                  tr.left >= cr.left - 0.5 &&
                  tr.right <= cr.right + 0.5 &&
                  tr.top >= cr.top - 0.5 &&
                  tr.bottom <= cr.bottom + 0.5;
                result.qrChecks = {
                  cardWidth: Math.round(cr.width),
                  tileWidth: Math.round(tr.width),
                  svgWidth: Math.round(sr.width),
                  inside,
                };
                if (!inside) {
                  result.issues.push(`QR tile spilled outside parent card: tile=[${tr.left},${tr.right}] card=[${cr.left},${cr.right}]`);
                }
                if (tr.width < 200) {
                  result.issues.push(`QR tile width ${tr.width} < 200px`);
                }
              }

              // Check Regenerate and Clear buttons are not default browser blue rgb(0, 0, 238)
              document.querySelectorAll('button').forEach((btn) => {
                const txt = (btn.textContent || '').trim();
                if (txt === 'Regenerate' || txt === 'Clear') {
                  const col = getComputedStyle(btn).color;
                  result.linkChecks.push({ txt, col });
                  if (col === 'rgb(0, 0, 238)') {
                    result.issues.push(`Button "${txt}" uses browser-default blue!`);
                  }
                }
              });
            }

            // Directory card checks (/tools and /)
            if (pageName === 'tools' || pageName === 'home') {
              const arts = Array.from(document.querySelectorAll('[data-testid="tool-card-art"]'));
              const expectedAspect = 300 / 130;
              const seenIds = new Set();
              let duplicateIds = [];
              let badAspects = [];
              let badSvgBounds = [];
              let sliceSvgs = [];

              arts.forEach((art, index) => {
                const id = art.getAttribute('data-illustration-id') || '';
                if (seenIds.has(id)) duplicateIds.push(id);
                seenIds.add(id);

                const cardEl = art.closest('.editorial-tool-card');
                if (cardEl) {
                  const cr = cardEl.getBoundingClientRect();
                  if (cr.right > innerW + 0.5 || cr.left < -0.5) {
                    badSvgBounds.push(`${id}: card clipped [${cr.left.toFixed(1)}, ${cr.right.toFixed(1)}] vs innerW=${innerW}`);
                  }
                  const ctaEl = cardEl.querySelector('.editorial-card-cta');
                  if (ctaEl) {
                    const ctr = ctaEl.getBoundingClientRect();
                    if (ctr.right > cr.right + 0.5 || ctr.right > innerW + 0.5) {
                      badSvgBounds.push(`${id}: Open tool CTA clipped right=${ctr.right.toFixed(1)}`);
                    }
                  }
                }

                const ar = art.getBoundingClientRect();
                if (ar.width > 0 && ar.height > 0) {
                  const actualAspect = ar.width / ar.height;
                  const diffPct = Math.abs(actualAspect - expectedAspect) / expectedAspect;
                  if (diffPct > 0.02) {
                    badAspects.push(`${id}: ${actualAspect.toFixed(3)} vs ${expectedAspect.toFixed(3)} (${(diffPct * 100).toFixed(1)}%)`);
                  }
                }

                const svg = art.querySelector('svg');
                if (svg) {
                  const par = svg.getAttribute('preserveAspectRatio') || '';
                  if (par.includes('slice')) {
                    sliceSvgs.push(`${id}: preserveAspectRatio="${par}"`);
                  }
                  const sr = svg.getBoundingClientRect();
                  const inside =
                    sr.left >= ar.left - 1 &&
                    sr.right <= ar.right + 1 &&
                    sr.top >= ar.top - 1 &&
                    sr.bottom <= ar.bottom + 1;
                  if (!inside) {
                    badSvgBounds.push(`${id}: svg=[${sr.left.toFixed(1)},${sr.right.toFixed(1)}] art=[${ar.left.toFixed(1)},${ar.right.toFixed(1)}]`);
                  }
                }
              });

              if (pageName === 'tools' && duplicateIds.length > 0) {
                result.issues.push(`Duplicate illustration IDs on /tools: ${duplicateIds.join(', ')}`);
              }
              if (badAspects.length > 0) {
                result.issues.push(`Art container aspect ratio >2% off: ${badAspects.slice(0, 3).join('; ')}`);
              }
              if (badSvgBounds.length > 0) {
                result.issues.push(`SVG overflows art container: ${badSvgBounds.slice(0, 3).join('; ')}`);
              }
              if (sliceSvgs.length > 0) {
                result.issues.push(`SVG uses slice: ${sliceSvgs.slice(0, 3).join('; ')}`);
              }

              // Check responsive grid column counts
              const grid = document.querySelector('.editorial-tool-grid');
              let actualCols = null;
              if (grid) {
                const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
                actualCols = cols;
                // Only check All Tools / grid with >= 3 cards (note some category sections in /tools only have 1-2 items, though repeat grid-template-columns tracks report column count!)
                const expectedCols = innerW < 640 ? 1 : innerW < 1024 ? 2 : 3;
                if (cols !== expectedCols) {
                  result.issues.push(`Grid cols mismatch at width=${innerW}: got ${cols}, expected ${expectedCols}`);
                }
              }

              result.cardChecks = {
                totalCards: arts.length,
                uniqueIds: seenIds.size,
                cols: actualCols,
              };
            }

            // Code Playground checks
            if (pageName === 'code-playground') {
              const iframe = document.querySelector('iframe[title="Live preview sandbox"]');
              if (!iframe) {
                result.issues.push('Missing live preview sandbox iframe');
              } else {
                const sb = iframe.getAttribute('sandbox') || '';
                if (!sb.includes('allow-scripts') || sb.includes('allow-same-origin')) {
                  result.issues.push(`Invalid iframe sandbox attribute: "${sb}"`);
                }
              }
              const h1s = document.querySelectorAll('h1').length;
              if (h1s !== 1) result.issues.push(`Expected 1 h1 on code-playground, found ${h1s}`);
            }

            // WHOIS Checker checks
            if (pageName === 'whois-checker') {
              const text = document.body.innerText || '';
              if (/runs in your browser|100%\s*client-side/i.test(text)) {
                result.issues.push('WHOIS checker falsely claims browser-only processing');
              }
              const inputEl = document.querySelector('#whois-domain-input');
              if (!inputEl) {
                result.issues.push('Missing #whois-domain-input');
              } else {
                const ir = inputEl.getBoundingClientRect();
                if (ir.right > innerW + 0.5) {
                  result.issues.push(`WHOIS search input overflows viewport: ${ir.right} > ${innerW}`);
                }
              }
              const h1s = document.querySelectorAll('h1').length;
              if (h1s !== 1) result.issues.push(`Expected 1 h1 on whois-checker, found ${h1s}`);
            }

            return result;
          }, pg.name);

          if (pageErrors.length > 0) {
            check.issues.push(`Uncaught pageerror(s): ${pageErrors.join(' | ')}`);
          }

          // Interactive checks on Code Playground (dirty confirm + Ctrl+Enter) at 393px & 1440px
          if (pg.name === 'code-playground' && theme === 'light' && (vp.width === 393 || vp.width === 1440)) {
            const editor = page.locator('textarea[aria-label="HTML code editor"]');
            await editor.fill('<div id="edited">Changed</div>');
            await page.getByRole('button', { name: 'Blank', exact: true }).click();
            const confirmVisible = await page.getByRole('alertdialog').isVisible();
            if (!confirmVisible) {
              check.issues.push('Selecting a preset with unsaved changes did not open confirmation dialog');
            } else {
              await page.getByRole('button', { name: 'Keep editing' }).click();
            }
            await page.getByRole('button', { name: 'Run', exact: false }).click();
            // Reset preset clean before fullPage screenshot
            await page.getByRole('button', { name: 'Minimal card', exact: true }).click();
            if (await page.getByRole('alertdialog').isVisible()) {
              await page.getByRole('button', { name: 'Replace code' }).click();
            }
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
            await page.waitForTimeout(100);
          }

          // Scroll to #tool-directory on Home mobile viewports to capture full-width card rendering cleanly in screenshot too
          if (pg.name === 'home' && (vp.width === 360 || vp.width === 393)) {
            await page.locator('#tool-directory').scrollIntoViewIfNeeded();
            await page.waitForTimeout(150);
            const dirFilename = `home-directory-${theme}-${vp.width}x${vp.height}.png`;
            const dirOutPath = path.join(SCREENSHOT_DIR, dirFilename);
            await page.screenshot({ path: dirOutPath, fullPage: false });
            fs.copyFileSync(dirOutPath, path.join(ROOT_SCREENSHOT_DIR, dirFilename));
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
            await page.waitForTimeout(80);
          }

          // Test long UPI ID on 320px UPI QR page as well
          if (pg.name === 'upi-qr' && vp.width === 320) {
            await page.fill('#upiId', 'verylongbusinessmerchantaccountname2026@okhdfcbank');
            await page.waitForTimeout(150);
            const longOverflow = await page.evaluate(() => {
              const card = document.querySelector('[data-testid="upi-preview-card"]');
              const tile = document.querySelector('[data-testid="upi-qr-tile"]');
              const cr = card.getBoundingClientRect();
              const tr = tile.getBoundingClientRect();
              return {
                scrollW: document.documentElement.scrollWidth,
                innerW: window.innerWidth,
                inside: tr.left >= cr.left - 0.5 && tr.right <= cr.right + 0.5,
              };
            });
            if (longOverflow.scrollW > longOverflow.innerW || !longOverflow.inside) {
              check.issues.push(`Long UPI ID caused overflow at 320px: scrollW=${longOverflow.scrollW}, inside=${longOverflow.inside}`);
            }
            // Restore default UPI ID before screenshot
            await page.fill('#upiId', 'apexstore@okhdfcbank');
            await page.waitForTimeout(150);
          }

          const filename = `${pg.name}-${theme}-${vp.width}x${vp.height}.png`;
          const outPath = path.join(SCREENSHOT_DIR, filename);
          const rootOutPath = path.join(ROOT_SCREENSHOT_DIR, filename);
          await page.screenshot({ path: outPath, fullPage: pg.name !== 'home' });
          fs.copyFileSync(outPath, rootOutPath);

          summary.push({
            page: pg.route,
            theme,
            viewport: `${vp.width}x${vp.height}`,
            noOverflow: check.noOverflow,
            headerOpaque: check.headerOpaque,
            qrTileWidth: check.qrChecks?.tileWidth,
            cardCount: check.cardChecks?.totalCards,
            uniqueIllustrations: check.cardChecks?.uniqueIds,
            gridCols: check.cardChecks?.cols,
            issues: check.issues,
          });

          if (check.issues.length > 0) {
            failures.push({
              route: pg.route,
              theme,
              viewport: `${vp.width}x${vp.height}`,
              issues: check.issues,
            });
          }

          await page.close();
        }
        await context.close();
      }
    }

    // All-tools responsive + console-error sweep at 360x740 & 1280x800 in light & dark
    const ALL_TOOL_ROUTES = [
      '/tools/age-calculator',
      '/tools/ai-humanizer',
      '/tools/ats-checker',
      '/tools/biodata-maker',
      '/tools/bulk-mailer',
      '/tools/case-converter',
      '/tools/dev-utils',
      '/tools/diff-checker',
      '/tools/doc-to-pdf',
      '/tools/domain-checker',
      '/tools/exam-photo-resizer',
      '/tools/file-converter',
      '/tools/hd-background-remover',
      '/tools/image-resizer',
      '/tools/invoice-generator',
      '/tools/irctc',
      '/tools/json-formatter',
      '/tools/json-to-ts',
      '/tools/link-shortener',
      '/tools/og-preview',
      '/tools/passport-photo-maker',
      '/tools/password-generator',
      '/tools/pdf-compressor',
      '/tools/pdf-editor',
      '/tools/pdf-suite',
      '/tools/pdf-to-word',
      '/tools/playground',
      '/tools/qr-code-generator',
      '/tools/quiz-maker',
      '/tools/recruiter-matcher',
      '/tools/resume-builder',
      '/tools/word-counter',
      '/tools/word-to-pdf',
    ];

    for (const theme of THEMES) {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, colorScheme: theme });
      await ctx.route(/googletagmanager|googlesyndication|doubleclick|cloudflare|fonts\.googleapis\.com/i, (r) => r.abort());
      await ctx.addInitScript((t) => {
        if (window.self !== window.top) return;
        try {
          window.localStorage.setItem('toolout-theme', t);
        } catch {
          // ignore
        }
      }, theme);
      const pg = await ctx.newPage();
      for (const route of ALL_TOOL_ROUTES) {
        const errs = [];
        const onErr = (e) => errs.push(e.message);
        pg.on('pageerror', onErr);
        await pg.goto(`${BASE_URL}${route}`, { waitUntil: 'load' });
        await pg.evaluate((t) => {
          document.documentElement.setAttribute('data-theme', t);
          document.documentElement.classList.toggle('dark', t === 'dark');
          document.documentElement.classList.toggle('light', t !== 'dark');
        }, theme);
        await pg.waitForTimeout(80);
        const res = await pg.evaluate(() => {
          const innerW = window.innerWidth;
          const scrollW = document.documentElement.scrollWidth;
          const h1Count = document.querySelectorAll('h1').length;
          const header = document.querySelector('.site-header');
          const headerBg = header ? getComputedStyle(header).backgroundColor : '';
          const match = headerBg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          const headerOpaque = !(match && match[4] !== undefined && parseFloat(match[4]) < 0.99);
          return { innerW, scrollW, h1Count, headerOpaque, headerBg };
        });
        pg.off('pageerror', onErr);
        const routeIssues = [];
        if (errs.length > 0) routeIssues.push(`pageerror: ${errs.join('; ')}`);
        if (res.scrollW > res.innerW) routeIssues.push(`overflow scrollW=${res.scrollW} > ${res.innerW}`);
        if (res.h1Count !== 1) routeIssues.push(`expected 1 h1, found ${res.h1Count}`);
        if (!res.headerOpaque) routeIssues.push(`header translucent ${res.headerBg}`);
        if (routeIssues.length > 0) {
          failures.push({ route, theme, viewport: '360x740-sweep', issues: routeIssues });
        }
      }
      await ctx.close();
    }

    // Also run SEO/canonical/headers check-site.mjs against live production server
    await new Promise((resolve) => {
      const checkProc = spawn(process.execPath, [path.resolve(APP_ROOT, 'scripts/check-site.mjs')], {
        cwd: APP_ROOT,
        stdio: 'inherit',
        env: { ...process.env, TOOLOUT_CHECK_URL: BASE_URL },
      });
      checkProc.on('close', (code) => {
        if (code !== 0) {
          failures.push({ route: 'check-site.mjs', theme: 'all', viewport: 'HTTP', issues: [`check-site.mjs exited with code ${code}`] });
        }
        resolve();
      });
    });
  } finally {
    if (browser) {
      await browser.close();
    }
    if (serverProc) {
      serverProc.kill('SIGTERM');
    }
  }

  console.log('\n=== PLAYWRIGHT QA SUMMARY ===');
  console.table(
    summary.map((s) => ({
      route: s.page,
      theme: s.theme,
      vp: s.viewport,
      ok: s.issues.length === 0 ? 'PASS' : 'FAIL',
      overflow: s.noOverflow ? 'OK' : 'OVERFLOW',
      qrW: s.qrTileWidth ?? '-',
      cards: s.cardCount ?? '-',
      uniqArt: s.uniqueIllustrations ?? '-',
      cols: s.gridCols ?? '-',
    }))
  );

  if (failures.length > 0) {
    console.error('\nFAILURES DETECTED:');
    console.error(JSON.stringify(failures, null, 2));
    process.exit(1);
  } else {
    console.log('\nALL PLAYWRIGHT ASSERTIONS PASSED WITH ZERO FAILURES!');
  }
}

run().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
