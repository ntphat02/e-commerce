import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common'
import {
  CreatePermissionDTO,
  GetPerimissionParamDTO,
  GetPermisionDTO,
  GetPermisionResDTO,
  GetPermisstionQueryDTO,
  UpdatePermissionDTO,
} from './permission.dto'
import { PermissionService } from './permission.service'
import { TokenService } from 'src/shared/services/token.service'
import type { Request } from 'express'
import { ZodSerializerDto } from 'nestjs-zod'
import { MessageResDTO } from 'src/shared/dtos/res.dto'
@Controller('permissions')
export class PermissionController {
  constructor(
    private readonly permissionService: PermissionService,
    private readonly tokenService: TokenService,
  ) {}

  @Get()
  // @ZodSerializerDto(GetPermisionDTO)
  async findList(@Query() query: GetPermisstionQueryDTO) {
    return this.permissionService.findList(query)
  }

  @Get(':permissionId')
  // @ZodSerializerDto(GetPermisionDTO)
  async findById(@Param() params: GetPerimissionParamDTO) {
    return this.permissionService.findById(params.permissionId)
  }

  @Post()
  async createPermission(@Body() body: CreatePermissionDTO, @Req() req: Request) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenService.verifyAccessToken(accessToken)

    return this.permissionService.createPermission({
      data: body,
      createdById: userId,
    })
  }

  @Put(':permissionId')
  async updatePermission(
    @Body() body: UpdatePermissionDTO,
    @Param() params: GetPerimissionParamDTO,
    @Req() req: Request,
  ) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenService.verifyAccessToken(accessToken)
    return this.permissionService.updatePermision({
      data: body,
      updatedById: userId,
      id: params.permissionId,
    })
  }

  @Delete(':permissionId')
  @ZodSerializerDto(MessageResDTO)
  async deletePermission(@Param() params: GetPerimissionParamDTO) {
    return await this.permissionService.deletePermission(params.permissionId)
  }
}
