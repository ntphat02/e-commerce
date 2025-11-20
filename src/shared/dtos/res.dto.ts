import { create } from 'domain'
import { EmptyBodySchema, MessageResSchema } from '../models/res.models'
import { createZodDto } from 'nestjs-zod'

export class MessageResDTO extends createZodDto(MessageResSchema) {}
export class EmptyBodyDTO extends createZodDto(EmptyBodySchema) {}
