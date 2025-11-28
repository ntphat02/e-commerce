import { createZodDto } from 'nestjs-zod'
import { GetUserParamsSchema, GetUsersResSchema, UpdateUserBodySchema } from './uesr.models'

export class UserTypeDTO extends createZodDto(GetUsersResSchema) {}
export class UpdateProfileDTO extends createZodDto(UpdateUserBodySchema) {}
export class GetParamsUserDTO extends createZodDto(GetUserParamsSchema) {}
