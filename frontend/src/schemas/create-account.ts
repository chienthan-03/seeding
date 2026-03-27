import { z } from 'zod'

export const createAccountFormSchema = z.object({
  platform: z.enum(['FACEBOOK', 'TIKTOK']),
  username: z.string().min(1, 'Username is required'),
  displayName: z.string().optional(),
  cookiesText: z
    .string()
    .min(1, 'Cookies JSON is required')
    .superRefine((val, ctx) => {
      try {
        const parsed = JSON.parse(val) as unknown
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Cookies must be a JSON object',
          })
        }
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Invalid JSON — check cookies format',
        })
      }
    }),
  proxyId: z.string().optional(),
  dailyLimit: z
    .string()
    .optional()
    .refine(
      (s) => {
        if (s === undefined || s.trim() === '') return true
        const n = Number(s)
        return Number.isFinite(n) && n >= 1
      },
      { message: 'Daily limit must be a number ≥ 1' },
    ),
})

export type CreateAccountFormValues = z.infer<typeof createAccountFormSchema>
