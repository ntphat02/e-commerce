import z from 'zod'
import { createZodDto } from 'nestjs-zod'
import { UserStatus } from '@prisma/client'
import { RegisterBodySchema, RegisterResSchema } from './auth.model'

export class RegisterBodyDTO extends createZodDto(RegisterBodySchema) {}
export class RegisterResponseDTO extends createZodDto(RegisterResSchema) {}
