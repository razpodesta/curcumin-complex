// src/middleware/handlers/i18n/index.ts
/**
 * @file src/middleware/handlers/i18n/index.ts
 * @description Manejador de internacionalización (i18n) de élite. Refactorizado
 *              para soportar el feature flag `MIDDLEWARE_I18N_ENABLED`. Si está
 *              desactivado, el manejador omite la detección y fuerza el uso del
 *              `defaultLocale`, manteniendo la aplicación funcional para
 *              propósitos de diseño y desarrollo.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 2.0.0
 * @see .docs-espejo/middleware/handlers/i18n/index.ts.md
 */
import "server-only";

import createIntlMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";

import { detectLocale } from "@/lib/helpers/locale-detector.helper";
import { logger } from "@/lib/logger";
import {
  defaultLocale,
  localePrefix,
  locales,
  pathnames,
} from "@/lib/navigation";

export async function handleI18n(
  request: NextRequest,
  response: NextResponse
): Promise<NextResponse> {
  let localeToUse = defaultLocale;
  let detectionMethod = "disabled_by_flag";

  // MEJORA: La lógica de detección solo se ejecuta si el feature flag está activado.
  if (process.env.MIDDLEWARE_I18N_ENABLED === "true") {
    const { locale, method } = await detectLocale(
      request,
      locales,
      defaultLocale
    );
    localeToUse = locale;
    detectionMethod = method;

    logger.trace(
      { detectedLocale: localeToUse, detectionMethod },
      "[I18nHandler] Detección de locale completada."
    );

    if (
      detectionMethod === "default" &&
      !request.nextUrl.pathname.startsWith("/select-language")
    ) {
      logger.info(
        { path: request.nextUrl.pathname },
        "[I18nHandler] No se detectó locale preferido. Redirigiendo a /select-language."
      );
      const redirectUrl = new URL("/select-language", request.url);
      return NextResponse.redirect(redirectUrl);
    }
  } else {
    logger.warn(
      { forcedLocale: localeToUse },
      "[I18nHandler] Detección de I18N DESACTIVADA. Forzando defaultLocale."
    );
  }

  // Se configura el middleware de next-intl con el locale determinado.
  const handle = createIntlMiddleware({
    locales,
    localePrefix,
    pathnames: pathnames as Record<string, string>,
    defaultLocale: localeToUse,
  });

  const intlResponse = handle(request);
  intlResponse.headers.set("x-app-locale", localeToUse);
  return intlResponse;
}
// src/middleware/handlers/i18n/index.ts
