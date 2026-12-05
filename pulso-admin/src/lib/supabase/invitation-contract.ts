import {parseAdminOrigin,parseRecoveryEmail} from "./auth-link-contract.ts";
import {parseSupabaseConfig} from "./config.ts";

export function parseInvitationSettings(input:{url?:string;publishable?:string;secret?:string;adminUrl?:string;origin?:string}){
 const config=parseSupabaseConfig(input.url,input.publishable);
 const origin=parseAdminOrigin(input.origin);
 const secret=input.secret?.trim();
 const adminUrl=parseAdminOrigin(input.adminUrl);
 if(!config||!origin||!secret||!/^sb_secret_[A-Za-z0-9_-]+$/.test(secret)||adminUrl!==config.url)return null;
 return {url:config.url,secret,redirectTo:origin+"/auth/accept-invite"};
}
export function invitationEmail(value:unknown,actorEmail:string|undefined){
 const email=parseRecoveryEmail(value);
 return email&&email!==actorEmail?.trim().toLowerCase()?email:null;
}
export const invitationLabels={reserved:"Pendiente de verificar",accepted_by_auth:"Invitación emitida",existing_account:"Cuenta existente",uncertain:"Requiere revisión",confirmed:"Correo confirmado"} as const;
export type Invitation={id:string;email:string;created_at:string;status:keyof typeof invitationLabels};
export function decodeInvitations(value:unknown):Invitation[]|null{
 if(!Array.isArray(value)||value.length>100)return null;
 const result:Invitation[]=[];const ids=new Set<string>();
 for(const row of value){
  if(!row||typeof row!=="object"||typeof row.id!=="string"||!isInvitationId(row.id)||ids.has(row.id)||typeof row.email!=="string"||!parseRecoveryEmail(row.email)||typeof row.created_at!=="string"||!Number.isFinite(Date.parse(row.created_at))||typeof row.status!=="string"||!Object.hasOwn(invitationLabels,row.status))return null;
  ids.add(row.id);result.push({id:row.id,email:row.email,created_at:row.created_at,status:row.status as Invitation["status"]});
 }
 return result;
}
export function isInvitationId(value:unknown):value is string{
 return typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
