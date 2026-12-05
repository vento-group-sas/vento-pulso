"use client";
import {AuthSubmit} from "@/components/auth/auth-submit";
import {useActionState} from "react";
import {inviteStaffAccount} from "./invite-actions";
const messages:Record<string,string>={denied:"No tienes autorización para invitar cuentas.",invalid:"Introduce un correo válido distinto del tuyo.",unavailable:"Las invitaciones no están disponibles. Contacta con la administración.",exists:"Ya existe una cuenta con este correo. Revisa su acceso antes de continuar.",review:"Ya hay una solicitud registrada para este correo. Revisa las invitaciones; no se enviará otra automáticamente.",limited:"Se alcanzó el límite de invitaciones. Inténtalo más tarde.",uncertain:"No pudimos confirmar el resultado. Revisa las invitaciones y la cuenta antes de realizar otro intento."};
export function InviteForm(){
 const [state,action,pending]=useActionState(inviteStaffAccount,{result:""});
 return <form action={action} className="mt-5 space-y-4">
  <div><label htmlFor="invite-email" className="pulso-auth-label">Correo electrónico de la persona</label><input id="invite-email" name="invite_email" type="email" maxLength={320} required autoComplete="off" disabled={pending} className="vento-input" placeholder="nombre@ejemplo.com"/></div>
  <div className="pulso-auth-note"><div><p className="font-semibold">Antes de enviar</p><p className="mt-2 text-xs leading-5 text-neutral-600">La persona recibirá un correo para confirmar su cuenta y establecer su contraseña. Los permisos se asignan después.</p></div></div>
  <AuthSubmit label="Enviar invitación" pendingLabel="Enviando…" disabled={pending}/>
  {state.result&&<p role="alert" className="pulso-auth-alert">{messages[state.result]??messages.uncertain}</p>}
 </form>;
}
