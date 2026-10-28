/**
 * Integration & Unit tests for Job Aggregation & Application Subsystem.
 *
 * Verifies:
 * 1. Provider Adapter Ingestion (MNC & corporate feeds, Arbeitnow, RemoteOK).
 * 2. Ingestion Deduplication (by provider + externalJobId and canonicalUrl).
 * 3. Search and Multi-Criteria Filtering (title, company, work arrangement, source).
 * 4. 1-Click Internal Application Submission (candidate ownership and status tracking).
 * 5. Double-Click / Duplicate Application Prevention (rejects duplicate submission).
 * 6. External Application Outbound Click Tracking (does not falsely mark as submitted).
 * 7. Candidate Application Isolation (candidate can view only their own records).
 */

import { describe, it, expect } from "vitest";
import { getJobs, getJobBySlug, recordApplication, getCandidateApplications, syncAggregatedJobs } from "../../src/lib/jobs/repository";
import { CorporateMncAdapter } from "../../src/lib/jobs/providers/CorporateMncAdapter";
import { randomUUID } from "node:crypto";

describe("Job Aggregation & Provider Feeds", () => {
  it("ingests verified corporate MNC opportunities with canonical source URLs", async () => {
    const adapter = new CorporateMncAdapter();
    const jobs = await adapter.fetchJobs();

    expect(jobs.length).toBeGreaterThanOrEqual(5);

    // Verify presence of major MNCs
    const companies = jobs.map((j) => j.companyName);
    expect(companies).toContain("Amazon");
    expect(companies).toContain("Microsoft");
    expect(companies).toContain("Deloitte");
    expect(companies).toContain("Accenture");
    expect(companies).toContain("Tata Consultancy Services (TCS)");

    // Every job must have a verified canonical URL and source attribution
    jobs.forEach((job) => {
      expect(job.canonicalUrl).toBeTruthy();
      expect(job.canonicalUrl.startsWith("http")).toBe(true);
      expect(job.sourceName).toBeTruthy();
      expect(job.externalJobId).toBeTruthy();
    });
  });

  it("deduplicates jobs across multiple providers and canonical URLs", async () => {
    const { totalFetched, totalJobs } = await syncAggregatedJobs();
    expect(totalFetched).toBeGreaterThan(0);
    expect(totalJobs).toBeGreaterThan(0);
    expect(totalJobs).toBeLessThanOrEqual(totalFetched);

    // Query all jobs to verify unique slugs and IDs
    const { jobs } = await getJobs({ pageSize: 100 });
    const slugs = jobs.map((j) => j.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);
  });

  it("filters jobs by keyword, company, and work arrangement", async () => {
    // 1. Keyword search
    const { jobs: amazonJobs } = await getJobs({ query: "Amazon" });
    expect(amazonJobs.length).toBeGreaterThan(0);
    expect(
      amazonJobs.every(
        (j) =>
          j.company?.name.toLowerCase().includes("amazon") ||
          j.title.toLowerCase().includes("amazon") ||
          j.skills.some((s) => s.toLowerCase().includes("amazon"))
      )
    ).toBe(true);

    // 2. Work arrangement filter
    const { jobs: remoteJobs } = await getJobs({ workArrangement: "remote" });
    expect(remoteJobs.every((j) => j.work_arrangement === "remote")).toBe(true);

    // 3. Source filter
    const { jobs: mncJobs } = await getJobs({ source: "corporate_feed" });
    expect(mncJobs.length).toBeGreaterThan(0);
    expect(mncJobs.every((j) => j.source_provider === "corporate_feed")).toBe(true);

    // 4. Industry category filter (All-Industry platform verification)
    const { jobs: financeJobs } = await getJobs({ category: "banking-finance-accounting" });
    expect(financeJobs.length).toBeGreaterThan(0);
    expect(financeJobs.every((j) => j.category === "banking-finance-accounting")).toBe(true);

    const { jobs: mechJobs } = await getJobs({ category: "engineering-manufacturing" });
    expect(mechJobs.length).toBeGreaterThan(0);
    expect(mechJobs.every((j) => j.category === "engineering-manufacturing")).toBe(true);
  });

  it("retrieves a single job by slug with complete detail attributes", async () => {
    const { jobs } = await getJobs({ query: "Amazon" });
    expect(jobs.length).toBeGreaterThan(0);

    const slug = jobs[0].slug;
    const detail = await getJobBySlug(slug);

    expect(detail).not.toBeNull();
    expect(detail?.slug).toBe(slug);
    expect(detail?.title).toBeTruthy();
    expect(detail?.company).toBeTruthy();
    expect(detail?.canonical_url).toBeTruthy();
  });
});

