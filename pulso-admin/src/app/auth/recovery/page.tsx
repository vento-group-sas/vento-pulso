import Link from "next/link";
import {getSupabaseConfig} from "@/lib/supabase/config";
import {readAuthToken} from "@/lib/supabase/auth-link-contract";
import {createClient} from "@/lib/supabase/server";
import {acceptRecovery} from "./actions";

export const dynamic="force-dynamic";
export const metadata={referrer:"no-referrer"} as const;
export default async function AcceptRecovery({searchParams}:{searchParams:Promise<{token_hash?:string;type?:string;error?:string}>}){
 const params=await searchParams;
 let signedIn=false;
 if(getSupabaseConfig()){try{signedIn=!!(await (await createClient()).auth.getUser()).data.user;}catch{/* Do not consume links on GET. */}}
 const token=getSupabaseConfig()?readAuthToken(params.token_hash,params.type,"recovery"):null;
 return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6">
  <h1 className="text-3xl font-semibold">Recuperar contraseña</h1>
  {signedIn?<><p className="text-sm">Ya tienes una sesión iniciada. Cierra sesión antes de usar un enlace de recuperación y vuelve a abrir el enlace original.</p><form action="/auth/signout" method="post"><button className="vento-button">Cerrar sesión</button></form></>:token&&!params.error?<><p className="text-sm text-neutral-600">Confirma la recuperación para establecer una nueva contraseña.</p><form action={acceptRecovery}><input name="token_hash" type="hidden" value={token}/><button className="vento-button" type="submit">Continuar</button></form></>:<><p className="text-sm">El enlace no es válido o ha caducado. Solicita una nueva recuperación.</p><Link href="/auth/forgot-password" className="underline">Solicitar otro enlace</Link></>}
 </main>;
}
