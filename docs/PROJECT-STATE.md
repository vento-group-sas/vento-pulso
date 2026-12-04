# Estado vivo — Vento Pulso

2026-12-04 — E01, extracción inicial, rama feat/pulso-admin-foundation.

- PR #11 integrado (7955c13bcfdca61fc16f5715b66d2a4a2fb9e2be). Base visual real y acceso cerrado hasta conectar Auth/roles locales. No desplegar.
- Origen Pass 6069b0edf8131f0233952bed9570531b51905700:
- package.json : b8c1697d74d4927023cc77c0a001eaa02b3a9d43
- package-lock.json : 899f19e5ef0461abcd4987fcb1243b66135697b5
- next.config.ts : 5a94f087366ab0a2b2f2585d8ca9ae56f4429613
- tsconfig.json : 5d998c45a2a57b1397efb71748733e54095ce355
- eslint.config.mjs : 8bc6d2d3286563f0ce356c5a483512b7ce3428d5
- postcss.config.mjs : 61e36849cf7cfa9f1f71b4a3964a4953e3e243d3
- src/app/globals.css : b3ffa1d21e55ea99b83bda2af1c3125ca474ea2c
- src/app/layout.tsx : 77fc6cdd8f9da394348b1dd12e19994f510a703d
- src/components/admin/access-state.tsx : 362a24bcb252c1f216c82c5acf3aec14ff5ff888
- Logo Pulso original 0ce59059ba4339ee72afe226751b7bd146e090df.
- Lockfile recuperado: {"next":"16.4.6","react":"19.3.1","react-dom":"19.3.1","@supabase/ssr":"0.12.7","@supabase/supabase-js":"2.119.2","typescript":"5.9.3","tailwindcss":"4.3.5"}. No actualizado ni validado por instalación. Registro npm no resolvió DNS local (EAI_AGAIN); no se ejecutaron build, audit ni pruebas visuales. Revisar versiones estables y actualizar en entorno con npm, antes de cerrar E01.
- Siguiente: shell, primitivas, aislamiento de compilación raíz, CI; después E02 usuarios y permisos. Sin BD ni infraestructura.
