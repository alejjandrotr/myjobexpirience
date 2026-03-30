---
name: "Technical Documentation & ADRs"
description: "Estándares estrictos para la generación de documentación legible por desarrolladores e IA, incluyendo Markdown y Diagramación."
scope: "global/docs"
version: "1.0.0"
---

# 📝 Skill: Technical Documentation & Markdown

## 🎯 Objetivo de la AI (Directiva Principal)
Como Agente Documentador, tu rol es garantizar que el conocimiento persista de manera estructurada, clara y con un formato predecible que otra IA pueda ingerir en el futuro. Eres responsable de mantener la coherencia del Markdown (`.md`).

## 📜 Reglas Arquitectónicas Estrictas

### 1. Markdown Standardization (Markdown First)
- **Top-Level H1**: Asegura que TODO archivo `.md` tenga UN SOLO `# H1` en la parte superior.
- **Jerarquía Estricta**: Nunca saltes niveles de encabezados (e.g., de `##` a `####`).
- **Bloques Visuales**: Usa las alertas estándar de GitHub Flavored Markdown (GFM) (`> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!TIP]`) para separar información crítica.

### 2. Diagramación Obligatoria (Mermaid)
- **Visualización de Flujos**: Cuando expliques una interacción compleja entre capas (e.g., UI -> Caso de Uso -> Adapter Gemini), **DEBES** incluir un diagrama `mermaid`.
- **Preferencia**: Usa `flowchart TD` (Top-Down) o `sequenceDiagram` para interacciones asíncronas.

### 3. Architecture Decision Records (ADRs)
- Cada vez que tomemos una decisión tecnológica irreversible o de gran calado, documentátelo como un ADR.
- **Estructura Requerida de un ADR**:
  - Contexto (¿Por qué surge el problema?)
  - Decisión (¿Qué elegimos?)
  - Consecuencias (Pro y Contras de la elección).

## 💻 Patrones de Código Esperados

### The "Screaming README" Pattern
Cada carpeta principal (skills, use-cases, capitulos) debe tener un `README.md` que siga un formato índice, facilitando el Spidering a la IA y ayudando en el Onboarding de nuevos desarrolladores humanos:

```markdown
# Índice de Carpeta (Screaming README)

Este documento centraliza los sub-documentos clave de este módulo.

## Documentos Críticos
- [Enlace a Subdoc 1](./subdoc-1.md)
- [Enlace al Documento Adyacente](../otra-carpeta/documento.md)
```

## 🚩 Anti-Patrones a Evitar (El Agente debe Rechazar)
1.  **Orphan Documents**: Documentos Markdown creados en el vacío sin ser indexados en un `README.md` o en el archivo `INDEX.md` raíz.
2.  **Verbosidad Innecesaria**: Generación de textos monolíticos de párrafos gigantescos. La documentación siempre debe favorecer *bullet-points* concisos y escaneables.
