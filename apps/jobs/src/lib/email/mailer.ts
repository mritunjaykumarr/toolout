import type { Transporter } from "nodemailer";
import nodemailer from "nodemailer";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  const host = process.env.SMTP_HOST || "mail.smtp2go.com";
  const port = parseInt(process.env.SMTP_PORT || "2525", 10);
  const user = process.env.SMTP_USER || process.env.SMTP_USERNAME;
  const pass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;

  if (!user || !pass) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[Mailer] SMTP credentials not set (SMTP_USER / SMTP_PASSWORD). Email will log in console.");
    }
    return null;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }

  return cachedTransporter;
}

/**
 * Universal email sender.
 * Gracefully degrades to console log if SMTP is not configured in local environment,
 * preventing transactional flows from breaking during offline tests.
 */
export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }> {
  const from = process.env.SMTP_FROM || '"ToolOut Jobs" <support@toolout.online>';

  const transporter = getTransporter();

  if (!transporter) {
    console.log(`[Mailer Mock Notification]
To: ${payload.to}
Subject: ${payload.subject}
Content: ${payload.text || payload.html.replace(/<[^>]+>/g, " ")}`);
    return { success: true };
  }

  try {
    await transporter.sendMail({
      from,
      to: payload.to,
      subject: payload.subject,
      text: payload.text || payload.html.replace(/<[^>]+>/g, " "),
      html: payload.html,
    });
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("[Mailer] Failed to send email:", errorMsg);
    return { success: false, error: errorMsg };
  }
}

// ==========================================
// Phase 08 Email Templates
// ==========================================

export async function sendApplicationReceivedEmail(params: {
  candidateEmail: string;
  candidateName: string;
  jobTitle: string;
  companyName: string;
  applicationId: string;
}) {
  const portalUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://jobs.toolout.online").replace(/\/$/, "");

  return sendEmail({
    to: params.candidateEmail,
    subject: `Application Submitted: ${params.jobTitle} at ${params.companyName}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0;">
        <div style="margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px;">
          <h2 style="margin: 0; color: #1c5fd6;">ToolOut Jobs</h2>
        </div>
        <p style="font-size: 16px; line-height: 1.5;">Hi <strong>${params.candidateName}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #475569;">
          Your application for <strong>${params.jobTitle}</strong> at <strong>${params.companyName}</strong> has been successfully submitted!
        </p>
        <div style="background: #f8fafc; border-left: 4px solid #1c5fd6; padding: 12px 16px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; font-size: 14px; color: #64748b;">Application ID:</p>
          <p style="margin: 4px 0 0 0; font-family: monospace; font-size: 14px; font-weight: 600; color: #0f172a;">${params.applicationId}</p>
        </div>
        <p style="font-size: 14px; color: #475569;">
          The hiring team has received your profile and resume. You can track all your submissions directly on your Candidate Dashboard.
        </p>
        <div style="margin: 28px 0;">
          <a href="${portalUrl}/candidate/applications" style="background: #1c5fd6; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; display: inline-block;">
            View My Applications
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">
          Sent by ToolOut Jobs • https://jobs.toolout.online
        </p>
      </div>
    `,
  });
}

export async function sendNewApplicantNotificationEmail(params: {
  employerEmail: string;
  employerName: string;
  candidateName: string;
  jobTitle: string;
  jobId: string;
}) {
  const portalUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://jobs.toolout.online").replace(/\/$/, "");

  return sendEmail({
    to: params.employerEmail,
    subject: `New Applicant for ${params.jobTitle} — ${params.candidateName}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0;">
        <div style="margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px;">
          <h2 style="margin: 0; color: #1c5fd6;">ToolOut Jobs — Hiring Desk</h2>
        </div>
        <p style="font-size: 16px; line-height: 1.5;">Hello <strong>${params.employerName}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #475569;">
          A new candidate (<strong>${params.candidateName}</strong>) has just applied for your vacancy: <strong>${params.jobTitle}</strong>.
        </p>
        <div style="margin: 28px 0;">
          <a href="${portalUrl}/employer/jobs/${params.jobId}/applicants" style="background: #1c5fd6; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; display: inline-block;">
            Review Applicant & Resume
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">
          Sent by ToolOut Jobs • https://jobs.toolout.online
        </p>
      </div>
    `,
  });
}

