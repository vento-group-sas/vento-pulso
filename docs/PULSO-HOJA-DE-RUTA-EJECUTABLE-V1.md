# Vento Pulso — Hoja de ruta ejecutable de independización V1

Fecha: 2026-12-04. Estado: PLAN PROPUESTO PARA EJECUCIÓN CONTROLADA. No certifica Fase 0 cerrada, no autoriza despliegue, migración de datos ni creación de infraestructura. AGENTS.md prevalece; la matriz maestra M00–M20 conserva el alcance y G0–G7. Este documento organiza las entregas, no sustituye las evidencias ni permite omitir gates.

## 1. Punto de entrada y fuentes congeladas

- Repositorio destino: vento-group-sas/vento-pulso. Base revisada main 69e1656c91918c55ff2000ebc6e6ff74b3574942.
- PR #11, rama docs/reuse-first-pass-admin-standard: reglas, matriz, planes y evidencias; no cambios runtime. Incorporar a main mediante gate habitual antes de arrancar código.
- [Matriz maestra](PULSO-MATRIZ-MAESTRA-MIGRACION-V1.md), [identidad](PULSO-PLAN-EXTRACCION-IDENTIDAD-M02-M03-V1.md), [catálogo](PULSO-PLAN-EXTRACCION-CATALOGO-M05-M07-V1.md), [reconciliación catálogo](PULSO-RECONCILIACION-CATALOGO-SQL-M05-M07-V1.md), [operación](PULSO-PLAN-EXTRACCION-OPERACION-M08-M14-V1.md), [transversales](PULSO-PLAN-EXTRACCION-TRANSVERSAL-M15-M20-V1.md).
- [Refs congeladas](migration/pulso-frozen-refs-v1.json), [inventario 705 entradas](migration/pulso-source-inventory-v1.tsv), [deltas](migration/pulso-branch-deltas-v1.json). Recomparar contra main actualizado y validar fuentes antes de extraer; no fusionar todas las ramas.
- Pass 9cefbb671ee43bbad06817364daea507ece7f99f; Shell 607cf7878989ed2961598fe7b5fc40d7440ae770; Ánima 8cbf58929e3dd985bf9a0b8e9516dbf50260d722; Numera 72461250f7e5b96ac9ed1877e6bb7a7087da5c18.

| Rama Pulso | SHA exacto | Trabajo candidato | Entrega |
|---|---|---|---|
| feat/pos-v2-native-offer-domain-20261022 | 71dd4811614c2df965a869421fecd78d87a7e45f | offer.mjs, pruebas, demo, QA y documentación | E04 |
| feature/pulso-native-pos-domain-core-20261022 | 2969c335c68d98a7168e9741bd1a1ca9ddd20833 | native-sale-money.mjs y pruebas | E04 |
| feature/pulso-native-pos-retire-import-20261022 | 8526514c6d545c4b585f5ddef630a5f4d51b4ab1 | decisión/ruta de importador y controles | E09; no retirar antes de conciliación |
| handoff/pc-20261106 | a5865fc4978dff496a475b6ddc513bba9a25700c | cuatro archivos scanner/redención, guardas y firma | E08 |
| shell-ci-018-global | 73692ab5792db184741c1b444b468fe6d91b9dec | gates y pruebas de consumidor | E01 y transversal |

Las ramas de dinero, retiro y CI modifican el mismo gate/test. Recuperar cambios útiles selectivamente, no reemplazar el gate vigente por uno anterior. Comparar rutas, comportamiento y tests por SHA. Registrar diferencias y motivos en PR.

## 2. Decisiones que no se reabren por conveniencia

- Reutilizar implementaciones reales antes de adaptar, refactorizar o crear nuevas. Conservar todo comportamiento útil del Pulso operativo actual.
- Pulso Admin copia la base de Pass Admin y su funcionalidad de usuarios completa, no una imitación. Mantener botones negros/base neutra, acentos azul pastel y logo oficial Pulso. HEX exactos candidatos sujetos a contraste.
- Catálogo local vendible, categorías, colecciones opcionales, componentes, opciones y plantillas; sin inventario/insumos/recetas como requisito. Una única autoridad de cálculo; conservar snapshots.
- Auth y BD propios; integración opcional por contrato. No compartir credenciales, tablas ni permisos remotos. Paridad de identidad para futura integración con Ánima.
- Pulso recibe pedidos de Pass, procesa modalidad y factura, devuelve estados y referencias. Diseñar facturación online desde primera definición comercial; no recobrar pago online ni contabilizarlo como efectivo. Reserva independiente sin factura automática.
- No introducir el viejo RPC process_order_payment, importador obligatorio, motor loyalty duplicado ni dependencias Nexo/Fogo para venta local.
- No retirar historia, rutas ni datos activos sin decisión y transición. No modificar Pass, Ánima, Shell ni entornos origen.

