import Link from "next/link";
import {NavigationCard} from "@/components/admin/navigation-card";
import {AdminIcon} from "@/components/admin/admin-icon";
import {InviteForm} from "./invite-form";
import {staffInvitationsConfigured} from "@/lib/supabase/invitations";
import {decodeInvitations,invitationLabels,type Invitation} from "@/lib/supabase/invitation-contract";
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
 const view=requestedView==="assign"||requestedView==="global"||requestedView==="invite"?requestedView:"list";
 let invitations:Invitation[]|null=null;
 if(payload&&(view==="list"||view==="invite")){try{const client=await createClient();const {data,error}=await client.rpc("pulso_list_staff_invitations");if(!error)invitations=decodeInvitations(data);}catch{/* Never show an empty list on RPC failure. */}}
 const inviteAvailable=invitations!==null&&staffInvitationsConfigured();
 const owner=payload?.actor_role==="owner", canAssign=payload?.can_assign===true, canRevoke=payload?.can_revoke===true, canGlobal=owner&&payload?.can_manage_global===true;
 const protectedUsers=new Set(payload?.assignments.filter(a=>a.site_id===null&&["owner","admin"].includes(a.role)).map(a=>a.user_id)??[]);
 const messages:Record<string,string>={invite_sent:"Auth confirmó la emisión de la invitación. La entrega del correo no está confirmada.",ok:"Acceso actualizado.",denied:"No tienes autorización para modificar este acceso.",invalid:"Comprueba la cuenta confirmada, la sede y el rol.",changed:"La asignación cambió. Revisa su estado antes de continuar.",failed:"No pudimos confirmar el cambio. Revisa las asignaciones antes de reintentar."};
 return <AdminShell activeSection="access" userEmail={user.email??"Mi cuenta"} canManage={canManage} navigation={adminNavigation(canManage)}>
  <AdminHeader eyebrow="Vento Pulso / Sistema" title={view==="invite"?"Invitar cuenta":view==="assign"?"Asignar rol base":view==="global"?"Asignar rol global":"Accesos"} description="Administra los permisos de las cuentas internas." actions={view!=="list"?<Link href="/access" className="vento-button vento-button--outline">← Volver a accesos</Link>:undefined}/>
  <div className="mt-6 space-y-6">
  {!payload?<DataState error title="No pudimos consultar las asignaciones" description="Inténtalo nuevamente." href="/access" action="Volver a intentar"/>:
   <>
    {result&&<p role={(result==="ok"||result==="invite_sent")?"status":"alert"} className="vento-card p-4 text-sm">{messages[result]??messages.failed}</p>}
    {view==="list"&&<section aria-label="Resumen de accesos" className="grid gap-3 sm:grid-cols-3"><div className="vento-card p-5"><p className="vento-eyebrow">Asignaciones activas</p><p className="mt-3 text-3xl font-semibold tabular-nums">{payload.assignments.filter(a=>a.is_active).length}</p><p className="mt-2 text-xs text-neutral-600">Roles globales y por sede</p></div><div className="vento-card p-5"><p className="vento-eyebrow">Invitaciones recientes</p><p className="mt-3 text-3xl font-semibold tabular-nums">{invitations===null?"—":invitations.length}</p><p className="mt-2 text-xs text-neutral-600">{invitations===null?"Consulta no disponible":"Últimas 100 solicitudes"}</p></div><div className="vento-card p-5"><p className="vento-eyebrow">Sedes activas</p><p className="mt-3 text-3xl font-semibold tabular-nums">{payload.sites.filter(s=>s.active).length}</p><p className="mt-2 text-xs text-neutral-600">Sedes disponibles para asignación</p></div></section>}
    {view==="list"&&<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
     {inviteAvailable&&<NavigationCard href="/access?view=invite" heading="h2" icon="customers" title="Invitar cuenta" description="Incorpora a una persona al equipo."/>}
     {canAssign&&<NavigationCard href="/access?view=assign" heading="h2" icon="availability" title="Asignar rol base por sede" description="Selecciona un perfil operativo y una sede."/>}
     {canGlobal&&canAssign&&<NavigationCard href="/access?view=global" heading="h2" icon="access" title="Asignar rol global" description="Administra los roles protegidos de Pulso."/>}
    </div>}
    {view==="invite"&&<section className="vento-card max-w-xl p-6"><h2 className="font-semibold">Nueva invitación</h2>{inviteAvailable?<InviteForm/>:<p role="status" className="mt-4 text-sm">Las invitaciones no están disponibles en este momento.</p>}</section>}
    {view==="list"&&invitations!==null&&<section className="vento-card p-6"><div className="flex items-center gap-3"><span className="admin-home-icon"><AdminIcon section="customers"/></span><h2 className="text-lg font-semibold tracking-tight">Invitaciones recientes</h2></div><p className="mt-2 text-sm text-neutral-500">Hasta 100 solicitudes. El estado emitido no garantiza entrega ni permisos.</p><div className="mt-4 space-y-3">{invitations.length===0?<p className="text-sm text-neutral-500">No hay invitaciones registradas.</p>:invitations.map(i=><div key={i.id} className="flex flex-wrap justify-between gap-3 rounded-xl border border-neutral-200 p-4"><div className="min-w-0"><p className="break-all text-sm font-medium">{i.email}</p><p className="mt-1 text-xs text-neutral-500"><time dateTime={i.created_at}>{new Intl.DateTimeFormat("es-CO",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Bogota"}).format(new Date(i.created_at))}</time> · Colombia</p></div><span className={`pulso-access-status ${i.status==="confirmed"?"confirmed":i.status==="uncertain"||i.status==="reserved"?"review":""}`}>{invitationLabels[i.status]}</span></div>)}</div></section>}
    {view==="list"&&invitations===null&&<p className="vento-card p-4 text-sm">No fue posible consultar las invitaciones.</p>}
    {view==="assign"&&canAssign&&<section className="vento-card max-w-3xl p-6"><h2 className="font-semibold">Asignar rol predeterminado por sede</h2><p className="mt-2 text-sm text-neutral-500">La persona debe tener una cuenta confirmada de Pulso.</p>{payload.sites.some(s=>s.active)?<form action={saveStaffAccess} className="mt-5 grid gap-4 md:grid-cols-3"><label className="text-sm">Correo de la cuenta<input name="email" type="email" required maxLength={320} className="vento-input mt-2" autoComplete="off"/></label><label className="text-sm">Sede<select name="site" required className="vento-input mt-2" defaultValue=""><option value="" disabled>Selecciona una sede</option>{payload.sites.filter(s=>s.active).map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><label className="text-sm">Rol<select name="role" required className="vento-input mt-2">{(["orders","cashier","waiter","delivery_manager","courier"] as const).map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select></label><input type="hidden" name="active" value="true"/><div className="md:col-span-3"><button className="vento-button" type="submit">Asignar acceso</button></div></form>:<p className="mt-4 text-sm text-neutral-600">No hay sedes activas disponibles. <Link href="/sites" className="underline">Administrar sedes</Link></p>}</section>}
    {view==="global"&&canGlobal&&canAssign&&<section className="vento-card max-w-3xl p-6"><h2 className="font-semibold">Asignar rol global</h2><p className="mt-2 text-sm text-neutral-500">Esta acción sustituye el rol global anterior. No modifica asignaciones por sede.</p><form action={saveStaffAccess} className="mt-5 grid gap-4 md:grid-cols-2"><label className="text-sm">Correo de la cuenta<input name="email" type="email" required maxLength={320} className="vento-input mt-2" autoComplete="off"/></label><label className="text-sm">Rol global<select name="role" required className="vento-input mt-2" defaultValue="support">{(["owner","admin","support"] as const).map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select></label><input type="hidden" name="active" value="true"/><label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="confirm_global" required/>Confirmo que quiero asignar o reemplazar el rol global.</label><div className="md:col-span-2"><button className="vento-button" type="submit">Guardar rol global</button></div></form></section>}
    {((view==="assign"&&!canAssign)||(view==="global"&&!(canGlobal&&canAssign)))&&<p className="vento-card p-4 text-sm" role="alert">No tienes autorización para esta acción.</p>}
    {view==="list"&&<section className="vento-card p-6">
    <div className="flex items-center gap-3"><span className="admin-home-icon"><AdminIcon section="access"/></span><h2 className="text-lg font-semibold tracking-tight">Asignaciones de roles base y globales</h2></div>
    <p className="mt-2 text-sm text-neutral-500">Los accesos desactivados se conservan para trazabilidad.</p>
    <div className="mt-5 space-y-3">{payload.assignments.length===0?<p className="text-sm text-neutral-500">Sin asignaciones.</p>:payload.assignments.map(a=>{
     const site=a.site_id?payload.sites.find(s=>s.id===a.site_id):null;
     const canChange=a.user_id!==user.id&&(a.is_active?canRevoke:canAssign)&&(a.site_id===null?canGlobal:owner||!protectedUsers.has(a.user_id));
     const canActivate=a.site_id===null||site?.active;
     return <div key={a.user_id+":"+String(a.site_id)+":"+a.role} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 p-4">
      <div className="flex min-w-0 items-center gap-3"><span className="admin-home-icon shrink-0"><AdminIcon section={a.site_id?"customers":"access"}/></span><div className="min-w-0"><p className="break-all text-sm font-medium">{a.email??"Cuenta sin correo"}</p><p className="mt-1 text-xs text-neutral-500">{roleLabels[a.role]} · {a.site_id?(site?.name??"Sede no disponible"):"Global"}</p><span className={`pulso-access-status mt-2 ${a.is_active?"confirmed":""}`}>{a.is_active?"Activo":"Desactivado"}</span></div></div>
      {canChange&&(a.is_active||canActivate)?<form action={saveStaffAccess}><input type="hidden" name="user" value={a.user_id}/><input type="hidden" name="site" value={a.site_id??""}/><input type="hidden" name="role" value={a.role}/><input type="hidden" name="active" value={String(!a.is_active)}/><input type="hidden" name="expected_active" value={String(a.is_active)}/>{a.site_id===null&&<label className="block text-xs mb-2"><input type="checkbox" name="confirm_global" required/> Confirmar cambio global</label>}<button className="vento-button vento-button--outline" type="submit">{a.is_active?"Desactivar":"Reactivar"}</button></form>:<span className="text-xs text-neutral-500">{a.user_id===user.id?"Tu cuenta":"Sin permiso de modificación"}</span>}
     </div>;
    })}</div>
   </section>}
   </>}
  </div>
 </AdminShell>;
}
