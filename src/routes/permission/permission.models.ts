import { HTTPMethod } from 'src/shared/constants/role.constant'
import z, { positive } from 'zod'

export const PermissionSchema = z.object({
  id: z.number(),
  name: z.string().max(500),
  path: z.string().max(500),

  module: z.string().max(500),
  method: z.enum([
    HTTPMethod.POST,
    HTTPMethod.GET,
    HTTPMethod.DELETE,
    HTTPMethod.PUT,
    HTTPMethod.PATCH,
    HTTPMethod.OPTIONS,
    HTTPMethod.HEAD,
  ]),
  createdById: z.number(),
  updatedById: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const GetPermisstionQuerySchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().default(10),
  })
  .strict()

export const GetPermissionResSchema = z.object({
  data: z.array(PermissionSchema),
  totalItems: z.number(),
  page: z.number(), // so trang hien tai
  limit: z.number(), // so item ten 1 trang
  totalPages: z.number(),
})

export const GetPermissionParamSchema = z
  .object({
    permissionId: z.coerce.number(),
  })
  .strict()

export const GetPermissionDetailSchema = PermissionSchema

export const CreatePermissionSchema = PermissionSchema.pick({
  name: true,
  path: true,
  method: true,
}).strict()

export const UpdatePermissionUpdate = CreatePermissionSchema

export type PermissionType = z.infer<typeof PermissionSchema>
export type GetPermissionQueryType = z.infer<typeof GetPermisstionQuerySchema>
export type GetPermissionParamType = z.infer<typeof GetPermissionParamSchema>
export type GetPermissionResType = z.infer<typeof GetPermissionResSchema>
export type GetPermissionDetailType = z.infer<typeof GetPermissionDetailSchema>
export type CreatePermissionType = z.infer<typeof CreatePermissionSchema>
export type UpdatePermissionType = z.infer<typeof UpdatePermissionUpdate>
