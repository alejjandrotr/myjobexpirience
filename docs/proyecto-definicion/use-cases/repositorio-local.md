# Caso de Uso: Repositorio Local / Persistencia MD

## Descripción
Gestiona el guardado y organización de los archivos generados y editados por el usuario o la IA. Guarda en formato Markdown (`.md`) legible por humanos en el almacenamiento local.

## Port de Entrada (Driver)
- `ApplicationUseCase` (Generadores, Manejadores)

## Port de Salida (Driven)
- `LocalFileSystemAdapter` (Port Adapter)

## Actores (Roles)
- [El Autobiógrafo](../roles/autobiografo.md)
- [El Postulante](../roles/postulante.md)

## Flujo Principal
1. El sistema (o usuario) solicita guardar un documento.
2. El sistema propone un nombre de archivo basado en temática y fecha (ej. `2024-03-30-k8s-issue.md`).
3. El usuario confirma la ruta o la predeterminada por la carpeta.
4. El `LocalFileSystemAdapter` escribe el archivo.
5. Se actualiza el árbol de exploración (indexación) en memoria/UI.

## Reglas de Negocio
- Formato específico: `experiencias/YYYY/MM/DD/nombre-slug.md`.
- No sobrescribir sin advertencia. 
- Contenido siempre debe ser texto claro (Markdown).

## Notas Técnicas
Podría usarse File System Access API nativa de la web o el SDK del entorno de Tauri/Electron si aplica.

## Diagrama (Placeholder)
```mermaid
flowchart TD
    A[Aplicación / UI] -->|Solicita Guardar| B[FileSystemPort]
    B -->|Persistencia MD| C[LocalFileSystemAdapter]
    C -->|Estatus y Ruta| B
    B -->|Actualiza Índice| A
```
