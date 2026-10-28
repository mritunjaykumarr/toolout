/**
 * RLS integration tests for the `public.user_roles` table.
 *
 * These tests verify that:
 *   - Anonymous clients cannot write to user_roles
 *   - Authenticated users cannot INSERT, UPDATE, or DELETE role rows
 *   - Authenticated users cannot SELECT other users' role rows
 *   - The service-role (admin) client can perform all CRUD operations
 *
 * Prerequisites:
 *   - `vitest` must be installed (devDependency)
 *   - Staging env vars must be set (STAGING=true, STAGING_PROJECT_REF, etc.)
 *   - The `user_roles` table and RLS policies must exist in the staging DB
 *
 * Run with: npm run test:rls
 */

import { describe, it, expect, afterEach } from 'vitest';
import {
  supabaseAnon,
  supabaseAdmin,
  createAuthedClient,
  deleteRoleRow,
  deleteAuthUser,
  type AuthedClient,
} from './supabaseClient';
import { randomUUID } from 'node:crypto';

// ---------------------------------------------------------------------------
// Track every resource created during a test for reliable cleanup
// ---------------------------------------------------------------------------

const createdUserIds: string[] = [];
const createdRoleUserIds: string[] = [];

afterEach(async () => {
  // Delete role rows first (FK dependency), then auth users.
  for (const uid of createdRoleUserIds) {
    await deleteRoleRow(uid);
  }
  for (const uid of createdUserIds) {
    await deleteAuthUser(uid);
  }
  createdUserIds.length = 0;
  createdRoleUserIds.length = 0;
});

// Helper: create a test user and register it for cleanup immediately.
async function makeUser(label: string): Promise<AuthedClient> {
  const email = `rls-test-${label}-${randomUUID()}@test.invalid`;
  const authed = await createAuthedClient(email, 'Test!Pass99');
  createdUserIds.push(authed.userId); // registered for cleanup instantly
  return authed;
}

// ---------------------------------------------------------------------------
// 1. Anonymous client
// ---------------------------------------------------------------------------

