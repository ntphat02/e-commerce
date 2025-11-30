import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'
import { IsPublic } from 'src/shared/decorators/auth.decorator'
import {
  CreateBrandDTO,
  GetBrandDetailResDTO,
  GetBrandParamsDTO,
  GetBrandQueryDTO,
  GetListBrandResDTO,
  UpdateBrandDTO,
} from './brand.dto'
import { ZodSerializerDto } from 'nestjs-zod'
import { BrandService } from './brand.service'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'
import { create } from 'node:domain'
import { MessageResDTO } from 'src/shared/dtos/res.dto'

@Controller('brands')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @IsPublic()
  @ZodSerializerDto(GetListBrandResDTO)
  @Get()
  getList(@Query() query: GetBrandQueryDTO) {
    return this.brandService.getList(query)
  }

  @Get(':brandId')
  @IsPublic()
  @ZodSerializerDto(GetBrandDetailResDTO)
  findById(@Param() param: GetBrandParamsDTO) {
    return this.brandService.findById(param.brandId)
  }

  @Post()
  @ZodSerializerDto(GetBrandDetailResDTO)
  async createBrand(@Body() body: CreateBrandDTO, @ActiveUser('userId') userId: number) {
    const result = await this.brandService.createBrand({
      data: body,
      createdById: userId,
    })

    return result
  }

  @Put(':brandId')
  // @ZodSerializerDto(GetBrandDetailResDTO)
  updateBrand(@Body() body: UpdateBrandDTO, @ActiveUser('userId') userId: number, @Param() param: GetBrandParamsDTO) {
    return this.brandService.updateBrand({
      data: body,
      updatedById: userId,
      id: param.brandId,
    })
  }

  @Delete(':brandId')
  @ZodSerializerDto(MessageResDTO)
  deleteBrand(@Param() param: GetBrandParamsDTO, @ActiveUser('userId') userId: number) {
    return this.brandService.deleteBrand({
      deletedById: userId,
      id: param.brandId,
    })
  }
}
