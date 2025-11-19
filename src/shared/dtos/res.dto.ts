import { create } from 'domain'
import { MessageResSchema } from '../models/res.models'
import { createZodDto } from 'nestjs-zod'

export class MessageResDTO extends createZodDto(MessageResSchema) {}
