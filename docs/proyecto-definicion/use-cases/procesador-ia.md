# Caso de Uso: Procesador de IA (Refinado y Análisis)

## Descripción
Transforma el "vacío de cerebro" (texto crudo) en un activo profesional pulido. La IA recibe texto y lo estructura bajo patrones profesionales sin alterar la veracidad.

## Port de Entrada (Driver)
- `ExperienceUI` (UI Component)
- `CaptureExperienceUseCase`

## Port de Salida (Driven)
- `GeminiAIAdapter` (IA Model API)

## Actores (Roles)
- [El Autobiógrafo](../roles/autobiografo.md)
- [El Postulante](../roles/postulante.md)

## Flujo de Configuración (Setup Inicial)
1. Si no hay una API Key configurada, la UI solicita al usuario su "Gemini API Key".
2. Se ofrece guardarla en `localStorage` (para persistencia en el navegador) o detectarla desde archivos `.env` en entorno de desarrollo.
3. El sistema valida la conexión con un ping mínimo al modelo.

## Flujo Principal (Procesamiento)
1. Se envía el texto generado (voz a texto) al caso de uso de refinamiento.
2. El caso de uso recupera la API Key del almacenamiento seguro e interpela al `GeminiAIAdapter`.
3. Se solicita una estructura en formato **STAR** (Situation, Task, Action, Result).
4. El adaptador devuelve la respuesta y la UI presenta una vista "diff".
5. El usuario acepta o ajusta, luego se persiste en el Workspace.

## Reglas de Negocio (Control de Alucinaciones)
- El prompt debe instruir: "No incorpores herramientas o experiencias que el usuario no mencione."
- La salida debe compararse en formato Markdown.
- El usuario siempre tiene la última palabra antes del guardado.

## Notas Técnicas
Se utilizará Google AI SDK (modelo Gemini) mediante peticiones HTTP asíncronas controladas.

## Diagrama (Placeholder)
```mermaid
flowchart TD
    A[Usuario] -->|Solicita Refinado| B[ExperienceUI]
    B --> C[RefineExperienceUseCase]
    C -->|Genera Prompt| D[GeminiAIAdapter]
    D -->|Devuelve Estructura STAR| C
    C -->|Presenta Diff| B
    B -->|Acepta Sugerencia| E[Repositorio Local]
```
