# Pulso — matriz maestra de extracción, adaptación y migración v1

**Fecha:** 2026-12-04. **Estado:** inventario de planificación, no autorización de implementación ni certificación de completitud. Regla: reutilizar lo existente con criterio, no reconstruir por conveniencia. Conservar paridad con Pass Admin en usuarios, roles y administración. Integraciones opcionales; no cambiar sistemas existentes ni migrar datos reales en esta fase.

## 1. Inventarios vinculados y fuentes congeladas

- [Inventario a nivel de archivo](migration/pulso-source-inventory-v1.tsv): 705 entradas seleccionadas, con ruta, blob SHA, commit de origen, paquete y disposición candidata. 90/90 archivos de Pulso main; 516 de Pass (admin, SQL, contratos, pruebas y documentación); 74 de Shell; 15 de Ánima; 10 de Numera. Clasificación inicial por ruta, no revisión semántica de los 705 cuerpos. Cada fila sigue pendiente de validar contenido, imports, consumidores y dependencias. Las filas ajenas al alcance se mantienen para decisión explícita; no son órdenes de copiar. Los paquetes del TSV son grupos de rastreo, no necesariamente el orden de implementación.
- [Deltas de ramas](migration/pulso-branch-deltas-v1.json): cinco ramas divergentes de Pulso y archivos modificados. 18 entradas de diferencias, con solapamientos; no equivalen a 18 archivos únicos ni se deben fusionar todas.
- [Auditoría inicial](FASE-0-AUDITORIA-INDEPENDIZACION-2026-12-04.md) y [dependencias backend](FASE-0-3-DEPENDENCIAS-BACKEND-2026-12-04.md).
- Snapshots de origen: Pulso 69e1656c91918c55ff2000ebc6e6ff74b3574942; Pass 9cefbb671ee43bbad06817364daea507ece7f99f; Shell 607cf7878989ed2961598fe7b5fc40d7440ae770; Ánima 8cbf58929e3dd985bf9a0b8e9516dbf50260d722; Numera 72461250f7e5b96ac9ed1877e6bb7a7087da5c18.
- Fuente canónica de diseño anterior: Shell docs/plan-canonico/modular/bloques/N_PULSO/01_AUTORIZACION_DE_VENTA_Y_CAJA.md y 02_EXPERIENCIA_POS_Y_OPERACION_COMERCIAL.md, específicamente PULSO-UX-020 y 021; 16 tareas AUTH y 21 UX. Son diseños/inventarios históricos, no 37 funcionalidades desplegadas.

## 2. Reconciliación de las 26 piezas históricas (PULSO-UX-020)

La clasificación de la fuente se preserva a continuación, no se sustituye por la clasificación de los archivos actuales. REESCRIBIR/REEMPLAZAR aquí es una decisión histórica sobre la implementación antigua: primero localizar una alternativa ya desarrollada en Pass, Pulso V2 o Shell. No autoriza desarrollo desde cero automático. La regla actual de reutilización sigue aplicando.

