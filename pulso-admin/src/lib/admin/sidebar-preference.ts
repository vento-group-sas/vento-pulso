// Adapted from Pass Admin operational-site external-store pattern.
// Browser preference only: never an authorization decision.
const key="pulso-admin-sidebar";
const eventName="pulso-admin:sidebar-changed";
let volatilePreference:boolean|undefined;

export function serverSidebar(){return false;}
export function readSidebar(){
 if(typeof window==="undefined")return false;
 if(volatilePreference!==undefined)return volatilePreference;
 try{return window.localStorage.getItem(key)==="collapsed";}catch{return false;}
}
export function subscribeSidebar(callback:()=>void){
 const onStorage=(event:StorageEvent)=>{
  if(event.key===key||event.key===null){volatilePreference=undefined;callback();}
 };
 window.addEventListener(eventName,callback);
 window.addEventListener("storage",onStorage);
 return ()=>{
  window.removeEventListener(eventName,callback);
  window.removeEventListener("storage",onStorage);
 };
}
export function writeSidebar(collapsed:boolean){
 if(typeof window==="undefined")return;
 try{window.localStorage.setItem(key,collapsed?"collapsed":"expanded");volatilePreference=undefined;}
 catch{volatilePreference=collapsed;}
 window.dispatchEvent(new Event(eventName));
}
