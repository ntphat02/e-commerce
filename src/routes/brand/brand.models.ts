import z from 'zod'
import { BrandTranslationSchema } from './brand-translation/brand-translation.models'

export const BrandSchema = z.object({
  id: z.number(),
  name: z.string().max(500),
  logo: z.string().url().max(1000),

  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
  deletedById: z.number().nullable(),
  deletedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const BrandIncludeTranslationSchema = BrandSchema.extend({
  brandTranslations: z.array(BrandTranslationSchema),
})
export const GetListBrandResSchema = z.object({
  data: z.array(BrandIncludeTranslationSchema),
  totalItems: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
})

export const GetBrandQuerySchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().default(10),
  })
  .strict()

export const GetBrandParamsSchema = z
  .object({
    brandId: z.coerce.number().int().positive(),
  })
  .strict()

export const GetBrandDetailResSchema = BrandIncludeTranslationSchema

export const CreateBrandSchema = BrandSchema.pick({
  logo: true,
  name: true,
}).strict()

export const UpdateBrandSchema = CreateBrandSchema

export type BrandType = z.infer<typeof BrandSchema>

export type BrandIncludeTranslationType = z.infer<typeof BrandIncludeTranslationSchema>

export type GetListBrandResType = z.infer<typeof GetListBrandResSchema>

export type GetBrandParamsType = z.infer<typeof GetBrandParamsSchema>

export type GetBrandQueryType = z.infer<typeof GetBrandQuerySchema>

export type GetBrandDetailResType = z.infer<typeof GetBrandDetailResSchema>

export type CreateBrandType = z.infer<typeof CreateBrandSchema>

export type UpdateBrandType = z.infer<typeof UpdateBrandSchema>
