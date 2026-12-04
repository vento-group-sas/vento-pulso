# E01/E02 — Manifiesto de extracción administrativa y evidencia de identidad

Fecha 2026-12-04. Estado: preparación técnica parcial, no código extraído. Fuente Pass 9cefbb671ee43bbad06817364daea507ece7f99f. Pulso base 69e1656c91918c55ff2000ebc6e6ff74b3574942. Complementa hoja de ruta y AGENTS.md.

## Evidencia de cierre estático acotado

- migration/pulso-admin-import-roots-v1.json y migration/pulso-admin-import-closure-v1.json: 15 raíces, 23 archivos leídos, 49 referencias literales (26 locales), cero referencias locales sin localizar y cero destinos locales pendientes de lectura. Una primera ejecución excedió el límite de llamadas; se repitió por lotes y se verificó el cierre. Análisis léxico, no compilación ni prueba de todos los imports dinámicos, CSS, rutas, assets o dependencias runtime. El conjunto incluye página home, login y proxy, cuya activación depende de E02.
- migration/pulso-identity-db-metadata-v1.json: 11 tablas, 62 columnas, 10 políticas y cuatro triggers; todas con RLS. Evidencia de constraints, índices, owners, ACL de tabla/columna y nombres de roles. No contiene filas de clientes o empleados.
- migration/pulso-identity-function-metadata-v1.json: 34 firmas instaladas, 13 SECURITY DEFINER, ninguna con EXECUTE anon, las 13 con search_path explícito; 28 con EXECUTE authenticated, incluidas funciones privadas. Huellas DDL coinciden con captura anterior. El search_path y los grants no demuestran seguridad: revisar guardas, exposición de schema y privilegios efectivos, y preservar wrappers sin copiar ACL por defecto.

## Archivos con destino candidato exacto

| Origen | Destino propuesto | Entrega | Decisión |
|---|---|---|---|
| `pass-admin/src/components/admin/access-state.tsx` | `pulso-admin/src/components/admin/access-state.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/components/admin/admin-header.tsx` | `pulso-admin/src/components/admin/admin-header.tsx` | E01 | Copiar candidato; revisar compatibilidad y contexto de uso. |
| `pass-admin/src/components/admin/admin-icon.tsx` | `pulso-admin/src/components/admin/admin-icon.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/components/admin/admin-shell.tsx` | `pulso-admin/src/components/admin/admin-shell.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/components/admin/data-state.tsx` | `pulso-admin/src/components/admin/data-state.tsx` | E01 | Copiar candidato; revisar compatibilidad y contexto de uso. |
| `pass-admin/src/components/admin/live-preview-layout.tsx` | `pulso-admin/src/components/admin/live-preview-layout.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/components/admin/navigation-card.tsx` | `pulso-admin/src/components/admin/navigation-card.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/components/admin/operational-site-picker.tsx` | `pulso-admin/src/components/admin/operational-site-picker.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/components/admin/operational-workspace-chooser.tsx` | `pulso-admin/src/components/admin/operational-workspace-chooser.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/app/layout.tsx` | `pulso-admin/src/app/layout.tsx` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/app/globals.css` | `pulso-admin/src/app/globals.css` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/app/page.tsx` | `pulso-admin/src/app/page.tsx` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/admin/navigation.ts` | `pulso-admin/src/lib/admin/navigation.ts` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/app/login/page.tsx` | `pulso-admin/src/app/login/page.tsx` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/proxy.ts` | `pulso-admin/src/proxy.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/admin/operational-capabilities.ts` | `pulso-admin/src/lib/admin/operational-capabilities.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/admin/operational-site.ts` | `pulso-admin/src/lib/admin/operational-site.ts` | E01 | Adaptar identidad, navegación/ámbito y estados sin simular autorización. |
| `pass-admin/src/lib/admin/access.ts` | `pulso-admin/src/lib/admin/access.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/supabase/client.ts` | `pulso-admin/src/lib/supabase/client.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/supabase/config.ts` | `pulso-admin/src/lib/supabase/config.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/supabase/server.ts` | `pulso-admin/src/lib/supabase/server.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/admin/catalog-consult.ts` | `pulso-admin/src/lib/admin/catalog-consult.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |
| `pass-admin/src/lib/admin/operational-access.ts` | `pulso-admin/src/lib/admin/operational-access.ts` | E02 | Adaptar: depende de contrato Auth/capacidades local; no activar sin backend. |

