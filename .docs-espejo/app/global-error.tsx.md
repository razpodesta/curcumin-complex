// .docs-espejo/app/global-error.tsx.md
/**
 * @file .docs-espejo/app/global-error.tsx.md
 * @description Documento Espejo y SSoT conceptual para el manejador de errores global de cliente.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 1.0.0
 */
# Manifiesto Conceptual: `global-error.tsx`

## 1. Rol Estratégico y Propósito

Este aparato es el **"Paracaídas de Último Recurso" de la aplicación del lado del cliente**. Su única y crítica responsabilidad es capturar cualquier error no controlado que ocurra dentro de un React Client Component, previniendo que la aplicación completa se rompa y mostrando una interfaz de error amigable.

Su propósito estratégico es triple:
1.  **Contención:** Evita una pantalla blanca de la muerte.
2.  **Observabilidad:** Reporta el error a servicios de monitoreo (Sentry) y lo registra en la consola del cliente.
3.  **Experiencia de Usuario:** Proporciona una interfaz internacionalizada y un camino claro para que el usuario se recupere (volver al inicio).

## 2. Arquitectura y Flujo de Ejecución

Es un Client Component que se activa por el `ErrorBoundary` de Next.js.

```mermaid
graph TD
    A[Error en un Client Component] --> B{ErrorBoundary de Next.js};
    B --> C[Renderiza `global-error.tsx` con la prop `error`];
    subgraph "Lógica del Componente"
        C --> D(Efecto `useEffect` se dispara);
        D --> E[Envía excepción a Sentry];
        D --> F[Registra en `clientLogger`];
        C --> G[Carga traducciones con `useTranslations`];
        G --> H{Valida contenido con `GlobalErrorContentSchema`};
        H -- Falla --> I[Usa contenido de fallback];
        H -- Éxito --> J[Usa contenido traducido];
        I & J --> K(Delega renderizado a `FullScreenError`);
    end
    K --> L[UI de Error Final];
3. Contrato de API
Entradas:
error: Error & { digest?: string }. El objeto de error capturado por Next.js.
reset: () => void. Una función para intentar renderizar de nuevo el árbol de componentes (actualmente no utilizada para forzar una recarga limpia de la página).
4. Zona de Melhorias Futuras
Botón "Reintentar" Inteligente: Implementar la función reset() en un botón, pero solo si el error es potencialmente recuperable (ej. un fallo de red).
Feedback del Usuario: Añadir un formulario simple para que los usuarios puedan describir qué estaban haciendo cuando ocurrió el error, y enviar esta información a Sentry.
ID de Correlación de Error: Mostrar al usuario un ID de error (el digest o el eventId de Sentry) que pueda proporcionar al soporte técnico.
Diseño Contextual: Cambiar el ícono o el mensaje basándose en el tipo de error (error.name).
Offline Handling: Si el error es debido a una falta de conexión a internet, mostrar un mensaje específico y usar un Service Worker para gestionar un reintento cuando la conexión se restablezca.
Pruebas de Integración: Escribir pruebas con Playwright que simulen un error en un componente de cliente y verifiquen que esta página de error se muestra correctamente.
Soporte para Múltiples Idiomas: Dado que el locale no está disponible aquí, la detección de idioma podría hacerse con navigator.language para ofrecer el mensaje en el idioma del navegador.
Reducción de Bundle Size: Analizar el tamaño del bundle de este componente para asegurar que sea lo más ligero posible, ya que se carga en un escenario de error.
// .docs-espejo/app/global-error.tsx.md