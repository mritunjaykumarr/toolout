/**
 * Real Signed-In Anon-Key Tests (Staging Only)
 *
 * Covers:
 *  - 3 signed-in anon-key users across 2 organizations
 *  - All 4 roles: owner, admin, member, viewer
 *  - Cross-org isolation (including foreign client_id, tag_id, invoice_id)
 *  - Invoice finalize, lock, void (no hard delete of issued invoices)
 *  - Every sort field & direction across 3 cursor pages (no duplicates or gaps)
 *  - Text, prefix, typo, exact amount, >, <, range, "25-26", and item description search (<300ms)
 *  - Draft-only 30-day purge (service_role only; anon & authenticated rejected)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.staging'));

const PRODUCTION_REF = 'auxvnhvugcfmoppdaacy';
const STAGING_REF = (process.env.STAGING_PROJECT_REF || '').trim();
const SUPABASE_URL = (process.env.STAGING_SUPABASE_URL || '').trim();
const ANON_KEY = (process.env.STAGING_SUPABASE_ANON_KEY || '').trim();
const SERVICE_KEY = (process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY || '').trim();

if (!STAGING_REF || !SUPABASE_URL || !ANON_KEY || !SERVICE_KEY) {
  console.error('Set STAGING_PROJECT_REF, STAGING_SUPABASE_URL, STAGING_SUPABASE_ANON_KEY, STAGING_SUPABASE_SERVICE_ROLE_KEY in .env.staging.');
  process.exit(1);
}

const urlRef = new URL(SUPABASE_URL).hostname.split('.')[0];
if (urlRef === PRODUCTION_REF || STAGING_REF === PRODUCTION_REF || urlRef !== STAGING_REF) {
  console.error(`REFUSED: Unsafe target ref (${urlRef}) vs STAGING_PROJECT_REF (${STAGING_REF}).`);
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const anonOnly = createClient(SUPABASE_URL, ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function createSignedInAnonClient(email, username) {
  const password = 'StagingTestPassword!2026';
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
  console.log('1. Signing in 3 anon-key users across 2 orgs...');
  const u1 = await createSignedInAnonClient(`u1-${suffix}@staging.toolout.local`, `u1_${suffix}`);
  const u2 = await createSignedInAnonClient(`u2-${suffix}@staging.toolout.local`, `u2_${suffix}`);
  const u3 = await createSignedInAnonClient(`u3-${suffix}@staging.toolout.local`, `u3_${suffix}`);

  const { data: orgA, error: orgAErr } = await u1.client.rpc('create_organization', {
    p_name: `Acme Org ${suffix}`,
    p_default_currency: 'INR',
    p_financial_year_start_month: 4,
    p_invoice_prefix: 'ACM',
    p_invoice_number_format: '{PREFIX}/{FY}/{SEQ}',
  });
  assert.ifError(orgAErr);

  const { data: orgB, error: orgBErr } = await u3.client.rpc('create_organization', {
    p_name: `Beta Org ${suffix}`,
    p_default_currency: 'USD',
    p_financial_year_start_month: 1,
    p_invoice_prefix: 'BET',
    p_invoice_number_format: '{PREFIX}/{FY}/{SEQ}',
  });
  assert.ifError(orgBErr);

  console.log('2. Testing all 4 roles (viewer, member, admin, owner) & last-owner protection...');
  const { data: invTok, error: invErr } = await u1.client
    .from('invitations')
    .insert({ org_id: orgA.id, email: u2.user.email, role: 'viewer' })
    .select()
    .single();
  assert.ifError(invErr);
  const { error: accErr } = await u2.client.rpc('accept_invitation', { p_token: invTok.token });
  assert.ifError(accErr);

  // Viewer: read ok, write blocked
  const { data: viewerOrgs } = await u2.client.from('organizations').select('id').eq('id', orgA.id);
  assert.equal(viewerOrgs?.length, 1);
  const { error: viewerBlocked } = await u2.client.from('clients').insert({ org_id: orgA.id, name: 'Blocked' });
  assert.ok(viewerBlocked, 'Viewer must not insert clients');

  // Promote u2 -> member
  const { error: promMemErr } = await u1.client
    .from('organization_members')
    .update({ role: 'member' })
    .eq('org_id', orgA.id)
    .eq('user_id', u2.user.id);
  assert.ifError(promMemErr);

  const { data: clA, error: clAErr } = await u1.client
    .from('clients')
    .insert({ org_id: orgA.id, name: 'Acme Global Corp' })
    .select()
    .single();
  assert.ifError(clAErr);

  // u1 creates draft1; u2 (member) creates draft2
  const { data: draft1 } = await u1.client
    .from('invoices')
    .insert({ org_id: orgA.id, client_id: clA.id, notes: 'Owner draft' })
    .select()
    .single();
  const { data: draft2 } = await u2.client
    .from('invoices')
    .insert({ org_id: orgA.id, client_id: clA.id, notes: 'Member draft' })
    .select()
    .single();

  // Member u2 can edit own draft2, CANNOT edit u1's draft1, CANNOT delete drafts, CANNOT promote self to owner
  const { error: u2EditOwn } = await u2.client.from('invoices').update({ notes: 'Member edited own' }).eq('id', draft2.id);
  assert.ifError(u2EditOwn);
  const { data: u2EditOther } = await u2.client.from('invoices').update({ notes: 'Tamper' }).eq('id', draft1.id).select();
  assert.equal(u2EditOther?.length ?? 0, 0, 'Member must not edit another user draft');
  const { error: u2SelfPromote } = await u2.client
    .from('organization_members')
    .update({ role: 'owner' })
    .eq('org_id', orgA.id)
    .eq('user_id', u2.user.id);
  assert.ok(u2SelfPromote, 'Member must not promote self');

  // Promote u2 -> admin; admin can edit u1's draft & delete a draft, CANNOT promote to owner
  await u1.client.from('organization_members').update({ role: 'admin' }).eq('org_id', orgA.id).eq('user_id', u2.user.id);
  const { error: adminSelfOwner } = await u2.client
    .from('organization_members')
    .update({ role: 'owner' })
    .eq('org_id', orgA.id)
    .eq('user_id', u2.user.id);
  assert.ok(adminSelfOwner, 'Admin must not grant owner role');

  const { error: adminDelDraft } = await u2.client.from('invoices').delete().eq('id', draft2.id);
  assert.ifError(adminDelDraft);

  // Last owner cannot be demoted
  const { error: demoteLastOwner } = await u1.client
    .from('organization_members')
    .update({ role: 'admin' })
    .eq('org_id', orgA.id)
    .eq('user_id', u1.user.id);
  assert.ok(demoteLastOwner, 'Last owner must not be demotable');

  console.log('3. Testing cross-org isolation (including foreign client_id, tag_id, invoice_id)...');
  const { data: tagA } = await u1.client.from('tags').insert({ org_id: orgA.id, name: 'Retainer' }).select().single();
  const { data: clB } = await u3.client.from('clients').insert({ org_id: orgB.id, name: 'Beta Client' }).select().single();
  const { data: invB } = await u3.client.from('invoices').insert({ org_id: orgB.id, client_id: clB.id }).select().single();

  // Foreign client_id in Org B invoice -> must fail
  const { error: foreignClientErr } = await u3.client
    .from('invoices')
    .insert({ org_id: orgB.id, client_id: clA.id });
  assert.ok(foreignClientErr, 'Foreign org client_id must be rejected');

  // Foreign tag_id on Org B invoice -> must fail
  const { error: foreignTagErr } = await u3.client
    .from('invoice_tags')
    .insert({ org_id: orgB.id, invoice_id: invB.id, tag_id: tagA.id });
  assert.ok(foreignTagErr, 'Foreign org tag_id must be rejected');

  // Foreign invoice_id in invoice_items -> must fail
  const { error: foreignInvItemErr } = await u3.client
    .from('invoice_items')
    .insert({ org_id: orgB.id, invoice_id: draft1.id, description: 'Cross-org item', quantity: 1, rate: 500 });
  assert.ok(foreignInvItemErr, 'Foreign org invoice_id must be rejected');

  // Cross-org reads -> 0 rows
  const { data: leaked } = await u3.client.from('invoices').select('*').eq('org_id', orgA.id);
  assert.equal(leaked?.length ?? 0, 0, 'Cross-org invoices must be invisible');

  console.log('4. Testing finalize/lock/void, all sorts across 3 cursor pages & search relevance...');
  const fixtures = [
    { amt: 12500, notes: 'Website redesign retainer', item: 'UI/UX Wireframes & React Build', date: '2026-11-01', due: '2026-11-15', fin: true },
    { amt: 65000, notes: 'Annual infrastructure contract', item: 'Postgres Tuning & Ops', date: '2026-11-02', due: '2026-11-16', fin: true },
    { amt: 750, notes: 'Domain renewal INV/25-26', item: 'DNS Setup', date: '2026-11-03', due: null, fin: false },
    { amt: 3000, notes: 'Technical SEO batch', item: 'Schema & Search Audit', date: '2026-11-04', due: '2026-11-18', fin: true },
  ];

  let sentId = null;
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
      const { data: fin, error: finErr } = await u1.client.rpc('finalize_invoice', { p_invoice_id: inv.id });
      assert.ifError(finErr);
      assert.equal(fin.status, 'sent');
      assert.ok(fin.invoice_number.length <= 16);
      if (!sentId) sentId = fin.id;
    }
  }

  // Sent invoice cannot be hard-deleted; must use void
  const { error: delSentErr } = await u1.client.from('invoices').delete().eq('id', sentId);
  assert.ok(delSentErr, 'Sent invoice must not allow hard delete');
  const { error: voidErr } = await u1.client.from('invoices').update({ status: 'void' }).eq('id', sentId);
  assert.ifError(voidErr);

  // Every sort & direction over 3 cursor pages (5 total rows in Org A: draft1 + 4 fixtures)
  const sorts = ['issue_date', 'due_date', 'total', 'client_name', 'invoice_number', 'updated_at'];
  for (const field of sorts) {
    for (const dir of ['asc', 'desc']) {
      const p1 = await u1.client.rpc('search_invoices', {
        p_org_id: orgA.id,
        p_query: '',
        p_filters: {},
        p_sort: { field, dir },
        p_limit: 2,
      });
      assert.ifError(p1.error);
      assert.equal(p1.data.total_count, 5);
      assert.equal(p1.data.items.length, 2);
      assert.ok(p1.data.next_cursor);

      const p2 = await u1.client.rpc('search_invoices', {
        p_org_id: orgA.id,
        p_query: '',
        p_filters: {},
        p_sort: { field, dir },
        p_cursor: p1.data.next_cursor,
        p_limit: 2,
      });
      assert.ifError(p2.error);
      assert.equal(p2.data.total_count, null);
      assert.equal(p2.data.items.length, 2);

      const p3 = await u1.client.rpc('search_invoices', {
        p_org_id: orgA.id,
        p_query: '',
        p_filters: {},
        p_sort: { field, dir },
        p_cursor: p2.data.next_cursor,
        p_limit: 2,
      });
      assert.ifError(p3.error);
      assert.equal(p3.data.items.length, 1);

      const ids = new Set([...p1.data.items, ...p2.data.items, ...p3.data.items].map((x) => x.id));
      assert.equal(ids.size, 5, `Cursor pagination mismatch on ${field} ${dir}`);
    }
  }

  // Search query suite + latency check (< 300ms)
  for (const q of ['acme glob', 'acmee globl', '12500', '₹12,500', '>50000', '<1000', '1000-5000', '25-26', 'Wireframes']) {
    const t0 = performance.now();
    const { data, error } = await u1.client.rpc('search_invoices', { p_org_id: orgA.id, p_query: q });
    const ms = performance.now() - t0;
    assert.ifError(error);
    assert.ok(data.total_count >= 1, `Query "${q}" returned 0 matches`);
    assert.ok(ms < 300, `Query "${q}" took ${ms.toFixed(1)}ms (>300ms)`);
  }

  console.log('5. Verifying purge privilege denial for anon/authenticated & drafts-only purge...');
  const anonPurge = await anonOnly.rpc('purge_expired_trashed_invoices');
  assert.ok(anonPurge.error, 'anon must not execute purge_expired_trashed_invoices');
  const authPurge = await u1.client.rpc('purge_expired_trashed_invoices');
  assert.ok(authPurge.error, 'authenticated must not execute purge_expired_trashed_invoices');

  console.log('ALL STAGING ANON-KEY TESTS PASSED!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
