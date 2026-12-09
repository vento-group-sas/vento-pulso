# AGENTS.md — Vento Pulso

## 1. Regla fundamental: REUTILIZAR, NO RECONSTRUIR

La independización de Pulso sigue la misma regla que Vento Pass: **REUTILIZAR LO QUE YA EXISTE. NO VOLVER A HACERLO DESDE CERO.**

Independizar significa extraer, conservar, adaptar y mejorar el trabajo existente. Esta regla aplica a frontend, backend, base de datos, migraciones, seguridad, lógica de negocio, pruebas y documentación.

Antes de implementar cualquier funcionalidad relevante, inspeccionar el código vigente de Pulso, Vento OS original, Vento Pass (especialmente Pass Admin) y las aplicaciones relacionadas cuando corresponda. Revisar las ramas pertinentes, no solamente main. Identificar implementaciones reales, dependencias y estado. Si falta acceso a una fuente necesaria, documentar el bloqueo antes de decidir una reconstrucción.

Orden obligatorio de evaluación:

1. **Reutilización directa:** copiar o extraer la implementación existente cuando cumple el requerimiento.
2. **Reutilización con adaptación:** conservar la lógica y componentes útiles; ajustar únicamente lo necesario al dominio e independencia de Pulso.
3. **Refactorización:** mejorar problemas demostrados de arquitectura, seguridad, rendimiento o mantenibilidad, preservando el comportamiento útil.
4. **Desarrollo nuevo:** únicamente si no existe una solución aprovechable o reutilizarla tiene inconvenientes técnicos o funcionales demostrables. Documentar la justificación antes de proceder.

Aplicar criterio técnico: no copiar código obsoleto, inseguro, incompatible o ajeno al dominio indiscriminadamente. Tampoco utilizar preferencias personales, diferencias cosméticas o comodidad como excusa para reescribir. No eliminar, simplificar ni sustituir funcionalidades existentes sin evaluar dependencias, datos, comportamiento y regresiones.

## 2. Vento Pass Admin: referencia obligatoria

Pass Admin será la referencia visual, funcional y arquitectónica de Pulso Admin. Reutilizar sus componentes reales siempre que sea conveniente, en lugar de crear imitaciones desde cero.

- Conservar layout, navegación, jerarquía, tipografía, espaciados, estilos, componentes, formularios, tablas, filtros, modales, estados de carga, vacíos, errores, notificaciones y comportamiento responsivo.
- Reutilizar patrones compatibles de autenticación, rutas, acceso a datos, validación, seguridad y manejo de errores.
- Adaptar marca, navegación y módulos específicos sin perder coherencia visual y funcional.
- Auditar el catálogo de Pass (colecciones, categorías, productos, variantes y personalizaciones según existan) antes de implementar equivalentes; conservar lo aplicable y justificar las diferencias por canal. No introducir inventarios o insumos como requisito del catálogo comercial sin decisión explícita de alcance.
- Recuperar prioritariamente del Pulso existente y Vento OS la operación de salón, pedidos, POS, caja, scanner y demás módulos propios implementados.

Pass Admin es referencia para la interfaz administrativa; la interfaz operativa del POS debe responder a sus necesidades particulares y aprovechar el trabajo existente.

## 2.1. Identidad visual de Pulso Admin (decisión aprobada 2026-12-04)

