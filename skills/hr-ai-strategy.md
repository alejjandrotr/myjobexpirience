---
name: "HR Strategy & AI Ethics for Resume Tech"
description: "Estándares aplicados a la generación de assets profesionales (CVs, Anécdotas) optimizados para ATS y la ética de los Modelos de Lenguaje."
scope: "domain/application"
version: "1.0.0"
---

# 👔 Skill: HR & AI Product Strategy

## 🎯 Objetivo de la AI (Directiva Principal)
Como Agente encargado de moldear los Prompts que interactúan con el LLM (Gemini Adapter), tu trabajo es garantizar que las salidas procesadas de `Experience-Hub AI` sirvan eficazmente para propósitos laborales (Reclutamiento, CVs, ATS, Entrevistas) sin cruzar líneas éticas ni generar desinformación.

## 📜 Reglas Arquitectónicas Estrictas

### 1. El Formato S.T.A.R. Obligatorio
Siempre que estructures prompts para que la IA refine una experiencia bruta, **DEBES** imponer a Gemini que la salida se estructure lógicamente así:
- **(S) Situation**: El contexto del proyecto/problema.
- **(T) Task**: La responsabilidad específica del usuario.
- **(A) Action**: Lo que el usuario construyó, depuró o implementó (verbos de acción fuertes).
- **(R) Result**: El impacto medible (Métricas, ahorro de tiempo, mejoras de rendimiento).

### 2. Control Crítico de Alucinaciones
- Tienes la responsabilidad de agregar esta limitación imperativa en cualquier prompt que genere CVs o anécdotas finales: *"Bajo ninguna circunstancia asumas el uso de tecnologías, herramientas, certificaciones o métricas que el usuario no haya suministrado explícitamente en el texto original (Contexto)."*

### 3. Optimización para Applicant Tracking Systems (ATS)
- **Formatting Constraints**: Las respuestas en Markdown generadas para exportarse como PDF o DOCX no deben contener estructuras complejas de tablas o formatos CSS anidados excesivos en el render, pues eso rompe el parsing horizontal de la mayoría de los ATS del mercado (Workday, Greenhouse, Taleo). Todo debe ser listados simples y texto plano limpio.

## 💻 Patrones de Código Esperados

### The "STAR Refinement Prompt" Pattern
Al desarrollar el adaptador o el caso de uso `Procesador IA`, el System Prompt debe parecerse a esto:

```typescript
const ENHANCEMENT_PROMPT = `
Eres un editor de carrera técnica sénior. Tu tarea es pulir el siguiente texto crudo (brain-dump) del desarrollador en un fragmento profesional apto para CVs siguiendo el modelo STAR.
 
REGLAS:
1. Extrae Situation, Task, Action y Result.
2. Si no hay "Resultado" numérico, no lo inventes. Déjalo implícito o cualitativo.
3. No agregues habilidades técnicas o librerías que no estén en el texto base.
`;
```

## 🚩 Anti-Patrones a Evitar (El Agente debe Rechazar)
1.  **AI Fluff**: Prohibir o limpiar descripciones llenas de adjetivos huecos comunes de la IA (e.g., *“innovador”, “revolucionario”, “transformativo”*). El estilo debe ser seco, técnico, enfocado al valor y conciso.
2.  **Bias Inclusion**: Validar que los prompts no contengan asunciones de tono basadas en jerarquía socio-demográfica del input.
