import test from "node:test";
import assert from "node:assert/strict";
import {readSidebar,serverSidebar,writeSidebar,subscribeSidebar} from "../src/lib/admin/sidebar-preference.ts";

test("SSR is expanded and browser preference remains isolated",()=>{
 assert.equal(serverSidebar(),false);
 assert.equal(readSidebar(),false);
 const values=new Map([["vento-admin-sidebar","collapsed"]]);
 const target=new EventTarget();
 target.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 globalThis.window=target;
 try{
  assert.equal(readSidebar(),false);
  let notifications=0;
  const stop=subscribeSidebar(()=>notifications++);
  writeSidebar(true);
  assert.equal(readSidebar(),true);
  assert.equal(values.get("pulso-admin-sidebar"),"collapsed");
  assert.equal(notifications,1);
  assert.equal(serverSidebar(),false);
  // Cross-tab storage updates.
  values.set("pulso-admin-sidebar","expanded");
  const event=new Event("storage");
  Object.defineProperty(event,"key",{value:"pulso-admin-sidebar"});
  target.dispatchEvent(event);
  assert.equal(readSidebar(),false);
  assert.equal(notifications,2);
  stop();
  writeSidebar(true);
  assert.equal(notifications,2);
 }finally{delete globalThis.window;}
});

test("unavailable storage preserves in-memory preference",()=>{
 const target=new EventTarget();
 target.localStorage={getItem(){throw Error("blocked")},setItem(){throw Error("blocked")}};
 globalThis.window=target;
 try{
  assert.equal(readSidebar(),false);
  let notifications=0;
  const stop=subscribeSidebar(()=>notifications++);
  writeSidebar(true);
  assert.equal(readSidebar(),true);
  writeSidebar(false);
  assert.equal(readSidebar(),false);
  assert.equal(notifications,2);
  stop();
 }finally{delete globalThis.window;}
});