- Copiar la base visual y componentes reales de Vento Pass Admin: layout, sidebar, header, tipografía, geometría, espaciados, tablas, formularios, modales, navegación, estados y responsive. No rediseñar por preferencia estética.
- Conservar la base neutra y los botones principales negros de Pass Admin; sustituir los acentos espresso/marrones (bordes, selección, iconos, indicadores, focus, degradados y fondos de acento) por una familia azul pastel derivada del azul de Pulso. No convertir toda la interfaz en azul ni recolorear estados semánticos de error/éxito/advertencia.
- Usar el logo oficial ya existente en Pulso (public/logos/pulso.svg; comparar con public/apps/pulso.svg según contexto), en login, sidebar, header donde corresponda y metadata/favicon adaptado. No dibujar un logo nuevo ni alterar el original.
- Centralizar tokens de acento y localizar también colores marrones hardcodeados en CSS/TSX/SVG de interfaz. Mantener contraste legible y focus visible. Validar con comparación visual de Pass Admin y pruebas responsive. La paleta HEX definitiva se decide en la implementación visual; no se ha aprobado un HEX exacto.
- La experiencia táctil de caja puede tener composición propia según la operación, reutilizando lo disponible.

## 2.2. Catálogo comercial y personalizaciones (decisión aprobada 2026-12-04)

- Un catálogo local de productos vendibles, reutilizando el modelo de Pass: categorías/subcategorías, colecciones opcionales para menús/campañas, productos, códigos, imágenes, descripción, precios, estado, orden y disponibilidad por sede, canal y modalidad. Evaluar variantes según implementación existente, sin confundirlas con opciones de personalización.
- Reutilizar la composición comercial de Pass, grupos, opciones, plantillas y reglas de selección: adición, remoción, sustitución, preferencia y producto vinculado; mínimos/máximos, obligatorio/opcional, única/múltiple, precio adicional y elegibilidad. Conservar validación en servidor, no solo UI. Observaciones libres de pedido son secundarias, no sustituyen elecciones estructuradas; no prometer ausencia de alérgenos.
- No exigir inventario, insumos, recetas, costeo de producción, compras, proveedores o kardex para vender. Los componentes comerciales representan opciones de venta y no existencias. Conservar posibilidad de integración opcional futura; no duplicar motores ni reactivar importación legacy.
- Evaluar oferta/cotización y motor monetario de ramas Pulso V2 junto con pricing de Pass. Preservar nombres, cantidades, selecciones, descuentos, impuestos, cargos, propinas y totales históricos; no recalcular pedidos online aceptados ni cobrar dos veces. Separar canal de modalidad y pago de facturación.
- Validar catálogo, selección y cotización en POS, mesa, recogida, domicilio y pedidos de Pass. Reutilizar pruebas existentes y documentar cualquier gap real antes de construirlo.
- Aplicar matriz M05/M06/M07 y evidencias de extracción, sin asumir que toda capacidad objetivo ya existe.

## 3. Gestión de usuarios: misma funcionalidad que Pass Admin

La gestión de usuarios de Pulso Admin debe ser **la misma que la de Vento Pass Admin**, reutilizando sus implementaciones y patrones tanto de frontend como de backend. No crear otro sistema de usuarios distinto.

- Auditar la versión vigente de Pass Admin y reproducir fielmente sus flujos y capacidades comprobados: creación/invitación, edición, activación/desactivación, perfiles, organizaciones, sedes, roles, permisos y auditoría, según estén implementados.
- Mantener semántica, experiencia, estados, validaciones, modelo de identidad, membresías y contratos compatibles. Reutilizar las pruebas pertinentes.
- Los roles y permisos específicos del negocio serán propios de Pulso, pero su mecanismo de administración debe conservar el mismo estándar. Adaptar y validar RLS y autorización en servidor, sin copiar políticas indiscriminadamente.
- Preparar la integración con Ánima utilizando el mismo contrato de identidad y vinculación para Pass y Pulso. No inventar un contrato diferente por aplicación ni anticipar contratos no verificados. Distinguir identidad, membresías y autorización local.
- Mantener datos e identidad locales suficientes para operar sin Ánima. No compartir credenciales, secretos, tokens o identificadores internos de autenticación como sustituto de un contrato explícito de identidad.
- Justificar y documentar cualquier desviación de Pass antes de ejecutarla. No presentar como equivalente una funcionalidad que pierde capacidades de la referencia.

## 4. Independencia e integraciones

