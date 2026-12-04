# M05/M06/M07 — Plan de extracción del catálogo, personalizaciones y cálculo comercial

Fecha 2026-12-04. Estado: decisión de alcance aprobada; inventario de fuentes y reglas inicial; no extracción ejecutada. Complementa AGENTS.md y PULSO-MATRIZ-MAESTRA-MIGRACION-V1.md. Pass fuente fija 9cefbb671ee43bbad06817364daea507ece7f99f. Ramas Pulso V2 identificadas por nombre y blob; fijar cabeza antes de extraer.

## Identidad visual (M01)

Fuente Pass Admin: pass-admin/src/app/globals.css y componentes administrativos existentes. Tokens actuales espresso #78513c, dark #553928, line #e4d5c9, wash #f6f1ec, más acentos marrones directos en sidebar, avatar, focus, gradientes y otros componentes. Fuente logo Pulso: public/logos/pulso.svg en main, colores #06d1fd, #c3f2fb, #06c8fa y #02c7fb. Reutilizar logo original, conservar estructura neutra/negra y reemplazar únicamente familia de acentos marrones, incluyendo hardcodes. Candidato de paleta (no aprobado como HEX exacto): #26718c texto/acento oscuro, #8ed9ef indicador pastel, #c3e5f0 borde, #eaf7fc wash. Validar contraste, estados semánticos, focus y responsive; no recrear componentes. Branding aplicado a login, navegación y metadata. No se modificaron CSS, SVG ni UI.

## Evidencia registrada

- migration/pulso-catalog-frontend-core-v1.json: 12 archivos de pantallas y editores con imports/RPC literales.
- migration/pulso-catalog-helpers-v1.json: 12 archivos de helpers, duplicación, edición masiva y readiness.
- migration/pulso-catalog-pricing-sources-v1.json: siete fuentes SQL de Pass y dos motores de Pulso con blobs y objetos.
- Lectura específica de selection-rules.ts, commercial-components.ts, customization-intents.ts, native-sale-money.mjs y quotePublishedOffer en offer.mjs. No se compararon definiciones efectivas SQL DEV en este incremento, ni se ejecutaron pruebas. No equivale al cierre de G0/G1.

## Matriz de extracción

