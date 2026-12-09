# Vento Core — registro empresarial v1
Backend independiente en preparación. Esta carpeta se mantiene temporalmente en Pulso para transferirla a su propio repositorio; jamás mezclar migraciones ni credenciales.

Fuente: Vento Shell 607cf787 (AUTH-DB-036 organization_scopes, AUTH-DB-019 identity links); Pulso ff2a87b (site management); Pass e630c8ba (optional integration design). Decisión: adaptar registro y guardas sin importar el monolito ni dependencias de ejecución.

## Implementado
SQL candidato `supabase/sql/proposals/core_registry_v1.sql`: organizaciones provisionadas por operador privilegiado, membresías explícitas, registro de sedes por organización, UUID estable, reintento idempotente, revisión, auditoría; schemas privados y RPC autorizadas. Core tiene Auth propio y no reconoce UUID de Auth de otros módulos como identidad compartida.

| RPC | Autoridad |
| --- | --- |
| core_provision_organization | service_role del servicio Core (operador autorizado; nunca frontend) |
| core_list_organizations | cuenta confirmada con sesión vigente y membresía activa |
| core_list_sites | miembro de la organización solicitada |
| core_save_site | propietario de esa organización |

Sin proyecto Supabase asignado, sin API desplegada, sin credenciales, sin interfaz, sin membresías comerciales de prueba. Las RPC son el contrato del backend Supabase, no un conector entre aplicaciones. No hay otorgamiento de licencia ni autorización por conocer UUID.

## Prueba
`supabase/tests/registry-smoke.sql` requiere DB aislada y usuarios/sesiones sintéticos (ver IDs en archivo). Probado en PGlite con tablas Auth simuladas; rollback de fixtures. No prueba Auth real o PostgREST.

## Próximo paso
Extraer a repositorio privado independiente. Crear DEV separado mediante titular y validar Auth real, RLS/RPC, aprovisionamiento, gestión de miembros y reconciliación mediante prueba de control de ambos extremos. No crear links ni habilitar autoridad externa hasta completar dicho protocolo. No aplicar esta propuesta en el proyecto de Pulso.
