import Link from "next/link";
import {randomUUID} from "node:crypto";
import {redirect} from "next/navigation";
import {AdminShell} from "@/components/admin/admin-shell";
import {AdminHeader} from "@/components/admin/admin-header";
import {AdminIcon} from "@/components/admin/admin-icon";
import {AccessState} from "@/components/admin/access-state";
import {DataState,Status,Metric} from "@/components/admin/data-state";
import {adminNavigation} from "@/lib/admin/navigation";
import {getAdminAccess} from "@/lib/admin/access";
import {getSupabaseConfig} from "@/lib/supabase/config";
import {createClient} from "@/lib/supabase/server";
import {decodeSites,type Site} from "@/lib/admin/site-contract";
import {SiteForm} from "./site-form";
export const dynamic="force-dynamic";
export default async function SitesPage({searchParams}:{searchParams:Promise<{view?:string;site?:string;result?:string}>}){
 if(!getSupabaseConfig())redirect("/login");
 const {user,member,canManage}=await getAdminAccess();
 if(!user)redirect("/login");
 if(!member||!canManage)return <AccessState/>;
 let sites:Site[]|null=null;
 let canManageIdentity=false;
 try{const client=await createClient();const [list,identity]=await Promise.all([client.rpc("pulso_list_sites"),client.rpc("pulso_can_manage_site_identity")]);if(!list.error)sites=decodeSites(list.data);canManageIdentity=!identity.error&&identity.data===true;}catch{/* Distinguish error from empty data. */}
 const query=await searchParams;
 const view=["new","detail","edit","activation"].includes(query.view??"")?query.view:"list";
 const selected=sites?.find(s=>s.id===query.site);
 const title=view==="new"?"Nueva sede":view==="edit"?"Editar sede":view==="activation"?(selected?.is_active?"Desactivar sede":"Activar sede"):view==="detail"?selected?.name??"Detalle de sede":"Sedes";
 const detail=selected?"/sites?view=detail&site="+selected.id:"/sites";
 return <AdminShell activeSection="sites" userEmail={user.email??"Mi cuenta"} canManage={canManage} navigation={adminNavigation(canManage)}>
 <AdminHeader eyebrow="Vento Pulso / Sistema" title={title} description="Administra los establecimientos donde opera tu equipo." actions={view==="list"&&sites&&canManageIdentity?<Link href="/sites?view=new" className="vento-button min-h-12">Nueva sede</Link>:view!=="list"?<Link href={view==="edit"||view==="activation"?detail:"/sites"} className="vento-button vento-button--outline min-h-12">← Volver</Link>:undefined}/>
 <div className="mt-6 space-y-6">
 {sites===null?<DataState error title="No pudimos consultar las sedes" description="Inténtalo nuevamente." href="/sites" action="Volver a intentar"/>:
 (view==="new"||view==="edit")&&!canManageIdentity?<DataState title="Administración empresarial" description="La creación y edición de establecimientos está reservada a la autoridad empresarial." href="/sites" action="Ver sedes"/>:
 view==="list"?<>
 <div className="grid gap-3 sm:grid-cols-3"><Metric label="Sedes registradas" value={sites.length}/><Metric label="Activas" value={sites.filter(s=>s.is_active).length}/><Metric label="Inactivas" value={sites.filter(s=>!s.is_active).length}/></div>
 {sites.length===0?<DataState title={canManageIdentity?"Crea tu primera sede":"No hay sedes registradas"} description={canManageIdentity?"Registra un establecimiento y actívalo cuando esté listo para asignar accesos.":"La administración empresarial debe registrar los establecimientos."} href={canManageIdentity?"/sites?view=new":undefined} action={canManageIdentity?"Crear sede":undefined}/>:<section className="vento-card p-6"><h2 className="text-lg font-semibold">Establecimientos</h2><div className="mt-4 space-y-3">{sites.map(s=><Link key={s.id} href={"/sites?view=detail&site="+s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 p-4 hover:border-neutral-400"><div className="flex items-center gap-3 min-w-0"><span className="admin-home-icon shrink-0"><AdminIcon section="sites"/></span><div className="min-w-0"><p className="font-medium break-words">{s.name}</p><p className="text-sm text-neutral-500 break-words">{[s.type,s.address].filter(Boolean).join(" · ")||"Sin datos adicionales"}</p></div></div><div className="flex items-center gap-3"><Status active={s.is_active} activeText="Activa" inactiveText="Inactiva"/><AdminIcon section="arrow"/></div></Link>)}</div></section>}
 </>:view==="new"?<section className="vento-card max-w-3xl p-6"><h2 className="mb-5 font-semibold">Información del establecimiento</h2><SiteForm request={randomUUID()}/></section>:!selected?<DataState title="Sede no disponible" description="Regresa al listado para seleccionar una sede." href="/sites" action="Ver sedes"/>:view==="detail"?<>
 {query.result==="saved"&&<p role="status" className="vento-card p-4 text-sm">Cambios guardados correctamente.</p>}
 <section className="vento-card max-w-3xl p-6"><div className="flex justify-between gap-3"><h2 className="text-lg font-semibold">Información de la sede</h2><Status active={selected.is_active} activeText="Activa" inactiveText="Inactiva"/></div><dl className="mt-5 grid gap-5 sm:grid-cols-2">{[["Nombre",selected.name],["Tipo",selected.type],["Dirección",selected.address],["Coordenadas",selected.latitude===null?null:selected.latitude+", "+selected.longitude]].map(([label,value])=><div key={label}><dt className="text-xs text-neutral-500">{label}</dt><dd className="mt-1 break-words text-sm">{value||"Sin registrar"}</dd></div>)}</dl><div className="mt-6 flex flex-wrap gap-3">{canManageIdentity&&<Link className="vento-button min-h-12" href={"/sites?view=edit&site="+selected.id}>Editar sede</Link>}<Link className="vento-button vento-button--outline min-h-12" href={"/sites?view=activation&site="+selected.id}>{selected.is_active?"Desactivar":"Activar"} sede</Link>{selected.is_active&&<Link className="vento-button vento-button--outline min-h-12" href="/access?view=assign">Asignar acceso</Link>}</div></section>
 </>:<section className="vento-card max-w-3xl p-6"><h2 className="mb-5 font-semibold">{view==="activation"?selected.name:"Información del establecimiento"}</h2><SiteForm key={selected.id+":"+selected.revision+":"+view} site={selected} activation={view==="activation"}/></section>}
 </div></AdminShell>;
}
