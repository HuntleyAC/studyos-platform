import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { studyPlansApi } from '@/lib/api'
import type { StudyPlanGenerateRequest } from '@/types'

export function useStudyPlans() {
  return useQuery({ queryKey: ['study-plans'], queryFn: studyPlansApi.list })
}

export function useGenerateStudyPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: StudyPlanGenerateRequest) => studyPlansApi.generate(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['study-plans'] }),
  })
}
