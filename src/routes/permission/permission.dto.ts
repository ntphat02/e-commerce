import { createZodDto } from 'nestjs-zod'
import {
  GetPermissionResSchema,
  GetPermissionParamSchema,
  GetPermissionDetailSchema,
  GetPermisstionQuerySchema,
  CreatePermissionSchema,
  UpdatePermissionUpdate,
  PermissionSchema,
} from './permission.models'

export class GetPermisionDTO extends createZodDto(PermissionSchema) {}
export class GetPermisionResDTO extends createZodDto(GetPermissionResSchema) {}
export class GetPerimissionParamDTO extends createZodDto(GetPermissionParamSchema) {}
export class GetPermisstionQueryDTO extends createZodDto(GetPermisstionQuerySchema) {}
export class GetPermissionDetailDTO extends createZodDto(GetPermissionDetailSchema) {}
export class CreatePermissionDTO extends createZodDto(CreatePermissionSchema) {}
export class UpdatePermissionDTO extends createZodDto(UpdatePermissionUpdate) {}
