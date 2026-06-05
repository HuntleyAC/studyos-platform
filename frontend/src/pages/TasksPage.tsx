import { useState, useMemo } from 'react'
import {
  Plus,
  Search,
  Trash2,
  Edit2,
  CheckCircle2,
  Circle,
  Filter,
  SortAsc,
  Clock,
  Loader2,
} from 'lucide-react'
import { format, parseISO, isPast, isToday } from 'date-fns'
import { Modal } from '@/components/ui/Modal'
import { PriorityBadge, StatusBadge } from '@/components/ui/Badge'
import { toast } from '@/components/ui/Toast'
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useToggleTaskStatus,
} from '@/hooks/useTasks'
import type { Task, TaskCreate, TaskPriority, TaskStatus } from '@/types'
import clsx from 'clsx'

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent']
const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'completed', 'archived']

const priorityDotColor: Record<TaskPriority, string> = {
  low: 'bg-emerald-400',
  medium: 'bg-blue-400',
  high: 'bg-orange-400',
  urgent: 'bg-rose-400',
}

interface TaskFormData {
  title: string
  description: string
  course: string
  deadline: string
  priority: TaskPriority
  status: TaskStatus
}

const emptyForm: TaskFormData = {
  title: '',
  description: '',
  course: '',
  deadline: '',
  priority: 'medium',
  status: 'todo',
}

