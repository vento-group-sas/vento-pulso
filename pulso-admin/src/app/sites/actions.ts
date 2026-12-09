"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {getAdminAccess} from "@/lib/admin/access";
import {createClient} from "@/lib/supabase/server";
import {isSiteId,parseSiteDetails,parseSiteActivation} from "@/lib/admin/site-contract";
export type SiteResult={error:string};
export async function saveSite(_previous:SiteResult,form:FormData):Promise<SiteResult>{
 const {user,member,canManage}=await getAdminAccess();
 if(!user||!member||!canManage)return {error:"No tienes autorización para modificar sedes."};
 const activation=form.get("operation")==="activation";
 const input=activation?parseSiteActivation(form):parseSiteDetails(form);
 if(!input)return {error:"Revisa los datos y confirma la acción."};
 let id:unknown;
 try{
  const client=await createClient();
  const {data,error}=await client.rpc(activation?"pulso_set_site_activation":"pulso_save_site_details",input);
  if(error)return {error:error.message.includes("site_identity_readonly")?"La identidad de la sede se administra desde la autoridad empresarial.":error.code==="42501"?"No tienes autorización.":error.message.includes("site_changed")?"La sede cambió. Regresa al detalle y revisa su estado.":error.message.includes("site_active_assignments")?"Desactiva primero las asignaciones de acceso de esta sede.":error.code==="22023"?"Revisa los datos ingresados.":"No pudimos confirmar el cambio. Revisa la sede antes de reintentar."};
  id=data;
 }catch{return {error:"No pudimos confirmar el cambio. Revisa la sede antes de reintentar."};}
 if(!isSiteId(id))return {error:"No pudimos confirmar el cambio."};
 for(const path of ["/sites","/access","/"])revalidatePath(path);
 redirect("/sites?view=detail&site="+id+"&result=saved");
}
