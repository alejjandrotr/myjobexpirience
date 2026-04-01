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

## Flujo Principal (Selección de Workspace)
1. Al iniciar la aplicación, el sistema solicita al usuario "Abrir Carpeta de Trabajo" (Workspace).
2. El usuario selecciona cualquier carpeta local (Soberanía de Datos).
3. La aplicación solicita permisos de lectura/escritura persistentes.
4. Se indexa el contenido de esa carpeta específica, permitiendo separar, por ejemplo, "Mis Experiencias" de las de un "Colega".

## Flujo de Guardado
1. El sistema (o usuario) solicita guardar un documento.
2. El sistema propone un nombre de archivo basado en temática y fecha (ej. `2024-03-30-k8s-issue.md`).
3. El `LocalFileSystemAdapter` escribe el archivo en el Workspace activo.
4. Se actualiza el árbol de exploración visual.

## Reglas de Negocio
- **Multi-Workspace**: La aplicación debe permitir cambiar de carpeta de destino, facilitando el uso por múltiples personas en la misma máquina.
- **Formato específico**: `experiencias/YYYY/MM/DD/nombre-slug.md`.
- **No sobrescribir**: Advertir antes de reemplazar archivos existentes.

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
