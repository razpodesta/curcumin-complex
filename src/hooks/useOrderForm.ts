// src/hooks/useOrderForm.ts
/**
 * @file useOrderForm.ts
 * @description Hook soberano que encapsula TODA la lógica y datos para el
 *              OrderForm. Ahora es responsable de cargar y validar su propio
 *              contenido de i18n, convirtiéndose en la SSoT completa del
 *              aparato de conversión.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 2.0.1
 * @see .docs-espejo/hooks/useOrderForm.ts.md
 */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useForm, type FieldErrors, type SubmitHandler } from "react-hook-form";
import { z } from "zod"; // CORRECCIÓN: Se añade la importación faltante.

import { useTelemetry } from "@/hooks/useTelemetry";
import { clientLogger } from "@/lib/client-logger";
import {
  getOrderFormSchema,
  type OrderFormData,
} from "@/lib/validators/OrderForm.schema";
import {
  OrderFormContentSchema,
  type OrderFormContent,
} from "@/lib/validators/i18n/OrderFormContent.schema";

/**
 * @hook useOrderForm
 * @description Hook soberano que centraliza la lógica del OrderForm. Gestiona
 *              el estado del formulario, la validación, el envío, la telemetría
 *              y ahora también la carga y validación del contenido de i18n.
 * @returns Un objeto con el estado y los manejadores del formulario.
 */
export function useOrderForm() {
  const t = useTranslations("components.ui.OrderForm");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [content, setContent] = useState<OrderFormContent | null>(null);
  const { trackEvent } = useTelemetry();

  useEffect(() => {
    try {
      const rawContent = t.raw("");
      const validation = OrderFormContentSchema.safeParse(rawContent);
      if (!validation.success) {
        throw validation.error;
      }
      setContent(validation.data);
      clientLogger.trace(
        "[useOrderForm]",
        "Contenido del formulario cargado y validado con éxito."
      );
    } catch (error) {
      clientLogger.error(
        "[useOrderForm]",
        "Fallo crítico en la carga o validación del contenido del formulario.",
        { error }
      );
      setContent(null);
    }
  }, [t]);

  const formSchema = useMemo(
    () =>
      content
        ? getOrderFormSchema(content.validation)
        : // CORRECCIÓN: 'z' ahora está definido.
          z.object({}),
    [content]
  );

  const form = useForm<OrderFormData>({
    resolver: zodResolver(formSchema),
    mode: "onTouched",
  });

  const onValidSubmit: SubmitHandler<OrderFormData> = (data, event) => {
    clientLogger.info(
      "[useOrderForm]",
      "Validación de cliente exitosa. Sometiendo formulario.",
      { data }
    );
    trackEvent("FORM_SUBMIT_SUCCESS", { formId: "order_form_main" });
    setIsSubmitting(true);
    event?.target.submit();
  };

  const onInvalidSubmit = (errors: FieldErrors<OrderFormData>) => {
    clientLogger.warn(
      "[useOrderForm]",
      "Intento de envío falló la validación.",
      { errors }
    );
    trackEvent("FORM_SUBMIT_INVALID", {
      formId: "order_form_main",
      errors: Object.keys(errors),
    });
  };

  const onSubmitHandler = form.handleSubmit(onValidSubmit, onInvalidSubmit);

  return {
    ...form,
    content,
    onSubmitHandler,
    isSubmitting,
  };
}
// src/hooks/useOrderForm.ts
