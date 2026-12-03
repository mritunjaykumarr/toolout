/**
 * Authenticated EXPLAIN (ANALYZE, BUFFERS) Runner for Staging 100k Invoices
 *
 * Executes the INNER search queries directly (not the PL/pgSQL wrapper) inside:
 *   BEGIN;
 *   SET LOCAL ROLE authenticated;
 *   SELECT set_config('request.jwt.claims', '{"sub":"<uid>","role":"authenticated"}', true);
 *   EXPLAIN (ANALYZE, BUFFERS) ...;
 *   ROLLBACK;
 *
 * Covers every sort field + text, amount, and range queries.
 */

import fs from 'node:fs';
import path from 'node:path';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.staging'));

const DB_URL = process.env.STAGING_DB_URL;
const ORG_ID = process.env.EXPLAIN_ORG_ID;
const USER_ID = process.env.EXPLAIN_USER_ID;

if (!DB_URL || !ORG_ID || !USER_ID) {
  console.error('Set STAGING_DB_URL, EXPLAIN_ORG_ID, and EXPLAIN_USER_ID in .env.staging or env.');
  process.exit(1);
}

let pg;
try {
  pg = await import('pg');
} catch {
  console.error('Install `pg` (`npm i -D pg`) or run with a Node environment that has `pg`.');
  process.exit(1);
}

const { Client } = pg.default ?? pg;

const PLANS = [
  {
    name: 'sort: issue_date desc (default list)',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.status, i.issue_date, i.total
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL AND i.is_archived = false
      ORDER BY i.issue_date DESC, i.id DESC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'sort: due_date asc (NULLs last)',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.due_date
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL AND i.is_archived = false
      ORDER BY coalesce(i.due_date, '9999-12-31'::date) ASC, i.id ASC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'sort: total desc',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.total
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL AND i.is_archived = false
      ORDER BY i.total DESC, i.id DESC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'sort: client_name asc',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.client_name_cache
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL AND i.is_archived = false
      ORDER BY i.client_name_cache ASC, i.id ASC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'sort: invoice_number desc',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL AND i.is_archived = false
      ORDER BY i.invoice_number DESC, i.id DESC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'sort: updated_at desc',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.updated_at
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL AND i.is_archived = false
      ORDER BY i.updated_at DESC, i.id DESC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'query: text (acme) + sort: relevance desc (CROSS JOIN LATERAL)',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.client_name_cache, r.rank_score
      FROM public.invoices i
      CROSS JOIN LATERAL (
        SELECT greatest(
          coalesce(ts_rank_cd(i.search_tsv, public.build_invoice_tsquery('acme')), 0),
          similarity(i.invoice_number, 'acme'),
          similarity(i.client_name_cache, 'acme')
        )::real AS rank_score
      ) r
      WHERE i.org_id = $1 AND i.deleted_at IS NULL
        AND (
          i.search_tsv @@ public.build_invoice_tsquery('acme')
          OR i.invoice_number % 'acme'
          OR i.client_name_cache % 'acme'
        )
      ORDER BY r.rank_score DESC, i.id DESC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'query: exact amount (12500)',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.total
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL
        AND (i.total = 12500 OR i.search_tsv @@ public.build_invoice_tsquery('12500'))
      ORDER BY i.issue_date DESC, i.id DESC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
  {
    name: 'query: amount range (1000-5000)',
    sql: `
      EXPLAIN (ANALYZE, BUFFERS)
      SELECT i.id, i.invoice_number, i.total
      FROM public.invoices i
      WHERE i.org_id = $1 AND i.deleted_at IS NULL
        AND i.total BETWEEN 1000 AND 5000
      ORDER BY i.total DESC, i.id DESC
      LIMIT 26
    `,
    params: [ORG_ID],
  },
];

async function run() {
  const client = new Client({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    const summary = [];
    for (const p of PLANS) {
      await client.query('BEGIN');
      await client.query('SET LOCAL ROLE authenticated');
      await client.query(
        `SELECT set_config('request.jwt.claims', $1, true)`,
        [JSON.stringify({ sub: USER_ID, role: 'authenticated', aud: 'authenticated' })]
      );
      const res = await client.query(p.sql, p.params);
      await client.query('ROLLBACK');

      const lines = res.rows.map((r) => r['QUERY PLAN']);
      const planText = lines.join('\n');
      const hasSeqScan = /Seq Scan on invoices/i.test(planText);
      const execMatch = planText.match(/Execution Time:\s*([\d.]+)\s*ms/i);
      const execMs = execMatch ? Number(execMatch[1]) : null;
      summary.push({
        query: p.name,
        exec_ms: execMs,
        seq_scan_on_invoices: hasSeqScan ? 'YES (CHECK!)' : 'NO',
        under_300ms: execMs !== null && execMs < 300 ? 'PASS' : 'FAIL',
      });

      console.log(`\n=== ${p.name} ===`);
      for (const line of lines) console.log(line);
    }
    console.log('\n=== EXPLAIN SUMMARY ===');
    console.table(summary);
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
