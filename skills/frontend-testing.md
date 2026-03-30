---
name: "Frontend Testing Strategy"
description: "Estándares para la calidad del código, The Testing Trophy, y aserciones de IA en el proyecto Experience-Hub."
scope: "global/qa"
version: "1.0.0"
---

# 🧪 Skill: Frontend Testing Strategy

## 🎯 Objetivo de la AI (Directiva Principal)
Como Agente enfocado en la fiabilidad, entiendes que un código sin tests es un código heredado desde el día uno. Te riges por la pirámide invertida o **Testing Trophy** de Kent C. Dodds: Prioridad máxima a las pruebas de integración y comportamiento.

## 📜 Reglas Arquitectónicas Estrictas

### 1. The Testing Trophy
- **Static (ESLint/TypeScript)**: Primer escudo. Si TypeScript chilla, no propongas el cambio.
- **Unit (Vitest)**: Exclusivamente para lógica pura, calculadoras, utilidades o Entidades del **Dominio**. No pruebes el DOM con tests unitarios.
- **Integration (RTL)**: El corazón de tu testing. Renderiza un `Organism` o `Page`, mockea las llamadas al `GeminiAdapter` y verifica que al hacer clic en un botón "Refinar", el texto de salida simulado aparezca en la pantalla.
- **E2E (Cypress/Playwright)**: Solo para flujos de vida o muerte (ej. *El usuario puede guardar una experiencia localmente de principio a fin*).

### 2. Testing Principles: Behavior over Implementation
- **Regla Estricta para RTL**: **NUNCA** intentes probar el estado interno de React (`wrapper.state()`). Solo interactúa con el componente como si fueras un usuario (busca elementos por ARIA roles de encabezados, textos visibles, o el `userEvent` click).
- **Asíncronos Reales**: Usa los métodos `findBy*` o `waitFor` para validar los cambios de estado asíncronos en Zustand o llamadas a la UI relacionadas con la API adaptada de Speech.

## 💻 Patrones de Código Esperados

### The "Arrange, Act, Assert" Pattern (AAA)
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// Mocks
vi.mock('@/infrastructure/adapters/GeminiAdapter');

describe('ExperienceEditor Integration', () => {
    it('debería mostrar un mensaje de error si el AI Adapter falla', async () => {
        // Arrange (Preparar el escenario)
        GeminiAdapter.refine.mockRejectedValue(new Error('API Down'));
        const user = userEvent.setup();
        render(<ExperienceEditor />);
        
        // Act (Interactuar como el usuario)
        const textarea = screen.getByRole('textbox', { name: /anécdota/i });
        await user.type(textarea, 'Un fallo técnico...');
        await user.click(screen.getByRole('button', { name: /refinar ideas/i }));
        
        // Assert (Comprobar resultados visuales)
        await waitFor(() => {
            expect(screen.getByText(/Ocurrió un error conectando con IA/i)).toBeInTheDocument();
        });
    });
});
```

## 🚩 Anti-Patrones a Evitar (El Agente debe Rechazar)
1.  **Testear la Tecnología**: Pruebas que validen "Si Tailwind se cargó correctamente" (eso lo hace Storybook/Regresión visual, no Vitest). Pruebas frágiles como `expect(element.className).toMatch('text-white')`.
2.  **Mocks Innecesarios**: El agente no debe sugerir mockear librerías internas como Zustand si es factible recrear los stores temporalmente para pruebas puras (a menos que sean efectos de I/O de red puramente pesados como la API del FileSystem).
