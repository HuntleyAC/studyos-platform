import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/lib/api'

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: analyticsApi.summary,
  })
}

export function useProductivity(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: ['analytics', 'productivity', startDate, endDate],
    queryFn: () => analyticsApi.productivity(startDate, endDate),
  })
}
