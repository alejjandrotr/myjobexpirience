import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai'
import type { AIPort } from '@/application/ports/AIPort'

/**
 * GeminiAIAdapter — Infrastructure Adapter
 *
 * Uses the Google Generative AI SDK to communicate with Gemini 1.5/Pro/Flash.
 * Does not rely on static .env for the final user; key is injected at runtime.
 */
export class GeminiAIAdapter implements AIPort {
  private genAI: GoogleGenerativeAI | null = null
  private model: GenerativeModel | null = null

  constructor(apiKey?: string) {
    if (apiKey) this.setApiKey(apiKey)
  }

  setApiKey(key: string): void {
    try {
      this.genAI = new GoogleGenerativeAI(key)
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    } catch (error) {
      console.error('Failed to initialize Gemini AI with provided key:', error)
      throw new Error('API Key inválida o error de conexión.')
    }
  }

  async refineExperience(rawText: string): Promise<string> {
    if (!this.model)
      throw new Error('AI Model not initialized. Please set API Key first.')

    const prompt = `
      Eres un experto en marca personal y reclutamiento técnico. 
      Tu objetivo es transformar el siguiente "vacío de cerebro" (texto crudo) en una experiencia profesional pulida.
      
      REGLAS ESTRICTAS:
      1. Usa el formato STAR (Situación, Tarea, Acción, Resultado).
      2. No inventes herramientas, tecnologías o logros que el usuario no mencione.
      3. Mantén un tono profesional, asertivo y claro.
      4. Devuelve únicamente el contenido refinado en formato Markdown.
      5. Si hay datos faltantes (ej: el resultado no está claro), añade una sección de "[Sugerencia: ¿Cuál fue el impacto final?]" al final.

      TEXTO CRUDO:
      "${rawText}"
    `

    try {
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      return response.text().trim()
    } catch (error) {
      console.error('Gemini Refinement Error:', error)
      throw new Error('Error al procesar la experiencia con IA.')
    }
  }

  async evaluateMatch(
    context: string,
    jobDescription: string
  ): Promise<string> {
    if (!this.model) throw new Error('AI Model not initialized.')

    const prompt = `
      Eres un Senior Technical Recruiter y experto en marca personal. 
      Analiza la coincidencia (Match) entre el repositorio de experiencias del candidato y la oferta de trabajo (JD) proporcionada.
      
      EXPERIENCIAS DEL CANDIDATO (CONTEXTO):
      ${context}

      OFERTA DE TRABAJO (JD):
      ${jobDescription}

      TU TAREA:
      Proporciona un reporte ejecutivo estructurado en Markdown siguiendo este esquema:
      1. **Puntaje de Match**: Un porcentaje (0-100%) basado en la alineación técnica y cultural.
      2. **Análisis de Fortalezas**: Una tabla con las columnas [Requisito del JD | Experiencia del Candidato que lo cubre | Nivel de Alineación].
      3. **Gaps Identificados**: Lista de requisitos del JD que NO están cubiertos o están débiles en el contexto proporcionado.
      4. **Estrategia de Entrevista**: 2-3 consejos sobre qué anécdotas específicas de su repositorio resaltar para esta vacante.

      Mantén un tono profesional, crítico pero constructivo.
    `

    try {
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      return response.text().trim()
    } catch (error) {
      console.error('Gemini Match Error:', error)
      throw new Error('Error al analizar la coincidencia con IA.')
    }
  }
}
