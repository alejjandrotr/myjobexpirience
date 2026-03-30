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

## Flujo Principal
1. Se envía el texto generado (voz a texto) a un caso de uso de refinamiento.
2. El caso de uso interpela al `GeminiAIAdapter` con un prompt específico para limpieza técnica.
3. Se solicita una estructura en formato **STAR** (Situation, Task, Action, Result) por defecto.
4. El adaptador devuelve la respuesta.
5. La UI presenta una vista "diff" (diferencias) o sugerida para el usuario.
6. El usuario acepta o ajusta, luego se persiste.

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