| # | Pieza histórica | Disposición original | Acción para Pulso independiente |
|---|---|---|---|
| 1 | /staff/pos como POS completo | REEMPLAZAR | Conservar aplicación actual, recuperar V2 y componer flujo real; no restaurar mock |
| 2 | Documento «POS funcional» | CONSERVAR_SOLO_COMO_HISTORIA | No usar como prueba de operación |
| 3 | Identificación QR de cliente | ADAPTAR | Scanner actual + handoff + contrato Pass |
| 4 | Canje PASS | ADAPTAR | Conector Pass con una sola autoridad |
| 5 | Otorgamiento manual de puntos | REESCRIBIR | Evaluar acciones vigentes de Pass; autorización e idempotencia |
| 6 | decodeQRCode | REESCRIBIR | Reusar validadores QR actuales, comprobar contrato |
| 7 | processRedemptionAction | REEMPLAZAR | Operación vigente Pass, no mutación directa |
| 8 | awardPointsAction | REEMPLAZAR | Operación vigente Pass, no ledger duplicado |
| 9 | createOrderAction | REESCRIBIR | Reusar contratos/validaciones de órdenes y construir persistencia atómica faltante |
| 10 | processPaymentAction | REESCRIBIR | Reusar quoteTenders y reconciliación; no ejecutar pago V1 |
| 11 | process_order_payment | REEMPLAZAR | Efectos separados y conciliables; conservar evidencia, no invocar |
| 12 | types.ts histórico | REEMPLAZAR | Tipos de contratos actuales y pruebas, no mocks |
| 13 | Dataset mock | CONSERVAR_SOLO_COMO_HISTORIA | Fixtures nuevos o reutilizados con aislamiento |
| 14 | orders + order_items | ADAPTAR | Snapshots, autorización, líneas y transiciones |
| 15 | pos_zones | REUTILIZAR | Identidad funcional, adaptar relaciones y RLS |
| 16 | pos_tables | REUTILIZAR | Plano, capacidad y configuración local |
| 17 | pos_sessions | REUTILIZAR | Identidad funcional; desacoplar actor local |
| 18 | pos_session_orders | REESCRIBIR | Relación pedido/sesión y cursos; evaluar V2 |
| 19 | pos_payments | REESCRIBIR | Tomar estructura útil, quoteTenders, conciliación y controles |
| 20 | pos_cash_shifts | REESCRIBIR | Modelo de turno y cierre; reutilizar semántica histórica y pruebas |
| 21 | pos_cash_movements | REESCRIBIR | Movimientos/ledger, sin confundir pagos online con efectivo |
| 22 | pos_modifiers | REESCRIBIR | Priorizar modelo Pass Admin |
| 23 | pos_modifier_options | REESCRIBIR | Opciones y restricciones de Pass |
| 24 | pos_product_modifiers | REESCRIBIR | Asignación de grupos/plantillas de Pass |
| 25 | pos_order_item_modifiers | REESCRIBIR | Snapshot por línea, reutilizar validación Pass |
| 26 | Cursos / TODO | REESCRIBIR | Preservar necesidad, reutilizar estructura de session_orders; definir gaps |

Totales originales: REUTILIZAR 3, ADAPTAR 3, REESCRIBIR 13, REEMPLAZAR 5, CONSERVAR_SOLO_COMO_HISTORIA 2. 3 reutilizables, 16 adaptables, 7 descartables. No cambiar las decisiones históricas sin justificar evidencia nueva y sin tratar todo el modelo antiguo como contrato obligatorio.

## 3. Verificación read-only de metadatos de DEV (2026-12-04)

Se consultaron catálogos PostgreSQL pg_class, pg_namespace, pg_policy, pg_constraint, pg_trigger y pg_proc, funciones de privilegios y huellas MD5 de definiciones mediante SELECT. No se leyeron filas de clientes, empleados, pagos, ventas ni credenciales. No se ejecutó DDL/DML. No hay certificación de PROD.

- vento-os-dev: 13 tablas físicas pos.* y 13 vistas public.pos_* confirmadas. Todas las 13 tablas tienen RLS y grants SELECT/INSERT/UPDATE/DELETE para authenticated. Las vistas tienen grants equivalentes; su relrowsecurity=false no prueba bypass, comprobar security_invoker, dueño, exposición y políticas subyacentes. Las tablas orders, order_items, order_item_options, order_billing_requests, order_status_events, order_conversations, order_messages, order_delivery_sessions están presentes. 12 RPC históricas seleccionadas existen, SECURITY DEFINER; has_permission, mark_order_conversation_read y update_order_operational_state tienen EXECUTE anon observado, no prueba de invocación exitosa ni vulnerabilidad. Conservar comportamiento autorizado, no copiar grants masivos.
- vento-pass-dev: confirmadas staff_global_roles, staff_site_roles, sites, site_settings, audit_events, access_custom_roles, access_custom_role_permissions, access_custom_assignments y tres tablas access_shadow. Las tablas staff tienen SELECT authenticated y sin DML directo; las seis access_* privadas y audit_events no tienen SELECT/DML authenticated en el subconjunto observado. Contexto operativo v1/v2 y aprobación custom instalados. Las tablas de composición/plantillas/catálogo consultadas tienen RLS; las tablas comerciales observadas tienen SELECT y no DML directo para authenticated.
- Funciones Pass confirmadas, entre otras: public.pass_admin_is_member, pass_can_manage_sites, pass_list_staff_access, pass_save_staff_access, pass_custom_role_console_v1, pass_custom_role_account_lookup_v1, pass_save_custom_role_v1, pass_archive_custom_role_v1, pass_save_custom_assignment_v1, pass_approve_custom_assignment_v1, pass_operational_access_context_v1/v2, pass_catalog_consult_sites_v1 y sus privados pertinentes. Consultas de metadatos no demuestran paridad funcional ni que se puedan copiar los cuerpos sin adaptación.
- No se encontró proyecto independiente Pulso en las conexiones listadas. No se crea proyecto ni se autoriza costo.
- Pendiente: comparar definiciones instaladas contra migraciones/propuestas en Git por firma y huella, revisar políticas completas, GRANT por columna, triggers, constraints, índices, publicaciones Realtime, exposición Data API, storage, dependencias transitivas, parámetros y configuración. No concluir que todo el SQL de Git coincide con DEV.

