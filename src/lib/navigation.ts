// src/lib/navigation.ts
/**
 * @file src/lib/navigation.ts
 * @description Manifiesto de Enrutamiento y SSoT. Refactorizado para leer el
 *              `defaultLocale` desde las variables de entorno, permitiendo una
 *              configuración centralizada y flexible del idioma de fallback.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 7.0.0
 */
import { createLocalizedPathnamesNavigation } from "next-intl/navigation";

export const locales = ["it-IT", "pt-BR", "en-US", "es-ES"] as const;
export type AppLocale = (typeof locales)[number];

/**
 * @private
 * @function getCanonicalDefaultLocale
 * @description Lógica pura y SSoT para determinar el locale por defecto.
 *              Lee desde las variables de entorno y tiene un fallback seguro.
 * @returns {AppLocale} El locale por defecto canónico.
 */
function getCanonicalDefaultLocale(): AppLocale {
  const envLocale = process.env.I18N_DEFAULT_LOCALE;
  if (envLocale && locales.includes(envLocale as AppLocale)) {
    return envLocale as AppLocale;
  }
  return "es-ES"; // Fallback de código duro como última línea de defensa.
}

export const defaultLocale: AppLocale = getCanonicalDefaultLocale();

export const pathnames = {
  "/": "/",
  "/blog": "/blog",
  "/privacy-policy": "/privacy-policy",
  "/terms-of-service": "/terms-of-service",
};

export type Pathname = keyof typeof pathnames;
export const localePrefix = "as-needed";

export const { Link, redirect, usePathname, useRouter } =
  createLocalizedPathnamesNavigation({
    locales,
    localePrefix,
    pathnames: pathnames as Record<string, string>,
  });
// src/lib/navigation.ts
