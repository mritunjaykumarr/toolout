/**
 * Test-Data Seed Script (.env.prod-test)
 *
 * Guards:
 *  - Refuses to run unless ALLOW_SEED=true
 *  - Reads credentials from gitignored .env.prod-test (no NEXT_PUBLIC_ vars)
 *  - All fake users use test+<n>@<TEST_EMAIL_DOMAIN>
 *  - All org names start with "ZZ-TEST-" so cleanup-prod-test.mjs can remove them cleanly
 */

import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.prod-test'));

if (process.env.ALLOW_SEED !== 'true') {
  console.error('REFUSED: Set ALLOW_SEED=true to run seed-invoices-100k.mjs.');
  process.exit(1);
}

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const TEST_DOMAIN = (process.env.TEST_EMAIL_DOMAIN || 'toolout.online').trim();
const NO_DB = process.argv.includes('--no-db');
const DB_URL = NO_DB ? '' : (process.env.DB_URL || '').trim();

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('REFUSED: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in .env.prod-test.');
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const CLIENT_NAMES = [
  'Acme Global Corp',
  'Apex Digital Studio',
  'Zenith Logistics Pvt Ltd',
  'Bharat FinTech Solutions',
  'Narmada Infra Works',
  'Horizon Cloud Systems',
  'Kaveri Textiles Export',
  'Vertex Advisory LLP',
];

const ITEM_DESCRIPTIONS = [
  'Full-Stack Next.js Web Application Development',
  'Cloud Architecture & PostgreSQL Performance Tuning',
  'Monthly Retainer & DevOps Support Services',
  'Custom GST Billing Integration & API Audit',
  'UI/UX Design System & Accessibility Review',
];

async function ensureUser(email, username) {
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const existing = list?.users?.find((u) => u.email === email);
  if (existing) return existing;

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: 'ProdTestPassword!2026',
    email_confirm: true,
    user_metadata: { username },
  });
  if (error) throw error;
  return data.user;
}