## 4. Paquetes funcionales y criterio de aceptación

A = conservar/copiar; B = adaptar; C = refactorizar implementación; I = frontera de integración; H = historia/no trasladar; R = auditar antes de decidir si falta código. Desarrollo nuevo solo tras justificar que no existe fuente apropiada. Los IDs son de esta matriz, no IDs canónicos VPROC. Las pruebas son requisitos pendientes, no resultados.

| ID | Entrega y cobertura | Fuente prioritaria / decisión | Dependencias y aceptación mínima |
|---|---|---|---|
| M00 | Repo, build, configuración, documentación, CI | Pulso package.json/lock, next.config, scripts/quality y required gate; deltas ramas; A/B | Mantener app operativa, lockfiles, gate, build/lint/typecheck/tests; sin eliminación de rutas |
| M01 | Shell administrativo, layout, header, navegación, tipografía, formularios, tablas, filtros, diálogos, responsive y estados de UI | Pass Admin components/admin, globals.css, layout, navigation, assets; A/B | Inventariar imports/estilos/assets, conservar interacción y coherencia visual; identidad Pulso |
| M02 | Auth local: login, sesión, callback, invitación, aceptación, recuperación, cambio de contraseña, logout, errores, revocación | Pass app/auth, login, lib/supabase, proxy, access/actions; B | Proyecto aislado; no credenciales copiadas; pruebas sesión/usuario sin membresía/revocación/errores |
| M03 | Usuarios, miembros, roles globales y por sede, roles personalizados, asignaciones, revisión/aprobación/archivo, auditoría | Pass app/access y roles; staff/core/admin membership y propuestas custom roles/console/guards/context v1/v2; B | Paridad de flujos y backend; owner/admin, última cuenta owner, no autoascenso, revisiones obsoletas, usuario desactivado, sede ajena, invitación segura; permisos propios |
| M04 | Organización, sede, área, punto de venta, terminal, configuración de dispositivos y actor real | Pass sites/settings; Pulso auth/operational-session y firma; Shell shared devices y modelo territorial; B/C | Confirmar organización realmente existente en Pass; no inventar paridad; dispositivos locales, PIN y auditoría sin dependencia de turno Ánima; revocación y aislamiento |
| M05 | Catálogo: colecciones, categorías/subcategorías, productos, códigos, imágenes, publicación/disponibilidad, duplicación y edición masiva | Pass app/catalog, catalog libs, port_catalog, admin_catalog_v2, bulk, readiness, category_hierarchy, publication; B | Un solo modelo local vendible; precios por sede/canal; sin ingredientes/stock obligatorio; tests jerarquía/código/duplicado/archivo |
| M06 | Personalización: composición comercial, adiciones, remociones, sustituciones, preferencias, producto vinculado, grupos/plantillas, mínimos/máximos, precio y preview | Pass admin_customization_v2, commercial_components, template_library, collection_builder, commercial_selection_capacity/option_allowed; B | Reusar reglas tanto UI como servidor; snapshots de selección; no inventarios, recetas ni texto libre por defecto; pruebas opciones no autorizadas y producto inactivo |
| M07 | Oferta, precios, descuentos, promociones, impuestos, cotización y redondeo | Pulso V2 offer.mjs y tests, native-sale-money.mjs quoteSale/quoteTenders, Pass commercial promotions/cart pricing; B/C | Unificar dinero y oferta versionada; autorización backend, disponibilidad local sin Nexo/Fogo obligatorios; moneda, impuestos, redondeo y cambios de precio verificados |
| M08 | Salón, zonas, mapa, mesas, capacidad, llamados, sesiones, meseros, traslado y combinación/división de mesas según alcance | Pulso salon, docs, pos_zones/tables/sessions/service_calls/call_devices; A/B/R | Conservar plano, estados y llamados, adaptar modelo local; concurrencia, cierre, realtime, permisos. Traslado/fusión no declarados existentes |
| M09 | Venta/pedido: mostrador, para llevar, mesa, carrito, líneas, cantidades, instrucciones, comandas, cursos, descuentos autorizados y división de cuentas | Pulso orders, orders/order_items, pos_session_orders; Pass checkout/validation y orden; B/C/R | Snapshots inmutables, idempotencia, estados separados, modificaciones auditadas, múltiples operadores; conservar semántica sin pago V1 |
| M10 | Recepción de pedidos online, integración Pass Admin, domicilio, recogida, comer en sitio, pedidos programados y reservas | Pass orders/availability/settings, entrega/PIN/chat/printing; Pulso bridges; VSCREEN-0087/0149/0151; B/I/R | Correlación origen-sede, reserva independiente sin factura automática, admitir/rechazar sin sobreasignar; precio histórico, no recobro, evitar dos autoridades, fallo/reintento |
| M11 | Caja: apertura, fondo, movimientos, ingresos/egresos, terminal, arqueo, diferencias, cierre y supervisión | pos_cash_shifts/movements, diseño PULSO-AUTH/UX-010, native-sale-money; B/C/R | Turno caja distinto de turno laboral; actor local; total esperado, contado y diferencia; efectivo vs pago externo; doble apertura/cierre y concurrencia |
| M12 | Pagos: efectivo, tarjeta, transferencia, externo, mixto/parcial, propina, cambio, referencias, devoluciones y resultado desconocido | quoteTenders, pos_payments, Pass payment/reconciliation/refunds como referencia, Shell funciones pagos como candidatos; B/C/I | No duplicar dinero, importe histórico, tender y settlement separados; reintentos, timeout, autorización, conciliación; no usar Wompi Pass para recobro |
| M13 | Facturación: solicitud, identificación fiscal, emisión, consulta, documento, errores, notas, reintento y conciliación | order_billing_requests y UI fiscal Pulso; VPROC-0043; B/R/I | Venta presencial/online, CUFE/PDF/XML según régimen; proveedor habilitado y reglas fiscales pendientes; emisión única, resultados inciertos, control de acceso, no inventar estado exitoso |
| M14 | Anulación, corrección, devolución, reembolso, reclamo y compensación | PULSO-UX-009/013, Pass refund/void guards y Pulso status events; B/C/R | No confundir cancelación sin pago con reversa o nota fiscal; motivos, permisos separados, no autoaprobación cuando aplique, compensaciones idempotentes |
| M15 | Scanner y fidelización | Pulso pos/actions/api/components, rama handoff, Pass loyalty, invoice-contract y redemption-contract; B/I | QR válido, cliente mínimo, autorización, puntos/recompensas en Pass, offline no simular canje, venta sin integración sigue funcionando |
| M16 | Operación táctil, impresión, preparación y entrega, bandeja de errores | PULSO-UX-015, orders-board, Pass order-print y despacho; A/B/R | Impresión duplicada no nueva venta; comprobante interno distinto de fiscal; estaciones/terminales y recuperación ante caída, estado real en UI |
| M17 | Reportes y supervisión: venta, caja, pagos, facturas, canal/sede/usuario y exportación | PULSO-UX-006/010/017, Numera/Viso como referencia y contratos; B/I/R | Totales reconciliables por sede y fecha, no doble contabilización, no copiar contabilidad ni BI remoto como condición operativa |
| M18 | Integraciones: Pass, Ánima, Nexo/Fogo, Numera/Viso opcionales, terceros | Pass packages/integration-contracts/v1, ADR-003, Shell identity links, Ánima auth, diseño canónico; B/I | Autenticación de conexión, permisos por sede, inbox/outbox, mapping IDs, privacidad, reintentos, desconexión, no FK cross-project; confirmar fuente por evento |
| M19 | Robustez: offline/degradación, concurrencia, recuperación, auditoría, seguridad, respaldo, observabilidad, rollout | PULSO-UX-021, gates históricos, tests Pass/offer; B/R | Sin internet distinguir acciones seguras y bloqueadas, nada de cobro fiscal/pago remoto simulado; pruebas E2E positivas/negativas, plan recuperación y rollback |
| M20 | Catering/B2B, eventos, satisfacción y coordinación terceros | VSCREEN-0147..0152, VPROC-0041/0046/0047/0050/0068; R | Conservar en alcance trazado sin atribuir implementación; priorización pendiente. Reservas y domicilio del requisito actual están en M10, no se aplazan con B2B |

