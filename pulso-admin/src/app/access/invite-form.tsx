"use client";
import {useActionState} from "react";
import {inviteStaffAccount} from "./invite-actions";
const messages:Record<string,string>={denied:"No tienes autorización para invitar cuentas.",invalid:"Introduce un correo válido distinto del tuyo.",unavailable:"Las invitaciones no están disponibles. Contacta con la administración.",exists:"Ya existe una cuenta con este correo. Revisa su acceso antes de continuar.",review:"Ya hay una solicitud registrada para este correo. Revisa las invitaciones; no se enviará otra automáticamente.",limited:"Se alcanzó el límite de invitaciones. Inténtalo más tarde.",uncertain:"No pudimos confirmar el resultado. Revisa las invitaciones y la cuenta antes de realizar otro intento."};
export function InviteForm(){
 const [state,action,pending]=useActionState(inviteStaffAccount,{result:""});
 return <form action={action} className="mt-5 space-y-4">
  <label className="admin-field">Correo electrónico<input name="invite_email" type="email" maxLength={320} required autoComplete="off" disabled={pending}/></label>
  <p className="text-sm text-neutral-600">La persona recibirá una invitación para confirmar su correo y establecer su contraseña. Los permisos se asignan después.</p>
  <button type="submit" className="vento-button" disabled={pending}>{pending?"Enviando…":"Enviar invitación"}</button>
  {state.result&&<p role="alert" className="text-sm">{messages[state.result]??messages.uncertain}</p>}
 </form>;
}
