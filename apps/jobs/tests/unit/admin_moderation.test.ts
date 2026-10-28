import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

describe("Admin Moderation & Employer Verifications Integration", () => {
  it("verifies that admin can read employer profiles in staging", async () => {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);

    const { data, error } = await sb
      .from("employer_profiles")
      .select("user_id, company_name, verification_status");

    expect(error).toBeNull();
    expect(data).toBeDefined();
    expect(data!.length).toBeGreaterThan(0);
  });

  it("verifies admin RPC can verify and suspend employer without dropping admin roles", async () => {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const targetUserId = "03c7347a-6619-4cb6-807c-9d292945f0c5";

    // 1. Verify employer
    const { data: verifyRes, error: verifyErr } = await sb.rpc(
      "admin_set_employer_verification_status",
      {
        p_target_user_id: targetUserId,
        p_new_status: "verified",
      }
    );

    expect(verifyErr).toBeNull();
    expect(verifyRes.success).toBe(true);
    expect(verifyRes.new_status).toBe("verified");
    // Invariant: admin role is preserved
    expect(verifyRes.current_role).toBe("admin");

    // 2. Suspend employer (sets verification_status to rejected)
    const { data: suspendRes, error: suspendErr } = await sb.rpc(
      "admin_set_employer_verification_status",
      {
        p_target_user_id: targetUserId,
        p_new_status: "rejected",
      }
    );

    expect(suspendErr).toBeNull();
    expect(suspendRes.success).toBe(true);
    expect(suspendRes.new_status).toBe("rejected");
    expect(suspendRes.current_role).toBe("admin");

    // Revert back to verified so user can use the desk
    await sb.rpc("admin_set_employer_verification_status", {
      p_target_user_id: targetUserId,
      p_new_status: "verified",
    });
  });

  it("resolves employer contact email from auth admin client", async () => {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const targetUserId = "03c7347a-6619-4cb6-807c-9d292945f0c5";

    const { data, error } = await sb.auth.admin.getUserById(targetUserId);
    expect(error).toBeNull();
    expect(data.user?.email).toBe("me@mritify.online");
  });
});

