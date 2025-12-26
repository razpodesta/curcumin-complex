/ .docs/knowledge-base/next-intl-api.md
/**
 * @file .docs/knowledge-base/next-intl-api.md
 * @description Registro de conocimiento y SSoT para la API de `next-intl`.
 *              Este documento se basa en el análisis del snapshot de la versión
 *              3.26.5 de la librería.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.0.0
 */
# Base de Conocimiento: API de `next-intl`

- **Versión Analizada:** 3.26.5
- **Fecha de Análisis:** 2025-09-08
- **Fuente:** Snapshot de `node_modules/next-intl`

## API `next-intl/server` (Server Components)

Esta es la API utilizada para la configuración y el acceso a traducciones en el entorno del servidor.

### 1. `getRequestConfig(async () => ...)`

-   **Propósito:** Es el punto de entrada principal para configurar `next-intl`. Se exporta por defecto desde `src/i18n.ts`.
-   **Uso Correcto (v3.22+):** La función ya no recibe `locale` como parámetro. El `locale` debe ser obtenido a través de la función `getLocale()`.
-   **Firma:** `getRequestConfig(config: () => Promise<RequestConfig>): (params: {locale: string}) => Promise<RequestConfig>`
-   **Ejemplo Canónico:**
    ```typescript
    import {getLocale, getRequestConfig} from 'next-intl/server';

    export default getRequestConfig(async () => {
      // La forma correcta de obtener el locale
      const locale = await getLocale();

      return {
        locale,
        messages: (await import(`../messages/${locale}.json`)).default
      };
    });
    ```

### 2. `getLocale()`

-   **Propósito:** Es la función asíncrona canónica para obtener el `locale` de la petición actual, que fue establecido por el middleware. **Reemplaza al obsoleto parámetro `locale`** en `getRequestConfig`.
-   **Firma:** `getLocale(): Promise<string>`

### 3. `unstable_setRequestLocale(locale)` (Ahora `setRequestLocale`)

-   **Propósito:** Función síncrona utilizada para habilitar el renderizado estático de páginas y layouts. Informa a `next-intl` del `locale` que se está renderizando, permitiéndole evitar el uso de APIs dinámicas (como `headers()`) que optarían por el renderizado dinámico.
-   **Firma:** `setRequestLocale(locale: string): void`

### 4. `getTranslations(namespace?)`

-   **Propósito:** Hook asíncrono para obtener la función de traducción `t` dentro de un Server Component.
-   **Firma:** `getTranslations(namespace?: string | {locale, namespace}): Promise<tFunction>`
// .docs/knowledge-base/next-intl-api.md