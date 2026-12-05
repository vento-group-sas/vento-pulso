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

## Segundo incremento E01

- Componentes adicionales de Pass extraídos, shell adaptado a navegación explícita verificada localmente, sin montar hasta Auth/roles reales. Las rutas del POS existente siguen intactas. Preferencias sidebar aisladas. No hay login ni rutas operativas administrativas activas; el estado de acceso cerrado es intencional.
- src/components/admin/admin-header.tsx : 7dd0a173446eea574ede2564e56ee6a394f98b47
- src/components/admin/admin-icon.tsx : d6379e8a2f4d51ad6310d4672f8732ccea8d10b2
- src/components/admin/data-state.tsx : 1ea1f367cee8128f33679b3b90200be9d2085caa
- src/components/admin/navigation-card.tsx : 6acee36ea783b3f0e0b4023af07861c1b4864ccb
- src/components/admin/live-preview-layout.tsx : 03a1899a32f0dd339f0945ef7b6bd0204ab798b5
- src/components/admin/admin-shell.tsx : 98cb03aadd6f6120cef9c2651279f1c2d5f0d866
- Configuración raíz excluye el subproyecto del typecheck/lint propios; el VENTO Required Gate conserva pruebas originales y añade npm ci, lint, typecheck, build y audit alto de Admin. No se ha ejecutado CI aún. No declarar E01 cerrado hasta corregir resultados y realizar revisión visual.
- Dependencias recuperadas de Pass; Next 16.5.0 candidato estable detectado, confirmar dist-tags oficiales, compatibilidad y avisos antes de cerrar E01. No fabricar lockfile. No despliegue.
- Próximo: verificar CI, resolver actualización de ambos proyectos en entorno con npm, completar E02 con sistema de usuarios local y navegación por capacidad real.

## E01 — diagnóstico y corrección de CI (2026-12-04)

- Run 47393108109, job 145251430258, SHA f02fe4f8efe81db52c531ebd0324fc823e4122dd: npm ci raíz y Admin aprobados; 42/42 pruebas de consumidor aprobadas, TREQ aprobado. Lint Admin falló en react-hooks/set-state-in-effect en sidebar; typecheck/build/audit quedaron sin ejecutar. npm ci informó 10 vulnerabilidades raíz (8 moderadas, 1 alta, 1 crítica), 1 crítica Admin y ESLint 9 fuera de soporte. No se considera E01 aprobado.
- Se reemplaza setState en effect por useSyncExternalStore con patrón de preferencias de Pass, aislamiento de clave, fallback en memoria, snapshot SSR y suscripción de almacenamiento. Tests de persistencia, aislamiento, sincronización y fallback incorporados; resultados pendientes.
- CI conserva gate y pruebas anteriores; ejecuta lint/typecheck/build/auditorías de forma independiente incluso si otro paso falla, sin continue-on-error. También informa versiones estables y compatibilidad desde npm. No se ha aplicado actualización de lockfile: DNS npm local sigue EAI_AGAIN. No ocultar vulnerabilidades ni usar --force. Revisar resultados y generar lockfiles reales antes de cerrar E01; no montar Auth ni desplegar.

## E01 — validación y flujo local acordado (2026-12-04)

