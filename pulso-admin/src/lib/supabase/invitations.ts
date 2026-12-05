import "server-only";
import {createClient} from "@supabase/supabase-js";
import {parseInvitationSettings} from "./invitation-contract";

// Pass privileged invitation client, bound to an explicitly configured Pulso project.
function settings(){
 return parseInvitationSettings({
  url:process.env.PULSO_SUPABASE_URL,publishable:process.env.PULSO_SUPABASE_PUBLISHABLE_KEY,
  secret:process.env.PULSO_AUTH_ADMIN_SECRET_KEY,adminUrl:process.env.PULSO_AUTH_ADMIN_PROJECT_URL,
  origin:process.env.PULSO_ADMIN_PUBLIC_ORIGIN
 });
}
export function staffInvitationsConfigured(){return settings()!==null;}
export function createInvitationClient(){
 const config=settings();
 if(!config)throw new Error("Invitaciones no configuradas");
 return {client:createClient(config.url,config.secret,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}}),redirectTo:config.redirectTo};
}
