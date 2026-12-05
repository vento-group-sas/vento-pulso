import Link from "next/link";
import {getSupabaseConfig} from "@/lib/supabase/config";
import {readAuthToken} from "@/lib/supabase/auth-link-contract";
import {createClient} from "@/lib/supabase/server";
import {acceptInvitation} from "./actions";

export const dynamic="force-dynamic";
export const metadata={referrer:"no-referrer"} as const;
export default async function AcceptInvitation({searchParams}:{searchParams:Promise<{token_hash?:string;type?:string;error?:string}>}){
 const params=await searchParams;
 let signedIn=false;
 if(getSupabaseConfig()){try{signedIn=!!(await (await createClient()).auth.getUser()).data.user;}catch{/* Do not consume links on GET. */}}
 const token=getSupabaseConfig()?readAuthToken(params.token_hash,params.type,"invite"):null;
 return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6">
  <h1 className="text-3xl font-semibold">Invitación a Vento Pulso</h1>
  {signedIn?<><p className="text-sm">Ya tienes una sesión iniciada. Cierra sesión antes de aceptar una invitación de otra cuenta y vuelve a abrir el enlace original.</p><form action="/auth/signout" method="post"><button className="vento-button">Cerrar sesión</button></form></>:token&&!params.error?<><p className="text-sm text-neutral-600">Confirma esta invitación para verificar tu correo y establecer una contraseña individual.</p><form action={acceptInvitation}><input name="token_hash" type="hidden" value={token}/><button className="vento-button" type="submit">Aceptar invitación</button></form></>:<><p className="text-sm">La invitación no es válida o ha caducado. Solicita ayuda al administrador de Vento Pulso.</p><Link href="/login" className="underline">Ir al inicio de sesión</Link></>}
 </main>;
}
