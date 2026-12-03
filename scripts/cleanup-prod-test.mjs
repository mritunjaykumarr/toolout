/**
 * Cleanup Script for Test Orgs & Test Users (.env.prod-test + .env.prod-test.manifest.json)
 *
 * DRY-RUN by default! Prints every organization and user it would delete with row counts.
 * Pass `--confirm` to actually delete the data and run VACUUM (ANALYZE).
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

const CONFIRMED = process.argv.includes('--confirm');
const NO_DB = process.argv.includes('--no-db');
const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const DB_URL = NO_DB ? '' : (process.env.DB_URL || '').trim();
const TEST_DOMAIN = (process.env.TEST_EMAIL_DOMAIN || 'toolout.online').trim().toLowerCase();
const MANIFEST_PATH = path.resolve(process.cwd(), '.env.prod-test.manifest.json');

if (!SUPABASE_URL || !SERVICE_KEY || (!NO_DB && !DB_URL)) {
  console.error('Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and DB_URL (or pass --no-db) in .env.prod-test.');
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function runNoDb() {
  let manifest = { orgs: [], users: [] };
  if (fs.existsSync(MANIFEST_PATH)) {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  }

  const { data: orgs, error: oErr } = await admin
    .from('organizations')
    .select('id, name')
    .ilike('name', 'ZZ-TEST-%');
  if (oErr) throw oErr;

  const orgMap = new Map();
  for (const o of [...(manifest.orgs || []), ...(orgs || [])]) {
    if (o?.id) orgMap.set(o.id, o.name);
  }

  const orgRows = [];
  for (const [id, name] of orgMap.entries()) {
    const { count: invCount } = await admin
      .from('invoices')
      .select('id', { count: 'exact', head: true })
      .eq('org_id', id);
    orgRows.push({ id, name, invoices: invCount ?? 0 });
  }

  const manifestUserIds = new Set((manifest.users || []).map((u) => u.id));
  const matchedUsers = [];
  let page = 1;
  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const users = data?.users || [];
    if (users.length === 0) break;
    for (const u of users) {
      const email = (u.email || '').toLowerCase();
      if (manifestUserIds.has(u.id) || (email.startsWith('test+') && email.endsWith(`@${TEST_DOMAIN}`))) {
        matchedUsers.push({ id: u.id, email: u.email });
      }
    }
    if (users.length < 200) break;
    page++;
  }

  console.log(`\n=== CLEANUP ${CONFIRMED ? 'EXECUTION (--confirm --no-db)' : 'DRY RUN (--no-db)'} ===`);
  if (orgRows.length) console.table(orgRows); else console.log('  Orgs: (none)');
  if (matchedUsers.length) console.table(matchedUsers); else console.log('  Users: (none)');

  if (!CONFIRMED) {
    console.log('\nDRY RUN COMPLETE. Pass `--confirm` to delete.');
    return;
  }

  for (const o of orgRows) {
    const { error } = await admin.from('organizations').delete().eq('id', o.id);
    if (error) console.warn(`Could not delete org ${o.name} via REST (issued invoices require DB_URL without --no-db): ${error.message}`);
  }
  for (const u of matchedUsers) {
    await admin.auth.admin.deleteUser(u.id);
  }
  if (fs.existsSync(MANIFEST_PATH)) fs.unlinkSync(MANIFEST_PATH);
  console.log('CLEANUP (--no-db) COMPLETE (VACUUM skipped without DB_URL).');
}

if (NO_DB) {
  runNoDb().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  const pgMod = await import('pg');
  const { Client } = pgMod.default ?? pgMod;
  var pgClientClass = Client;
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

async function run() {
  const pgClient = new pgClientClass({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } });
  await pgClient.connect();

  try {
    let manifest = { orgs: [], users: [] };
    if (fs.existsSync(MANIFEST_PATH)) {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    }

    const manifestOrgIds = (manifest.orgs || []).map((o) => o.id).filter(Boolean);

    // Fetch exact matching orgs (manifest IDs AND any ZZ-TEST-% orgs) with per-table row counts
    const orgStats = await pgClient.query(
      `
      SELECT
        o.id,
        o.name,
        (SELECT count(*)::int FROM public.invoices i WHERE i.org_id = o.id)             AS invoices,
        (SELECT count(*)::int FROM public.invoice_items it WHERE it.org_id = o.id)      AS items,
        (SELECT count(*)::int FROM public.clients c WHERE c.org_id = o.id)              AS clients,
        (SELECT count(*)::int FROM public.organization_members m WHERE m.org_id = o.id) AS members,
        (SELECT count(*)::int FROM public.tags t WHERE t.org_id = o.id)                 AS tags,
        (SELECT count(*)::int FROM public.saved_views v WHERE v.org_id = o.id)          AS saved_views,
        (SELECT count(*)::int FROM public.activity_log a WHERE a.org_id = o.id)         AS activity_log
      FROM public.organizations o
      WHERE o.id = ANY($1::uuid[])
         OR o.name LIKE 'ZZ-TEST-%'
      ORDER BY o.created_at ASC
      `,
      [manifestOrgIds]
    );

    const manifestUserIds = new Set((manifest.users || []).map((u) => u.id));
    const matchedUsers = [];
    let page = 1;
    while (true) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw error;
      const users = data?.users || [];
      if (users.length === 0) break;
      for (const u of users) {
        const email = (u.email || '').toLowerCase();
        if (manifestUserIds.has(u.id) || (email.startsWith('test+') && email.endsWith(`@${TEST_DOMAIN}`))) {
          matchedUsers.push({ id: u.id, email: u.email });
        }
      }
      if (users.length < 200) break;
      page++;
    }

    console.log(`\n=== CLEANUP ${CONFIRMED ? 'EXECUTION (--confirm)' : 'DRY RUN (no changes made)'} ===`);
    console.log(`Manifest file: ${fs.existsSync(MANIFEST_PATH) ? path.basename(MANIFEST_PATH) : 'not found (matching ZZ-TEST-% / test+*)'}`);
    console.log('\nOrganizations to delete (with cascaded row counts):');
    if (orgStats.rows.length > 0) {
      console.table(orgStats.rows);
    } else {
      console.log('  (none)');
    }

    console.log('\nAuth users to delete:');
    if (matchedUsers.length > 0) {
      console.table(matchedUsers);
    } else {
      console.log('  (none)');
    }

    if (!CONFIRMED) {
      console.log('\nDRY RUN COMPLETE. Pass `--confirm` to delete these exact rows/users and run VACUUM (ANALYZE).');
      return;
    }

    const orgIdsToDelete = orgStats.rows.map((r) => r.id);
    if (orgIdsToDelete.length > 0) {
      await pgClient.query('BEGIN');
      await pgClient.query(`SELECT set_config('app.allow_retention_purge', 'on', true)`);
      const upd = await pgClient.query(
        `UPDATE public.invoices SET status = 'draft' WHERE org_id = ANY($1::uuid[]) AND status <> 'draft'`,
        [orgIdsToDelete]
      );
      console.log(`Unlocked ${upd.rowCount} non-draft test invoices.`);

      const delOrgs = await pgClient.query(
        `DELETE FROM public.organizations WHERE id = ANY($1::uuid[]) RETURNING id`,
        [orgIdsToDelete]
      );
      await pgClient.query('COMMIT');
      console.log(`Deleted ${delOrgs.rowCount} test organizations.`);
    }

    let deletedUsers = 0;
    for (const u of matchedUsers) {
      const { error: delErr } = await admin.auth.admin.deleteUser(u.id);
      if (delErr) throw delErr;
      deletedUsers++;
    }
    console.log(`Deleted ${deletedUsers} test auth users.`);

    const tables = [
      'public.organizations',
      'public.organization_members',
      'public.invitations',
      'public.clients',
      'public.invoices',
      'public.invoice_items',
      'public.tags',
      'public.invoice_tags',
      'public.saved_views',
      'public.activity_log',
    ];
    for (const tbl of tables) {
      await pgClient.query(`VACUUM (ANALYZE) ${tbl}`);
    }

    if (fs.existsSync(MANIFEST_PATH)) {
      fs.unlinkSync(MANIFEST_PATH);
    }

    const sizeRes = await pgClient.query(`
      SELECT
        pg_size_pretty(pg_database_size(current_database())) AS db_size_after_vacuum,
        (SELECT count(*)::int FROM public.organizations WHERE name LIKE 'ZZ-TEST-%') AS remaining_test_orgs
    `);
    console.table(sizeRes.rows);
    console.log('CLEANUP & VACUUM COMPLETE!');
  } finally {
    await pgClient.end();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
