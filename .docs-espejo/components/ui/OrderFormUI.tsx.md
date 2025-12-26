// .docs-espejo/components/ui/OrderFormUI.tsx.md
/**
 * @file .docs-espejo/components/ui/OrderFormUI.tsx.md
 * @description Documento Espejo y SSoT conceptual para el componente de presentación `OrderFormUI`.
 * @author IA Ingeniera de Software Senior v2.0
 * @version 2.0.0
 */
# Manifiesto Conceptual: `OrderFormUI.tsx`

## 1. Rol Estratégico y Propósito

Este aparato es una **Molécula de UI de Presentación Pura ("Tonta")**. Su única y exclusiva responsabilidad es renderizar la interfaz visual del formulario de pedido. Es completamente agnóstico a la lógica de negocio, al estado y a la carga de datos.

Su propósito estratégico es desacoplar la presentación de la lógica, permitiendo que la UI pueda ser desarrollada, probada y modificada de forma aislada sin afectar el comportamiento del formulario.

## 2. Arquitectura y Flujo de Ejecución

Es un componente de cliente que recibe todo lo que necesita para renderizar a través de `props`.

```mermaid
graph TD
    A[Orquestador `OrderForm`] -- Pasa todas las props --> B(`OrderFormUI`);
    subgraph "Lógica de Renderizado"
        B --> C[Renderiza `PriceDisplay` con `props.prices`];
        B --> D[Renderiza `FormInput`s vinculados con `props.register`];
        B --> E[Renderiza campos `hidden` con `props.hiddenFields`];
        B --> F[Renderiza `Button` con estado `isSubmitting`];
    end
    F --> G[HTML Final del Formulario];
3. Contrato de API
OrderFormUIProps: Recibe un objeto de props extenso que incluye:
content: Objeto con todo el contenido i18n.
prices: Objeto con los precios de la oferta.
hiddenFields: Objeto con los IDs de la campaña.
register, formState: Props de react-hook-form para vincular los inputs.
onSubmitHandler: El manejador de envío ya construido por el hook.
Y otras props de estado y configuración (isSubmitting, locale, etc.).
4. Zona de Melhorias Futuras
Componente HiddenInputs: Los campos ocultos podrían ser extraídos a su propio subcomponente HiddenInputs.tsx para una mayor limpieza del JSX principal.
Visualizador de Estado de react-hook-form: En modo de desarrollo, se podría renderizar condicionalmente un componente de depuración que muestre en tiempo real los valores, errores y estado de "touched" del formulario.
Pruebas de Snapshot con Vitest: Escribir pruebas de snapshot para este componente, pasándole diferentes conjuntos de props (ej. con y sin errores, en estado de envío) para asegurar que la UI no cambie inesperadamente.
Storybook Stories: Crear historias en Storybook para cada estado visual del formulario, permitiendo un desarrollo y revisión de la UI de forma aislada.
Animaciones de Transición de Errores: Utilizar framer-motion para animar la aparición y desaparición de los mensajes de error de los campos.
Accesibilidad (a11y) Mejorada: Añadir atributos aria-describedby que conecten los campos de entrada con sus mensajes de error de forma más explícita, y asegurar que el foco se mueva al primer campo con error tras un intento de envío fallido.
Descomposición Atómica: Los campos de nombre y teléfono podrían ser descompuestos en sus propios componentes (NameInput, PhoneInput) si su lógica o apariencia se volviera más compleja.
Internacionalización de la Documentación: Traducir este documento espejo.
// .docs-espejo/components/ui/OrderFormUI.tsx.md