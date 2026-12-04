# Fase 0.3 — Dependencias backend e identidad: inventario estático inicial

Fecha 2026-12-04. Estado: INVENTARIO ESTÁTICO PARCIAL. Complementa FASE-0-AUDITORIA-INDEPENDIZACION-2026-12-04.md y AGENTS.md. Sin cambios de código, migraciones, datos, configuración, despliegue ni proyectos. No se consultó BD viva ni se ejecutaron pruebas. No certifica equivalencia funcional ni que los objetos estén instalados.

## Fuentes fijadas

- Pulso: https://github.com/vento-group-sas/vento-pulso/tree/69e1656c91918c55ff2000ebc6e6ff74b3574942
- Shell: https://github.com/vento-group-sas/vento-shell/tree/607cf7878989ed2961598fe7b5fc40d7440ae770
- Pass: https://github.com/carlosibarraariza/vento-pass/tree/9cefbb671ee43bbad06817364daea507ece7f99f (feat/pass-admin-foundation al consultar árbol)
- Ánima: https://github.com/vento-group-sas/vento-anima/tree/8cbf58929e3dd985bf9a0b8e9516dbf50260d722
- Shell supabase/MIGRATION_MANIFEST.md: 22 archivos físicos; baseline 00000000000000_baseline.sql de ~1.99 MB y migraciones posteriores principalmente AUTH-DB. El manifiesto NO rastrea aplicación en ambientes.
- Inspección de árboles Git sin truncamiento, llamadas literales en 19 archivos Pulso, definiciones seleccionadas del baseline, ocho SQL de Pass y seis archivos de identidad de Ánima. No se revisaron todas las llamadas dinámicas, imports, triggers, RLS/grants ni dependencias transitivas; inventario no exhaustivo.

## 1. Consumidores Pulso y objetos originales

Las rutas .from sin schema explícito usan el contexto del cliente original; se observaron sus nombres en public del baseline (pos_* son vistas sobre tablas pos.*). Debe comprobarse la configuración del cliente y las migraciones posteriores antes de extraer.

| Consumidor (rutas desde src/) | Tablas/vistas o RPC observados | Tratamiento candidato |
| --- | --- | --- |
| app/salon/page.tsx, modules/salon/components/salon-page.tsx | pos_zones, pos_tables, pos_sessions, pos_table_service_calls; realtime public.pos_table_service_calls y pos_sessions | B: conservar UI, modelo de salón, llamadas y sesiones; adaptar publicación realtime, permisos y actor local |
| app/orders/page.tsx | orders, order_messages, order_billing_requests, order_items, products, order_item_options, order_status_events, employees, order_conversations; update_order_operational_state | B: conservar vista operativa; reconstruir fronteras de datos locales mediante adaptación de contratos; no leer Pass DB |
| app/orders/orders-board-live.tsx, orders-live-bridge.tsx | orders, order_status_events; update_order_operational_state, update_order_gift_operational_state; realtime | B: adaptar máquina de estados y señales; autoridad de pedido por origen/conexión |
| app/orders/order-chat-live.tsx | mark_order_conversation_read, order_messages, order-message-notify | B: evaluar si Pulso posee conversación local o proyecta información autorizada desde Pass; no duplicar canal |
| app/orders/delivery-dispatch-bridge.tsx | orders, create_order_delivery_courier_link | B: conservar flujo y evaluar reutilización del portal de reparto Pass, definir autoridad de despacho |
| app/orders/delivery-override-bridge.tsx | orders, has_permission, override_order_delivery_confirmation | B: conservar excepciones auditadas y autorización local |
| app/sales-imports/page.tsx | pulso_external_sales_item_mappings, catalog_items, pulso_daily_sales_import_batches, pulso_daily_sales_import_rows, pulso_sales_import_rows_pending_consumption, sites, pulso_post_daily_sales_import | Legado: no reactivar importador como requisito de POS nativo; conservar historia, revisar rama retire-import antes de retirar ruta |
| lib/auth/guard.ts, permissions.ts, operational-session.ts | has_permission, has_operational_role_permission, employee_sites, employees, shared_operational_devices, shared_operational_device_apps | B/C: sustituir dependencia Shell por auth y autorización local equivalentes a Pass, conservar capacidades operativas de dispositivo pertinentes |
| lib/auth/role-override.ts | role_permissions, sites, areas | B/C: no copiar bypass/override sin validación; usar roles y capacidades locales |
| lib/auth/sso.ts | NEXT_PUBLIC_SHELL_LOGIN_URL | Adaptar a login local; integración identidad opcional |
| lib/auth/shared-device-signature.ts | sign_shared_device_action, attach_shared_device_action_signature_target | B/C: preservar firma de actor, evaluar modelo local sin turno laboral remoto obligatorio |
| modules/pos/api/pos.api.ts | users | B: no copiar base clientes Pass; cliente local mínimo y referencia externa opcional |
| modules/pos/api/loyalty-award.api.ts | award_loyalty_points_external | B/C: adaptador Pass opcional, no ledger duplicado |
| modules/pos/api/redemption.api.ts | pass.loyalty_redemptions (schema explícito) | B/C: reemplazar acceso a tabla ajena por operación autorizada e idempotente de Pass |
| modules/pos/api/qr-scanner.api.ts | sin llamadas literales detectadas en este archivo | Revisar imports y acciones, además del handoff no fusionado |

