import { createZodDto } from 'nestjs-zod'
import {
  BrandTranslationSchema,
  CreateBrandTranslationSchema,
  GetBrandTranslationDetailResSchema,
  GetBrandTranslationParamSchema,
  UpdateBrandTranslationSchema,
} from './brand-translation.models'

export class BrandTranslationDTO extends createZodDto(BrandTranslationSchema) {}

export class GetBrandTranslationParamDTO extends createZodDto(GetBrandTranslationParamSchema) {}

export class GetBrandTranslationDetailResDTO extends createZodDto(GetBrandTranslationDetailResSchema) {}

export class CreateBrandTranslationDTO extends createZodDto(CreateBrandTranslationSchema) {}

export class UpdateBrandTranslationDTO extends createZodDto(UpdateBrandTranslationSchema) {}
