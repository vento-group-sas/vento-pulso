"use client";
import Link from "next/link";
import {useActionState,useState} from "react";
import {signIn} from "./actions";
import {AuthFrame} from "@/components/auth/auth-frame";
import {AuthSubmit} from "@/components/auth/auth-submit";

export function LoginForm({available,passwordUpdated}:{available:boolean;passwordUpdated:boolean}){
 const [state,action,busy]=useActionState(signIn,{message:""});
 const [visible,setVisible]=useState(false);
 const disabled=busy||!available;
 return <AuthFrame eyebrow="Cuenta de equipo" title="Iniciar sesión" description="Ingresa con tu cuenta de Vento Pulso para continuar con tu jornada." backHref={null}>
  {passwordUpdated&&<p role="status" className="pulso-auth-note mb-5">Si acabas de cambiar tu contraseña, ya puedes iniciar sesión con la nueva.</p>}
  {!available&&<p role="status" className="pulso-auth-alert mb-5">El acceso no está disponible en este momento.</p>}
  <form action={action} className="space-y-5">
   <div><label htmlFor="email" className="pulso-auth-label">Correo electrónico</label><input id="email" name="email" type="email" maxLength={320} required autoComplete="email" className="vento-input" placeholder="nombre@ejemplo.com" disabled={disabled}/></div>
   <div><label htmlFor="password" className="pulso-auth-label">Contraseña</label><div className="pulso-password-field"><input id="password" name="password" type={visible?"text":"password"} maxLength={1024} required autoComplete="current-password" className="vento-input" placeholder="Tu contraseña" disabled={disabled}/><button type="button" aria-pressed={visible} aria-controls="password" className="pulso-password-toggle" disabled={disabled} onClick={()=>setVisible(v=>!v)}>{visible?"Ocultar":"Mostrar"}</button></div></div>
   <AuthSubmit label="Iniciar sesión" pendingLabel="Ingresando…" disabled={disabled}/>
  </form>
  {state.message&&<p role="alert" className="pulso-auth-alert mt-5">{state.message}</p>}
  <Link href="/auth/forgot-password" className="pulso-auth-link mt-3">¿Olvidaste tu contraseña?</Link>
  <p className="mt-5 border-t border-neutral-200 pt-5 text-xs leading-5 text-neutral-500">Iniciar sesión no otorga permisos por sí solo. La administración gestiona las asignaciones de cada cuenta.</p>
 </AuthFrame>;
}
