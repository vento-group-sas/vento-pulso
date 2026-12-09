# Estado vivo — Vento Pulso

Actualizado: 2026-12-09. Rama: feat/pulso-admin-foundation. Main protegido.

## Completado (resumen)
- E01: base Admin extraída de Pass, identidad visual Pulso, CI y dependencias. Baseline local 2787bbaa: 42 tests POS, 2 Admin, lint/typecheck/build y audit sin vulnerabilidades.
- E02.1–5: Auth local, propietario, roles base, invitaciones y recuperación implementados; cinco migraciones instaladas en Pulso DEV según comprobación anterior. Capturas del titular confirman login, Accesos y correo de invitado confirmado. No equivale a cierre G1.
- Diseño Admin aprobado por titular: base neutra, botones negros, acento azul pastel, logo oficial.

## Actual — E02.7: autoridad empresarial y Core
- E02.6: gestión de sedes implementada f25c06a, sexta migración instalada; validación visual DEV pendiente.
- Core aprobado: autoridad opcional, organización única por instalación vigente, sin afirmar SaaS multi-tenant. Propuesta pulso_organization_scope_v1.sql agrega identidad local estable y vínculos privados de sedes; propietario local exclusivo para alta/edición; modo Core bloquea escritura local. Admin conserva activación operativa. No cambiar migraciones aplicadas.
- Pruebas del incremento: 23 tests Admin, lint/typecheck/build, audit 0; PGlite con Auth simulado: propietario permitido, admin denegado, Core bloquea sobrescritura, grants privados, rollback sin sedes. Pendiente titular aplica séptima migración y valida UI. Core aún no desplegado; falta servicio, autenticación entre módulos, onboarding/conciliación, revocación, sync y licencias reales.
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
