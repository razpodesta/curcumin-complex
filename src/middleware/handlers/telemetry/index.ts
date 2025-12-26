// src/middleware/handlers/telemetry/index.ts
/**
 * @file src/middleware/handlers/telemetry/index.ts
 * @description Manejador de telemetría de élite. Blindado para prevenir
 *              recursión infinita al ejecutarse únicamente en peticiones de
 *              navegación de documentos, una solución de élite inspirada en la
 *              arquitectura de `convertikit`.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 3.0.0
 * @see .docs-espejo/middleware/handlers/telemetry/index.ts.md
 */
import "server-only";

import { type NextRequest, type NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/config/telemetry.config";
import { logTelemetryEvent } from "@/lib/actions/telemetry/logTelemetryEvent.action";
import { getLocaleFromGeoIP } from "@/lib/helpers/geoip.helper";
import { logger } from "@/lib/logger";

export async function handleTelemetry(
  request: NextRequest,
  response: NextResponse
): Promise<void> {
  // CORRECCIÓN DE ÉLITE: Se añade una guarda para asegurar que este manejador
  // solo se ejecute para peticiones de navegación de página (`document`),
  // ignorando Server Actions y otras peticiones de API. Esto rompe el bucle de recursión.
  if (request.headers.get("sec-fetch-dest") !== "document") {
    logger.trace(
      { dest: request.headers.get("sec-fetch-dest") },
      "[TelemetryHandler] Petición no es de tipo 'document'. Saltando telemetría."
    );
    return;
  }

  if (request.cookies.has(SESSION_COOKIE_NAME)) {
    return;
  }

  const sessionId = crypto.randomUUID();
  const userAgent = request.headers.get("user-agent") || "";
  const context = { sessionId, path: request.nextUrl.pathname, userAgent };

  logger.info(
    context,
    "[TelemetryHandler] Nuevo visitante detectado, iniciando log de sesión."
  );

  (async () => {
    try {
      const geoLocale = await getLocaleFromGeoIP(request);
      const eventPayload = {
        eventName: "SESSION_START",
        sessionId,
        timestamp: new Date().toISOString(),
        payload: {
          path: request.nextUrl.pathname,
          userAgent,
          geoLocale: geoLocale || null,
          searchParams: Object.fromEntries(request.nextUrl.searchParams),
          referer: request.headers.get("referer") || null,
        },
      };
      await logTelemetryEvent(eventPayload);
    } catch (error) {
      logger.error(
        { err: error, ...context },
        "[TelemetryHandler] Fallo en la ejecución en segundo plano de logTelemetryEvent."
      );
    }
  })();

  response.cookies.set(SESSION_COOKIE_NAME, sessionId, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 24 horas
  });
}
// src/middleware/handlers/telemetry/index.ts
