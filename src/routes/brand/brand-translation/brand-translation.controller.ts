import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { BrandTranslationService } from './brand-translation.service'
import { ZodSerializerDto } from 'nestjs-zod'
import {
  CreateBrandTranslationDTO,
  GetBrandTranslationDetailResDTO,
  GetBrandTranslationParamDTO,
  UpdateBrandTranslationDTO,
} from './brand-translation.dto'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'
import { MessageResDTO } from 'src/shared/dtos/res.dto'

@Controller('brand-translation')
export class BrandTranslationController {
  constructor(private readonly brandTranslationService: BrandTranslationService) {}

  @Get(':brandTranslationId')
  @ZodSerializerDto(GetBrandTranslationDetailResDTO)
  findById(@Param() param: GetBrandTranslationParamDTO) {
    return this.brandTranslationService.findById(param)
  }

  @Post()
  @ZodSerializerDto(GetBrandTranslationDetailResDTO)
  creatBrandTranslation(@Body() body: CreateBrandTranslationDTO, @ActiveUser('userId') userId: number) {
    return this.brandTranslationService.creatBrandTranslation({
      body,
      createdById: userId,
    })
  }

  @Put(':brandTranslationId')
  @ZodSerializerDto(GetBrandTranslationDetailResDTO)
  updateBrandTranslation(
    @Body() body: UpdateBrandTranslationDTO,
    @ActiveUser('userId') userId: number,
    @Param() param: GetBrandTranslationParamDTO,
  ) {
    return this.brandTranslationService.updateBrandTranslation({
      body,
      updatedById: userId,
      id: param.brandTranslationId,
    })
  }

  @Delete(':brandTranslationId')
  @ZodSerializerDto(MessageResDTO)
  deleteBrand(@Param() param: GetBrandTranslationParamDTO, @ActiveUser('userId') userId: number) {
    return this.brandTranslationService.deleteBrandTranslation({
      deletedById: userId,
      id: param.brandTranslationId,
    })
  }
}
