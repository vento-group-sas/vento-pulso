# M02/M03 — Plan de extracción de identidad y autorización, v1

Fecha 2026-12-04. Estado: **trazabilidad de cuerpos SQL del subconjunto seleccionado cerrada; extracción y pruebas pendientes**. Fuente Pass congelada en 9cefbb671ee43bbad06817364daea507ece7f99f. No se ha creado Pulso Admin, ni ejecutado DDL/DML, ni enviado invitaciones, ni creado usuarios o proyectos. No se han leído filas de personas. Los resultados previos de cuatro diferencias quedan reconciliados por este documento, no se borran las evidencias intermedias.

## Evidencias

- [Consola de acceso: 10 archivos](migration/pulso-identity-access-frontend-v1.json).
- [Auth: 14 archivos](migration/pulso-identity-auth-frontend-v1.json).
- [Primera comparación SQL: 13 archivos, 34 funciones seleccionadas, 25 coincidencias](migration/pulso-identity-sql-reconciliation-v1.json).
- [Segunda comparación: 10 archivos, cinco coincidencias adicionales](migration/pulso-identity-sql-followup-v1.json).
- [Cuatro diferencias localizadas](migration/pulso-identity-four-sql-deltas-v1.json).
- [Reconciliación final mediante parche versionado](migration/pulso-identity-conflict-patch-reconciliation-v1.json).
- [Pruebas y helpers](migration/pulso-identity-tests-and-dependencies-v1.json).

**Resultado acumulado:** 34/34 cuerpos seleccionados reconstruibles desde Git: 30 coinciden tras normalizar CRLF/espacios de borde, cuatro coinciden al reproducir textualmente en memoria el parche de conflictos. No se compararon todos los atributos DDL, GRANT, policies, triggers, constraints ni dependencias transitivas. No equivale a certificar paridad ni a cerrar todo G0/G1.

## Fuentes definitivas para las cuatro revisiones

El SQL pass_domain_conflict_http_v1.sql es una transformación dinámica de pg_get_functiondef, no contiene CREATE FUNCTION literal. En Pass evita que PostgREST reintente conflictos de dominio deliberados con SQLSTATE 40001; la vía HTTP devuelve 409 con código de dominio conservado, la llamada SQL directa conserva 40001. No modifica errores reales de serialización. Reproducimos su reemplazo textual en memoria; no ejecutamos la propuesta.

| Función privada | Cuerpo base versionado | Transformaciones de conflicto | Resultado |
|---|---|---:|---|
| approve_custom_assignment_v1 | pass_delegated_catalog_consult_v1.sql | 2 | Coincide |
| archive_custom_role_v1 | pass_custom_roles_foundation_v1.sql | 1 | Coincide |
| save_custom_assignment_v1 | pass_custom_operational_authorization_v1.sql | 2 | Coincide |
| save_custom_role_v1 | pass_custom_roles_foundation_v1.sql | 2 | Coincide |

Extraer este comportamiento para Pulso, NO ejecutar el parche masivo de Pass (abarca otros dominios y valida su laboratorio DEV). Consolidar cuerpos y adaptar nombres, permisos y error de dominio con pruebas de HTTP/directo. Reutilizar manejo de revisiones y conflictos, no suponer que cada reintento es seguro. Otras fuentes posteriores confirmadas: pass_financial_granular_guards_v1.sql (access_shadow_can), pass_custom_chat_authorization_v1.sql (custom_operational_permissions_v1, operational_permission_can, operational_access_context_v2), y 20261117024300_pass_site_configuration.sql (public.pass_can_manage_sites). Extraer solo piezas pertinentes, nunca finanzas/chat/loyalty completos para instalar identidad.

## Orden de extracción propuesto (sin ejecución)

