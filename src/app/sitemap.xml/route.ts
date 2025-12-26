// src/app/sitemap.xml/route.ts
/**
 * @file src/app/sitemap.xml/route.ts
 * @description Route handler para generar dinámicamente el sitemap.xml.
 *              Este aparato es fundamental para el SEO, asegurando que los
 *              motores de búsqueda puedan descubrir todo el contenido estático
 *              y dinámico (blog) para todos los locales soportados.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.0.0
 * @see .docs-espejo/app/sitemap.xml/route.ts.md
 */
import "server-only";

import { getAllPosts } from "@/lib/blog";
import { withCorrelationId } from "@/lib/helpers/correlation-id.helper";
import { logger } from "@/lib/logger";
import { locales, pathnames } from "@/lib/navigation";
import { type Pathname } from "@/lib/navigation";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

/**
 * @private
 * @function generateSitemapXml
 * @description Función pura que genera el contenido XML del sitemap a partir de una lista de URLs.
 * @param {Array<{ loc: string; lastmod?: string }>} urls - La lista de objetos de URL.
 * @returns {string} El sitemap completo como una cadena de texto XML.
 */
const generateSitemapXml = (
  urls: { loc: string; lastmod?: string }[]
): string => {
  const urlset = urls
    .map(
      (url) => `
    <url>
      <loc>${url.loc}</loc>
      ${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ""}
    </url>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${urlset}
  </urlset>`;
};

/**
 * @private
 * @async
 * @function sitemapGenerator
 * @description Lógica principal para generar el sitemap. Es una función asíncrona
 *              y resiliente que orquesta la recolección de URLs y la generación de la respuesta.
 * @returns {Promise<Response>} La respuesta HTTP con el sitemap.
 */
async function sitemapGenerator(): Promise<Response> {
  const context = { component: "SitemapGenerator" };

  if (!BASE_URL) {
    logger.error(
      context,
      "La variable de entorno NEXT_PUBLIC_BASE_URL no está definida. No se puede generar el sitemap."
    );
    return new Response("Internal Server Error: Missing BASE_URL", {
      status: 500,
    });
  }

  logger.info(context, "Iniciando generación del sitemap.xml.");

  try {
    const sitemapUrls: { loc: string; lastmod?: string }[] = [];
    const currentDate = new Date().toISOString().split("T")[0];

    // 1. Añadir páginas estáticas para cada locale
    for (const locale of locales) {
      for (const pathname of Object.keys(pathnames) as Pathname[]) {
        sitemapUrls.push({
          loc: `${BASE_URL}/${locale}${pathname === "/" ? "" : pathname}`,
          lastmod: currentDate,
        });
      }
    }

    // 2. Añadir posts del blog dinámicos para cada locale
    for (const locale of locales) {
      const posts = await getAllPosts(locale);
      for (const post of posts) {
        sitemapUrls.push({
          loc: `${BASE_URL}/${locale}/blog/${post.slug}`,
          lastmod: post.date,
        });
      }
    }

    // 3. De-duplicar URLs como medida de seguridad
    const uniqueUrls = Array.from(
      new Map(sitemapUrls.map((item) => [item.loc, item])).values()
    );

    const sitemapContent = generateSitemapXml(uniqueUrls);

    logger.info(
      { ...context, urlCount: uniqueUrls.length },
      "Sitemap.xml generado con éxito."
    );

    return new Response(sitemapContent, {
      status: 200,
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "s-maxage=86400, stale-while-revalidate", // Cache por 24h
      },
    });
  } catch (error) {
    logger.error(
      { err: error, ...context },
      "Error crítico durante la generación del sitemap."
    );
    return new Response("Internal Server Error", { status: 500 });
  }
}

/**
 * @public
 * @constant GET
 * @description El route handler `GET` para la ruta `/sitemap.xml`, envuelto con
 *              un ID de correlación para una observabilidad completa.
 */
export const GET = withCorrelationId(sitemapGenerator);
// src/app/sitemap.xml/route.ts
