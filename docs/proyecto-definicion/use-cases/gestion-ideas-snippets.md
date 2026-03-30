# Caso de Uso: Gestión de Ideas y Snippets (Soluciones Típicas)

## Descripción
El usuario almacena sus propias ideas creativas, desarrollos conceptuales o soluciones técnicas típicas (snippets) para compartirlos con su yo del futuro o usarlos en proyectos.

## Port de Entrada (Driver)
- `IdeaUI` (Editor de código/texto)
- `SnippetCaptureUseCase`

## Port de Salida (Driven)
- `LocalFileSystemAdapter` (Persistencia en `.md` con bloques de código)

## Actores (Roles)
- [El Autobiógrafo](../roles/autobiografo.md)

## Flujo Principal
1. El usuario tiene una idea o acaba de descubrir una "solución típica" para un problema.
2. Ingresa el título de la idea/solución.
3. Escribe o graba por voz la explicación.
4. Puede asignar opcionalmente un **Proyecto** al que esto se vincula.
5. El sistema guarda la entrada en la carpeta `ideas/` o `herramientas/`.
6. Se pueden añadir etiquetas automáticas (IA) para su posterior recuperación.

## Reglas de Negocio
- Los snippets deben guardarse en bloques de código MarkDown (` ``` `).
- La vinculación con proyectos es **opcional**.

## Notas Técnicas
Uso de resaltado de sintaxis en la UI para la previsualización de snippets.