Edge Function original supabase/functions/order-message-notify/index.ts lee order_messages, order_conversations y client_push_tokens. No copiar los tokens de clientes ni secretos; decidir si la notificación corresponde a Pass según origen del pedido. En Shell también existen payments-create-intent, payments-return, payments-webhook y staff-invitations-{create,accept,cancel,resend}; localizados por árbol, no auditados sus cuerpos, no reutilizar a ciegas.

## 2. Estructuras históricas aprovechables y dependencias

El baseline define físicamente 13 tablas pos.*:
- pos_zones, pos_tables, pos_sessions, pos_session_orders, pos_table_service_calls, pos_table_call_devices.
- pos_cash_shifts, pos_cash_movements, pos_payments.
- pos_modifiers, pos_modifier_options, pos_product_modifiers, pos_order_item_modifiers.

También vistas public.pos_* correspondientes, tablas public.orders, order_items, order_item_options, order_status_events, order_billing_requests, order_delivery_sessions, order_conversations, order_messages y order_gift_details. No tomar la existencia de SQL como implementación V2 aprobada.

Se detectaron 139 FK declaradas por ALTER TABLE entre las tablas seleccionadas para el análisis (incluye legado importador, staff/dispositivos y loyalty). Conteo de ese subconjunto mediante búsqueda textual; no es un inventario global ni de la BD viva. Principales acoplamientos:

| Origen | Referencias históricas | Decisión candidata |
| --- | --- | --- |
| pos_cash_shifts | public.employees, public.sites | Actor y sede locales; conservar apertura, esperado, contado, diferencia y auditoría |
| pos_cash_movements | public.employees, public.orders, pos.pos_cash_shifts | Conservar relación local; separar entradas/salidas de pagos externos |
| pos_payments | public.orders, public.employees, pos.pos_sessions, pos.pos_cash_shifts | Adaptar pago, estado, propina, referencia y turno; revisar pagos mixtos/online y unicidad |
| pos_sessions / pos_table_service_calls | employees, sites, pos_tables y otras tablas pos | Preservar operación, separar turno laboral de caja/salón |
| pos_product_modifiers / pos_order_item_modifiers | public.products, public.order_items y tablas pos de modificadores | Elegir modelo compatible con catálogo Pass, no mantener dos sistemas de personalización |
| public.orders | public.users, payments.transactions, public.employees, pos.pos_sessions, public.sites | Separar identidad cliente, pago, actor y sesión; referencia externa sin FK a otra BD |
| public.order_item_options | pass.catalog_item_option_groups, pass.catalog_item_options, public.order_items | Usar snapshot comercial local y mapeo opcional al catálogo Pass |
| public.products | public.product_categories, public.area_kinds, public.inventory_units | Mantener producto vendible y categoría local; no arrastrar insumos/unidades de inventario obligatorios |
| public.order_billing_requests | auth.users, public.orders, public.sites | Conservar solicitud y documento fiscal, adaptar cliente/identidad al proyecto local, relación con venta y pedido externo |
| public.order_gift_details | auth.users, public.orders, pass.delivery_addresses | Revisar finalidad y privacidad; referencias/instantánea autorizada, no FK a Pass |
| pass.loyalty_redemptions | public.orders, pass.loyalty_rewards, public.sites, public.users | No extraer ledger ni recompensas a Pulso; conector opcional |
| shared_operational_device_actor_sessions / events | public.employee_shifts, employees, areas, sites, devices y apps | Evaluar sesión operativa local sin requerir asistencia laboral Ánima; integración opcional |
| public.employees | auth.users, roles, sites, areas | No duplicar perfiles HR, PIN ni documentos; utilizar módulo usuarios Pass adaptado |
| pulso_sales_inventory_postings y reglas | inventory_movements, inventory_locations, pass.catalog_items, products, areas | No arrastrar motor inventario/importación a POS autónomo; preservar legado en origen |

