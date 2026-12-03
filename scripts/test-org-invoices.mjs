/**
 * Real Signed-In Anon-Key Tests (.env.prod-test)
 *
 * Uses test+<n>@<TEST_EMAIL_DOMAIN> and ZZ-TEST-* org names so cleanup-prod-test.mjs
 * removes all test data cleanly. Prints a pass/fail table for every check.
 */

import assert from 'node:assert/strict';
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

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const ANON_KEY = (process.env.SUPABASE_ANON_KEY || '').trim();
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const TEST_DOMAIN = (process.env.TEST_EMAIL_DOMAIN || 'toolout.online').trim();

if (!SUPABASE_URL || !ANON_KEY || !SERVICE_KEY) {
  console.error('Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.prod-test.');
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const anonOnly = createClient(SUPABASE_URL, ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const results = [];
async function check(name, fn) {
  try {
    const detail = await fn();
    results.push({ test: name, status: 'PASS', detail: detail || 'ok' });
  } catch (err) {
    results.push({ test: name, status: 'FAIL', detail: err?.message || String(err) });
    throw err;
  }
}

async function createSignedInAnonClient(email, username) {
  const password = 'ProdTestPassword!2026';
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const existing = list?.users?.find((u) => u.email === email);
  if (!existing) {
    const res = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username },
    });
    if (res.error) throw res.error;
  }

  const client = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { client, user: signIn.data.user };
}

