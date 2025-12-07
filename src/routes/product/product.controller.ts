import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'
import { ProductService } from './product.service'
import { GetProductDetailDTO, GetProductParamsDTO, GetProductQueryDTO, GetProductResDTO } from './product.dto'
import { IsPublic } from 'src/shared/decorators/auth.decorator'
import { ZodSerializerDto } from 'nestjs-zod'

@IsPublic()
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ZodSerializerDto(GetProductResDTO)
  list(@Query() query: GetProductQueryDTO) {
    return this.productService.list({
      query,
    })
  }

  @Get(':productId')
  @ZodSerializerDto(GetProductDetailDTO)
  findById(@Param() params: GetProductParamsDTO) {
    return this.productService.getDeital({ productId: params.productId })
  }
}