## 5. Cobertura del diseño anterior: 37 tareas y 20 pantallas

Tareas AUTH (rango 001..016, preservar trazabilidad individual):
- 001 vistas POS; 002 órdenes; 003 salón; 004 escáner; 005 importaciones (historia, no dependencia); 006 permisos cajero; 007 supervisor; 008 cierre/anulación; 009 acumulación; 010 redenciones; 011 sede del turno (reconciliar con autonomía); 012 dispositivos compartidos; 013 trabajador actor; 014 administración separada; 015 paquetes Shell (reconciliar con independencia, no dependencia runtime); 016 pruebas integrales.
Tareas UX (001..021):
- 001 procesos; 002 inicio cajero; 003 inicio salón; 004 inicio mostrador; 005 operador integral; 006 supervisor; 007 creación venta; 008 cobro; 009 anulación/devolución/reembolso; 010 apertura/cierre; 011 acumulación; 012 redención; 013 confirmaciones sensibles; 014 actor real; 015 táctil; 016 inventario (opcional); 017 Numera (opcional); 018 Pass (opcional); 019 validación prototipo; 020 clasificación histórica; 021 arquitectura integral.
Pantallas de PULSO-UX-021 y paquete principal:
| VSCREEN | Función | Paquete |
|---|---|---|
| 0080 | Inicio POS | M01/M16 |
| 0081 | Creación venta/pedido | M09 |
| 0082 | Salón/mesas | M08 |
| 0083 | Detalle/modificación pedido | M09 |
| 0084 | Cobro y medios de pago | M12/M13 |
| 0085 | Identificación/acumulación | M15 |
| 0086 | Redención | M15 |
| 0087 | Bandeja canales externos | M10 |
| 0088 | Preparación y entrega | M10/M16 |
| 0089 | Apertura caja | M11 |
| 0090 | Cierre caja | M11 |
| 0091 | Anulación/devolución/reembolso | M14 |
| 0092 | Oferta/menú/precio/disponibilidad | M05/M06/M07 |
| 0093 | Supervisión ventas/caja/terminal | M17 |
| 0147 | Oportunidades/cotizaciones catering B2B | M20 |
| 0148 | Ejecución catering B2B | M20 |
| 0149 | Reservas y eventos | M10/M20 |
| 0150 | Reclamos y compensación | M14 |
| 0151 | Entrega mediante tercero | M10 |
| 0152 | Satisfacción y servicio | M20 |

