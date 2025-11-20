import { z } from 'zod'

export const MessageResSchema = z.object({
  message: z.string(),
})

export type MessageResType = z.infer<typeof MessageResSchema>

export const EmptyBodySchema = z.object({})
export type EmptyBodyType = z.infer<typeof EmptyBodySchema>
