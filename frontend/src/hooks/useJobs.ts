import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'

import { jobsApi } from '@/services/api'
import type { Job } from '@/types'

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined
    if (data?.message && typeof data.message === 'string') return data.message
    if (error.message) return error.message
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong'
}

export const useJobs = () => {
  const queryClient = useQueryClient()

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: async () => {
      const res = await jobsApi.getAll()
      return res.data as Job[]
    },
  })

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => jobsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs'] })
      toast.success('Job created')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const pauseMutation = useMutation({
    mutationFn: (id: string) => jobsApi.pause(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs'] })
      toast.success('Job paused')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const resumeMutation = useMutation({
    mutationFn: (id: string) => jobsApi.resume(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs'] })
      toast.success('Job resumed')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (id: string) => jobsApi.cancel(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['jobs'] })
      toast.success('Job cancelled')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  return {
    jobs: jobs ?? [],
    isLoading,
    createJobAsync: createMutation.mutateAsync,
    pauseJob: pauseMutation.mutate,
    resumeJob: resumeMutation.mutate,
    cancelJob: cancelMutation.mutate,
    isCreating: createMutation.isPending,
  }
}