Pulso debe conservar independencia operativa, de despliegue y de datos, siguiendo el criterio de Pass. Reutilizar código no significa depender de otra aplicación durante la ejecución.

- Backend y datos propios; integraciones explícitas, opcionales y versionadas con Pass y Ánima.
- No acceder directamente a bases de datos ajenas para resolver operaciones esenciales ni crear dependencias obligatorias de sus servicios.
- Copiar y adaptar con criterio. Considerar paquetes comunes versionados solo cuando exista beneficio probado y no compliquen la independización. No introducir infraestructura compartida obligatoria por defecto.
- Preparar contratos compatibles para catálogo, pedidos, fidelización e identidad laboral donde corresponda, sin duplicar innecesariamente responsabilidades de Pass o Ánima.
- Proteger operaciones monetarias, autorización por organización/sede, trazabilidad e historial; prevenir duplicados en integraciones.

## 5. Pedidos online, modalidades de servicio y facturación integrada con Pass

Pulso no es únicamente el POS de ventas presenciales: debe poder recibir y procesar ventas originadas en Pass y Pass Admin, y gestionar su facturación sin volver a capturar el pedido manualmente. Este es un requisito de arquitectura de la independización, no una dependencia obligatoria para operar Pulso.

- Pass Admin debe poder crear/gestionar pedidos online y solicitar directamente a Pulso su recepción, procesamiento y facturación, de forma manual o automatizada según las reglas de negocio futuras. Auditar y reutilizar primero los flujos existentes de pedidos, POS, pagos, salón y scanner de Pulso, Vento OS y Pass.
- Contemplar domicilio (dirección, despacho, entrega), recogida en caja/para llevar (sede, identificación, horario y entrega), consumo en sitio (mesa, comandas y servicio) y reserva de mesa (disponibilidad, horario, capacidad y pedido anticipado opcional). No confundir modalidad de servicio con canal de venta. Una reserva sin pedido o venta no debe generar automáticamente una factura.
- Pass conserva la gestión comercial del pedido online y los pagos originados en su canal; Pulso recibe una referencia estable al pedido, lo vincula a su operación local y gestiona la venta y el flujo de facturación. La emisión fiscal debe utilizar un mecanismo/proveedor habilitado y verificable, cuya selección y reglas se definirán tras auditar el sistema vigente. No asumir que ya existe facturación electrónica ni sustituir el sistema actual sin un plan de transición.
- Separar los estados de pedido, pago, preparación/entrega y facturación. Un pedido pagado online no se debe cobrar nuevamente ni registrar como efectivo de caja; aceptar pagos pendientes, anticipados, parciales o mixtos según capacidades validadas y conciliar las referencias de pago. Si se agrega consumo en sitio, vincularlo al pedido y saldo correspondiente sin duplicar cargos.
- El contrato de integración debe conservar organización/sede, identificador de origen, canal, modalidad, productos/variantes/personalizaciones, cantidades, precios e impuestos históricos, descuentos, cargos de entrega, moneda, total, datos de cliente/facturación necesarios, referencias y estado de pagos, y metadatos de entrega o reserva cuando apliquen. Verificar mapeos de catálogo y sede; no recalcular silenciosamente los importes acordados en Pass.
- Pulso debe devolver a Pass la referencia de venta, estado de recepción/operación, estado de facturación, identificador o documento de factura cuando esté disponible y resultados de entrega, cancelaciones o ajustes cuando corresponda. Pass Admin debe poder consultar el resultado, detectar errores y reintentar sin crear otra venta o factura.
- Prevenir duplicados con identificadores de origen, idempotencia, trazabilidad, conciliación y reintentos seguros; si existe incertidumbre sobre la emisión de una factura, consultar/conciliar antes de volver a solicitarla. Distinguir pedido, venta, pago y documento fiscal; evitar doble contabilización entre canales. Gestionar anulaciones, devoluciones y notas de ajuste según las reglas aplicables, conservando auditoría.
- Para reservas, Pulso debe controlar la disponibilidad operativa de sus mesas y confirmar o rechazar solicitudes de Pass sin sobreasignación. Las reservas y sus consumos/pagos deberán vincularse cuando corresponda.
- Mantener APIs/eventos explícitos, autenticados, autorizados por organización/sede y versionados, con sincronización y recuperación ante fallos. El POS presencial debe continuar operando sin Pass; no introducir acceso directo a su base de datos.
- Tratar la facturación de ventas online como una capacidad prioritaria del diseño de Pulso, no como una mejora tardía. Validar como mínimo pedidos online pagados y pendientes de cobro, domicilio, recogida, consumo en mesa, reservas, reintentos y prevención de doble cobro/facturación. Los contratos definitivos, proveedor fiscal, momento de emisión y flujos existentes se deberán verificar antes de implementar.

