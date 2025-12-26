// src/components/ui/OrderFormUI.tsx
/**
 * @file OrderFormUI.tsx
 * @description Componente de presentación puro ("tonto") para la UI del OrderForm.
 *              Refactorizado para ser agnóstico a la lógica de negocio,
 *              recibiendo todos los datos de configuración como props.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 2.0.0
 * @see .docs-espejo/components/ui/OrderFormUI.tsx.md
 */
"use client";

import { Phone, User } from "lucide-react";
import React, { type FormEventHandler, type RefObject } from "react";
import { type UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { clientLogger } from "@/lib/client-logger";
import { type OrderFormData } from "@/lib/validators/OrderForm.schema";
import { type OrderFormContent } from "@/lib/validators/i18n/OrderFormContent.schema";

interface OrderFormUIProps
  extends Pick<UseFormReturn<OrderFormData>, "register" | "formState"> {
  isSubmitting: boolean;
  content: OrderFormContent;
  locale: string;
  producerFormActionUrl: string;
  geoInputRef: RefObject<HTMLInputElement>;
  formTitleId: string;
  onSubmitHandler: FormEventHandler<HTMLFormElement>;
  // MEJORA: Se añaden props para eliminar datos codificados.
  prices: {
    original: number;
    discounted: number;
  };
  hiddenFields: {
    landingId: string;
    offerId: string;
  };
}

export function OrderFormUI({
  register,
  formState: { errors },
  onSubmitHandler,
  isSubmitting,
  content,
  locale,
  producerFormActionUrl,
  geoInputRef,
  formTitleId,
  prices,
  hiddenFields,
}: OrderFormUIProps): React.ReactElement {
  clientLogger.trace(
    "[OrderFormUI]",
    "Renderizando componente de presentación puro del formulario."
  );

  return (
    <section
      aria-labelledby={formTitleId}
      className="rounded-lg border border-white/20 bg-brand-base-green bg-opacity-80 p-6 shadow-2xl backdrop-blur-md"
    >
      <h2 id={formTitleId} className="sr-only">
        {content.formTitle}
      </h2>
      <form
        onSubmit={onSubmitHandler}
        action={producerFormActionUrl}
        method="POST"
        className="space-y-4 wv_order-form"
        noValidate
      >
        <PriceDisplay
          originalPrice={prices.original}
          discountedPrice={prices.discounted}
        />
        <FormInput
          id="name"
          label={content.namePlaceholder}
          icon={User}
          {...register("name")}
          error={errors.name?.message}
          autoComplete="name"
          required
        />
        <FormInput
          id="phone"
          label={content.phonePlaceholder}
          icon={Phone}
          type="tel"
          {...register("phone")}
          error={errors.phone?.message}
          autoComplete="tel"
          required
        />

        <input name="lang" type="hidden" defaultValue={locale.split("-")[0]} />
        <input ref={geoInputRef} name="geo" type="hidden" />
        <input name="landing_id" type="hidden" value={hiddenFields.landingId} />
        <input name="offer_id" type="hidden" value={hiddenFields.offerId} />
        <input name="utm_source" type="hidden" />

        <Button
          type="submit"
          size="lg"
          variant="accent"
          className="!mt-6 w-full"
          loading={isSubmitting}
          // NOTA: El texto de carga es manejado por el componente Button soberano.
          // Se pasa `submittingText` como fallback para accesibilidad.
        >
          {isSubmitting ? content.submittingText : content.ctaButton}
        </Button>

        <div className="text-center text-xs text-white/80">
          <p>{content.contactlessDelivery}</p>
          <p className="font-bold">{content.freeDelivery}</p>
        </div>
      </form>
    </section>
  );
}
// src/components/ui/OrderFormUI.tsx