| ID | Capacidad | Fuente / decisión | Dependencias y aceptación |
|---|---|---|---|
| CAT-01 | Sede, categorías y subcategorías, orden de navegación | catalog/page.tsx, create-classification.tsx, category-hierarchy.ts; pass_port_commerce_config, category_hierarchy_v1/payload_v1; B | Conservar jerarquía, orden, categorías válidas, aislamiento. Revisar SQL vigente y ciclo/archivo de padres |
| CAT-02 | Productos, códigos, descripción, imágenes y precio | catalog-editor.tsx, catalog-setup, commercial-input, assets; port_catalog, admin_catalog_v2, internal_codes; B | Producto vendible local, sin inventario externo; validación de imágenes, códigos y precios, concurrencia |
| CAT-03 | Colecciones y clasificación visual | collections/[id]/builder.tsx, category-hierarchy; collection_builder; B | Opcional en POS, asignaciones ordenadas, periodos, sede y no duplicados |
| CAT-04 | Publicación, borradores, readiness, archivo/activación y edición masiva | product-publication, quick-actions, readiness/dashboard, bulk/editor, duplicate/form; catalog-drafts/publication; SQL publication/bulk/readiness/duplicate; B | Preservar preview, revisión obsoleta, duplicación sin referencias rotas, cambios masivos autorizados. Publicación local distinta de publicación canal Pass |
| CAT-05 | Composición comercial | customization/composition, component-authorization; commercial-components.ts y component-authorization.ts; commercial_components SQL; B | Componentes no son stock. Permisos is_included/can_add/can_remove, disponibilidad, sede y validación en servidor |
| CAT-06 | Grupos, opciones, preferencias, adiciones, remociones, sustituciones y combos | customization/editor, preview, customization-intents, selection-rules, commercial-components; admin_customization_v2 + commercial_components; B | Seis presets existentes; conservar borradores inactivos, selección, reglas y precio; no duplicar modelo pos_modifiers |
| CAT-07 | Plantillas compartidas, compatibilidad, asignación y eliminación | customization/library.tsx, page.tsx; admin_template_library, delete_unused_template, duplicate_template_codes, template_draft_origin; B | No crear ciclos de productos vinculados, no modificar grupos compartidos silenciosamente, validar sede y opciones; recuperar pruebas |
| CAT-08 | Disponibilidad por sede/canal/modalidad y horarios | Pass availability/settings y SQL operativa; Pulso offer.mjs; B/R | Separar canal (web/presencial/etc.) de modalidad (mesa/pickup/domicilio); no hacer inventario requisito, preservar autorización y vigencia |
| CAT-09 | Variantes/SKU y observación libre | Auditar entidades reales de Pass y contratos de líneas Pulso; R | No afirmar entidad variante existente; decidir si necesita SKU independiente o grupo de opciones. Observación no sustituye selección ni garantiza ausencia de alérgenos |
| CAT-10 | Precio de opciones, composición efectiva y cotización | Pass admin_cart_pricing (cart_effective_groups, price_cart_unit, price_cart, preview_cart_price/product), mobile_product_quote; B | Precio del servidor, no confiar en total cliente; validación de mismas reglas que editor; herencia, disponibilidad y snapshot |
| CAT-11 | Promociones y descuentos | commercial_promotions SQL, promotion-input; Pulso offer y quoteSale; B/C | Pass existente: un cupón por sede/carrito, descuento sobre mercancía, no domicilio; no extrapolar acumulación o descuentos de caja sin regla aprobada |
| CAT-12 | Oferta/versiones e impuestos | Pulso feat/pos-v2-native-offer-domain-20261022 src/modules/pos-v2/domain/offer.mjs (blob d6ca126fae19d5203434c424d50f086ae99ff4cd) y tests; B/C | Conservar estados, revisión, autorización, vigencia y aritmética entera. Adaptar dependencias Nexo/Fogo/recipeId; no exigir evidencia externa para venta local sin integraciones |
| CAT-13 | Totales, propina y cotización de medios de pago | Pulso feature/pulso-native-pos-domain-core-20261022 src/modules/pos/lib/native-sale-money.mjs (blob e30ab6c8b034b98eed4f52135040beb6cc6d8f39); B/C | quoteSale/quoteTenders puros, no captura. Reconciliar impuestos y descuento antes de combinar. Soportar pagos parciales en capa persistente, no falsear pago completo |
| CAT-14 | Snapshot e intercambio con Pass | Contratos existentes Pass, orders y Pulso V2, AGENTS.md §5; B/I | Importar pedido aceptado con términos históricos, mapping explícito de producto/opción/sede, total e impuestos; no recalcular ni recobrar; conflicto a revisión |
| CAT-15 | Pruebas y seguridad | scripts/pass-security/pass-admin-catalog-v2-smoke.sql, pass-admin-customization-v2-smoke.sql, pass-commercial-components-smoke.sql, pass-cart-pricing-smoke.sql, pass-bulk-catalog-smoke.sql, pass-catalog-publication-smoke.sql, pass-catalog-readiness-smoke.sql, pass-commercial-promotions-smoke.sql, pass-commercial-input-validation-smoke.sql; scripts/tests/catalogLinkedProducts.test.cjs; ramas QA Pulso | Localizadas por árbol, no ejecutadas ni revisadas íntegramente. Adaptar datos sintéticos, permisos por sede, revisiones, storage y regresión UI |

## Reglas efectivamente observadas (conservar)

