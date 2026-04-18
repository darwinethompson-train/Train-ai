// ============================================================
// TRAIN AI - AI Service Layer
// Abstracts AI provider (Anthropic/OpenAI) for quiz generation,
// summaries, flashcards, and concept extraction
// ============================================================

import Anthropic from '@anthropic-ai/sdk'
import type {
  AIQuizGenerationRequest,
  AIGeneratedQuestion,
} from '@/types'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

const MODEL = 'claude-sonnet-4-6'

// ============================================================
// SYSTEM PROMPTS
// ============================================================

const QUIZ_SYSTEM_PROMPT = `You are an elite football intelligence coach and curriculum designer for Train AI,
a sports learning platform. Your job is to generate high-quality quiz questions from coaching material.

When generating questions:
- Make them specific, practical, and game-relevant
- Focus on decision-making, recognition, and execution
- Use authentic football terminology
- Vary difficulty and question type
- Each question should reinforce a specific learning objective
- Explanations should teach, not just confirm the answer
- Be concise but educational

Always return valid JSON matching the exact schema requested.`

const SUMMARY_SYSTEM_PROMPT = `You are a football intelligence coach for Train AI.
Summarize coaching material into clear, actionable key points for athletes to study.
Focus on: concepts taught, key terms, decision rules, and recognition cues.
Keep summaries sharp, organized, and position-specific.`

const FLASHCARD_SYSTEM_PROMPT = `You are a sports IQ trainer for Train AI.
Generate study flashcards from coaching material. Each flashcard should:
- Have a clear front (question/term) and back (answer/definition)
- Test specific recognition, terminology, or decision knowledge
- Use authentic football/sports language
Return as JSON array of {front, back} objects.`

// ============================================================
// QUIZ GENERATION
// ============================================================

export async function generateQuizQuestions(
  request: AIQuizGenerationRequest
): Promise<AIGeneratedQuestion[]> {
  const {
    content,
    moduleTitle,
    sport,
    position,
    questionCount,
    questionTypes = ['MULTIPLE_CHOICE', 'TRUE_FALSE'],
    difficulty = 'intermediate',
    focusConcepts,
  } = request

  const prompt = `Generate ${questionCount} quiz questions from the following coaching material.

Module Title: ${moduleTitle}
Sport: ${sport}
Position: ${position ?? 'All positions'}
Difficulty: ${difficulty}
Question Types: ${questionTypes.join(', ')}
${focusConcepts ? `Focus Concepts: ${focusConcepts.join(', ')}` : ''}

--- COACHING MATERIAL ---
${content}
--- END MATERIAL ---

Return a JSON array with exactly ${questionCount} questions. Each question must follow this schema:
{
  "type": "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "COVERAGE_ID" | "FRONT_RECOGNITION",
  "prompt": "The question text",
  "options": [{"id": "a", "text": "...", "isCorrect": false}, ...],  // for MC and TRUE_FALSE only
  "correctAnswer": "The correct answer text or option id",
  "explanation": "Why this is correct and what it teaches",
  "conceptCategory": "COVERAGE_RECOGNITION" | "FRONTS_RECOGNITION" | "RUN_FITS" | etc,
  "difficulty": "beginner" | "intermediate" | "advanced"
}

For TRUE_FALSE: options should be [{"id":"true","text":"True","isCorrect":true/false}, {"id":"false","text":"False","isCorrect":true/false}]
For MULTIPLE_CHOICE: provide 4 options, only one correct.
For SHORT_ANSWER: omit options, include correctAnswer as the expected answer.

Return ONLY the JSON array, no other text.`

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: QUIZ_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''

  // Extract JSON from response
  const jsonMatch = text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) {
    throw new Error('AI did not return valid JSON array')
  }

  const questions: AIGeneratedQuestion[] = JSON.parse(jsonMatch[0])
  return questions
}

// ============================================================
// INSTALL SUMMARY
// ============================================================

export async function generateInstallSummary(
  content: string,
  sport: string,
  position?: string
): Promise<string> {
  const prompt = `Summarize the following ${sport} coaching material${position ? ` for ${position}` : ''} into a concise study guide.

Format the summary as:
1. **Key Concepts** (3-5 bullet points of the most important ideas)
2. **Recognition Cues** (what to look for pre-snap or on the field)
3. **Decision Rules** (if X then Y — decision framework)
4. **Key Terms** (terminology with brief definitions)
5. **Common Mistakes** (what NOT to do)

Keep it under 300 words. Use clear, direct language.

--- MATERIAL ---
${content}
--- END MATERIAL ---`

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1000,
    system: SUMMARY_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}

// ============================================================
// FLASHCARD GENERATION
// ============================================================

export async function generateFlashcards(
  content: string,
  count: number = 10
): Promise<{ front: string; back: string }[]> {
  const prompt = `Generate ${count} study flashcards from this coaching material.

--- MATERIAL ---
${content}
--- END MATERIAL ---

Return ONLY a JSON array: [{"front": "...", "back": "..."}, ...]`

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: FLASHCARD_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  const jsonMatch = text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) return []

  return JSON.parse(jsonMatch[0])
}

// ============================================================
// CONCEPT EXTRACTION
// ============================================================

export async function extractConcepts(content: string): Promise<{
  concepts: string[]
  positions: string[]
  keyTerms: Record<string, string>
}> {
  const prompt = `Analyze this football coaching material and extract:
1. Main concepts covered
2. Positions mentioned or implied
3. Key football terms with brief definitions

Return as JSON:
{
  "concepts": ["concept1", "concept2"],
  "positions": ["QB", "WR"],
  "keyTerms": {"term": "definition"}
}

--- MATERIAL ---
${content}
--- END ---

Return ONLY the JSON object.`

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) return { concepts: [], positions: [], keyTerms: {} }

  return JSON.parse(jsonMatch[0])
}

// ============================================================
// OPPONENT PREP MODULE
// ============================================================

export async function generateOpponentPrepModule(params: {
  opponentName: string
  tendency: string
  sport: string
  position: string
}): Promise<AIGeneratedQuestion[]> {
  const { opponentName, tendency, sport, position } = params

  const content = `Opponent: ${opponentName}\nGame Planning Notes:\n${tendency}`

  return generateQuizQuestions({
    content,
    moduleTitle: `${opponentName} Game Prep`,
    sport: sport as never,
    position: position as never,
    questionCount: 8,
    questionTypes: ['MULTIPLE_CHOICE', 'TRUE_FALSE', 'SITUATIONAL'],
    difficulty: 'advanced',
  })
}

// ============================================================
// WEEKLY RECAP GENERATION
// ============================================================

export async function generateWeeklyRecap(params: {
  teamName: string
  period: string
  lowScoreConcepts: { concept: string; avgScore: number }[]
  topAthletes: string[]
  modulesCompleted: number
}): Promise<string> {
  const { teamName, period, lowScoreConcepts, topAthletes, modulesCompleted } = params

  const prompt = `Generate a concise coach-ready weekly learning recap for ${teamName} (${period}).

Stats:
- Modules completed: ${modulesCompleted}
- Top performers: ${topAthletes.join(', ')}
- Areas needing work: ${lowScoreConcepts.map(c => `${c.concept} (${Math.round(c.avgScore)}%)`).join(', ')}

Format as:
1. Summary (2-3 sentences)
2. Wins this week
3. Focus areas for next week
4. Recommended modules to create

Keep it under 200 words. Coach-ready tone.`

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 500,
    messages: [{ role: 'user', content: prompt }],
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}
