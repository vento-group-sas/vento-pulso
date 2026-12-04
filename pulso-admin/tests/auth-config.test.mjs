import test from "node:test";
import assert from "node:assert/strict";
import { parseSupabaseConfig, getSupabaseConfig, authCookieName } from "../src/lib/supabase/config.ts";

test("Pulso configuration requires HTTPS root and publishable key", () => {
  const key = "sb_publishable_fixture_not_a_real_key";
  assert.deepEqual(parseSupabaseConfig("https://example.invalid/", key), {url:"https://example.invalid",key});
  for (const url of [undefined,"http://example.invalid","not-a-url","https://example.invalid/path","https://example.invalid/?x=1","https://example.invalid/#x","https://user:pw@example.invalid/"]) assert.equal(parseSupabaseConfig(url,key),null);
  for (const invalid of [undefined,"","sb_secret_fixture","legacy.jwt.fixture"]) assert.equal(parseSupabaseConfig("https://example.invalid",invalid),null);
});
test("no fallback to legacy or Pass config", () => {
  const before = {...process.env};
  try {
    delete process.env.PULSO_SUPABASE_URL; delete process.env.PULSO_SUPABASE_PUBLISHABLE_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_URL="https://example.invalid";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_fixture_not_a_real_key";
    assert.equal(getSupabaseConfig(),null);
    assert.equal(authCookieName,"pulso-admin-auth");
  } finally {
    for (const k of ["PULSO_SUPABASE_URL","PULSO_SUPABASE_PUBLISHABLE_KEY","NEXT_PUBLIC_SUPABASE_URL","NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]) {
      if (before[k]===undefined) delete process.env[k]; else process.env[k]=before[k];
    }
  }
});
