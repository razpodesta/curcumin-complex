// .docs-espejo/lib/types/actions.ts.md
/**
 * @file .docs-espejo/lib/types/actions.ts.md
 * @description Documento Espejo y SSoT conceptual para los contratos de Server Actions.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 2.0.0
 */
# Manifiesto Conceptual: `lib/types/actions.ts`

## 1. Rol Estratégico y Propósito

Este aparato es la **Constitución de la Comunicación Asíncrona** entre el cliente y el servidor. Actúa como la Única Fuente de Verdad (SSoT) que define los contratos de datos inmutables para los resultados de las `Server Actions`.

Su propósito estratégico es imponer un patrón de comunicación predecible, tipo-seguro y resiliente. Implementa el núcleo de la arquitectura de "Errores Soberanos Codificados" (IMAS-E), garantizando que la UI nunca reciba mensajes de error literales del servidor, sino claves de i18n bien definidas.

## 2. Arquitectura y Flujo de Ejecución

Es un módulo de tipos puro. No tiene flujo de ejecución, sino que define los "raíles" sobre los que se moverán los datos.

```mermaid
graph TD
    subgraph "Servidor (Server Action)"
        A[Lógica de Negocio] --> B{Falla?};
        B -- No --> C[Retorna `{ success: true, data: T }`];
        B -- Sí --> D[Retorna `{ success: false, error: 'clave.de.error' }`];
    end
    
    subgraph "Cliente (UI)"
        E[Invoca Acción] --> F{Recibe `ActionResult`};
        F -- `isActionSuccess(res)` --> G[Usa `res.data` de forma segura];
        F -- `isActionError(res)` --> H[Usa `res.error` para buscar traducción];
    end
    
    C & D --> F
3. Contrato de API
ActionResult<TSuccess>: El tipo de retorno para todas las acciones. Una unión discriminada que puede ser un éxito o un fracaso.
ValidationErrorKey: Una unión de strings de todas las claves de error posibles, inferida automáticamente de los schemas de Zod.
isActionSuccess() / isActionError(): Guardianes de tipo para consumir ActionResult de forma segura.
4. Zona de Melhorias Futuras
Factoría de Acciones (createAction): Crear una función de alto orden que envuelva la lógica de una Server Action, manejando automáticamente el try/catch, el logging de errores con logAndGenerateErrorId, y la envoltura del resultado en el tipo ActionResult.
Tipado de Payloads de Error: Para casos avanzados, se podría reintroducir un errorData en el ActionResult, pero fuertemente tipado mediante una unión discriminada basada en la ValidationErrorKey, para pasar datos seguros para el formateo del mensaje de error en el cliente.
Utility Type ActionReturnType: Crear un tipo type ActionReturnType<T> = Promise<ActionResult<T>> para reducir la verbosidad en la declaración de las Server Actions.
Generación de Documentación de Errores: Crear un script que consuma ValidationErrorsSchema y los archivos de mensajes para generar una página de documentación que liste todos los posibles "códigos de error" de la API y sus significados.
// .docs-espejo/lib/types/actions.ts.md