const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  if (!SUPABASE_URL || !SERVICE_KEY) {
    console.error("Missing env vars: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    return;
  }

  const sb = createClient(SUPABASE_URL, SERVICE_KEY);

  const { data: users, error: uErr } = await sb.auth.admin.listUsers();
  if (uErr) {
    console.error("User list error:", uErr);
    return;
  }

  console.log("=== USERS IN AUTH (" + users.users.length + ") ===");
  users.users.forEach((u) => {
    console.log(`- ID: ${u.id}`);
    console.log(`  Email: ${u.email} (confirmed: ${Boolean(u.email_confirmed_at)})`);
    console.log(`  Metadata: role=${u.user_metadata?.role}, requested_role=${u.user_metadata?.requested_role}, company=${u.user_metadata?.company_name}`);
  });

  const { data: roles } = await sb.from("user_roles").select("*");
  console.log("\n=== PUBLIC.USER_ROLES ===");
  console.log(roles);

  const { data: employers } = await sb.from("employer_profiles").select("user_id, company_name, verification_status");
  console.log("\n=== PUBLIC.EMPLOYER_PROFILES ===");
  console.log(employers);
}

main().catch(console.error);

