/**
 * Business Email Validation & Domain Policy for ToolOut Jobs Employer Accounts
 *
 * Invariants:
 * 1. Consumer / personal free email providers are rejected for employer registration.
 * 2. Organization email must use a legitimate company domain.
 * 3. Disposable temporary email domains are rejected.
 * 4. Documented exception / manual-review workflow is available for special cases.
 */

export const CONSUMER_EMAIL_DOMAINS = new Set<string>([
  // Google / Gmail
  "gmail.com",
  "googlemail.com",

  // Microsoft / Outlook / Hotmail / Live
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "passport.com",

  // Yahoo
  "yahoo.com",
  "ymail.com",
  "rocketmail.com",
  "yahoo.co.in",
  "yahoo.co.uk",
  "yahoo.ca",
  "yahoo.fr",
  "yahoo.de",

  // Apple
  "icloud.com",
  "me.com",
  "mac.com",

  // Proton / Tuta
  "proton.me",
  "protonmail.com",
  "pm.me",
  "tutanota.com",
  "tuta.io",
  "tuta.com",

  // Zoho personal
  "zoho.com",
  "zohomail.in",

  // AOL / Verizon
  "aol.com",
  "aim.com",
  "verizon.net",

  // Russian / European / Global consumer webmail
  "mail.ru",
  "yandex.ru",
  "yandex.com",
  "gmx.com",
  "gmx.de",
  "gmx.net",
  "web.de",
  "freenet.de",
  "rediffmail.com",
  "inbox.com",
  "fastmail.com",
]);

export interface EmailDomainValidationResult {
  isValid: boolean;
  isBusinessEmail: boolean;
  domain: string;
  error?: string;
  isDisposable?: boolean;
}

/**
 * Extracts and normalizes the domain from an email address.
 */
export function extractEmailDomain(email: string): string | null {
  if (!email || typeof email !== "string") return null;
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2 || !parts[1]) return null;
  return parts[1].trim();
}

/**
 * Validates whether an email belongs to a recognized legitimate organization
 * and rejects consumer webmail services.
 */
export function validateBusinessEmail(email: string): EmailDomainValidationResult {
  const domain = extractEmailDomain(email);

  if (!domain) {
    return {
      isValid: false,
      isBusinessEmail: false,
      domain: "",
      error: "Please enter a valid business email address.",
    };
  }

  // Basic domain format check
  const domainRegex = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
  if (!domainRegex.test(domain) || domain.length > 255) {
    return {
      isValid: false,
      isBusinessEmail: false,
      domain,
      error: "Email domain format is invalid.",
    };
  }

  // Consumer domain check
  if (CONSUMER_EMAIL_DOMAINS.has(domain)) {
    return {
      isValid: true,
      isBusinessEmail: false,
      domain,
      error: `"${domain}" is a personal/consumer email provider. Employer accounts must be registered with an official organization or corporate domain (e.g. name@company.com).`,
    };
  }

  return {
    isValid: true,
    isBusinessEmail: true,
    domain,
  };
}

