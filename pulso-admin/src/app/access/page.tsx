import { redirect } from "next/navigation";
import { AccessState } from "@/components/admin/access-state";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminShell } from "@/components/admin/admin-shell";
import { DataState } from "@/components/admin/data-state";
import { getAdminAccess } from "@/lib/admin/access";
import { adminNavigation } from "@/lib/admin/navigation";
import { decodeStaffAccess,roleLabels } from "@/lib/admin/staff-access-contract";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const dynamic="force-dynamic";

// Read-only first extraction of Pass Admin access/page.tsx list view.
// No mutation controls until their server guards and tests are installed.
export default async function StaffAccessPage(){
 if(!getSupabaseConfig())redirect("/login");
 const {user,member,canManage}=await getAdminAccess();
 if(!user)redirect("/login");
 if(!member||!canManage)return <AccessState/>;
 let payload=null;
 try{
  const client=await createClient();
  const {data,error}=await client.rpc("pulso_list_staff_access");
  if(!error)payload=decodeStaffAccess(data);
 }catch{ /* Failure must not masquerade as an empty assignment list. */ }
 return <AdminShell activeSection="access" userEmail={user.email??"Mi cuenta"} canManage={canManage} navigation={adminNavigation(canManage)}>
  <AdminHeader eyebrow="Vento Pulso / Sistema" title="Accesos" description="Consulta los permisos de las cuentas internas."/>
  <div className="mt-6">
  {!payload?<DataState error title="No pudimos consultar las asignaciones" description="Inténtalo nuevamente." href="/access" action="Volver a intentar"/>:
   <section className="vento-card p-6">
    <h2 className="font-semibold">Asignaciones de roles base y globales</h2>
    <p className="mt-2 text-sm text-neutral-500">Los accesos desactivados se conservan para trazabilidad.</p>
    <div className="mt-5 space-y-3">{payload.assignments.length===0?<p className="text-sm text-neutral-500">Sin asignaciones.</p>:payload.assignments.map(a=>{
     const site=a.site_id?payload.sites.find(s=>s.id===a.site_id):null;
     return <div key={a.user_id+":"+String(a.site_id)+":"+a.role} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 p-4">
      <div className="min-w-0"><p className="break-all text-sm font-medium">{a.email??"Cuenta sin correo"}</p><p className="mt-1 text-xs text-neutral-500">{roleLabels[a.role]} · {a.site_id?(site?.name??"Sede no disponible"):"Global"} · {a.is_active?"Activo":"Desactivado"}</p></div>
      {a.user_id===user.id&&<span className="text-xs text-neutral-500">Tu cuenta</span>}
     </div>;
    })}</div>
   </section>}
  </div>
 </AdminShell>;
}