- Run 47394453183, job 145256129685, SHA b55f35d656f4e935e34a3e9fbc1b0f5517798d2d: npm ci raíz y Admin, 42/42 pruebas POS, 2/2 tests sidebar, lint, typecheck y build Admin aprobados; TREQ aprobado. Ruta / estática con acceso cerrado, no shell autenticado. Auditorías fallidas: Admin cross-spawn 7.0.0–7.0.6 crítica; raíz cross-spawn crítica, ws 8.0.0–8.22.2 alta, minimatch y cadena typescript-eslint moderadas, next 16.0.0–16.4.4 moderadas. Gate fallido por auditorías; no desplegar. Advertencias adicionales de ESLint 9 fuera de soporte, Node20 actions v4 y tipo de módulo TS de prueba.
- npm view oficial en esa ejecución: next/eslint-config-next 16.5.0, react/react-dom 19.3.1, eslint 10.16.0, typescript 7.0.2, SSR 0.12.7, supabase-js 2.120.0, tailwind 4.3.5. eslint-config-next 16.5.0 admite TypeScript >=4.8.4 <6.1.0: no instalar TS 7 indiscriminadamente. Verificar compatibilidad completa y avisos al instalar; mantener TypeScript 5.9 inicialmente mientras se evalúa 6.0 por separado. Actualizar con npm real y no editar integridades manualmente. Primero generar lockfiles con --ignore-scripts, corregir audit sin --force y comprobar seguridad; luego npm ci y pruebas locales. Evaluar SSR 0.8->0.12 del POS por separado con regresión de autenticación.
- Titular solicita flujo como Pass: commits directamente en esta rama y revisión local VS Code; PR #12 se conserva como evidencia histórica (se cerrará sin fusionar); no eliminar rama, main permanece protegido. AGENTS actualizado en esta rama. Próxima acción: sincronizar localmente, reparar dependencias de ambos proyectos, ejecutar audit, lint/typecheck/build/test y compartir resultado. Revisar interfaz local cerrada; no declarar E01 completo ni iniciar E02 hasta resolver bloqueo de seguridad. No se modificaron manifests/lockfiles en este incremento, no se conectó BD ni se desplegó.

## E01 validación local y E02.1 autenticación inicial (2026-12-04)

- Titular sincronizó y publicó 2787bbaa0fd2399c89d2c484e2d38f1969aa53d1: Next 16.5.0 ambos, React 19.3.1, Supabase JS Admin 2.120.0; 0 vulnerabilidades npm ambas, 42/42 POS y 2/2 sidebar, lint/typecheck/build ambos aprobados (warning de navegación externa en profile-menu del POS y MODULE_TYPELESS_PACKAGE_JSON en test). ESLint 9.39.5 retenido temporalmente porque plugins import/react/jsx-a11y no admiten 10; no se forzaron peers. Captura real local / confirma logo y acceso cerrado; no certifica shell completo ni G1. E01 baseline verificado en entorno del titular.
- E02.1: portar el login visual, cliente SSR servidor, proxy y signout de Pass 9ab2a94bd5e6a9cd6932c7ad4d4af162c1e74490. Adaptación de login a Server Action para persistir cookies y redirect sin navegación de ventana, parámetros de Pulso exclusivos, cookie separada; no usar variables de proyecto legado ni claves privilegiadas. Fuentes:
- app/login/page.tsx : 3ff59afe2f3dc0a32f337b439ea6585797a3a9ee
- lib/supabase/server.ts : 1d0edd125d6af9c399ddd49f0ae158f834d233cb
- lib/supabase/config.ts : 20e10b311d2a3f130d65ca0df002a87251536233
- proxy.ts : e0a11981c8e8133d59e91d682a18db6a8fff7af3
- app/auth/signout/route.ts : 7384acd2213929d58dd7ba5f4029e69a780ea710
- Sin configuración, / lleva a /login y el formulario se deshabilita; con configuración propia, signInWithPassword y getUser son reales, pero ninguna cuenta accede al panel hasta implementar membresía y permisos. No se activa sign-up, recuperación, invitaciones ni roles aún. No crear usuarios de ensayo ni conectar a Pass/OS. No se ha creado proyecto ni aplicado SQL. Configuración futura en pulso-admin/.env.local: PULSO_SUPABASE_URL y PULSO_SUPABASE_PUBLISHABLE_KEY exclusivamente del proyecto Pulso que autorice el titular. No enviar claves por chat.
- Pruebas nuevas auth-config.test.mjs pendientes de ejecución en VS Code. Validar lint, typecheck, build y /login con variables ausentes. Next generó AGENTS.md local en arranque; inspeccionar git status antes de agregar archivos, no reemplazar reglas raíz por fichero generado. Siguiente: configurar proyecto propio autorizado y portar tablas/RPC de membresía, roles e invitaciones de Pass con migraciones versionadas y pruebas negativas; recuperar recuperación de contraseña y aceptación de invitación. No desplegar.

