import { Module } from '@nestjs/common'

import { AuthService } from './auth.service'
import { AuthController } from './auth.controller'
import { RoleServices } from 'src/shared/services/role.service'
import { AuthRepository } from './auth.respo'
import { GoogleService } from './google.service'

@Module({
  controllers: [AuthController],
  providers: [AuthService, RoleServices, AuthRepository, GoogleService],
})
export class AuthModule {}
