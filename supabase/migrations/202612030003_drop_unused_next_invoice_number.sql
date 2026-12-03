-- ============================================================================
-- Migration 003: Remove unused legacy next_invoice_number RPC
-- The app allocates sequential invoice numbers exclusively inside
-- public.finalize_invoice() via internal public.allocate_invoice_number().
-- ============================================================================

drop function if exists public.next_invoice_number(uuid, date);
