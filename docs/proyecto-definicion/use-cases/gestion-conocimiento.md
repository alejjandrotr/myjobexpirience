# Caso de Uso: Gestión de Conocimiento (Cursos, Videos, Explicaciones)

## Descripción
El usuario registra aprendizajes externos provenientes de cursos, videos de YouTube o explicaciones técnicas. El objetivo es crear un repositorio personal de "lo que sé" y "cómo lo aprendí".

## Port de Entrada (Driver)
- `KnowledgeUI` (Formulario de registro)
- `LearningCaptureUseCase`

## Port de Salida (Driven)
- `LocalFileSystemAdapter` (Persistencia en `.md`)

## Actores (Roles)
- [El Autobiógrafo](../roles/autobiografo.md)

## Flujo Principal
1. El usuario introduce la fuente del conocimiento (URL de YouTube, Título del curso).
2. Proporciona un resumen de la información o una explicación cruda (puede ser vía voz).
3. La IA procesa el contenido para extraer:
   - **Resultados**: Qué se logró o qué se demostró.
   - **Aprendizajes**: Conceptos clave retenidos por el usuario.
4. El sistema guarda la entrada en la carpeta `aprendizaje/`.
5. Se indexa para búsquedas futuras por temática.

## Reglas de Negocio
- La fuente (URL/Título) es obligatoria.
- Los resultados y aprendizajes pueden ser autogenerados por la IA basándose en el resumen del usuario, pero deben ser validados por éste.

## Notas Técnicas
Uso de prompts especializados para "síntesis de aprendizaje".
