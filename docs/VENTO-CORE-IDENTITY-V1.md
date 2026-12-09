# Contrato de identidad empresarial Vento — v1, diseño aprobado
Fuentes revisadas: Shell 607cf787 (AUTH-DB-036 organization_scope, AUTH-DB-019 identity_links, external-identifier-mapping.contract.ts); Pass e630c8ba (supabase/design/pass-optional-integrations.sql, packages/integration-contracts/v1/README.md); Pulso a8c04dd (sites y acceso). Adaptar, no importar dependencia operativa. No hay servicio Core desplegado.

## Identidad y autoridad
- Core emite UUID opacos de organización, sede, producto e identidad empresarial; cada referencia incluye ambiente, tipo de entidad y organización. Identidades de Auth son locales; jamás se equiparan automáticamente.
- Una instalación autónoma puede tener una organización local, identificadores estables, propietario y sedes propias. Al vincular, el propietario autentica ambas organizaciones, revisa candidatos y confirma equivalencias uno a uno; una coincidencia de nombre o correo es solo sugerencia. Importar faltantes mediante flujo autorizado; conservar IDs locales, FKs y snapshots. Nunca mezclar ambientes.
- Core gobierna identidad de organización y sede. Catálogo: un único escritor designado por organización (Pulso o Pass); precios y disponibilidad por canal permanecen locales según contrato. Ánima gobierna identidad laboral y datos laborales; permisos operativos son locales. No replicar contratos, documentos o secretos sin necesidad y permiso.
- La habilitación comercial módulo/organización/sede es distinta de identidad y permisos; definir entitlements verificables y revocación. No inferir licencia por existencia de mapping.
- Core no es requisito para una venta local. En integración, revocación, conflicto o falta de autoridad impide la operación conectada afectada; no volver silenciosamente a escritura local. Mantener última proyección válida para operaciones locales permitidas; definir límites de frescura por operación antes de conexión real.
- Sincronización futura: credenciales entre servicios con alcance y ambiente, eventos versionados, outbox transaccional, inbox deduplicado, versión monotónica, reconciliación con evidencia y reintentos. No exponer DB privada ni usar el correo como identidad.

## Incremento Pulso y límites
Organización local única (UUID generado, no nombre inventado), vínculos privados de sede con unicidad, FK y autoridad local/core explícita. No se ofrece interfaz de vinculación o cambio de autoridad hasta implementar verificación del otro extremo, auditoría y transición. El propietario local crea/edita identidad, owner/admin gestionan activación operativa. No se cambia ningún ID previo. Core aún no dispone de backend, API, suscripciones ni sincronización. Multi-tenant en una DB compartida es un trabajo posterior de aislamiento completo; no se concede acceso por UUID o vinculación.

## Siguiente entrega
Servicio Core con registro raíz reutilizado de Shell, onboarding autenticado de organización, registro de sedes y reconciliación con Pass/Pulso; ensayo de desconexión, conflictos, duplicados, revocación y recuperación. Después catálogo y trabajadores sin fusionar credenciales. Las integraciones opcionales ya diseñadas en Pass son referencia de transporte, no conexión vigente.
