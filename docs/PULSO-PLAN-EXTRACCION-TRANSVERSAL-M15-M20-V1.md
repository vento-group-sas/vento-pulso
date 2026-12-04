# M15–M20 — Extracción de capacidades transversales, integraciones y continuidad V1

Fecha 2026-12-04. Estado: inventario funcional inicial; no implementación, certificación de seguridad ni cierre de G0. Complementa AGENTS.md, matriz maestra y planes M02–M14. Fuentes: Pulso 69e1656c91918c55ff2000ebc6e6ff74b3574942; Pass 9cefbb671ee43bbad06817364daea507ece7f99f; Shell 607cf7878989ed2961598fe7b5fc40d7440ae770; Ánima 8cbf58929e3dd985bf9a0b8e9516dbf50260d722; Numera 72461250f7e5b96ac9ed1877e6bb7a7087da5c18. Se leyó código/documentación seleccionados y árboles Git; no se consultó BD ni se ejecutaron pruebas o integraciones en este incremento.

## 1. Evidencia y decisiones

- migration/pulso-crosscutting-source-evidence-v1.json registra ocho fuentes seleccionadas y hashes.
- Pulso main src/modules/pos/api/qr-scanner.api.ts (blob 46eb95e776efdea8056fce2f003581843f19b919), redemption.api.ts (d4ea3e444b680b14ec39afe4a803e9fa3141c07c), actions/validate-redemption.action.ts (510f29d98747ff063876f3c5a14cd183f7faac9c), award-loyalty.action.ts (77a968387359868fb71209c434fdf83146916b2a).
- Handoff/pc-20261106: redemption.api.ts (6bd8a374961c1a718b4734c52b5266e283438e66), validate-redemption.action.ts (f4b3894328919d3ed4a80bab7e3897f31148c857), qr-scanner.api.ts (724057c4bce608374f39ccf7d38e88c9196bf360). Fijar commit de rama y comprobar conflictos antes de extraer.
- Pass loyalty/invoice-contract.ts (4437284c7eb6a16324e5b4e717ffbbccd2455ab3), redemption-contract.ts (59e6826a1b2c590a228ecc26e6f6dea29b0d4f70), desk.tsx (d44d440a2442dce9e6271ed1ebaba943b2834390).
- Pass ADR-003, packages/integration-contracts/v1/README.md y pass-event-envelope.schema.json, supabase/design/pass-optional-integrations.sql. Son diseños de conexión, no endpoints desplegados.
- Shell bloque X_INTEGRACIONES/07_VENTAS_INVENTARIO_FINANZAS_Y_FIDELIZACION.md: INT-SALES-001..011 documentales (registro durable, evento, Nexo, Numera, Pass, redención, deduplicación, convivencia, corte, fuente exclusiva, retiro adaptador).
- Shell E2_PROCESOS_Y_EXPERIENCIA/07_01_DISPONIBILIDAD_ESCALA_RENDIMIENTO_Y_OFFLINE.md: NFR-REQ-001..004. N_PULSO/02_EXPERIENCIA_POS_Y_OPERACION_COMERCIAL.md: PULSO-UX-021 y brechas VSCREEN-0147..0152.
- Numera README: inteligencia económica, centros de costo, gastos, punto de equilibrio, margen/rentabilidad y presupuestos; no sustituye operación Pulso ni demuestra emisor fiscal.
- Pulso scripts/quality/pulso-consumer-baseline-gate.mjs (e77eaa8b7137aa7d2a46f87c7d440e2210a8b610), .github/workflows/vento-required-gate.yml (78891c487f72dbaf58176a2a61d70e4802662f99b). Gate histórico declara 42 tests y seis page files, cero route handlers, cuatro paquetes @vento canónicos. No quitar gate para acomodar rutas nuevas; actualizar contrato, inventario, TREQ y evidencia mediante revisión controlada.

## 2. Matriz de componentes

A conservar/copiar, B adaptar, C refactorizar, I integración, R revisión de gap. Todas las decisiones de implementación son candidatas salvo principios ya aprobados en AGENTS.md.