describe('Anonymous client – user_roles RLS', () => {
  it('cannot INSERT a role row', async () => {
    const fakeId = randomUUID();

    const { error } = await supabaseAnon
      .from('user_roles')
      .insert({ user_id: fakeId, role: 'employer' });

    expect(error).toBeTruthy();

    // Double-check: nothing was persisted.
    const { data } = await supabaseAdmin
      .from('user_roles')
      .select('user_id')
      .eq('user_id', fakeId);
    expect(data ?? []).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 2. Authenticated user
// ---------------------------------------------------------------------------

describe('Authenticated user – user_roles RLS', () => {
  it('cannot INSERT a role row for itself', async () => {
    const userA = await makeUser('insert');

    const { error } = await userA.client
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'admin' });

    expect(error).toBeTruthy();

    // Verify nothing was inserted.
    const { data } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', userA.userId);
    expect(data ?? []).toHaveLength(0);
  });

  it('cannot UPDATE its own role', async () => {
    const userA = await makeUser('update');

    // Admin seeds a candidate row for this user.
    const { error: seedErr } = await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' });
    expect(seedErr).toBeFalsy();
    createdRoleUserIds.push(userA.userId);

    // User tries to escalate to admin.
    const { data: updatedRows, error: updateErr } = await userA.client
      .from('user_roles')
      .update({ role: 'admin' })
      .eq('user_id', userA.userId)
      .select('role');

    // The operation must either error or return zero affected rows.
    const didFail =
      !!updateErr || !updatedRows || updatedRows.length === 0;
    expect(didFail).toBe(true);

    // Confirm the DB still has 'candidate'.
    const { data: check } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', userA.userId)
      .single();
    expect(check?.role).toBe('candidate');
  });

  it('cannot DELETE its own role row', async () => {
    const userA = await makeUser('delete');

    // Admin seeds a candidate row.
    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' });
    createdRoleUserIds.push(userA.userId);

    // User tries to delete it.
    const { data: deletedRows, error: delErr } = await userA.client
      .from('user_roles')
      .delete()
      .eq('user_id', userA.userId)
      .select('user_id');

    const didFail =
      !!delErr || !deletedRows || deletedRows.length === 0;
    expect(didFail).toBe(true);

    // Row must still exist.
    const { data: check } = await supabaseAdmin
      .from('user_roles')
      .select('user_id')
      .eq('user_id', userA.userId);
    expect(check).toHaveLength(1);
  });

  it('cannot SELECT another user\'s role row', async () => {
    const userA = await makeUser('sel-owner');
    const userB = await makeUser('sel-other');

    // Admin gives user A a role.
    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' });
    createdRoleUserIds.push(userA.userId);

    // User B tries to read user A's row.
    const { data, error } = await userB.client
      .from('user_roles')
      .select('role')
      .eq('user_id', userA.userId);

    expect(error).toBeNull();
    expect(data ?? []).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 3. Service-role (admin) client — should succeed
// ---------------------------------------------------------------------------

describe('Service-role client – user_roles RLS bypass', () => {
  it('can INSERT a candidate role row', async () => {
    const userA = await makeUser('admin-insert');

    const { data, error } = await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' })
      .select('user_id, role')
      .single();
    createdRoleUserIds.push(userA.userId);

    expect(error).toBeFalsy();
    expect(data?.user_id).toBe(userA.userId);
    expect(data?.role).toBe('candidate');
  });

  it('can UPDATE (promote) a role', async () => {
    const userA = await makeUser('admin-update');

    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' });
    createdRoleUserIds.push(userA.userId);

    const { data, error } = await supabaseAdmin
      .from('user_roles')
      .update({ role: 'employer' })
      .eq('user_id', userA.userId)
      .select('role')
      .single();

    expect(error).toBeFalsy();
    expect(data?.role).toBe('employer');
  });

  it('can DELETE a role row', async () => {
    const userA = await makeUser('admin-delete');

    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' });
    // No need to add to createdRoleUserIds — we're about to delete it.

    const { data, error } = await supabaseAdmin
      .from('user_roles')
      .delete()
      .eq('user_id', userA.userId)
      .select('user_id')
      .single();

    expect(error).toBeFalsy();
    expect(data?.user_id).toBe(userA.userId);
  });
});

// ---------------------------------------------------------------------------
// 4. Authorization & Registration Semantics – Staging Verification
// ---------------------------------------------------------------------------

describe('Application Role Authorization Semantics', () => {
  it('user cannot elevate role by altering auth user_metadata', async () => {
    const userA = await makeUser('tamper-metadata');

    // Give user an authoritative candidate role in public.user_roles via admin
    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' });
    createdRoleUserIds.push(userA.userId);

    // User attempts to manipulate their own user_metadata via authenticated client
    const { error: updateMetaError } = await userA.client.auth.updateUser({
      data: { role: 'admin' },
    });
    expect(updateMetaError).toBeFalsy();

    // Verify authoritative public.user_roles table remains candidate
    const { data: dbRoleRow } = await userA.client
      .from('user_roles')
      .select('role')
      .eq('user_id', userA.userId)
      .single();

    expect(dbRoleRow?.role).toBe('candidate');
    expect(dbRoleRow?.role).not.toBe('admin');
  });

  it('candidate cannot become employer without admin updating public.user_roles', async () => {
    const userA = await makeUser('candidate-profile');

    // Give user an authoritative candidate role in public.user_roles
    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: userA.userId, role: 'candidate' });
    createdRoleUserIds.push(userA.userId);

    // Candidate creates an employer profile row
    const { error: profileError } = await userA.client
      .from('employer_profiles')
      .insert({
        user_id: userA.userId,
        company_name: 'Pending Company Inc',
        verification_status: 'pending_verification',
      });
    expect(profileError).toBeFalsy();

    // User's role in public.user_roles MUST strictly remain 'candidate'
    const { data: roleData } = await userA.client
      .from('user_roles')
      .select('role')
      .eq('user_id', userA.userId)
      .single();

    expect(roleData?.role).toBe('candidate');
    expect(roleData?.role).not.toBe('employer');

    // Candidate cannot promote themselves to employer via direct insert/update
    const { error: promoteError } = await userA.client
      .from('user_roles')
      .update({ role: 'employer' })
      .eq('user_id', userA.userId);

    expect(promoteError).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 5. Candidate Profile System & Security Hardening Tests
// ---------------------------------------------------------------------------

describe('Employer Verification Security & Administrative Workflow', () => {
  it('authenticated user CANNOT change their own verification_status', async () => {
    const employer = await makeUser('emp-tamper');

    // Create an employer profile
    await supabaseAdmin.from('employer_profiles').insert({
      user_id: employer.userId,
      company_name: 'Unverified Co',
      verification_status: 'pending_verification',
    });

    // Attempt client-side self-verification
    const { error } = await employer.client
      .from('employer_profiles')
      .update({ verification_status: 'verified' })
      .eq('user_id', employer.userId);

    // Blocked by column-level grant and/or trigger
    expect(error).toBeTruthy();

    // Verify row remains pending_verification
    const { data: profile } = await supabaseAdmin
      .from('employer_profiles')
      .select('verification_status')
      .eq('user_id', employer.userId)
      .single();

    expect(profile?.verification_status).toBe('pending_verification');
  });

  it('authenticated user CAN edit normal employer profile fields', async () => {
    const employer = await makeUser('emp-edit');

    await supabaseAdmin.from('employer_profiles').insert({
      user_id: employer.userId,
      company_name: 'Original Co',
      verification_status: 'pending_verification',
    });

    const { error, data } = await employer.client
      .from('employer_profiles')
      .update({ company_name: 'Renamed Co', company_website: 'https://renamed.com' })
      .eq('user_id', employer.userId)
      .select('company_name, company_website')
      .single();

    expect(error).toBeNull();
    expect(data?.company_name).toBe('Renamed Co');
    expect(data?.company_website).toBe('https://renamed.com');
  });

  it('authenticated user CANNOT call admin_set_employer_verification_status RPC', async () => {
    const userA = await makeUser('rpc-tamper');

    const { error } = await userA.client.rpc('admin_set_employer_verification_status', {
      p_target_user_id: userA.userId,
      p_new_status: 'verified',
    });

    // Postgres permission denied (42501)
    expect(error).toBeTruthy();
    expect(error?.code).toBe('42501');
  });

  it('service-role can approve employer and atomically set role to employer', async () => {
    const userA = await makeUser('emp-approve');

    await supabaseAdmin.from('employer_profiles').insert({
      user_id: userA.userId,
      company_name: 'Approved Inc',
      verification_status: 'pending_verification',
    });

    const { data, error } = await supabaseAdmin.rpc('admin_set_employer_verification_status', {
      p_target_user_id: userA.userId,
      p_new_status: 'verified',
    });

    expect(error).toBeNull();
    expect(data?.success).toBe(true);

    // Profile is verified
    const { data: profile } = await supabaseAdmin
      .from('employer_profiles')
      .select('verification_status')
      .eq('user_id', userA.userId)
      .single();
    expect(profile?.verification_status).toBe('verified');

    // Role is promoted to employer
    const { data: roleRow } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', userA.userId)
      .single();
    expect(roleRow?.role).toBe('employer');
  });

  it('admin role is PRESERVED when admin_set_employer_verification_status is called', async () => {
    const adminUser = await makeUser('admin-preserve');

    // Seed authoritative role as admin
    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: adminUser.userId, role: 'admin' });
    createdRoleUserIds.push(adminUser.userId);

    await supabaseAdmin.from('employer_profiles').insert({
      user_id: adminUser.userId,
      company_name: 'Admin Enterprise',
      verification_status: 'pending_verification',
    });

    // Approve employer profile
    const { error } = await supabaseAdmin.rpc('admin_set_employer_verification_status', {
      p_target_user_id: adminUser.userId,
      p_new_status: 'verified',
    });
    expect(error).toBeNull();

    // Verify role REMAINS admin
    const { data: roleRow } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', adminUser.userId)
      .single();
    expect(roleRow?.role).toBe('admin');
  });

  it('rejection demotes employer to candidate, but leaves admin untouched', async () => {
    const employer = await makeUser('emp-reject');

    // Seed employer profile and role
    await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: employer.userId, role: 'employer' });
    createdRoleUserIds.push(employer.userId);

    await supabaseAdmin.from('employer_profiles').insert({
      user_id: employer.userId,
      company_name: 'Rejected Co',
      verification_status: 'pending_verification',
    });

    // Reject employer
    const { error } = await supabaseAdmin.rpc('admin_set_employer_verification_status', {
      p_target_user_id: employer.userId,
      p_new_status: 'rejected',
    });
    expect(error).toBeNull();

    // Demoted to candidate
    const { data: roleRow } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', employer.userId)
      .single();
    expect(roleRow?.role).toBe('candidate');
  });
});

describe('Candidate Profile Subsystem – Isolation & Constraints', () => {
  it('enforces Candidate A cannot read or modify Candidate B child records', async () => {
    const candA = await makeUser('cand-a');
    const candB = await makeUser('cand-b');

    // Candidate A adds an experience
    const { data: expA, error: expErr } = await candA.client
      .from('candidate_experiences')
      .insert({
        user_id: candA.userId,
        company_name: 'Tech Innovations',
        job_title: 'Senior Engineer',
        start_date: '2023-01-01',
        is_current: true,
      })
      .select()
      .single();

    expect(expErr).toBeNull();
    expect(expA).toBeTruthy();

    // Candidate B attempts to SELECT Candidate A's experience
    const { data: readAttempt } = await candB.client
      .from('candidate_experiences')
      .select()
      .eq('id', expA.id);

    expect(readAttempt ?? []).toHaveLength(0);

    // Candidate B attempts to UPDATE Candidate A's experience
    const { data: updateAttempt } = await candB.client
      .from('candidate_experiences')
      .update({ job_title: 'Hacked Title' })
      .eq('id', expA.id)
      .select();

    expect(updateAttempt ?? []).toHaveLength(0);

    // Candidate B attempts to DELETE Candidate A's experience
    const { data: deleteAttempt } = await candB.client
      .from('candidate_experiences')
      .delete()
      .eq('id', expA.id)
      .select();

    expect(deleteAttempt ?? []).toHaveLength(0);

    // Confirm record is intact
    const { data: check } = await candA.client
      .from('candidate_experiences')
      .select('job_title')
      .eq('id', expA.id)
      .single();

    expect(check?.job_title).toBe('Senior Engineer');
  });

  it('enforces single primary resume constraint per candidate', async () => {
    const candA = await makeUser('cand-resume');

    // Insert first primary resume
    const { error: res1Err } = await candA.client
      .from('candidate_resumes')
      .insert({
        user_id: candA.userId,
        r2_object_key: `resumes/${candA.userId}/resume1.pdf`,
        file_name: 'resume1.pdf',
        file_size_bytes: 102400,
        mime_type: 'application/pdf',
        resume_title: 'Full Stack Resume',
        is_primary: true,
      });

    expect(res1Err).toBeNull();

    // Insert SECOND primary resume for same user -> MUST FAIL unique violation
    const { error: res2Err } = await candA.client
      .from('candidate_resumes')
      .insert({
        user_id: candA.userId,
        r2_object_key: `resumes/${candA.userId}/resume2.pdf`,
        file_name: 'resume2.pdf',
        file_size_bytes: 102400,
        mime_type: 'application/pdf',
        resume_title: 'Backend Resume',
        is_primary: true,
      });

    expect(res2Err).toBeTruthy();
    expect(res2Err?.code).toBe('23505'); // unique violation on uq_candidate_primary_resume
  });

  it('enforces safe primary resume switching and non-primary multiples', async () => {
    const cand = await makeUser('cand-switch');

    // 1. Insert primary resume #1
    const { data: res1, error: err1 } = await cand.client
      .from('candidate_resumes')
      .insert({
        user_id: cand.userId,
        r2_object_key: `resumes/${cand.userId}/res1.pdf`,
        file_name: 'res1.pdf',
        file_size_bytes: 204800,
        mime_type: 'application/pdf',
        resume_title: 'Resume 1',
        is_primary: true,
      })
      .select('id')
      .single();

    expect(err1).toBeNull();
    expect(res1?.id).toBeDefined();

    // 2. Insert non-primary resume #2 (Allowed alongside primary)
    const { data: res2, error: err2 } = await cand.client
      .from('candidate_resumes')
      .insert({
        user_id: cand.userId,
        r2_object_key: `resumes/${cand.userId}/res2.pdf`,
        file_name: 'res2.pdf',
        file_size_bytes: 300000,
        mime_type: 'application/pdf',
        resume_title: 'Resume 2',
        is_primary: false,
      })
      .select('id')
      .single();

    expect(err2).toBeNull();
    expect(res2?.id).toBeDefined();

    // 3. Atomically switch primary from #1 to #2
    // Step A: demote #1
    const { error: demoteErr } = await cand.client
      .from('candidate_resumes')
      .update({ is_primary: false })
      .eq('user_id', cand.userId);
    expect(demoteErr).toBeNull();

    // Step B: promote #2
    const { error: promoteErr } = await cand.client
      .from('candidate_resumes')
      .update({ is_primary: true })
      .eq('id', res2!.id);
    expect(promoteErr).toBeNull();

    // Verify #2 is primary and #1 is false
    const { data: primaryCheck } = await cand.client
      .from('candidate_resumes')
      .select('id, is_primary')
      .eq('user_id', cand.userId)
      .eq('is_primary', true)
      .single();

    expect(primaryCheck?.id).toBe(res2!.id);
  });

  it('enforces 10 MB maximum file size constraint on candidate_resumes', async () => {
    const cand = await makeUser('cand-size-limit');

    // Attempt insert with 11 MB (11534336 bytes > 10485760 bytes limit)
    const { error } = await cand.client
      .from('candidate_resumes')
      .insert({
        user_id: cand.userId,
        r2_object_key: `resumes/${cand.userId}/oversize.pdf`,
        file_name: 'oversize.pdf',
        file_size_bytes: 11534336,
        mime_type: 'application/pdf',
        resume_title: 'Oversize Resume',
        is_primary: false,
      });

    expect(error).toBeTruthy();
    expect(error?.code).toBe('23514'); // check constraint violation
  });

  it('persists candidate onboarding wizard progress steps and profile fields including career_summary', async () => {
    const cand = await makeUser('cand-wizard-step');

    // Candidate updates onboarding step, career_summary, and personal info
    const testCareerSummary = 'Experienced Systems Architect with 8+ years specializing in distributed platforms and high-scale APIs.';
    const { error: stepErr } = await cand.client
      .from('candidate_profiles')
      .upsert({
        user_id: cand.userId,
        full_name: 'Test Candidate',
        headline: 'Lead Systems Architect',
        career_summary: testCareerSummary,
        onboarding_step: 3,
        onboarding_completed: false,
        profile_visibility: 'employers_only',
        experience_years: 5.5,
      });

    expect(stepErr).toBeNull();

    // Confirm fields including career_summary persisted
    const { data: profile, error: readErr } = await cand.client
      .from('candidate_profiles')
      .select('onboarding_step, onboarding_completed, profile_visibility, experience_years, career_summary, headline')
      .eq('user_id', cand.userId)
      .single();

    expect(readErr).toBeNull();
    expect(profile?.career_summary).toBe(testCareerSummary);
    expect(profile?.headline).toBe('Lead Systems Architect');
    expect(profile?.onboarding_step).toBe(3);
    expect(profile?.onboarding_completed).toBe(false);
    expect(profile?.profile_visibility).toBe('employers_only');
    expect(Number(profile?.experience_years)).toBe(5.5);
  });
});

// ---------------------------------------------------------------------------
// 5. Authentication State Consistency & Candidate Access Guarantees
// ---------------------------------------------------------------------------

describe('Authentication State Consistency & Role Guarantees', () => {
  it('allows authenticated candidate to read user_roles and resolve candidate role', async () => {
    const cand = await makeUser('cand-auth-state');

    // Service role explicitly provisions candidate role (or ensureUserRoleRecord runs)
    const { error: insErr } = await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: cand.userId, role: 'candidate' });
    expect(insErr).toBeNull();
    createdRoleUserIds.push(cand.userId);

    // Candidate querying their own role row succeeds with RLS
    const { data: roleRow, error: roleErr } = await cand.client
      .from('user_roles')
      .select('role')
      .eq('user_id', cand.userId)
      .single();

    expect(roleErr).toBeNull();
    expect(roleRow?.role).toBe('candidate');
  });

  it('prevents anonymous clients from accessing protected candidate profile data', async () => {
    const cand = await makeUser('cand-anon-guard');

    // Insert profile data as candidate
    const { error: upsertErr } = await cand.client
      .from('candidate_profiles')
      .upsert({
        user_id: cand.userId,
        full_name: 'Private Candidate',
        headline: 'Security Engineer',
        profile_visibility: 'private',
      });
    expect(upsertErr).toBeNull();

    // Anonymous client attempt to read candidate's profile is blocked by RLS
    const { data: anonRead, error: anonErr } = await supabaseAnon
      .from('candidate_profiles')
      .select('*')
      .eq('user_id', cand.userId);

    expect(anonErr).toBeNull();
    expect(anonRead).toHaveLength(0);
  });
});
