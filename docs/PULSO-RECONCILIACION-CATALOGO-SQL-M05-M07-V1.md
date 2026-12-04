# M05–M07 — Reconciliación de catálogo SQL y criterios de extracción v1

Fecha 2026-12-04. Estado: **53/53 cuerpos SQL seleccionados reconciliados; no se ha implementado ni validado el puerto completo**. Complementa PULSO-PLAN-EXTRACCION-CATALOGO-M05-M07-V1.md y AGENTS.md. Fuente congelada Pass 9cefbb671ee43bbad06817364daea507ece7f99f. Metadatos consultados en vento-pass-dev con SELECT únicamente; no se leyeron filas comerciales, cuentas o credenciales ni se ejecutaron funciones de negocio, DDL, DML o pruebas.

## 1. Evidencias y alcance

| Evidencia | Selección | Resultado acumulado |
|---|---:|---|
| migration/pulso-catalog-sql-admin-reconciliation-v1.json | 20 | 12 directas, 5 parche, 3 pendientes iniciales |
| migration/pulso-catalog-sql-customization-reconciliation-v1.json | 21 | 7 directas, 6 parche, 8 pendientes por lectura fallida de biblioteca |
| migration/pulso-catalog-sql-followup-v1.json | 11 pendientes anteriores | 11 directas; resuelve ambas selecciones |
| migration/pulso-catalog-sql-pricing-reconciliation-v1.json | 12 nuevas | 10 directas, 2 pendientes iniciales |
| migration/pulso-catalog-sql-pricing-followup-v1.json | 2 pendientes anteriores | 2 directas |
| migration/pulso-catalog-db-metadata-v1.json | 21 tablas | Columnas, constraints, políticas, triggers y grants de tabla seleccionados |
| migration/pulso-catalog-test-source-v1.json | 9 fuentes de prueba | Leídas, aserciones muestreadas; no ejecutadas |

Total sin contar dos veces las revisiones: 53 funciones, 42 coincidencias directas y 11 coincidencias tras reproducir en memoria el parche versionado pass_domain_conflict_http_v1.sql. Se compara prosrc con normalización CRLF y trim; las huellas MD5 son de DDL instalado, no prueba de igualdad de DDL completo. Las referencias léxicas no son un grafo completo de dependencias. En el inventario inicial se localizaron 72 funciones mediante filtro amplio de nombre: las 19 restantes no se incluyen en la reconciliación presente, no se presume que sean innecesarias o portables. Entre ellas hay consultas delegadas, validadores de relaciones, funciones de catálogo móvil y recompensas. El estado de cada JSON intermedio se conserva; este documento consolida los pendientes resueltos.

## 2. Revisiones que deben recuperarse

- get_collection_layout, list_catalog_readiness y list_template_compatibility: cuerpos efectivos en pass_admin_read_media_guards_v1.sql. No volver a la autorización anterior.
- new_catalog_internal_code: versión efectiva en pass_duplicate_template_codes_v1.sql.
- guard_shared_group, guard_template_option_cycle, guard_template_own_group_code, template_link_cycle y wrappers de plantilla: fuente original 20261117175702_pass_admin_template_library.sql, recuperada tras error transitorio GitHub.
- Las 11 mutaciones con transformación de conflicto: conservar el comportamiento HTTP 409 y el error de dominio 40001 para llamada SQL directa, sin convertir fallas reales de serialización. No ejecutar el parche masivo de Pass ni depender de sus IDs DEV; trasladar el comportamiento solo en las funciones Pulso elegidas.
- price_cart_unit: revisión efectiva en 20261118193615_pass_admin_operational_availability.sql; incorpora rechazo de producto agotado, opción no disponible y componente incluido faltante salvo retiro permitido. Conservar estos controles comerciales locales, sin inventario obligatorio.
- mobile_product_quote: versión efectiva en pass_dev_e2e_customer_isolation_v1.sql. Es una protección específica del laboratorio DEV de Pass. Reutilizar semántica de cotización y validación de identidad/sede pertinente, NO trasladar identificadores fijos de usuario/laboratorio, credenciales o puertas de checkout del canal cliente a POS. Usar fixtures y autorización Pulso propios.
- price_cart_geo: revisión efectiva en pass_destination_checkout_adapter_v1.sql. No copiar el subsistema de geotarifas como dependencia obligatoria; evaluar contrato de cargo de domicilio y autoridad del canal.
- preview_cart_price/product: guardas de lectura vigentes, no confundir vista previa con autorización de venta.
- calculate_promotion_discount/evaluate_promotion: cuerpos de 20261119150037_pass_commercial_promotions.sql. Conservar restricciones vigentes al adaptar promociones; no asumir compatibilidad con descuentos manuales de caja sin definir reglas.

