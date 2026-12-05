import Image from "next/image";
import Link from "next/link";
import type {ReactNode} from "react";
import {AdminIcon} from "@/components/admin/admin-icon";

// Shared visual system for all authentication journeys; matches Pulso email and Admin.
export function AuthFrame({eyebrow,title,description,children,step,backHref="/login"}:{eyebrow:string;title:string;description:string;children:ReactNode;step?:1|2;backHref?:string|null}){
 return <main className="pulso-auth">
  <aside className="pulso-auth-brand">
   <div className="pulso-auth-identity"><Image src="/pulso.svg" width={66} height={54} alt="" priority/><div><p className="text-xl font-semibold tracking-tight">Vento Pulso</p><p className="vento-eyebrow mt-1">Centro de operaciones</p></div></div>
   <div className="pulso-auth-editorial">
    <p className="vento-eyebrow">Vento Group / Operaciones</p>
    <div className="pulso-auth-rule"/>
    <p className="text-4xl font-semibold leading-[1.08] tracking-[-.045em] xl:text-6xl">Cada operación.<br/>Un mismo pulso.</p>
    <p className="mt-5 max-w-sm text-sm leading-7 text-neutral-600">Tu espacio de trabajo para gestionar ventas, equipos y operaciones.</p>
    <div className="pulso-auth-note"><AdminIcon section="access" size={24}/><div><p className="font-semibold">Tu cuenta, tus permisos.</p><p className="mt-1 text-xs leading-5 text-neutral-600">Acceso individual y autorizado por tu organización.</p></div></div>
   </div>
   <p className="pulso-auth-footer">VENTO GROUP · ADMINISTRACIÓN INTERNA</p>
  </aside>
  <section className="pulso-auth-content">
   <div className="pulso-auth-card">
    <div className="pulso-auth-card-top"><span className="pulso-auth-symbol"><AdminIcon section="access" size={26}/></span><span className="vento-eyebrow">Acceso seguro</span></div>
    {step&&<div className="pulso-auth-steps" aria-label={`Paso ${step} de 2`}><span className={step===1?"current":"complete"}>01 · Verificar acceso</span><span className={step===2?"current":""}>02 · Contraseña</span></div>}
    <p className="vento-eyebrow mt-5">{eyebrow}</p>
    <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-neutral-950 sm:text-4xl">{title}</h1>
    <p className="mt-3 text-sm leading-6 text-neutral-600">{description}</p>
    <div className="mt-7">{children}</div>
    {backHref&&<div className="mt-7 border-t border-neutral-200 pt-5"><Link href={backHref} className="pulso-auth-link"><AdminIcon section="back" size={16}/> Volver al inicio de sesión</Link></div>}
   </div>
   <p className="mt-5 text-center text-xs leading-5 text-neutral-500">Vento Pulso · Uso exclusivo del equipo autorizado.</p>
  </section>
 </main>;
}
