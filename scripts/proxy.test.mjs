import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const { NextRequest } = require('next/server');
const compiled = ts.transpileModule(readFileSync(new URL('../src/proxy.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function setup(env) {
  let calls = 0;
  const routeModule = { exports: {} };
  vm.runInNewContext(compiled, {
    module: routeModule, exports: routeModule.exports, process: { env },
    require(name) {
      if (name === '@supabase/ssr') return { createServerClient(_url, _key, options) {
        return { auth: { async getUser() {
          calls++;
          options.cookies.setAll([{ name: 'sb-test-auth-token', value: 'refreshed-test-cookie', options: { httpOnly: true } }]);
          return { data: { user: null } };
        } } };
      } };
      return require(name);
    },
  });
  return { proxy: routeModule.exports.proxy, calls: () => calls };
}

test('anonymous crawls do not call the authentication service', async () => {
  for (const env of [{}, { NEXT_PUBLIC_SUPABASE_URL: 'https://test.invalid', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test-only' }]) {
    const state = setup(env);
    const response = await state.proxy(new NextRequest('http://localhost/tools'));
    assert.equal(response.status, 200);
    assert.equal(state.calls(), 0);
    assert.equal(response.headers.get('set-cookie'), null);
  }
});

test('session refresh preserves cookies and forbids public caching', async () => {
  const state = setup({ NEXT_PUBLIC_SUPABASE_URL: 'https://test.invalid', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test-only' });
  const response = await state.proxy(new NextRequest('http://localhost/tools', { headers: { cookie: 'sb-test-auth-token=test-only' } }));
  assert.equal(state.calls(), 1);
  assert.match(response.headers.get('set-cookie'), /refreshed-test-cookie/);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
});