## 3. RPC: dependencias observadas en cuerpos del baseline

| RPC | Referencias relevantes detectadas | Decisión |
| --- | --- | --- |
| update_order_operational_state / update_order_gift_operational_state | orders, order_gift_details, order_delivery_sessions (primera), has_permission, order_status_events | Reutilizar transiciones válidas y auditoría, adaptar actor, autorización y modalidad |
| create_order_delivery_courier_link | orders, order_delivery_sessions, has_permission | Evaluar junto con flujo real Pass, no duplicar credenciales de repartidor |
| override_order_delivery_confirmation | orders, order_delivery_sessions, has_permission, order_status_events | Conservar motivos/excepciones y autorización |
| mark_order_conversation_read | order_conversations, is_employee, can_access_site | Adaptar si conversación es local, sino sincronizar vía contrato |
| has_permission | employees, app_permissions, apps, current_employee_site_id, employee_permissions, permission_scope_matches, role_permissions | No copiar backend Shell entero; modelo local con paridad Pass |
| has_operational_role_permission | areas, site_operational_roles, operational_role_permissions | Evaluar capacidades de caja/dispositivo locales |
| sign_shared_device_action / attach_shared_device_action_signature_target | shared_operational_devices, employees, shared_operational_device_apps, current_actor_shift_for_shared_device_v1, shared_device_actor_signatures, shared_operational_device_events | Preservar trazabilidad, revisar PIN, sesiones, permisos, dependencia turno laboral |
| award_loyalty_points_external | is_active_staff, has_permission, loyalty_external_sales, grant_loyalty_points | Mantener función negocio mediante conector Pass, no copiar ledger |
| process_order_payment | orders, pos.pos_payments, users, loyalty_transactions | LEGACY: no invocar ni migrar como motor V2. Auditar atomicidad, concurrencia, permisos, idempotencia y duplicados antes de aprovechar lógica |
| pulso_post_daily_sales_import | batches, rows, pass.catalog_items, consumption_rules, recipes, recipe_cards, inventory_stock_by_location, inventory_movements, inventory_stock_by_site | LEGACY: no requerido por POS nativo, no borrar históricos |

Las referencias se extrajeron de cuerpos SQL seleccionados mediante búsqueda textual; no implican grafo completo ni prueba de seguridad.

## 4. Facturación online: modelo que ya existe

public.order_billing_requests incluye order_id, client_id, site_id, legal_name, document_type, document_number, verification_digit, billing_email, status, provider, provider_reference, invoice_number, cufe, pdf_url, xml_url, error_message, metadata, requested_at, submitted_at, issued_at y timestamps. Pulso orders/page.tsx ya consulta esta tabla.

Reutilizar estructura útil y evaluar sus restricciones y estados; no inferir emisión fiscal funcional. Añadir vinculación con venta local, origen externo e idempotencia de emisión, reconciliación, correcciones y referencias de pago conforme a reglas fiscales validadas. Mantener datos mínimos de facturación autorizados, acceso restringido a PDF/XML y auditabilidad. Proveedor fiscal y posible reutilización Numera aún pendientes de inspección.

## 5. Pass: fuente SQL real para usuarios y roles

Snapshot fijado 9cefbb671ee43bbad06817364daea507ece7f99f.

