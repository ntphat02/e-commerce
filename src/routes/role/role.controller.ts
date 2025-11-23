import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common'
import { ZodResponse } from 'nestjs-zod'
import {
  CreateRoleBodyDTO,
  CreateRoleResDTO,
  GetRoleDetailResDTO,
  GetRoleParamsDTO,
  GetRolesQueryDTO,
  GetRolesResDTO,
  UpdateRoleBodyDTO,
} from 'src/routes/role/role.dto'
import type { Request } from 'express'
import { RoleService } from 'src/routes/role/role.service'
import { MessageResDTO } from 'src/shared/dtos/res.dto'
import { TokenService } from 'src/shared/services/token.service'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'

@Controller('roles')
export class RoleController {
  constructor(
    private readonly roleService: RoleService,
    private readonly tokenService: TokenService,
  ) {}

  @Get()
  list(@Query() query: GetRolesQueryDTO, @ActiveUser() userId: number) {
    console.log(userId)

    return this.roleService.list({
      page: query.page,
      limit: query.limit,
    })
  }

  @Get(':roleId')
  findById(@Param() params: GetRoleParamsDTO) {
    return this.roleService.findById(params.roleId)
  }

  @Post()
  async create(@Body() body: CreateRoleBodyDTO, @Req() req: Request) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenService.verifyAccessToken(accessToken)
    return this.roleService.create({
      data: body,
      createdById: userId,
    })
  }

  @Put(':roleId')
  async update(@Body() body: UpdateRoleBodyDTO, @Param() params: GetRoleParamsDTO, @Req() req: Request) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenService.verifyAccessToken(accessToken)
    return this.roleService.update({
      data: body,
      id: params.roleId,
      updatedById: userId,
    })
  }

  @Delete(':roleId')
  async delete(@Param() params: GetRoleParamsDTO, @Req() req: Request) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenService.verifyAccessToken(accessToken)
    return this.roleService.delete({
      id: params.roleId,
      deletedById: userId,
    })
  }
}