| Paquete | Entrega y fuente | Condición de salida |
|---|---|---|
| ID-00 | M00/M01: extraer shell, layout, estilos, estados de acceso y datos, header, iconos y navegación desde Pass Admin; mantener src operativo Pulso | Grafo de imports, versión Node/Next/React/Supabase compatible, lockfile reproducible, build de ambas superficies, no rutas operativas retiradas |
| ID-01 | Auth local: lib/supabase/client, server, config, invitations, proxy; app/login y app/auth (accept-invite, callback, forgot-password, password, recovery, signout) | Variables y URLs propias; secretos solo servidor; cuentas sintéticas, recuperación, cookies y sesión/revocación; no SSO Shell obligatorio |
| ID-02 | Fundamentos SQL de staff/sedes: core_access, admin_membership, site_configuration, staff_access, site_archive; extraer tablas/funciones pertinentes, no customer_profiles ni settings Pass innecesarios | Fijar alcance organización/sede y owner bootstrap; RLS/ACL por tabla/columna; grants mínimos; schema privado no expuesto, sin acceso remoto |
| ID-03 | Acceso base: access/actions/page, staff_access y access_administration_guards, access.ts; invitaciones y auditoría | Preservar flujos de listar, asignar, activar/desactivar e invitar; privilegios separados, no autoescalada, última cuenta owner, usuario inelegible, sede ajena |
| ID-04 | Roles personalizados: custom_roles_foundation, custom_role_console, custom_operational_authorization, delegated_catalog_consult y revisión de guardas; roles/page/actions/permission-picker/custom-role-console | Crear/editar/archivar, solicitud y aprobación por revisión, revocación; preservar bloqueo concurrente, validación y auditoría. Aplicar comportamiento de conflictos reconciliado solo a funciones locales |
| ID-05 | Contexto operativo: operational-access, operational-capabilities, operational-site, contexts v1/v2, custom_chat_authorization y evaluadores actualizados | Misma semántica de contextos y selección de sede; permisos Pulso en lugar de Pass; separar actor/dispositivo/turno de caja de turno laboral |
| ID-06 | Integrar UI con SQL local, paridad y pruebas; adaptar cross-import src/utils/passInputValidation.ts (emailInputError) y lib/admin/catalog-consult.ts (decodeCatalogConsultSites) | Resolver si capacidades de catálogo entran en primer incremento o puerto separado que deniega por defecto. No fabricar respuestas de RPC ni copiar datos ajenos. |
| ID-07 | Preparar contrato opcional Ánima: referencias de identidad, mapping revocable, membresías y capacidades locales; auditar identidad Ánima y ADR-003 | Mismo contrato Pass/Pulso, UUID locales distintos, no fichas laborales/PIN/documentos/credenciales compartidos; desconexión sin impedir Auth local |

El listado de 24 archivos incluye nombres de variables de configuración, no valores. Para el puerto revisar dependencias externas a la carpeta y alias de TypeScript; no copiar entorno Pass. No se confirma todavía que Pass tenga un modelo multiempresa: resolverlo explícitamente antes de fijar un esquema definitivo. No imponer turnos de Ánima para operación autónoma.

## Pruebas a conservar y adaptar (no ejecutadas)

| Fuente Pass | Cobertura que se debe conservar |
|---|---|
| scripts/e2e/access.spec.cjs | login, rutas protegidas sin sesión, credenciales inválidas; mock no acredita Auth real |
| scripts/e2e/dev-access.test.cjs | sesiones reales aisladas, operador con ámbito de sede, concurrencia y revocación; adaptar cuentas/fixtures y eliminar casos de checkout que no correspondan |
| scripts/pass-security/pass-staff-access-smoke.sql | owner/admin, no autoedición/escalada, directorio restringido, revocación independiente y audit |
| pass_access_administration_guards_v1_smoke.sql | permiso de invitar separado de asignar, propietario protegido y grants explícitos |
| pass_custom_roles_foundation_v1_smoke.sql | roles privados, permiso global inválido, duplicados, revisión obsoleta, autoasignación, archivo con asignaciones, auditoría |
| pass_custom_role_console_v1_smoke.sql | consola owner-only, búsqueda exacta de cuenta, no enumeración de cuentas, revocación |
| pass_custom_operational_authorization_v1_smoke.sql | asignación no aprobada sin acceso, sede ajena, permisos específicos, invalidación de revisión y revocación |
| pass_operational_capability_context_v2_smoke.sql | contexto propio, capacidades por sede y compatibilidad de roles, revocación |
| scripts/e2e/dev-conflict-http-rollback.sql (localizado previamente; cuerpo pendiente) | verificar HTTP 409 y SQLSTATE 40001 directos; conflicto de dominio no debe repetirse automáticamente |

No reutilizar cifras de seeds (p. ej. cantidad de permisos Pass) como requisito de Pulso. Derivar de catálogo local aprobado. Añadir pruebas de última cuenta owner, aislamiento entre organizaciones cuando se defina, expiración/revocación, dispositivos compartidos y desconexión Ánima. Usar proyecto aislado y cuentas sintéticas; nunca probar escribiendo sobre OS DEV/Pass DEV.

## Bloqueantes restantes para G1/G0

1. Validar DDL completo de los objetos seleccionados: tipos, PK/FK/checks/índices, grants de columna, RLS, search_path, propietarios, dependencias transitivas y configuración Data API/Storage/Auth; fijar versiones SQL efectivas.
2. Rastrear helpers adicionales de autorización y del shell visual, catálogo de permisos efectivo y consumidores; decidir fronteras de M04/M05 y organización. No considerar las 34 funciones como todo el backend de identidad.
3. Completar evaluación de módulos restantes de la matriz de 705 archivos; primero catálogo y personalizaciones, luego caja/pagos/fiscalidad, y contratos.
4. Mantener PR #11 documental pendiente del gate habitual. Antes del primer código, incorporar reglas, fijar rama de extracción y destino DEV autorizado. No crear proyecto, migraciones, costos ni despliegues por este documento.

**Siguiente incremento recomendado:** cerrar grafo de objetos y ACL de identidad, y auditar catálogo/composición comercial con la misma reconciliación Git/DEV. El resultado de hoy elimina la incertidumbre textual de las cuatro funciones de roles; no autoriza todavía migrar el módulo completo.
