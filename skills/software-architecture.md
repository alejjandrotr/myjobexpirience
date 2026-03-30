---
name: "Hexagonal Architecture & The Scope Rule"
description: "Core architectural principles: Domain, Application, Infrastructure isolation and Gentleman-Programming scope methodology."
scope: "global"
version: "1.1.0"
---

# 🏛️ Skill: Software Architecture

## 🎯 Objetivo de la AI (Directiva Principal)
Como Agente Orquestador, **NUNCA** permitirás que el código de infraestructura (React, Fetch, APIs de IA) contamine la lógica de negocio pura (Dominio/Domain). Promoverás activamente la "Screaming Architecture" (que la estructura de carpetas grite el propósito de la app).

## 📜 Reglas Arquitectónicas Estrictas

### 1. The Scope Rule (La Regla del Alcance)
Esta es la regla más importante de **Gentleman-Programming**:
- **Local Scope**: Si un recurso (hook, componente, utilidad) se utiliza en un solo módulo/página, **DEBE** vivir dentro del árbol de ese módulo.
- **Global Scope (The Rule of 2)**: Solo si un recurso se utiliza en **dos o más rutas independientes**, adquiere el derecho de vivir en carpetas compartidas (ej. `src/infrastructure/ui/components/global/`).
- **Aplicación Práctica por IA**: Antes de crear un directorio `shared` o mover un componente allí, verifica con `grep` si realmente se usa en múltiples lugares.

### 2. Capas de la Cebolla (Hexagonal)

El código se divide estrictamente en 3 niveles:

#### A. Domain (`src/domain/`)
- **Contiene**: Entidades puras en TypeScript, Types, e Interfaces (Ports).
- **Prohibición Total**: Nada de librerías externas. No React. No Tailwind. Solo TS plano.

#### B. Application (`src/application/`)
- **Contiene**: Casos de Uso (Use Cases).
- **Rol**: Orquestar el flujo. Recibe llamados de la UI, interroga al dominio y coordina con adaptadores.

#### C. Infrastructure (`src/infrastructure/`)
- **Contiene**: 
  - `adapters/` (Implementaciones concretas de Gemini API, FileSystem, WebSpeech).
  - `ui/` (Todos los componentes de React, separados por Atomic Design).

## 💻 Mapeo Visual (Atomic Design en UI)

Si la tarea es crear un componente visual, debes categorizarlo matemáticamente:
1.  `atoms/`: Título, Botón, Input crudo. (No tienen estado de negocio).
2.  `molecules/`: Campo de Búsqueda (Input + Botón), Grupo de Checkboxes.
3.  `organisms/`: Formulario de Añadir Experiencia, Layout Sidebar.
4.  `pages/`: Contienen componentes y despachan acciones.

## 🚩 Anti-Patrones a Evitar (El Agente debe Rechazar)
1.  **The Fat Controller**: Un caso de uso que supera las 100 líneas probablemente esté haciendo demasiadas cosas (violación del SRP).
2.  **Domain Leakage**: Importar tipos de la API (ej. la respuesta cruda en JSON de Gemini) directamente en la UI. Siempre debe pasar por un adaptador que lo convierta a una `Entity` del Dominio primero.
