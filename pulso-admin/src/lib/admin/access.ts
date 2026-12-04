import "server-only";
import { createClient } from "@/lib/supabase/server";

// Adapted from Pass Admin getAdminAccess. Backend decides membership and scope.
export async function getAdminAccess() {
  try {
    const client = await createClient();
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return { user: null, member: false, canManage: false };
    const [membership, manager] = await Promise.all([
      client.rpc("pulso_admin_is_member"),
      client.rpc("pulso_can_manage_sites"),
    ]);
    const member = !membership.error && membership.data === true;
    return { user, member, canManage: member && !manager.error && manager.data === true };
  } catch {
    return { user: null, member: false, canManage: false };
  }
}
