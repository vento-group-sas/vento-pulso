# Fase 0 — Auditoría inicial de independización de Pulso

Fecha: 2026-12-04. Estado: **INVENTARIO INICIAL / NO AUTORIZA DESPLIEGUE**. Complementa AGENTS.md. No se modificaron aplicaciones, migraciones, datos ni configuración. No se ejecutaron pruebas ni se inspeccionó la BD viva. Los resultados de comparaciones de ramas y las rutas documentadas no certifican funcionalidad ni seguridad.

## Fuentes verificadas en GitHub

- [Pulso main](https://github.com/vento-group-sas/vento-pulso/tree/69e1656c91918c55ff2000ebc6e6ff74b3574942): README, package.json, docs/ESTADO-ACTUAL-PULSO-2026-05-28.md, docs/pulso-live-orders.md y src/lib/auth/guard.ts leídos.
- [Pass](https://github.com/carlosibarraariza/vento-pass/tree/feat/pass-admin-foundation): rama activa de administración; comparación con main, docs/PROJECT-STATE.md (checkpoint 2026-12-04), ADR-002/003, mapa de capacidades, documentación inicial, contratos v1, package.json, README, access/actions.ts, access/roles/actions.ts, lib/admin/access.ts y loyalty/invoice-contract.ts leídos. No se ha fijado aún el SHA de extracción de esta rama móvil.
- [Shell](https://github.com/vento-group-sas/vento-shell): README confirma backend central original (migraciones, RLS, RPC, Edge Functions, Auth/SSO y contratos). Inventario exhaustivo de SQL y dependencias pendiente. No se encontró un repositorio devVentoGroup con ese nombre en la búsqueda; no se concluye que no exista.
- Anima: repositorio localizado, auditoría de identidad e integración pendiente.

## Ramas Pulso: diferencias con main en esta revisión

| Rama | Adelantada / atrasada | Evidencia aprovechable |
| --- | --- | --- |
| feat/pos-v2-native-offer-domain-20261022 | 9 / 1 | src/modules/pos-v2/domain/offer.mjs, docs/POS_V2_OFERTA_NATIVA.md, scripts/quality/pulso-pos-v2-offer.test.mjs, demo y workflow QA |
| feature/pulso-native-pos-domain-core-20261022 | 3 / 1 | src/modules/pos/lib/native-sale-money.mjs, pruebas/gate |
| feature/pulso-native-pos-retire-import-20261022 | 5 / 1 | src/app/sales-imports/page.tsx, pruebas/gate |
| handoff/pc-20261106 | 1 / 2 | validate-redemption.action.ts, qr-scanner.api.ts, redemption.api.ts y qr-scanner.tsx |
| shell-ci-018-global | 6 / 1 | scripts/quality/pulso-consumer-baseline-gate.mjs y test |

Todas divergen; no sumar sus commits como progreso independiente ni fusionar todas indiscriminadamente. Revisar historial, PRs, conflictos y pruebas por SHA. La rama de oferta contiene código candidato de ingeniería, no POS V2 comercial. offer.mjs (blob d6ca126fae19d5203434c424d50f086ae99ff4cd) exporta createOfferDraft, transitionOffer, assessOffer y quotePublishedOffer; la cotización es preliminar, no reserva ni venta. native-sale-money.mjs (blob e30ab6c8b034b98eed4f52135040beb6cc6d8f39) exporta quoteSale y quoteTenders; comprobar equivalencia monetaria y compatibilidad con V2 antes de integrar.

## Matriz inicial de reutilización (decisiones candidatas)

A = copiar, B = adaptar, C = refactorizar con motivo, D = nuevo solo tras comprobar ausencia. Ninguna clasificación habilita cambios sin revisión de implementación y seguridad.

| Módulo | Fuente y ruta concreta | Candidato / comprobación siguiente |
| --- | --- | --- |
| Shell visual administrativo | Pass pass-admin/src/components/admin/{admin-shell,admin-header,admin-icon,access-state,data-state,navigation-card,operational-site-picker,operational-workspace-chooser}.tsx; app/globals.css, app/layout.tsx, lib/admin/navigation.ts | A/B; conservar interfaz real y ajustar marca/rutas; resolver dependencias y versiones Next/React |
| Login y recuperación | Pass pass-admin/src/app/login, app/auth/{accept-invite,callback,forgot-password,password,recovery,signout}, lib/supabase, proxy.ts | B; verificar Auth local, invitaciones y sesiones; no copiar secretos |
| Usuarios y membresías | Pass pass-admin/src/app/access/{page,actions}.tsx/ts (page.tsx y actions.ts), lib/admin/access.ts, lib/supabase/invitations.ts | B; paridad de flujos, localizar SQL de pass_save_staff_access, pass_list_staff_access, pass_admin_is_member, pass_can_manage_sites y pruebas |
| Roles personalizados | Pass pass-admin/src/app/access/roles/{page.tsx,actions.ts,permission-picker.tsx}, lib/admin/custom-role-console.ts | B; conservar revisiones, asignación, solicitud/aprobación, archivo; adaptar permisos propios, localizar RPC y tests |
| Ámbitos/capacidades | Pass lib/admin/operational-access.ts, operational-capabilities.ts, operational-site.ts; docs/PASS-AUTHORIZATION-CAPABILITY-MAP-V1.md | B; paridad y aislamiento por sede; verificar organizaciones realmente modeladas, no inventar paridad inexistente |
| Dispositivos y turnos operativos | Pulso main src/lib/auth/{guard,operational-session,shared-device-signature,permissions,role-override}.ts | B/C; guard actual llama a Shell SSO/has_permission. Preservar capacidad útil de dispositivos compartidos, revalidar autorización; no arrastrar dependencia runtime |
| Catálogo y personalizaciones | Pass pass-admin/src/app/catalog, lib/admin/{catalog-setup,catalog-drafts,catalog-publication,commercial-components,selection-rules,category-hierarchy}.ts | B; conservar comportamiento aplicable al POS; revisar SQL; no imponer inventario ni recetas de otros módulos |
| Oferta y cotización | Pulso rama feat/pos-v2-native-offer-domain-20261022 | B/C; usar candidato y tests; Nexo/FOGO no pueden ser dependencias obligatorias del POS autónomo, mantener controles de disponibilidad aplicables; validar fiscalidad/redondeos |
| Totales y medios de pago | Pulso rama feature/pulso-native-pos-domain-core-20261022 | B/C; evaluar quoteSale/quoteTenders junto a V2, unificar reglas de dinero sin duplicarlas; no equivale a caja persistida |
| Salón y mesas | Pulso main src/app/salon/page.tsx, src/modules/salon, docs/PULSO-SALON-Y-LLAMADOS-MESAS.md y docs/PULSO-SALON-ESQUEMA-Y-REALTIME.md | B; conservar experiencia y auditar backend; reservas persistentes no verificadas |
| Pedidos y entrega | Pulso main src/app/orders/{page,orders-board-live,orders-live-bridge,order-chat-live,delivery-dispatch-bridge,delivery-override-bridge}.tsx; Pass pass-admin/src/app/orders y docs/pass-admin-order-operations.md | B; separar operación local de canal online, evitar dos autoridades de estado; recuperar componentes y contratos tras revisión |
| Scanner y loyalty | Pulso src/modules/pos, handoff/pc-20261106; Pass pass-admin/src/app/loyalty | B/C; conservar scanner, comparar validación actual Pass y antigua; integrar opcionalmente sin doble crédito ni acceso directo |
| Integración | Pass packages/integration-contracts/v1/{README.md,pass-event-envelope.schema.json}; ADR-003 | B; sobre existente es borrador, no API desplegada; definir payloads específicos, inbox/outbox, permisos, mapeo de IDs, idempotencia y privacidad |
| Facturación | Pass loyalty/invoice-contract.ts es contrato de distribución de puntos sobre referencia de factura, NO emisión fiscal; Pulso documento V2 declara fiscal pendiente | Inventario adicional en Shell/Pulso/Numera; no declarar D hasta revisar. Proveedor y reglas de emisión pendientes |
| Caja, pagos, venta persistida | Pulso main y ramas, Shell migraciones/RPC; documentación V2 declara no implementado ciclo V2 | Inventario adicional; conservar lógica útil sin reactivar legado descartado. No certificar venta, caja, devolución ni conciliación hasta probar |
| CI y pruebas | Pulso scripts/quality y workflows; Pass scripts/e2e/access.spec.cjs, dev-access.test.cjs y scripts/pass-security | A/B; preservar gate y pruebas negativas, actualizar contrato local sin deshabilitar controles |

## Decisiones históricas que requieren reconciliación

1. Shell README exige migraciones centralizadas y SSO compartido; la nueva dirección de independencia y ADR-003 de Pass exigen backend/Auth propios. Extraer solo dependencias Pulso, no copiar/resetear todo el proyecto original ni comprometer Ánima.
2. POS V2 oferta documenta descarte del POS V1, no POS externo y dependencias Nexo/Fogo. Reutilizar no autoriza reactivar V1 ni saltar validaciones; revisar motivos y conservar componentes seguros. La independencia exige operación local y adaptadores opcionales. No introducir Makos como POS externo por defecto.
3. Pass README, ADR-002 y docs/PASS-ADMIN-FOUNDATION.md excluyen Pulso y facturación en Pass. La nueva solicitud permite integración OPCIONAL para que Pass Admin solicite facturar pedidos a Pulso y consulte resultados, sin volver a cobrar. Mantener funcionamiento autónomo de Pass y no alterar su rama activa sin actualización coordinada de decisiones. El ADR-003 ya prevé frontera opcional y eventos de pago/entrega, aún borrador.
4. El checkpoint Pass del 4 de diciembre documenta pruebas de checkout/domicilio y preparación visual aislada. No interferir con ese trabajo, fixtures ni Wompi; no lanzar cobros ni modificar proyectos DEV/PROD en esta fase.

## Próximos incrementos, en orden

- Cerrar PR #11 por el gate habitual; fijar SHAs base y fuente de Pass; auditar historial de ramas Pulso y dependencia SQL/RPC/Edge Functions real desde Shell. Elaborar inventario de objetos por consumidor, permisos, datos y pruebas. Identificar capacidades reales de organizaciones y usuarios.
- Preparar rama de independización a partir de main actualizado, preservar rutas operativas y extraer shell administrativo de Pass con dependencias mínimas. Mantener el repositorio Pulso existente; decidir estructura de carpetas tras revisión, sin scaffold sustituto.
- Extraer módulo de usuarios y roles completo, incluido backend y pruebas, conservando paridad; definir contrato común de identidad con Ánima tras inspeccionarlo. Preparar migraciones aisladas y plan de proyecto propio; ninguna creación de proyecto, costo, migración ni conexión a producción sin autorización.
- Recuperar catálogo, oferta y dinero; resolver modelo de pedidos/caja/facturación y modalidades (domicilio, pickup, mesa, reserva) desde el inicio. Preparar pruebas de pedido online pagado, pendiente, parcial, factura única, errores/reintentos, conciliación y reserva sin venta.
- Validar integración opcional Pass/Pulso; registrar decisión compatible también en Pass cuando se coordine su rama. Probar autonomía sin integración y proteger la operación existente.

**Salida de Fase 0:** inventario verificable de fuentes y dependencias, matriz revisada, decisiones reconciliadas, plan de extracción por módulos y pruebas. Este documento es un primer avance, no cierre de fase ni autorización de implementación comercial.
