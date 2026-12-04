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