## E02.1 validación local / E02.2 núcleo de acceso (2026-12-04)

- Titular validó 46fc82baa2a818868ea094851ddd8aa65778f668: 4/4 tests Admin, lint sin errores, typecheck/build Next 16.5.0 aprobados. Captura desktop de /login con logo y formulario deshabilitado sin backend. Advertencias MODULE_TYPELESS_PACKAGE_JSON persisten; pulso-admin/AGENTS.md generado por Next no rastreado, no agregarlo automáticamente ni borrarlo. No se verificaron login real ni sesión ni móvil.
- E02.2: candidato SQL supabase/sql/proposals/pulso_core_access_v1.sql, reutiliza núcleo, membresía y gestor de Pass (commit 9ab2a94bd5e6a9cd6932c7ad4d4af162c1e74490, migraciones 20261116214112, 20261116234911, 20261117024300 y guardas de elegibilidad 20261119212130). Cuatro tablas propias, lectura RLS limitada al actor/sede, RPC invoker y helper de elegibilidad privado. Sin escritura directa de roles/usuarios, sin exposición anónima, sin credenciales o fixtures. Las mutaciones, bootstrap owner y roles personalizados quedan para incremento siguiente. Propuesta inicial una organización por proyecto y múltiples sedes, como Pass; confirmar si se requiere multiempresa dentro de una BD antes de aplicar. No asumir paridad G1. Script de aserciones de catálogo sin ejecutar; faltan pruebas funcionales con usuarios sintéticos y advisors.
- Frontend recupera getAdminAccess de Pass y monta solo Inicio con membresía local confirmada (RPC literal true); fallo/ausencia de RPC deniega, sin módulos de negocio ficticios. Ajustado CI para ejecutar todos los tests Admin. Sin nuevos paquetes; no se ejecutó build de este commit ni SQL.
- Listado de tres conexiones Supabase confirmó únicamente proyectos Vento OS DEV y Pass DEV visibles. Titular debe crear proyecto DEV Pulso separado o confirmar otro destino propio autorizado y plan/costos. No conectar a OS/Pass. Revisar CLI --version y --help (v3 local por defecto y config.jsonc); generar migración con CLI tras confirmar destino y revisar SQL. Mantener registros públicos/anon cerrados, deshabilitar altas públicas y configurar Auth email; no enviar credenciales por chat. No aplicar la propuesta aún. No despliegue.

## E02.2 — segundo PC y preparación de bootstrap (2026-12-04)

- Titular validó 3a329c7914f1e05ab392865d23c8a96a3c1f1cd0 en segundo PC Windows: Node 24.19.0, npm 11.17.0, Git 2.52.0, Supabase CLI 3.2.0; npm ci ambas, 0 vulnerabilidades, 42/42 POS, 4/4 Admin, lint/typecheck/build Admin aprobados. Dev / redirige 307 a /login 200 sin backend. ESLint 9 fuera de soporte y MODULE_TYPELESS_PACKAGE_JSON siguen pendientes conocidos; no forzar versiones incompatibles. CLI avisa 3.5.0 disponible; verificar mecanismo de instalación antes de actualizar. No cambiar npm mayor solo por aviso.
- Listado de tres conexiones Supabase: OS y Pass DEV únicamente visibles; no se detectó Pulso DEV. El titular debe crear destino autorizado (Free si hay capacidad, sin costos sin autorización) y confirmar una organización por proyecto/múltiples sedes para el núcleo propuesto. No reutilizar proyecto Pass/OS.
- Preparado supabase/sql/proposals/pulso_bootstrap_owner_once.sql para alta inicial manual, estrictamente sin roles globales previos y con Auth confirmado, bloqueo transaccional y auditoría. No es migración, endpoint ni rutina permanente. UUID deliberadamente inválido hasta edición local. No aplicar todavía; comprobar destino, migración base, grants, advisors y pruebas de identidad antes de validar. Ampliadas aserciones de metadatos, aún no ejecutadas. No se crearon recursos ni usuarios ni se aplicó SQL. Siguiente: crear proyecto, CLI init/link/plan seguro y generar migración por CLI; comprobar configuración Auth y bootstrap en DEV. Mantener PR cerrado, commits en rama compartida.

