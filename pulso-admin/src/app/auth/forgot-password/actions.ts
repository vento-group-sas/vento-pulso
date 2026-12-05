"use server";
import {createClient} from "@/lib/supabase/server";
import {authLinkSettings} from "@/lib/supabase/auth-links";
import {parseRecoveryEmail} from "@/lib/supabase/auth-link-contract";

// Pass recovery flow adapted to a server action and fixed configured origin.
// Keep response uniform for unknown/existing email, never report delivery.
export async function requestRecovery(_previous:{state:string},form:FormData):Promise<{state:string}>{
 const settings=authLinkSettings(),email=parseRecoveryEmail(form.get("email"));
 if(!settings||!email)return {state:"invalid"};
 try{
  const client=await createClient();
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:settings.origin+"/auth/recovery"});
  if(error?.status===429)return {state:"limited"};
  // Auth errors may depend on existence of an account. Do not expose them.
  return {state:"requested"};
 }catch{return {state:"unavailable"};}
}