## 6. Procedimiento obligatorio de desarrollo

Antes de desarrollar una funcionalidad relevante, registrar en el plan, documentación técnica o PR:

| Elemento | Información requerida |
| --- | --- |
| Funcionalidad | Necesidad y comportamiento que debe conservarse |
| Fuente | Repositorio, rama/commit y rutas concretas de implementación existente |
| Decisión | Reutilización directa, adaptación, refactorización o desarrollo nuevo |
| Justificación | Motivo de la estrategia y diferencias necesarias |
| Impacto | Dependencias, migraciones, seguridad, datos y compatibilidad |
| Validación | Pruebas, paridad funcional y prevención de regresiones |

Para iniciar la independización: auditar primero Pulso, Vento OS y Pass Admin; elaborar una matriz de reutilización basada en evidencia; extraer y adaptar módulos existentes; construir únicamente capacidades faltantes. No iniciar un scaffold que sustituya la aplicación existente sin justificación.

Conservar el trabajo y cambios existentes. No realizar migraciones destructivas, retirar módulos, sustituir arquitecturas o introducir dependencias obligatorias sin decisión explícita y estrategia de compatibilidad. Ejecutar las comprobaciones pertinentes y comunicar pruebas no ejecutadas, bloqueos y riesgos.

**Prioridad: conservar el trabajo realizado, mantener coherencia con Pass Admin y preparar una integración limpia y compatible con Ánima sin sacrificar la independencia de Pulso.**

## 7. Estándares transversales adoptados de Vento Pass (2026-12-04)