No traducir estas pantallas a rutas nuevas automáticamente: contrastar la UI real, reutilizar componentes y evitar duplicación.

## 6. Reglas específicas para facturación y datos

Pulso tiene scripts apply-electronic-billing-ui*.mjs (incluye wrapper de correcciones), workflow apply-electronic-billing-ui.yml solo manual con mensaje de desactivación, y lectura de order_billing_requests en orders/page.tsx. Son evidencia de UI/solicitud, no de emisión fiscal. No ejecutar scripts históricos como método de migración. Numera README y auditoría canónica dicen consolidación/análisis económico, no reemplaza flujos operativos; no se encontró motor emisor en su árbol main. Pass loyalty/invoice-contract distribuye puntos contra referencia de factura, no emite factura. Pendiente inspección del proveedor actual y servicios fiscales externos. No afirmar que no existe emisor en otro repo/ambiente.

Antes de trasladar datos, inventariar y decidir explícitamente:
| Clase | Disposición inicial |
|---|---|
| Código y esquemas | Extraer/adaptar; migraciones nuevas aisladas, nunca ejecutar todo baseline Shell |
| Catálogo/configuración/sedes de prueba | Importación selectiva con mapeo IDs, validación, autorización y reversibilidad; no copia automática |
| Auth, hashes, tokens, credenciales y sesiones | NO copiar; cuentas locales e invitación/mapeo autorizados |
| Staff/roles de personas | No migrar asignaciones automáticamente; bootstrap de owner y altas autorizadas |
| Empleados, fichas, PIN, documentos Ánima | NO copiar; referencia externa mínima y revocable |
| Clientes, puntos, redenciones y ledger Pass | NO copiar; conector y datos mínimos de venta/factura |
| Historial de ventas, pedidos, caja y pagos | Conservar origen; decidir si hay migración histórica, conciliación y evidencia, no fabricar transacciones |
| Facturas emitidas/folios/archivos | Preservar número, estado, referencia, integridad y acceso; no emitirlas de nuevo |
| Inventario/recetas, importaciones Makos | No requisito local; preservar historial, no importar por defecto |
| Storage/assets | Copiar solo imágenes/archivos autorizados y necesarios; no buckets o tokens indiscriminados |

