# Caso de Uso: Procesador de IA (Refinado Conversacional)

## Descripción
Transforma el "vacío de cerebro" (texto crudo) en un activo profesional pulido mediante un flujo de **refinamiento conversacional**. La IA no solo genera texto, sino que también identifica los datos faltantes y los solicita al usuario a través de preguntas de seguimiento, evitando así insertar datos inventados o placeholders vacíos.

## Port de Entrada (Driver)
- `ExperienceCaptureBuffer` (UI Component)
- `RefineExperienceUseCase`

## Port de Salida (Driven)
- `GeminiAIAdapter` (IA Model API)

## Actores (Roles)
- [El Autobiógrafo](../roles/autobiografo.md)

---

## Flujo de Configuración (Setup Inicial)
1. Si no hay API Key, la UI solicita al usuario su "Gemini API Key" y la almacena en `localStorage`.

---

## Flujo Principal (Refinamiento Conversacional)

El flujo es iterativo. Cada "turno" mejora el texto en base a las respuestas del usuario.

### Turno 1: Primera Propuesta
1. El usuario escribe/dicta su texto crudo en el buffer.
2. Hace clic en "Refinar con IA".
3. El `GeminiAIAdapter` recibe el texto y devuelve un objeto estructurado `AIRefinementResult`:
   - `refinedText: string` — El texto ya estructurado en formato STAR. **Sin placeholders** (ej: no `[Insertar resultado aquí]`).
   - `suggestions: AISuggestion[]` — Lista de preguntas/sugerencias de seguimiento para mejorar el texto (ej: "¿Cuál fue el impacto medible de esta acción?").
4. La UI muestra:
   - El `refinedText` dentro del `MarkdownEditor` (grande, con Preview/Editar).
   - Las `suggestions` debajo del editor como tarjetas interactivas con un campo de respuesta.

### Turno N: Refinamiento Iterativo
1. El usuario responde las sugerencias que desee (puede ignorar las que no apliquen).
2. Hace clic en "Actualizar con respuestas".
3. Se envía a Gemini: el `refinedText` actual + las respuestas del usuario.
4. Gemini devuelve un nuevo `AIRefinementResult` mejorado.
5. Este ciclo puede repetirse las veces que el usuario desee.

### Aceptar y Persistir
1. El usuario hace clic en "Aplicar Reformateo".
2. El `refinedText` final reemplaza el texto en el buffer principal.
3. El usuario puede continuar editando manualmente con el `MarkdownEditor`.

---

## Contrato de Datos: `AIRefinementResult`

```typescript
interface AISuggestion {
  id: string;
  question: string;  // Ej: "¿Cuántos usuarios se beneficiaron de esta mejora?"
  answer: string;    // Respuesta del usuario (inicialmente vacía)
}

interface AIRefinementResult {
  refinedText: string;       // Texto STAR pulido, sin placeholders vacíos
  suggestions: AISuggestion[]; // Preguntas para enriquecer el texto
}
```

---

## Reglas de Negocio (Control de Alucinaciones)

> [!CAUTION]
> - **NUNCA** se debe devolver un `refinedText` con `[placeholders]` como `[Insertar resultado aquí]`.
> - Si falta información (ej: el resultado no está claro), la IA **DEBE** mover esa pregunta a `suggestions` y omitir ese dato del `refinedText`.
> - El prompt debe instruir: *"No incorpores herramientas o experiencias que el usuario no mencione explícitamente."*
> - El usuario siempre tiene la última palabra antes del guardado.

---

## Reglas de UI

- El panel de sugerencias de IA (`AIRefinementResult`) debe estar **separado visualmente** del texto final.
- El cuadro del `MarkdownEditor` para el texto refinado debe ser amplio (mínimo 60% del viewport o `h-[50vh]`).
- Cada `suggestion` se muestra como una tarjeta con:
  - La pregunta de la IA.
  - Un `textarea` o `input` para que el usuario responda.
- Las respuestas son opcionales; el usuario puede ignorar las que no apliquen.

---

## Diagrama
```mermaid
flowchart TD
    A[Usuario] -->|Texto crudo| B[ExperienceCaptureBuffer]
    B --> C[RefineExperienceUseCase]
    C -->|Prompt + Texto| D[GeminiAIAdapter]
    D -->|AIRefinementResult| C
    C -->|refinedText + suggestions| B
    B -->|Muestra MarkdownEditor grande| E_Editor[MarkdownEditor]
    B -->|Muestra tarjetas de preguntas| E_Suggestions[SuggestionCards]
    E_Suggestions -->|Respuestas del usuario| B
    B -->|Envía refinedText + respuestas| C
    C -->|Nuevo prompt + respuestas| D
    B -->|Acepta| F[Buffer Principal]
    F -->|Guardar Experiencia| G[Repositorio Local]
```