## 3. Inventario físico y disposición

21 tablas seleccionadas: 18 comerciales y de disponibilidad, más sites, site_settings y pass_satellites. Todas tienen RLS habilitada; ninguna concede INSERT/UPDATE/DELETE a authenticated a nivel de tabla; 16 tienen SELECT anon observado. No equivale a acceso efectivo ni a ausencia de grants de columna. Revisar roles de política por nombre (OID no portable), propietarios, SECURITY DEFINER/INVOKER, search_path, EXECUTE, exposure Data API, storage y privilegios de columnas. No replicar automáticamente permisos anon, especialmente para catálogo POS interno. No se realizó auditoría global de seguridad.

| Tabla Pass (prefijo pass.) | Disposición |
|---|---|
| catalog_items | Adaptar como producto vendible local con sede/categoría; code, price_amount, fulfillment_modes y archived_at existen. product_id legacy no tiene FK a inventario en esta tabla. No convertirlo en requisito. |
| commercial_categories | Adaptar jerarquía: FK compuesta (site_id,parent_id) a (site_id,id); preservar límites por sede y reglas de árbol. |
| commercial_collections | Adaptar como presentación/menú opcional. |
| commercial_collection_categories | Adaptar organización y orden de secciones. |
| catalog_item_collections | Adaptar pertenencia de productos; opcional para venta presencial. |
| catalog_item_presentation | Adaptar atributos de presentación y nota cuando aplique. |
| catalog_item_option_groups | Adaptar grupos y límites de selección. |
| catalog_item_options | Adaptar opciones, precio delta, linked_quantity, efectos y referencias a componente/producto vendible. |
| commercial_components | Adaptar componentes comerciales de sede, no existencias. |
| catalog_item_components | Adaptar autorización de composición y retiro/adición. |
| catalog_item_customization_templates | Adaptar biblioteca, código, estado y sede. |
| catalog_item_customization_template_groups | Adaptar grupos compartidos y controles de edición. |
| catalog_item_customization_template_assignments | Adaptar asignación de plantilla a producto. |
| catalog_option_visual_assets | Evaluar reutilización de medios; eliminar dependencia de IDs históricos de ingrediente/producto si no aplican; storage local autorizado. |
| catalog_item_option_consumption_rules | No portar por defecto: compatibilidad de consumo/inventario histórica; revisar consumidores antes de excluir. |
| catalog_item_option_recipe_effects | No portar por defecto: recetas/efectos de stock, fuera de núcleo comercial. |
| commercial_promotions | Adaptar promociones con reglas por sede, vigencia, elegibilidad y concurrencia; no trasladar datos/cupones reales. |
| operational_availability | Adaptar bloqueos comerciales sobre producto/opción/componente por sede; no stock automático. |
| sites | Adaptar con M03/M04, no duplicar tabla de sede entre identidad y catálogo. |
| site_settings | Extraer configuración que aplique a POS, no obligar checkout Pass. |
| pass_satellites | Evaluar alcance de sede/canal, no exigir satélite para vender localmente. |

No hay entidad variante separada identificada dentro de este subconjunto; existen códigos, opciones y productos vinculados. No concluir ausencia global. Revisar necesidad de SKU vendible distinto frente a personalización simple antes de introducir entidad adicional. No usar tablas histórico-consumo como soporte artificial de variantes.

## 4. Reconciliación comercial obligatoria

