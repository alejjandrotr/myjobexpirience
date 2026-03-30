# Caso de Uso: Mantenimiento del Repositorio (Actualización y Papelera)

## Descripción
El usuario gestiona el ciclo de vida de los contenidos existentes (Anécdotas, Cursos, Ideas). Puede editar la información ya guardada o eliminarla de forma segura.

## Port de Entrada (Driver)
- `MaintenanceUI` (Opciones de menú, formularios de edición)
- `ContentLifecycleUseCase`

## Port de Salida (Driven)
- `LocalFileSystemAdapter` (Guardado de cambios, movimiento de archivos)

## Actores (Roles)
- [El Autobiógrafo](../roles/autobiografo.md)
- [El Postulante](../roles/postulante.md)

## Flujo Principal (Actualización)
1. El usuario navega al contenido que desea modificar.
2. Solicita entrar en modo edición.
3. Realiza los cambios (pueden ser textuales o de metadatos como Proyecto/Año).
4. El sistema guarda la nueva versión del archivo `.md` sobrescribiendo de forma segura.

## Flujo Principal (Borrado - Sistema Papelera)
1. El usuario selecciona uno o varios elementos para borrar.
2. El sistema pide confirmación.
3. En vez de un borrado físico inmediato, el sistema mueve los archivos a una carpeta oculta o especial llamada `papelera/`.
4. El contenido desaparece de las vistas normales (Dashboard/Búsqueda), pero puede ser recuperado si fuese necesario.

## Reglas de Negocio
- La recuperación de la papelera debe ser posible hasta que el usuario decida "Vaciar Papelera".
- Al editar, se debe garantizar la consistencia de los metadatos.

## Notas Técnicas
Uso de comandos de movimiento de archivos (`mv` o equivalente del FS Adapter).
