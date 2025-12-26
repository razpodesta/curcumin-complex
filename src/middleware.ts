// src/middleware.ts
/**
 * @file src/middleware.ts
 * @description Orquestador de Middleware de Élite. Implementa un sistema de
 *              feature flags y logging de alta granularidad para un control y
 *              diagnóstico completos del pipeline de Edge.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 6.0.0
 * @see .docs-espejo/middleware.ts.md
 */
import { type NextRequest, NextResponse } from "next/server";
import { withCorrelationId } from "@/lib/helpers/correlation-id.helper";
import { logger } from "@/lib/logger";
import { handleI18n, handleTelemetry } from "@/middleware/handlers";

async function middlewarePipeline(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const pipelineStartTime = performance.now();
  logger.info({ path: pathname }, `[MW_START] ==> Petición Entrante`);

  try {
    let response = NextResponse.next({
      request: { headers: new Headers(request.headers) },
    });

    // --- Manejador de Internacionalización (i18n) ---
    if (process.env.MIDDLEWARE_I18N_ENABLED === "true") {
      const i18nStartTime = performance.now();
      response = await handleI18n(request, response);
      logger.trace(
        { duration: `${(performance.now() - i18nStartTime).toFixed(2)}ms` },
        `[MW_HANDLER] i18n ejecutado.`
      );
    } else {
      logger.warn("[MW_HANDLER] i18n DESACTIVADO por variable de entorno.");
    }

    // --- Manejador de Telemetría ---
    if (process.env.NEXT_PUBLIC_MIDDLEWARE_TELEMETRY_ENABLED === "true") {
      const telemetryStartTime = performance.now();
      if (request.headers.get("sec-fetch-dest") === "document") {
        await handleTelemetry(request, response);
        logger.trace(
          {
            duration: `${(performance.now() - telemetryStartTime).toFixed(
              2
            )}ms`,
          },
          `[MW_HANDLER] Telemetría ejecutada.`
        );
      }
    } else {
      logger.warn(
        "[MW_HANDLER] Telemetría DESACTIVADA por variable de entorno."
      );
    }

    const totalDuration = (performance.now() - pipelineStartTime).toFixed(2);
    logger.info(
      { path: pathname, duration: `${totalDuration}ms` },
      `[MW_END] <== Pipeline Completado`
    );
    return response;
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    logger.error(
      { err, path: pathname },
      `[MW_CRITICAL] <== FALLO CRÍTICO EN PIPELINE`
    );
    const url = request.nextUrl.clone();
    url.pathname = "/500";
    return NextResponse.rewrite(url);
  }
}

export const middleware = withCorrelationId(middlewarePipeline);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|img/|js/|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
// src/middleware.ts
