import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'

import { templatesApi } from '@/services/api'
import type { Template } from '@/types'

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined
    if (data?.message && typeof data.message === 'string') return data.message
    if (error.message) return error.message
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong'
}

export const useTemplates = () => {
  const queryClient = useQueryClient()

  const { data: templates, isLoading } = useQuery({
    queryKey: ['templates'],
    queryFn: async () => {
      const res = await templatesApi.getAll()
      return res.data as Template[]
    },
  })

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => templatesApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['templates'] })
      toast.success('Template created')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      templatesApi.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['templates'] })
      toast.success('Template updated')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => templatesApi.delete(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['templates'] })
      toast.success('Template deleted')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  return {
    templates: templates ?? [],
    isLoading,
    createTemplateAsync: createMutation.mutateAsync,
    updateTemplateAsync: updateMutation.mutateAsync,
    deleteTemplate: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}