1. Colecciones: el cuerpo efectivo price_cart_unit requiere colección activa y vigente; el usuario aprobó que colecciones sean opcionales para Pulso. Extraer una regla de elegibilidad local que permita venta presencial sin colección; preservar validación de colección donde canal lo requiera. No desactivar publicación/archivo/permiso/sede ni aplicar este cambio a Pass.
2. Disponibilidad: conservar sold-out manual de producto, opción y componente, fecha de vigencia y revalidación en servidor; no exigir inventario, recetas o evidencia Nexo/Fogo. Si un componente incluido no está disponible, permitir únicamente una remoción/sustitución válida según reglas y efecto efectivo observado.
3. Personalización anidada: price_cart_unit llama recursivamente al producto vinculado y añade solo modifier_amount del hijo multiplicado por linked_quantity y cantidad de opción, porque el delta del padre ya incluye base del vinculado. Conservar ciclo/selección y no volver a sumar base. Revisar snapshot de cada nivel.
4. Precisión monetaria: pricing Pass admite hasta dos decimales de precio y usa numeric; los motores Pulso trabajan con enteros COP y quantityMilli. Definir unidad mínima y política explícita de redondeo antes de convertir; no truncar importes del canal, ni recalcular pedido online aceptado. Diferenciar precio con impuestos incluidos/excluidos, descuento unitario/línea, propina y domicilio. No declarar regla fiscal ni tasa sin validación.
5. Promociones: mantener descuento de mercancía separado de cargo domicilio, referencias y vigencia; decidir descuentos manuales, acumulación, límites y aprobación. Evitar dos motores independientes de totalización; reutilizar reglas de selección de Pass y aritmética de Pulso V2 tras comparar vectores.
6. Autoridad: configuración local Pulso, mapeos explícitos y snapshots de precio/selecciones de Pass. Reserva sin venta no factura. No convertir preview o quote en autorización, pago capturado o factura emitida. No recobrar pedido pagado online.
7. Separar datos y lógica: no copiar usuarios, productos comerciales reales, credenciales, promociones, documentos, medios privados ni ID de laboratorio por defecto. Importación de datos será un plan distinto con autorización, mapeo y reconciliación.

## 5. Pruebas de extracción y aceptación

Reutilizar nueve fuentes examinadas en migration/pulso-catalog-test-source-v1.json. Adaptar fixtures y guardas al proyecto Pulso aislado; no ejecutar smoke tests en Pass DEV/OS DEV aunque tengan rollback. Las aserciones muestreadas son evidencia de pruebas existentes, no resultados actuales.

| Caso obligatorio | Fuente/criterio |
|---|---|
| Producto propio, edición con revisión, códigos estables, duplicación | admin-catalog-v2, catalog-internal-codes, bulk/duplicate; rechazo de revisión vieja, no pérdida de asociación |
| Grupo obligatorio vacío, selección min/max, opciones vinculadas, nota/presentación | admin-customization-v2 y selection-rules; no publicar configuración inválida |
| Componente de sede ajena, retiro de ausente, opción inválida y edición obsoleta | commercial-components; UI y servidor coherentes |
| Jerarquía, plantillas compartidas, ciclo, eliminación segura, dependencias de grupos | template library, category guards y smoke pendientes de revisión integral |
| Producto archivado, inactivo o self-linked, búsqueda nombre/código | catalogLinkedProducts.test.cjs; conservar helper y prueba backend |
| Publicación incompleta, versión obsoleta, permisos de lectura/escritura y storage | catalog-publication y guardas granulares; una colección no es requisito POS |
| Herencia de grupos, precio de pickup y cotización no autorizante | cart-pricing smoke; validar bloqueos operativos y doble precio de vinculado |
| Decimal inválido, máximos, NaN/overflow y redondeo | commercial-input-validation + Pulso V2; valores extremos con fixture y unidad monetaria decidida |
| Cupón duplicado, revisión antigua, aislamiento y límites | commercial-promotions; descuento sobre mercancía, no duplicar promociones |
| Impuesto incluido/excluido, descuentos por línea/unidad, pago parcial/mixto, cambio, propina, entrega | pruebas oferta y monetario Pulso a localizar y ejecutar; quote no captura |
| Importación pedido pagado/pendiente, precio diferente local, errores de mapeo y reintento | contrato Pass/Pulso futuro, preservar snapshot y conciliar sin doble venta/factura/cobro |

## 6. Próximo incremento y bloqueos

El inventario de fuentes seleccionadas es trazable, pero todavía no se autoriza la migración. Pendiente: 19 funciones del filtro amplio y otros helpers fuera del filtro; grafo transitivo de SQL, DDL/ACL completos, revisión del cuerpo de políticas y pruebas restantes, cierre de identidad M02/M03, versión y conflictos de ramas V2, reglas fiscales/proveedor, decisión de variantes/SKU, precisión monetaria y aprobación del destino DEV. Revisar además M08–M14 (salón, reservas, ventas, caja, pagos, fiscal y reversos) contra Shell/Pulso actuales y contratos Pass. No ejecutar DDL en origen. No se ha creado proyecto independiente ni se ha tocado código de ejecución. Mantener PR documental y gate de main.