| ID | Paquete / capacidad | Fuente y disposición | Aceptación mínima |
|---|---|---|---|
| TR-01 | M15 scanner cámara/manual | Pulso camera-qr-scanner.tsx, qr-scanner.tsx, scanner-page.tsx; A/B | Cámara con permiso explícito, fallback manual, lector teclado si probado, QR inválido, repetición, desmontaje cámara y denegación |
| TR-02 | M15 identidad cliente | Pulso identify-client, qr-scanner.api, Pass loyalty desk/invoice-contract; B/I | VENTO:UUID según Pass, no aceptar UUID/JSON legado como identidad autorizada sin contrato; devolver mínimo necesario, validar sede y permiso, QR no es autenticación |
| TR-03 | M15 canje | Handoff redemption action/API y Pass redemption-contract/desk; B/I | Autorizar antes de consultar, firma actor si dispositivo compartido, token vigente, sede, preview y confirmación separadas, un consumo durable; no mutar Pass DB |
| TR-04 | M15 acumulación | Pass invoice-contract/desk y Pulso award action; B/I | Factura/venta elegible con identificador estable, referencia, importe histórico y confirmación autorizada; deduplicación; no acreditar por total arbitrario o repetir por timeout |
| TR-05 | M15 reparto de puntos y recuperación | Pass invoice-contract splitPaidTotal, invoiceDraft, parseReceipt; B/I | Distribución igualitaria o personalizada, máximo 50 en contrato observado, suma exacta, clientes únicos, parte anónima si procede, redondeo conforme a Pass; no confundir asignación de puntos con división de pagos o emisión fiscal |
| TR-06 | M16 formatos térmicos | Pass order-print-contract/document/print y tests order-print.spec.cjs, dev-order-print-rollback.sql; B | 58/80mm, customer/courier/internal, texto seguro, filtrado por rol y revisión, regalo sin precios, reimpresión sin venta; adaptar comandas previas al pago, distinguir ticket no fiscal |
| TR-07 | M16 estaciones y UX táctil | Pulso salon/orders, PULSO-UX-015/021; B/R | Operador caja, salón, mostrador e integral, objetivos táctiles y teclado, búsqueda, estados pendientes/error; comandas por estación si alcance, sin exigir Fogo |
| TR-08 | M17 supervisión local | PULSO-UX-006/010/017, orders y cash model; B/R | Venta por sede/canal/operador, medios, turnos, diferencias, descuentos/anulaciones, facturas pendientes/fallidas, propinas/cargos separados, filtros y exportación autorizada; conciliación a hechos durables |
| TR-09 | M17 análisis económico externo | Numera README y Shell INT-SALES-004; I | Pulso produce hechos económicos versionados sin replicar rentabilidad, presupuesto, compras o contabilidad; exportación local funciona sin Numera/Viso; auditoría de fuente y dedupe |
| TR-10 | M18 registro de venta/eventos | Shell INT-SALES-001/002/007, Pass envelope y diseño outbox; B/I | Registro durable antes de emitir, revisión e identidad estable, outbox misma transacción, dedupe inbox por conexión/evento y correlación; no prometer exactamente una entrega |
| TR-11 | M18 Pass pedidos y fiscal | AGENTS.md, M10/M13, Pass envelope/ADR-003; I | Contrato de pedido y solicitud factura, mapeo sede/productos, pago confirmado, respuesta y error recuperable; distinguir comando de evento, no PII en eventos genéricos; datos fiscales/domicilio en canal autorizado específico |
| TR-12 | M18 Ánima | M02/M03, identity links Shell y Ánima auth; I/R | Identidad externa revocable, sin compartir Auth; usuario, rol, sede y autorización locales, mismo contrato Pass/Pulso tras coordinación, desconexión no bloquea turnos caja |
| TR-13 | M18 Nexo/Fogo/Numera/Viso | INT-SALES-003/004 y ADR-003; I | Exportar solo hechos/contratos aprobados, inventario/producción opcionales; no copiar insumos ni recetas, integración caída no bloquea operación propia |
| TR-14 | M18 conexiones y licencias | Pass optional integrations SQL/ADR-003; B/I | Conexión activa, scopes/sedes, entitlement verificable, autenticación servicio-a-servicio, rotación, revocación, auditoría, rate limit; sin dependencia de licencia para venta local; no fijar precios ni construir cobros de licencia |
| TR-15 | M18 coexistencia y retiro legado | INT-SALES-008..011, rama retire-import; B/R | Fuente única autorizada por sede/terminal/fecha; reconciliar antes de corte, evitar doble evento por Makos/Pulso, preservar historia; no retirar ruta/importador sin estrategia y aprobación |
| TR-16 | M19 degradación y recuperación | NFR-REQ-001..004 y Pulso realtime fallback; B/R | Estado visible online/degradado, colas solo para operaciones permitidas, no afirmar offline por React o Realtime; revisar dispositivo/conflictos, recuperar sin duplicar |
| TR-17 | M19 seguridad y calidad | Gate main, rama shell-ci-018-global y pruebas existentes; B | Mantener required gate, actualizar baseline/contratos con justificación, pruebas negativas, build, lint, typecheck, pruebas de dominio e integración; no deshabilitar gate ni inventar PASS |
| TR-18 | M19 respaldo y piloto | Diseño de continuidad Shell; R | RPO/RTO por criticidad, respaldo/restauración probados, procedimientos ante caída de red/impresora/gateway/fiscal, conciliación de cola, rollback y aceptación explícita |
| TR-19 | M20 catering/B2B | VPROC-0041, VSCREEN-0147/0148; R | Cotización, capacidad, aprobación, anticipos, entrega y factura; gap no demostrado como runtime actual, conservar alcance sin iniciar duplicación |
| TR-20 | M20 eventos y reservas avanzadas | VPROC-0047, VSCREEN-0149; R | Capacidad, agenda, comunicación y consentimiento; reservas básicas requeridas por usuario en M10 no se postergan automáticamente con eventos |
| TR-21 | M20 reclamos/compensación y satisfacción | VPROC-0046/0068, VSCREEN-0150/0152; R | Caso, causa y resolución, permisos y ajuste monetario/fiscal si aplica; satisfacción independiente de incentivo/reclamo; no inventar rutas ni capacidades existentes |
| TR-22 | M20 coordinación con terceros | VPROC-0050, VSCREEN-0151, bridges Pulso y Pass dispatch; B/I | Entrega de tercero parcial en código; mantener promesa, seguimiento, prueba, referencia y conciliación; domicilio básico M10 prioritario |

