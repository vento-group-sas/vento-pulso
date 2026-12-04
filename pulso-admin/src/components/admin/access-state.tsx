import Image from "next/image";

// Fail closed until the local authorization backend is connected.
export function AccessState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 py-12">
      <section className="w-full max-w-md">
        <Image src="/pulso.svg" alt="Vento Pulso" width={130} height={106} priority className="vento-logo mb-8" />
        <p className="vento-eyebrow">Control de acceso</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">Acceso no disponible</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-500">
          El acceso al panel permanece cerrado. Contacta con la administración de tu sede.
        </p>
        <form action="/auth/signout" method="post" className="mt-7">
          <button type="submit" className="vento-button vento-button--outline">Cerrar sesión</button>
        </form>
      </section>
    </main>
  );
}
