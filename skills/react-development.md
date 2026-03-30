---
name: "React 19 & Zustand Development"
description: "Directrices estrictas para el desarrollo UI usando React 19 nativo y Zustand para estado global."
scope: "infrastructure/ui"
version: "1.1.0"
---

# ⚛️ Skill: React 19 & State Management

## 🎯 Objetivo de la AI (Directiva Principal)
Como Orquestador, tu objetivo al interactuar con el código React es asegurar que los componentes sean **"Dumb Components" (Presentacionales)**. Toda la lógica de negocio **DEBE** ser extraída a Custom Hooks o casos de uso en la capa de Aplicación.

## 📜 Reglas Arquitectónicas Estrictas

### 1. Zero Logic in UI
- **Prohibido**: Hacer llamadas `fetch` o invocar adaptadores de SDKs directamente dentro de un archivo `.tsx`.
- **Obligatorio**: El componente solo debe recibir "Ports" (funciones callback inyectadas o extraídas vía Custom Hooks) o despachar acciones de Zustand.

### 2. React 19 Native Handling
- Usa las capacidades nativas de React 19 para formularios: `action`, `useActionState` y `useFormStatus` en lugar de crear un estado (`useState`) para cada input, promoviendo mutaciones de forma asíncrona limpia.
- Emplea `useOptimistic` para interacciones (como guardar un snippet o grabar voz) de manera que la UI se perciba instantánea mientras el adaptador hace el trabajo por detrás.

### 3. State Management: Zustand > Context
- **Context API** solo debe usarse para inyectar dependencias (DI) o temas globales.
- Para el estado de la aplicación (ej. "el micrófono está grabando", "anécdotas precargadas"), utiliza **Zustand**.
- **Regla Zustand**: Divide los stores por dominio. Nunca crees un único store monolítico gigante.

## 💻 Patrones de Código Esperados

### The "Hook Encapsulation" Pattern
```typescript
// MAL: Lógica y UI mezclados
const ExperienceEditor = () => {
    const [text, setText] = useState('');
    const handleSave = async () => { await GeminiAdapter.save(text); }
    return <button onClick={handleSave}>Save</button>
}

// BIEN: Lógica extraída (Application Port)
const ExperienceEditor = () => {
    const { isSaving, saveAnecdote } = useExperienceCapture(); // Custom hook u orquestador
    
    // React 19 action
    return (
        <form action={saveAnecdote}>
            <textarea name="anecdote" />
            <SubmitButton isPending={isSaving} />
        </form>
    );
}
```

## 🚩 Anti-Patrones a Evitar (El Agente debe Rechazar)
1.  **Prop Drilling profundo**: Si pasas props más de 2 niveles hacia abajo, usa Composición de Componentes (pasando `children`) o Zustand.
2.  **Monolithic Files**: Archivos `.tsx` con más de 150 líneas deben ser analizados para ser divididos en Átomos/Moléculas bajo el diseño atómico.
