"use server";
import {redirect} from "next/navigation";
import {validPassword} from "@/lib/supabase/auth-link-contract";
import {createClient} from "@/lib/supabase/server";

export async function savePassword(form:FormData){
 const password=form.get("password");
 if(!validPassword(password,form.get("confirmation")))redirect("/auth/password?error=invalid");
 let outcome="failed";
 try{
  const client=await createClient();
  const {data:{user},error:identityError}=await client.auth.getUser();
  if(!identityError&&user&&user.id===form.get("account")){
   const {error}=await client.auth.updateUser({password});
   if(error?.code==="weak_password")outcome="weak";
   else if(error?.code==="same_password")outcome="same";
   else if(!error){
    outcome="saved";
    // Revoke other sessions following a password change. Report partial
    // completion separately if sign-out cannot be confirmed.
    const {error:signoutError}=await client.auth.signOut({scope:"global"});
    if(!signoutError)outcome="updated";
   }
  }
 }catch{/* Preserve outcome if password was already confirmed. */}
 if(outcome==="updated")redirect("/login?password=updated");
 if(outcome==="saved")redirect("/auth/password?error=signout");
 if(outcome==="weak"||outcome==="same")redirect("/auth/password?error="+outcome);
 redirect("/auth/password?error=failed");
}
