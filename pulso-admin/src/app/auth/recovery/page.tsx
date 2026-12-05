import Link from "next/link";
import {getSupabaseConfig} from "@/lib/supabase/config";
import {readAuthToken} from "@/lib/supabase/auth-link-contract";
import {createClient} from "@/lib/supabase/server";
import {AuthFrame} from "@/components/auth/auth-frame";
import {AuthSubmit} from "@/components/auth/auth-submit";
import {acceptRecovery} from "./actions";
export const dynamic="force-dynamic";
export const metadata={referrer:"no-referrer"} as const;
export default async function AuthLinkPage({searchParams}:{searchParams:Promise<{token_hash?:string;type?:string;error?:string}>}){
 const params=await searchParams;
 let signedIn=false;
 if(getSupabaseConfig()){try{signedIn=!!(await (await createClient()).auth.getUser()).data.user;}catch{/* GET never consumes a token. */}}
 const token=getSupabaseConfig()?readAuthToken(params.token_hash,params.type,"recovery"):null;
 return <AuthFrame eyebrow="Recuperación de cuenta" title="Recupera tu acceso." description="Confirma la solicitud para establecer una nueva contraseña de tu cuenta." step={1}>
  {signedIn?<div className="space-y-4"><p className="pulso-auth-alert" role="status">Ya tienes una sesión iniciada. Ciérrala y vuelve a abrir el enlace original para continuar con la cuenta correcta.</p><form action="/auth/signout" method="post"><AuthSubmit label="Cerrar sesión"/></form></div>:token&&!params.error?<div className="space-y-5">
   <div className="pulso-auth-note"><div><p className="font-semibold">Confirma la solicitud</p><p className="mt-1 text-xs leading-5 text-neutral-600">Después de confirmar, podrás elegir una nueva contraseña. El enlace no se consume hasta que continúes.</p></div></div>
   <form action={acceptRecovery}><input name="token_hash" type="hidden" value={token}/><AuthSubmit label="Continuar"/></form>
  </div>:<div className="space-y-4"><p role="alert" className="pulso-auth-alert">El enlace no es válido o ha caducado. Solicita una nueva recuperación.</p><Link href="/auth/forgot-password" className="vento-button w-full">Solicitar otro enlace</Link></div>}
 </AuthFrame>;
}
