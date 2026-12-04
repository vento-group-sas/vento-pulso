import type { ReactNode } from "react";

export function AdminHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description: string; actions?: ReactNode }) {
  return <header className="admin-header">
    <div className="min-w-0">
      <p className="vento-eyebrow">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-[-.04em] text-[var(--vento-ink)] md:text-[36px]">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--vento-muted)]">{description}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </header>;
}
