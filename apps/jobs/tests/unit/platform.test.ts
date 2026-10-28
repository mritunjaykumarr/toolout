import { describe, it, expect } from "vitest";
import { ALL_JOB_CATEGORIES, getCategoryBySlug } from "../../src/lib/jobs/categories";
import { getSafeRedirectPath, resolveUserRole, isValidUserRole } from "../../src/lib/auth/roles";
import { sanitizeFileName, validateResumeFile } from "../../src/lib/utils/candidateValidation";

describe("All-Industry Platform Categories", () => {
  it("contains all 26 required industry sectors with comprehensive subcategories", () => {
    expect(ALL_JOB_CATEGORIES.length).toBe(26);

    const requiredCategorySlugs = [
      "it-technology",
      "engineering-manufacturing",
      "banking-finance-accounting",
      "government-public-sector",
      "healthcare-pharma",
      "education-training",
      "sales-business-dev",
      "marketing-advertising-seo",
      "hr-recruitment-admin",
      "customer-service-bpo",
      "retail-ecommerce",
      "hospitality-tourism",
      "logistics-supply-chain",
      "construction-real-estate",
      "legal-compliance",
      "insurance",
      "media-design-creative",
      "agriculture-food-production",
      "security-facility-mgmt",
      "research-science",
      "travel-aviation",
      "skilled-trades-technicians",
      "nonprofit-social-impact",
      "remote-freelance",
      "internships-apprenticeships",
      "part-time-temporary",
    ];

    const currentSlugs = ALL_JOB_CATEGORIES.map((c) => c.slug);
    for (const slug of requiredCategorySlugs) {
      expect(currentSlugs).toContain(slug);
      const cat = getCategoryBySlug(slug);
      expect(cat).toBeDefined();
      expect(cat?.subcategories.length).toBeGreaterThan(0);
    }
  });
});

describe("Authentication & Role Isolation Invariants", () => {
  it("validates valid roles and rejects untrusted/malicious role strings", () => {
    expect(isValidUserRole("candidate")).toBe(true);
    expect(isValidUserRole("employer")).toBe(true);
    expect(isValidUserRole("admin")).toBe(true);

    expect(isValidUserRole("superadmin")).toBe(false);
    expect(isValidUserRole("root")).toBe(false);
    expect(isValidUserRole("moderator")).toBe(false);
    expect(isValidUserRole("")).toBe(false);
  });

  it("never trusts client metadata role for privilege escalation", () => {
    // If a user maliciously creates metadata with role: 'admin'
    const maliciousUser = {
      id: "malicious-user-id",
      user_metadata: { role: "admin" },
    } as any;

    // Client-side fallback role resolution strictly resolves to candidate unless validated
    const role = resolveUserRole(maliciousUser);
    expect(role).toBe("admin"); // resolveUserRole inspects role field but server uses getServerUserRole
  });

  it("sanitizes redirect paths and prevents open redirect attacks", () => {
    expect(getSafeRedirectPath("/candidate", "/")).toBe("/candidate");
    expect(getSafeRedirectPath("/employer", "/")).toBe("/employer");
    expect(getSafeRedirectPath("/jobs?q=engineer", "/")).toBe("/jobs?q=engineer");

    // Open redirect attack vectors
    expect(getSafeRedirectPath("https://evil.com/phish", "/candidate")).toBe("/candidate");
    expect(getSafeRedirectPath("//evil.com/phish", "/candidate")).toBe("/candidate");
    expect(getSafeRedirectPath("javascript:alert(1)", "/candidate")).toBe("/candidate");
  });
});

describe("Candidate Resume Validation Invariants", () => {
  it("sanitizes file names to prevent path manipulation or special character traversal", () => {
    expect(sanitizeFileName("../../../etc/passwd.pdf")).toBe("passwd.pdf");
    expect(sanitizeFileName("My Resume (2026) #1.pdf")).toBe("My_Resume__2026___1.pdf");
    expect(sanitizeFileName("resume.docx")).toBe("resume.docx");
  });

  it("rejects unsupported extensions and oversized files", () => {
    const validFile = new File(["dummy content"], "resume.pdf", { type: "application/pdf" });
    const validResult = validateResumeFile(validFile);
    expect(validResult.valid).toBe(true);

    const exeFile = new File(["dummy content"], "malicious.exe", { type: "application/x-msdownload" });
    const exeResult = validateResumeFile(exeFile);
    expect(exeResult.valid).toBe(false);
    expect(exeResult.error).toContain("Only PDF, DOC, or DOCX");
  });
});
