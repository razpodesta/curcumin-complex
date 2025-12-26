// .docs-espejo/app/page.tsx.md
/**
 * @file .docs-espejo/app/page.tsx.md
 * @description Documento Espejo y SSoT conceptual para el punto de entrada raíz.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.0.0
 */
# Manifiesto Conceptual: `app/page.tsx` (Root Entry Point)

## 1. Rol Estratégico y Propósito

Este aparato es el **Redireccionador de Arranque Soberano**. Su única y exclusiva responsabilidad es actuar como el punto de entrada de la aplicación (`/`) y redirigir inmediatamente al usuario a la ruta de inicio internacionalizada correcta, utilizando el `defaultLocale` definido en la configuración.

Su propósito estratégico es resolver el problema de "arranque en frío" de `next-intl`. Garantiza que, incluso sin un middleware activo, la primera visita a la raíz del sitio siempre resulte en una URL con prefijo de `locale` (`/es-ES`), iniciando así el ecosistema de internacionalización de forma canónica y predecible.

## 2. Arquitectura y Flujo de Ejecución

Es un Server Component minimalista que no renderiza UI. Su única acción es un efecto secundario de redirección.

```mermaid
graph TD
    A[Petición a `/`] --> B{`app/page.tsx`};
    subgraph "Lógica del Componente"
        B --> C[Lee `defaultLocale` desde `navigation.ts`];
        C --> D[Invoca `redirect(localePath)` de `next/navigation`];
    end
    D --> E[Respuesta HTTP 307 (Redirect)];
3. Contrato de API
Entradas: Ninguna.
Salidas: Una redirección del lado del servidor. No retorna JSX.
4. Zona de Melhorias Futuras
Redirección Persistente: Cambiar a redirect() con RedirectType.permanent (308) una vez que el defaultLocale sea estable, para un mejor SEO.
Detección de Idioma en Servidor: Integrar una lógica ligera para leer la cabecera Accept-Language aquí y redirigir al locale preferido del navegador en lugar de siempre al por defecto.
Integración con A/B Testing: La lógica podría redirigir a diferentes locales por defecto basándose en cookies o parámetros de URL para pruebas A/B.
Logging de Arranque: Añadir un logger.info para registrar la primera visita y la redirección, proporcionando visibilidad sobre el tráfico de entrada inicial.
// .docs-espejo/app/page.tsx.md