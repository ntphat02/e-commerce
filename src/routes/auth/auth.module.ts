import { Module } from '@nestjs/common'

import { AuthService } from './auth.service'
import { AuthController } from './auth.controller'
import { RoleServices } from 'src/shared/services/role.service'
import { AuthRepository } from './auth.respon'

@Module({
  controllers: [AuthController],
  providers: [AuthService, RoleServices, AuthRepository],
})
export class AuthModule {}
