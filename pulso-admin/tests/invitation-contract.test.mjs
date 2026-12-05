import test from "node:test";
import assert from "node:assert/strict";
import {parseInvitationSettings,invitationEmail,decodeInvitations} from "../src/lib/supabase/invitation-contract.ts";
const config={url:"https://pulso.example.invalid",publishable:"sb_publishable_fixture",secret:"sb_secret_fixture",adminUrl:"https://pulso.example.invalid",origin:"http://localhost:3001"};
test("privileged invitation configuration is explicit and project-bound",()=>{
 assert.equal(parseInvitationSettings(config).redirectTo,"http://localhost:3001/auth/accept-invite");
 for(const patch of [{secret:"legacy.jwt.fixture"},{adminUrl:"https://other.example.invalid"},{adminUrl:undefined},{origin:"http://external.example.invalid"},{secret:undefined}])assert.equal(parseInvitationSettings({...config,...patch}),null);
});
test("reject self invitation and malformed address",()=>{
 assert.equal(invitationEmail(" OWNER@example.invalid ","owner@example.invalid"),null);
 assert.equal(invitationEmail("bad",undefined),null);
 assert.equal(invitationEmail(" STAFF@example.invalid ",undefined),"staff@example.invalid");
});
test("invitation history has validated status, identifier and timestamp",()=>{
 const row={id:"10000000-0000-4000-8000-000000000001",email:"staff@example.invalid",created_at:"2026-12-04T00:00:00Z",status:"reserved"};
 assert.deepEqual(decodeInvitations([row]),[row]);
 for(const v of [[{...row,status:"delivered"}],[{...row,id:"bad"}],[{...row,created_at:"bad"}],[row,row],null])assert.equal(decodeInvitations(v),null);
});
