// src/components/telemetry/TelemetryProvider.tsx
/**
 * @file src/components/telemetry/TelemetryProvider.tsx
 * @description Orquestador de Telemetría de élite para el cliente. Sincronizado
 *              con la SSoT de variables de entorno para feature flags.
 * @author L.I.A. Legacy
 * @version 7.0.0
 * @see .docs-espejo/components/telemetry/TelemetryProvider.tsx.md
 */
"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useCookies } from "next-client-cookies";
import { logTelemetryEvent } from "@/lib/actions/telemetry/logTelemetryEvent.action";
import { clientLogger } from "@/lib/client-logger";
import { type TelemetryEvent } from "@/lib/validators/TelemetryEvent.schema";
import {
  BATCH_INTERVAL_MS,
  MAX_BATCH_SIZE,
  SESSION_COOKIE_NAME,
} from "@/config/telemetry.config";

type TelemetryContextType = {
  trackEvent: (
    eventName: TelemetryEvent["eventName"],
    payload?: TelemetryEvent["payload"]
  ) => void;
};

export const TelemetryContext = createContext<TelemetryContextType | undefined>(
  undefined
);

const noOpTrackEvent = () => {};

export function TelemetryProvider({ children }: { children: ReactNode }) {
  // CORRECCIÓN: Se lee la variable de entorno SSoT y con prefijo NEXT_PUBLIC_.
  const isTelemetryEnabled =
    process.env.NEXT_PUBLIC_MIDDLEWARE_TELEMETRY_ENABLED === "true";

  useEffect(() => {
    clientLogger.trace(
      `[TelemetryProvider] Telemetría de cliente ${
        isTelemetryEnabled ? "ACTIVADA" : "DESACTIVADA"
      }.`
    );
  }, [isTelemetryEnabled]);

  if (!isTelemetryEnabled) {
    return (
      <TelemetryContext.Provider value={{ trackEvent: noOpTrackEvent }}>
        {children}
      </TelemetryContext.Provider>
    );
  }

  // El resto del componente permanece igual.
  const [sessionId, setSessionId] = useState<string | null>(null);
  const cookies = useCookies();
  const eventBuffer = useRef<Omit<TelemetryEvent, "sessionId">[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const flushBuffer = useCallback(() => {
    if (eventBuffer.current.length === 0 || !sessionId) return;
    clientLogger.info(
      "[TelemetryProvider]",
      `Despejando buffer con ${eventBuffer.current.length} eventos.`,
      { sessionId, count: eventBuffer.current.length }
    );
    const eventsToSend = eventBuffer.current.map((event) => ({
      ...event,
      sessionId,
    }));
    eventBuffer.current = [];
    eventsToSend.forEach((eventData) => {
      logTelemetryEvent(eventData).catch((error) => {
        clientLogger.error(
          "[TelemetryProvider]",
          "Fallo al enviar evento de telemetría en lote.",
          { sessionId, error, eventData }
        );
      });
    });
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [sessionId]);

  const trackEvent = useCallback(
    (
      eventName: TelemetryEvent["eventName"],
      payload?: TelemetryEvent["payload"]
    ) => {
      if (!sessionId) return;
      const eventData: Omit<TelemetryEvent, "sessionId"> = {
        eventName,
        payload: payload ?? {},
        timestamp: new Date().toISOString(),
      };
      eventBuffer.current.push(eventData);
      if (eventBuffer.current.length >= MAX_BATCH_SIZE) {
        flushBuffer();
      } else if (!timeoutRef.current) {
        timeoutRef.current = setTimeout(flushBuffer, BATCH_INTERVAL_MS);
      }
    },
    [sessionId, flushBuffer]
  );

  useEffect(() => {
    const currentSessionId = cookies.get(SESSION_COOKIE_NAME);
    if (currentSessionId) {
      setSessionId(currentSessionId);
    }
  }, [cookies]);

  return (
    <TelemetryContext.Provider value={{ trackEvent }}>
      {children}
    </TelemetryContext.Provider>
  );
}
// src/components/telemetry/TelemetryProvider.tsx
