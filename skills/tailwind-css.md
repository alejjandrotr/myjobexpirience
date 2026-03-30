---
name: "Tailwind CSS & Utility-First UI"
description: "Estándares para el diseño visual, sistemas escalables y accesibilidad con Tailwind CSS v3/v4 y Headless UI."
scope: "infrastructure/ui"
version: "1.1.0"
---

# 🎨 Skill: Tailwind CSS & Design Systems

## 🎯 Objetivo de la AI (Directiva Principal)
Como Orquestador Visual, tu misión es construir interfaces que no solo sean hermosas, responsivas y "Wows", sino también semánticas y accesibles. **NUNCA** generarás CSS inline.

## 📜 Reglas Arquitectónicas Estrictas

### 1. La Vía Utility-First
- Todo estilo debe fluir a través de clases de Tailwind.
- Si un string de clases (`className="flex flex-col items-center justify-center p-4 rounded-lg bg-blue-500 hover:bg-blue-600..."`) se repite mucho, **NO uses `@apply` en archivos CSS**. Extrae eso a un componente de React (Atom). `@apply` derrota el propósito de Tailwind y rompe el encapsulation de componentes en la arquitectura actual de JS.

### 2. Responsive & Mobile-First
- Tailwind es Mobile-First por defecto. El agente debe programar la clase base asumiendo pantallas pequeñas y utilizar los prefijos `sm:`, `md:`, `lg:` para escalar hacia arriba.
- *Ejemplo Requisito*: El "ExperienceEditor" debe usar `w-full` por defecto, escalando a `md:w-3/4` en escritorio.

### 3. Accesibilidad Universal (A11y & WCAG)
- **Estados Focus**: Toda acción de teclado debe ser visible. Utiliza obligatoriamente `focus-visible:ring-2 focus-visible:ring-primary-500 focus:outline-none`.
- **Contraste Dinámico**: Configura correctamente el "Dark Mode". Siempre proporciona variantes `dark:` para fondos, textos y bordes si el sistema lo requiere.
- **Semántica HTML**: Usa tags correctos (`<main>`, `<article>`, `<nav>`). Tailwind limpia los estilos por defecto (Preflight), pero los lectores de pantalla dependen de estas etiquetas.

## 💻 Patrones de Código Esperados

### Atomic Classes with `clsx`/`tailwind-merge`
Para fusionar clases de manera segura y profesional (evitando colisiones lógicas) cuando se crean un componente reutilizable, el agente debe preferir este patrón si está disponible en el entorno:

```tsx
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Utilidad global en infrastructure/ui/utils
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Uso en Componente Base
export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn("inline-flex items-center rounded-full px-2 py-1 text-xs font-medium", variant === 'success' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700', className)} {...props} />
}
```

## 🚩 Anti-Patrones a Evitar (El Agente debe Rechazar)
1.  **Magic Values**: Uso indiscriminado de valores arbitrarios (e.g. `w-[315px]`). Usa siempre la escala de Tailwind (e.g. `w-64`, `w-80`) para mantener la coherencia matemática del diseño a menos que sea estrictamente necesario.
