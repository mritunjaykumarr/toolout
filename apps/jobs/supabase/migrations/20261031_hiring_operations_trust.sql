-- Migration: 20261031_hiring_operations_trust.sql
-- Description: Phase 3 Hiring Operations, Trust & Moderation System, Audit Logs, Job Reports, and In-App Notifications

-- 1. Update job_applications status constraint to support full hiring workflow
ALTER TABLE public.job_applications DROP CONSTRAINT IF EXISTS job_applications_status_check;
ALTER TABLE public.job_applications ADD CONSTRAINT job_applications_status_check 
  CHECK (status IN ('submitted', 'reviewing', 'shortlisted', 'interview', 'rejected', 'hired', 'withdrawn', 'external_clicked'));

-- 2. Add hiring_notes column to job_applications
ALTER TABLE public.job_applications ADD COLUMN IF NOT EXISTS hiring_notes TEXT;

-- 3. Create Audit Logs table for moderation & administrative tracking
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Audit logs RLS policies
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.audit_logs;
CREATE POLICY "Admins can view all audit logs" ON public.audit_logs
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role = 'admin'
        )
    );

DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users can insert audit logs" ON public.audit_logs
    FOR INSERT TO authenticated
    WITH CHECK (actor_id = auth.uid() OR actor_id IS NULL);

-- 4. Create Job Reports table (candidate fake/stale job reporting)
CREATE TABLE IF NOT EXISTS public.job_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    reporter_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    reason TEXT NOT NULL,
    details TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
    action_taken TEXT,
    resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.job_reports ENABLE ROW LEVEL SECURITY;

-- Job Reports RLS
DROP POLICY IF EXISTS "Candidates can insert reports" ON public.job_reports;
CREATE POLICY "Candidates can insert reports" ON public.job_reports
    FOR INSERT TO authenticated
    WITH CHECK (reporter_user_id = auth.uid() OR reporter_user_id IS NULL);

DROP POLICY IF EXISTS "Reporters can view their own reports" ON public.job_reports;
CREATE POLICY "Reporters can view their own reports" ON public.job_reports
    FOR SELECT TO authenticated
    USING (
        reporter_user_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role = 'admin'
        )
    );

DROP POLICY IF EXISTS "Admins can update reports" ON public.job_reports;
CREATE POLICY "Admins can update reports" ON public.job_reports
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_roles
            WHERE user_roles.user_id = auth.uid()
            AND user_roles.role = 'admin'
        )
    );

-- 5. Create In-App Notifications table
CREATE TABLE IF NOT EXISTS public.in_app_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link_url TEXT,
    type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'application_status', 'employer_action', 'moderation', 'alert')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.in_app_notifications ENABLE ROW LEVEL SECURITY;

-- Notifications RLS
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.in_app_notifications;
CREATE POLICY "Users can view their own notifications" ON public.in_app_notifications
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update their own notifications" ON public.in_app_notifications;
CREATE POLICY "Users can update their own notifications" ON public.in_app_notifications
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Allow authenticated services/actions to insert notifications for users
DROP POLICY IF EXISTS "Authenticated can insert notifications" ON public.in_app_notifications;
CREATE POLICY "Authenticated can insert notifications" ON public.in_app_notifications
    FOR INSERT TO authenticated
    WITH CHECK (TRUE);

-- 6. Indexes for high performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target ON public.audit_logs(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_job_reports_job ON public.job_reports(job_id);
CREATE INDEX IF NOT EXISTS idx_job_reports_status ON public.job_reports(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.in_app_notifications(user_id, is_read);

