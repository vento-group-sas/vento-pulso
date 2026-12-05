import Link from "next/link";
import {getSupabaseConfig} from "@/lib/supabase/config";
import {createClient} from "@/lib/supabase/server";
import {AuthFrame} from "@/components/auth/auth-frame";
import {AuthSubmit} from "@/components/auth/auth-submit";
import {PasswordForm} from "./password-form";
export const dynamic="force-dynamic";
export const metadata={referrer:"no-referrer"} as const;
export default async function PasswordPage({searchParams}:{searchParams:Promise<{error?:string}>}){
 const user=await (async()=>{try{return getSupabaseConfig()?(await (await createClient()).auth.getUser()).data.user:null;}catch{return null;}})();
 const {error}=await searchParams;
 const message=error==="weak"?"La contraseña no cumple los requisitos de seguridad del proyecto. Prueba con una más larga y difícil de adivinar.":error==="same"?"Elige una contraseña distinta de la anterior.":error==="invalid"?"Comprueba que las contraseñas coincidan y que no estén vacías.":"No pudimos guardar la contraseña. Comprueba que la sesión siga activa e inténtalo de nuevo.";
 return <AuthFrame eyebrow="Configuración de cuenta" title="Establece tu contraseña" description="Crea tu contraseña individual para iniciar sesión en Vento Pulso." step={2}>
  {!user?<div className="space-y-4"><p className="pulso-auth-alert" role="alert">Necesitas una sesión válida. Abre la invitación o solicita un nuevo enlace.</p><Link href="/auth/forgot-password" className="vento-button w-full">Recuperar contraseña</Link></div>:<>
   <div className="pulso-auth-account"><p className="vento-eyebrow">Cuenta verificada</p><p className="mt-2 break-all text-sm font-semibold">{user.email??"Cuenta interna"}</p></div>
   {error==="signout"?<div className="space-y-4"><p role="alert" className="pulso-auth-alert">La contraseña se guardó, pero no se confirmó el cierre de sesión. No vuelvas a guardarla.</p><form action="/auth/signout" method="post"><AuthSubmit label="Cerrar sesión"/></form></div>:<>
    {error&&<p className="pulso-auth-alert mb-5" role="alert">{message}</p>}
    <PasswordForm account={user.id}/>
   </>}
  </>}
 </AuthFrame>;
}
