import { useState } from 'react'
import {
  Wand2,
  Loader2,
  Sparkles,
  Calendar,
  Clock,
  Save,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { plannerApi } from '@/lib/api'
import { toast } from '@/components/ui/Toast'
import { Badge } from '@/components/ui/Badge'
import { queryClient } from '@/lib/queryClient'
import type { StudyPlanSession } from '@/types'

const today = new Date().toISOString().split('T')[0]
const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

interface PlanForm {
  topic: string
  goal: string
  start_date: string
  end_date: string
  minutes_per_day: number
}

const emptyForm: PlanForm = {
  topic: '',
  goal: '',
  start_date: today,
  end_date: in30,
  minutes_per_day: 90,
}

function groupByPhase(sessions: StudyPlanSession[]) {
  const groups: Record<string, StudyPlanSession[]> = {}
  for (const s of sessions) {
    if (!groups[s.phase]) groups[s.phase] = []
    groups[s.phase].push(s)
  }
  return groups
}

export default function PlannerPage() {
  const [form, setForm] = useState<PlanForm>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<StudyPlanSession[] | null>(null)
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({})
  const [saved, setSaved] = useState(false)

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    setSaved(false)
    try {
      const data = await plannerApi.generate({
        topic: form.topic,
        goal: form.goal,
        start_date: form.start_date,
        end_date: form.end_date,
        minutes_per_day: form.minutes_per_day,
      })
      const sessions = data.data ?? []
      setResult(sessions)
      const phases = [...new Set(sessions.map((s) => s.phase))]
      const initial: Record<string, boolean> = {}
      phases.forEach((p, i) => { initial[p] = i === 0 })
      setExpandedPhases(initial)
    } catch (err: any) {
      toast('error', err.response?.data?.detail ?? 'Generation failed. Check AI service.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    if (!result) return
    setSaving(true)
    try {
      await plannerApi.save(result)
      toast('success', `${result.length} tasks saved!`)
      setSaved(true)
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    } catch {
      toast('error', 'Failed to save tasks')
    } finally {
      setSaving(false)
    }
  }

  const phases = result ? groupByPhase(result) : {}
  const totalMinutes = result?.reduce((s, x) => s + x.duration_minutes, 0) ?? 0

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl gradient-violet flex items-center justify-center">
            <Wand2 size={17} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">AI Planner</h1>
        </div>
        <p className="text-text-secondary text-sm ml-12">
          Describe your goal and get a personalized study schedule
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="card sticky top-8">
            <h2 className="text-sm font-semibold text-text-primary mb-5 flex items-center gap-2">
              <Sparkles size={15} className="text-violet-400" />
              Configure Plan
            </h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Topic *
                </label>
                <input
                  className="input-base"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  placeholder="e.g. Linear Algebra"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Goal *
                </label>
                <textarea
                  className="input-base resize-none"
                  rows={3}
                  value={form.goal}
                  onChange={(e) => setForm({ ...form, goal: e.target.value })}
                  placeholder="What do you want to achieve?"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">
                    Start
                  </label>
                  <input
                    type="date"
                    className="input-base"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">
                    End
                  </label>
                  <input
                    type="date"
                    className="input-base"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Daily Study Time{' '}
                  <span className="text-violet-400 font-semibold">{form.minutes_per_day}min</span>
                </label>
                <input
                  type="range"
                  min={15}
                  max={360}
                  step={15}
                  value={form.minutes_per_day}
                  onChange={(e) => setForm({ ...form, minutes_per_day: Number(e.target.value) })}
                  className="w-full accent-violet-600 h-1.5 rounded-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-text-muted mt-1">
                  <span>15 min</span>
                  <span>6 hours</span>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Generating plan…
                  </>
                ) : (
                  <>
                    <Wand2 size={15} />
                    Generate Plan
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {loading && (
            <div className="card py-20 flex flex-col items-center gap-4 text-center">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl gradient-violet flex items-center justify-center">
                  <Wand2 size={24} className="text-white" />
                </div>
                <div className="absolute -inset-1 gradient-violet opacity-30 rounded-2xl blur-sm animate-pulse" />
              </div>
              <div>
                <div className="text-base font-semibold text-text-primary mb-1">
                  AI is building your plan
                </div>
                <div className="text-sm text-text-muted">This may take a few seconds…</div>
              </div>
              <Loader2 size={20} className="animate-spin text-violet-500 mt-2" />
            </div>
          )}

          {!loading && !result && (
            <div className="card py-20 flex flex-col items-center gap-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-600/20 flex items-center justify-center">
                <Sparkles size={24} className="text-violet-400 opacity-60" />
              </div>
              <div>
                <div className="text-base font-semibold text-text-primary mb-1">
                  Ready to generate
                </div>
                <div className="text-sm text-text-muted">
                  Fill in the form and generate your personalized study plan
                </div>
              </div>
            </div>
          )}

          {!loading && result && (
            <div className="space-y-4 animate-slide-up">
              {/* Summary bar */}
              <div className="card flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="text-center">
                    <div className="text-xl font-bold gradient-text">{result.length}</div>
                    <div className="text-[11px] text-text-muted">Sessions</div>
                  </div>
                  <div className="w-px h-8 bg-bg-border" />
                  <div className="text-center">
                    <div className="text-xl font-bold gradient-text">
                      {Math.round(totalMinutes / 60)}h
                    </div>
                    <div className="text-[11px] text-text-muted">Total</div>
                  </div>
                  <div className="w-px h-8 bg-bg-border" />
                  <div className="text-center">
                    <div className="text-xl font-bold gradient-text">{Object.keys(phases).length}</div>
                    <div className="text-[11px] text-text-muted">Phases</div>
                  </div>
                </div>
                {saved ? (
                  <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                    <CheckCircle2 size={16} />
                    Saved to Tasks
                  </div>
                ) : (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-primary"
                  >
                    {saving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    Save as Tasks
                  </button>
                )}
              </div>

              {/* Phase groups */}
              {Object.entries(phases).map(([phase, sessions]) => (
                <div key={phase} className="glass rounded-xl overflow-hidden">
                  <button
                    onClick={() =>
                      setExpandedPhases((prev) => ({ ...prev, [phase]: !prev[phase] }))
                    }
                    className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-bg-hover transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Badge>{phase}</Badge>
                      <span className="text-sm font-medium text-text-primary">
                        {sessions.length} session{sessions.length !== 1 ? 's' : ''}
                      </span>
                      <span className="text-xs text-text-muted">
                        {sessions.reduce((s, x) => s + x.duration_minutes, 0)}min
                      </span>
                    </div>
                    {expandedPhases[phase] ? (
                      <ChevronUp size={15} className="text-text-muted" />
                    ) : (
                      <ChevronDown size={15} className="text-text-muted" />
                    )}
                  </button>

                  {expandedPhases[phase] && (
                    <div className="border-t border-bg-border divide-y divide-bg-border">
                      {sessions.map((session, i) => (
                        <div key={i} className="px-5 py-3.5 flex items-start gap-4">
                          <div className="w-7 h-7 rounded-lg bg-violet-600/15 border border-violet-600/25 flex items-center justify-center text-xs font-bold text-violet-400 shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-text-primary">
                              {session.title}
                            </div>
                            <div className="flex items-center gap-3 mt-1">
                              <div className="flex items-center gap-1 text-xs text-text-muted">
                                <Calendar size={11} />
                                {format(parseISO(session.date), 'EEE, MMM d')}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-text-muted">
                                <Clock size={11} />
                                {session.duration_minutes}min
                              </div>
                            </div>
                            {session.description && (
                              <p className="text-xs text-text-muted mt-1.5 line-clamp-2">
                                {session.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
