// src/app/(root)/page.tsx
/**
 * @file src/app/(root)/page.tsx
 * @description Punto de entrada raíz de la aplicación. Su única responsabilidad
 *              es redirigir al `defaultLocale` para inicializar correctamente el
 *              enrutamiento internacionalizado. Ahora vive dentro de un Route Group
 *              para no ser afectado por la lógica de `[locale]`.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.1.0
 * @see .docs-espejo/app/page.tsx.md
 */
import "server-only";

import { redirect } from "next/navigation";

import { logger } from "@/lib/logger";
import { defaultLocale } from "@/lib/navigation";

/**
 * @public
 * @page RootPage
 * @description Este componente de servidor no renderiza UI. Actúa como un
 *              redireccionador para garantizar que el usuario siempre aterrice
 *              en una ruta con prefijo de locale.
 */
export default function RootPage() {
  logger.info(
    {
      component: "RootPage",
      defaultLocale,
    },
    `Redirigiendo desde la raíz a la ruta del locale por defecto: /${defaultLocale}`
  );

  redirect(`/${defaultLocale}`);
}
// src/app/(root)/page.tsx
