import { getSupabaseConfig } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";
export const dynamic = "force-dynamic";
export default async function LoginPage({searchParams}:{searchParams:Promise<{password?:string}>}) {
 const {password}=await searchParams;
 return <LoginForm available={!!getSupabaseConfig()} passwordUpdated={password==="updated"} />;
}