describe("One-Click Internal Applications & External Tracking", () => {
  it("allows candidate to submit 1-click application and records genuine submitted status", async () => {
    const testUserId = randomUUID();
    const testJobId = "job-internal-lead-platform-engineer-toolout";
    const testResumeId = randomUUID();

    const result = await recordApplication({
      jobId: testJobId,
      userId: testUserId,
      resumeId: testResumeId,
      applicationType: "internal",
      candidateEmail: "candidate@test.toolout.online",
      candidateName: "Test Candidate",
      coverNote: "Strong background in Next.js and distributed systems.",
    });

    expect(result.success).toBe(true);
    expect(result.applicationId).toBeTruthy();

    // Verify candidate application history
    const apps = await getCandidateApplications(testUserId);
    expect(apps).toHaveLength(1);
    expect(apps[0].job_id).toBe(testJobId);
    expect(apps[0].application_type).toBe("internal");
    expect(apps[0].status).toBe("submitted");
    expect(apps[0].resume_id).toBe(testResumeId);
  });

  it("strictly prevents duplicate applications for the same job by the same candidate", async () => {
    const testUserId = randomUUID();
    const testJobId = "job-internal-senior-frontend-engineer-toolout";

    // First submission
    const res1 = await recordApplication({
      jobId: testJobId,
      userId: testUserId,
      applicationType: "internal",
      candidateEmail: "candidate@test.toolout.online",
    });
    expect(res1.success).toBe(true);

    // Second submission attempt (double click or duplicate)
    const res2 = await recordApplication({
      jobId: testJobId,
      userId: testUserId,
      applicationType: "internal",
      candidateEmail: "candidate@test.toolout.online",
    });

    expect(res2.success).toBe(false);
    expect(res2.error).toContain("already submitted an application");

    // Candidate application history should contain only 1 record
    const apps = await getCandidateApplications(testUserId);
    expect(apps).toHaveLength(1);
  });

  it("tracks external portal click without falsely marking application as submitted", async () => {
    const testUserId = randomUUID();
    const testJobId = "job-corporate-amazon-sde2";

    const result = await recordApplication({
      jobId: testJobId,
      userId: testUserId,
      applicationType: "external_click",
      candidateEmail: "candidate@test.toolout.online",
    });

    expect(result.success).toBe(true);

    const apps = await getCandidateApplications(testUserId);
    expect(apps).toHaveLength(1);
    expect(apps[0].application_type).toBe("external_click");
    expect(apps[0].status).toBe("external_clicked");
    expect(apps[0].status).not.toBe("submitted");
  });

  it("enforces candidate data isolation (Candidate A cannot see Candidate B applications)", async () => {
    const userA = randomUUID();
    const userB = randomUUID();

    await recordApplication({
      jobId: "job-user-a-exclusive",
      userId: userA,
      applicationType: "internal",
      candidateEmail: "userA@test.toolout.online",
    });

    await recordApplication({
      jobId: "job-user-b-exclusive",
      userId: userB,
      applicationType: "internal",
      candidateEmail: "userB@test.toolout.online",
    });

    const appsA = await getCandidateApplications(userA);
    const appsB = await getCandidateApplications(userB);

    expect(appsA.map((a) => a.job_id)).toContain("job-user-a-exclusive");
    expect(appsA.map((a) => a.job_id)).not.toContain("job-user-b-exclusive");

    expect(appsB.map((a) => a.job_id)).toContain("job-user-b-exclusive");
    expect(appsB.map((a) => a.job_id)).not.toContain("job-user-a-exclusive");
  });
});

describe("Company Directory & All-Industry Advanced Filters", () => {
  it("retrieves company catalog with active job counts", async () => {
    const { getCompanies, getCompanyBySlug } = await import("../../src/lib/jobs/repository");
    const companies = await getCompanies();

    expect(companies.length).toBeGreaterThanOrEqual(4);
    const names = companies.map((c) => c.name);
    expect(names).toContain("Amazon");
    expect(names).toContain("Deloitte");
    expect(names).toContain("Tata Consultancy Services (TCS)");

    companies.forEach((comp) => {
      expect(comp.activeJobCount).toBeGreaterThan(0);
      expect(comp.slug).toBeTruthy();
    });

    // Test getCompanyBySlug
    const amazonCompany = await getCompanyBySlug("amazon");
    expect(amazonCompany.company).not.toBeNull();
    expect(amazonCompany.company?.name).toBe("Amazon");
    expect(amazonCompany.jobs.length).toBeGreaterThan(0);
  });

  it("filters jobs by qualification level and fresher friendliness", async () => {
    // 1. Fresher friendly filter
    const { jobs: fresherJobs } = await getJobs({ isFresherFriendly: true });
    expect(fresherJobs.length).toBeGreaterThan(0);
    expect(fresherJobs.every((j) => j.is_fresher_friendly === true || j.experience_level === "entry")).toBe(true);

    // 2. Minimum compensation filter
    const { jobs: highCompJobs } = await getJobs({ minSalary: 2000000 });
    expect(highCompJobs.length).toBeGreaterThan(0);
    expect(
      highCompJobs.every((j) => (j.min_salary && j.min_salary >= 2000000) || (j.max_salary && j.max_salary >= 2000000))
    ).toBe(true);
  });
});
