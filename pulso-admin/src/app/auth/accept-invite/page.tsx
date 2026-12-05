import Link from "next/link";
import {getSupabaseConfig} from "@/lib/supabase/config";
import {readAuthToken} from "@/lib/supabase/auth-link-contract";
import {createClient} from "@/lib/supabase/server";
import {AuthFrame} from "@/components/auth/auth-frame";
import {AuthSubmit} from "@/components/auth/auth-submit";
import {acceptInvitation} from "./actions";
export const dynamic="force-dynamic";
export const metadata={referrer:"no-referrer"} as const;
export default async function AuthLinkPage({searchParams}:{searchParams:Promise<{token_hash?:string;type?:string;error?:string}>}){
 const params=await searchParams;
 let signedIn=false;
 if(getSupabaseConfig()){try{signedIn=!!(await (await createClient()).auth.getUser()).data.user;}catch{/* GET never consumes a token. */}}
 const token=getSupabaseConfig()?readAuthToken(params.token_hash,params.type,"invite"):null;
 return <AuthFrame eyebrow="Invitación de equipo" title="Bienvenido a Pulso." description="Confirma tu invitación para verificar tu correo y crear tu contraseña individual." step={1}>
  {signedIn?<div className="space-y-4"><p className="pulso-auth-alert" role="status">Ya tienes una sesión iniciada. Ciérrala y vuelve a abrir el enlace original para continuar con la cuenta correcta.</p><form action="/auth/signout" method="post"><AuthSubmit label="Cerrar sesión"/></form></div>:token&&!params.error?<div className="space-y-5">
   <div className="pulso-auth-note"><div><p className="font-semibold">Tu próximo paso</p><p className="mt-1 text-xs leading-5 text-neutral-600">Establecerás una contraseña y después la administración asignará tus permisos.</p></div></div>
   <form action={acceptInvitation}><input name="token_hash" type="hidden" value={token}/><AuthSubmit label="Aceptar invitación"/></form>
  </div>:<div className="space-y-4"><p role="alert" className="pulso-auth-alert">La invitación no es válida o ha caducado. Contacta con la administración para revisar tu acceso.</p><Link href="/login" className="vento-button w-full">Ir al inicio de sesión</Link></div>}
 </AuthFrame>;
}
