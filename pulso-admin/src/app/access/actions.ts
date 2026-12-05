"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAdminAccess } from "@/lib/admin/access";
import { createClient } from "@/lib/supabase/server";
import { parseStaffChange } from "@/lib/admin/staff-access-contract";

// Reuse Pass server action pattern. The RPC independently verifies the actor.
export async function saveStaffAccess(form:FormData){
 const {user,member,canManage}=await getAdminAccess();
 if(!user||!member||!canManage)redirect("/access?result=denied");
 const input=parseStaffChange(form);
 if(!input||input.p_user===user.id||input.p_email?.toLowerCase()===user.email?.toLowerCase()&&input.p_email)redirect("/access?result=invalid");
 let result="failed";
 try{
  const client=await createClient();
  const {data,error}=await client.rpc("pulso_save_staff_access",input);
  if(error)result=error.code==="42501"?"denied":error.message.includes("assignment_changed")?"changed":error.code==="22023"||error.code==="22P02"?"invalid":"failed";
  else if(data&&typeof data==="object"&&data.role===input.p_role&&data.is_active===input.p_active&&typeof data.user_id==="string")result="ok";
 }catch{/* No provider details exposed. */}
 revalidatePath("/access");
 redirect("/access?result="+result);
}
