# Estado vivo — Vento Pulso

Actualizado: 2026-12-09. Rama: feat/pulso-admin-foundation. Main protegido.

## Completado (resumen)
- E01: base Admin extraída de Pass, identidad visual Pulso, CI y dependencias. Baseline local 2787bbaa: 42 tests POS, 2 Admin, lint/typecheck/build y audit sin vulnerabilidades.
- E02.1–5: Auth local, propietario, roles base, invitaciones y recuperación implementados; cinco migraciones instaladas en Pulso DEV según comprobación anterior. Capturas del titular confirman login, Accesos y correo de invitado confirmado. No equivale a cierre G1.
- Diseño Admin aprobado por titular: base neutra, botones negros, acento azul pastel, logo oficial.

## Actual — E02.6: sedes y cierre de identidad
- Base publicada anterior: f4b7e5ed2c70d70b70612214da5d0d351bcb9618. El intento anterior de sedes se interrumpió antes de publicar; sus 25 tests y prueba SQL reportados no certifican código recuperado. Reconstruir o recuperar y volver a validar.
- Reutilizar configuración de sedes de Pass (fe7d635d8db0e62938748ee6e5c9233835f3988d; propuesta pass_site_configuration_guards_v1.sql y smoke scripts/pass-security/pass-site-satellite-smoke.sql) adaptada a pulso.sites existente. No copiar puntos, satélites ni reglas exclusivas de Pass.
- Alcance inmediato: listar, crear, editar, activar/desactivar sedes; identidad estable, validación servidor, concurrencia, auditoría, impedir desactivación con asignaciones activas; UI con componentes existentes. Sin borrado físico. Revisar dependencias antes de implementar.
- Pendiente: publicar incremento, pruebas unitarias y SQL aisladas, lint/typecheck/build, migración nueva aplicada por titular y validación visual/funcional DEV. Verificar historial de migraciones local/remoto (quinta migración puede faltar en Git).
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
