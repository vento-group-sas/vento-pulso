import { redirect } from "next/navigation";
import { AccessState } from "@/components/admin/access-state";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminHeader } from "@/components/admin/admin-header";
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
      navigation={[{ title: "", entries: [{ section: "overview", href: "/", label: "Inicio", description: "Centro de operaciones." }] }]}>
      <AdminHeader eyebrow="Vento Pulso" title="Centro de operaciones" description="Administra las operaciones de tu negocio." />
      <div className="mt-6">
        <DataState title="No hay módulos disponibles" description="Las secciones autorizadas aparecerán aquí cuando estén disponibles para tu cuenta." />
      </div>
    </AdminShell>
  );
}
