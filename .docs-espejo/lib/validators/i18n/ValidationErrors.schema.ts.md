// .docs-espejo/lib/validators/i18n/ValidationErrors.schema.ts.md
/**
 * @file .docs-espejo/lib/validators/i18n/ValidationErrors.schema.ts.md
 * @description Documento Espejo y SSoT conceptual para el ensamblador de schemas de error.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.0.0
 */
# Manifiesto Conceptual: `ValidationErrors.schema.ts`

## 1. Rol Estratégico y Propósito

Este aparato es el **Ensamblador Maestro de Contratos de Error**. Su única responsabilidad es componer todos los schemas de error atómicos (definidos en `src/lib/validators/i18n/errors/`) en un único schema Zod maestro.

Actúa como la SSoT para la estructura completa de todos los mensajes de error de la aplicación. El tipo `ValidationErrorKey` inferido de este schema es el contrato que todas las Server Actions deben respetar al devolver un error, cumpliendo con la arquitectura de **Errores Soberanos Codificados**.

## 2. Arquitectura y Flujo de Ejecución

Es un módulo de configuración estático que se resuelve en tiempo de `build`. Implementa el **Principio Abierto/Cerrado**: está cerrado a la modificación (su lógica de ensamblaje no cambia) pero abierto a la extensión (se pueden añadir nuevos dominios de error sin alterar este archivo, solo su directorio de dependencias).

```mermaid
graph TD
    A["errors/GenericErrors.schema.ts"] --> C{errors/index.ts};
    B["errors/FutureErrors.schema.ts"] --> C;
    C -- "Manifiesto de Errores" --> D["ValidationErrors.schema.ts"];
    D -- "Schema Maestro" --> E["types/actions.ts (infiere ValidationErrorKey)"];
3. Contrato de API
Exportaciones:
ValidationErrorsSchema: z.ZodObject. El schema maestro y ensamblado.
4. Zona de Melhorias Futuras
Generación Automática: Un script de build podría leer el directorio errors/ y generar este archivo ensamblador automáticamente, eliminando por completo la necesidad de mantenimiento manual.
Validación de Duplicados: Implementar una prueba unitaria que verifique que no haya claves de error duplicadas entre los diferentes schemas atómicos que se están ensamblando.
Extensión a Nombres de Dominio: Refactorizar los schemas de error para que cada clave esté prefijada por su dominio (ej. generic_server_error en lugar de error_server_generic) para una mayor claridad.
Documentación Automática de Errores: Un script podría consumir este schema y el archivo ValidationErrors.json para generar una página de documentación (/docs/error-codes) que liste todos los posibles errores de la aplicación.
Mapeo a Códigos de Estado HTTP: El schema podría ser extendido para que cada dominio de error también defina un código de estado HTTP por defecto, centralizando la lógica de respuesta de la API.
Tipado de Placeholders: Investigar una forma de usar Zod para validar que los mensajes de error en los archivos JSON contienen los placeholders esperados (ej. {seconds}).
Sistema de Versionado: Añadir una propiedad version al schema para gestionar futuras migraciones de la estructura de errores.
Integración con Sentry: Crear un helper que, al recibir un ValidationErrorKey, busque su mensaje y lo utilice para enriquecer el contexto de un evento de Sentry.
Linter de i18n: Desarrollar una regla de ESLint personalizada que utilice este schema para validar los archivos de mensajes de error en tiempo real durante el desarrollo.
Internacionalización de la Documentación: Traducir este documento espejo.
// .docs-espejo/lib/validators/i18n/ValidationErrors.schema.ts.md