# Caso de Uso: Selector de Contexto (RAG Manual)

## Descripción
El usuario selecciona archivos Markdown o fragmentos específicos que sirven de ventana de contexto inyectada para el modelo de IA. Esto es esencial para armar el perfil o compararlo con una oferta.

## Port de Entrada (Driver)
- `ExperienceUI` (File Explorer, Checkbox)
- `ContextSelectionUseCase`

## Port de Salida (Driven)
- `LocalFileSystemAdapter` (Para lectura)
- `GeminiAIAdapter` (IA Model API)

## Actores (Roles)
- [El Postulante](../roles/postulante.md)

## Flujo Principal
1. El usuario pega una "Oferta de Trabajo" (Job Description - JD).
2. Abre la vista de selección visual de sus experiencias (archivos Markdown locales).
3. Selecciona archivos clave (1, 2, 3...) y confirma.
4. El `ContextSelectionUseCase` consolida el contenido de dichos archivos mediante el FileSystem.
5. Transmite el contenido + el texto de JD al `GeminiAIAdapter` evaluando el *Match*.
6. La interfaz de usuario presenta los resultados, el análisis de las fortalezas y debilidades.

## Reglas de Negocio
- La carga de contexto debe informar del tamaño y advertir sobre el límite del contexto (token).
- No consultar por defecto la integridad de los archivos, solo los marcados a mano.

## Notas Técnicas
Se busca ahorrar tokens innecesarios, mejorar el rendimiento, limitar fuertemente las alucinaciones a la base proporcionada.

## Diagrama (Placeholder)
```mermaid
flowchart TD
    A[El Postulante] -->|Ingresa JD y Selecciona| B[ExperienceUI]
    B --> C[ContextSelectionUseCase]
    C -->|Lee Archivos| D[LocalFileSystemAdapter]
    D -->|Devuelve Contenido MD| C
    C -->|Evalúa Contexto + JD| E[GeminiAIAdapter]
    E -->|Genera Análisis Match| C
    C -->|Muestra Reporte| B
```
