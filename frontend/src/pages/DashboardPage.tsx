import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckSquare,
  Clock,
  TrendingUp,
  Target,
  ArrowRight,
  Calendar,
  Flame,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useAnalyticsSummary, useProductivity } from '@/hooks/useAnalytics'
import { useTasks } from '@/hooks/useTasks'
import { PriorityBadge, StatusBadge } from '@/components/ui/Badge'
import { format, parseISO } from 'date-fns'
import type { Task } from '@/types'

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  sub?: string
  color: string
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
        {sub && <span className="text-xs text-text-muted">{sub}</span>}
      </div>
      <div className="text-2xl font-bold text-text-primary">{value}</div>
      <div className="text-sm text-text-secondary mt-1">{label}</div>
    </div>
  )
}

function TaskRow({ task }: { task: Task }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-bg-border last:border-0 group">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-text-primary truncate">{task.title}</div>
        {task.course && (
          <div className="text-xs text-text-muted mt-0.5">{task.course}</div>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <PriorityBadge priority={task.priority} />
        <StatusBadge status={task.status} />
      </div>
      {task.deadline && (
        <div className="text-xs text-text-muted shrink-0">
          {format(parseISO(task.deadline), 'MMM d')}
        </div>
      )}
    </div>
  )
}

const COLORS = ['#7c3aed', '#4f46e5', '#10b981', '#f59e0b']

export default function DashboardPage() {
  const { data: summary } = useAnalyticsSummary()
  const { data: productivity } = useProductivity()
  const { data: tasks } = useTasks()

  const upcomingTasks = useMemo(() => {
    if (!tasks) return []
    return tasks
      .filter((t) => t.status !== 'completed' && t.status !== 'archived')
      .sort((a, b) => {
        if (!a.deadline) return 1
        if (!b.deadline) return -1
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
      })
      .slice(0, 5)
  }, [tasks])

  const chartData = useMemo(() => {
    if (!productivity?.daily) return []
    return productivity.daily.map((d) => ({
      date: format(parseISO(d.date), 'MMM d'),
      completed: d.completed_tasks,
      focus: Math.round(d.focus_minutes / 60),
    }))
  }, [productivity])

  const pieData = summary
    ? [
        { name: 'Completed', value: summary.completed_tasks },
        { name: 'Pending', value: summary.pending_tasks },
      ].filter((d) => d.value > 0)
    : []

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-text-secondary text-sm mt-1">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={CheckSquare}
          label="Total Tasks"
          value={summary?.total_tasks ?? '—'}
          color="gradient-violet"
        />
        <StatCard
          icon={Target}
          label="Completed"
          value={summary?.completed_tasks ?? '—'}
          sub={summary ? `${summary.completion_percentage}%` : undefined}
          color="bg-emerald-600"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={summary?.pending_tasks ?? '—'}
          color="bg-orange-500"
        />
        <StatCard
          icon={Flame}
          label="Focus Hours"
          value={productivity ? `${Math.round((productivity.total_focus_minutes ?? 0) / 60)}h` : '—'}
          sub="this week"
          color="bg-rose-600"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Activity chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-text-primary">Weekly Activity</h2>
              <p className="text-xs text-text-muted mt-0.5">Tasks completed per day</p>
            </div>
            <TrendingUp size={16} className="text-text-muted" />
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141428',
                    border: '1px solid #1e1e3a',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#e2e8f0',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  fill="url(#colorCompleted)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-text-muted text-sm">
              No activity data yet
            </div>
          )}
        </div>

        {/* Completion donut */}
        <div className="card flex flex-col">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-text-primary">Completion Rate</h2>
            <p className="text-xs text-text-muted mt-0.5">All-time progress</p>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center">
            {pieData.length > 0 ? (
              <>
                <div className="relative">
                  <PieChart width={130} height={130}>
                    <Pie
                      data={pieData}
                      cx={65}
                      cy={65}
                      innerRadius={45}
                      outerRadius={60}
                      strokeWidth={0}
                      dataKey="value"
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-xl font-bold gradient-text">
                        {summary?.completion_percentage ?? 0}%
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4 mt-3">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      <span className="text-xs text-text-muted">{d.name}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-text-muted text-sm text-center">No tasks yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming tasks */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Upcoming Tasks</h2>
            <p className="text-xs text-text-muted mt-0.5">Sorted by deadline</p>
          </div>
          <Link
            to="/tasks"
            className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors"
          >
            View all
            <ArrowRight size={12} />
          </Link>
        </div>
        {upcomingTasks.length > 0 ? (
          <div>
            {upcomingTasks.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="py-8 flex flex-col items-center gap-3 text-center">
            <Calendar size={32} className="text-text-muted opacity-50" />
            <div>
              <div className="text-sm font-medium text-text-secondary">No upcoming tasks</div>
              <div className="text-xs text-text-muted mt-1">
                <Link to="/tasks" className="text-violet-400 hover:underline">
                  Create your first task
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
