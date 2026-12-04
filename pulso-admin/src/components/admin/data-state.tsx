import Link from "next/link";

export function DataState({ title, description, href, action, error = false }: { title: string; description: string; href?: string; action?: string; error?: boolean; reference?: string }) {
  return <section className="vento-card p-7 md:p-9" role={error ? "alert" : undefined}>
    <p className="vento-eyebrow">{error ? "Conexión" : "Sin resultados"}</p>
    <h2 className="mt-2 text-lg font-semibold">{title}</h2>
    <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">{description}</p>
    {href && action && <Link href={href} className="vento-button vento-button--outline mt-5">{action}</Link>}
  </section>;
}
export function Status({ active, activeText = "Activo", inactiveText = "Inactivo" }: { active: boolean; activeText?: string; inactiveText?: string }) {
  return <span className="admin-status" data-active={active}>{active ? activeText : inactiveText}</span>;
}
export function Metric({ label, value, detail }: { label: string; value: number | string; detail?: string }) {
  return <article className="vento-card admin-metric"><p className="text-xs font-medium text-neutral-500">{label}</p><strong className="mt-4 block">{typeof value === "number" ? value.toLocaleString("es-CO") : value}</strong>{detail && <p className="mt-2 text-xs text-neutral-500">{detail}</p>}</article>;
}