async function run() {
  const TOTAL = Math.max(100, Number(process.env.SEED_COUNT || 5000));
  const suffix = Date.now().toString(36);
  console.log(`Target: ${SUPABASE_URL}`);
  console.log('1. Creating 3 test users (test+<n>@' + TEST_DOMAIN + ') & 3 ZZ-TEST-* organizations...');

  const orgIds = [];
  const ownerIds = [];

  for (let i = 1; i <= 3; i++) {
    const email = `test+${i}@${TEST_DOMAIN}`;
    const user = await ensureUser(email, `zz_test_seed_${i}_${suffix}`);
    ownerIds.push(user.id);

    const { data: org, error: orgErr } = await admin
      .from('organizations')
      .insert({
        name: `ZZ-TEST-Seed-Org-${i}-${suffix}`,
        invoice_prefix: `ZT${i}`,
        created_by: user.id,
        updated_by: user.id,
      })
      .select()
      .single();
    if (orgErr) throw orgErr;
    orgIds.push(org.id);

    const { error: memErr } = await admin.from('organization_members').insert({
      org_id: org.id,
      user_id: user.id,
      role: 'owner',
      status: 'active',
      invited_by: user.id,
    });
    if (memErr) throw memErr;
  }

  console.log('2. Creating clients per ZZ-TEST-* org...');
  const clientIdsByOrg = [];
  for (let o = 0; o < 3; o++) {
    const payload = CLIENT_NAMES.map((name, idx) => ({
      org_id: orgIds[o],
      name: `${name} (${o + 1}-${idx + 1})`,
      email: `test+client${o + 1}_${idx + 1}@${TEST_DOMAIN}`,
      created_by: ownerIds[o],
      updated_by: ownerIds[o],
    }));
    const { data: cls, error } = await admin.from('clients').insert(payload).select('id, name');
    if (error) throw error;
    clientIdsByOrg.push(cls);
  }

  console.log(`3. Seeding ${TOTAL.toLocaleString()} invoices across 3 ZZ-TEST-* orgs in batches of 1,000...`);
  const statuses = ['draft', 'sent', 'viewed', 'paid', 'overdue', 'void'];
  const BATCH = 1000;
  const start = Date.now();
  let inserted = 0;

  for (let offset = 0; offset < TOTAL; offset += BATCH) {
    const rows = [];
    const batchCount = Math.min(BATCH, TOTAL - offset);
    for (let j = 0; j < batchCount; j++) {
      const idx = offset + j;
      const o = idx % 3;
      const clList = clientIdsByOrg[o];
      const cl = clList[idx % clList.length];
      const dayOffset = idx % 730;
      const issueDate = new Date(Date.now() - dayOffset * 86400000).toISOString().slice(0, 10);
      const dueDate = new Date(Date.now() - (dayOffset - 15) * 86400000).toISOString().slice(0, 10);
      const total = idx % 150 === 0 ? 12500 : idx % 151 === 0 ? 65000 : idx % 152 === 0 ? 750 : ((idx % 100) + 1) * 1250;
      const seq = Math.floor(idx / 3) + 1;
      rows.push({
        org_id: orgIds[o],
        client_id: cl.id,
        invoice_number: `Z${o + 1}/25-26/${String(seq).padStart(5, '0')}`,
        status: statuses[idx % statuses.length],
        issue_date: issueDate,
        due_date: idx % 10 === 0 ? null : dueDate,
        currency: 'INR',
        subtotal: total,
        tax_amount: 0,
        total,
        notes: `ZZ-TEST seed note #${idx} ${ITEM_DESCRIPTIONS[idx % ITEM_DESCRIPTIONS.length]}`,
        client_name_cache: cl.name,
        items_summary_text: ITEM_DESCRIPTIONS[idx % ITEM_DESCRIPTIONS.length],
        created_by: ownerIds[o],
        updated_by: ownerIds[o],
      });
    }
    const { error } = await admin.from('invoices').insert(rows);
    if (error) throw error;
    inserted += batchCount;
    if (inserted % 5000 === 0 || inserted === TOTAL) {
      console.log(`   Inserted ${inserted} / ${TOTAL} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
    }
  }

  console.log(`Seeded ${inserted} invoices in ${((Date.now() - start) / 1000).toFixed(1)}s.`);
  console.log(JSON.stringify({ org_ids: orgIds, owner_ids: ownerIds, inserted }, null, 2));

  const manifestPath = path.resolve(process.cwd(), '.env.prod-test.manifest.json');
  let manifest = { orgs: [], users: [] };
  if (fs.existsSync(manifestPath)) {
    try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch {}
  }
  const newOrgs = orgIds.map((id, i) => ({ id, name: `ZZ-TEST-Seed-Org-${i + 1}-${suffix}` }));
  const newUsers = ownerIds.map((id, i) => ({ id, email: `test+${i + 1}@${TEST_DOMAIN}` }));
  manifest.orgs = [...new Map([...(manifest.orgs || []), ...newOrgs].map((x) => [x.id, x])).values()];
  manifest.users = [...new Map([...(manifest.users || []), ...newUsers].map((x) => [x.id, x])).values()];
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Saved manifest IDs to ${path.basename(manifestPath)}`);

  if (DB_URL) {
    try {
      const pgMod = await import('pg');
      const { Client } = pgMod.default ?? pgMod;
      const pgClient = new Client({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } });
      await pgClient.connect();
      const sizeRes = await pgClient.query(`
        SELECT
          pg_size_pretty(pg_database_size(current_database())) AS db_size,
          pg_size_pretty(pg_total_relation_size('public.invoices')) AS invoices_total_size,
          pg_size_pretty(pg_indexes_size('public.invoices')) AS invoices_indexes_size
      `);
      console.table(sizeRes.rows);
      await pgClient.end();
    } catch (e) {
      console.log('Skipped pg DB size check:', e.message);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
