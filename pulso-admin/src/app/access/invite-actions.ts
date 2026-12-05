"use server";
import {getAdminAccess} from "@/lib/admin/access";
import {createClient} from "@/lib/supabase/server";
import {createInvitationClient,staffInvitationsConfigured} from "@/lib/supabase/invitations";
import {invitationEmail,isInvitationId} from "@/lib/supabase/invitation-contract";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";

// Reserve once with the actor's verified session; only the privileged client sends.
export async function inviteStaffAccount(_previous:{result:string},form:FormData):Promise<{result:string}>{
 const {user,member,canManage}=await getAdminAccess();
 if(!user||!member||!canManage)return {result:"denied"};
 const email=invitationEmail(form.get("invite_email"),user.email);
 if(!email)return {result:"invalid"};
 if(!staffInvitationsConfigured())return {result:"unavailable"};
 let outcome="uncertain";
 try{
  const {client:admin,redirectTo}=createInvitationClient();
  const client=await createClient();
  const {data:attempt,error}=await client.rpc("pulso_reserve_staff_invitation",{p_email:email});
  if(error){
   const known:Record<string,string>={pulso_invite_exists:"exists",pulso_invite_review:"review",pulso_invite_limit:"limited",pulso_invite_denied:"denied",pulso_invite_invalid:"invalid"};
   return {result:known[error.message]??"uncertain"};
  }
  if(!isInvitationId(attempt))return {result:"uncertain"};
  let status:"accepted_by_auth"|"existing_account"|"uncertain"="uncertain";
  let account:string|null=null;
  try{
   const {data,error:authError}=await admin.auth.admin.inviteUserByEmail(email,{redirectTo});
   if(!authError&&isInvitationId(data.user?.id)){
    status="accepted_by_auth";account=data.user.id;
   }else if(authError&&["email_exists","user_already_exists"].includes(authError.code??""))status="existing_account";
  }catch{/* Never retry an unknown provider result automatically. */}
  const {data:recorded,error:recordError}=await admin.rpc("pulso_finish_staff_invitation",{p_attempt:attempt,p_status:status,p_user:account});
  if(!recordError&&recorded===true)outcome=status==="accepted_by_auth"?"sent":status==="existing_account"?"exists":"uncertain";
 }catch{/* Do not expose credentials, addresses or provider response details. */}
 revalidatePath("/access");
 if(outcome==="sent")redirect("/access?result=invite_sent");
 return {result:outcome};
}
