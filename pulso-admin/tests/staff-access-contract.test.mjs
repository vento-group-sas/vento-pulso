import test from "node:test";
import assert from "node:assert/strict";
import {decodeStaffAccess} from "../src/lib/admin/staff-access-contract.ts";
import {adminNavigation} from "../src/lib/admin/navigation.ts";
const user="10000000-0000-4000-8000-000000000001",site="10000000-0000-4000-8000-000000000002";
const valid={actor_role:"owner",sites:[{id:site,name:"Sede de prueba",active:true}],assignments:[{user_id:user,email:"fixture@example.invalid",site_id:null,role:"owner",is_active:true}]};
test("accept valid local assignment payload",()=>assert.deepEqual(decodeStaffAccess(valid),valid));
test("deny malformed payload and mismatched site or global role",()=>{
 for(const value of [null,{...valid,actor_role:"support"},{...valid,assignments:[{...valid.assignments[0],role:"cashier"}]},{...valid,assignments:[{...valid.assignments[0],site_id:site}]},{...valid,assignments:[...valid.assignments,...valid.assignments]},{...valid,assignments:[{...valid.assignments[0],is_active:"true"}]}])assert.equal(decodeStaffAccess(value),null);
});
test("only managers receive access navigation",()=>{assert.equal(adminNavigation(false).flatMap(g=>g.entries).some(e=>e.section==="access"),false);assert.equal(adminNavigation(true).flatMap(g=>g.entries).some(e=>e.section==="access"),true);});
