import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'

import { settingsApi } from '@/services/api'
import type { AppSetting } from '@/types/settings'

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined
    if (data?.message && typeof data.message === 'string') return data.message
    if (error.message) return error.message
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong'
}

export const useSettings = () => {
  const queryClient = useQueryClient()

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const res = await settingsApi.getAll()
      return res.data as AppSetting[]
    },
  })

  const upsertMutation = useMutation({
    mutationFn: ({
      key,
      value,
      description,
    }: {
      key: string
      value: unknown
      description?: string
    }) => settingsApi.upsert(key, { value, description }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Setting saved')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  return {
    settings: settings ?? [],
    isLoading,
    upsertSettingAsync: upsertMutation.mutateAsync,
    isSaving: upsertMutation.isPending,
  }
}
