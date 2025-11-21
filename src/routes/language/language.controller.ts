import { Body, Controller, Delete, Get, Param, Post, Put, Req } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import type { Request } from 'express'
import { TokenService } from 'src/shared/services/token.service'
import {
  CreateLanguageBodyDTO,
  GetLanguageDetailResDTO,
  GetLanguageParamsDTO,
  UpdateLanguageBodyDTO,
} from './languege.dto'
import { LanguageService } from './language.service'
import { MessageResDTO } from 'src/shared/dtos/res.dto'

@Controller('languages')
export class LanguageController {
  constructor(
    private readonly languageService: LanguageService,
    private readonly tokenService: TokenService,
  ) {}

  @Get()
  findAll() {
    return this.languageService.findAll()
  }

  @Get(':languageId')
  @ZodSerializerDto(GetLanguageDetailResDTO)
  findById(@Param() params: GetLanguageParamsDTO) {
    return this.languageService.findById(params.languageId)
  }

  @Post()
  @ZodSerializerDto(GetLanguageDetailResDTO)
  async creatLanguage(@Body() body: CreateLanguageBodyDTO, @Req() req: Request) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenService.verifyAccessToken(accessToken)

    const result = await this.languageService.createLanguage({
      data: body,
      createdById: userId,
    })
    return result
  }

  @Put(':languageId')
  @ZodSerializerDto(GetLanguageDetailResDTO)
  async updateNameLanguage(
    @Body() body: UpdateLanguageBodyDTO,
    @Req() req: Request,
    @Param() params: GetLanguageParamsDTO,
  ) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenService.verifyAccessToken(accessToken)

    const result = await this.languageService.updateLanguage({
      data: body,
      updatedById: userId,
      id: params.languageId,
    })

    return result
  }

  @Delete(':languageId')
  @ZodSerializerDto(MessageResDTO)
  async deleteLanguage(@Param() params: GetLanguageParamsDTO) {
    return await this.languageService.deleteLanguage(params.languageId)
  }
}
