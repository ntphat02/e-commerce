import { createZodDto } from 'nestjs-zod'
import {
  CreateProductBodySchema,
  GetManageProductQuerySchema,
  GetProductDetailSchema,
  GetProductParamsSchema,
  GetProductQuerySchema,
  GetProductResSchema,
  ProductSchema,
  UpdateProductBodySchema,
} from './product.models'

export class ProductDTO extends createZodDto(ProductSchema) {}
export class GetProductResDTO extends createZodDto(GetProductResSchema) {}
export class GetProductQueryDTO extends createZodDto(GetProductQuerySchema) {}
export class GetManageProductQueryDTO extends createZodDto(GetManageProductQuerySchema) {}
export class GetProductParamsDTO extends createZodDto(GetProductParamsSchema) {}
export class GetProductDetailDTO extends createZodDto(GetProductDetailSchema) {}
export class CreateProductBodyDTO extends createZodDto(CreateProductBodySchema) {}
export class UpdateProductBodyDTO extends createZodDto(UpdateProductBodySchema) {}
