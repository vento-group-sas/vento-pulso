import Link from "next/link";
import {getSupabaseConfig} from "@/lib/supabase/config";
import {createClient} from "@/lib/supabase/server";
import {savePassword} from "./actions";

export const dynamic="force-dynamic";
export default async function PasswordPage({searchParams}:{searchParams:Promise<{error?:string}>}){
 const user=await (async()=>{try{return getSupabaseConfig()?(await (await createClient()).auth.getUser()).data.user:null;}catch{return null;}})();
 const {error}=await searchParams;
 return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6">
  <h1 className="text-3xl font-semibold">Establecer contraseña</h1>
  {!user?<><p>Necesitas una sesión válida. Abre la invitación o solicita otro enlace de recuperación.</p><Link href="/auth/forgot-password" className="underline">Recuperar contraseña</Link></>:<>
   <p className="break-all text-sm text-neutral-600">Cuenta: {user.email}</p>
   {error!=="signout"&&<form action={savePassword} className="space-y-4">
    <input type="hidden" name="account" value={user.id}/>
    <label className="admin-field">Nueva contraseña<input type="password" name="password" required minLength={12} maxLength={128} autoComplete="new-password"/></label>
    <label className="admin-field">Repetir contraseña<input type="password" name="confirmation" required minLength={12} maxLength={128} autoComplete="new-password"/></label>
    <p className="text-xs text-neutral-500">Usa al menos 12 caracteres y una contraseña que no utilices en otros servicios.</p>
    <button className="vento-button" type="submit">Guardar contraseña</button>
   </form>}
   {error==="signout"?<div role="alert" className="space-y-3 text-sm">La contraseña se guardó, pero no se confirmó el cierre de sesión. No vuelvas a guardarla.<form action="/auth/signout" method="post"><button className="vento-button" type="submit">Cerrar sesión</button></form></div>:error?<p role="alert" className="text-sm text-red-800">No se pudo guardar. Comprueba que las contraseñas coincidan, cumplan los requisitos y que continúes en la misma cuenta.</p>:null}
  </>}
 </main>;
}
