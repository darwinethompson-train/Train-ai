'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Zap,
  FileText,
  Loader2,
  CheckCircle,
  ArrowRight,
  RefreshCw,
  Plus,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import type { AIGeneratedQuestion } from '@/types'

const generateSchema = z.object({
  moduleTitle: z.string().min(3, 'Module title required'),
  content: z.string().min(50, 'Add at least 50 characters of coaching material'),
  sport: z.string().default('FOOTBALL'),
  position: z.string().optional(),
  questionCount: z.number().min(3).max(20).default(8),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
})

type GenerateForm = z.infer<typeof generateSchema>

const positions = [
  { value: 'QUARTERBACK', label: 'QB' },
  { value: 'RUNNING_BACK', label: 'RB' },
  { value: 'WIDE_RECEIVER', label: 'WR' },
  { value: 'TIGHT_END', label: 'TE' },
  { value: 'LINEBACKER', label: 'LB' },
  { value: 'DEFENSIVE_BACK', label: 'DB' },
  { value: 'CORNERBACK', label: 'CB' },
  { value: 'SAFETY', label: 'S' },
]

export default function GenerateModulePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [generatedQuestions, setGeneratedQuestions] = useState<AIGeneratedQuestion[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedPosition, setSelectedPosition] = useState<string>('')
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<GenerateForm>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      sport: 'FOOTBALL',
      questionCount: 8,
      difficulty: 'intermediate',
    },
  })

  const content = watch('content')
  const characterCount = content?.length ?? 0

  async function onGenerate(data: GenerateForm) {
    setIsGenerating(true)
    setGeneratedQuestions([])

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature: 'quiz',
          content: data.content,
          moduleTitle: data.moduleTitle,
          sport: data.sport,
          position: selectedPosition || undefined,
          questionCount: data.questionCount,
          difficulty,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Generation failed')
      }

      const result = await res.json()
      setGeneratedQuestions(result.data)

      toast({
        title: 'Questions generated!',
        description: `${result.data.length} questions ready. Review and save.`,
      })
    } catch (err) {
      toast({
        title: 'Generation failed',
        description: (err as Error).message,
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  async function saveModule(data: GenerateForm) {
    if (generatedQuestions.length === 0) return
    setIsSaving(true)

    try {
      const res = await fetch('/api/modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.moduleTitle,
          sport: data.sport,
          position: selectedPosition || undefined,
          aiGenerated: true,
          questions: generatedQuestions,
          sourceNotes: data.content,
        }),
      })

      if (!res.ok) throw new Error('Failed to save module')

      const saved = await res.json()
      toast({ title: 'Module saved!', description: 'Module is in draft mode. Publish to assign.' })
      router.push(`/coach/modules/${saved.id}/edit`)
    } catch (err) {
      toast({
        title: 'Save failed',
        description: (err as Error).message,
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-volt-500/10 border border-volt-500/20 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-volt-400" />
          </div>
          <h1 className="text-2xl font-black">AI Module Generator</h1>
        </div>
        <p className="text-muted-foreground">
          Paste coaching notes, install sheets, film summaries, or playbook text. AI generates a complete learning module.
        </p>
      </div>

      <form onSubmit={handleSubmit(onGenerate)} className="space-y-6">
        <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl p-6 space-y-5">
          {/* Module title */}
          <div className="space-y-2">
            <Label htmlFor="moduleTitle">Module title</Label>
            <Input
              id="moduleTitle"
              placeholder="e.g., Cover 2 Recognition for WRs"
              {...register('moduleTitle')}
              className={errors.moduleTitle ? 'border-red-500/50' : ''}
            />
            {errors.moduleTitle && <p className="text-xs text-red-400">{errors.moduleTitle.message}</p>}
          </div>

          {/* Position selector */}
          <div className="space-y-2">
            <Label>Position (optional)</Label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedPosition('')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  !selectedPosition
                    ? 'bg-volt-500/10 border-volt-500/30 text-volt-400'
                    : 'bg-charcoal-800 border-charcoal-700 text-muted-foreground hover:border-charcoal-600'
                }`}
              >
                All Positions
              </button>
              {positions.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setSelectedPosition(p.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    selectedPosition === p.value
                      ? 'bg-volt-500/10 border-volt-500/30 text-volt-400'
                      : 'bg-charcoal-800 border-charcoal-700 text-muted-foreground hover:border-charcoal-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <Label>Difficulty</Label>
            <div className="flex gap-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all capitalize ${
                    difficulty === d
                      ? 'bg-volt-500/10 border-volt-500/30 text-volt-400'
                      : 'bg-charcoal-800 border-charcoal-700 text-muted-foreground hover:border-charcoal-600'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Number of questions */}
          <div className="space-y-2">
            <Label htmlFor="questionCount">Number of questions: <span className="text-volt-400">{watch('questionCount') ?? 8}</span></Label>
            <input
              type="range"
              min={3}
              max={20}
              step={1}
              defaultValue={8}
              {...register('questionCount', { valueAsNumber: true })}
              className="w-full accent-volt-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>3 (quick check)</span>
              <span>20 (deep install)</span>
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="content">Coaching material</Label>
            <span className={`text-xs ${characterCount >= 50 ? 'text-volt-400' : 'text-muted-foreground'}`}>
              {characterCount} characters {characterCount >= 50 ? '✓' : '(need 50+)'}
            </span>
          </div>
          <textarea
            id="content"
            {...register('content')}
            rows={10}
            placeholder={`Paste your coaching material here. Examples:
• Film breakdown notes: "Cover 2 — safeties split at 12-15 yards, corners play off technique. WRs should run 12-14 yard comebacks against soft corners..."
• Install sheet text
• Playbook page descriptions
• Practice notes
• Opponent tendency reports
• Scheme concepts`}
            className="w-full bg-charcoal-800/50 border border-charcoal-700 rounded-lg p-4 text-sm text-foreground placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:ring-2 focus:ring-volt-500/50 focus:border-volt-500/50 transition-colors"
          />
          {errors.content && <p className="text-xs text-red-400">{errors.content.message}</p>}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={isGenerating}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>Generating questions...</>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Generate with AI
            </>
          )}
        </Button>
      </form>

      {/* Generated questions preview */}
      {generatedQuestions.length > 0 && (
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">
              Generated Questions{' '}
              <span className="text-volt-400">({generatedQuestions.length})</span>
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSubmit(onGenerate)}
              disabled={isGenerating}
            >
              <RefreshCw className="w-3.5 h-3.5 mr-2" />
              Regenerate
            </Button>
          </div>

          <div className="space-y-3">
            {generatedQuestions.map((q, i) => (
              <div key={i} className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <span className="text-xs font-bold text-volt-400 mt-0.5 flex-shrink-0">Q{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs capitalize">{q.type?.toLowerCase().replace(/_/g, ' ')}</Badge>
                      {q.conceptCategory && (
                        <Badge variant="info" className="text-xs">
                          {q.conceptCategory.replace(/_/g, ' ')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium mb-2">{q.prompt}</p>
                    {q.options && (
                      <div className="space-y-1 mb-2">
                        {q.options.map((opt) => (
                          <div
                            key={opt.id}
                            className={`text-xs p-2 rounded-lg border ${
                              opt.isCorrect
                                ? 'border-volt-500/30 bg-volt-500/5 text-volt-400'
                                : 'border-charcoal-700 text-muted-foreground'
                            }`}
                          >
                            {opt.isCorrect && <CheckCircle className="w-3 h-3 inline mr-1.5" />}
                            {opt.text}
                          </div>
                        ))}
                      </div>
                    )}
                    {q.explanation && (
                      <p className="text-xs text-muted-foreground italic">{q.explanation}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button
            size="lg"
            className="w-full"
            loading={isSaving}
            onClick={handleSubmit(saveModule)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Save as Module Draft
          </Button>
        </div>
      )}
    </div>
  )
}
