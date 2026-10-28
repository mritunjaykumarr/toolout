import { describe, it, expect } from "vitest";
import { validateBusinessEmail, extractEmailDomain, CONSUMER_EMAIL_DOMAINS } from "@/lib/auth/emailPolicy";

describe("Employer Business Email Policy & Domain Validation", () => {
  it("extracts and normalizes domain from email addresses", () => {
    expect(extractEmailDomain("recruiter@acme.corp")).toBe("acme.corp");
    expect(extractEmailDomain("Recruiter@ACME.CORP")).toBe("acme.corp");
    expect(extractEmailDomain("  user@sub.domain.co.in  ")).toBe("sub.domain.co.in");
    expect(extractEmailDomain("invalid-email")).toBeNull();
    expect(extractEmailDomain("")).toBeNull();
  });

  it("rejects common free / consumer email domains for employer signup", () => {
    const consumerEmails = [
      "hiring@gmail.com",
      "founder@googlemail.com",
      "talent@yahoo.com",
      "hr@yahoo.co.in",
      "recruiting@hotmail.com",
      "jobs@outlook.com",
      "team@icloud.com",
      "founder@proton.me",
      "admin@zoho.com",
      "info@mail.ru",
      "contact@yandex.com",
    ];

    for (const email of consumerEmails) {
      const result = validateBusinessEmail(email);
      expect(result.isValid).toBe(true);
      expect(result.isBusinessEmail).toBe(false);
      expect(result.error).toContain("personal/consumer email provider");
    }
  });

  it("accepts legitimate business / corporate domains for employer accounts", () => {
    const businessEmails = [
      "talent@infosys.com",
      "recruiter@tcs.com",
      "hr@stripe.com",
      "lead@startup.io",
      "careers@deloitte.com",
      "contact@hospital.org",
      "dean@university.edu",
      "director@gov.in",
    ];

    for (const email of businessEmails) {
      const result = validateBusinessEmail(email);
      expect(result.isValid).toBe(true);
      expect(result.isBusinessEmail).toBe(true);
      expect(result.error).toBeUndefined();
    }
  });

  it("rejects malformed domains", () => {
    expect(validateBusinessEmail("test@").isValid).toBe(false);
    expect(validateBusinessEmail("test@invalid_domain").isValid).toBe(false);
  });
});