- selectionCapacity: un grupo single admite una elección; display plus permite repeticiones hasta máximo; otros controles limitan a opciones activas distintas. groupActivationReady exige mínimo/máximo enteros coherentes, máximo 1 en single, mínimo >=1 si obligatorio, al menos una opción activa incluso si opcional y capacidad suficiente.
- optionAllowed: preference sin componente/reemplazo/producto vinculado; additive requiere exactamente un componente o producto vinculado y no reemplazado; removal requiere componente incluido y autorizado para retirar; replacement requiere componente retirado y otro origen válido, no el mismo componente. Añadir requiere permiso y disponibilidad. linkedProductEligible rechaza el mismo producto, inactivo o archivado; validar sede en backend. El helper UI es espejo, SQL manda.
- customization-intents.ts tiene seis presets: alternativa única, múltiple, extras, retirar, cambiar y combo. Son sugerencias de configuración, no entidades adicionales, nacen inactivos y los límites son editables.
- pass_admin_template_library.sql tiene template_assignment_allowed, template_link_cycle, guard_shared_group, guard_template_option_cycle y list_template_compatibility. Conserva grafo de vinculaciones y bloquea modificaciones implícitas de grupos compartidos. Auditar revisiones más recientes.
- pass_port_catalog declara catalog_items.id y precio propio como autoridad comercial, sin FK externa a inventario. Tablas legacy de recipe effects/consumption rules existen para compatibilidad móvil; no copiar automáticamente a Pulso. Revisar dependencias antes de excluir.
- catalog/page.tsx llama pass_list_loyalty_rewards y monta product-reward-settings; separar estas capacidades de fidelización del catálogo autónomo; adaptar para integración opcional, no copiar ledger ni falsificar RPC.

## Reconciliación monetaria pendiente: no sumar dos motores

quotePublishedOffer admite impuestos INCLUSIVE/EXCLUSIVE, descuento por unidad escalado por quantityMilli, vigencia y evidencia externa. Devuelve PREVIEW_NOT_RESERVED con total, neto, impuesto, revisión, referencias. quoteSale aplica impuesto adicional (equivalente a exclusivo), descuento absoluto por línea, escala quantityMilli y propina separada; quoteTenders exige cubrir total y permite cambio únicamente hasta el efectivo entregado. Devuelve QUOTED_NOT_CAPTURED, no representa pago capturado. Ambos usan aritmética entera COP y redondeo half-up. No sumar impuesto dos veces al pasar de uno a otro. No confundir descuento por unidad con descuento de línea. Comparar vectores de prueba (inclusive/exclusive, cantidades fraccionarias si permitidas, descuento, opciones, propina, pagos mixtos, límites/overflow) antes de seleccionar o extraer una única autoridad de totalización local. Definir fiscalidad y tratamiento de propina/domicilio con evidencia; no inventar tasa legal.

## Orden de trabajo y bloqueos

1. Cerrar G1 identidad y aislamiento; M01 visual conforme a decisiones aprobadas.
2. Reconciliar objetos SQL de catálogo, dependencias/ACL y definiciones instaladas en Pass DEV con Git; revisar propuestas de guards, publicación, jerarquía, conflictos HTTP y validación. No ejecutar SQL Pass ni copiar schemas completos.
3. Extraer catálogo y helpers UI con pruebas; adaptar modelo local a sedes/canales/modalidades. Conservar reglas de elegibilidad en servidor y referencias de productos sin inventario.
4. Reconciliar quotePublishedOffer, quoteSale, quoteTenders y pricing Pass; fijar contratos y fixtures. Diseñar snapshot y pago/facturación desde inicio.
5. Integrar pedidos Pass solo después de definir mapeos y autoridad; respetar trabajo en curso de Pass. No modificar Pass/Ánima, DB o infraestructura en esta fase.

Pendientes: revisión semántica completa de fuentes y tests restantes, grafo de dependencias transitivas, contrastación DEV del catálogo, variante/SKU, permisos específicos, impuestos/proveedor fiscal, publicación por canal y contrato de importación. No se declara M05–M07 cerrado ni implementación lista. El cambio presente es documentación y reglas del repositorio.
