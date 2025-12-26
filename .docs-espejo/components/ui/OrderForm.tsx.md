// .docs-espejo/components/ui/OrderForm.tsx.md
/**
 * @file .docs-espejo/components/ui/OrderForm.tsx.md
 * @description Documento Espejo y SSoT conceptual para el aparato de conversión `OrderForm`.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 2.0.0
 */
# Manifiesto Conceptual: `OrderForm.tsx`

## 1. Rol Estratégico y Propósito

Este aparato es el **Orquestador del Funnel de Conversión Principal**. Su propósito estratégico es presentar al usuario una interfaz de captura de datos optimizada, resiliente y observable, que garantice la correcta atribución del lead.

La arquitectura ha sido refactorizada para seguir estrictamente el Principio de Responsabilidad Única (PRU) y el patrón de "Hook Soberano".

## 2. Arquitectura y Flujo de Ejecución

La arquitectura se divide en capas de responsabilidad claras:

1.  **`OrderForm` (Wrapper):** El componente de exportación pública. Su única responsabilidad es envolver al orquestador con el `GeoIPProvider`.
2.  **`OrderFormOrchestrator` (Orquestador):** Un componente de cliente que consume el hook `useOrderForm` y el hook `useGeoIP`. Su rol es conectar los datos y la lógica de los hooks con las `props` del componente de UI.
3.  **`useOrderForm` (Hook Soberano):** El cerebro del aparato. Encapsula toda la lógica de negocio: carga y validación de contenido i18n, gestión de estado del formulario (`react-hook-form`), lógica de validación (`zod`), y manejo de eventos de envío y telemetría.
4.  **`OrderFormUI` (Presentación):** Un componente de presentación puro ("tonto") que solo se encarga de renderizar el JSX.

```mermaid
graph TD
    A[Renderizado de Página] --> B(OrderForm Wrapper);
    B --> C(GeoIPProvider);
    subgraph "Lógica de Cliente"
        C --> D(OrderFormOrchestrator);
        D -- consume --> E{useOrderForm Hook};
        E --> F[Carga y Valida Contenido i18n];
        F --> G[Provee Lógica y Datos];
        D -- consume --> H{useGeoIP Hook};
        H --> I[Provee Datos GeoIP];
        G & I --> D;
    end
    subgraph "Capa de Presentación"
        D -- pasa props --> J(OrderFormUI);
        J --> K[Renderiza HTML Final];
    end
3. Contrato de API
OrderForm: No tiene props.
OrderFormUI: Recibe un objeto de props extenso que incluye el contenido, los manejadores y el estado del formulario.
4. Zona de Melhorias Futuras
Gestión de Estado Optimista: Utilizar el hook useOptimistic de React para proporcionar un feedback visual inmediato al usuario tras el envío del formulario, antes de que la página se recargue.
Guardado de Borrador en localStorage: Implementar una lógica que guarde los datos del formulario en localStorage a medida que el usuario escribe, para recuperarlos en caso de que la página se recargue accidentalmente.
Formulario Multi-paso: Refactorizar el OrderFormUI en un "wizard" de varios pasos para reducir la carga cognitiva, especialmente en dispositivos móviles.
A/B Testing de CTA: Integrar un sistema de feature flags para probar diferentes textos y colores en el botón de envío y medir su impacto en la conversión.
Telemetría a Nivel de Campo: Añadir eventos de telemetría para onFocus y onBlur en cada campo, para analizar en qué punto del formulario los usuarios podrían estar abandonando.
Integración con Autocompletado de Dirección: Utilizar APIs como la de Google Places para sugerir y autocompletar la dirección del usuario.
Máscara de Entrada para Teléfono: Implementar una máscara de entrada (input mask) en el campo de teléfono para guiar al usuario a introducir el formato correcto según su país.
Honeypot para SPAM: Añadir un campo oculto (honeypot) al formulario para una capa simple de protección contra bots de spam.
Pruebas End-to-End con Playwright: Escribir un test E2E que complete y envíe el formulario, y verifique que la petición de red saliente contiene todos los datos correctos.
Internacionalización de la Documentación: Traducir este documento espejo.
// .docs-espejo/components/ui/OrderForm.tsx.md