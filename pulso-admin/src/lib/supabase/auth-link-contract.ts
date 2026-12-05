// Adapted from Pass's validated invitation origin and password action.
export function parseAdminOrigin(value:string|undefined):string|null{
 if(!value)return null;
 try{
  const u=new URL(value.trim());
  const local=u.protocol==="http:"&&["localhost","127.0.0.1"].includes(u.hostname);
  if((u.protocol!=="https:"&&!local)||u.username||u.password||u.pathname!=="/"||u.search||u.hash)return null;
  return u.origin;
 }catch{return null;}
}
export function readAuthToken(value:unknown,type:unknown,expected:"invite"|"recovery"){
 return typeof value==="string"&&value.length>0&&value.length<=512&&/^[A-Za-z0-9_-]+$/.test(value)&&type===expected?value:null;
}
export function validPassword(password:unknown,confirmation:unknown):password is string{
 return typeof password==="string"&&password.length>=12&&password.length<=128&&password===confirmation;
}
export function parseRecoveryEmail(value:unknown):string|null{
 if(typeof value!=="string")return null;
 const email=value.trim().toLowerCase();
 return email.length<=320&&/^\S+@\S+\.\S+$/.test(email)?email:null;
}
