// src/components/ui/OrderForm.tsx
/**
 * @file src/components/ui/OrderForm.tsx
 * @description Orquestador del Aparato de Conversión. Actualizado para proveer
 *              los datos de negocio (precios, IDs) al componente de UI puro.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 13.1.0
 * @see .docs-espejo/components/ui/OrderForm.tsx.md
 */
"use client";

import { useLocale } from "next-intl";
import React, { useEffect, useId, useRef } from "react";

import { GeoIPProvider, useGeoIP } from "@/components/diagnostic/GeoIPLocator";
import { OrderFormUI } from "@/components/ui/OrderFormUI";
import { useOrderForm } from "@/hooks/useOrderForm";
import { useTelemetry } from "@/hooks/useTelemetry";
import { clientLogger } from "@/lib/client-logger";

// MEJORA: Los datos de negocio se definen en la capa de lógica.
const ORDER_CONFIG = {
  prices: {
    original: 78,
    discounted: 39,
  },
  hiddenFields: {
    landingId: "12157",
    offerId: "357",
  },
};

function OrderFormOrchestrator(): React.ReactElement | null {
  const locale = useLocale();
  const formTitleId = useId();
  const geoInputRef = useRef<HTMLInputElement>(null);
  const { geoData, isLoading: isGeoLoading } = useGeoIP();
  const { trackEvent } = useTelemetry();
  const producerFormActionUrl = process.env.NEXT_PUBLIC_PRODUCER_ENDPOINT || "";

  const { register, formState, onSubmitHandler, isSubmitting, content } =
    useOrderForm();

  useEffect(() => {
    if (content) {
      trackEvent("FORM_VIEW", { formId: "order_form_main" });
    }
  }, [trackEvent, content]);

  useEffect(() => {
    if (!producerFormActionUrl) {
      clientLogger.fatal(
        "[OrderFormOrchestrator]",
        "La variable NEXT_PUBLIC_PRODUCER_ENDPOINT no está definida. El formulario no puede funcionar."
      );
    }
  }, [producerFormActionUrl]);

  useEffect(() => {
    if (!isGeoLoading && geoData.countryCode && geoInputRef.current) {
      geoInputRef.current.value = geoData.countryCode;
    }
  }, [geoData, isGeoLoading]);

  if (!content || !producerFormActionUrl) {
    return null;
  }

  return (
    <OrderFormUI
      register={register}
      formState={formState}
      onSubmitHandler={onSubmitHandler}
      isSubmitting={isSubmitting}
      content={content}
      locale={locale}
      producerFormActionUrl={producerFormActionUrl}
      geoInputRef={geoInputRef}
      formTitleId={formTitleId}
      prices={ORDER_CONFIG.prices}
      hiddenFields={ORDER_CONFIG.hiddenFields}
    />
  );
}

export function OrderForm(): React.ReactElement {
  return (
    <GeoIPProvider>
      <OrderFormOrchestrator />
    </GeoIPProvider>
  );
}
// src/components/ui/OrderForm.tsx