| Archivo | Hallazgo |
| --- | --- |
| supabase/migrations/20261116214112_pass_core_access.sql | pass.sites, customer_profiles, staff_global_roles, staff_site_roles, site_settings, touch_updated_at |
| supabase/migrations/20261119212130_pass_staff_access.sql | pass_private.list_staff_access/save_staff_access y wrappers public.pass_list_staff_access/pass_save_staff_access; sin perfiles HR ni asistencia |
| supabase/sql/proposals/pass_custom_roles_foundation_v1.sql | access_custom_roles, access_custom_role_permissions, access_custom_assignments; funciones de snapshot, creación, edición, asignación, archivo; base por sede y inicialmente no activa en runtime |
| supabase/sql/proposals/pass_custom_role_console_v1.sql | consola y lookup owner-only |
| supabase/sql/proposals/pass_access_shadow_v1.sql | permisos/roles shadow y evaluador diagnóstico; no copiar como autorización efectiva |
| supabase/sql/proposals/pass_operational_access_context_v1.sql | contexto operativo read-only |
| supabase/sql/proposals/pass_custom_operational_authorization_v1.sql | aprobación explícita de asignaciones, evaluador, guardas de operaciones; alcance original limitado a capacidades operativas |
| supabase/sql/proposals/pass_access_administration_guards_v1.sql | guardas de listado/edición y fronteras owner/admin |

No ejecutar estos archivos en Pulso sin extraer dependencias y reconciliar propuestas posteriores, revisiones y contexto v2. El nombre proposals no prueba si un archivo está instalado o no. Los objetos de cliente, catálogo o loyalty se excluyen del módulo base de usuarios salvo dependencia estrictamente justificada. No se verificó aún un modelo de organizaciones equivalente en Pass; preservar las sedes y resolver organización sin inventar paridad.

## 6. Ánima: primera evidencia de identidad

Ánima snapshot 8cbf58929e3dd985bf9a0b8e9516dbf50260d722:
- src/core/auth/session-bootstrap.ts hidrata el bundle mediante session.user.id.
- src/core/auth/employee-bundle.ts consulta employees, employee_sites y employee_settings con el identificador de usuario.
- src/hooks/use-app-permissions.ts invoca has_permission; use-role-capabilities.ts lee role_capabilities.
- Shell supabase/migrations/20260829200745_auth_db_019_identity_links.sql define identity_access.principals, identity_resolution_cases y enterprise_identity_links, con índices únicos de enlaces activos. Es candidato conceptual para contrato común, no prueba de integración Ánima-Pass implementada.

No asumir que UUID Auth coincide entre proyectos. Mantener Auth local, mapeo explícito y revocable entre identidad externa y usuario local, membresía y permisos locales. No transferir documentos, PIN, hashes, credenciales ni fichas laborales. Contrato común futuro Pass/Pulso tras auditar los modelos y estado real de Ánima. No modificar Ánima ni su BD.

## 7. Plan de extracción siguiente

1. Fijar las fuentes anteriores y revisar todas las migraciones posteriores relevantes, dependencias transitivas, grants/RLS, triggers, views, realtime, permisos y firmas de RPC. Contrastar con metadatos read-only de DEV si existe acceso autorizado; sin datos personales ni escrituras.
2. Identificar cadena completa del backend de usuarios Pass (incluidas revisiones posteriores, RPC v2, tests negativos y E2E), frontend y dependencias; preparar portabilidad local con nombres/capacidades Pulso y paridad de flujos. No migrar identidades de personas de Pass automáticamente.
3. Recuperar esquema salón/caja/pagos/pedidos desde SQL original mediante adaptación y pruebas; conservar POS V2 de oferta/monetario y reconciliar ambos sin reactivar importador ni RPC de pago V1. Revisar Numera/facturación.
4. Preparar fronteras Pass/Ánima e idempotencia de pedidos, ventas, facturas, pagos y reservas. Sin integración, POS operativo local; sin Ánima, usuarios locales; sin Pass, venta presencial y demás canales locales.
5. Proponer migraciones locales y pruebas de instalación limpia, aislamiento por sede, roles y revocación, caja, pago online sin recobro, documentos fiscales y reintentos. No crear proyecto ni instalar SQL en DEV/PROD por esta auditoría.

Fase 0.3 avanzada, todavía no cerrada. Primer incremento de código recomendado después de cerrar dependencias de identidad: extracción verificable de Pulso Admin y paridad de usuarios, sin cambiar el POS existente. PR #11 aún abierto al verificar.