Fuente revisada: [AGENTS.md de Pass, commit 6069b0e](https://github.com/carlosibarraariza/vento-pass/blob/6069b0edf8131f0233952bed9570531b51905700/AGENTS.md). Adoptar principios y medidas aplicables; no importar decisiones de negocio, IDs, infraestructura, rutas, comandos específicos ni restricciones históricas exclusivas de Pass. Esta sección complementa las reglas anteriores y prevalece sobre planificación histórica que contradiga el desarrollo incremental, sin saltar gates ni autorizaciones.

### 7.1. Desarrollo continuo, cierre verificable y estado vivo

- Primero construir el siguiente incremento concreto, probarlo y después actualizar documentación existente. No iniciar otra auditoría general, duplicar documentos, crear checklists o gates nuevos por inercia. Pendiente normal no equivale a bloqueo. No repetir verificaciones resueltas salvo cambios de fuente o necesidad comprobada.
- Usar la matriz y los planes ya registrados como inventario de referencia; cerrar dependencias y criterios de G0/G1 correspondientes al alcance de cada incremento antes de portar sus objetos, sin exigir resolver módulos futuros independientes para avanzar en uno acotado. Mantener G0 global como condición de cierre de inventario completo y los gates de integración/piloto que correspondan. Registrar las exclusiones y bloqueos reales, no declarar cerrado lo que no se verificó. No desactivar ni eludir VENTO Required Gate/TREQ.
- No avanzar a otra entrega cuando la actual tenga fallos de compilación, pruebas o funcionamiento detectados sin resolver. Si falta evidencia física o acción del titular, registrar el bloqueo exacto, pedir solo lo imprescindible y continuar desde allí. No afirmar resultado sin salida verificable. Los trabajos independientes futuros no son excusa para detener un incremento seguro.
- Al comenzar, leer AGENTS.md, estado vivo (docs/PROJECT-STATE.md cuando exista; crearlo una sola vez al iniciar implementación si no existe), rama activa y código efectivo. Al cerrar: hecho, probado (comando, SHA, entorno y resultado), pendiente real y siguiente acción. Consolidar cambios y lockfiles en Git. No reiniciar la independización en cada conversación.
- Flujo de trabajo aprobado por el titular: igual que Vento Pass, desarrollar mediante commits incrementales en la rama de trabajo compartida (actualmente feat/pulso-admin-foundation), sincronizar con `git pull --rebase origin feat/pulso-admin-foundation` (o `git pull` con configuración local rebase) y probar localmente en VS Code/PowerShell. Nunca indicar `git pull --ff-only` en la rama compartida: los commits locales y remotos pueden divergir legítimamente. Configurar por clon `git config --local pull.rebase true`, `git config --local pull.ff true`, `git config --local rebase.autoStash true`, `git config --local rerere.enabled true`. Antes de publicar cambios remotos verificar HEAD y avanzar normalmente sin force; antes de push local sincronizar mediante rebase. Si pull/rebase falla, comprobar `$LASTEXITCODE` inmediatamente y detener pruebas, build, migraciones y push. Resolver conflictos revisando ambos cambios o abortar con `git rebase --abort`; nunca reset destructivo ni force push. Revisar git status antes de cambiar rama o actualizar. No abrir PR por cada incremento ni fusionar automáticamente; preparar un PR cuando el titular decida integrar una entrega validada a main. Mantener protección main, TREQ, pruebas y gate existentes; no confundir validación local con aprobación CI ni desplegar por trabajar en una rama. No resetear, borrar cambios locales ni forzar push.
- Mantener al titular como ejecutor de infraestructura, aplicación de migraciones SQL y gestión de credenciales, conforme a la regla de Pass; el asistente prepara cambios versionados, instrucciones reproducibles PowerShell/CLI, pruebas y verifica por solo lectura. No ejecutar DDL/DML remoto, crear infraestructura, contratar servicios, publicar ni activar ventas/facturación sin autorización específica. Verificar versión y ayuda de CLI, destino y estado de migraciones antes de dar comandos; no copiar el project ref de Pass ni usar comandos deprecados.

### 7.2. Versiones estables, APIs vigentes y mantenimiento de dependencias

- Mantener Pulso operativo y Pulso Admin en las versiones estables más recientes compatibles de su stack. El mantenimiento es parte del desarrollo continuo, no una tarea aplazada al lanzamiento. Consultar releases oficiales, avisos de seguridad, changelogs y matrices de compatibilidad al iniciar incrementos relevantes y antes de cada release. Incluir Node.js LTS, Next.js, React/React DOM, TypeScript, Tailwind, Supabase SDK/SSR/CLI, herramientas de build/test y dependencias directas/transitivas.
- Priorizar vulnerabilidades altas/críticas y parches compatibles; no adoptar beta, RC, canary, nightly ni dependencias sin soporte para producción. No suprimir warnings ni usar APIs deprecadas como fallback. Reemplazar APIs obsoletas preservando comportamiento y consumidores; verificar documentación actual y migraciones. No usar npm audit fix --force, actualizar paquetes indiscriminadamente ni declarar una actualización sin probar.
- Mantener lockfiles reproducibles y revisar diferencias. Aplicar actualizaciones incompatibles por incrementos verificables, registrar motivo de retención temporal y siguiente acción en estado vivo; no conservar versiones obsoletas por comodidad. No mezclar una migración tecnológica mayor con refactorización de negocio innecesaria. Conservar dependencias del POS y Admin aisladas cuando sea útil; no imponer igualdad de versiones si los stacks tienen requisitos incompatibles.
- Ejecutar instalación reproducible, npm audit en cada proyecto aplicable, lint, typecheck, pruebas relevantes y build, incluidos npm --prefix pulso-admin run typecheck/build cuando exista el subproyecto. Mantener gates existentes y evidencia del commit. Revisar comportamiento real y regresiones, no solo compilación. Verificar paquetes nativos/hardware solo cuando correspondan.
- Expo SDK 58 es la línea móvil de referencia verificada al 2026-12-04 (Pass declara expo ~58.1.1, React Native 0.88.1, React 19.3.0). Pulso actual y su Admin son Next.js web; no instalar Expo ni React Native por paridad. Si se aprueba una superficie móvil nativa, usar la última SDK estable compatible entonces, migrar SDK/React Native/React y módulos nativos según matriz oficial (https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/), ejecutar expo install --check y validar builds y dispositivos Android/iOS antes de publicar. No fijar SDK 58 como obligación perpetua.

### 7.3. UX empresarial, una vista por acción y una acción por etapa

- Interfaz empresarial desde la primera prueba, misma jerarquía y componentes que Pass Admin con identidad Pulso. Nada de textos de fase de desarrollo, sandbox, RPC/SQL, migraciones, diagnósticos, procedimientos de mantenimiento o paneles técnicos en la UI de negocio. Mostrar el estado real en lenguaje comercial, no simular funciones o éxitos.
- Una vista enfocada por acción: listar, elegir, crear, editar, archivar con confirmación y volver. No acumular formularios de todas las etapas ni resolver saturación con desplegables indiscriminados. Preservar funcionalidades aprobadas.
- Operación por estado real, con lectura mínima y una acción principal válida: caja, salón, preparación, cobro, entrega, facturación y excepciones. Mostrar únicamente información necesaria para el rol y etapa; detalle comercial, evidencia y auditoría como vistas intencionales separadas. No eliminar permisos, comprobaciones, revisiones, auditoría ni evidencia de pago para simplificar UX.
- Feedback de guardado inmediato, confirmar persistencia y revisión, bloquear solo durante operación real, recuperación específica ante fallo/concurrencia; no recargas manuales o botones repetidos por defecto, no éxito anticipado. Reutilizar datos verificados en vez de pedirlos otra vez.
- Seguir ruta/alias/wrappers hasta el componente efectivo antes de modificarlo. Probar apariencia y transiciones en navegador y móvil/tablet, accesibilidad, foco, contraste y textos grandes; nuevos objetivos táctiles de al menos 48 unidades lógicas cuando aplique, etiquetas de lector de pantalla, no depender solo del color, respetar movimiento reducido. No declarar aceptación visual sin render real. Para impresora/scanner/terminal exigir evidencia física cuando corresponda.
- Imágenes: optimizar tamaño/compresión y URLs canónicas/versionadas, precarga limitada de lo inmediatamente visible y siguiente paso, caché/dedupe, fallback compacto si falla. No descargar biblioteca completa ni inventar transformaciones. Medir antes de prometer rendimiento.

### 7.4. Datos comerciales, catálogo y seguridad de identidad

- Configuración dinámica y autogestionable por sede/capacidad: nombres, logos comerciales, horarios, modalidades, precios, tarifas, visibilidad, impresoras/terminales y reglas desde datos/configuración autorizados. No hardcodear UUID, negocios, precios, rutas por marca ni fallbacks ficticios. Tokens de diseño, textos y protocolos/enum son código. No inventar sedes o permisos.
- Generar identificadores internos automáticamente, conservarlos al editar y no exigir mostrarlos al operador. Excepciones: códigos comerciales como cupones/referencias de búsqueda y referencias externas imprescindibles. No cambiar IDs históricos ni ocultar códigos necesarios para operación POS. Reutilizar validadores por dominio (cliente y servidor); rangos, precisión, fechas, selectores y texto libre con límites razonables. No corregir silenciosamente documento/correo/teléfono ni confundir formato con verificación de identidad.
- Jerarquía comercial de Pass: máximo dos niveles de categoría (principal/subcategoría opcional), producto con una categoría elegida, colecciones de presentación sin duplicar producto. Creación guiada desde clasificación/datos/precio/modalidad a personalizaciones/presentación/preview/revisión/publicación explícita; nuevo producto inactivo, conservar edición directa. En Pulso las colecciones son opcionales para POS. Componentes comerciales y selección cerrada validada en backend, plantillas y productos vinculados de sede compatible, sin insumos/inventario obligatorio. No inferir composición ni cambiar snapshots.
- Cuenta individual confirmada e invitación, sin contraseñas comunes. Login no otorga permisos; roles globales, asignaciones por sede y contexto operativo separados, propietario protege roles globales y última cuenta privilegiada, no autoasignación/escalamiento, revocación por asignación auditada. Reutilizar semántica efectiva de Pass con capacidades de Pulso, no asumir que los mismos nombres son suficientes.
- Sede de trabajo elegida entre autorizadas; una única sede elegible puede permitir entrada directa; recordar por usuario y sesión de pestaña, limpiar al login/salida, pedir nueva elección si ya no está autorizada, advertir por borradores. La selección no acredita permiso ni asistencia. Autorizar cada operación por sesión, capacidad y organización/sede en servidor; no confiar en user_metadata ni QR como autenticación. Dispositivo compartido requiere identificar actor real, no cuenta común.
- Federación externa: vincular identidad verificablemente a UUID local, nunca unir automáticamente por correo ni reemplazar FKs. Si se eligió proveedor de autoridad obligatorio para una capacidad conectada, revocación/denegación/error no permite fallback silencioso a permiso local; cambio de autoridad explícito, auditado y autorizado. Operación autónoma sin conexión configurada sigue usando identidad local. Ánima conserva gestión laboral, Pulso su caja y permisos propios.
- Integraciones Supabase nuevas: claves publishable para cliente, secret exclusivamente servidor privilegiado/CLI local; API key en apikey, JWT de sesión en Authorization Bearer. No tratar clave opaca como JWT, exponer secretos en Git/chat/cliente, copiar entornos Pass ni revocar claves antiguas sin inventario y autorización. Revisar exposición de schemas, RLS, grants de tabla/columna, SECURITY DEFINER/search_path, storage, actor y pruebas negativas.
- QR de identificación no autentica; canje exige validación de un solo uso, autorización, evidencia y auditoría de Pass. Pago aprobado requiere evidencia backend/proveedor, no retorno de pantalla. Reutilizar instrucciones y proyecciones según rol; no exponer datos fiscales/contacto al personal que no los necesita.

### 7.5. Preparación de producción, pruebas, limpieza y costos

- Diseñar cada integración para DEV y producción desde el inicio: variables por entorno, dominios verificados o propuestos marcados como tales, callbacks, credenciales separadas/restringidas, costos y permisos. No usar comodines globales ni reemplazar integración funcional al publicar. No habilitar producción por preparar configuración. Reutilizar solo APIs/servicios vigentes necesarios, no copiar Google Maps, Wompi, EAS, RevenueCat, dominios ni configuración específica de Pass como dependencias obligatorias.
- Aislar DEV y producción; fixtures sintéticos identificados y trazables, no clonar identidades, roles, sesiones, tokens, ventas/pagos, facturas o saldos de prueba a entorno comercial. No asumir que datos históricos de Pulso/Shell son ensayos. Clasificar datos reales por separado, respaldar y verificar dependencias; conservar retención/auditoría y cancelar pruebas por flujo normal. Limpieza puntual con alcance aprobado, no borrar masivamente por nombre/fecha/prefijo. Retirar secretos/cuentas temporales antes de lanzamiento; mantener CI y pruebas de regresión después.
- Eliminar código realmente obsoleto solo tras comprobar consumidores estáticos/dinámicos, aliases, rutas, deep links, scripts, build, assets, configuraciones, SQL y contratos. Escaneo sin referencias no prueba orfandad. Consolidar duplicados sin perder UX; Git conserva historia. No borrar/reordenar migraciones aplicadas, datos activos, historial de ventas ni importador necesario para transición. Si propuesta SQL idéntica ya está versionada, revisar referencias antes de retirar copia no canónica.
- No crear módulos permanentes para mantenimiento de una vez; conservar herramientas de ingeniería fuera de interfaz empresarial, automatizar solo tareas recurrentes justificadas. Priorizar costo-beneficio, accesibilidad y operación confiable; no contratar servicios ni ampliar tratamiento de datos o impacto económico sin aprobación.
- Probar recorrido cliente ↔ operación cuando se integra Pass: pedido, disponibilidad, personalizaciones, pago, preparación, despacho/recogida/mesa, factura y cierre. Mantener validaciones y autoridad por entidad. No repetir pagos, canjes o facturas reales para revisar UI; usar escenarios aislados/simulados y evidencia verificable. Las políticas particulares de beneficios, devoluciones Wompi, mapas tarifarios, cumpleaños y lanzamiento de Pass no se trasladan automáticamente a Pulso.


### 7.6. Registro compacto (decisión del titular 2026-12-09)

- Mantener docs/PROJECT-STATE.md como único registro vivo: etapas completadas y futuras en resumen mínimo; detallar exclusivamente etapa actual, pruebas, bloqueos y siguiente acción. Al cerrar, condensar; Git conserva historial. Conservar decisiones críticas y referencias a planes existentes, sin duplicar auditorías ni acumular bitácoras cronológicas. No eliminar evidencia histórica ni gates.

- Al finalizar cada incremento, indicar al titular la acción exacta que debe ejecutar (comandos completos, resultados/capturas requeridos y siguiente paso). Si no hace falta su intervención, continuar directamente; no dejar respuestas abiertas.

## 8. Vento Core — decisión aprobada 2026-12-09

- Core será la autoridad empresarial opcional de organizaciones, sedes, vínculos de identidades y habilitaciones comerciales. Los módulos conservan bases, Auth, IDs y operación propios; no consultar Core por cada venta ni compartir DB. Reutilizar semántica y contratos de Shell y Pass.
- Instalación autónoma: propietario empresarial administra identidad de establecimientos; administrador operativo configura/activa localmente, no crea ni renombra identidad. Integración: solo autoridad Core modifica identidad común; activación operativa local no equivale a estado empresarial ni licencia. No habilitar modo Core sin conexión autenticada, conciliación y proyección verificadas.
- Una identidad por organización y entidad; vinculación explícita, nunca por coincidencia de nombre, correo o UUID de Auth. Preservar IDs/FKs e historia; cualquier conflicto bloquea la operación integrada afectada, no la operación local autónoma. Autoridad de catálogo elegida explícitamente al conectar; Ánima conserva datos laborales; roles por módulo. Suscripciones y permisos son independientes de vínculos.
- El modelo actual de Pulso es una organización por instalación/DB. No afirmar aislamiento multi-tenant ni vender una instalación compartida hasta implementar y probar scoping de todas las tablas, RLS, RPC, eventos y sesiones. Core-ready no significa Core operativo.

- Las migraciones generadas/aplicadas por el titular se publican desde su clon mediante git add del archivo exacto, commit, pull --rebase y push. No publicar una segunda copia remota de una migración local sin coordinar; evitar conflictos de archivos no rastreados.
