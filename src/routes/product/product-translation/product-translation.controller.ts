import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { ProductTranslationService } from './product-translation.service'
import { ZodSerializerDto } from 'nestjs-zod'
import {
  CreateProductTranslationBodyDTO,
  GetProductTranslationDetailResDTO,
  GetProductTranslationParamsDTO,
  UpdateProductTranslationBodyDTO,
} from './product-translation.dto'

import { ActiveUser } from 'src/shared/decorators/active-user.decorator'
import { MessageResDTO } from 'src/shared/dtos/res.dto'

@Controller('product-translations')
export class ProductTranslationController {
  constructor(private readonly productTranslationService: ProductTranslationService) {}

  @Get(':productTranslationId')
  @ZodSerializerDto(GetProductTranslationDetailResDTO)
  findById(@Param() params: GetProductTranslationParamsDTO) {
    return this.productTranslationService.findById(params.productTranslationId)
  }

  @Post()
  @ZodSerializerDto(GetProductTranslationDetailResDTO)
  createProductTranslation(@Body() body: CreateProductTranslationBodyDTO, @ActiveUser('userId') userId: number) {
    return this.productTranslationService.createProductTranslation({
      data: body,
      createdById: userId,
    })
  }

  @Put(':productTranslationId')
  @ZodSerializerDto(GetProductTranslationDetailResDTO)
  updateProductTranslation(
    @Body() body: UpdateProductTranslationBodyDTO,
    @ActiveUser('userId') userId: number,
    @Param() params: GetProductTranslationParamsDTO,
  ) {
    return this.productTranslationService.updateProductTranslation({
      data: body,
      updatedById: userId,
      id: params.productTranslationId,
    })
  }

  @Delete(':productTranslationId')
  @ZodSerializerDto(MessageResDTO)
  deleteProductTranslation(@ActiveUser('userId') userId: number, @Param() params: GetProductTranslationParamsDTO) {
    return this.productTranslationService.deleteProductTranslation({
      deletedById: userId,
      id: params.productTranslationId,
    })
  }
}
