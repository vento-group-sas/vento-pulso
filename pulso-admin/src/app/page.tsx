import { redirect } from "next/navigation";
import { AccessState } from "@/components/admin/access-state";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!getSupabaseConfig()) redirect("/login");
  let signedIn = false;
  try {
    const client = await createClient();
    const { data, error } = await client.auth.getUser();
    signedIn = !error && !!data.user;
  } catch { /* Never grant access on an Auth failure. */ }
  if (!signedIn) redirect("/login");
  // Authenticated is not authorized. Local membership, roles and scopes
  // are not yet installed. No shell or protected data is returned.
  return <AccessState />;
}
