/**
 * Supabase client helpers for RLS integration tests.
 *
 * Safety invariants:
 *   - Tests only run when STAGING=true
 *   - NEXT_PUBLIC_SUPABASE_URL hostname must contain the exact STAGING_PROJECT_REF
 *   - The service-role key is never exposed to browser bundles (these are Node-only tests)
 *   - Each authenticated test user gets an isolated SupabaseClient
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// ---------------------------------------------------------------------------
// Environment helpers
// ---------------------------------------------------------------------------

function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) {
    throw new Error(`[RLS-tests] Missing required env var: ${name}`);
  }
  return val;
}

// ---------------------------------------------------------------------------
// Staging guard — runs at module load time
// ---------------------------------------------------------------------------

if (process.env.STAGING !== 'true') {
  throw new Error(
    '[RLS-tests] Refusing to run: STAGING env var must be "true".'
  );
}

const SUPABASE_URL = requireEnv('NEXT_PUBLIC_SUPABASE_URL');
// The app uses PUBLISHABLE_KEY; fall back to ANON_KEY for compatibility.
const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const SERVICE_ROLE_KEY = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
const STAGING_REF = requireEnv('STAGING_PROJECT_REF');

// Parse URL and verify the hostname contains the exact staging project ref.
let hostname: string;
try {
  hostname = new URL(SUPABASE_URL).hostname; // e.g. "abcref.supabase.co"
} catch {
  throw new Error(
    `[RLS-tests] Could not parse NEXT_PUBLIC_SUPABASE_URL: ${SUPABASE_URL}`
  );
}

// The hostname for a Supabase project is "<ref>.supabase.co".
// We split on "." and check the first segment matches exactly.
const hostRef = hostname.split('.')[0];
if (hostRef !== STAGING_REF) {
  throw new Error(
    `[RLS-tests] URL project ref "${hostRef}" does not match ` +
      `STAGING_PROJECT_REF "${STAGING_REF}". Aborting to protect production.`
  );
}

// ---------------------------------------------------------------------------
// 1. Anonymous client (uses the public anon key, no session)
// ---------------------------------------------------------------------------

export const supabaseAnon: SupabaseClient = createClient(SUPABASE_URL, ANON_KEY);

// ---------------------------------------------------------------------------
// 2. Service-role (admin) client — bypasses RLS
// ---------------------------------------------------------------------------

export const supabaseAdmin: SupabaseClient = createClient(
  SUPABASE_URL,
  SERVICE_ROLE_KEY
);

// ---------------------------------------------------------------------------
// 3. Authenticated-user client factory
//
//    Creates a real Auth user via the admin API, signs in with password to
//    obtain a session, then creates an *isolated* client whose Authorization
//    header carries that user's JWT.
//
//    Returns { client, userId } so tests can track & clean up the user.
// ---------------------------------------------------------------------------

export interface AuthedClient {
  client: SupabaseClient;
  userId: string;
}

export async function createAuthedClient(
  email: string,
  password: string
): Promise<AuthedClient> {
  // --- Step 1: create the user via admin API (email auto-confirmed) --------
  const { data: created, error: createErr } =
    await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (createErr || !created?.user?.id) {
    throw new Error(
      `[RLS-tests] admin.createUser failed for ${email}: ${createErr?.message ?? 'no user returned'}`
    );
  }

  const userId = created.user.id;

  // --- Step 2: sign in with a *throwaway* client to get tokens -------------
  const tempClient = createClient(SUPABASE_URL, ANON_KEY);
  const { data: signInData, error: signInErr } =
    await tempClient.auth.signInWithPassword({ email, password });

  if (signInErr || !signInData.session) {
    // Clean up the user we just created before throwing.
    await supabaseAdmin.auth.admin.deleteUser(userId).catch(() => {});
    throw new Error(
      `[RLS-tests] signInWithPassword failed for ${email}: ${signInErr?.message ?? 'no session returned'}`
    );
  }

  // --- Step 3: create the real isolated client and set its session ----------
  const userClient = createClient(SUPABASE_URL, ANON_KEY);
  const { error: sessionErr } = await userClient.auth.setSession({
    access_token: signInData.session.access_token,
    refresh_token: signInData.session.refresh_token,
  });

  if (sessionErr) {
    await supabaseAdmin.auth.admin.deleteUser(userId).catch(() => {});
    throw new Error(
      `[RLS-tests] setSession failed for ${email}: ${sessionErr.message}`
    );
  }

  return { client: userClient, userId };
}

// ---------------------------------------------------------------------------
// 4. Cleanup helpers (swallow errors — resource may already be gone)
// ---------------------------------------------------------------------------

export async function deleteRoleRow(userId: string): Promise<void> {
  try {
    await supabaseAdmin
      .from('user_roles')
      .delete()
      .eq('user_id', userId);
  } catch {
    // Swallow — row may already be gone.
  }
}

export async function deleteAuthUser(userId: string): Promise<void> {
  await supabaseAdmin.auth.admin.deleteUser(userId).catch(() => {});
}
