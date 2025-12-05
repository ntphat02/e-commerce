import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'
import { ProductService } from './product.service'
import {
  CreateProductBodyDTO,
  GetProductDetailDTO,
  GetProductParamsDTO,
  GetProductQueryDTO,
  GetProductResDTO,
  ProductDTO,
  UpdateProductBodyDTO,
} from './product.dto'
import { IsPublic } from 'src/shared/decorators/auth.decorator'
import { ZodSerializerDto } from 'nestjs-zod'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'
import { MessageResDTO } from 'src/shared/dtos/res.dto'

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @IsPublic()
  @ZodSerializerDto(GetProductResDTO)
  list(@Query() query: GetProductQueryDTO) {
    return this.productService.list(query)
  }

  @Get()
  @IsPublic()
  @ZodSerializerDto(GetProductDetailDTO)
  findById(@Param() params: GetProductParamsDTO) {
    return this.productService.findById(params.productId)
  }

  @Post()
  @ZodSerializerDto(GetProductDetailDTO)
  createProduct(@ActiveUser('userId') userId: number, @Body() body: CreateProductBodyDTO) {
    return this.productService.createProduct({
      data: body,
      createdById: userId,
    })
  }

  @Put(':productId')
  updateProduct(
    @ActiveUser('userId') userId: number,
    @Body() body: UpdateProductBodyDTO,
    @Param() params: GetProductParamsDTO,
  ) {
    return this.productService.updateProduct({
      data: body,
      updatedById: userId,
      id: params.productId,
    })
  }

  @Delete(':productId')
  @ZodSerializerDto(MessageResDTO)
  deleteProduct(@Param() params: GetProductParamsDTO, @ActiveUser('userId') userId: number) {
    return this.productService.deleteProduct({
      deletedById: userId,
      id: params.productId,
    })
  }
}