## 7. Puertas de calidad y orden de ejecución

G0: inventario cerrado: cada ruta/objeto relevante tiene fuente SHA, cuerpo/definición efectiva, dependencias directas/transitivas, consumidor, clasificación aprobada, destino y razón; cada desconocido tiene responsable y resolución. Los 705 archivos son inventario inicial, no G0 cerrado.
G1: paridad usuarios Pass: verificar frontend, acciones, SQL vigente, guards, RLS/grants, invitaciones, roles, revisiones y tests; mantener semántica y no copiar dominios ajenos. Fijar decisión del modelo organización.
G2: backend local instalable de forma limpia en ambiente autorizado; esquema/RPC, permisos restrictivos, seeds sintéticos, rollback y pruebas; no afectar OS DEV/Ánima.
G3: regresión de Pulso actual + Admin nuevo: preservar salón/órdenes/scanner, build/lint/typecheck/gates existentes; no retirar legado sin criterio explícito.
G4: catálogo, cotización y personalizaciones: equivalencia de reglas y snapshots, consistencia monetaria, seguridad y disponibilidad.
G5: operación integral: venta local, mesa, recogida, domicilio, reserva, caja, medios mixtos, errores y reversas con pruebas negativas/concurrentes; no afirmar POS listo por tests de dominio.
G6: facturación e integración: proveedor/contrato aprobados, conciliación, idempotencia, pago online no duplicado, fiscal único, reservas sin factura, desconexión y privacidad.
G7: piloto, respaldo, restauración, soporte, recuperación y aceptación explícita. No despliegue comercial parcial.

Orden: terminar G0/G1 documental; preparar extracción de M00-M04 en rama aparte después de incorporar reglas a main; después M05-M07; recuperar M08-M09 y construir faltantes M10-M14 (diseñar contratos fiscal y pago desde el inicio); M15-M19 transversalmente; M20 según prioridad confirmada. No lanzar integración activa mientras Pass desarrolla su ciclo de pedidos actual. No mezclar trabajo de producción con documentación.

## 8. Pendientes de cierre que no se pueden ocultar

- Validación semántica de cada fila del TSV, cadena completa SQL/funciones y dependencias de Pass Admin (incluidos helpers fuera de pass-admin y propuestas con cambios sucesivos), comparación de DEV con Git, hashes de rama y análisis de conflictos.
- Identificar fuentes históricas adicionales fuera de repositorios visibles (vento-platform/devVentoGroup si se dispone de acceso), servicios fiscales, contratos Ánima definitivos, organización multiempresa, proyecto Pulso y alcance de migración de datos reales. No se presume ausencia.
- Reconciliar ADR histórico de Pass (sin Pulso obligatorio) con requisito nuevo de integración opcional de facturación, y diseño Shell con autonomía. No modificar otros repos ni servicios sin coordinación.
- Revisión explícita de alcance: requisitos de negocio adicionales del usuario, fiscalidad, proveedor, modo offline, dispositivos/impresoras, política de descuentos y caja, prioridades B2B/satisfacción. Ninguna se elimina silenciosamente ni se declara implementada.

**Definición de listo para migrar:** una fila con fuente localizada no está lista por sí sola. Debe quedar revisada, con dependencias cerradas y pruebas de aceptación asociadas. No declarar el inventario perfecto ni ejecutar migraciones antes de satisfacer estas puertas.
