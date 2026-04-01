# Proyecto: Experience-Hub AI

## Tabla de Contenidos
- [Visión General y Objetivos](#visión-general-y-objetivos)
- [Roles de Usuario (XP Personas)](#roles-de-usuario-xp-personas)
- [Arquitectura del Proyecto](#arquitectura-del-proyecto)
- [Estrategia de UI/UX (Atomic Design y Storybook)](#estrategia-de-uiux-atomic-design-y-storybook)
- [Definición de Componentes (CRC)](#definición-de-componentes-crc)
- [Estrategia de Datos y Contexto AI (RAG Manual y Control de Alucinaciones)](#estrategia-de-datos-y-contexto-ai-rag-manual-y-control-de-alucinaciones)
- [Stack Tecnológico y Estándares de Calidad](#stack-tecnológico-y-estándares-de-calidad)

---

## Visión General y Objetivos

### 1.1 El Problema
Los desarrolladores suelen olvidar los detalles técnicos y los retos superados en sus proyectos diarios, lo que dificulta la preparación de entrevistas y la actualización de CVs.

### 1.2 El Objetivo
Crear una herramienta que permita capturar experiencias en tiempo real (voz/texto) y transformarlas en activos profesionales (CVs, preparación de entrevistas) mediante IA, manteniendo la soberanía de los datos del usuario.

### 1.3 Alcance (MVP)
- **Captura Híbrida:** Transcripción de voz a texto con edición en tiempo real.
- **Repositorio Local/MD:** Guardado en archivos Markdown estructurados.
- **Procesador de IA:** Refinado de anécdotas y análisis de ofertas laborales.
- **Selector de Contexto:** RAG manual para IA.
- **Repositorio de Conocimiento:** Captura de aprendizajes de cursos, videos y explicaciones.
- [x] **Banco de Ideas/Snippets:** Almacenamiento de soluciones técnicas típicas e ideas personales.
- [x] **Gestión de Ciclo de Vida:** Funcionalidad de actualización y papelera de reciclaje.
- [ ] **Visualización y Edición de Experiencias:** Previsualización (Markdown) y edición directa de anécdotas, aprendizajes o snippets existentes para refinamiento manual.

---

## Roles de Usuario (XP Personas)

### 2.1 El Autobiógrafo
**Contexto:** Momento de reflexión post‑tarea o post‑proyecto.
**Acción Principal:** "Vaciar el cerebro".
**Necesidad:** Interfaz de baja fricción, voz, edición en tiempo real, metadatos opcionales (Proyecto/Año), repositorio de aprendizaje e ideas, sistema de papelera.

### 2.2 El Postulante
**Contexto:** Preparación para una oportunidad laboral específica.
**Acción Principal:** "Armar el perfil".
**Necesidad:** Herramientas de filtrado, selección de experiencias relevantes, prevención de alucinaciones.

---

## Arquitectura del Proyecto

### 3.1 Capas (Hexagonal)
- **Dominio (Core):** Entidades (`Experience`, `JobDescription`) y repositorios (interfaces). 100 % puro.
- **Aplicación (Casos de Uso):** Orquesta la lógica (`ProfessionalizeAnecdote`, `MatchExperienceWithJob`).
- **Infraestructura (Adaptadores):** Implementaciones técnicas.
  - **Entrada:** React Components (UI).
  - **Salida:** `LocalFileSystemAdapter`, `GeminiAIAdapter`, `WebSpeechAdapter`.

### 3.2 Principios de Diseño
- **SOLID** y **Inyección de Dependencias** para mantener la arquitectura limpia.

---

## Estrategia de UI/UX (Atomic Design y Storybook)

### 4.1 Principios de UI/UX
- **Atomic Design:** Átomos, Moléculas, Organismos, Plantillas, Páginas.
- **Storybook:** Documentación y pruebas aisladas de componentes.

### 4.2 Implementación
- **Átomos:** Botones, inputs, íconos, tipografía (Google Font *Inter*).
- **Moléculas:** Formulario de captura, barra de búsqueda.
- **Organismos:** Panel de edición, vista de historial.
- **Plantillas:** Layout principal con barra lateral.
- **Páginas:** Dashboard, vista de perfil, generación de CV.

---

## Definición de Componentes (CRC)

| Componente         | Responsabilidad                                   | Colaboraciones                                    |
|--------------------|---------------------------------------------------|---------------------------------------------------|
| `ExperienceEditor` | Captura y edición de experiencias en tiempo real. | Usa `WebSpeechAdapter`, `LocalFileSystemAdapter`. |
| `ProfileGenerator` | Convierte experiencias en CVs y perfiles.         | Consume `GeminiAIAdapter`.                        |
| `JobMatcher`       | Evalúa coincidencia entre experiencia y oferta.   | Interactúa con `JobDescription` del dominio.      |
| `ExperienceModal`  | Previsualización y edición de archivos .md.       | Usa `LocalFileSystemAdapter`.                     |
| `SidebarNavigator` | Navegación entre secciones y filtros.             | Coordina con `ExperienceList`.                    |

---

## Estrategia de Datos y Contexto AI (RAG Manual y Control de Alucinaciones)

### 6.1 RAG Manual
El usuario selecciona archivos Markdown relevantes que se cargan como contexto para la IA.

### 6.2 Control de Alucinaciones
- **Prompt Engineering:** Instrucciones claras para limitar la generación a datos proporcionados.
- **Post‑processing:** Validación de salida contra fuentes locales antes de guardarla.

---

## Stack Tecnológico y Estándares de Calidad

### 7.1 El Stack (2026 Edition)
- **Frontend:** React 19 + TypeScript (Strict Mode).
- **Estilos:** Tailwind CSS v4 + Headless UI.
- **Estado Global:** Zustand.
- **IA SDK:** Google AI SDK (Gemini API).
- **Iconografía:** Lucide React.
- **Documentación:** Storybook 8+.

### 7.2 Estrategia de Testing (Pirámide de Software)
- **Tests Unitarios (Vitest):** 100 % de cobertura en Dominio y Aplicación.
- **Component Testing (React Testing Library):** Pruebas de comportamiento en átomos y moléculas.
- **Snapshot Testing:** En Storybook para evitar regresiones visuales.

### 7.3 Criterios de Aceptación de Código
- **Zero Logic in UI:** UI sin lógica de negocio.
- **Naming Semántico:** No usar nombres genéricos (`data`, `info`). Usar `professionalAnecdote`, `jobSelectionContext`.
- **Markdown First:** Persistencia en formato `.md` legible.

---

#### Conclusión: El Entregable Final
Con estos capítulos, la definición técnica está completa. Próximos pasos:
- Configurar el monorepo.
- Implementar los átomos en Storybook.
- Crear adaptadores para Web Speech API y Gemini.
