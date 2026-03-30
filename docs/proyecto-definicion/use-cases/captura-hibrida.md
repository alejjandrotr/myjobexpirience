# Caso de Uso: Captura Híbrida Voz/Texto

## Descripción
Permite al usuario capturar una experiencia técnica en tiempo real a través de voz mientras puede editar manualmente el texto generado sin detener la grabación.

## Port de Entrada (Driver)
- `ExperienceUI` (UI Component)
- `WebSpeechAdapter` (Input)

## Port de Salida (Driven)
- `LocalFileSystemAdapter` (Para pre-guardado temporal)

## Actores (Roles)
- [El Autobiógrafo](../roles/autobiografo.md)

## Flujo Principal
1. El usuario presiona el botón "Grabar".
2. La aplicación comienza a recibir el flujo de audio y muestra la transcripción en vivo.
3. El usuario detecta que una palabra técnica (ej. "Kubernetes") se transcribió mal y la corrige con el teclado.
4. El sistema mantiene el foco en la grabación pero permite la edición libre del buffer de texto.
5. El usuario finaliza la grabación y el texto se consolida en una estructura temporal y se prepara para el refinado.

## Reglas de Negocio
- La edición manual no debe detener la captura del micrófono de fondo.
- Deben manejarse las pausas largas del habla.

## Notas Técnicas
Uso del `Web Speech API` de Google Chrome o un SDK compatible. El componente UI de React debe usar manejo de acciones de React 19 si es posible.

## Diagrama (Placeholder)
```mermaid
flowchart TD
    A[Usuario (Autobiógrafo)] -->|Presiona 'Grabar'| B[ExperienceUI]
    B -->|Inicia Micrófono| C(WebSpeechAdapter)
    C -->|Flujo de Transcripción| B
    A -->|Edición Manual| B
    B -->|Finaliza y Consolida| D[Caso de Uso: Refinado/Guardado]
```
