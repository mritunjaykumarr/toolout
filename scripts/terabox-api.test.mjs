import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../src/app/api/terabox/route.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

async function resolveWith(responses) {
  const route = { exports: {} };
  let calls = 0;
  vm.runInNewContext(compiled, {
    require, module: route, exports: route.exports, URL, AbortController,
    setTimeout() { return 1; }, clearTimeout() {},
    fetch: async () => {
      const response = responses[calls++];
      if (!response) throw new Error("Provider unavailable");
      return { ok: true, json: async () => response };
    },
  });
  const response = await route.exports.POST({ json: async () => ({ url: "https://terabox.com/s/1example12345" }) });
  return { status: response.status, body: await response.json() };
}

test("provider outages never fabricate a downloadable video", async () => {
  const { status, body } = await resolveWith([]);
  assert.equal(status, 502);
  assert.equal(body.success, false);
  assert.equal(body.download_url, undefined);
  assert.equal(body.file_name, undefined);
});

test("metadata without a download does not become a share-page download", async () => {
  const { status, body } = await resolveWith([{}, {}, { errno: 0, list: [{ server_filename: "photo.jpg", size: 1200 }] }]);
  assert.equal(status, 422);
  assert.equal(body.success, false);
  assert.equal(body.download_url, undefined);
});

test("share pages and non-HTTPS links are rejected as download results", async () => {
  for (const dlink of ["https://1024terabox.com/s/1example12345", "javascript:alert(1)", "http://cdn.example/file.mp4"]) {
    const { status, body } = await resolveWith([{ dlink }, { data: { dlink } }, { errno: 0, list: [{ dlink }] }]);
    assert.notEqual(status, 200);
    assert.equal(body.success, false);
  }
});

test("explicit provider download fields preserve a real result", async () => {
  const download = "https://cdn.example/download/photo.jpg";
  const { status, body } = await resolveWith([{ dlink: download, file_name: "photo.jpg", size: 1200 }]);
  assert.equal(status, 200);
  assert.equal(body.download_url, download);
  assert.equal(body.category, "image");
  assert.equal(body.mirrors.length, 1);
});