function TaskForm({
  value,
  onChange,
}: {
  value: TaskFormData
  onChange: (v: TaskFormData) => void
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">Title *</label>
        <input
          className="input-base"
          value={value.title}
          onChange={(e) => onChange({ ...value, title: e.target.value })}
          placeholder="Task title"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Course</label>
          <input
            className="input-base"
            value={value.course}
            onChange={(e) => onChange({ ...value, course: e.target.value })}
            placeholder="e.g. Math 101"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Deadline</label>
          <input
            type="datetime-local"
            className="input-base"
            value={value.deadline}
            onChange={(e) => onChange({ ...value, deadline: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Priority</label>
          <select
            className="input-base"
            value={value.priority}
            onChange={(e) => onChange({ ...value, priority: e.target.value as TaskPriority })}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p} className="bg-bg-elevated capitalize">
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Status</label>
          <select
            className="input-base"
            value={value.status}
            onChange={(e) => onChange({ ...value, status: e.target.value as TaskStatus })}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-bg-elevated">
                {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Description
        </label>
        <textarea
          className="input-base resize-none"
          rows={3}
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
          placeholder="Optional notes..."
        />
      </div>
    </div>
  )
}

function DeadlineChip({ deadline }: { deadline: string }) {
  const date = parseISO(deadline)
  const overdue = isPast(date) && !isToday(date)
  const today = isToday(date)
  return (
    <div
      className={clsx(
        'flex items-center gap-1 text-xs rounded-md px-2 py-0.5',
        overdue
          ? 'text-rose-400 bg-rose-500/10'
          : today
          ? 'text-amber-400 bg-amber-500/10'
          : 'text-text-muted',
      )}
    >
      <Clock size={11} />
      {overdue ? 'Overdue · ' : today ? 'Today · ' : ''}
      {format(date, 'MMM d, yyyy')}
    </div>
  )
}

export default function TasksPage() {
  const { data: tasks = [], isLoading } = useTasks()
  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const toggleStatus = useToggleTaskStatus()

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')
  const [filterPriority, setFilterPriority] = useState<TaskPriority | 'all'>('all')

  const [createOpen, setCreateOpen] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<Task | null>(null)

  const [form, setForm] = useState<TaskFormData>(emptyForm)
  const [editForm, setEditForm] = useState<TaskFormData>(emptyForm)

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      const matchSearch =
        !search ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.course?.toLowerCase().includes(search.toLowerCase())
      const matchStatus = filterStatus === 'all' || t.status === filterStatus
      const matchPriority = filterPriority === 'all' || t.priority === filterPriority
      return matchSearch && matchStatus && matchPriority
    })
  }, [tasks, search, filterStatus, filterPriority])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    const payload: TaskCreate = {
      title: form.title.trim(),
      description: form.description || null,
      course: form.course || null,
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      priority: form.priority,
      status: form.status,
    }
    try {
      await createTask.mutateAsync(payload)
      toast('success', 'Task created')
      setCreateOpen(false)
      setForm(emptyForm)
    } catch {
      toast('error', 'Failed to create task')
    }
  }

  function openEdit(task: Task) {
    setEditTask(task)
    setEditForm({
      title: task.title,
      description: task.description ?? '',
      course: task.course ?? '',
      deadline: task.deadline ? task.deadline.slice(0, 16) : '',
      priority: task.priority,
      status: task.status,
    })
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!editTask) return
    try {
      await updateTask.mutateAsync({
        id: editTask.id,
        payload: {
          title: editForm.title.trim(),
          description: editForm.description || null,
          course: editForm.course || null,
          deadline: editForm.deadline ? new Date(editForm.deadline).toISOString() : null,
          priority: editForm.priority,
          status: editForm.status,
        },
      })
      toast('success', 'Task updated')
      setEditTask(null)
    } catch {
      toast('error', 'Failed to update task')
    }
  }

  async function handleDelete() {
    if (!deleteConfirm) return
    try {
      await deleteTask.mutateAsync(deleteConfirm.id)
      toast('success', 'Task deleted')
      setDeleteConfirm(null)
    } catch {
      toast('error', 'Failed to delete task')
    }
  }

  async function handleToggle(task: Task) {
    try {
      await toggleStatus.mutateAsync(task.id)
    } catch {
      toast('error', 'Failed to update status')
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Tasks</h1>
          <p className="text-text-secondary text-sm mt-1">
            {tasks.length} total · {tasks.filter((t) => t.status === 'completed').length} completed
          </p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="btn-primary">
          <Plus size={16} />
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            className="input-base pl-9"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-text-muted" />
          <select
            className="input-base w-auto text-sm py-2"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'all')}
          >
            <option value="all">All Status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-bg-elevated">
                {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <select
            className="input-base w-auto text-sm py-2"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as TaskPriority | 'all')}
          >
            <option value="all">All Priority</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p} className="bg-bg-elevated capitalize">
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-text-muted ml-auto">
          <SortAsc size={13} />
          {filtered.length} tasks
        </div>
      </div>

      {/* Task list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-violet-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card py-16 flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-600/20 flex items-center justify-center">
            <CheckCircle2 size={24} className="text-violet-400 opacity-60" />
          </div>
          <div>
            <div className="text-base font-semibold text-text-primary mb-1">No tasks found</div>
            <div className="text-sm text-text-muted">
              {search || filterStatus !== 'all' || filterPriority !== 'all'
                ? 'Try adjusting your filters'
                : 'Create your first task to get started'}
            </div>
          </div>
          {!search && filterStatus === 'all' && filterPriority === 'all' && (
            <button onClick={() => setCreateOpen(true)} className="btn-primary mt-2">
              <Plus size={15} />
              Create Task
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => (
            <div
              key={task.id}
              className={clsx(
                'glass rounded-xl px-5 py-4 flex items-start gap-4 group',
                'hover:border-violet-700/40 transition-all duration-200',
                task.status === 'completed' && 'opacity-60',
              )}
            >
              {/* Toggle button */}
              <button
                onClick={() => handleToggle(task)}
                disabled={toggleStatus.isPending}
                className="mt-0.5 shrink-0 text-text-muted hover:text-violet-400 transition-colors"
              >
                {task.status === 'completed' ? (
                  <CheckCircle2 size={18} className="text-emerald-400" />
                ) : (
                  <Circle size={18} />
                )}
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div
                    className={clsx(
                      'w-1.5 h-1.5 rounded-full shrink-0',
                      priorityDotColor[task.priority],
                    )}
                  />
                  <span
                    className={clsx(
                      'text-sm font-medium text-text-primary',
                      task.status === 'completed' && 'line-through text-text-muted',
                    )}
                  >
                    {task.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  {task.course && (
                    <span className="text-xs text-text-muted bg-bg-hover px-2 py-0.5 rounded-md">
                      {task.course}
                    </span>
                  )}
                  {task.deadline && <DeadlineChip deadline={task.deadline} />}
                  {task.description && (
                    <span className="text-xs text-text-muted truncate max-w-xs">
                      {task.description.slice(0, 80)}
                      {task.description.length > 80 ? '…' : ''}
                    </span>
                  )}
                </div>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2 shrink-0">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(task)}
                  className="btn-ghost p-1.5 text-text-muted hover:text-violet-400"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => setDeleteConfirm(task)}
                  className="btn-ghost p-1.5 text-text-muted hover:text-rose-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Task" size="md">
        <form onSubmit={handleCreate} className="space-y-5">
          <TaskForm value={form} onChange={setForm} />
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createTask.isPending} className="btn-primary">
              {createTask.isPending ? <Loader2 size={14} className="animate-spin" /> : null}
              Create Task
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit modal */}
      <Modal
        open={!!editTask}
        onClose={() => setEditTask(null)}
        title="Edit Task"
        size="md"
      >
        <form onSubmit={handleUpdate} className="space-y-5">
          <TaskForm value={editForm} onChange={setEditForm} />
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setEditTask(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={updateTask.isPending} className="btn-primary">
              {updateTask.isPending ? <Loader2 size={14} className="animate-spin" /> : null}
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} size="sm">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
            <Trash2 size={20} className="text-rose-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary mb-1">Delete Task</h3>
            <p className="text-sm text-text-secondary">
              Are you sure you want to delete{' '}
              <span className="font-medium text-text-primary">"{deleteConfirm?.title}"</span>?
              This cannot be undone.
            </p>
          </div>
          <div className="flex gap-3 justify-center pt-1">
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteTask.isPending}
              className="btn-danger"
            >
              {deleteTask.isPending ? <Loader2 size={14} className="animate-spin" /> : null}
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
