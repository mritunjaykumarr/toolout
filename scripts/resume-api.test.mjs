import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

// Exercise the route's outage behavior without sending resume data to any service.
const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../src/app/api/ai-resume/route.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const route = { exports: {} };
vm.runInNewContext(compiled, {
  require, module: route, exports: route.exports,
  process: { env: {} },
  console: { warn() {}, error() {} },
  fetch() { throw new Error("An unconfigured service must not receive requests"); },
});
const post = (type, payload) => route.exports.POST({ json: async () => ({ type, payload }) });

test("AI outage never inserts fabricated resume achievements or suggested skills", async () => {
  for (const type of ["enhance_summary", "enhance_bullet", "generate_bullets", "suggest_skills"]) {
    const response = await post(type, { title: "Developer", bullet: "Built a website" });
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.result, undefined);
    assert.match(body.error, /unavailable/);
  }
});

test("ATS fallback explains its limits instead of claiming employer certification", async () => {
  const response = await post("ats_check", { resumeText: "Alex Doe\nalex@example.com\nBuilt a TypeScript website." });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.source, "fallback");
  assert.equal(typeof body.result.score, "number");
  assert.match(body.result.summary, /does not test an employer ATS/);
  assert.match(body.result.breakdown.formatting.feedback, /have not been tested/);
  assert.doesNotMatch(JSON.stringify(body.result), /Tier-1|Workday.*Ready|99\.95|38%|42%/);
});

test("missing, unknown, and empty ATS requests do not produce success reports", async () => {
  for (const [type, payload] of [["unknown", {}], ["ats_check", undefined], ["ats_check", {}]]) {
    assert.equal((await post(type, payload)).status, 400);
  }
});
