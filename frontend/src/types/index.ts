export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'archived'
export type StudyPlanStatus = 'draft' | 'active' | 'completed'

export interface User {
  id: string
  email: string
  full_name: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  course: string | null
  deadline: string | null
  priority: TaskPriority
  status: TaskStatus
  created_at: string
  updated_at: string
}

export interface TaskCreate {
  title: string
  description?: string | null
  course?: string | null
  deadline?: string | null
  priority?: TaskPriority
  status?: TaskStatus
}

export interface TaskUpdate {
  title?: string
  description?: string | null
  course?: string | null
  deadline?: string | null
  priority?: TaskPriority
  status?: TaskStatus
}

export interface StudyPlanSession {
  date: string
  phase: string
  title: string
  description: string
  duration_minutes: number
}

export interface StudyPlan {
  id: string
  user_id: string
  task_id: string | null
  title: string
  goal: string
  starts_on: string
  ends_on: string
  status: StudyPlanStatus
  plan: StudyPlanSession[]
  created_at: string
  updated_at: string
}

export interface StudyPlanGenerateRequest {
  title: string
  goal: string
  starts_on: string
  ends_on: string
  task_id?: string | null
  available_minutes_per_day?: number
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  full_name: string
  password: string
}

export interface TaskAnalyticsSummary {
  total_tasks: number
  completed_tasks: number
  pending_tasks: number
  completion_percentage: number
}

export interface DailyProductivity {
  date: string
  completed_tasks: number
  focus_minutes: number
}

export interface ProductivitySummary {
  daily: DailyProductivity[]
  total_completed: number
  total_focus_minutes: number
  avg_focus_minutes: number
}

export interface GeneratePlanRequest {
  topic: string
  goal: string
  start_date: string
  end_date: string
  minutes_per_day: number
}

export interface GeneratePlanResponse {
  status: string
  data: StudyPlanSession[]
}
