// Scheduled Supabase Edge Function to purge 30-day expired draft invoices
// and remove associated attachment objects via the Supabase Storage API.
// Schedule daily via Supabase Cron / pg_cron -> Edge Function HTTP POST with service_role key.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: 'Missing Supabase env vars' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await admin.rpc('purge_expired_trashed_invoices');
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const storagePaths: string[] = Array.isArray(data?.storage_paths) ? data.storage_paths : [];
  let removedFiles = 0;

  if (storagePaths.length > 0) {
    // Delete in batches of 100 via Storage API
    for (let i = 0; i < storagePaths.length; i += 100) {
      const batch = storagePaths.slice(i, i + 100);
      const { error: rmErr } = await admin.storage.from('invoice-attachments').remove(batch);
      if (!rmErr) removedFiles += batch.length;
    }
  }

  return new Response(
    JSON.stringify({
      deleted_count: data?.deleted_count ?? 0,
      removed_storage_files: removedFiles,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
});
