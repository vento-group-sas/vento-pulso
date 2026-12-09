# Estado vivo — Vento Pulso

Actualizado: 2026-12-09. Rama: feat/pulso-admin-foundation. Main protegido.

## Completado (resumen)
- E01: base Admin extraída de Pass, identidad visual Pulso, CI y dependencias. Baseline local 2787bbaa: 42 tests POS, 2 Admin, lint/typecheck/build y audit sin vulnerabilidades.
- E02.1–5: Auth local, propietario, roles base, invitaciones y recuperación implementados; cinco migraciones instaladas en Pulso DEV según comprobación anterior. Capturas del titular confirman login, Accesos y correo de invitado confirmado. No equivale a cierre G1.
- Diseño Admin aprobado por titular: base neutra, botones negros, acento azul pastel, logo oficial.

## Actual — E02.6: sedes y cierre de identidad
- Sedes: incremento implementado sobre 6bd4f762. Reutiliza configuración Pass (fe7d635d; pass_site_configuration_guards_v1.sql y settings/site-configuration.tsx), componentes Admin y asignaciones Pulso existentes. No importa puntos ni satélites.
- Listado, creación inactiva, detalle, edición y confirmación de estado en /sites; nombre, tipo, dirección y coordenadas opcionales en pareja. Código automático inmutable, solicitud idempotente, revisión optimista, auditoría, roles owner/admin con identidad y sesión vigentes; bloqueo de desactivación con asignaciones activas. Sin borrado.
- SQL aplicado por titular en Pulso DEV: 20261209191616_pulso_site_management.sql. Lista CLI del 2026-12-09 confirma seis versiones local/remoto coincidentes. Consolidado desde la propuesta; validar flujo real antes de cerrar E02.6.
- Validación local del incremento: Node 24.22.3, npm ci, 23 tests Admin, lint/typecheck/build y audit 0 vulnerabilidades; SQL PGlite aislado con Auth simulado (creación, reintento, edición, conflicto, activación, coordenadas, asignaciones, actor bloqueado y anon), rollback sin sedes. Pendiente validar navegador y flujo completo con Supabase DEV real.
- Cierre identidad: probar cuenta invitada, asignación/revocación, denegaciones, recuperación y salida; roles personalizados/capacidades y selección de sede autorizada por sesión/pestaña. G1/G2/G3 no cerrados.
- DEV propio: ojiplaftmgmuiixscnzf; Admin localhost:3001. SMTP y plantillas configurados por titular. No modificar credenciales ni Auth remoto. INFO auditoría sin política intencional; WARN protección contraseñas filtradas pendiente según plan. ESLint 9 retenido por incompatibilidad de plugins; revisar sin forzar.

## Futuro (resumen)
- E03: catálogo, personalizaciones y oferta/precios (M05–07).
- E04: salón, pedidos, POS, caja, pagos y fiscal (M08–14).
- E05: scanner, fidelización, impresión, informes e integraciones (M15–18).
- E06: seguridad, recuperación, piloto y capacidades históricas (M19–20).
- Matriz y planes de extracción existentes conservan alcance y gates; no duplicarlos aquí.

## Reglas críticas
- AGENTS.md es la autoridad de trabajo. Reutilizar primero, no copiar dependencias ajenas; catálogo sin inventario obligatorio. Integraciones opcionales/versionadas, sin doble cobro o factura.
- Rama compartida: pull --rebase, detenerse si falla, sin force ni reset destructivo; titular aplica migraciones y gestiona infraestructura/secretos. No despliegue automático.
- Detallar solo etapa actual; condensar al cerrar. Git conserva evidencia histórica. No declarar pruebas o cierres sin evidencia.
