import axios from 'axios'
import type {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  User,
  Task,
  TaskCreate,
  TaskUpdate,
  StudyPlan,
  StudyPlanGenerateRequest,
  TaskAnalyticsSummary,
  ProductivitySummary,
  GeneratePlanRequest,
  GeneratePlanResponse,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const http = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export const authApi = {
  login: (payload: LoginRequest) =>
    http.post<TokenResponse>('/auth/login', payload).then((r) => r.data),
  register: (payload: RegisterRequest) =>
    http.post<TokenResponse>('/auth/register', payload).then((r) => r.data),
}

export const usersApi = {
  me: () => http.get<User>('/users/me').then((r) => r.data),
}

export const tasksApi = {
  list: () => http.get<Task[]>('/tasks').then((r) => r.data),
  create: (payload: TaskCreate) =>
    http.post<Task>('/tasks', payload).then((r) => r.data),
  update: (id: string, payload: TaskUpdate) =>
    http.patch<Task>(`/tasks/${id}`, payload).then((r) => r.data),
  toggleStatus: (id: string) =>
    http.patch<Task>(`/tasks/${id}/status`).then((r) => r.data),
  delete: (id: string) => http.delete(`/tasks/${id}`),
}

export const studyPlansApi = {
  list: () => http.get<StudyPlan[]>('/study-plans').then((r) => r.data),
  generate: (payload: StudyPlanGenerateRequest) =>
    http.post<StudyPlan>('/study-plans/generate', payload).then((r) => r.data),
}

export const plannerApi = {
  generate: (payload: GeneratePlanRequest) =>
    http.post<GeneratePlanResponse>('/planner/generate', payload).then((r) => r.data),
  save: (sessions: GeneratePlanResponse['data']) =>
    http.post('/planner/save', { sessions }).then((r) => r.data),
}

export const analyticsApi = {
  summary: () =>
    http.get<TaskAnalyticsSummary>('/analytics/summary').then((r) => r.data),
  productivity: (startDate?: string, endDate?: string) => {
    const params: Record<string, string> = {}
    if (startDate) params.start_date = startDate
    if (endDate) params.end_date = endDate
    return http.get<ProductivitySummary>('/analytics/productivity', { params }).then((r) => r.data)
  },
}
