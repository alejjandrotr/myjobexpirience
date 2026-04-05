import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai'
import type { AIPort } from '@/application/ports/AIPort'
import type { AIRefinementResult } from '@/domain/entities/AIRefinement'

/**
 * GeminiAIAdapter — Infrastructure Adapter
 *
 * Uses the Google Generative AI SDK to power Experience-Hub AI features.
 * API key is injected at runtime (not from .env) to support end-user ownership.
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

  async refineExperience(rawText: string): Promise<AIRefinementResult> {
    if (!this.model)
      throw new Error('AI Model not initialized. Please set API Key first.')

    const prompt = `
Eres un editor de carrera técnica sénior. Tu tarea es transformar el siguiente "brain-dump" (texto crudo) en un fragmento profesional en formato STAR (Situación, Tarea, Acción, Resultado).

REGLAS CRÍTICAS:
1. Devuelve ÚNICAMENTE un objeto JSON válido con la estructura indicada. Sin texto adicional, sin bloques de código markdown (no uses \`\`\`json).
2. En "refinedText": escribe el texto STAR en formato Markdown profesional.
   - USA encabezados (##) y listas.
   - PROHIBIDO usar placeholders como [Insertar aquí], [dato desconocido], [resultado a confirmar] o similares.
   - Si falta información (ej: no hay resultado numérico), OMITE esa sección y pasa la pregunta a "suggestions".
3. En "suggestions": incluye 2-4 preguntas concretas sobre lo que falta para mejorar el texto.
   - Cada pregunta debe ser específica y accionable.
   - Si el texto original tiene suficiente información, puedes devolver un array vacío.
4. No inventes tecnologías, métricas ni logros que el usuario no mencione.

ESTRUCTURA JSON ESPERADA:
{
  "refinedText": "## Situación\\n...",
  "suggestions": [
    { "id": "s1", "question": "¿Cuántos usuarios se beneficiaron de esta mejora?", "answer": "" },
    { "id": "s2", "question": "¿Qué tecnologías específicas usaste?", "answer": "" }
  ]
}

TEXTO CRUDO DEL USUARIO:
"${rawText}"
    `

    try {
      const result = await this.model.generateContent(prompt)
      const responseText = (await result.response).text().trim()
      return this.parseRefinementResponse(responseText)
    } catch (error) {
      console.error('Gemini Refinement Error:', error)
      throw new Error('Error al procesar la experiencia con IA.')
    }
  }

  async iterateRefinement(
    currentRefinedText: string,
    answeredSuggestions: { question: string; answer: string }[]
  ): Promise<AIRefinementResult> {
    if (!this.model) throw new Error('AI Model not initialized.')

    const answersContext = answeredSuggestions
      .filter((s) => s.answer.trim())
      .map((s) => `- Pregunta: "${s.question}"\n  Respuesta: "${s.answer}"`)
      .join('\n')

    const prompt = `
Eres un editor de carrera técnica sénior. Tienes un texto ya refinado y nuevas respuestas del usuario a las preguntas pendientes. Tu tarea es mejorar el texto incorporando las respuestas.

REGLAS CRÍTICAS:
1. Devuelve ÚNICAMENTE un objeto JSON válido. Sin texto adicional, sin bloques de código markdown.
2. Integra las respuestas del usuario en el "refinedText" de forma natural.
3. PROHIBIDO usar placeholders. Si aún falta información, pásala como nueva "suggestion".
4. No inventes nada que el usuario no haya dicho.

TEXTO REFINADO ACTUAL:
${currentRefinedText}

RESPUESTAS DEL USUARIO A LAS PREGUNTAS PENDIENTES:
${answersContext || '(El usuario no respondió ninguna pregunta en este turno)'}

ESTRUCTURA JSON ESPERADA (misma que antes):
{
  "refinedText": "...",
  "suggestions": [{ "id": "s1", "question": "...", "answer": "" }]
}
    `

    try {
      const result = await this.model.generateContent(prompt)
      const responseText = (await result.response).text().trim()
      return this.parseRefinementResponse(responseText)
    } catch (error) {
      console.error('Gemini Iteration Error:', error)
      throw new Error('Error al iterar el refinamiento con IA.')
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

  /**
   * Parses the Gemini response into a valid AIRefinementResult.
   * Falls back gracefully if JSON parsing fails.
   */
  private parseRefinementResponse(responseText: string): AIRefinementResult {
    try {
      const cleaned = responseText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/, '')
        .trim()

      const parsed = JSON.parse(cleaned)

      return {
        refinedText:
          typeof parsed.refinedText === 'string'
            ? parsed.refinedText
            : responseText,
        suggestions: Array.isArray(parsed.suggestions)
          ? parsed.suggestions.map((s: any, i: number) => ({
              id: s.id || `s${i + 1}`,
              question: s.question || '',
              answer: s.answer || ''
            }))
          : []
      }
    } catch (parseError) {
      console.warn(
        'Could not parse Gemini JSON response, falling back to plain text.',
        parseError
      )
      return {
        refinedText: responseText,
        suggestions: []
      }
    }
  }
}
