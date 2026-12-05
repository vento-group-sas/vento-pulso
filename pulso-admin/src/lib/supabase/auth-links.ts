import "server-only";
import {getSupabaseConfig} from "./config";
import {parseAdminOrigin} from "./auth-link-contract";
export function authLinkSettings(){
 const config=getSupabaseConfig();
 const origin=parseAdminOrigin(process.env.PULSO_ADMIN_PUBLIC_ORIGIN);
 return config&&origin?{origin}:null;
}
