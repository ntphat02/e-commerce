import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'
import {
  CreateProductBodyDTO,
  GetManageProductQueryDTO,
  GetProductDetailDTO,
  GetProductParamsDTO,
  GetProductResDTO,
  UpdateProductBodyDTO,
} from './product.dto'
import { IsPublic } from 'src/shared/decorators/auth.decorator'
import { ZodSerializerDto } from 'nestjs-zod'
import { ProductManageService } from './manage-product.service'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'

import { MessageResDTO } from 'src/shared/dtos/res.dto'

@Controller('manage-product/products')
export class ProductManageController {
  constructor(private readonly productService: ProductManageService) {}

  @Get()
  @ZodSerializerDto(GetProductResDTO)
  list(
    @Query() query: GetManageProductQueryDTO,
    @ActiveUser('userId') userId: number,
    @ActiveUser('roleName') roleName: string,
  ) {
    console.log(query)

    return this.productService.list({
      query,
      roleNameResquest: roleName,
      userIdResquest: userId,
    })
  }

  @Get(':productId')
  @ZodSerializerDto(GetProductDetailDTO)
  findByid(
    @Param() params: GetProductParamsDTO,
    @ActiveUser('userId') userId: number,
    @ActiveUser('roleName') roleName: string,
  ) {
    return this.productService.getDetail({
      productId: params.productId,
      userIdResquest: userId,
      roleNameResquest: roleName,
    })
  }

  @Post()
  createProduct(@ActiveUser('userId') userId: number, @Body() body: CreateProductBodyDTO) {
    return this.productService.createProduct({
      data: body,
      createdById: userId,
    })
  }

  @Put(':productId')
  updateProduct(
    @ActiveUser('userId') userId: number,
    @ActiveUser('roleName') roleName: string,
    @Body() body: UpdateProductBodyDTO,
    @Param() params: GetProductParamsDTO,
  ) {
    return this.productService.updateProduct({
      data: body,
      updatedById: userId,
      productId: params.productId,
      roleNameResquest: roleName,
    })
  }

  @Delete(':productId')
  @ZodSerializerDto(MessageResDTO)
  deleteProduct(
    @Param() params: GetProductParamsDTO,
    @ActiveUser('userId') userId: number,
    @ActiveUser('roleName') roleName: string,
  ) {
    return this.productService.deleteProduct({
      deletedById: userId,
      productId: params.productId,
      roleNameResquest: roleName,
    })
  }
}
