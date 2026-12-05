"use client";
import {useState} from "react";
import {savePassword} from "./actions";
import {AuthSubmit} from "@/components/auth/auth-submit";

export function PasswordForm({account}:{account:string}){
 const [password,setPassword]=useState("");
 const [confirmation,setConfirmation]=useState("");
 const [visible,setVisible]=useState(false);
 const mismatch=confirmation.length>0&&password!==confirmation;
 const matches=confirmation.length>0&&password===confirmation;
 return <form action={savePassword} className="space-y-5">
  <input type="hidden" name="account" value={account}/>
  <div>
   <label htmlFor="new-password" className="pulso-auth-label">Nueva contraseña</label>
   <div className="pulso-password-field">
    <input id="new-password" name="password" type={visible?"text":"password"} required maxLength={128} autoComplete="new-password" className="vento-input" placeholder="Escribe tu contraseña" value={password} onChange={e=>setPassword(e.target.value)}/>
    <button type="button" aria-pressed={visible} aria-controls="new-password confirm-password" className="pulso-password-toggle" onClick={()=>setVisible(v=>!v)}>{visible?"Ocultar":"Mostrar"}</button>
   </div>
  </div>
  <div>
   <label htmlFor="confirm-password" className="pulso-auth-label">Confirma tu contraseña</label>
   <input id="confirm-password" name="confirmation" type={visible?"text":"password"} required maxLength={128} autoComplete="new-password" className="vento-input" placeholder="Vuelve a escribirla" value={confirmation} onChange={e=>setConfirmation(e.target.value)} aria-invalid={mismatch} aria-describedby="password-match"/>
   <p id="password-match" aria-live="polite" className={`mt-2 text-xs ${mismatch?"text-red-800":matches?"text-emerald-800":"text-neutral-500"}`}>{mismatch?"Las contraseñas no coinciden.":matches?"Las contraseñas coinciden.":"Confirma que escribiste la misma contraseña."}</p>
  </div>
  <div className="pulso-auth-note"><div><p className="font-semibold">Protege tu cuenta</p><p className="mt-1 text-xs leading-5 text-neutral-600">Usa una contraseña larga, única y difícil de adivinar. Se validarán los requisitos de seguridad de tu organización al guardarla.</p></div></div>
  <AuthSubmit label="Guardar contraseña" pendingLabel="Guardando…" disabled={!password||!confirmation||mismatch}/>
 </form>;
}
