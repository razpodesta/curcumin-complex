// .docs/functionality/015_RESILIENT_I18N_ARCHITECTURE.md
/**
 * @file .docs/functionality/015_RESILIENT_I18N_ARCHITECTURE.md
 * @description Manifiesto Arquitectónico y SSoT para el sistema de
 *              Internacionalización Resiliente.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.0.0
 */
# Manifiesto Arquitectónico: Internacionalización Resiliente v1.0

## 1. Visión Estratégica: Desacoplamiento Radical

La arquitectura actual, aunque robusta, crea un acoplamiento fuerte entre la capa de renderizado (`src/i18n.ts`) y la capa de petición (`src/middleware.ts`). El renderizado **depende** de que el middleware se ejecute y establezca un contexto de `locale`.

Esta iniciativa rompe ese acoplamiento. La nueva arquitectura se regirá por el principio de **"Degradación Controlada"**: el sistema de i18n debe ser capaz de funcionar en un estado degradado (sin detección de `locale`) pero predecible (usando un `locale` por defecto), garantizando que la aplicación **siempre** sea renderizable.

## 2. Plan de Acción y Roadmap de Ejecución

### Fase 1: SSoT de Configuración (`.env.example` y `navigation.ts`)

*   **Objetivo:** Establecer una SSoT configurable para el `locale` por defecto.
*   **Aparatos a Refactorizar:**
    *   `.env.example`: Añadir la nueva variable `I18N_DEFAULT_LOCALE`.
    *   `src/lib/navigation.ts`: Refactorizar para leer la nueva variable y exportar un `defaultLocale` canónico y seguro.

### Fase 2: Blindaje del Orquestador de i18n (`i18n.ts`)

*   **Objetivo:** Implementar la lógica de fallback en el corazón del sistema de i18n.
*   **Aparato a Refactorizar:** `src/i18n.ts`
*   **Lógica Clave:** Envolver la llamada a `await getLocale()` en un bloque `try...catch`. Si falla (lo que ocurrirá si el middleware no se ejecuta), se utilizará el `defaultLocale` configurado en la Fase 1.

### Fase 3: Aumento de la Observabilidad (Todos los Aparatos)

*   **Objetivo:** Instrumentar cada aparato con logging de alta granularidad para trazar el flujo de ejecución y diagnosticar la recursión.
*   **Aparatos Afectados:** `src/middleware.ts` y todos los aparatos refactorizados.
*   **Lógica Clave:** Cada función o componente clave registrará su punto de entrada y salida, incluyendo `timestamps` o duraciones, para proporcionar una visibilidad completa.

## 3. Justificación Arquitectónica

Esta refactorización transforma el `middleware` de un **punto único de fallo** a un **proveedor de enriquecimiento**. La aplicación ya no depende de su existencia para funcionar, lo que aumenta drásticamente la resiliencia y facilita la depuración y el desarrollo de la UI de forma aislada.
// .docs/functionality/015_RESILIENT_I18N_ARCHITECTURE.md