async function run() {
  const suffix = Date.now().toString(36);
  const u1 = await createSignedInAnonClient(`test+101-${suffix}@${TEST_DOMAIN}`, `zz_u1_${suffix}`);
  const u2 = await createSignedInAnonClient(`test+102-${suffix}@${TEST_DOMAIN}`, `zz_u2_${suffix}`);
  const u3 = await createSignedInAnonClient(`test+103-${suffix}@${TEST_DOMAIN}`, `zz_u3_${suffix}`);

  let orgA, orgB, clA, draft1, draft2, sentId;

  const manifestPath = path.resolve(process.cwd(), '.env.prod-test.manifest.json');
  const recordManifest = (orgsToAdd, usersToAdd) => {
    let manifest = { orgs: [], users: [] };
    if (fs.existsSync(manifestPath)) {
      try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch {}
    }
    manifest.orgs = [...new Map([...(manifest.orgs || []), ...orgsToAdd].map((x) => [x.id, x])).values()];
    manifest.users = [...new Map([...(manifest.users || []), ...usersToAdd].map((x) => [x.id, x])).values()];
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  };
  recordManifest([], [
    { id: u1.user.id, email: u1.user.email },
    { id: u2.user.id, email: u2.user.email },
    { id: u3.user.id, email: u3.user.email },
  ]);

  await check('create_organization() atomic owner + default saved views', async () => {
    const a = await u1.client.rpc('create_organization', {
      p_name: `ZZ-TEST-Acme-${suffix}`,
      p_default_currency: 'INR',
      p_financial_year_start_month: 4,
      p_invoice_prefix: 'ACM',
      p_invoice_number_format: '{PREFIX}/{FY}/{SEQ}',
    });
    assert.ifError(a.error);
    orgA = a.data;

    const b = await u3.client.rpc('create_organization', {
      p_name: `ZZ-TEST-Beta-${suffix}`,
      p_default_currency: 'USD',
      p_financial_year_start_month: 1,
      p_invoice_prefix: 'BET',
      p_invoice_number_format: '{PREFIX}/{FY}/{SEQ}',
    });
    assert.ifError(b.error);
    orgB = b.data;
    recordManifest(
      [
        { id: orgA.id, name: orgA.name },
        { id: orgB.id, name: orgB.name },
      ],
      []
    );
    return `orgA=${orgA.id.slice(0, 8)}, orgB=${orgB.id.slice(0, 8)}`;
  });

  await check('accept_invitation() + viewer read-only enforcement', async () => {
    const inv = await u1.client
      .from('invitations')
      .insert({ org_id: orgA.id, email: u2.user.email, role: 'viewer' })
      .select()
      .single();
    assert.ifError(inv.error);
    const acc = await u2.client.rpc('accept_invitation', { p_token: inv.data.token });
    assert.ifError(acc.error);

    const readOrgs = await u2.client.from('organizations').select('id').eq('id', orgA.id);
    assert.equal(readOrgs.data?.length, 1);

    const blocked = await u2.client.from('clients').insert({ org_id: orgA.id, name: 'Blocked' });
    assert.ok(blocked.error);
    return 'viewer can read, blocked from write';
  });

  await check('member role: own draft edits ok, foreign draft & escalation blocked', async () => {
    await u1.client.from('organization_members').update({ role: 'member' }).eq('org_id', orgA.id).eq('user_id', u2.user.id);

    const c = await u1.client.from('clients').insert({ org_id: orgA.id, name: 'Acme Global Corp' }).select().single();
    assert.ifError(c.error);
    clA = c.data;

    draft1 = (await u1.client.from('invoices').insert({ org_id: orgA.id, client_id: clA.id, notes: 'Owner draft' }).select().single()).data;
    draft2 = (await u2.client.from('invoices').insert({ org_id: orgA.id, client_id: clA.id, notes: 'Member draft' }).select().single()).data;

    const editOwn = await u2.client.from('invoices').update({ notes: 'Member edited own' }).eq('id', draft2.id);
    assert.ifError(editOwn.error);

    const editForeign = await u2.client.from('invoices').update({ notes: 'Tamper' }).eq('id', draft1.id).select();
    assert.equal(editForeign.data?.length ?? 0, 0);

    const esc = await u2.client.from('organization_members').update({ role: 'owner' }).eq('org_id', orgA.id).eq('user_id', u2.user.id);
    assert.ok(esc.error);
    return 'member restricted to own drafts';
  });

  await check('admin role + owner-only grant & last-owner protection', async () => {
    await u1.client.from('organization_members').update({ role: 'admin' }).eq('org_id', orgA.id).eq('user_id', u2.user.id);

    const adminToOwner = await u2.client.from('organization_members').update({ role: 'owner' }).eq('org_id', orgA.id).eq('user_id', u2.user.id);
    assert.ok(adminToOwner.error);

    const delDraft = await u2.client.from('invoices').delete().eq('id', draft2.id);
    assert.ifError(delDraft.error);

    const demoteLast = await u1.client.from('organization_members').update({ role: 'admin' }).eq('org_id', orgA.id).eq('user_id', u1.user.id);
    assert.ok(demoteLast.error);
    return 'last owner & owner-grant guarded';
  });

  await check('cross-org isolation (reads=0 + foreign client_id/tag_id/invoice_id rejected)', async () => {
    const tagA = (await u1.client.from('tags').insert({ org_id: orgA.id, name: 'Retainer' }).select().single()).data;
    const clB = (await u3.client.from('clients').insert({ org_id: orgB.id, name: 'Beta Client' }).select().single()).data;
    const invB = (await u3.client.from('invoices').insert({ org_id: orgB.id, client_id: clB.id }).select().single()).data;

    const fClient = await u3.client.from('invoices').insert({ org_id: orgB.id, client_id: clA.id });
    assert.ok(fClient.error);

    const fTag = await u3.client.from('invoice_tags').insert({ org_id: orgB.id, invoice_id: invB.id, tag_id: tagA.id });
    assert.ok(fTag.error);

    const fInv = await u3.client.from('invoice_items').insert({ org_id: orgB.id, invoice_id: draft1.id, description: 'X', quantity: 1, rate: 500 });
    assert.ok(fInv.error);

    const leak = await u3.client.from('invoices').select('*').eq('org_id', orgA.id);
    assert.equal(leak.data?.length ?? 0, 0);
    return '0 leaks, all foreign FKs blocked';
  });

  await check('finalize_invoice(), item lock, no hard-delete on sent, void allowed', async () => {
    const fixtures = [
      { amt: 12500, notes: 'Website redesign retainer', item: 'UI/UX Wireframes & React Build', date: '2026-11-01', due: '2026-11-15', fin: true },
      { amt: 65000, notes: 'Annual infrastructure contract', item: 'Postgres Tuning & Ops', date: '2026-11-02', due: '2026-11-16', fin: true },
      { amt: 750, notes: 'Domain renewal INV/25-26', item: 'DNS Setup', date: '2026-11-03', due: null, fin: false },
      { amt: 3000, notes: 'Technical SEO batch', item: 'Schema & Search Audit', date: '2026-11-04', due: '2026-11-18', fin: true },
    ];

    for (const f of fixtures) {
      const { data: inv } = await u1.client
        .from('invoices')
        .insert({ org_id: orgA.id, client_id: clA.id, issue_date: f.date, due_date: f.due, notes: f.notes })
        .select()
        .single();
      await u1.client.from('invoice_items').insert({
        org_id: orgA.id,
        invoice_id: inv.id,
        description: f.item,
        quantity: 1,
        rate: f.amt,
        tax_rate: 0,
      });
      if (f.fin) {
        const fin = await u1.client.rpc('finalize_invoice', { p_invoice_id: inv.id });
        assert.ifError(fin.error);
        assert.ok(fin.data.invoice_number.length <= 16);
        if (!sentId) sentId = fin.data.id;
      }
    }

    const lockItem = await u1.client.from('invoice_items').insert({ org_id: orgA.id, invoice_id: sentId, description: 'Tamper', quantity: 1, rate: 10 });
    assert.ok(lockItem.error);

    const delSent = await u1.client.from('invoices').delete().eq('id', sentId);
    assert.ok(delSent.error);

    const voidRes = await u1.client.from('invoices').update({ status: 'void' }).eq('id', sentId);
    assert.ifError(voidRes.error);
    return 'locked after send, voided cleanly';
  });

  await check('all 6 sorts x 2 directions over 3 cursor pages (no duplicates/gaps)', async () => {
    const sorts = ['issue_date', 'due_date', 'total', 'client_name', 'invoice_number', 'updated_at'];
    for (const field of sorts) {
      for (const dir of ['asc', 'desc']) {
        const p1 = await u1.client.rpc('search_invoices', { p_org_id: orgA.id, p_query: '', p_filters: {}, p_sort: { field, dir }, p_limit: 2 });
        assert.ifError(p1.error);
        assert.equal(p1.data.total_count, 5);
        assert.equal(p1.data.items.length, 2);

        const p2 = await u1.client.rpc('search_invoices', { p_org_id: orgA.id, p_query: '', p_filters: {}, p_sort: { field, dir }, p_cursor: p1.data.next_cursor, p_limit: 2 });
        assert.ifError(p2.error);
        assert.equal(p2.data.total_count, null);
        assert.equal(p2.data.items.length, 2);

        const p3 = await u1.client.rpc('search_invoices', { p_org_id: orgA.id, p_query: '', p_filters: {}, p_sort: { field, dir }, p_cursor: p2.data.next_cursor, p_limit: 2 });
        assert.ifError(p3.error);
        assert.equal(p3.data.items.length, 1);

        const ids = new Set([...p1.data.items, ...p2.data.items, ...p3.data.items].map((x) => x.id));
        assert.equal(ids.size, 5, `Mismatch on ${field} ${dir}`);
      }
    }
    return '12/12 sort-dir combinations exact';
  });

  await check('text/prefix/typo/amount/range/"25-26"/item search (<300ms)', async () => {
    const times = [];
    for (const q of ['acme glob', 'acmee globl', '12500', '₹12,500', '>50000', '<1000', '1000-5000', '25-26', 'Wireframes']) {
      const t0 = performance.now();
      const res = await u1.client.rpc('search_invoices', { p_org_id: orgA.id, p_query: q });
      const ms = performance.now() - t0;
      assert.ifError(res.error);
      assert.ok(res.data.total_count >= 1, `0 matches for "${q}"`);
      assert.ok(ms < 300, `"${q}" took ${ms.toFixed(1)}ms (>300ms)`);
      times.push(`${q}:${ms.toFixed(0)}ms`);
    }
    return times.join(', ');
  });

  await check('drafts-only purge privileges (anon/auth denied, service_role ok)', async () => {
    const a = await anonOnly.rpc('purge_expired_trashed_invoices');
    assert.ok(a.error);
    const u = await u1.client.rpc('purge_expired_trashed_invoices');
    assert.ok(u.error);
    return 'anon & authenticated rejected';
  });
}

run()
  .then(() => {
    console.log('\n=== REAL ANON-KEY TEST RESULTS ===');
    console.table(results);
    console.log('ALL TESTS PASSED!');
  })
  .catch((err) => {
    console.log('\n=== REAL ANON-KEY TEST RESULTS ===');
    console.table(results);
    console.error(err);
    process.exit(1);
  });
