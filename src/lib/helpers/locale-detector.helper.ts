// src/lib/helpers/locale-detector.helper.ts
/**
 * @file src/lib/helpers/locale-detector.helper.ts
 * @description Aparato de lógica pura y SSoT para la detección del locale.
 *              Mejorado para incluir una cookie de depuración (`DEBUG_LOCALE`)
 *              que sobreescribe toda la lógica para facilitar las pruebas.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 3.0.0
 * @see .docs-espejo/lib/helpers/locale-detector.helper.ts.md
 */
import "server-only";

import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { type NextRequest } from "next/server";

import { getLocaleFromGeoIP } from "@/lib/helpers/geoip.helper";
import { logger } from "@/lib/logger";
import { type AppLocale, locales } from "@/lib/navigation";

function getLocaleFromHeaders(
  request: NextRequest,
  locales: AppLocale[],
  defaultLocale: AppLocale
): AppLocale {
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));

  try {
    const languages = new Negotiator({
      headers: negotiatorHeaders,
    }).languages();
    return match(languages, locales, defaultLocale) as AppLocale;
  } catch (e) {
    return defaultLocale;
  }
}

/**
 * @public
 * @async
 * @function detectLocale
 * @description Orquesta la detección del locale siguiendo una cascada de prioridades.
 * @param {NextRequest} request - El objeto de la petición.
 * @param {readonly AppLocale[]} locales - La lista de locales soportados.
 * @param {AppLocale} defaultLocale - El locale de fallback.
 * @returns {Promise<{locale: AppLocale, method: 'debug' | 'cookie' | 'header' | 'geoip' | 'default'}>}
 *          Un objeto con el `locale` detectado y el `method` utilizado.
 */
export async function detectLocale(
  request: NextRequest,
  locales: readonly AppLocale[],
  defaultLocale: AppLocale
): Promise<{
  locale: AppLocale;
  method: "debug" | "cookie" | "header" | "geoip" | "default";
}> {
  // MEJORA: 1. Prioridad Máxima: Cookie de Depuración para DX de élite.
  const debugLocale = request.cookies.get("DEBUG_LOCALE")?.value;
  if (debugLocale && locales.includes(debugLocale as AppLocale)) {
    logger.warn(
      { debugLocale },
      "[LocaleDetector] Anulación de locale por cookie de depuración."
    );
    return { locale: debugLocale as AppLocale, method: "debug" };
  }

  // 2. Detección por Cookie de Preferencia de Usuario
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (cookieLocale && locales.includes(cookieLocale as AppLocale)) {
    return { locale: cookieLocale as AppLocale, method: "cookie" };
  }

  // 3. Detección por GeoIP (Asíncrona)
  const geoLocale = await getLocaleFromGeoIP(request);
  if (geoLocale && locales.includes(geoLocale as AppLocale)) {
    return { locale: geoLocale as AppLocale, method: "geoip" };
  }

  // 4. Detección por Cabecera 'Accept-Language'
  const headerLocale = getLocaleFromHeaders(
    request,
    [...locales],
    defaultLocale
  );
  if (headerLocale) {
    return { locale: headerLocale, method: "header" };
  }

  // 5. Fallback
  return { locale: defaultLocale, method: "default" };
}
// src/lib/helpers/locale-detector.helper.ts
