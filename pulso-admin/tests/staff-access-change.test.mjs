import test from "node:test";
import assert from "node:assert/strict";
import {parseStaffChange,decodeStaffAccess} from "../src/lib/admin/staff-access-contract.ts";
const uid="10000000-0000-4000-8000-000000000001";
function form(values){const f=new FormData();for(const [k,v] of Object.entries(values))f.set(k,v);return f;}
test("global assignment requires explicit confirmation",()=>{
 const v={email:"fixture@example.invalid",role:"support",active:"true"};
 assert.equal(parseStaffChange(form(v)),null);
 assert.equal(parseStaffChange(form({...v,confirm_global:"on"})).p_role,"support");
});
test("toggle requires existing id and expected state",()=>{
 const v={user:uid,role:"admin",active:"false",confirm_global:"on"};
 assert.equal(parseStaffChange(form(v)),null);
 assert.equal(parseStaffChange(form({...v,expected_active:"true"})).p_expected_active,true);
});
test("reject invalid scopes, targets and revoke by email",()=>{
 assert.equal(parseStaffChange(form({email:"fixture@example.invalid",role:"cashier",active:"true",confirm_global:"on"})),null);
 assert.equal(parseStaffChange(form({email:"fixture@example.invalid",role:"admin",active:"false",confirm_global:"on"})),null);
 assert.equal(parseStaffChange(form({user:"bad",role:"admin",active:"true",expected_active:"false",confirm_global:"on"})),null);
});
test("mutation capability flags are explicit and validated",()=>{
 const v={actor_role:"owner",sites:[],assignments:[]};
 assert.equal(decodeStaffAccess(v).can_assign,undefined);
 assert.equal(decodeStaffAccess({...v,can_assign:"true"}),null);
 assert.equal(decodeStaffAccess({...v,can_assign:true}).can_assign,true);
});