## 3. Entregas, dependencia y resultados de aceptación

La numeración E es nueva organización de trabajo, no modifica IDs M, CAT, ID, OP, TR, VPROC, VSCREEN, TREQ o gates. Cada entrega cierra solo con evidencia de su alcance. E00 sigue abierto para G0 global; conforme a AGENTS.md §7.1, se permite abrir un incremento acotado cuando sus dependencias y condiciones documentales G0/G1 estén verificadas. No se declara aprobado el inventario global ni se saltan gates. Las pruebas funcionales G1/G2 se ejecutarán en E02. No exigir una prueba en un sistema aún no extraído para cerrar la revisión documental.

| Entrega / rama candidata | Paquetes y dependencias | Resultado verificable | Gate |
|---|---|---|---|
| E00 preparación y cierre progresivo (PR #11 y seguimiento documental) | M00–M20, sin dependencia | fuentes efectivas, inventario semántico y grafo, decisiones de arquitectura, destino autorizado cuando aplique, pruebas previstas; pendientes trazados, no declarar G0 global completo mientras queden | G0 global y preparación G1 por alcance; gate documental main |
| E01 feat/pulso-admin-foundation | M00/M01, E00 | extraer layout, CSS, componentes y assets de Pass; identidad visual Pulso, estructura build y rutas sin retirar src; recuperar controles CI útiles | G3 parcial |
| E02 feat/pulso-local-access | M02–M04, E01 | Auth propio, owner bootstrap, usuarios/invitaciones, roles, aprobación/revocación, sedes, dispositivos y firma local; instalación limpia y pruebas de paridad | G1/G2/G3 |
| E03 feat/pulso-commercial-catalog | M05/M06 y disponibilidad M07, E02 | catálogo admin, jerarquía, productos, colecciones, publicación, personalizaciones y plantillas; validación backend, no inventario | G4 parcial |
| E04 feat/pulso-native-pricing | M07, E03 | extraer y reconciliar offer.mjs, quoteSale, quoteTenders y pricing Pass; reglas monetarias únicas, impuestos, snapshot, casos de descuento y opciones | G4 |
| E05 feat/pulso-salon-orders | M08/M09/M10 básico/M16, E04 | conservar salón, tablero y scanner rutas; sesiones, ventas y comandas, preparación, reserva básica, pickup/domicilio local; imprimir no fiscal; diseñar recepción de Pass | G3/G5 parcial |
| E06 feat/pulso-cash-payments | M11/M12/M14, E05 | terminal y turno, movimientos, pagos mixtos/parciales, cierre y ajustes, intentos/conciliación, cancelaciones y devoluciones autorizadas; sin recobro externo | G5 parcial |
| E07 feat/pulso-fiscal-reporting | M13/M17, E06 + proveedor/reglas aprobados | solicitud/emisión/consulta/ajustes conciliables, reportes locales de hechos durables y caja, referencias de factura para pedidos online; proveedor verificado en ambiente de prueba | G5/G6 local |
| E08 feat/pulso-optional-integrations | M10/M15/M18, E05–E07 + coordinación Pass/Ánima | adaptadores y contratos con autorización, pedido online pagado/pendiente/parcial, factura y estados de vuelta a Pass, canjes/puntos sin duplicar, reservas, identidad laboral opcional; desconexión segura | G6 |
| E09 feat/pulso-pilot-readiness | M16/M17/M19 + retiro legado condicionado, E05–E08 | pruebas E2E, hardware, contingencia, restore, conciliación, piloto en sede autorizada, corte por fuente/terminal/fecha y rollback; decisión de importador | G7 |
| E10 ampliaciones (ramas por alcance) | M20 + M18 adicional, E09 y prioridad aprobada | catering, B2B, eventos avanzados, reclamos/satisfacción y conectores adicionales según alcance; no postergar reserva básica ni devoluciones | G5–G7 según cambio |

M19 (seguridad, concurrencia, pruebas, recuperación) se aplica desde E01; no esperar a E09 para implementarlo. M18 diseña fronteras desde E02/E04; E08 activa únicamente conectores coordinados, no cambia la autonomía. Contratos de pago, reserva, factura y pedido online se diseñan antes de E04/E05; proveedor fiscal no debe bloquear catálogo o UI local, pero sí piloto fiscal real. E05–E07 no autorizan ventas comerciales sin G7. Nombres de ramas son propuestos y no creados.

## 4. Secuencia de extracción concreta para E01/E02

### E01 — admin sin sustituir app operativa

1. Revisar main actualizado, package.json/lock, Next/React/Node, aliases, build, lint, test, workflows y gate. Conservar src/ y rutas /, /no-access, /orders, /sales-imports, /salon, /scanner hasta sustitución aprobada. Verificar si estructura pulso-admin/ separada encaja con repo; no imponer monorepo nuevo si no justificado.
2. Desde Pass congelado, extraer components/admin, app/globals.css, layout, navigation.ts, iconos y dependencias importadas identificadas. Registrar por archivo source commit/blob, destino, A/B/C/D, cambios y tests. Si depende de dominio no portado, extraer frontera/denegar acceso; no inventar datos o éxito de permisos.
3. Adaptar acentos marrones a tokens azul pastel, logo local public/logos/pulso.svg, metadata y login; preservar estructura y componentes. Verificar foco, contraste, desktop/tablet/móvil. No afirmar screenshot antes de renderizar.
4. Cerrar dependencias de UI/paquetes e integrar build de admin sin romper operativo. Actualizar contrato de gate para rutas nuevas con revisión y TREQ real, nunca borrar controles para que pase.
5. Probar build/lint/typecheck según scripts efectivos, test de consumidor existente, pruebas de interfaz y comparación visual. Admin sin backend no se presenta como gestión funcional ni se despliega públicamente.

### E02 — identidad y sede (ID-00..07 del plan especializado)

1. Completar grafo transitivo de 24 archivos de Auth/acceso y 34 funciones reconciliadas; revisar objetos adicionales, definición completa, privilegios y configuración. Fijar modelo de organización/sede y capacidades locales antes de definir DDL.
2. Preparar migraciones versionadas locales en orden: esquemas/configuración y extensiones necesarias; sede/membresía/roles/auditoría; helpers y guardas; CRUD staff/invitaciones; roles personalizados, revisiones y aprobación; contextos operativos y capacidades; actor/terminal; RLS/ACL/índices/triggers y tests. Orden final topológico depende de objetos efectivos, no ejecutar SQL original por nombre.
3. Extraer comportamiento de conflicto HTTP de Pass solo en funciones propias, no parche dinámico de todos los dominios. Adaptar helpers cross-import y guardas de lectura delegada; no inventar autorización de catálogo que aún no existe. Denegar por defecto.
4. Backend con proyecto local o DEV autorizado, fixtures sintéticos, secretos del titular solo en configuración de entorno; no copiar Auth IDs, cuentas, tokens, contraseñas, fichas, datos de Pass/Ánima. Bootstrap owner controlado y revocable.
5. Conectar login/recuperación/aceptación, consola staff/roles, asignación, aprobación, revocación, selector de sede; probar aislamiento, no autoescalada, owner final, sesión, conflicto, auditoría, actor real y operación sin Ánima. Mantener semántica de permisos de Pass y capacidades de negocio Pulso.

## 5. Registro de bloqueos: trabajo concreto antes de ejecutar

| ID | Bloqueo | Acción/evidencia esperada | Impide |
|---|---|---|---|
| B01 | PR #11 no integrado; gate TREQ fallido en 9d9c394 | Revisar declaración PR, corregir metadata según workflow, comprobar checks del SHA final; no bypass ni merge automático | E01 |
| B02 | 705 entradas clasificadas principalmente por rutas | Revisar cuerpos/consumidores y dependencias directas/transitivas; anotar destino, exclusiones, duplicidades, tests y decisión de cada relevante, sin lectura de datos personales | G0 |
| B03 | Identidad: 34/34 cuerpos seleccionados reconciliados, falta DDL/ACL y cierre transitivo | Inventario objetos efectivos, firmas, grants columna/rol, RLS, índices, triggers, search_path, owners, API/Storage/Auth, helpers y capacidades | G0/G1/E02 |
| B04 | Catálogo: 53/53 seleccionadas, 19 del filtro amplio sin reconciliar y helpers fuera de filtro | Reconciliar por firma/definición y clasificar cada resto; revisar DDL/ACL, dependencias y pruebas | G0/E03 |
| B05 | Operación: 11/11 cuerpos legacy seleccionados, uno de factura interna no pertinente; Pass pago/pedido/canje sin reconciliar | Contrastar SQL efectivo y revisiones, guardas, reservas/estaciones, reglas de actor y fuente | G0/E05–E08 |
| B06 | Ramas divergentes y potenciales solapamientos | SHA ya fijado; comparar blobs, historial y tests contra base de extracción; decisión por archivo, no merge masivo | G0 y entregas respectivas |
| B07 | Organización, sede, terminal y proyecto DEV | Confirmar alcance multiempresa, modelo de sede, caja/terminal, destino propio y forma de bootstrap. Titular aprueba infraestructura | E02 y G2 |
| B08 | Precisión monetaria, fiscalidad, proveedor, ajustes y momento emisión | Comparar fixtures de motores, decidir unidad mínima y redondeos; identificar proveedor actual, contrato y régimen con evidencia; sin tasas inventadas | E04/E07/G6 |
| B09 | Pass y Ánima avanzan por separado | Coordinar versiones y mapeos, comandos/eventos, scopes, contrato identidad, dueño por estado y licencia opcional; no tocar sus ramas sin autorización | E08 |
| B10 | Datos históricos, corte y contingencia | Definir importación selectiva, reconciliar saldos e IDs sin reemitir, validar impresoras/hardware, RPO/RTO y restauración, política offline, piloto y rollback | G7/E09 |
| B11 | Fuentes históricas no visibles y ampliaciones | Confirmar acceso a repos/archivos adicionales, reevaluar gaps de B2B/reportes/reserva/estaciones; registrar ausencia de evidencia, no afirmar inexistencia | G0/entrega específica |

Alcance G0: toda ruta/objeto relevante debe tener decisión fundada y cierre de dependencia; las fuentes ajenas al alcance se justifican, no se copian. No confundir 705 entradas con 705 archivos a portar. Responsable propuesto: trabajo técnico de inventario y pruebas en agente/desarrollador; decisiones de infraestructura, fiscalidad, datos, negocio y activación en titular. No asignar personas sin aprobación. Con la adopción de las reglas de desarrollo continuo de Pass solicitada por el titular (2026-12-04; AGENTS.md §7.1), se permite cerrar G0 por alcance de incremento para no paralizar trabajo independiente. G0 global sigue siendo condición de cierre del inventario completo; no se eliminan los bloqueos pertinentes ni los gates de cada entrega.

## 6. Evidencia y definición de hecho por PR

- Identificar entrega E y paquetes M/ID/CAT/OP/TR afectados; fuente y SHA/blob, ruta destino, decisión de reutilización y diferencias justificadas, dependencias y contrato de negocio.
- Documentar TREQ real según registro y workflow: VENTO-TREQ-AFFECTED; si no hay cambio de requisitos registrados ni implementación, NONE solo con razón concreta y verificada, no usar para esconder cambios de comportamiento. Conservar required gate y artefactos ligados al SHA; checks de un SHA previo no aprueban el nuevo.
- Tests: preservar originales, ajustar fixtures locales, ejecutar pruebas unitarias/de integración/E2E/seguridad pertinentes, registrar comando, SHA, ambiente, resultado y bloqueos. Una prueba leída no es ejecutada, coincidencia prosrc no es DDL equivalente, cotización no es captura, solicitud no es factura. No usar datos reales.
- Verificar regresión del Pulso existente, aislamiento sede/organización, autorización backend, consistencia e idempotencia, reintentos y falla de integraciones. Actualizar matriz y pendientes sin eliminar evidencia previa.
- Merge mediante protección main. Instalación/despliegue únicamente en destino autorizado y con aceptación/gate apropiado. Nunca desactivar controles ni usar credenciales de otra app.

## 7. Primer piloto y recuperación

Piloto autónomo: sede y terminal autorizadas, catálogo y personalizaciones, caja, mesa/mostrador/recogida/domicilio, comandas, cobro, devolución, facturación conforme a reglas verificadas, reportes, backup y restauración. Piloto conectado (en entorno autorizado): pedido Pass pagado no se cobra otra vez, pedido pendiente/parcial solo saldo, reserva independiente, factura devuelta a Pass, canje y puntos idempotentes, identidad opcional Ánima. Validar ambos antes de comercializar la integración. No habilitar ventas reales solo porque pasa build. Definir coexistencia/corte con POS anterior; conservar fuente autorizada por sede/terminal/fecha, detener doble registro, reconciliar, poder revertir sin borrar historia. M20 avanzado no se elimina, prioridad del titular.

## 8. Próxima acción inmediata

Cerrar B01 y preparar B02/B03 con un inventario de dependencias verificable por paquete. Revisar semántica y DDL/ACL de identidad y las 19 funciones restantes del catálogo, registrar resultado y destino por objeto. Después abordar B05/B06, y confirmar B07/B08 con las decisiones de negocio necesarias. Una vez incorporadas las reglas a main y verificadas las dependencias G0 y preparación G1 del alcance E01, E01 es el primer incremento de código; los pendientes independientes de entregas futuras permanecen trazados. No crear otra aplicación desde cero. No repetir un plan general en lugar de producir evidencias, resolver bloqueos o implementar la entrega autorizada.
