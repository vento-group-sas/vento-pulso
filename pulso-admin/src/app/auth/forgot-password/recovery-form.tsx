"use client";
import Link from "next/link";
import {useActionState} from "react";
import {requestRecovery} from "./actions";

export function RecoveryForm({available}:{available:boolean}){
 const [state,action,busy]=useActionState(requestRecovery,{state:""});
 return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6">
  <h1 className="text-3xl font-semibold">Recuperar contraseña</h1>
  {!available?<p role="status" className="text-sm">La recuperación no está disponible en este momento. Contacta con la administración.</p>:state.state==="requested"?<p role="status" className="text-sm">Si el correo corresponde a una cuenta y el servicio de correo está disponible, recibirás instrucciones. Si no llegan, revisa el correo no deseado o contacta con la administración.</p>:<form action={action} className="space-y-4"><label className="admin-field">Correo electrónico<input name="email" type="email" maxLength={320} autoComplete="email" required disabled={busy}/></label><button className="vento-button" type="submit" disabled={busy}>{busy?"Enviando…":"Solicitar recuperación"}</button></form>}
  {["invalid","limited","unavailable"].includes(state.state)&&<p role="alert" className="text-sm">No se pudo completar la solicitud. Revisa el correo o inténtalo más tarde.</p>}
  <Link href="/login" className="text-sm underline">Volver al inicio de sesión</Link>
 </main>;
}
