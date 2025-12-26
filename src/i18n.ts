// src/i18n.ts
/**
 * @file src/i18n.ts
 * @description Orquestador de Internacionalización Resiliente. CORREGIDO para
 *              utilizar la firma correcta de `getRequestConfig`, recibiendo el
 *              `locale` como parámetro y eliminando la llamada recursiva a `getLocale()`.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 4.0.0
 */
import "server-only";

import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";

import { setNestedProperty } from "@/lib/helpers/set-nested-property.helper";
import { logger } from "@/lib/logger";
import { locales } from "@/lib/navigation";
import { messagesManifest } from "@/messages/manifest";
import { type AbstractIntlMessages } from "@/messages/types";

// CORRECCIÓN: Se adopta la firma `async ({locale})`. `next-intl` inyecta el
// locale aquí, rompiendo el ciclo de dependencia que causaba la recursión.
export default getRequestConfig(async ({ locale }) => {
  // El `try/catch` y la llamada a `getLocale()` han sido eliminados.

  if (!locales.includes(locale as any)) {
    logger.error(
      { requestedLocale: locale },
      "[I18N_CONFIG] Locale inválido solicitado."
    );
    notFound();
  }

  const messages: AbstractIntlMessages = {};
  for (const [namespace, importModule] of Object.entries(messagesManifest)) {
    try {
      const module = await importModule();
      const messageModule = module.default;

      if (locale in messageModule) {
        setNestedProperty(
          messages,
          namespace,
          messageModule[locale as "es-ES"]
        );
      } else {
        logger.warn(
          { namespace, locale },
          `[I18N_CONFIG] No se encontraron mensajes para el locale en el namespace. Se omitirá.`
        );
      }
    } catch (error) {
      logger.error(
        { err: error, namespace },
        `[I18N_CONFIG] Falló la carga del módulo de mensajes.`
      );
    }
  }

  return {
    locale,
    messages,
  };
});
// src/i18n.ts
