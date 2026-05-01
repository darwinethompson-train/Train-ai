import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const MODEL = 'claude-sonnet-4-6'

export interface GeneratedQuestion {
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER'
  prompt: string
  options?: Record<string, string>
  correctAnswer: string
  explanation: string
  pointValue: number
  orderIndex: number
}

export interface GeneratedModule {
  title: string
  description: string
  questions: GeneratedQuestion[]
}

export async function generateQuiz(params: {
  topic: string
  sport: string
  position?: string
  difficulty?: string
  questionCount?: number
  organizationId: string
  userId: string
}): Promise<GeneratedModule> {
  const { topic, sport, position, difficulty = 'intermediate', questionCount = 8 } = params

  const prompt = `You are a sports education expert creating a quiz module for athletes.

Generate a quiz about "${topic}" for ${sport} players${position ? ` (specifically ${position})` : ''}.

Requirements:
- Difficulty: ${difficulty}
- Number of questions: ${questionCount}
- Mix of MULTIPLE_CHOICE (6-7 questions) and TRUE_FALSE (1-2 questions)
- Each question should test real football knowledge
- Include clear explanations for each answer
- Focus on practical, game-applicable knowledge

Return a JSON object with this exact structure:
{
  "title": "Quiz title",
  "description": "Brief description of what this quiz covers",
  "questions": [
    {
      "type": "MULTIPLE_CHOICE",
      "prompt": "Question text",
      "options": { "A": "Option A", "B": "Option B", "C": "Option C", "D": "Option D" },
      "correctAnswer": "B",
      "explanation": "Why this answer is correct",
      "pointValue": 10,
      "orderIndex": 0
    },
    {
      "type": "TRUE_FALSE",
      "prompt": "Statement to evaluate",
      "options": { "A": "True", "B": "False" },
      "correctAnswer": "A",
      "explanation": "Explanation",
      "pointValue": 10,
      "orderIndex": 1
    }
  ]
}

Return ONLY valid JSON, no other text.`

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4000,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')

  const jsonText = content.text.trim()
  const parsed = JSON.parse(jsonText) as GeneratedModule
  return parsed
}

export async function generateFlashcards(params: {
  topic: string
  sport: string
  count?: number
}): Promise<Array<{ front: string; back: string }>> {
  const { topic, sport, count = 10 } = params

  const prompt = `Generate ${count} flashcards for ${sport} athletes about "${topic}".

Return JSON array:
[
  { "front": "Term or question", "back": "Definition or answer" }
]

Return ONLY valid JSON.`

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')

  return JSON.parse(content.text.trim()) as Array<{ front: string; back: string }>
}

export async function generateSummary(params: {
  topic: string
  sport: string
  position?: string
}): Promise<string> {
  const { topic, sport, position } = params

  const prompt = `Write a concise educational summary about "${topic}" for ${sport} athletes${position ? ` playing ${position}` : ''}.

The summary should:
- Be 2-3 paragraphs
- Use clear, athlete-friendly language
- Focus on practical application
- Include key concepts and why they matter

Return plain text only.`

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')

  return content.text.trim()
}

export async function generateCoachFeedback(params: {
  athleteName: string
  recentScores: number[]
  weakConcepts: string[]
  strongConcepts: string[]
}): Promise<string> {
  const { athleteName, recentScores, weakConcepts, strongConcepts } = params

  const avgScore = recentScores.length
    ? Math.round(recentScores.reduce((a, b) => a + b, 0) / recentScores.length)
    : 0

  const prompt = `Write brief, encouraging coach feedback for athlete ${athleteName}.

Performance data:
- Average recent score: ${avgScore}%
- Strong areas: ${strongConcepts.join(', ') || 'None identified yet'}
- Areas needing work: ${weakConcepts.join(', ') || 'None identified'}

Write 2-3 sentences of specific, actionable feedback. Be positive but direct. Focus on improvement.
Return plain text only.`

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')

  return content.text.trim()
}
