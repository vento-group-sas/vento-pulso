"use client";
import {useActionState} from "react";
import {requestRecovery} from "./actions";
import {AuthFrame} from "@/components/auth/auth-frame";
import {AuthSubmit} from "@/components/auth/auth-submit";
export function RecoveryForm({available}:{available:boolean}){
 const [state,action,busy]=useActionState(requestRecovery,{state:""});
 return <AuthFrame eyebrow="Recuperación de cuenta" title="Recupera tu acceso." description="Introduce el correo de tu cuenta de Pulso para solicitar un enlace de recuperación.">
  {!available?<p role="status" className="pulso-auth-alert">La recuperación no está disponible en este momento. Contacta con la administración.</p>:state.state==="requested"?<div className="pulso-auth-note" role="status"><div><p className="font-semibold">Revisa tu bandeja de entrada</p><p className="mt-2 text-sm leading-6 text-neutral-600">Si el correo corresponde a una cuenta y el servicio está disponible, recibirás instrucciones. Revisa también el correo no deseado.</p></div></div>:<form action={action} className="space-y-5"><div><label htmlFor="recovery-email" className="pulso-auth-label">Correo electrónico</label><input id="recovery-email" name="email" type="email" maxLength={320} autoComplete="email" required disabled={busy} className="vento-input" placeholder="nombre@ejemplo.com"/></div><AuthSubmit label="Enviar enlace de recuperación" pendingLabel="Solicitando…" disabled={busy}/></form>}
  {["invalid","limited","unavailable"].includes(state.state)&&<p role="alert" className="pulso-auth-alert mt-4">No se pudo completar la solicitud. Revisa el correo o inténtalo más tarde.</p>}
 </AuthFrame>;
}