## 3. Reconciliación de scanner y fidelización

En main el canje consulta y actualiza directamente pass.loyalty_redemptions en la BD compartida; validate-redemption.action valida antes de requireAppAccess. Handoff invierte este orden, exige permiso de canje y sede, firma actor antes de lectura, enlaza firma antes de consumo, llama api.pass_validate_redemption_v1 y api.pass_consume_redemption_v1 y valida confirmación final. Es candidato a recuperar controles; esos RPC pertenecen al contrato anterior, no se deben presentar como API del Pass independiente.

Pass Admin actual llama pass_identify_loyalty_customer, pass_record_loyalty_invoice, pass_preview_redemption, pass_fulfill_redemption. Su redemption-contract valida pending/fulfilled, caducidad, sede, confirmación humana y QR VENTO-R con token hexadecimal de 64 caracteres. Handoff devuelve validated; adaptar explícitamente semántica, no equiparar sin prueba. Confirmar SQL vigente/ACL, no exponer dichos RPC internos como conector automáticamente. No almacenar o registrar tokens QR completos innecesariamente. Nunca tratar identificación de cliente como autorización para gastar puntos.

invoice-contract admite QR personal VENTO:UUID, referencia de factura normalizada, importe entero COP, hasta 50 asignaciones únicas y una anónima, suma exacta y al menos un cliente identificado. splitPaidTotal distribuye resto por unidades; parseReceipt valida puntos calculados y resultado idempotente. Es acreditación de puntos sobre una factura registrada, no emisión fiscal ni captura de pagos. La tasa proviene de Pass; no fijarla en Pulso. Vincular con M07 (precisión monetaria) y M13 (referencia de documento) antes de conectar. Venta online ya acreditada no genera segunda acumulación. Venta autónoma permite no identificar cliente.

