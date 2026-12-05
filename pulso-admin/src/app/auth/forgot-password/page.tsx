import {authLinkSettings} from "@/lib/supabase/auth-links";
import {RecoveryForm} from "./recovery-form";
export const dynamic="force-dynamic";
export default function ForgotPassword(){return <RecoveryForm available={!!authLinkSettings()}/>;}