El blob de cada ruta está en el JSON de cierre. La asignación E01/E02 distingue componentes visuales de acceso efectivo; los componentes E01 que llaman helpers E02 se preparan juntos o se usan en preview aislada sin acceso real, no con permisos ficticios ni rutas productivas sin backend. Los 23 archivos NO constituyen todo el módulo de usuarios (consola, roles, invitaciones y cross-imports ya inventariados aparte).

## Configuración y build

Pass Admin package-lock.json (blob 899f19e5ef0461abcd4987fcb1243b66135697b5, lockfileVersion 3) resuelve next 16.4.6, react/react-dom 19.3.1, @supabase/ssr 0.12.7, @supabase/supabase-js 2.119.2, typescript 5.9.3, tailwindcss 4.3.5. Copiar candidato package.json (renombrar paquete), lockfile, next.config.ts (5a94f087366ab0a2b2f2585d8ca9ae56f4429613), postcss.config.mjs, eslint.config.mjs, tsconfig.json. Conservar scripts y verificar versiones/lockfile al portar; no actualizar dependencias del POS por comodidad. El import server-only está presente en access.ts aunque no figura como entrada node_modules/server-only en el lock; validar resolución con Next antes de añadir paquete. Next config incluye raíz padre por validadores compartidos; evitar cruces no autorizados con src operativo. El tsconfig raíz Pulso actual se debe revisar para excluir el subproyecto si su glob lo recoge. No cambiar el gate sin actualizar su contrato y declarar TREQ pertinentes.

Propuesta concreta: subproyecto pulso-admin/ con instalación independiente y alias @/* propios, raíz existente intacta. Adaptar clave localStorage vento-admin-sidebar y preferencias de sede para aislar aplicaciones; mantener selección por usuario y limpieza al salir. Usar public/logos/pulso.svg como fuente de logo, copiar al public del subproyecto con ruta explícita, no conservar el logo de Pass como identidad de Pulso. Adaptar metadata, aria-labels, footer, login, estados y colores de acento; paleta exacta sujeta a contraste. Mantener navegación derivada de capacidades; no mostrar beneficios/clientes/loyalty Pass como si ya existieran en Pulso.

Las seis RPC consumidas por lib/admin/access.ts son pass_admin_is_member, pass_can_manage_sites, pass_operational_access_context_v1/v2, pass_catalog_consult_sites_v1, pass_catalog_product_content_sites_v1. Reutilizar su semántica y adaptar nombre, contexto y catálogo de permisos al backend local. Ningún cliente Pulso consulta el proyecto Pass. NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY son nombres de configuración por aplicación, no copiar valores; no exponer credenciales privilegiadas.

## Orden de objetos de identidad

FK observadas: sites independiente; staff_global_roles -> auth.users local; staff_site_roles -> auth.users local + sites; site_settings -> sites; access_shadow_permissions/roles independientes; access_shadow_role_permissions -> ambos; access_custom_roles independiente; access_custom_role_permissions -> custom_roles + shadow_permissions; access_custom_assignments -> custom_roles + sites + auth.users; audit_events -> auth.users + sites. Esto determina un orden inicial de tablas; faltan grafo de funciones, tipos, guardas, triggers, políticas, extensiones y scopes.

Las políticas de sites incluyen restricciones específicas del laboratorio E2E Pass; no copiar sus IDs ni grants anon de catálogo público a Pulso interno. Replicar aislamiento con fixtures Pulso. La ausencia de una tabla organizations en estas 11 seleccionadas no prueba ausencia global; decidir modelo multiempresa antes de migrar. Las seis tablas access_* y audit_events sin políticas directas no se exponen para CRUD del cliente. No copiar perfiles ni asignaciones reales.

## Verificación y bloqueos

- E01: validar npm ci, build/lint/typecheck del subproyecto, build/lint/typecheck y npm test raíz conforme a scripts y entorno efectivos. Comprobar assets, captura visual desktop/móvil, navegación, focus, contraste y ausencia de regressión. No se ejecutaron comandos en esta fase.
- E02: terminar cierre transitivo de identidad (funciones y políticas), revisión de seguridad y configuración de destino; crear únicamente migraciones locales autorizadas, pruebas con cuentas sintéticas y paridad.
- PR #11: en 8b1b497 hubo ejecución posterior aprobada de pruebas y Required Gate; las modificaciones documentales siguientes requieren gate del SHA nuevo. No se ha fusionado.
- G0 no cerrado: quedan inventario semántico restante, SQL catálogo y operación, decisiones de organización, proveedor y entorno, entre otros. No autoriza iniciar E01 al margen del plan. Resolver por evidencia, no otro roadmap general.
