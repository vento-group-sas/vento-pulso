"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "./actions";

export function LoginForm({ available }: { available: boolean }) {
  const [state, formAction, busy] = useActionState(signIn, { message: "" });
  const disabled = busy || !available;
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_1fr]">
      <section className="flex flex-col justify-between border-r border-neutral-200 px-7 py-8 md:px-14 md:py-12">
        <div>
          <Image src="/pulso.svg" alt="Vento Pulso" width={150} height={122} priority className="vento-logo" />
          <p className="vento-eyebrow mt-5">Vento Pulso · Administración</p>
        </div>
        <div className="my-16 max-w-lg">
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.05em] text-black md:text-6xl">La operación también se administra.</h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-neutral-500">Un espacio de trabajo propio para gestionar ventas y operaciones de Vento Pulso.</p>
        </div>
        <p className="text-[10px] uppercase tracking-[.2em] text-neutral-400">VENTO GROUP · INTERNAL MANAGEMENT</p>
      </section>
      <section className="flex items-center justify-center px-7 py-16 md:px-14">
        <div className="w-full max-w-sm">
          
          <p className="vento-eyebrow mt-12">Acceso autorizado</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-black">Iniciar sesión</h2>
          <p className="mt-3 text-sm leading-6 text-neutral-500">Ingresa con el correo y la contraseña de tu cuenta administrativa de Vento Pulso.</p>
          {!available && <p role="status" className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">El acceso no está disponible en este momento.</p>}
          <form action={formAction} className="mt-9 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-neutral-700" htmlFor="email">Correo electrónico</label>
              <input id="email" name="email" type="email" maxLength={320} required autoComplete="email" className="vento-input" placeholder="nombre@ventogroup.com" disabled={disabled} />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold text-neutral-700" htmlFor="password">Contraseña</label>
              <input id="password" name="password" type="password" maxLength={1024} required autoComplete="current-password" className="vento-input" placeholder="Contraseña de tu cuenta" disabled={disabled} />
            </div>
            <button type="submit" disabled={disabled} className="vento-button w-full">
              {busy ? "Ingresando..." : "Iniciar sesión"} <span aria-hidden>→</span>
            </button>
          </form>
          <Link href="/auth/forgot-password" className="mt-5 inline-block text-sm underline">¿Olvidaste tu contraseña?</Link>
          {state.message && <p role="alert" className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-600">{state.message}</p>}
          <p className="mt-10 text-[10px] leading-5 text-neutral-400">Solo las cuentas con un acceso interno activo en Pulso pueden entrar. Iniciar sesión no otorga permisos por sí solo.</p>
        </div>
      </section>
    </main>
  );
}
