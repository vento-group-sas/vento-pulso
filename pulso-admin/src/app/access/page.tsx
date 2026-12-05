import Link from "next/link";
import { saveStaffAccess } from "./actions";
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

// Staged extraction of Pass list and base assignment views.
export default async function StaffAccessPage({searchParams}:{searchParams:Promise<{view?:string;result?:string}>}){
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
 const {view:requestedView,result}=await searchParams;
 const view=requestedView==="assign"||requestedView==="global"?requestedView:"list";
 const owner=payload?.actor_role==="owner", canAssign=payload?.can_assign===true, canRevoke=payload?.can_revoke===true, canGlobal=owner&&payload?.can_manage_global===true;
 const protectedUsers=new Set(payload?.assignments.filter(a=>a.site_id===null&&["owner","admin"].includes(a.role)).map(a=>a.user_id)??[]);
 const messages:Record<string,string>={ok:"Acceso actualizado.",denied:"No tienes autorización para modificar este acceso.",invalid:"Comprueba la cuenta confirmada, la sede y el rol.",changed:"La asignación cambió. Revisa su estado antes de continuar.",failed:"No pudimos confirmar el cambio. Revisa las asignaciones antes de reintentar."};
 return <AdminShell activeSection="access" userEmail={user.email??"Mi cuenta"} canManage={canManage} navigation={adminNavigation(canManage)}>
  <AdminHeader eyebrow="Vento Pulso / Sistema" title={view==="assign"?"Asignar rol base":view==="global"?"Asignar rol global":"Accesos"} description="Administra los permisos de las cuentas internas." actions={view!=="list"?<Link href="/access" className="vento-button vento-button--outline">← Volver a accesos</Link>:undefined}/>
  <div className="mt-6 space-y-6">
  {!payload?<DataState error title="No pudimos consultar las asignaciones" description="Inténtalo nuevamente." href="/access" action="Volver a intentar"/>:
   <>
    {result&&<p role={result==="ok"?"status":"alert"} className="vento-card p-4 text-sm">{messages[result]??messages.failed}</p>}
    {view==="list"&&<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
     {canAssign&&<Link href="/access?view=assign" className="vento-card block p-4 hover:border-neutral-400"><h2 className="text-sm font-semibold">Asignar rol base por sede</h2><p className="mt-2 text-sm text-neutral-600">Selecciona un perfil operativo y una sede.</p><span className="mt-3 block text-sm font-medium">Asignar →</span></Link>}
     {canGlobal&&canAssign&&<Link href="/access?view=global" className="vento-card block p-4 hover:border-neutral-400"><h2 className="text-sm font-semibold">Asignar rol global</h2><p className="mt-2 text-sm text-neutral-600">Administra los roles protegidos de Pulso.</p><span className="mt-3 block text-sm font-medium">Configurar →</span></Link>}
    </div>}
    {view==="assign"&&canAssign&&<section className="vento-card max-w-3xl p-6"><h2 className="font-semibold">Asignar rol predeterminado por sede</h2><p className="mt-2 text-sm text-neutral-500">La persona debe tener una cuenta confirmada de Pulso.</p>{payload.sites.some(s=>s.active)?<form action={saveStaffAccess} className="mt-5 grid gap-4 md:grid-cols-3"><label className="text-sm">Correo de la cuenta<input name="email" type="email" required maxLength={320} className="vento-input mt-2" autoComplete="off"/></label><label className="text-sm">Sede<select name="site" required className="vento-input mt-2" defaultValue=""><option value="" disabled>Selecciona una sede</option>{payload.sites.filter(s=>s.active).map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><label className="text-sm">Rol<select name="role" required className="vento-input mt-2">{(["orders","cashier","waiter","delivery_manager","courier"] as const).map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select></label><input type="hidden" name="active" value="true"/><div className="md:col-span-3"><button className="vento-button" type="submit">Asignar acceso</button></div></form>:<p className="mt-4 text-sm text-neutral-600">No hay sedes activas disponibles.</p>}</section>}
    {view==="global"&&canGlobal&&canAssign&&<section className="vento-card max-w-3xl p-6"><h2 className="font-semibold">Asignar rol global</h2><p className="mt-2 text-sm text-neutral-500">Esta acción sustituye el rol global anterior. No modifica asignaciones por sede.</p><form action={saveStaffAccess} className="mt-5 grid gap-4 md:grid-cols-2"><label className="text-sm">Correo de la cuenta<input name="email" type="email" required maxLength={320} className="vento-input mt-2" autoComplete="off"/></label><label className="text-sm">Rol global<select name="role" required className="vento-input mt-2" defaultValue="support">{(["owner","admin","support"] as const).map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select></label><input type="hidden" name="active" value="true"/><label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="confirm_global" required/>Confirmo que quiero asignar o reemplazar el rol global.</label><div className="md:col-span-2"><button className="vento-button" type="submit">Guardar rol global</button></div></form></section>}
    {((view==="assign"&&!canAssign)||(view==="global"&&!(canGlobal&&canAssign)))&&<p className="vento-card p-4 text-sm" role="alert">No tienes autorización para esta acción.</p>}
    {view==="list"&&<section className="vento-card p-6">
    <h2 className="font-semibold">Asignaciones de roles base y globales</h2>
    <p className="mt-2 text-sm text-neutral-500">Los accesos desactivados se conservan para trazabilidad.</p>
    <div className="mt-5 space-y-3">{payload.assignments.length===0?<p className="text-sm text-neutral-500">Sin asignaciones.</p>:payload.assignments.map(a=>{
     const site=a.site_id?payload.sites.find(s=>s.id===a.site_id):null;
     const canChange=a.user_id!==user.id&&(a.is_active?canRevoke:canAssign)&&(a.site_id===null?canGlobal:owner||!protectedUsers.has(a.user_id));
     const canActivate=a.site_id===null||site?.active;
     return <div key={a.user_id+":"+String(a.site_id)+":"+a.role} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 p-4">
      <div className="min-w-0"><p className="break-all text-sm font-medium">{a.email??"Cuenta sin correo"}</p><p className="mt-1 text-xs text-neutral-500">{roleLabels[a.role]} · {a.site_id?(site?.name??"Sede no disponible"):"Global"} · {a.is_active?"Activo":"Desactivado"}</p></div>
      {canChange&&(a.is_active||canActivate)?<form action={saveStaffAccess}><input type="hidden" name="user" value={a.user_id}/><input type="hidden" name="site" value={a.site_id??""}/><input type="hidden" name="role" value={a.role}/><input type="hidden" name="active" value={String(!a.is_active)}/><input type="hidden" name="expected_active" value={String(a.is_active)}/>{a.site_id===null&&<label className="block text-xs mb-2"><input type="checkbox" name="confirm_global" required/> Confirmar cambio global</label>}<button className="vento-button vento-button--outline" type="submit">{a.is_active?"Desactivar":"Reactivar"}</button></form>:<span className="text-xs text-neutral-500">{a.user_id===user.id?"Tu cuenta":"Sin permiso de modificación"}</span>}
     </div>;
    })}</div>
   </section>}
   </>}
  </div>
 </AdminShell>;
}
