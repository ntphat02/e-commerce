import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common'
import { UserService } from './user.service'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'
import { GetParamsUserDTO, UpdateProfileDTO } from './user.dto'
import { changePasswordDTO } from '../auth/auth.dto'
import { MessageResDTO } from 'src/shared/dtos/res.dto'
import { ZodSerializerDto } from 'nestjs-zod'

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async readProfile(@ActiveUser('userId') userId: number) {
    return await this.userService.readProfile(userId)
  }

  @Put()
  async updapteProfile(@Body() body: UpdateProfileDTO, @ActiveUser('userId') userId: number) {
    return this.userService.updateProfile({
      body,
      userId,
    })
  }

  @Post('change-password')
  @ZodSerializerDto(MessageResDTO)
  async changePassword(@Body() body: changePasswordDTO, @ActiveUser('userId') userId: number) {
    return this.userService.changepassword({
      body,
      id: userId,
    })
  }
}
