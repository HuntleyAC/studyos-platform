import { useState } from 'react'
import { Plus, BookOpen, Calendar, Target, ChevronDown, ChevronUp, Loader2, Sparkles } from 'lucide-react'
import { format, parseISO, differenceInDays } from 'date-fns'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { toast } from '@/components/ui/Toast'
import { useStudyPlans, useGenerateStudyPlan } from '@/hooks/useStudyPlans'
import { useTasks } from '@/hooks/useTasks'
import type { StudyPlan, StudyPlanStatus } from '@/types'
import clsx from 'clsx'

const statusColors: Record<StudyPlanStatus, string> = {
  draft: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  active: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
}

function PlanCard({ plan }: { plan: StudyPlan }) {
  const [expanded, setExpanded] = useState(false)
  const duration = differenceInDays(parseISO(plan.ends_on), parseISO(plan.starts_on)) + 1
  const totalMinutes = plan.plan.reduce((sum, s) => sum + s.duration_minutes, 0)

  return (
    <div className="glass rounded-xl overflow-hidden hover:border-violet-700/40 transition-all duration-200">
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600/15 border border-violet-600/25 flex items-center justify-center shrink-0">
            <BookOpen size={17} className="text-violet-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-text-primary">{plan.title}</h3>
              <span
                className={clsx(
                  'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border',
                  statusColors[plan.status],
                )}
              >
                {plan.status.charAt(0).toUpperCase() + plan.status.slice(1)}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1 line-clamp-2">{plan.goal}</p>
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-text-muted mt-3">
          <div className="flex items-center gap-1.5">
            <Calendar size={12} />
            {format(parseISO(plan.starts_on), 'MMM d')} —{' '}
            {format(parseISO(plan.ends_on), 'MMM d, yyyy')}
          </div>
          <div className="flex items-center gap-1.5">
            <Target size={12} />
            {duration} days
          </div>
          {plan.plan.length > 0 && (
            <div className="flex items-center gap-1.5">
              <Sparkles size={12} />
              {plan.plan.length} sessions · {Math.round(totalMinutes / 60)}h total
            </div>
          )}
        </div>
      </div>

      {/* Sessions preview */}
      {plan.plan.length > 0 && (
        <>
          <div className="px-5 pb-3">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              {expanded ? (
                <>
                  Hide sessions <ChevronUp size={13} />
                </>
              ) : (
                <>
                  View {plan.plan.length} sessions <ChevronDown size={13} />
                </>
              )}
            </button>
          </div>
          {expanded && (
            <div className="border-t border-bg-border">
              <div className="max-h-72 overflow-y-auto p-4 space-y-2">
                {plan.plan.map((session, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-lg bg-bg-hover border border-bg-border"
                  >
                    <div className="w-6 h-6 rounded-md bg-violet-600/20 flex items-center justify-center shrink-0 text-xs font-bold text-violet-400">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium text-text-primary">{session.title}</span>
                        <Badge className="text-[10px]">{session.phase}</Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[11px] text-text-muted">
                          {format(parseISO(session.date), 'MMM d')}
                        </span>
                        <span className="text-[11px] text-text-muted">
                          {session.duration_minutes}min
                        </span>
                      </div>
                      {session.description && (
                        <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                          {session.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

interface GenerateForm {
  title: string
  goal: string
  starts_on: string
  ends_on: string
  task_id: string
  available_minutes_per_day: number
}

const today = new Date().toISOString().split('T')[0]
const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

const emptyForm: GenerateForm = {
  title: '',
  goal: '',
  starts_on: today,
  ends_on: nextMonth,
  task_id: '',
  available_minutes_per_day: 90,
}

export default function StudyPlansPage() {
  const { data: plans = [], isLoading } = useStudyPlans()
  const { data: tasks = [] } = useTasks()
  const generate = useGenerateStudyPlan()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<GenerateForm>(emptyForm)

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    try {
      await generate.mutateAsync({
        title: form.title,
        goal: form.goal,
        starts_on: form.starts_on,
        ends_on: form.ends_on,
        task_id: form.task_id || null,
        available_minutes_per_day: form.available_minutes_per_day,
      })
      toast('success', 'Study plan generated!')
      setOpen(false)
      setForm(emptyForm)
    } catch (err: any) {
      toast('error', err.response?.data?.detail ?? 'Failed to generate plan')
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Study Plans</h1>
          <p className="text-text-secondary text-sm mt-1">
            {plans.length} plan{plans.length !== 1 ? 's' : ''} created
          </p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary">
          <Plus size={16} />
          New Plan
        </button>
      </div>

      {/* Plans grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-violet-500" />
        </div>
      ) : plans.length === 0 ? (
        <div className="card py-16 flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-600/20 flex items-center justify-center">
            <BookOpen size={24} className="text-violet-400 opacity-60" />
          </div>
          <div>
            <div className="text-base font-semibold text-text-primary mb-1">No study plans yet</div>
            <div className="text-sm text-text-muted">
              Create your first AI-powered study plan
            </div>
          </div>
          <button onClick={() => setOpen(true)} className="btn-primary mt-2">
            <Plus size={15} />
            Create Study Plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      )}

      {/* Generate modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Generate Study Plan"
        size="md"
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Plan Title *
            </label>
            <input
              className="input-base"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Calculus Final Exam Prep"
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
              placeholder="Describe what you want to achieve..."
              required
              minLength={5}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Start Date *
              </label>
              <input
                type="date"
                className="input-base"
                value={form.starts_on}
                onChange={(e) => setForm({ ...form, starts_on: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                End Date *
              </label>
              <input
                type="date"
                className="input-base"
                value={form.ends_on}
                onChange={(e) => setForm({ ...form, ends_on: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Minutes per Day
              <span className="ml-2 text-violet-400 font-semibold">
                {form.available_minutes_per_day}min
              </span>
            </label>
            <input
              type="range"
              min={15}
              max={360}
              step={15}
              value={form.available_minutes_per_day}
              onChange={(e) =>
                setForm({ ...form, available_minutes_per_day: Number(e.target.value) })
              }
              className="w-full accent-violet-600 h-1.5 rounded-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-text-muted mt-1">
              <span>15 min</span>
              <span>6 hours</span>
            </div>
          </div>
          {tasks.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Link to Task (optional)
              </label>
              <select
                className="input-base"
                value={form.task_id}
                onChange={(e) => setForm({ ...form, task_id: e.target.value })}
              >
                <option value="">No linked task</option>
                {tasks
                  .filter((t) => t.status !== 'completed' && t.status !== 'archived')
                  .map((t) => (
                    <option key={t.id} value={t.id} className="bg-bg-elevated">
                      {t.title}
                    </option>
                  ))}
              </select>
            </div>
          )}
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={generate.isPending} className="btn-primary">
              {generate.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  Generate Plan
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
