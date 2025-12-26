// .docs-espejo/app/sitemap.xml/route.ts.md
/**
 * @file .docs-espejo/app/sitemap.xml/route.ts.md
 * @description Documento Espejo y SSoT conceptual para el generador de sitemap dinámico.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.0.0
 */
# Manifiesto Conceptual: `sitemap.xml/route.ts`

## 1. Rol Estratégico y Propósito

Este aparato es el **Mapa Canónico del Sitio para los Motores de Búsqueda**. Su única y crítica responsabilidad es generar dinámicamente un archivo `sitemap.xml` completo y preciso que liste todas las URLs públicas y válidas de la aplicación.

Su propósito estratégico es maximizar la visibilidad en los motores de búsqueda (SEO) al proporcionar una guía explícita para que los crawlers como Googlebot descubran e indexen eficientemente todo el contenido, incluyendo las páginas estáticas y los artículos de blog dinámicos para cada idioma soportado.

## 2. Arquitectura y Flujo de Ejecución

Es un `Route Handler` de Next.js (`GET`) que opera en modo `server-only`. Su arquitectura se basa en la consulta de las SSoT de contenido y enrutamiento del proyecto.

```mermaid
graph TD
    A[Petición GET a /sitemap.xml] --> B{Route Handler};
    subgraph "Lógica de Generación"
        B --> C[Lee `locales` y `pathnames` desde `navigation.ts`];
        C --> D[Genera URLs estáticas para cada locale];
        B --> E[Itera sobre cada `locale`];
        E --> F(Invoca `getAllPosts(locale)` desde `blog.ts`);
        F --> G[Genera URLs dinámicas para cada post];
        D & G --> H[Compila y de-duplica la lista de URLs];
        H --> I[Genera el contenido XML final];
    end
    I --> J[Retorna `Response` con `Content-Type: application/xml`];
3. Contrato de API
Endpoint: GET /sitemap.xml
Entradas: Ninguna.
Salidas: Una Response con el contenido del sitemap en formato application/xml.
4. Zona de Melhorias Futuras
Sitemap de Imágenes: Extender el sitemap para incluir etiquetas <image:image> para cada URL, especificando las imágenes destacadas para mejorar su indexación.
Sitemap Index: Si el número de URLs supera las 50,000, implementar un sitemap index que divida las URLs en múltiples archivos de sitemap.
Prioridad y Frecuencia Dinámicas: Añadir lógica para asignar valores <priority> y <changefreq> a las URLs basándose en su tipo (ej. la HomePage con mayor prioridad que un post antiguo).
Cacheo de Salida: Implementar cacheo para la respuesta del sitemap utilizando las directivas de Next.js (revalidate) para reducir la carga del servidor en peticiones frecuentes.
Exclusión de Rutas: Crear un array de configuración para excluir explícitamente ciertas rutas del sitemap.
Validación de Sitemap en CI: Añadir un paso en el pipeline de CI que genere el sitemap y lo valide contra el schema XSD oficial para prevenir errores de formato.
// .docs-espejo/app/sitemap.xml/route.ts.md