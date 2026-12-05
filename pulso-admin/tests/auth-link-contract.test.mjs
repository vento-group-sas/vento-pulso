import test from "node:test";
import assert from "node:assert/strict";
import {parseAdminOrigin,readAuthToken,validPassword,parseRecoveryEmail} from "../src/lib/supabase/auth-link-contract.ts";
test("only HTTPS or explicit local origins",()=>{
 assert.equal(parseAdminOrigin("http://localhost:3001"),"http://localhost:3001");
 assert.equal(parseAdminOrigin("https://pulso.example.invalid/"),"https://pulso.example.invalid");
 for(const url of [undefined,"http://example.invalid","https://example.invalid/a","https://example.invalid/?q=1","https://u:p@example.invalid","https://example.invalid/#x"])assert.equal(parseAdminOrigin(url),null);
});
test("reject mismatched or malformed token types",()=>{
 assert.equal(readAuthToken("fixture_token","invite","invite"),"fixture_token");
 assert.equal(readAuthToken("fixture_token","recovery","invite"),null);
 for(const v of [null,["fixture"],"","a b","a".repeat(513)])assert.equal(readAuthToken(v,"recovery","recovery"),null);
});
test("password confirmation and bounds",()=>{
 assert.equal(validPassword("abcdefghijkl","abcdefghijkl"),true);
 // Auth enforces project-specific minimum/strength, not this transport contract.
 assert.equal(validPassword("short","short"),true);
 assert.equal(validPassword("",""),false);
 assert.equal(validPassword("sixsix","sixsix"),true);
 assert.equal(validPassword("a".repeat(129),"a".repeat(129)),false);
 assert.equal(validPassword("abcdefghijkl","abcdefghijkl2"),false);
});
test("recovery email normalizes without inventing identity",()=>{
 assert.equal(parseRecoveryEmail(" FIXTURE@EXAMPLE.INVALID "),"fixture@example.invalid");
 assert.equal(parseRecoveryEmail("not-email"),null);
 assert.equal(parseRecoveryEmail(null),null);
});
