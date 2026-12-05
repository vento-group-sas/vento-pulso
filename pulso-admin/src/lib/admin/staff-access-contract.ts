// Adapted from Pass Admin's Assignment and Payload contracts.
export const roleLabels = {owner:"Propietario",admin:"Administrador global",support:"Soporte",orders:"Operador de pedidos",cashier:"Cajero",waiter:"Mesero",delivery_manager:"Coordinador de domicilios",courier:"Repartidor"} as const;
type StaffRole=keyof typeof roleLabels;
export type Assignment={user_id:string;email:string|null;site_id:string|null;role:StaffRole;is_active:boolean};
export type StaffAccess={actor_role:"owner"|"admin";sites:{id:string;name:string;active:boolean}[];assignments:Assignment[]};
const globalRoles=new Set(["owner","admin","support"]);
const siteRoles=new Set(["orders","cashier","waiter","delivery_manager","courier"]);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function record(v:unknown):v is Record<string,unknown>{return typeof v==="object"&&v!==null&&!Array.isArray(v);}
function id(v:unknown):v is string{return typeof v==="string"&&uuid.test(v);}
export function decodeStaffAccess(v:unknown):StaffAccess|null{
 if(!record(v)||(v.actor_role!=="owner"&&v.actor_role!=="admin")||!Array.isArray(v.sites)||!Array.isArray(v.assignments))return null;
 const sites:StaffAccess["sites"]=[];const siteIds=new Set<string>();
 for(const s of v.sites){
  if(!record(s)||!id(s.id)||typeof s.name!=="string"||!s.name.trim()||typeof s.active!=="boolean"||siteIds.has(s.id))return null;
  sites.push({id:s.id,name:s.name,active:s.active});siteIds.add(s.id);
 }
 const assignments:Assignment[]=[];const keys=new Set<string>();
 for(const a of v.assignments){
  if(!record(a)||!id(a.user_id)||(a.email!==null&&typeof a.email!=="string")||(a.site_id!==null&&(!id(a.site_id)||!siteIds.has(a.site_id)))||typeof a.role!=="string"||typeof a.is_active!=="boolean")return null;
  if(!(a.site_id===null?globalRoles:siteRoles).has(a.role))return null;
  const key=a.user_id+":"+(a.site_id===null?"global":a.site_id+":"+a.role);
  if(keys.has(key))return null;keys.add(key);
  assignments.push({user_id:a.user_id,email:a.email,site_id:a.site_id,role:a.role as StaffRole,is_active:a.is_active});
 }
 return {actor_role:v.actor_role,sites,assignments};
}
