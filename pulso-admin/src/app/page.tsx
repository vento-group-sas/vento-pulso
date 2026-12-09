import { redirect } from "next/navigation";
import { AccessState } from "@/components/admin/access-state";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminHeader } from "@/components/admin/admin-header";
import { NavigationCard } from "@/components/admin/navigation-card";
import { adminNavigation } from "@/lib/admin/navigation";
import { DataState } from "@/components/admin/data-state";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAdminAccess } from "@/lib/admin/access";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!getSupabaseConfig()) redirect("/login");
  const { user, member, canManage } = await getAdminAccess();
  if (!user) redirect("/login");
  if (!member) return <AccessState />;
  return (
    <AdminShell activeSection="overview" userEmail={user.email ?? "Mi cuenta"} canManage={canManage}
      navigation={adminNavigation(canManage)}>
      <AdminHeader eyebrow="Vento Pulso" title="Centro de operaciones" description="Administra las operaciones de tu negocio." />
      <div className="mt-6">
        {canManage ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><NavigationCard href="/access" icon="access" heading="h2" title="Accesos" description="Consulta las asignaciones de roles globales y por sede."/><NavigationCard href="/sites" icon="sites" heading="h2" title="Sedes" description="Administra los establecimientos de tu negocio."/></div> : <DataState title="No hay módulos disponibles" description="Las secciones autorizadas aparecerán aquí cuando estén disponibles para tu cuenta." />}
      </div>
    </AdminShell>
  );
}
