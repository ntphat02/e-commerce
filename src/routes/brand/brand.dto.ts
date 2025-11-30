import { createZodDto } from 'nestjs-zod'
import {
  BrandIncludeTranslationSchema,
  BrandSchema,
  CreateBrandSchema,
  GetBrandDetailResSchema,
  GetBrandParamsSchema,
  GetBrandQuerySchema,
  GetListBrandResSchema,
  UpdateBrandSchema,
} from './brand.models'

export class BrandDTO extends createZodDto(BrandSchema) {}

export class BrandIncludeTranslationDTO extends createZodDto(BrandIncludeTranslationSchema) {}

export class GetListBrandResDTO extends createZodDto(GetListBrandResSchema) {}

export class GetBrandParamsDTO extends createZodDto(GetBrandParamsSchema) {}

export class GetBrandQueryDTO extends createZodDto(GetBrandQuerySchema) {}

export class GetBrandDetailResDTO extends createZodDto(GetBrandDetailResSchema) {}

export class CreateBrandDTO extends createZodDto(CreateBrandSchema) {}

export class UpdateBrandDTO extends createZodDto(UpdateBrandSchema) {}