## 4. Contratos e integraciones: reutilizar antes de extender

El JSON Schema v1 existente tiene source_module=pass, event_type con prefijo pass y versión v1; no usarlo sin adaptar como sobre universal. Reutilizar convenciones, no modificar contrato publicado ni introducir un paquete central obligatorio. Definir schemas de payload y versiones por tipo. Los eventos de Pass documentados son points_awarded, reward.redeemed, order.payment_confirmed y order.fulfilled; ninguno se emite mediante ese contrato según README fuente. Proponer extensiones de pedido listo para transferir, solicitud/respuesta fiscal, venta registrada y estado de entrega como trabajo pendiente, sin afirmar nombres finales o endpoints existentes. El comando de facturación requiere autorización, clave de operación y respuesta de negocio, no depender solo de recibir un evento genérico.

El SQL de diseño Pass ya contiene integration_connections, integration_outbox, integration_deliveries e integration_inbox; es borrador no ejecutado según fuente, no ejecutar archivo completo. Reusar modelo: conexión y permisos, evento atómico, entrega por destino, dedupe por conexión/evento, estado desconocido y cola de errores. Verificar versión efectiva y ausencia de dependencias antes de portar. Mantener licencia de integración independiente de pago de venta. No copiar credenciales, secretos o tablas de otras apps.

## 5. Continuidad: política candidata conservadora

| Acción si cae la conexión | Tratamiento candidato |
|---|---|
| Consultar catálogo cacheado | Permitido como lectura indicativa con fecha/version y advertencia |
| Preparar borrador de pedido local | Evaluar persistencia local segura y recuperación; no declarar venta confirmada |
| Cobrar efectivo o emitir documento en contingencia | Solo si se define procedimiento autorizado, persistencia, fiscalidad y reconciliación; no habilitado automáticamente |
| Cobro electrónico de resultado desconocido | No marcar pagado/fallido ni repetir a ciegas; consultar proveedor/conciliar |
| Canjear puntos/recompensa | No confirmar sin respuesta autoritativa de Pass |
| Facturar electrónicamente | No afirmar emitida hasta evidencia verificable; procedimiento legal de contingencia por validar |
| Recibir pedidos externos/reservar mesa | No prometer recepción o disponibilidad global sin confirmación; reintento con idempotencia y conflicto explícito |
| Reimprimir documento disponible autorizado | No crear otra venta o factura; proteger datos locales |

NFR-REQ-004 es fuente de diseño, no garantía de offline instalado. Revalidar política por sede/terminal, datos sensibles locales, caducidad de permisos, disponibilidad y respaldo. Definir RPO/RTO y carga mediante evidencia, no prometer cifras. La autonomía respecto de otras apps no significa funcionamiento sin red o sin la propia BD.

## 6. Priorización propuesta y pendientes

P0 fundación: M00–M07 y seguridad transversal, shell/usuarios de Pass y azul pastel/logo Pulso. P1 piloto POS autónomo: M08–M14, M16–M17 y M19 en alcance mínimo; ventas, caja, pagos, comandas y emisión fiscal validada (proveedor pendiente). P2 primeras integraciones: Pass pedidos online, factura y fidelización; contrato común Ánima; reservas básicas diseñadas desde inicio y no desplazadas a catering. P1/P2 deben diseñarse conjuntamente, no introducir dependencia obligatoria ni dejar facturación online como parche tardío. M20 avanzado y conectores adicionales se mantienen trazados, priorización pendiente del titular; no eliminarlos. No congelar prioridades de negocio unilateralmente.

Pendientes: cerrar inventario semántico de 705 archivos, 19 funciones catálogo y demás helpers, DDL/ACL identidad, reconciliar funciones de Pass de operación/pago/canje y contratos, fijar ramas, verificar proveedor fiscal y pruebas, inventariar informes/estaciones/reservas faltantes. La clasificación de gaps históricos debe reevaluarse contra fuentes actuales antes de construir. No se ha realizado migración ni cambiado otras aplicaciones. No declarar fase cerrada ni crear infraestructura sin autorización.