## E02.2 — primera migración instalada (2026-12-04 hora Colombia / 2026-12-05 UTC)

- Titular creó y vinculó Pulso DEV independiente, PostgreSQL 17.12, actualizó CLI mediante Scoop a 3.5.0. Dry-run y db push explícito con --skip-vault completados. Historial remoto y local: 20261205004820_pulso_core_access.sql. Archivo de migración generado por CLI y config.toml/.gitignore pendientes de commit local; .env.local ignorado. No incluir credenciales ni AGENTS generado automáticamente. No duplicar ni editar migración aplicada.
- Comprobación directa de solo lectura: cuatro tablas RLS, tres políticas, sin grants anon, sin DML authenticated, auditoría sin lectura directa. Dos RPC invoker y un helper privado definer, los tres con search_path vacío, anon sin EXECUTE y authenticated con EXECUTE. Roles globales y de sede, usuarios Auth y sedes: cero. No se ejecutó bootstrap ni se probó login con cuenta.
- Advisors: INFO audit_events sin política (denegación intencional); WARN 0028/0029 por EXECUTE heredado PUBLIC de public.rls_auto_enable(), función event_trigger creada por plataforma, owner postgres, ensure_rls habilitado. No se afirma que sea explotable como RPC ordinaria. Propuesta pulso_rls_event_trigger_acl_v1.sql revoca solo EXECUTE público/anon/authenticated, preserva trigger, verifica tipo y ACL; generar NUEVA migración por CLI y validar en DEV. Remediación y prueba funcional del disparador pendientes. No se hizo escritura remota por asistente.
- Siguiente: titular guarda configuración local revisada y migración original, sincroniza rama, crea nueva migración para hardening, dry-run y push solo Pulso DEV. Revisar advisors y funcionamiento, luego crear Auth confirmado y ejecutar bootstrap una vez (no versionar copia con UUID real). Probar login, revocación y acceso negativo. No declarar G1/G2 completos.

## E02.3 — primer acceso y consulta de asignaciones (2026-12-04 Colombia)

- Titular aplicó migraciones 20261205004820 y 20261205005647; ambas en historial remoto, segunda también verificada en Git. Revocaciones de RLS auto trigger efectivas y ensure_rls habilitado. Advisors sin esos WARN; INFO auditoría sin política intencional y WARN protección de contraseñas filtradas pendiente según plan. Bootstrap manual ejecutado por titular: consulta de conteos confirma un owner activo, una asignación y un evento de auditoría. Captura desktop confirma sesión real y shell Inicio. No se han probado aún revocación, cierre de sesión, móvil o cuentas sin rol; G1 no cerrado.
- Recuperado listado de Accesos de Pass 1d3c84a326f8699522ead1a7cc76a89eed379ef2, fuentes access/page.tsx (26b63e55ec5de1ead62dc1b21d190be212bb654c) y 20261119212130_pass_staff_access.sql (e9b4df03a74dcef901d9bcd3b7fbd3c983caea9c). SQL candidato solo lectura con guardas owner/admin y elegibilidad local, wrapper invoker, definer privado; no altera roles. Se conserva visual de lista, navegación y estado de error; decodificación estricta. No se exponen botones de asignar/invitar hasta portar sus operaciones reales. Tests de contrato/navegación y metadatos incorporados, no ejecutados. Titular genera nueva migración mediante CLI desde propuesta, dry-run explícito y push DEV, revisa advisors, prueba listado y acceso negativo. No se hizo escritura remota por asistente. Siguiente: asignación/revocación base con auditoría, protección de último propietario y concurrencia, invitaciones y recuperación; después roles personalizados/sedes.
